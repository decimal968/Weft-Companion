import assert from "node:assert/strict";

import {
  buildRecallCandidates,
  extractWorldInfoText,
  formatRecallBlock,
  selectRecallItems,
} from "../src/v4/director/recall.ts";
import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { createDefaultConfig, createDefaultModules } from "../src/v4/runtime/config.ts";
import { createStoryMemory } from "../src/v4/engine/reconcile.ts";
import { createChatSession } from "../src/v4/storage/store.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { renderHome } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

function buildRichStory() {
  const story = createStoryMemory();
  story.turn = 14;
  story.world.place = { raw: "Chai Tapri | Dadar East", primary: "Chai Tapri", secondary: "Dadar East" };
  story.world.clock = {
    raw: "Sunday, 20 Dec, 22:10",
    weekday: "Sunday",
    day: 20,
    month: "Dec",
    hour: 22,
    minute: 10,
    minuteOfDay: 22 * 60 + 10,
  };
  story.cast.characters.push({
    id: "npc-meera",
    name: "Meera",
    aliases: ["M"],
    roles: ["Station contact"],
    addresses: [{ speaker: "Meera", term: "yaar" }],
    rawAddresses: [],
    presence: "present",
    mood: "Guarded",
    outfit: null,
    position: null,
    want: "Keep the station inspectors quiet",
    thought: "Suspects Kulkarni",
    secret: "Holds the real cargo manifest inside her locker",
    activity: null,
    meters: {
      bond: { value: 34, stage: "Familiar", source: "weft", updatedTurn: 10 },
      spark: { value: 18, stage: "Noticed", source: "weft", updatedTurn: 10 },
      heat: null,
    },
    locks: { bond: true },
    pinned: true,
    manual: false,
    firstSeenTurn: 1,
    lastUpdatedTurn: 10,
    lastPresentTurn: 14,
    lastOffscreenTurn: null,
  });
  story.cast.characters.push({
    id: "npc-kulkarni",
    name: "Kulkarni",
    aliases: ["Inspector"],
    roles: ["Rail inspector"],
    addresses: [],
    rawAddresses: [],
    presence: "offscreen",
    mood: null,
    outfit: null,
    position: null,
    want: "Find the missing ledger",
    thought: null,
    secret: null,
    activity: "Checking freight manifests at Platform 4",
    meters: { bond: null, spark: null, heat: null },
    locks: {},
    pinned: false,
    manual: false,
    firstSeenTurn: 2,
    lastUpdatedTurn: 8,
    lastPresentTurn: 5,
    lastOffscreenTurn: 8,
  });
  story.world.timers.push({
    id: "timer-sweep",
    key: "kulkarni sweep",
    label: "Kulkarni freight sweep",
    detail: "Checks Platform 4 before midnight",
    raw: "Kulkarni freight sweep (2t): Checks Platform 4 before midnight",
    remainingTurns: 2,
    status: "active",
    activeInLatest: true,
    manual: false,
    locked: false,
    firstSeenTurn: 6,
    lastSeenTurn: 14,
    lastReportedTurn: 14,
  });
  story.codex.lore.push({
    key: "hawala-line",
    term: "Hawala-line",
    definition: "Old night courier ring operating behind Dadar East.",
    alternatives: [],
    firstSeenTurn: 2,
    lastSeenTurn: 2,
  });
  story.codex.artifacts.push({
    id: "art-slip",
    key: "freight-slip",
    kind: "prop",
    title: "Torn freight slip",
    sender: "Unknown",
    theme: "crimson",
    content: "<script>alert(1)</script>Platform 4 locker 19",
    containsMarkup: true,
    firstSeenTurn: 4,
    lastSeenTurn: 4,
  });
  story.rpg.inventory.push({
    name: "Brass Locker Key",
    type: "key",
    rarity: "uncommon",
    quantity: 1,
  });
  story.communications.phoneThreads.push({
    key: "meera",
    contact: "Meera",
    subtitle: null,
    deviceTime: "21:40",
    battery: 62,
    lastTurn: 9,
    messages: [
      {
        key: "m1",
        turn: 9,
        sender: "Meera",
        isPlayer: false,
        text: "Don't mention the locker tonight.",
        time: "21:40",
      },
    ],
  });
  return story;
}

await test("Full recall gathers cast, timer, lore, sanitized artifact, item, and phone history", () => {
  const story = buildRichStory();
  const pool = buildRecallCandidates(story, {
    userText: "I ask Meera about the Hawala-line and pull out my Brass Locker Key and freight slip.",
    mode: "full",
    includeSecrets: true,
  });

  const ids = pool.items.map(i => i.id);
  assert.ok(ids.includes("cast:npc-meera"));
  assert.ok(ids.includes("timer:timer-sweep"));
  assert.ok(ids.includes("lore:hawala-line"));
  assert.ok(ids.includes("item:brass locker key"));
  assert.ok(ids.includes("phone:meera"));

  const art = pool.items.find(i => i.id === "art:art-slip");
  assert.ok(art);
  assert.ok(!art.text.includes("<script>"), "Artifact markup must be stripped before prompt injection");

  const meera = pool.items.find(i => i.id === "cast:npc-meera");
  assert.ok(meera.text.includes("[locked]"));
  assert.ok(meera.text.includes("unrevealed to player"));
});

await test("Auto-deduplication skips facts already in recent history or LumiBooks World Info", () => {
  const story = buildRichStory();
  const worldInfoText = extractWorldInfoText(
    [
      {
        role: "system",
        content: "Hawala-line: Old night courier ring operating behind Dadar East.",
        __isWorldInfoEntry: true,
      },
    ],
    [{ content: "Brass Locker Key stamped with number 19" }],
  );

  const pool = buildRecallCandidates(story, {
    userText: "I ask Meera about the Hawala-line and Brass Locker Key.",
    recentHistoryText: "Don't mention the locker tonight.",
    worldInfoText,
    mode: "full",
  });

  const ids = pool.items.map(i => i.id);
  assert.ok(!ids.includes("lore:hawala-line"), "World Info lore should be deduped");
  assert.ok(!ids.includes("item:brass locker key"), "activatedWorldInfo item should be deduped");
  assert.ok(!ids.includes("phone:meera"), "Recent verbatim phone message should be deduped");
  assert.ok(pool.dedupSkipped >= 3);
});

await test("State-only mode skips prose lore/artifacts/secrets for LumiBooks Codex compatibility", () => {
  const story = buildRichStory();
  const pool = buildRecallCandidates(story, {
    userText: "I ask Meera about the Hawala-line and freight slip.",
    mode: "state_only",
    includeSecrets: true,
  });

  const ids = pool.items.map(i => i.id);
  assert.ok(!ids.includes("lore:hawala-line"));
  assert.ok(!ids.includes("art:art-slip"));
  const meera = pool.items.find(i => i.id === "cast:npc-meera");
  assert.ok(meera);
  assert.ok(meera.text.includes("Bond 34"));
  assert.ok(!meera.text.includes("Secret (unrevealed"));
  assert.ok(!meera.text.includes("Want:"));
});

await test("Budget cap limits recall items and character count and honors promotedId", () => {
  const story = buildRichStory();
  const pool = buildRecallCandidates(story, {
    userText: "I ask Meera about the Hawala-line, Brass Locker Key, and freight slip.",
    mode: "full",
  });
  const selected = selectRecallItems(pool.items, {
    maxItems: 3,
    maxChars: 340,
    promotedId: "timer:timer-sweep",
  });
  assert.equal(selected[0].id, "timer:timer-sweep");
  assert.ok(selected.length <= 3);
  const block = formatRecallBlock(selected);
  assert.ok(block.startsWith("[Relevant Memory]"));
  assert.ok(block.length <= 400);
});

await test("Pre-turn director injects recall_focus in single batched call and promotes picked memory", async () => {
  const session = createChatSession("chat-recall");
  session.story = buildRichStory();
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "balanced";

  let callCount = 0;
  let capturedRecallQuestion = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    decisions: {
      async evaluate(req) {
        callCount++;
        capturedRecallQuestion = req.questions.recall_focus ?? null;
        return {
          model: "mock-decider",
          answers: {
            is_ooc: { noul: 0.02 },
            scene_mode: { choice: "dialogue", confidence: 0.9 },
            needs_prop: { noul: 0.1 },
            pushing_intimacy: { noul: 0.05 },
            fire_timer_or_seed: { noul: 0.2 },
            recall_focus: { choice: "m2", confidence: 0.88 },
          },
        };
      },
    },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  const outcome = await runPreTurnDirector({
    host,
    session,
    config: cfg,
    modules: createDefaultModules(),
    presetVars: {},
    messages: [
      { role: "system", content: "STATIC SYSTEM" },
      { role: "user", content: "I ask Meera about the Hawala-line.", __isChatHistory: true },
    ],
    context: { chatId: "chat-recall", generationType: "normal" },
  });

  assert.equal(callCount, 1, "Must stay strictly one batched Decision call");
  assert.ok(capturedRecallQuestion, "recall_focus question should be batched when >=2 candidates");
  assert.ok(typeof capturedRecallQuestion.instructions === "string" && capturedRecallQuestion.instructions.length > 0);
  assert.ok(outcome.recalledCount >= 2);
  assert.equal(session.meta.lastRecall?.source, "decision");
  const injected = String(outcome.result.messages[2].content);
  assert.ok(injected.includes("[Relevant Memory]"));
  assert.equal(outcome.result.messages[0].content, "STATIC SYSTEM");
});

await test("Director's Queue persists, escapes HTML, survives GENERATION_STOPPED, and consumes on GENERATION_ENDED", async () => {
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

  attachWeftV4Backend(host);
  await frontendHandler({ type: "get_state", chatId: "chat-dirq" });
  await frontendHandler({
    type: "queue_director_note",
    chatId: "chat-dirq",
    text: "Start heavy rain <b>now</b>",
    kind: "atmosphere",
  });

  const armed = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(armed.directorQueue.length, 1);

  // Home UI renders queued note safely escaped
  const homeHtml = renderHome(armed);
  assert.ok(homeHtml.includes("Director&rsquo;s Queue"));
  assert.ok(!homeHtml.includes("<b>now</b>"));
  assert.ok(homeHtml.includes("&lt;b&gt;now&lt;/b&gt;"));

  // Interceptor injects it into the post-history director block
  const res1 = await interceptor(
    [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I step outside.", __isChatHistory: true },
    ],
    { chatId: "chat-dirq", generationType: "normal" },
  );
  assert.ok(String(res1.messages[2].content).includes("[Director Queue · This Turn Only]"));
  assert.ok(String(res1.messages[2].content).includes("Start heavy rain"));

  // Stopping generation must NOT consume the queued note
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g-stop", chatId: "chat-dirq", targetMessageId: "m1" });
  }
  for (const fn of events.get("GENERATION_STOPPED") ?? []) {
    await fn({ generationId: "g-stop", chatId: "chat-dirq" });
  }
  await frontendHandler({ type: "get_state", chatId: "chat-dirq" });
  const afterStop = [...sent].reverse().find(m => m.type === "init_state");
  assert.equal(afterStop.directorQueue.length, 1, "Queued note must survive stopped generation");

  // Successful generation consumes it once
  await interceptor(
    [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I step outside.", __isChatHistory: true },
    ],
    { chatId: "chat-dirq", generationType: "normal" },
  );
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g-ok", chatId: "chat-dirq", targetMessageId: "m2" });
  }
  for (const fn of events.get("GENERATION_ENDED") ?? []) {
    await fn({
      generationId: "g-ok",
      chatId: "chat-dirq",
      messageId: "m2",
      content: `<scene th="crimson">Street | Sunday, 20 Dec, 22:15 | Heavy rain</scene>Rain pours over the awning.`,
    });
  }
  await new Promise(r => setTimeout(r, 20));
  const afterOk = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(afterOk.directorQueue.length, 0, "Queued note must be consumed after successful reply");
});

console.log(`\n============================================`);
console.log(`WEFT V4 RECALL & DIRECTOR QUEUE: ${passed} TESTS PASSED`);
console.log(`============================================`);
