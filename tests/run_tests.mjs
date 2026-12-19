import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. Validate JSON manifests & defaults
for (const rel of ['spindle.json', 'package.json', 'tsconfig.json', 'defaults/config.json', 'defaults/modules.json']) {
  const parsed = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
  assert.ok(parsed && typeof parsed === 'object', `${rel} must be valid JSON object`);
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'spindle.json'), 'utf8'));
assert.match(manifest.identifier, /^[a-z][a-z0-9_]*$/, 'identifier must match Lumiverse pattern');
assert.ok(Array.isArray(manifest.permissions) && manifest.permissions.includes('decisions'), 'decisions permission required');
assert.ok(manifest.permissions.includes('interceptor'), 'interceptor permission required');

// 2. Import TypeScript modules (run with Bun: `bun tests/run_tests.mjs`) and exercise core logic
const det = await import('../src/backend/deterministic.ts');
const { WeftStore } = await import('../src/backend/store.ts');
const { handlePreTurnIntercept } = await import('../src/backend/preTurn.ts');
const { handlePostTurn } = await import('../src/backend/postTurn.ts');

// Clock parsing & midnight rollover fix
const c1 = det.parseSceneClock('<scene>Saturday, 14 Mar, 23:50 · Rooftop</scene>');
assert.equal(c1?.raw, 'Saturday, 14 Mar, 23:50');
const c2Wrong = det.parseSceneClock('<scene>Saturday, 14 Mar, 00:15 · Rooftop</scene>');
const validated = det.validateClockProgression(c1, c2Wrong);
assert.equal(validated.autoCorrected, true);
assert.equal(validated.resolved?.raw, 'Sunday, 15 Mar, 00:15');

// Timeskip parser
const skip = det.parseTimeskipCommand('[Skip: 2 hours | walking back to the dorm]', c1);
assert.equal(skip?.expectedClock?.raw, 'Sunday, 15 Mar, 01:50');

assert.equal(det.parseTimeskipCommand('[Skip: an hour]', c1)?.expectedClock?.raw, 'Sunday, 15 Mar, 00:50');
assert.equal(det.parseTimeskipCommand('[Skip: half an hour]', c1)?.expectedClock?.raw, 'Sunday, 15 Mar, 00:20');
assert.equal(det.parseTimeskipCommand('[Skip: 1 day 3 hours]', c1)?.expectedClock?.raw, 'Monday, 16 Mar, 02:50');
assert.equal(det.parseTimeskipCommand('[Skip: next morning]', c1)?.expectedClock?.raw, 'Sunday, 15 Mar, 08:00');
assert.equal(det.parseTimeskipCommand('[Skip: next Friday]', c1)?.expectedClock?.raw, 'Friday, 20 Mar, 08:00');
assert.equal(det.parseTimeskipCommand('[Skip: a few hours]', c1)?.expectedClock, null);

// Weekday label must agree with the date (also same-day and month wrap)
const wd = det.validateClockProgression(c1, det.parseSceneClock('<scene>Monday, 16 Mar, 09:00</scene>'));
assert.equal(wd.resolved?.weekday, 'Monday');
assert.equal(wd.autoCorrected, undefined);
const wdBad = det.validateClockProgression(c1, det.parseSceneClock('<scene>Friday, 16 Mar, 09:00</scene>'));
assert.equal(wdBad.resolved?.raw, 'Monday, 16 Mar, 09:00');
assert.equal(det.parseSceneClock('He read a letter dated Monday, 2 Mar, 09:00 aloud.'), null, 'prose dates must not move the clock');

// Roll tags + tapped-choice matching + deterministic roll
assert.equal(det.extractRollTag('Wait quietly [roll:careful]'), 'careful');
assert.equal(det.stripRollTags('Wait quietly [roll:careful]'), 'Wait quietly');
assert.equal(det.resolveRoll('careful', () => 0.5).total, 11 + 2);
assert.equal(det.resolveRoll('wild', () => 0.99).outcome, 'CRITICAL SUCCESS');
assert.equal(det.resolveRoll('wild', () => 0).outcome, 'CRITICAL FAILURE');

// Ending detection and prose extraction
assert.equal(det.detectEnding('He shrugs.\n\n"Coming?"'), 'question_or_offer');
assert.equal(det.detectEnding('She leaves.'), 'action_beat');
assert.equal(det.extractProse('Hi <vox>there</vox>.\n<item k="got">Key</item>\n<choices><c k="x">a</c></choices>'), 'Hi there.');

// XML Auto-Healer
const healed = det.healWeftXml('<scene>Monday, 16 Mar, 09:00</scene>\n<choices><c k="careful">Wait</c>');
assert.ok(healed.healedTags.includes('choices'));
assert.ok(healed.text.includes('</choices>'));
assert.equal(det.healWeftXml('<scene/>').healedTags.length, 0, 'self-closing tags are not open');

// Fall speed clamping + milestone 3x
assert.equal(det.computeClampedMeterDelta(4, 'slow', false), 3);
assert.equal(det.computeClampedMeterDelta(4, 'slow', true), 9);
assert.equal(det.computeClampedMeterDelta(4, 'realistic', false), 2);
assert.equal(det.computeClampedMeterDelta(1, 'moderate', false), 0);

// Full mock Spindle integration test (Pre-Turn + Post-Turn)
const memStorage = new Map();
const frontendEvents = [];
const mockSpindle = {
  host: { capabilities: { 'decisions-v1': 1 } },
  log: { info: () => {}, warn: () => {}, error: () => {} },
  storage: {
    read: async (k) => {
      if (!memStorage.has(k)) throw new Error('ENOENT');
      return memStorage.get(k);
    },
    write: async (k, v) => {
      memStorage.set(k, v);
    }
  },
  decisions: {
    evaluate: async ({ questions }) => {
      if ('scene_mode' in questions) {
        return {
          answers: {
            is_ooc: { probability: 0.02 },
            is_timeskip: { probability: 0.05 },
            scene_mode: { choice: 'phone_text', confidence: 0.91 },
            needs_prop: { probability: 0.2 },
            pushing_intimacy: { probability: 0.85 },
            risk_category: { choice: 'careful', confidence: 0.82 },
            fire_timer_or_seed: { probability: 0.8 },
            motivated_interrupt: { probability: 0.1 },
            surprise_source: { choice: 'personality', confidence: 0.7 }
          }
        };
      }
      return {
        answers: {
          bond_shift: { score: 3 },
          spark_shift: { score: 2.5 },
          heat_shift: { score: 1 },
          is_milestone: { probability: 0.15 },
          ending_type: { choice: 'question_or_offer', confidence: 0.9 },
          story_arc: { choice: 'escalation', confidence: 0.85 },
          audit_godmode: { probability: 0.88 },
          audit_omniscience: { probability: 0.1 },
          audit_address_slip: { probability: 0.05 },
          audit_backbone_fold: { probability: 0.1 }
        }
      };
    }
  },
  registerInterceptor: () => {},
  onFrontendMessage: () => {},
  sendToFrontend: (p) => frontendEvents.push(p)
};

const store = new WeftStore(mockSpindle);
await store.ready;
const st = await store.getChatState('chat_1');
st.weftVars.dice_mode = 'choices';
st.lastChoices = [{ index: 1, kind: 'careful', heat: 1, text: 'Wait quietly', stakes: '', requirement: '', modifier: 2 }];
st.npcs['Aarav'] = {
  name: 'Aarav',
  role: 'Rival',
  address: 'yaar',
  mood: 'Guarded',
  want: 'Space',
  bond: 25,
  spark: 20,
  heat: 0,
  color: '#e06c75',
  present: true,
  lastUpdatedTurn: 0
};
st.timers.push({ id: 't1', label: 'Rainstorm hits at midnight', kind: 'timer', resolved: false, createdAtTurn: 0 });
await store.saveChatState(st);

const res = await handlePreTurnIntercept(
  mockSpindle,
  store,
  [
    { role: 'system', content: 'STATIC PRE-HISTORY SYSTEM PROMPT' },
    { role: 'user', content: 'I text him and lean in closer.' }
  ],
  { chatId: 'chat_1', generationType: 'normal' }
);

assert.ok(!Array.isArray(res) && res.messages.length === 3, 'Should append 1 post-history director message');
assert.equal(res.messages[0].content, 'STATIC PRE-HISTORY SYSTEM PROMPT', 'Pre-history system prompt must remain untouched');
const injected = String(res.messages[2].content);
assert.ok(injected.includes('[Weft Dynamic Module · Texting]'), 'Should inject texting module');
assert.ok(injected.includes('[Intimacy Gate · Earned]'), 'Should enforce earned intimacy gate');
assert.ok(!injected.includes('[Weft Dice Roll]'), 'Typed replies must never roll');
assert.ok(injected.includes('[World Moves]'), 'Should trigger pending timer');

// Tapped choice (drawer tag) rolls and the tag never reaches the model, history included
const tapped = await handlePreTurnIntercept(
  mockSpindle,
  store,
  [
    { role: 'system', content: 'SYS' },
    { role: 'user', content: 'Earlier tapped choice [roll:wild]' },
    { role: 'assistant', content: 'ok' },
    { role: 'user', content: 'Wait quietly [roll:careful]' }
  ],
  { chatId: 'chat_1', generationType: 'normal' }
);
assert.ok(!Array.isArray(tapped));
const tappedText = JSON.stringify(tapped.messages);
assert.ok(!/\[roll:/i.test(tappedText), 'roll tags must be stripped from every message');
assert.ok(tapped.messages.some((m) => String(m.content).includes('[Weft Dice Roll] Approach=careful (+2)')), 'tapped choice rolls with its kind modifier');

// [roll:none] (drawer toggle off) suppresses; exact card text (preset card tap) rolls
const noRoll = await handlePreTurnIntercept(mockSpindle, store, [{ role: 'user', content: 'Wait quietly [roll:none]' }], { chatId: 'chat_1' });
assert.ok(!JSON.stringify(noRoll).includes('Weft Dice Roll'));
const cardTap = await handlePreTurnIntercept(mockSpindle, store, [{ role: 'user', content: 'Wait quietly.' }], { chatId: 'chat_1' });
assert.ok(JSON.stringify(cardTap).includes('Weft Dice Roll'));

// Timer fires once, then waits before re-firing
const t1 = (await store.getChatState('chat_1')).timers[0];
assert.equal(typeof t1.lastFiredTurn, 'number', 'fired timer is marked');

// Run Post-Turn engine
await handlePostTurn(mockSpindle, store, {
  chatId: 'chat_1',
  messageId: 'm_1',
  userMessage: 'I text him and lean in closer.',
  content:
    '<scene>Saturday, 14 Mar, 23:50</scene>\nA subtle warmth—not anger, just caution—passes over his face.\n<item k="clue">Torn train ticket</item>\n<lore term="Old Wing">Locked east dormitory corridor.</lore>'
});

const updated = await store.getChatState('chat_1');
assert.equal(updated.items.length, 1, 'Should scrape <item>');
assert.equal(updated.lore.length, 1, 'Should scrape <lore>');
assert.equal(updated.arc, 'escalation', 'Should update arc');
assert.ok(updated.npcs['Aarav'].bond > 25 && updated.npcs['Aarav'].bond <= 28, 'Bond delta must obey slow fall_speed cap');
assert.ok(updated.lastTelemetry?.slopHits.includes('contrastive-negation'), 'Should detect contrastive negation slop');
assert.ok(updated.lastTelemetry?.auditFlags.some((f) => f.code === 'godmode'), 'Should flag godmode above 0.80');
assert.ok(frontendEvents.length >= 2, 'Should broadcast state updates to frontend');

// Swipe/regenerate of the SAME message must not double-apply meters or turn count
const turnAfterFirst = updated.turnCount;
const bondAfterFirst = updated.npcs['Aarav'].bond;
await handlePostTurn(mockSpindle, store, {
  chatId: 'chat_1',
  messageId: 'm_1',
  userMessage: 'I text him and lean in closer.',
  content: '<scene>Saturday, 14 Mar, 23:55</scene>\nHe waits.\n<item k="clue">Torn train ticket</item>'
});
const swiped = await store.getChatState('chat_1');
assert.equal(swiped.turnCount, turnAfterFirst, 'swipe keeps the same turn count');
assert.equal(swiped.npcs['Aarav'].bond, bondAfterFirst, 'swipe does not stack bond');
assert.equal(swiped.items.length, 1);

// Resolved timers don't resurrect when the model re-mentions them
const tm = swiped.timers[0];
tm.resolved = true;
await store.saveChatState(swiped);
await handlePostTurn(mockSpindle, store, {
  chatId: 'chat_1',
  messageId: 'm_2',
  content: 'Rain falls. <timer>' + tm.label + '</timer>'
});
assert.equal((await store.getChatState('chat_1')).timers.filter((t) => t.label === tm.label).length, 1);

// Multi-NPC: only the focus character's meters move
const focusSpindle = {
  ...mockSpindle,
  decisions: {
    evaluate: async () => ({
      answers: {
        bond_shift: { score: 4 }, spark_shift: { score: 1 }, heat_shift: { score: 1 },
        is_milestone: { probability: 0 }, focus_npc: { choice: 'Meera', confidence: 0.9 }
      }
    })
  }
};
const fs2 = await store.getChatState('chat_2');
for (const n of ['Aarav', 'Meera']) {
  fs2.npcs[n] = { name: n, role: 'Cast', address: n, mood: '', want: '', bond: 30, spark: 30, heat: 0, color: '#fff', present: true, lastUpdatedTurn: 0 };
}
await handlePostTurn(focusSpindle, store, { chatId: 'chat_2', messageId: 'x1', content: 'Meera smiles.' });
const fs2b = await store.getChatState('chat_2');
assert.ok(fs2b.npcs['Meera'].bond > 30, 'focus NPC moves');
assert.equal(fs2b.npcs['Aarav'].bond, 30, 'bystander does not move');
assert.equal(fs2b.recentEndings.length, 1, 'heuristic ending recorded even when no ending_type answer');

// Decision model that hangs must not stall the interceptor
const hangSpindle = { ...mockSpindle, decisions: { evaluate: () => new Promise(() => {}) } };
const cfgFast = store.getConfig();
const realTimeout = global.setTimeout;
global.setTimeout = (fn, ms, ...a) => realTimeout(fn, ms > 1000 ? 50 : ms, ...a); // compress the 15s guard
const hung = await handlePreTurnIntercept(hangSpindle, store, [{ role: 'user', content: 'Hello there' }], { chatId: 'chat_3' });
global.setTimeout = realTimeout;
assert.ok(hung, 'pre-turn survives a hung Decision call');

// Config normalization survives junk from the frontend
const { normalizeConfig } = await import('../src/backend/store.ts');
const norm = normalizeConfig({ thresholds: { ooc: 'abc', milestone: 5 }, features: null, intimacyThresholds: { minBond: -9 } });
assert.equal(norm.thresholds.ooc, 0.75);
assert.equal(norm.thresholds.milestone, 1);
assert.equal(norm.intimacyThresholds.minBond, 0);
assert.equal(norm.features.preTurnDirector, true);

console.log('ALL WEFT COMPANION TESTS PASSED!');
