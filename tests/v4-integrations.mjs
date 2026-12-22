import assert from "node:assert/strict";

import {
  formatCortexSummary,
  queryCortexContext,
} from "../src/v4/director/cortexContext.ts";
import {
  findResolvedWorldItemsFromBook,
  parseLumiBooksCodex,
} from "../src/v4/director/worldBookContext.ts";
import {
  createDefaultConfig,
  normalizeConfig,
} from "../src/v4/runtime/config.ts";
import { renderCodex, renderMore, renderWorld } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS ${name}`);
}

console.log("Running v4-integrations tests...");

await test("findResolvedWorldItemsFromBook flags resolved timers & threads conservatively", () => {
  const story = {
    world: {
      timers: [
        { id: "tm1", label: "Bua reaches fourth floor corridor", status: "active" },
        { id: "tm2", label: "Flight to Mumbai departs", status: "active" },
        { id: "tm3", label: "Already done timer", status: "resolved" },
      ],
      threads: [
        { id: "th1", text: "Find the missing brass key", status: "active" },
      ],
    },
  };
  const entries = [
    {
      id: "ch5",
      bookId: "wb1",
      bookName: "LumiBooks",
      label: "Chapter 5: Hallway",
      keys: [],
      content: "Bua arrived at the fourth floor corridor and caught them talking. The missing brass key was finally revealed behind the mirror.",
      constant: false,
      order: 5,
    },
  ];
  const res = findResolvedWorldItemsFromBook(story, entries);
  assert.equal(res.length, 2);
  assert.equal(res[0].kind, "timer");
  assert.equal(res[0].targetId, "tm1");
  assert.equal(res[1].kind, "thread");
  assert.equal(res[1].targetId, "th1");
});

await test("parseLumiBooksCodex parses structured facts read-only and hides secrets as spoilers", () => {
  const entries = [
    {
      id: "c1",
      bookId: "wb1",
      bookName: "LumiBooks",
      label: "Character: Devangi",
      keys: ["Devangi"],
      content: "Role: Fiancée\nLocation: Indore suite\nSecret: Keeps a spare key\nShe is sharp and guarded.",
      constant: false,
      order: 1,
    },
    {
      id: "ch1",
      bookId: "wb1",
      bookName: "LumiBooks",
      label: "Chapter 1: Arrival",
      keys: [],
      content: "They checked into the suite.",
      constant: false,
      order: 2,
    },
  ];
  const parsed = parseLumiBooksCodex(entries);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, "Devangi");
  assert.equal(parsed[0].category, "Character");
  assert.equal(parsed[0].facts.find(f => f.label === "Secret").spoiler, true);
  assert.equal(parsed[0].facts.find(f => f.label === "Role").spoiler, false);
});

await test("queryCortexContext enforces opt-in default, deadline, userId, and secret redaction", async () => {
  const def = createDefaultConfig();
  assert.equal(def.cortexMemory.enabled, false);
  const norm = normalizeConfig({ cortexMemory: { enabled: true, topK: 99, maxChars: 5000 } });
  assert.equal(norm.cortexMemory.enabled, true);
  assert.equal(norm.cortexMemory.topK, 15);
  assert.equal(norm.cortexMemory.maxChars, 1600);

  let seenArgs = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    memories: {
      cortex: {
        async query(args) {
          seenArgs = args;
          return {
            memories: [
              { content: "Promised to return the key before dawn.", finalScore: 0.91, type: "episode" },
              { content: "Met at the rooftop cafe.", finalScore: 0.72, type: "fact" },
            ],
          };
        },
      },
    },
  };
  const res = await queryCortexContext(host, {
    chatId: "chat_1",
    queryText: "key promise",
    userId: "u9",
    topK: 4,
    maxChars: 300,
  });
  assert.equal(seenArgs.userId, "u9");
  assert.equal(seenArgs.topK, 4);
  assert.equal(res.items.length, 2);
  assert.ok(res.summaryText.includes("[episode] Promised to return the key"));

  const fmt = formatCortexSummary([{ content: "A".repeat(400), finalScore: 0.5 }], 180);
  assert.ok(fmt.summaryText.length <= 180);

  const errHost = {
    log: { info() {}, warn() {}, error() {} },
    memories: {
      cortex: {
        async query() {
          throw new Error("Bearer sk-cortexsecret123456 failed");
        },
      },
    },
  };
  const errRes = await queryCortexContext(errHost, { chatId: "c", queryText: "hi" });
  assert.ok(errRes.error.includes("Cortex lookup failed"));
  assert.ok(!errRes.error.includes("sk-cortexsecret123456"));
});

await test("World, Codex Lore, and AI Cortex UI render escaped read-only sections cleanly", () => {
  const baseState = {
    chatId: "chat_live",
    config: createDefaultConfig(),
    capabilities: { decisions: true, presets: true, chat: true, generation: true, decisionsV1: true, worldBooks: true, cortex: true },
    publicView: { turn: 5, world: { place: "Suite", timeLabel: "10:00", weather: "" }, present: [], offscreen: [], choices: [], flags: [], cast: [] },
    rawWorld: {
      turn: 5,
      clock: { raw: "10:00" },
      place: { raw: "Suite" },
      weather: "",
      arc: "Act I",
      phase: "Setup",
      threads: [{ id: "th1", text: "Find brass key", firstSeenTurn: 1, lastSeenTurn: 4, status: "active", activeInLatest: true }],
      timers: [{ id: "tm1", label: "Bua arrives", status: "active", remainingTurns: 1, firstSeenTurn: 1, lastSeenTurn: 4 }],
      seeds: [],
      timeline: [],
      timeskips: [],
    },
    rawCodex: { turn: 5, lore: [], documents: [], artifacts: [] },
    rawRpg: { enabled: false, stats: [], effects: [], weapons: [], armor: [], accessories: [], skills: [], diceHistory: [], inventory: [], discoveries: [], quests: [] },
    rawComms: { phoneThreads: [], discordChannels: [], twitterPosts: [] },
    rawCast: { characters: [] },
    deadlines: [],
    preset: { presetId: null, isWeft: false, versionHint: null, hasNpcLives: false, variables: [] },
    conflicts: { compatible: true, isWeft: false, versionHint: null, hasNpcLives: false, conflicts: [], proposedFixes: [] },
    lastError: null,
    modules: [],
    backups: [],
    diagnostics: { recent: [] },
    recallLog: [],
    worldBookCatalog: {
      supported: true,
      books: [],
      autoDetectedIds: [],
      detectedSources: {},
      detectedChatId: "chat_live",
      entryCount: 10,
      lastMatchedCount: 0,
      lastMatched: [],
      latestChapter: null,
      parsedCodex: [
        {
          id: "cx1",
          title: "Devangi <script>x</script>",
          bookName: "LumiBooks",
          category: "Character",
          facts: [
            { label: "Role", value: "Partner", spoiler: false },
            { label: "Secret", value: "Hides spare key", spoiler: true },
          ],
          summary: null,
        },
      ],
      lastError: null,
      loadedAt: null,
    },
    cortexStatus: { supported: true, lastMatchedCount: 2, lastError: null, lastQueriedAt: new Date().toISOString() },
    resolvedSuggestions: [
      { id: "res_th1", kind: "thread", targetId: "th1", label: "Find brass key", chapterLabel: "Ch 5", evidence: "The key was revealed." },
    ],
    worldPulse: [],
    lastWorldTick: null,
    meterHistory: [],
    previouslyOn: null,
    directorQueue: [],
    lastRecall: null,
    auditFlags: [],
    decisionLog: [],
    laggingCount: 0,
  };
  const ui = {
    tab: "world",
    castFilter: "all",
    castSearch: "",
    codexTab: "lore",
    codexSearch: "",
    settingsTab: "ai",
    presetSearch: "",
    worldBookSearch: "",
    revealedSpoilers: new Set(),
    dismissedResolvedIds: new Set(),
    openSections: new Set(["more_cortex"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    promptPreview: null,
    samplePreviewText: null,
    samplePreviewError: null,
    showProvisional: false,
    timeskipSpan: "",
    timeskipActivity: "",
    pendingDeleteId: null,
    busyActions: new Set(),
  };

  const worldHtml = renderWorld(baseState, ui);
  assert.ok(worldHtml.includes("Looks Resolved in LumiBooks"));
  assert.ok(worldHtml.includes("Mark resolved"));

  const codexHtml = renderCodex(baseState, ui);
  assert.ok(codexHtml.includes("From LumiBooks Codex"));
  assert.ok(codexHtml.includes("Reveal 1 secret field"));
  assert.ok(!codexHtml.includes("Hides spare key"));
  assert.ok(!codexHtml.includes("<script>x</script>"));

  const moreHtml = renderMore(baseState, ui);
  assert.ok(moreHtml.includes("Memory Cortex (Native)"));
  assert.ok(moreHtml.includes("Use Memory Cortex"));
});

console.log(`v4-integrations: ${passed} passed`);
