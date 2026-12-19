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

// 2. Import TypeScript modules (Node 22+ strip-types) and exercise core logic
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

// XML Auto-Healer
const healed = det.healWeftXml('<scene>Monday, 16 Mar, 09:00</scene>\n<choices><c k="careful">Wait</c>');
assert.ok(healed.healedTags.includes('choices'));
assert.ok(healed.text.includes('</choices>'));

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
await store.init();
const st = await store.getChatState('chat_1');
st.weftVars.dice_mode = 'player';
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
assert.ok(injected.includes('[Weft Dice Roll]'), 'Should roll dice for careful approach');
assert.ok(injected.includes('[World Moves]'), 'Should trigger pending timer');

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

console.log('ALL WEFT COMPANION TESTS PASSED!');
