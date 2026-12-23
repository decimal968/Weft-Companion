import assert from "node:assert/strict";

import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { runPostTurnPipeline } from "../src/v4/director/postTurn.ts";
import { buildAuditFixNote } from "../src/v4/director/guardrails.ts";
import { createDefaultConfig, createDefaultModules } from "../src/v4/runtime/config.ts";
import { createStoryMemory } from "../src/v4/engine/reconcile.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

function makeRichSession() {
  const session = createChatSession("chat-dv2");
  const story = createStoryMemory();
  story.turn = 8;
  story.world.place = { raw: "Dadar Pier", primary: "Dadar Pier", secondary: null };
  story.world.clock = {
    raw: "Sunday, 20 Dec, 22:20",
    weekday: "Sunday",
    day: 20,
    month: "Dec",
    hour: 22,
    minute: 20,
    minuteOfDay: 22 * 60 + 20,
  };
  story.world.seeds.push({
    id: "seed-key",
    key: "locker-key",
    label: "Locker 19 key",
    detail: "Porter left it behind",
    raw: "Locker 19 key",
    ageTurns: 6,
    status: "active",
    activeInLatest: true,
    manual: false,
    locked: false,
    firstSeenTurn: 2,
    lastSeenTurn: 8,
  });
  story.world.activeSeeds = [
    { label: "Locker 19 key", ageTurns: 6, detail: "Porter left it behind", raw: "Locker 19 key" },
  ];
  story.world.threads.push({
    id: "th-ledger",
    key: "ledger",
    text: "Recover the cargo manifest",
    status: "active",
    activeInLatest: true,
    manual: false,
    locked: false,
    firstSeenTurn: 1,
    lastSeenTurn: 8,
  });
  story.cast.characters.push(
    {
      id: "npc-meera",
      name: "Meera",
      aliases: [],
      roles: ["Contact"],
      addresses: [{ speaker: "Meera", term: "yaar" }],
      rawAddresses: [],
      presence: "present",
      mood: "Guarded",
      outfit: null,
      position: null,
      want: "Stay off Kulkarni's radar",
      thought: null,
      secret: "Hid the real manifest in Locker 19",
      activity: null,
      meters: {
        bond: { value: 30, stage: "Familiar", source: "weft", updatedTurn: 7 },
        spark: { value: 14, stage: "Noticed", source: "weft", updatedTurn: 7 },
        heat: null,
      },
      locks: {},
      pinned: true,
      manual: false,
      firstSeenTurn: 1,
      lastUpdatedTurn: 7,
      lastPresentTurn: 8,
      lastOffscreenTurn: null,
    },
    {
      id: "npc-dev",
      name: "Dev",
      aliases: [],
      roles: ["Broker"],
      addresses: [],
      rawAddresses: [],
      presence: "present",
      mood: "Calm",
      outfit: null,
      position: null,
      want: "Close the deal quietly",
      thought: null,
      secret: null,
      activity: null,
      meters: {
        bond: { value: 18, stage: "Acquaintance", source: "weft", updatedTurn: 6 },
        spark: { value: 4, stage: "Aware", source: "weft", updatedTurn: 6 },
        heat: null,
      },
      locks: {},
      pinned: false,
      manual: false,
      firstSeenTurn: 2,
      lastUpdatedTurn: 6,
      lastPresentTurn: 8,
      lastOffscreenTurn: null,
    },
    {
      id: "npc-kulkarni",
      name: "Kulkarni",
      aliases: [],
      roles: ["Inspector"],
      addresses: [],
      rawAddresses: [],
      presence: "offscreen",
      mood: null,
      outfit: null,
      position: null,
      want: "Find the ledger",
      thought: null,
      secret: null,
      activity: "Checking Platform 4 manifests",
      meters: { bond: null, spark: null, heat: null },
      locks: {},
      pinned: true,
      manual: false,
      firstSeenTurn: 1,
      lastUpdatedTurn: 5,
      lastPresentTurn: 3,
      lastOffscreenTurn: 5,
    },
  );
  session.story = story;
  session.meta.lastAssistantProse = "Meera kept her hand close to her coat pocket and refused to meet his eyes again.";
  return session;
}

await test("Pre-turn Decision v2 sends enriched state, handles seed payoff, pacing nudge, offscreen interrupt, and surprise_worthy in 1 call", async () => {
  const session = makeRichSession();
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "balanced";
  cfg.ownership.surprise = "managed";
  cfg.features.surpriseRoller = true;
  cfg.features.worldTick = true;

  let calls = 0;
  let capturedReq = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    decisions: {
      async evaluate(req) {
        calls++;
        capturedReq = req;
        for (const [k, q] of Object.entries(req.questions)) {
          assert.ok(typeof q.instructions === "string" && q.instructions.trim().length > 0, `Missing instructions on ${k}`);
        }
        return {
          model: "mock-decider-v2",
          answers: {
            is_ooc: { noul: 0.01 },
            scene_mode: { choice: "dialogue" }, // omitted confidence!
            needs_prop: { noul: 0.05 },
            pacing_nudge: { choice: "linger" }, // omitted confidence!
            pushing_intimacy: { noul: 0.04 },
            fire_timer_or_seed: { noul: 0.9 },
            interrupt_now: { noul: 0.88 },
            surprise_worthy: { noul: 0.84 },
          },
        };
      },
    },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  const out = await runPreTurnDirector({
    host,
    session,
    config: cfg,
    modules: createDefaultModules(),
    presetVars: {},
    messages: [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I tap the locker key against the saucer.", __isChatHistory: true },
    ],
    context: { chatId: "chat-dv2", generationType: "normal" },
    random: () => 0.1,
  });

  assert.equal(calls, 1, "Must remain strictly 1 batched pre-turn call");
  assert.equal(capturedReq.state.presentCast.length, 2);
  assert.equal(capturedReq.state.offscreenCast[0].name, "Kulkarni");
  assert.equal(capturedReq.state.activeSeeds[0].label, "Locker 19 key");

  const block = String(out.result.messages[2].content);
  assert.ok(block.includes("Locker 19 key"), "fire_timer_or_seed should nudge ripening seed when no timers exist");
  assert.ok(block.includes("[Pacing Cue]"), "pacing_nudge=linger should inject pacing cue even without confidence field");
  assert.ok(block.includes("[Offscreen Interruption]") && block.includes("Kulkarni"));
  assert.ok(block.includes("[Surprise Beat ·"), "surprise_worthy should trigger managed surprise beat");
});

await test("Pre-turn pacing_nudge=steady stays silent and surprise_worthy=false suppresses random surprise", async () => {
  const session = makeRichSession();
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "balanced";
  cfg.ownership.surprise = "managed";

  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    decisions: {
      async evaluate() {
        return {
          model: "mock-decider-v2",
          answers: {
            is_ooc: { noul: 0.01 },
            scene_mode: { choice: "dialogue" },
            needs_prop: { noul: 0.02 },
            pacing_nudge: { choice: "steady" },
            pushing_intimacy: { noul: 0.02 },
            fire_timer_or_seed: { noul: 0.1 },
            interrupt_now: { noul: 0.1 },
            surprise_worthy: { noul: 0.15 },
          },
        };
      },
    },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  const out = await runPreTurnDirector({
    host,
    session,
    config: cfg,
    modules: createDefaultModules(),
    presetVars: {},
    messages: [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I nod slowly.", __isChatHistory: true },
    ],
    context: { chatId: "chat-dv2", generationType: "normal" },
    random: () => 0,
  });

  const block = out.result.messages[2] ? String(out.result.messages[2].content) : "";
  assert.ok(!block.includes("[Pacing Cue]"));
  assert.ok(!block.includes("[Surprise Beat"));
  assert.equal(out.surpriseSource, null);
});

await test("Post-turn Decision v2 passes unrevealedSecrets, scores 2 NPCs without confidence, catches semantic_loop, and notes seed payoff in 1 call", async () => {
  const session = makeRichSession();
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "balanced";
  cfg.ownership.relations = "managed";

  let calls = 0;
  let capturedReq = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    decisions: {
      async evaluate(req) {
        calls++;
        capturedReq = req;
        for (const [k, q] of Object.entries(req.questions)) {
          assert.ok(typeof q.instructions === "string" && q.instructions.trim().length > 0, `Missing instructions on ${k}`);
        }
        return {
          model: "mock-decider-v2",
          answers: {
            bond_shift: { score: 5 }, // omitted confidence!
            spark_shift: { score: 4 },
            is_milestone: { noul: 0.2 },
            npc2_bond_shift: { score: 5 }, // second NPC!
            npc2_spark_shift: { score: 3 },
            timer_paid_off: { choice: "s1" }, // Locker 19 key
            audit_godmode: { noul: 0.05 },
            audit_omniscience: { noul: 0.05 },
            audit_address_slip: { noul: 0.05 },
            audit_backbone_fold: { noul: 0.05 },
            audit_semantic_loop: { noul: 0.92 },
          },
        };
      },
    },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  const outcome = await runPostTurnPipeline({
    host,
    session,
    config: cfg,
    presetVars: { fall_speed: "moderate" },
    sourceId: "src-dv2",
    content: `<scene>Dadar Pier | Sunday, 20 Dec, 22:25</scene>She glanced away and pulled her jacket tighter around her ribs.`,
    userMessage: "I hand over the brass key.",
  });

  assert.equal(calls, 1, "Must remain strictly 1 batched post-turn call");
  assert.ok(
    capturedReq.state.unrevealedSecrets.some(s => s.npc === "Meera" && s.secret.includes("Locker 19")),
    "unrevealedSecrets must be supplied for accurate audit_omniscience",
  );
  assert.ok(capturedReq.state.previousProseTail.includes("coat pocket"));

  assert.ok(outcome.metersAdjusted >= 2, "Both primary and secondary NPC should update");
  const meeraEntry = session.meta.meterHistory.find(e => e.characterName === "Meera" && e.meter === "bond");
  const devEntry = session.meta.meterHistory.find(e => e.characterName === "Dev" && e.meter === "bond");
  assert.ok(meeraEntry && devEntry, "Both NPC meter shifts should be recorded in Chronicle");

  const loopFlag = session.auditFlags.find(f => f.kind === "semantic_loop");
  assert.ok(loopFlag, "Expected semantic_loop guardrail flag");
  assert.ok(loopFlag.suggestedFix?.includes("Freshness guardrail"));

  assert.ok(
    session.decisionLog[0].summary.includes("payoff=seed:Locker 19 key"),
    "Detected seed payoff should be logged without auto-deleting user trackers",
  );
  assert.equal(session.story.world.seeds[0].status, "active");
  assert.ok(buildAuditFixNote({ kind: "semantic_loop", message: "loop", suggestedFix: null }).includes("Freshness"));
});

console.log(`\n============================================`);
console.log(`WEFT V4 DECISION INTELLIGENCE V2: ${passed} TESTS PASSED`);
console.log(`============================================`);
