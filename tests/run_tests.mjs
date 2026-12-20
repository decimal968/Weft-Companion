import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Import compiled test bundle (built by esbuild before running tests)
const mod = await import(path.join(rootDir, 'dist', 'test-exports.mjs'));
const {
  DEFAULT_CONFIG,
  DEFAULT_MODULES,
  createEmptyChatState,
  parseTurnOutput,
  reconcileTurn,
  rebuildStateFromMessages,
  processPlayerCommandsInMessages,
  buildPostHistoryDirectorBlock,
  appendPostHistoryDirectorMessage,
  extractPresetVariables,
  coercePresetVariableValue,
  getActivePresetSnapshot,
  updatePresetVariable,
  runPreTurnDecisionDirector,
  GenerationCoordinator,
} = mod;

function loadFixture(name) {
  return fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log('Running Weft Companion v4.0.0 regression suite...');

const t1Raw = loadFixture('mumbai-turn-01.md');
const t2Raw = loadFixture('mumbai-turn-02.md');
const t3Raw = loadFixture('mumbai-turn-03.md');

await test('1. Mumbai Turn 1–3 deterministic parsing, XML healing, lore stub protection, and clock rollover', () => {
  const state = createEmptyChatState('mumbai_chat');

  const p1 = parseTurnOutput(t1Raw, true);
  assert.equal(p1.scene?.location, 'Colaba Pier Tea Stall');
  assert.equal(p1.scene?.clock.weekday, 'Friday');
  assert.equal(p1.scene?.clock.time24, '23:40');
  assert.equal(p1.items.length, 1);
  assert.equal(p1.items[0].kind, 'clue');
  assert.equal(p1.items[0].theme, 'crimson');
  assert.equal(p1.notices.length, 1);
  assert.equal(p1.comms.length, 1);
  assert.equal(p1.comms[0].platform, 'phone');
  assert.equal(p1.choices.length, 2);
  assert.equal(p1.relations.length, 2);

  reconcileTurn(state, { messageId: 'm1', swipeId: 's1', rawContent: t1Raw, parsed: p1, config: DEFAULT_CONFIG });
  assert.equal(state.turnCount, 1);
  assert.equal(state.player.name, 'Arjun');
  assert.equal(state.player.effects.length, 1);
  assert.equal(state.codex.lore.night_register.definition.includes('off-books harbor ledger'), true);

  // Turn 2: midnight rollover (23:40 Fri -> 00:15 labeled Fri => auto-advanced to Saturday), lore stub must NOT overwrite
  const p2 = parseTurnOutput(t2Raw, true);
  reconcileTurn(state, { messageId: 'm2', swipeId: 's1', rawContent: t2Raw, parsed: p2, config: DEFAULT_CONFIG });
  assert.equal(state.turnCount, 2);
  assert.equal(state.scene.clock.weekday, 'Saturday');
  assert.equal(state.scene.clock.day, 15);
  assert.equal(state.diagnostics.clockRolloverWarnings.length, 1);
  assert.equal(state.codex.lore.night_register.definition.includes('off-books harbor ledger'), true);
  assert.equal(state.world.seeds[0].count, 2);
  assert.equal(state.world.timers[0].remaining, 2);
  assert.equal(state.codex.comms.some((c) => c.platform === 'discord'), true);

  // Turn 3: unclosed <World_State> healed automatically, quest completed, Twitter + screen + record parsed
  const p3 = parseTurnOutput(t3Raw, true);
  assert.equal(p3.healed, true);
  assert.ok(p3.healedTags.includes('World_State'));
  reconcileTurn(state, { messageId: 'm3', swipeId: 's1', rawContent: t3Raw, parsed: p3, config: DEFAULT_CONFIG });
  assert.equal(state.turnCount, 3);
  assert.equal(state.world.seeds[0].count, 3);
  assert.equal(state.world.timers[0].remaining, 1);
  assert.equal(state.player.quests[0].status, 'completed');
  assert.equal(state.codex.artifacts.some((a) => a.kind === 'screen'), true);
  assert.equal(state.codex.artifacts.some((a) => a.kind === 'record'), true);
  assert.equal(state.codex.comms.some((c) => c.platform === 'twitter'), true);
  assert.equal(state.cast.meera.bond, 51);
});

await test('2. Idempotency (no double counting) and Rebuild from Chat parity', () => {
  const live = createEmptyChatState('chat_parity');
  for (const [id, raw] of [['m1', t1Raw], ['m2', t2Raw], ['m3', t3Raw]]) {
    const parsed = parseTurnOutput(raw, true);
    reconcileTurn(live, { messageId: id, swipeId: 's1', rawContent: raw, parsed, config: DEFAULT_CONFIG });
    // Duplicate call must be a no-op
    const dup = reconcileTurn(live, { messageId: id, swipeId: 's1', rawContent: raw, parsed, config: DEFAULT_CONFIG });
    assert.equal(dup.applied, false);
    assert.equal(dup.reason, 'duplicate');
  }
  assert.equal(live.turnCount, 3);

  const rebuilt = rebuildStateFromMessages(
    'chat_parity',
    [
      { id: 'u1', role: 'user', content: 'Check the manifest.' },
      { id: 'm1', role: 'assistant', content: t1Raw, swipeId: 's1' },
      { id: 'm2', role: 'assistant', content: t2Raw, swipeId: 's1' },
      { id: 'm3', role: 'assistant', content: t3Raw, swipeId: 's1' },
    ],
    DEFAULT_CONFIG,
  );

  assert.equal(rebuilt.turnCount, live.turnCount);
  assert.equal(rebuilt.scene.location, live.scene.location);
  assert.equal(rebuilt.cast.meera.bond, live.cast.meera.bond);
  assert.equal(rebuilt.world.seeds[0].count, live.world.seeds[0].count);
  assert.equal(rebuilt.world.timers[0].remaining, live.world.timers[0].remaining);
  assert.equal(rebuilt.codex.lore.night_register.definition, live.codex.lore.night_register.definition);
});

await test('3. Interceptor __isChatHistory player detection, [roll:kind] stripping, and cache-safe injection', () => {
  const state = createEmptyChatState('chat_int');
  const messages = [
    { role: 'system', content: 'STATIC PRE-HISTORY SYSTEM PROMPT' },
    { role: 'user', content: '*Check the lock* [roll:subtle]', __isChatHistory: true },
    { role: 'user', content: 'CLOSING WATCH NUDGE (not chat history)', __isChatHistory: false },
  ];

  const res = processPlayerCommandsInMessages(messages, state, DEFAULT_CONFIG);
  assert.equal(res.latestPlayerText, '*Check the lock* [roll:subtle]');
  assert.ok(res.triggeredRoll);
  assert.equal(res.triggeredRoll.kind, 'subtle');
  // Roll tag stripped from history message
  assert.equal(res.messages[1].content, '*Check the lock*');
  // Closing watch nudge untouched
  assert.equal(res.messages[2].content, 'CLOSING WATCH NUDGE (not chat history)');
  // Static pre-history system prompt completely untouched
  assert.equal(res.messages[0].content, 'STATIC PRE-HISTORY SYSTEM PROMPT');

  const block = buildPostHistoryDirectorBlock(
    state,
    DEFAULT_CONFIG,
    { mode: 'fallback', latencyMs: 1, activatedModules: [DEFAULT_MODULES[0]], pacingCue: '', tensionScore: null },
    res.triggeredRoll,
    null,
  );
  const out = appendPostHistoryDirectorMessage(res.messages, block);
  assert.equal(out.length, 4);
  assert.equal(out[0].content, 'STATIC PRE-HISTORY SYSTEM PROMPT');
  assert.ok(String(out[3].content).includes('WEFT COMPANION DIRECTOR'));
});

await test('4. Preset Bridge uses active.preset_id, 0/1 switch coercion, option.id select, and expected_cache_revision retry', async () => {
  let revision = 7;
  let storedPreset = {
    id: 'preset_weft_130',
    name: 'Weft Slow Burn v1.3.0',
    cache_revision: revision,
    prompt_order: [
      {
        id: 'block_master',
        name: 'Global · Master Settings',
        content: '',
        role: 'system',
        enabled: true,
        position: 'pre_history',
        marker: null,
        variables: [
          {
            name: 'card_theme',
            type: 'select',
            options: [{ id: 'crimson', label: 'Crimson' }, { id: 'ocean', label: 'Ocean' }],
          },
          { name: 'cyoa', type: 'switch' },
          { name: 'paragraph_cap', type: 'slider', min: 1, max: 6, step: 1 },
        ],
      },
    ],
    metadata: {
      promptVariables: {
        block_master: { card_theme: 'crimson', cyoa: 1, paragraph_cap: 3 },
      },
    },
  };

  let failOnce = true;
  const mockSpindle = {
    presets: {
      async getActive() {
        return { preset_id: 'preset_weft_130', source: 'chat', source_id: 'c1', block_states: {} };
      },
      async get(id) {
        return id === 'preset_weft_130' ? structuredClone(storedPreset) : null;
      },
      async update(id, patch) {
        assert.equal(id, 'preset_weft_130');
        assert.equal(typeof patch.expected_cache_revision, 'number');
        if (failOnce) {
          failOnce = false;
          revision++;
          storedPreset.cache_revision = revision;
          throw new Error('409 revision conflict');
        }
        assert.equal(patch.expected_cache_revision, revision);
        revision++;
        storedPreset = { ...storedPreset, metadata: patch.metadata, cache_revision: revision };
        return structuredClone(storedPreset);
      },
    },
  };

  const snap = await getActivePresetSnapshot(mockSpindle, 'c1');
  assert.equal(snap.presetId, 'preset_weft_130');
  assert.equal(snap.variables.length, 3);

  // Switch boolean true must coerce to numeric 1; false to 0
  const upd = await updatePresetVariable(mockSpindle, 'preset_weft_130', 'block_master', 'cyoa', false);
  assert.equal(upd.ok, true);
  assert.strictEqual(upd.preset.metadata.promptVariables.block_master.cyoa, 0);
  assert.equal(coercePresetVariableValue({ name: 'paragraph_cap', type: 'slider', min: 1, max: 6, step: 1 }, 99), 6);
});

await test('5. Decision Director passes { signal } as 2nd arg, reads answer.noul, and falls back gracefully', async () => {
  const state = createEmptyChatState('chat_dd');
  let sawSecondArgSignal = false;
  const mockSpindle = {
    host: { capabilities: { 'decisions-v1': 1 } },
    decisions: {
      async evaluate(req, opts) {
        sawSecondArgSignal = Boolean(opts && opts.signal && typeof opts.signal.aborted === 'boolean');
        assert.ok(req.questions.pacing_mode);
        assert.ok(req.questions.mod_slow_burn_tension);
        return {
          answers: {
            pacing_mode: { choice: 'linger', confidence: 0.9 },
            scene_tension: { score: 7.4, confidence: 0.85 },
            mod_slow_burn_tension: { noul: 0.88, confidence: 0.91 },
            mod_offscreen_ripple: { noul: 0.2, confidence: 0.8 },
          },
        };
      },
    },
  };

  const res = await runPreTurnDecisionDirector(
    mockSpindle,
    state,
    DEFAULT_CONFIG,
    DEFAULT_MODULES,
    'I stay quiet and watch her hands.',
  );
  assert.equal(sawSecondArgSignal, true);
  assert.equal(res.mode, 'model');
  assert.equal(res.tensionScore, 7.4);
  assert.equal(res.activatedModules.length, 1);
  assert.equal(res.activatedModules[0].id, 'slow_burn_tension');

  // Fallback test when capability unavailable
  const fallbackRes = await runPreTurnDecisionDirector(
    { host: { capabilities: {} } },
    state,
    DEFAULT_CONFIG,
    DEFAULT_MODULES,
    'I inspect the drawer for a clue.',
  );
  assert.equal(fallbackRes.mode, 'fallback');
  assert.ok(fallbackRes.activatedModules.some((m) => m.id === 'investigation_clue'));
});

await test('6. GenerationCoordinator correlates chatId + generationId and cleans up on abort', () => {
  const coord = new GenerationCoordinator(60_000);
  const ac = new AbortController();
  coord.registerInterception(
    { chatId: 'c1', generationType: 'normal', presetId: 'p1', playerMessage: 'hi', injectedModules: [] },
    ac.signal,
  );
  coord.bindGenerationStarted('c1', 'gen_99');
  const consumed = coord.consumeGenerationEnded('c1', 'gen_99');
  assert.equal(consumed?.generationId, 'gen_99');
  assert.equal(coord.peek('c1'), null);

  // Abort cleans up dryRun / cancelled interception
  const ac2 = new AbortController();
  coord.registerInterception(
    { chatId: 'c2', generationType: 'normal', presetId: null, playerMessage: 'dry', injectedModules: [] },
    ac2.signal,
  );
  assert.ok(coord.peek('c2'));
  ac2.abort();
  assert.equal(coord.peek('c2'), null);
});

console.log(`\nAll ${passed} v4.0.0 test suites passed!`);

await test('7. Async Post-Turn Decision Model pass & Test Connection health check', async () => {
  const { runPostTurnDecisionDirector, testDecisionModelConnection } = mod;
  const state = createEmptyChatState('chat_post_dd');
  const cfg = structuredClone(DEFAULT_CONFIG);
  cfg.decisionDirector.postTurnEnabled = true;

  const mockSpindle = {
    host: { capabilities: { 'decisions-v1': 1 } },
    decisions: {
      async evaluate(req, opts) {
        assert.ok(opts && opts.signal);
        if (req.questions.ping_check) {
          return { model: '~typesafe/jev-latest', answers: { ping_check: { noul: 0.99, confidence: 0.95 } } };
        }
        return {
          answers: {
            turn_salience: { score: 8.2, confidence: 0.9 },
            rel_shift: { choice: 'warmer', confidence: 0.85 },
            unresolved_pressure: { noul: 0.81, confidence: 0.88 },
          },
        };
      },
    },
  };

  const post = await runPostTurnDecisionDirector(mockSpindle, state, cfg, 'Meera handed over the real ledger.');
  assert.equal(post.mode, 'model');
  assert.equal(post.salienceScore, 8.2);
  assert.equal(post.relationshipShift, 'warmer');
  assert.equal(post.unresolvedPressure, true);

  const ping = await testDecisionModelConnection(mockSpindle, cfg);
  assert.equal(ping.ok, true);
  assert.equal(ping.model, '~typesafe/jev-latest');
});
