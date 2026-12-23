import assert from "node:assert/strict";

import {
  appendMeterHistory,
  buildPreviouslyOnRecap,
  diffCharacterMeters,
  formatMeterDelta,
  formatTurnBeat,
  snapshotCharacterMeters,
} from "../src/v4/director/chronicle.ts";
import { runPostTurnPipeline } from "../src/v4/director/postTurn.ts";
import { createDefaultConfig } from "../src/v4/runtime/config.ts";
import { createStoryMemory } from "../src/v4/engine/reconcile.ts";
import { createChatSession } from "../src/v4/storage/store.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { renderHome, renderWorld } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

await test("snapshotCharacterMeters and diffCharacterMeters detect value & stage changes", () => {
  const story = createStoryMemory();
  story.turn = 3;
  story.cast.characters.push({
    id: "npc-meera",
    name: "Meera",
    aliases: [],
    roles: ["Contact"],
    addresses: [],
    rawAddresses: [],
    presence: "present",
    mood: "Guarded",
    outfit: null,
    position: null,
    want: null,
    thought: "Private secret thought",
    secret: "Never leak this secret",
    activity: null,
    meters: {
      bond: { value: 24, stage: "Acquaintance", source: "weft", updatedTurn: 3 },
      spark: { value: 12, stage: "Aware", source: "weft", updatedTurn: 3 },
      heat: null,
    },
    locks: {},
    pinned: false,
    manual: false,
    firstSeenTurn: 1,
    lastUpdatedTurn: 3,
    lastPresentTurn: 3,
    lastOffscreenTurn: null,
  });

  const before = snapshotCharacterMeters(story);
  story.cast.characters[0].meters.bond = { value: 30, stage: "Familiar", source: "decision", updatedTurn: 4 };
  story.cast.characters[0].meters.heat = { value: 10, stage: "Warm", source: "decision", updatedTurn: 4 };

  const deltas = diffCharacterMeters(before, story, 4, "decision", {
    milestoneCharacterIds: new Set(["npc-meera"]),
  });
  assert.equal(deltas.length, 2);

  const bond = deltas.find(d => d.meter === "bond");
  assert.equal(bond.before, 24);
  assert.equal(bond.after, 30);
  assert.equal(bond.delta, 6);
  assert.equal(bond.stageChanged, true);
  assert.equal(bond.milestone, true);
  assert.ok(formatMeterDelta(bond).includes("+6 (30) → Familiar ★"));

  const heat = deltas.find(d => d.meter === "heat");
  assert.equal(heat.before, null);
  assert.equal(heat.delta, null);
});

await test("appendMeterHistory deduplicates same key and caps length", () => {
  const first = [
    {
      id: "md1",
      turn: 4,
      characterId: "c1",
      characterName: "Meera",
      meter: "bond",
      before: 20,
      after: 22,
      delta: 2,
      stage: "Acquaintance",
      stageChanged: false,
      source: "weft",
      milestone: false,
    },
  ];
  const updated = appendMeterHistory(first, [{ ...first[0], after: 25, delta: 5 }], 2);
  assert.equal(updated.length, 1);
  assert.equal(updated[0].after, 25);

  const many = Array.from({ length: 5 }, (_, i) => ({
    ...first[0],
    id: `md_${i}`,
    turn: i + 1,
  }));
  const capped = appendMeterHistory([], many, 3);
  assert.equal(capped.length, 3);
});

await test("buildPreviouslyOnRecap produces spoiler-safe summary and omits NPC secrets/thoughts", () => {
  const story = createStoryMemory();
  story.turn = 8;
  story.world.arc = "Escalation";
  story.world.phase = "Midpoint Tension";
  story.world.place = { raw: "Dadar Pier", primary: "Dadar Pier", secondary: null };
  story.world.clock = {
    raw: "Sunday, 20 Dec, 22:45",
    weekday: "Sunday",
    day: 20,
    month: "Dec",
    hour: 22,
    minute: 45,
    minuteOfDay: 22 * 60 + 45,
  };
  story.world.timers.push({
    id: "t1",
    key: "sweep",
    label: "Harbor patrol",
    detail: null,
    raw: "Harbor patrol (2t)",
    remainingTurns: 2,
    status: "active",
    activeInLatest: true,
    manual: false,
    locked: false,
    firstSeenTurn: 5,
    lastSeenTurn: 8,
    lastReportedTurn: 8,
  });
  story.cast.characters.push({
    id: "npc-m",
    name: "Meera",
    aliases: [],
    roles: ["Contact"],
    addresses: [],
    rawAddresses: [],
    presence: "present",
    mood: null,
    outfit: null,
    position: null,
    want: null,
    thought: "TOP SECRET THOUGHT XYZ",
    secret: "TOP SECRET IDENTITY XYZ",
    activity: null,
    meters: { bond: null, spark: null, heat: null },
    locks: {},
    pinned: false,
    manual: false,
    firstSeenTurn: 1,
    lastUpdatedTurn: 8,
    lastPresentTurn: 8,
    lastOffscreenTurn: null,
  });
  story.turnHistory.push({
    turn: 8,
    sourceId: "s8",
    clockChanged: true,
    locationChanged: true,
    elapsedMinutes: 15,
    castAdded: [],
    becamePresent: [],
    becameOffscreen: [],
    observedMeters: [],
    threadsAdded: [],
    seedsAdded: [],
    timersAdded: ["Harbor patrol"],
    timeskipsAdded: 0,
    statusUpdated: false,
    newDiscoveries: [],
    expiredEffects: [],
    newDiceCount: 1,
    newNoticesCount: 0,
    newLore: ["Old Pier"],
    newDocuments: 0,
    newArtifacts: 0,
    phoneMessagesAdded: 1,
    discordMessagesAdded: 0,
    twitterPostsAdded: 0,
    actionCount: 3,
    warnings: [],
  });

  const recap = buildPreviouslyOnRecap(story, [
    {
      id: "md-1",
      turn: 8,
      characterId: "npc-m",
      characterName: "Meera",
      meter: "bond",
      before: 30,
      after: 34,
      delta: 4,
      stage: "Familiar",
      stageChanged: true,
      source: "decision",
      milestone: false,
    },
  ]);

  assert.ok(recap);
  assert.ok(recap.plainText.includes("Previously on…"));
  assert.ok(recap.plainText.includes("Dadar Pier"));
  assert.ok(recap.plainText.includes("Harbor patrol"));
  assert.ok(recap.plainText.includes("Meera · Bond +4"));
  assert.ok(!recap.plainText.includes("TOP SECRET"), "Recap must never leak private thoughts or secrets");

  const beat = formatTurnBeat(story.turnHistory[0]);
  assert.ok(beat.includes("moved scene"));
  assert.ok(beat.includes("+15m"));
  assert.ok(beat.includes("1 roll"));
});

await test("Post-turn pipeline records Decision meter shifts into meterHistory", async () => {
  const session = createChatSession("chat-chronicle");
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "balanced";
  cfg.ownership.relations = "managed";

  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    decisions: {
      async evaluate() {
        return {
          model: "mock-decider",
          answers: {
            bond_shift: { score: 5, confidence: 0.85 },
            spark_shift: { score: 4, confidence: 0.8 },
            is_milestone: { noul: 0.9 },
          },
        };
      },
    },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  // Turn 1 introduces Meera with baseline Bond 20 / Spark 10
  await runPostTurnPipeline({
    host,
    session,
    config: { ...cfg, decisionProfile: "deterministic" },
    presetVars: {},
    sourceId: "src-1",
    content: `<scene>Pier | Sunday, 20 Dec, 22:00</scene><World_State><npc>Name: Meera\nMood: Guarded\nBond: 20 | Acquaintance\nSpark: 10 | Aware</npc></World_State>Meera glances at the ferry.`,
    userMessage: "I wave.",
  });

  // Turn 2 triggers Decision meter adjustment
  await runPostTurnPipeline({
    host,
    session,
    config: cfg,
    presetVars: { fall_speed: "moderate" },
    sourceId: "src-2",
    content: `<scene>Pier | Sunday, 20 Dec, 22:05</scene>She steps closer and hands over the thermos.`,
    userMessage: "I share my coat with her.",
  });

  assert.ok((session.meta.meterHistory?.length ?? 0) >= 1, "Expected Decision meter delta recorded");
  const decEntry = session.meta.meterHistory.find(e => e.source === "decision");
  assert.ok(decEntry);
  assert.equal(decEntry.milestone, true);
  assert.ok(decEntry.delta > 0);
});

await test("Backend records manual meter nudges and Home/World UI escape recap & chronicle cleanly", async () => {
  const map = new Map();
  const sent = [];
  let frontendHandler = null;

  const host = {
    log: { info() {}, warn() {}, error() {} },
    host: { capabilities: { "decisions-v1": 1 } },
    storage: {
      async getJson(k, o) { return map.has(k) ? JSON.parse(JSON.stringify(map.get(k))) : (o?.fallback ?? null); },
      async setJson(k, v) { map.set(k, JSON.parse(JSON.stringify(v))); },
    },
    registerInterceptor() {},
    sendToFrontend(p) { sent.push(p); },
    onFrontendMessage(fn) { frontendHandler = fn; },
  };

  const backend = attachWeftV4Backend(host);
  await backend.store.ready;
  const session = await backend.store.getSession("chat-chr-ui");
  session.story.turn = 3;
  session.story.world.place = { raw: `Dock <b>7</b>`, primary: `Dock <b>7</b>`, secondary: null };
  session.story.cast.characters.push({
    id: "npc-a",
    name: "Asha",
    aliases: [],
    roles: ["Scout"],
    addresses: [],
    rawAddresses: [],
    presence: "present",
    mood: null,
    outfit: null,
    position: null,
    want: null,
    thought: null,
    secret: null,
    activity: null,
    meters: {
      bond: { value: 20, stage: "Acquaintance", source: "weft", updatedTurn: 3 },
      spark: null,
      heat: null,
    },
    locks: {},
    pinned: false,
    manual: false,
    firstSeenTurn: 1,
    lastUpdatedTurn: 3,
    lastPresentTurn: 3,
    lastOffscreenTurn: null,
  });
  await backend.store.saveSession(session);

  await frontendHandler({
    type: "edit_character",
    chatId: "chat-chr-ui",
    id: "npc-a",
    patch: { meters: { bond: 26 } },
  });

  const updated = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(updated.meterHistory.length, 1);
  assert.equal(updated.meterHistory[0].source, "manual");
  assert.equal(updated.meterHistory[0].delta, 6);
  assert.ok(updated.previouslyOn);

  const homeHtml = renderHome(updated);
  assert.ok(homeHtml.includes("Previously On&hellip;"));
  assert.ok(homeHtml.includes("Copy Recap"));
  assert.ok(!homeHtml.includes("Dock <b>7</b>"));
  assert.ok(homeHtml.includes("Dock &lt;b&gt;7&lt;/b&gt;"));

  const worldHtml = renderWorld(updated, {
    openSections: new Set(),
    timeskipSpan: "",
    timeskipActivity: "",
  });
  assert.ok(worldHtml.includes("Relationship Chronicle"));
  assert.ok(worldHtml.includes("+6 → 26"));
});

console.log(`\n============================================`);
console.log(`WEFT V4 STORY CHRONICLE: ${passed} TESTS PASSED`);
console.log(`============================================`);
