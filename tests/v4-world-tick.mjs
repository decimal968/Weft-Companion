import assert from "node:assert/strict";

import { collectWorldPulse, planWorldTick } from "../src/v4/director/worldTick.ts";
import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { createDefaultConfig, createDefaultModules } from "../src/v4/runtime/config.ts";
import { createStoryMemory } from "../src/v4/engine/reconcile.ts";
import { createChatSession } from "../src/v4/storage/store.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { renderWorld } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

function buildStoryWithLivingWorld() {
  const story = createStoryMemory();
  story.turn = 10;
  story.world.timers.push({
    id: "t-raid",
    key: "raid",
    label: "Inspector raid",
    detail: "Platform 4 search begins",
    raw: "Inspector raid (1t)",
    remainingTurns: 1,
    status: "active",
    activeInLatest: true,
    manual: false,
    locked: false,
    firstSeenTurn: 5,
    lastSeenTurn: 10,
    lastReportedTurn: 10,
  });
  story.world.seeds.push({
    id: "s-key",
    key: "missing-key",
    label: "Missing locker key",
    detail: "Mentioned by porter",
    raw: "Missing locker key",
    ageTurns: 7,
    status: "active",
    activeInLatest: true,
    manual: false,
    locked: false,
    firstSeenTurn: 3,
    lastSeenTurn: 10,
  });
  story.cast.characters.push({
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
    want: "Find the freight ledger",
    thought: null,
    secret: null,
    activity: "Checking Platform 4",
    meters: { bond: null, spark: null, heat: null },
    locks: {},
    pinned: true,
    manual: false,
    firstSeenTurn: 1,
    lastUpdatedTurn: 4,
    lastPresentTurn: 3,
    lastOffscreenTurn: 4,
  });
  story.cast.characters.push({
    id: "npc-here",
    name: "Meera",
    aliases: [],
    roles: ["Contact"],
    addresses: [],
    rawAddresses: [],
    presence: "present",
    mood: "Alert",
    outfit: null,
    position: null,
    want: null,
    thought: null,
    secret: null,
    activity: null,
    meters: { bond: null, spark: null, heat: null },
    locks: {},
    pinned: false,
    manual: false,
    firstSeenTurn: 1,
    lastUpdatedTurn: 10,
    lastPresentTurn: 10,
    lastOffscreenTurn: null,
  });
  return story;
}

await test("Collects due timers, ripening seeds, and stale offscreen NPCs (skips present NPCs)", () => {
  const story = buildStoryWithLivingWorld();
  const pulse = collectWorldPulse(story);
  const kinds = pulse.map(p => p.kind);
  assert.ok(kinds.includes("timer_due"));
  assert.ok(kinds.includes("seed_ripe"));
  assert.ok(kinds.includes("offscreen_npc"));
  assert.ok(!pulse.some(p => p.label === "Meera"), "Present NPC must not appear in offscreen pulse");
  assert.equal(pulse[0].kind, "timer_due", "Due timer should rank highest");
});

await test("planWorldTick diversifies kinds, respects cooldowns, and caps at 2 items", () => {
  const story = buildStoryWithLivingWorld();
  const plan1 = planWorldTick({ story, cooldowns: {}, nextTurn: 11 });
  assert.equal(plan1.items.length, 2);
  assert.notEqual(plan1.items[0].kind, plan1.items[1].kind);
  assert.ok(plan1.directive.includes("[World Tick · Offscreen Motion]"));

  // Immediately re-planning on next turn with those cooldowns committed skips them
  const plan2 = planWorldTick({
    story,
    cooldowns: plan1.proposedCooldowns,
    nextTurn: 12,
  });
  assert.ok(!plan2.items.some(i => i.id === plan1.items[0].id));
  assert.ok(!plan2.items.some(i => i.id === plan1.items[1].id));
});

await test("npc_lives active uses continuity-anchor header instead of competing directive", () => {
  const story = buildStoryWithLivingWorld();
  const plan = planWorldTick({ story, nextTurn: 11, npcLivesActive: true });
  assert.ok(plan.directive.includes("Continuity Anchor (npc_lives active)"));
});

await test("Recent timeskip boosts world tick header and wakes shorter-away offscreen NPCs", () => {
  const story = createStoryMemory();
  story.turn = 6;
  story.world.timeskips.push({
    turn: 6,
    from: "Sunday 20:00",
    length: "2 hours",
    to: "Sunday 22:00",
    events: [],
    changes: [],
    interrupted: false,
    haltReason: null,
  });
  story.cast.characters.push({
    id: "npc-dev",
    name: "Dev",
    aliases: [],
    roles: ["Runner"],
    addresses: [],
    rawAddresses: [],
    presence: "offscreen",
    mood: null,
    outfit: null,
    position: null,
    want: "Deliver the envelope",
    thought: null,
    secret: null,
    activity: "Heading across town",
    meters: { bond: null, spark: null, heat: null },
    locks: {},
    pinned: false,
    manual: false,
    firstSeenTurn: 3,
    lastUpdatedTurn: 5,
    lastPresentTurn: 5,
    lastOffscreenTurn: 5,
  });
  const plan = planWorldTick({ story, nextTurn: 7 });
  assert.equal(plan.timeskipTriggered, true);
  assert.ok(plan.directive.includes("[World Tick · Time Passed]"));
  assert.ok(plan.items.some(i => i.label === "Dev"));
});

await test("features.worldTick = false disables pre-turn injection", async () => {
  const session = createChatSession("chat-tick-off");
  session.story = buildStoryWithLivingWorld();
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "deterministic";
  cfg.features.worldTick = false;
  cfg.features.memoryRecall = false;

  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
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
      { role: "user", content: "I sip my chai.", __isChatHistory: true },
    ],
    context: { chatId: "chat-tick-off", generationType: "normal" },
  });
  assert.equal(out.worldTickCount, 0);
  assert.equal(out.result.messages.length, 2);
});

await test("Deferred worldTickCooldowns survive GENERATION_STOPPED and commit on GENERATION_ENDED; World tab renders escaped Pulse", async () => {
  const map = new Map();
  const events = new Map();
  const sent = [];
  let interceptor = null;
  let frontendHandler = null;

  const host = {
    log: { info() {}, warn() {}, error() {} },
    host: { capabilities: { "decisions-v1": 1 } },
    storage: {
      async getJson(k, o) { return map.has(k) ? JSON.parse(JSON.stringify(map.get(k))) : (o?.fallback ?? null); },
      async setJson(k, v) { map.set(k, JSON.parse(JSON.stringify(v))); },
    },
    registerInterceptor(fn) { interceptor = fn; },
    on(name, fn) {
      if (!events.has(name)) events.set(name, []);
      events.get(name).push(fn);
      return () => {};
    },
    sendToFrontend(p) { sent.push(p); },
    onFrontendMessage(fn) { frontendHandler = fn; },
  };

  const backend = attachWeftV4Backend(host);
  await backend.store.ready;
  await backend.store.saveConfig({
    ...createDefaultConfig(),
    decisionProfile: "deterministic",
  });
  const session = await backend.store.getSession("chat-tick");
  session.story = buildStoryWithLivingWorld();
  session.story.world.timers[0].label = `Raid <script>x</script>`;
  await backend.store.saveSession(session);

  await frontendHandler({ type: "get_state", chatId: "chat-tick" });
  const initial = [...sent].reverse().find(m => m.type === "init_state");
  assert.ok(initial.worldPulse.length >= 2);

  // World tab escapes HTML safely and offers one-tap buttons
  const worldHtml = renderWorld(initial, {
    openSections: new Set(),
    timeskipSpan: "",
    timeskipActivity: "",
  });
  assert.ok(worldHtml.includes("World Pulse"));
  assert.ok(!worldHtml.includes("<script>x</script>"));
  assert.ok(worldHtml.includes("&lt;script&gt;x&lt;/script&gt;"));
  assert.ok(worldHtml.includes("quick_director_note"));

  // First pre-turn proposes cooldowns and injects [World Tick]
  const res1 = await interceptor(
    [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I check the window.", __isChatHistory: true },
    ],
    { chatId: "chat-tick", generationType: "normal" },
  );
  assert.ok(String(res1.messages[2].content).includes("[World Tick"));

  // GENERATION_STOPPED must NOT commit cooldowns
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g-stop", chatId: "chat-tick", targetMessageId: "m1" });
  }
  for (const fn of events.get("GENERATION_STOPPED") ?? []) {
    await fn({ generationId: "g-stop", chatId: "chat-tick" });
  }
  assert.equal(Object.keys(session.meta.worldTickCooldowns ?? {}).length, 0);

  // Successful generation commits cooldowns
  await interceptor(
    [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I check the window.", __isChatHistory: true },
    ],
    { chatId: "chat-tick", generationType: "normal" },
  );
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g-ok", chatId: "chat-tick", targetMessageId: "m2" });
  }
  for (const fn of events.get("GENERATION_ENDED") ?? []) {
    await fn({
      generationId: "g-ok",
      chatId: "chat-tick",
      messageId: "m2",
      content: `<scene>Stall | Sunday, 20 Dec, 22:20</scene>Footsteps echo near Platform 4.`,
    });
  }
  await new Promise(r => setTimeout(r, 20));
  const after = await backend.store.getSession("chat-tick");
  assert.ok(Object.keys(after.meta.worldTickCooldowns ?? {}).length >= 1, "Cooldowns must commit on GENERATION_ENDED");
});

console.log(`\n============================================`);
console.log(`WEFT V4 WORLD TICK: ${passed} TESTS PASSED`);
console.log(`============================================`);
