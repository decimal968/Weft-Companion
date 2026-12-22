import assert from "node:assert/strict";

import {
  fetchWorldBookEntries,
  isLikelyMemoryBook,
  listHostWorldBooks,
  selectRelevantWorldBookContext,
} from "../src/v4/director/worldBookContext.ts";
import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { runPostTurnPipeline } from "../src/v4/director/postTurn.ts";
import {
  createDefaultConfig,
  createDefaultModules,
  normalizeConfig,
} from "../src/v4/runtime/config.ts";
import { createChatSession } from "../src/v4/storage/store.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { renderMore } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS ${name}`);
}

console.log("Running v4-worldbook-context tests...");

await test("normalizeConfig validates worldBookContext and defaults safely", () => {
  const def = createDefaultConfig();
  assert.equal(def.worldBookContext.enabled, false);
  assert.deepEqual(def.worldBookContext.bookIds, []);
  assert.equal(def.worldBookContext.maxChars, 900);

  const norm = normalizeConfig({
    worldBookContext: {
      enabled: true,
      bookIds: ["wb1", "wb1", " ", "wb2"],
      maxChars: 99999,
      feedPreTurn: false,
      feedPostTurn: true,
      dedupeRecall: false,
    },
  });
  assert.equal(norm.worldBookContext.enabled, true);
  assert.deepEqual(norm.worldBookContext.bookIds, ["wb1", "wb2"]);
  assert.equal(norm.worldBookContext.maxChars, 2400);
  assert.equal(norm.worldBookContext.feedPreTurn, false);
  assert.equal(norm.worldBookContext.feedPostTurn, true);
  assert.equal(norm.worldBookContext.dedupeRecall, false);
});

await test("isLikelyMemoryBook detects LumiBooks, Codex, and Memory titles", () => {
  assert.equal(isLikelyMemoryBook("LumiBooks — Devangi Story"), true);
  assert.equal(isLikelyMemoryBook("Story Codex"), true);
  assert.equal(isLikelyMemoryBook("Chapter Summaries"), true);
  assert.equal(isLikelyMemoryBook("Random Recipes"), false);
});

await test("listHostWorldBooks sorts likely memory books first and redacts errors", async () => {
  const host = {
    log: { info() {}, warn() {}, error() {} },
    world_books: {
      async list() {
        return {
          data: [
            { id: "b1", name: "World Lore Misc", entry_count: 4 },
            { id: "b2", name: "LumiBooks Memory", entry_count: 12 },
          ],
        };
      },
    },
  };
  const res = await listHostWorldBooks(host);
  assert.equal(res.supported, true);
  assert.equal(res.error, null);
  assert.equal(res.books[0].id, "b2");
  assert.equal(res.books[0].likelyMemory, true);

  const errHost = {
    log: { info() {}, warn() {}, error() {} },
    world_books: {
      async list() {
        throw new Error("Bearer sk-secret1234567890 failed");
      },
    },
  };
  const errRes = await listHostWorldBooks(errHost);
  assert.ok(errRes.error.includes("World Book list failed"));
  assert.ok(!errRes.error.includes("sk-secret1234567890"));
});

await test("selectRelevantWorldBookContext scores key matches, skips disabled, and caps budget", async () => {
  const host = {
    log: { info() {}, warn() {}, error() {} },
    world_books: {
      entries: {
        async list() {
          return {
            data: [
              { id: "e1", comment: "Disabled", keys: ["ring"], content: "Ignore me", enabled: false },
              {
                id: "e2",
                comment: "Chapter 2 · Rooftop Promise",
                keys: ["rooftop", "promise", "Devangi"],
                content: "Devangi promised she would never lie about the Indore key again.",
                enabled: true,
                order: 2,
              },
              {
                id: "e3",
                comment: "Random Tavern",
                keys: ["ale"],
                content: "Unrelated tavern gossip about barley prices.",
                enabled: true,
                order: 1,
              },
            ],
          };
        },
      },
    },
  };
  const loaded = await fetchWorldBookEntries(host, ["wb1"], new Map([["wb1", "LumiBooks"]]));
  assert.equal(loaded.entries.length, 2);

  const picked = selectRelevantWorldBookContext(loaded.entries, {
    queryText: "I remind her about the rooftop promise",
    names: ["Devangi"],
    maxChars: 300,
  });
  assert.equal(picked.items.length, 1);
  assert.ok(picked.summaryText.includes("Rooftop Promise"));
  assert.ok(picked.summaryText.length <= 300);
  assert.ok(picked.dedupeText.includes("indore key") || picked.dedupeText.includes("Indore key"));
});

await test("pre-turn and post-turn Decision AI receive worldBookContext without double-injecting prose", async () => {
  let preState = null;
  let postState = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    decisions: {
      async evaluate(req) {
        if (req.questions.is_ooc) {
          preState = req.state;
          return { answers: { is_ooc: { answer: 0.05 } } };
        }
        postState = req.state;
        return { answers: { audit_omniscience: { answer: 0.05 } } };
      },
    },
  };

  const session = createChatSession("wb_chat");
  session.story.turn = 2;
  session.story.codex.lore.push({
    key: "indore_key",
    term: "Indore Key",
    definition: "Hidden brass key behind the mirror in Indore.",
    alternatives: [],
    source: "weft",
    firstSeenTurn: 1,
    lastSeenTurn: 1,
  });
  session.story.cast.characters.push({
    id: "devangi",
    name: "Devangi",
    aliases: [],
    roles: ["partner"],
    presence: "present",
    pinned: true,
    mood: "guarded",
    want: "honesty",
    activity: "",
    secret: null,
    thought: null,
    addresses: [],
    rawAddresses: [],
    meters: { bond: { value: 60, stage: "warm", source: "weft", turn: 2 } },
    locks: {},
    lastPresentTurn: 2,
    firstSeenTurn: 1,
  });

  const cfg = createDefaultConfig();
  cfg.worldBookContext = {
    enabled: true,
    bookIds: ["wb1"],
    maxChars: 900,
    feedPreTurn: true,
    feedPostTurn: true,
    dedupeRecall: true,
  };

  const preOut = await runPreTurnDirector({
    host,
    session,
    config: cfg,
    modules: createDefaultModules(),
    presetVars: {},
    messages: [{ role: "user", content: "Do you remember the brass key?", __isChatHistory: true }],
    context: { chatId: "wb_chat", generationType: "normal" },
    worldBookContext: {
      summaryText: "[LumiBooks · Ch2] Devangi hid the brass key behind the mirror in Indore.",
      dedupeText: "Indore Key Hidden brass key behind the mirror in Indore.",
    },
  });

  assert.ok(preState.worldBookContext.includes("brass key"));
  // Raw World Book text must NOT be injected directly into chat prompt
  const injectedText = preOut.result.messages.map(m => String(m.content)).join("\n");
  assert.ok(!injectedText.includes("[LumiBooks · Ch2]"));
  // Lore item already present in World Book should be deduplicated out of recall
  assert.ok((session.meta.lastRecall?.dedupSkipped ?? 0) >= 1);

  await runPostTurnPipeline({
    host,
    session,
    config: cfg,
    presetVars: {},
    sourceId: "s1",
    content: "She glanced toward the mirror and said nothing.",
    userMessage: "Do you remember the brass key?",
    worldBookContext: "[LumiBooks · Ch2] Devangi hid the brass key behind the mirror in Indore.",
  });
  assert.ok(postState.worldBookContext.includes("brass key"));
});

await test("backend refresh_world_books, toggle_world_book, and AI UI render cleanly", async () => {
  const storageMap = new Map();
  const sent = [];
  let onMsg = null;
  let seenListUid = null;
  let seenEntriesUid = null;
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
    world_books: {
      async list(opts) {
        seenListUid = opts?.userId ?? null;
        return { data: [{ id: "wb_lumi", name: "LumiBooks Codex", entry_count: 5 }] };
      },
      entries: {
        async list(_id, opts) {
          seenEntriesUid = opts?.userId ?? null;
          return {
            data: [{ id: "e1", comment: "Arc 1", keys: ["Devangi"], content: "Met in Indore.", enabled: true }],
          };
        },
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
  await onMsg({ type: "get_state", chatId: "wb_ui" }, "user_42");
  await onMsg({ type: "toggle_world_book", chatId: "wb_ui", bookId: "wb_lumi" }, "user_42");
  assert.equal(seenListUid, "user_42");
  assert.equal(seenEntriesUid, "user_42");

  const latest = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(latest.config.worldBookContext.enabled, true);
  assert.deepEqual(latest.config.worldBookContext.bookIds, ["wb_lumi"]);
  assert.equal(latest.worldBookCatalog.entryCount, 1);

  const html = renderMore(latest, {
    tab: "more",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    settingsTab: "ai",
    presetSearch: "",
    revealedSpoilers: new Set(),
    openSections: new Set(["more_world_books"]),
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
  });
  assert.ok(html.includes("World Book Memory"));
  assert.ok(html.includes("LumiBooks Codex"));
  assert.ok(html.includes("1 active entry loaded"));
});

console.log(`v4-worldbook-context: ${passed} passed`);
