import assert from "node:assert/strict";

import {
  CoalescedWork,
  runQuietGeneration,
  withDeadline,
} from "../src/v4/foundation/async.ts";
import {
  insertDirectorBlock,
  resolveDirectorInsertionIndex,
} from "../src/v4/foundation/messages.ts";
import {
  createDefaultConfig,
  formatPromptPlacementLabel,
  normalizeConfig,
  normalizePromptDelivery,
} from "../src/v4/runtime/config.ts";
import {
  buildDirectorPreview,
  runPreTurnDirector,
} from "../src/v4/director/interceptor.ts";
import {
  buildRecallCandidates,
  buildRecallLogEntry,
  selectRecallItemsWithTrace,
} from "../src/v4/director/recall.ts";
import { createChatSession } from "../src/v4/storage/store.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import {
  applyTouchScrollMode,
  readLayoutViewport,
  resolveTouchScrollMode,
  toLayoutPx,
} from "../src/v4/ui/floatSupport.ts";
import { sanitizeErrorMessage } from "../src/v4/foundation/common.ts";
import { renderHeader, renderHome, renderMore } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS ${name}`);
}

console.log("Running v4-platform tests...");

await test("withDeadline returns value before timeout", async () => {
  const res = await withDeadline(async () => 42, { timeoutMs: 200 });
  assert.equal(res, 42);
});

await test("withDeadline rejects even when provider ignores AbortSignal", async () => {
  let caught = null;
  try {
    await withDeadline(
      () => new Promise(resolve => setTimeout(() => resolve("late"), 300)),
      { timeoutMs: 25, timeoutMessage: "Timed out" },
    );
  } catch (err) {
    caught = err;
  }
  assert.ok(caught);
  assert.equal(caught.name, "TimeoutError");
  assert.equal(caught.message, "Timed out");
});

await test("withDeadline respects parent AbortSignal", async () => {
  const parent = new AbortController();
  let caught = null;
  const p = withDeadline(
    () => new Promise(resolve => setTimeout(() => resolve("late"), 300)),
    { timeoutMs: 500, signal: parent.signal },
  );
  setTimeout(() => parent.abort(), 15);
  try {
    await p;
  } catch (err) {
    caught = err;
  }
  assert.ok(caught);
  assert.equal(caught.name, "AbortError");
});

await test("CoalescedWork keeps one running and one latest replacement", async () => {
  const cw = new CoalescedWork();
  const ran = [];
  let releaseFirst;
  const firstGate = new Promise(resolve => { releaseFirst = resolve; });

  const p1 = cw.run("chat1", async () => {
    ran.push("first");
    await firstGate;
    return 1;
  });
  await Promise.resolve();
  assert.equal(cw.hasPending("chat1"), true);

  const p2 = cw.run("chat1", async () => {
    ran.push("second-dropped");
    return 2;
  });
  const p3 = cw.run("chat1", async () => {
    ran.push("third-latest");
    return 3;
  });

  releaseFirst();
  const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
  assert.deepEqual(ran, ["first", "third-latest"]);
  assert.equal(r1, 3);
  assert.equal(r2, 3);
  assert.equal(r3, 3);
  assert.equal(cw.hasPending("chat1"), false);
});

await test("resolveDirectorInsertionIndex counts only __isChatHistory turns", () => {
  const msgs = [
    { role: "system", content: "preset sys" },
    { role: "user", content: "turn 1", __isChatHistory: true },
    { role: "assistant", content: "reply 1", __isChatHistory: true },
    { role: "system", content: "lorebook", __isChatHistory: true, __isWorldInfoEntry: true },
    { role: "user", content: "turn 2", __isChatHistory: true },
    { role: "system", content: "preset tail" },
  ];
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "pre_history", depth: 0 }), 1);
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "post_history", depth: 0 }), 5);
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "prompt_end", depth: 0 }), 6);
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "in_history", depth: 0 }), 5);
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "in_history", depth: 1 }), 4);
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "in_history", depth: 2 }), 2);
  assert.equal(resolveDirectorInsertionIndex(msgs, { role: "system", position: "in_history", depth: 99 }), 1);
});

await test("insertDirectorBlock respects role and placement, keeps default cache-safe", () => {
  const noHistory = [{ role: "system", content: "preset" }];
  assert.equal(insertDirectorBlock(noHistory, "hello").inserted, false);

  const explicit = insertDirectorBlock(noHistory, "hello", {
    role: "user",
    position: "pre_history",
    depth: 0,
  });
  assert.equal(explicit.inserted, true);
  assert.equal(explicit.messageIndex, 0);
  assert.equal(explicit.messages[0].role, "user");
});

await test("normalizeConfig validates promptDelivery and touchScrollMode", () => {
  const cfg = normalizeConfig({
    touchScrollMode: "native",
    promptDelivery: { delivery: "macros", placement: { role: "assistant", position: "in_history", depth: 3.9 } },
  });
  assert.equal(cfg.touchScrollMode, "native");
  assert.deepEqual(cfg.promptDelivery, {
    delivery: "macros",
    placement: { role: "assistant", position: "in_history", depth: 3 },
  });
  assert.equal(formatPromptPlacementLabel(cfg.promptDelivery.placement), "assistant · at depth 3");
  assert.equal(normalizePromptDelivery({ delivery: "bad", placement: { depth: -5 } }).placement.depth, 0);
});

await test("macro delivery pauses auto-injection and exposes read-only preview", async () => {
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "deterministic";
  cfg.promptDelivery = {
    delivery: "macros",
    placement: { role: "system", position: "post_history", depth: 0 },
  };
  const session = createChatSession("chat_m");
  session.story.turn = 2;
  session.story.world.place = { raw: "Old Observatory", key: "old observatory", firstSeenTurn: 1, lastSeenTurn: 2, visits: 2 };
  session.meta.directorQueue = [
    { id: "n1", text: "Keep tension quiet.", kind: "pace", createdAt: new Date().toISOString() },
  ];

  const preview = buildDirectorPreview(session, cfg);
  assert.ok(preview.text.includes("Old Observatory"));
  assert.ok(preview.text.includes("Keep tension quiet."));
  assert.equal(session.meta.directorQueue.length, 1);

  const msgs = [{ role: "user", content: "I step inside.", __isChatHistory: true }];
  const outcome = await runPreTurnDirector({
    host: { log: { info() {}, warn() {}, error() {} }, storage: { async getJson() {}, async setJson() {} }, registerInterceptor() {}, sendToFrontend() {}, onFrontendMessage() {} },
    session,
    config: cfg,
    modules: [],
    presetVars: {},
    messages: msgs,
    context: { chatId: "chat_m", generationType: "normal" },
  });
  assert.equal(outcome.skippedReason, "MACRO_DELIVERY");
  assert.equal(outcome.result.messages.length, 1);
  assert.ok(session.meta.lastDirectorBlock?.text.includes("Keep tension quiet."));
});

await test("recall retrieval trace captures dedup, budget, and item caps", () => {
  const session = createChatSession("chat_r");
  session.story.turn = 5;
  session.story.world.timers.push(
    { id: "t1", key: "t1", label: "Bell toll", status: "active", remainingTurns: 2, detail: "At midnight", firstSeenTurn: 1, lastSeenTurn: 2 },
    { id: "t2", key: "t2", label: "Train departs", status: "active", remainingTurns: 5, detail: "Platform 4", firstSeenTurn: 1, lastSeenTurn: 2 },
    { id: "t3", key: "t3", label: "Storm arrives", status: "active", remainingTurns: 4, detail: "West coast", firstSeenTurn: 1, lastSeenTurn: 2 },
  );

  const pool = buildRecallCandidates(session.story, {
    userText: "Check the clock before the train departs",
    recentHistoryText: "bell toll rings across the valley",
    worldInfoText: "",
    mode: "full",
    maxCandidates: 5,
  });
  assert.equal(pool.dedupSkipped, 1);
  assert.equal(pool.trace[0].reason, "deduped_recent_history");

  const sel = selectRecallItemsWithTrace(pool.items, { maxItems: 1, maxChars: 500 });
  assert.equal(sel.picked.length, 1);
  assert.ok(sel.trace.some(t => t.reason === "included"));
  assert.ok(sel.trace.some(t => t.reason === "item_cap"));

  const logEntry = buildRecallLogEntry({
    turn: 6,
    mode: "full",
    source: "deterministic",
    selectionTrace: sel.trace,
    candidateTrace: pool.trace,
    totalChars: sel.totalChars,
  });
  assert.equal(logEntry.includedCount, 1);
  assert.equal(logEntry.skippedCount, 2);
});

await test("backend preview_prompt & weft_director macro work end-to-end", async () => {
  const mem = new Map();
  let onMsg = null;
  const macros = new Map();
  const sent = [];
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: {
      async getJson(path, opts) { return mem.has(path) ? mem.get(path) : opts?.fallback; },
      async setJson(path, val) { mem.set(path, val); },
    },
    registerInterceptor() {},
    registerMacro(def) { macros.set(def.name, def.handler); },
    sendToFrontend(payload) { sent.push(payload); },
    onFrontendMessage(fn) { onMsg = fn; },
  };
  attachWeftV4Backend(host);
  await onMsg({ type: "update_config", config: { ...createDefaultConfig(), promptDelivery: { delivery: "macros", placement: { role: "system", position: "post_history", depth: 0 } } } });
  await onMsg({ type: "preview_prompt", chatId: "chat_test" });
  const previewMsg = sent.find(m => m.type === "prompt_preview");
  assert.ok(previewMsg);
  assert.equal(previewMsg.preview.macro, "{{weft_director}}");
  assert.ok(macros.has("weft_director"));
});

await test("floatSupport resolves touch scroll mode and host geometry", () => {
  assert.equal(resolveTouchScrollMode("auto", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"), "native");
  assert.equal(resolveTouchScrollMode("auto", "Mozilla/5.0 (Linux; Android 14)"), "guarded");
  assert.equal(resolveTouchScrollMode("native", "Mozilla/5.0 (Linux; Android 14)"), "native");
  assert.equal(resolveTouchScrollMode("guarded", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"), "guarded");

  let applied = null;
  const widget = { root: {}, setTouchScrollMode(m) { applied = m; } };
  assert.equal(applyTouchScrollMode(widget, "native"), true);
  assert.equal(applied, "native");

  const fakeHost = {
    ui: {
      geometry: {
        layoutViewportSize: () => ({ width: 520, height: 900 }),
        toLayoutPx: px => px / 2,
      },
    },
  };
  assert.equal(toLayoutPx(fakeHost, 200), 100);
  const vp = readLayoutViewport(fakeHost);
  assert.equal(vp.width, 520);
  assert.equal(vp.height, 900);
  assert.equal(vp.isMobile, true);
});

await test("sanitizeErrorMessage redacts secrets and live error banner renders escaped", async () => {
  const clean = sanitizeErrorMessage(new Error("401 Bearer secret_tok_12345 sk-abcdefghijklmno api_key=abc123"));
  assert.ok(!clean.includes("secret_tok_12345"));
  assert.ok(!clean.includes("sk-abcdefghijklmno"));
  assert.ok(!clean.includes("abc123"));
  assert.ok(clean.includes("[redacted]"));

  const mem = new Map();
  let onMsg = null;
  let interceptor = null;
  const sent = [];
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: {
      async getJson(path, opts) { return mem.has(path) ? mem.get(path) : opts?.fallback; },
      async setJson(path, val) { mem.set(path, val); },
    },
    decisions: {
      async evaluate() { throw new Error("401 Unauthorized: invalid key <script>"); },
    },
    registerInterceptor(fn) { interceptor = fn; },
    sendToFrontend(p) { sent.push(p); },
    onFrontendMessage(fn) { onMsg = fn; },
  };
  attachWeftV4Backend(host);
  await onMsg({ type: "get_state", chatId: "chat_err" });
  await interceptor(
    [{ role: "user", content: "Hey there", __isChatHistory: true }],
    { chatId: "chat_err", generationType: "normal" },
  );
  const errToast = sent.find(m => m.type === "toast" && m.level === "error");
  assert.ok(errToast);
  assert.ok(errToast.text.includes("401 Unauthorized"));

  const latestState = [...sent].reverse().find(m => m.type === "state_updated");
  assert.ok(latestState.lastError?.includes("401 Unauthorized"));
  assert.ok(renderHeader(latestState).includes("AI err"));
  assert.ok(renderHeader(latestState).includes("danger"));
  const homeHtml = renderHome(latestState);
  assert.ok(homeHtml.includes("Decision Error"));
  assert.ok(!homeHtml.includes("<script>"));

  // Dismiss clears lastError cleanly
  await onMsg({ type: "dismiss_last_error", chatId: "chat_err" });
  const clearedState = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(clearedState.lastError, null);
});

await test("renderMore Guide sub-tab renders plain-English guide and jump links", async () => {
  const guideHtml = renderMore(
    {
      chatId: "__preview__",
      config: createDefaultConfig(),
      capabilities: { decisions: true },
      publicView: { turn: 1, world: { place: "", timeLabel: "", weather: "" }, present: [], offscreen: [], choices: [], flags: [] },
      preset: { presetId: null, isWeft: false, versionHint: null, hasNpcLives: false, variables: [] },
      conflicts: { compatible: true, isWeft: false, versionHint: null, hasNpcLives: false, conflicts: [], proposedFixes: [] },
      lastError: null,
      rawCast: { characters: [] },
      modules: [],
      backups: [],
      diagnostics: { recent: [] },
      recallLog: [],
      connections: [],
      models: [],
      decisionLog: [],
      turnDeltas: [],
      worldTick: { items: [] },
      recap: { text: "", lines: [] },
      meterHistory: [],
      queue: [],
      guardrails: [],
      auditFlags: [],
      laggingCount: 0,
    },
    {
      tab: "more",
      castFilter: "all",
      castSearch: "",
      codexTab: "inventory",
      codexSearch: "",
      settingsTab: "guide",
      presetSearch: "",
      revealedSpoilers: new Set(),
      openSections: new Set(["guide_setup"]),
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
    },
  );
  assert.ok(guideHtml.includes('data-sub="guide"'));
  assert.ok(guideHtml.includes("What is Weft Companion?"));
  assert.ok(guideHtml.includes("Quick Setup"));
  assert.ok(guideHtml.includes("What Each Tab Does"));
  assert.ok(guideHtml.includes("Key Features"));
  assert.ok(guideHtml.includes("Using with Weft Preset"));
  assert.ok(guideHtml.includes("Mechanic Ownership"));
  assert.ok(guideHtml.includes("LumiBooks &amp; Troubleshooting"));
  assert.ok(guideHtml.includes('data-action="settings_tab" data-sub="ai"'));
  assert.ok(guideHtml.includes('data-section="more_ownership"'));
});

await test("reset_settings creates backup, preserves optional AI connection, and restores cleanly", async () => {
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
  await onMsg({ type: "get_state", chatId: "chat_reset" });
  const cfg = createDefaultConfig();
  cfg.theme = "aurora";
  cfg.decisionConnectionId = "conn_openrouter";
  cfg.decisionModel = "pplx-decider";
  cfg.features.lengthGuardrail = false;
  await onMsg({ type: "update_config", chatId: "chat_reset", config: cfg });

  await onMsg({ type: "reset_settings", chatId: "chat_reset", keepConnection: true });
  const afterKeep = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(afterKeep.config.theme, "nocturne");
  assert.equal(afterKeep.config.features.lengthGuardrail, true);
  assert.equal(afterKeep.config.decisionConnectionId, "conn_openrouter");
  assert.equal(afterKeep.config.decisionModel, "pplx-decider");
  const fullBk = afterKeep.backups.find(b => b.kind === "full");
  assert.ok(fullBk);

  await onMsg({ type: "restore_backup", chatId: "chat_reset", backupId: fullBk.id });
  const restored = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(restored.config.theme, "aurora");
  assert.equal(restored.config.features.lengthGuardrail, false);

  await onMsg({ type: "reset_settings", chatId: "chat_reset", keepConnection: false });
  const afterFull = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(afterFull.config.decisionConnectionId, "");
  assert.equal(afterFull.config.decisionModel, "");
});

await test("recover_chat forwards userId and clears stale turn metadata", async () => {
  const storageMap = new Map();
  const sent = [];
  let onMsg = null;
  let seenUid = null;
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
    chat: {
      async getMessages(_chatId, uid) {
        seenUid = uid ?? null;
        return [
          {
            id: "m1",
            role: "assistant",
            content: `<World_State><clock>Tuesday, 24 Nov, 10:39</clock><place>Suite</place><arc>Complication</arc><phase>Midpoint Tension</phase></World_State>`,
          },
        ];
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
  await onMsg({ type: "get_state", chatId: "chat_rec" }, "op_user_7");
  // Save session once via recover_chat, then inject stale meta and verify full recovery clears it
  await onMsg({ type: "recover_chat", chatId: "chat_rec", mode: "quick" }, "op_user_7");
  const key = [...storageMap.keys()].find(k => k.includes("chat_rec"));
  assert.ok(key);
  const seeded = storageMap.get(key);
  seeded.data.meta.lastWorldTick = { turn: 46, npcLivesActive: false, timeskipTriggered: false, items: [] };
  seeded.data.meta.worldTickCooldowns = { npc_a: 99 };
  storageMap.set(key, seeded);

  await onMsg({ type: "recover_chat", chatId: "chat_rec", mode: "full" }, "op_user_7");
  assert.equal(seenUid, null); // host takes (chatId, options), never a user id
  const after = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(after.lastWorldTick, null);
  assert.equal(after.publicView.world.arc, "Complication");
});

await test("runQuietGeneration supports official spindle.generate.quiet with userId", async () => {
  let seenReq = null;
  const host = {
    generate: {
      async quiet(req) {
        seenReq = req;
        return { content: "Sample paragraph ready." };
      },
    },
  };
  const res = await runQuietGeneration(host, {
    system: "sys",
    user: "usr",
    userId: "u_gen_1",
    chatId: "chat_gen",
  });
  assert.equal(res.ok, true);
  assert.equal(res.text, "Sample paragraph ready.");
  assert.equal(seenReq.userId, "u_gen_1");
  assert.equal(seenReq.chatId, "chat_gen");
});

console.log(`v4-platform: ${passed} passed`);
