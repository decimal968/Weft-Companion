import assert from "node:assert/strict";

import { buildCoGmWhisper } from "../src/v4/director/whisper.ts";
import { computeMeterTrends } from "../src/v4/director/chronicle.ts";
import { findPossibleDuplicateCast } from "../src/v4/engine/castMerge.ts";
import { createStoryMemory } from "../src/v4/engine/reconcile.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { createDefaultConfig } from "../src/v4/runtime/config.ts";
import { renderHome, renderMore } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS ${name}`);
}

console.log("Running v4-experience tests...");

await test("buildCoGmWhisper turns raw Decision/Recall/Tick logs into plain English", () => {
  const whisper = buildCoGmWhisper({
    turn: 45,
    lastDecision: {
      turn: 45,
      phase: "pre",
      ok: true,
      summary: "mode=dialogue, mods=[], pace=linger, int=Maa, retry=1",
    },
    lastRecall: {
      turn: 45,
      mode: "full",
      items: [{ id: "r1", kind: "codex", label: "Brass Key", text: "", turn: 12, score: 5, source: "decision" }],
      dedupSkipped: 2,
      totalCandidates: 3,
      source: "decision",
    },
    worldBookMatched: 3,
  });
  assert.ok(whisper.includes("Kept tension simmering"));
  assert.ok(whisper.includes("opened room for Maa"));
  assert.ok(!whisper.includes("mode="));
  assert.ok(!whisper.includes("mods="));
});

await test("computeMeterTrends aggregates Bond/Spark/Heat deltas over recent window", () => {
  const history = [
    { id: "1", turn: 44, characterId: "c1", characterName: "Devangi", meter: "bond", before: 91, after: 95, delta: 4, stage: "close", stageChanged: false, source: "weft", milestone: false },
    { id: "2", turn: 45, characterId: "c1", characterName: "Devangi", meter: "bond", before: 95, after: 97, delta: 2, stage: "close", stageChanged: false, source: "decision", milestone: false },
    { id: "3", turn: 45, characterId: "c1", characterName: "Devangi", meter: "heat", before: 12, after: 10, delta: -2, stage: "simmer", stageChanged: false, source: "manual", milestone: false },
    { id: "4", turn: 10, characterId: "c1", characterName: "Devangi", meter: "bond", before: 10, after: 40, delta: 30, stage: "warm", stageChanged: true, source: "weft", milestone: true },
  ];
  const trends = computeMeterTrends(history, 45, 10);
  assert.equal(trends.c1.bond, 6);
  assert.equal(trends.c1.heat, -2);
});

await test("findPossibleDuplicateCast surfaces nickname prefixes without merging them", () => {
  const story = createStoryMemory();
  story.cast.characters = [
    {
      id: "a",
      name: "Devangi",
      aliases: [],
      roles: ["Fiancée"],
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
      meters: { bond: { value: 90, stage: "close", source: "weft", turn: 1 }, spark: null, heat: null },
      locks: {},
      pinned: true,
      manual: false,
      firstSeenTurn: 1,
      lastUpdatedTurn: 1,
      lastPresentTurn: 1,
      lastOffscreenTurn: null,
    },
    {
      id: "b",
      name: "Alex",
      aliases: [],
      roles: ["Friend"],
      addresses: [],
      rawAddresses: [],
      presence: "offscreen",
      mood: null,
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
      lastUpdatedTurn: 1,
      lastPresentTurn: null,
      lastOffscreenTurn: 1,
    },
    {
      id: "c",
      name: "Alexander",
      aliases: [],
      roles: ["Coworker"],
      addresses: [],
      rawAddresses: [],
      presence: "offscreen",
      mood: null,
      outfit: null,
      position: null,
      want: null,
      thought: null,
      secret: null,
      activity: null,
      meters: { bond: { value: 40, stage: "warm", source: "weft", turn: 2 }, spark: null, heat: null },
      locks: {},
      pinned: false,
      manual: false,
      firstSeenTurn: 2,
      lastUpdatedTurn: 2,
      lastPresentTurn: null,
      lastOffscreenTurn: 2,
    },
  ];
  const hints = findPossibleDuplicateCast(story);
  assert.equal(hints.length, 1);
  assert.equal(hints[0].sourceName, "Alex");
  assert.equal(hints[0].targetName, "Alexander");
});

await test("backend save_bookmark creates named chat backup and decluttered AI renders 4 accordions", async () => {
  const storageMap = new Map();
  const sent = [];
  let onMsg = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: {
      async getJson(k, o) {
        return storageMap.has(k) ? storageMap.get(k) : o?.fallback;
      },
      async setJson(k, v) {
        storageMap.set(k, structuredClone(v));
      },
    },
    registerInterceptor() {},
    sendToFrontend(p) {
      sent.push(p);
    },
    onFrontendMessage(fn) {
      onMsg = fn;
    },
  };
  attachWeftV4Backend(host);
  await onMsg({ type: "get_state", chatId: "chat_bm" });
  await onMsg({ type: "save_bookmark", chatId: "chat_bm", label: "Before door opens" });

  const latest = [...sent].reverse().find(m => m.type === "state_updated");
  assert.ok(latest.backups.some(b => b.kind === "chat" && b.reason === "Bookmark: Before door opens"));

  const ui = {
    tab: "more",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    settingsTab: "ai",
    presetSearch: "",
    worldBookSearch: "",
    revealedSpoilers: new Set(),
    dismissedResolvedIds: new Set(),
    dismissedDuplicateIds: new Set(),
    openSections: new Set(),
    decisionTestMessage: null,
    decisionTestOk: null,
    promptPreview: null,
    samplePreviewText: null,
    samplePreviewError: null,
    showProvisional: false,
    timeskipSpan: "",
    timeskipActivity: "",
    pendingDeleteId: null,
    confirmResetSettings: false,
    resetKeepConnection: true,
    busyActions: new Set(),
  };

  const aiHtml = renderMore(latest, ui);
  assert.ok(aiHtml.includes("Connection &amp; Mode"));
  assert.ok(aiHtml.includes("Memory &amp; Context"));
  assert.ok(aiHtml.includes("Guardrails &amp; Pacing"));
  assert.ok(aiHtml.includes("Advanced"));

  const homeHtml = renderHome(
    {
      ...latest,
      publicView: { ...latest.publicView, turn: 1 },
      coGmWhisper: "Kept tension simmering",
    },
    ui,
  );
  assert.ok(homeHtml.includes("Kept tension simmering"));
  assert.ok(homeHtml.includes("Save Points"));
  assert.ok(homeHtml.includes("+ Schedule &amp; Vibes"));
});

console.log(`v4-experience: ${passed} passed`);
