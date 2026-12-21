import assert from "node:assert/strict";

import {
  parseEffect,
  parseOffscreenCharacter,
} from "../src/v4/parsers/index.ts";

import {
  createDefaultConfig,
  createDefaultModules,
  normalizeConfig,
  normalizeModules,
} from "../src/v4/runtime/index.ts";

import {
  GenerationLifecycleTracker,
  migrateV3ChatState,
  recoverStoryFromMessages,
  shouldTrackGeneration,
  WeftV4Store,
} from "../src/v4/storage/index.ts";

import {
  applyPresetVariableChanges,
  detectPresetConflicts,
  restorePresetFromBackup,
  snapshotFromPresetDTO,
} from "../src/v4/bridge/index.ts";

import {
  rollVerifiedChoice,
  runPostTurnPipeline,
  runPreTurnDirector,
} from "../src/v4/director/index.ts";

import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { esc, renderCodex } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

function createMemoryStorage() {
  const map = new Map();
  return {
    map,
    async getJson(path, opts) {
      return map.has(path) ? JSON.parse(JSON.stringify(map.get(path))) : (opts?.fallback ?? null);
    },
    async setJson(path, value) {
      map.set(path, JSON.parse(JSON.stringify(value)));
    },
  };
}

function createMockPresetDTO(overrides = {}) {
  return {
    id: "preset-weft-141",
    name: "Weft Slow Burn v1.4.1",
    cache_revision: 4,
    prompt_order: [
      {
        id: "blk-dice",
        name: "Dice",
        variables: [
          {
            id: "v-dice",
            name: "dice_mode",
            type: "select",
            label: "Dice mode",
            defaultValue: "off",
            options: [
              { id: "off", label: "Off" },
              { id: "choices", label: "Choices" },
            ],
          },
          {
            id: "v-relations",
            name: "relations",
            type: "select",
            label: "Relations",
            defaultValue: "show",
            options: [
              { id: "off", label: "Off" },
              { id: "hidden", label: "Hidden" },
              { id: "show", label: "Show" },
            ],
          },
          {
            id: "v-tracker",
            name: "tracker_mode",
            type: "select",
            label: "Tracker",
            defaultValue: "compact",
            options: [
              { id: "off", label: "Off" },
              { id: "compact", label: "Compact" },
              { id: "full", label: "Full" },
            ],
          },
          {
            id: "v-surprise",
            name: "surprise",
            type: "switch",
            label: "Surprise",
            defaultValue: 0,
          },
          {
            id: "v-npc-lives",
            name: "npc_lives",
            type: "switch",
            label: "NPC lives & world limits",
            defaultValue: 0,
          },
          {
            id: "v-closing",
            name: "closing_guard",
            type: "switch",
            label: "Closing guard",
            defaultValue: 1,
          },
          {
            id: "v-content",
            name: "content_mode",
            type: "select",
            label: "Content mode",
            defaultValue: "explicit",
            options: [{ id: "explicit", label: "Explicit" }, { id: "clean", label: "Clean" }],
          },
          {
            id: "v-theme",
            name: "card_theme",
            type: "select",
            label: "Card theme",
            defaultValue: "crimson",
            options: [{ id: "crimson", label: "Crimson" }],
          },
        ],
      },
    ],
    metadata: {
      promptVariables: {
        "blk-dice": {
          dice_mode: "choices",
          relations: "off",
          tracker_mode: "off",
          surprise: 1,
          npc_lives: 1,
          closing_guard: 1,
        },
      },
      customSibling: { keep: true },
    },
    ...overrides,
  };
}

function createMockHost(presetDTO = createMockPresetDTO()) {
  const storage = createMemoryStorage();
  const events = new Map();
  const sent = [];
  let preset = JSON.parse(JSON.stringify(presetDTO));
  let interceptor = null;
  let frontendHandler = null;
  let decisionCalls = 0;

  const messages = [
    { id: "u1", role: "user", content: "I step into the chai stall." },
    {
      id: "a1",
      role: "assistant",
      content: `<scene th="crimson">Dadar East | Saturday, 19 Dec, 19:05 | Warm steam</scene>
<World_State><clock>Saturday, 19 Dec, 19:05</clock><place>Chai Tapri | Dadar East</place><npc>Name: Meera\nMood: Watchful\nSecret: Holds the manifest\nBond: 28 | Familiar</npc><arc>Setup</arc><phase>Early Simmer</phase></World_State>
<choices><c k="careful">*Sit quietly near the pillar* || low profile</c></choices>`,
      swipes: [
        `<scene th="crimson">ALT SWIPE WRONG | Saturday, 19 Dec, 19:05 | Nope</scene>`,
        `<scene th="crimson">Dadar East | Saturday, 19 Dec, 19:05 | Warm steam</scene>
<World_State><clock>Saturday, 19 Dec, 19:05</clock><place>Chai Tapri | Dadar East</place><npc>Name: Meera\nMood: Watchful\nSecret: Holds the manifest\nBond: 28 | Familiar</npc><arc>Setup</arc><phase>Early Simmer</phase></World_State>
<choices><c k="careful">*Sit quietly near the pillar* || low profile</c></choices>`,
      ],
      swipe_id: 1,
    },
  ];

  const host = {
    storage,
    sent,
    messages,
    getPreset: () => preset,
    getDecisionCalls: () => decisionCalls,
    log: { info() {}, warn() {}, error() {} },
    host: { capabilities: { "decisions-v1": 1, "composer-v1": 1 } },
    presets: {
      async getActive() {
        return { preset_id: preset.id, source: "chat", source_id: "c1" };
      },
      async get(id) {
        return id === preset.id ? JSON.parse(JSON.stringify(preset)) : null;
      },
      async update(id, patch) {
        assert.equal(id, preset.id);
        assert.equal(patch.expected_cache_revision, preset.cache_revision, "expected_cache_revision must match");
        preset = {
          ...preset,
          cache_revision: preset.cache_revision + 1,
          metadata: patch.metadata ?? preset.metadata,
        };
        return JSON.parse(JSON.stringify(preset));
      },
    },
    decisions: {
      async evaluate(req, opts) {
        decisionCalls++;
        assert.ok(opts && typeof opts === "object", "evaluate expects options object as 2nd arg");
        const answers = {};
        if (req.questions.ping) answers.ping = { noul: 0.92, confidence: 0.95 };
        if (req.questions.is_ooc) answers.is_ooc = { noul: 0.04, confidence: 0.96 };
        if (req.questions.scene_mode) answers.scene_mode = { choice: "phone_text", confidence: 0.89 };
        if (req.questions.needs_prop) answers.needs_prop = { noul: 0.12, confidence: 0.85 };
        if (req.questions.pushing_intimacy) answers.pushing_intimacy = { noul: 0.05, confidence: 0.9 };
        if (req.questions.bond_shift) answers.bond_shift = { score: 3, confidence: 0.8 };
        if (req.questions.spark_shift) answers.spark_shift = { score: 2, confidence: 0.7 };
        if (req.questions.is_milestone) answers.is_milestone = { noul: 0.1, confidence: 0.9 };
        if (req.questions.audit_godmode) answers.audit_godmode = { noul: 0.91, confidence: 0.92 };
        if (req.questions.audit_omniscience) answers.audit_omniscience = { noul: 0.08, confidence: 0.9 };
        if (req.questions.audit_address_slip) answers.audit_address_slip = { noul: 0.05, confidence: 0.9 };
        if (req.questions.audit_backbone_fold) answers.audit_backbone_fold = { noul: 0.02, confidence: 0.9 };
        return { model: "mock-decision", answers };
      },
    },
    chat: {
      async getMessages() {
        return messages;
      },
    },
    registerInterceptor(fn) {
      interceptor = fn;
    },
    on(name, handler) {
      if (!events.has(name)) events.set(name, []);
      events.get(name).push(handler);
      return () => {};
    },
    sendToFrontend(payload) {
      sent.push(payload);
    },
    onFrontendMessage(handler) {
      frontendHandler = handler;
    },
    async emit(name, payload) {
      for (const fn of events.get(name) ?? []) {
        await fn(payload);
      }
    },
    async runInterceptor(msgs, ctx) {
      return interceptor(msgs, ctx);
    },
    async sendFrontend(payload) {
      await frontendHandler(payload);
    },
  };

  return host;
}

await test("Parser bug fixes: parenthetical effect duration & offscreen meter stage", () => {
  const eff = parseEffect("Damp Cuff (10 min)");
  assert.equal(eff.name, "Damp Cuff");
  assert.equal(eff.durationMinutes, 10);

  const off = parseOffscreenCharacter("Meera: behind the stall | bond 28 (Familiar) | spark 10 Noticed");
  assert.ok(off);
  assert.equal(off.meters.bond.value, 28);
  assert.equal(off.meters.bond.stage, "Familiar");
  assert.equal(off.meters.spark.value, 10);
  assert.equal(off.meters.spark.stage, "Noticed");
});

await test("Config & modules normalize v3 shapes safely", () => {
  const cfg = normalizeConfig({ theme: "obsidian", decisionProfile: "fast", surpriseChance: 0.5 });
  assert.equal(cfg.theme, "obsidian");
  assert.equal(cfg.decisionProfile, "fast");
  const mods = normalizeModules({ phone_text: "Custom texting prompt", extra_mod: "Extra body" });
  assert.ok(mods.some(m => m.id === "phone_text" && m.content === "Custom texting prompt"));
  assert.ok(mods.some(m => m.id === "extra_mod"));
});

await test("V3 ChatState migration preserves NPCs, meters, trackers and lore", () => {
  const res = migrateV3ChatState({
    chatId: "chat-1",
    turnCount: 5,
    clock: "Saturday, 19 Dec, 19:05",
    place: "Dadar East | Chai Tapri",
    arc: "escalation",
    phase: "Building",
    npcs: {
      Meera: { name: "Meera", role: "Contact", bond: 32, spark: 10, present: true, secret: "Hidden manifest" },
    },
    timers: [{ label: "Kulkarni sweep", kind: "timer", resolved: false, createdAtTurn: 3 }],
    lore: [{ term: "Hawala-line", definition: "Courier network", turn: 1 }],
    props: [{ tag: "prop", title: "Slip", content: "<b>danger</b>", turn: 2 }],
  });
  assert.equal(res.migrated, true);
  assert.equal(res.story.cast.characters.length, 1);
  assert.equal(res.story.cast.characters[0].meters.bond.source, "migration");
  assert.equal(res.story.world.arc, "Escalation");
  assert.equal(res.story.world.timers.length, 1);
  assert.equal(res.story.codex.lore.length, 1);
  assert.equal(res.story.codex.artifacts[0].containsMarkup, true);
});

await test("Recovery uses active swipe only and ignores non-structured messages", () => {
  const host = createMockHost();
  const rec = recoverStoryFromMessages(host.messages, { mode: "full" });
  assert.equal(rec.appliedTurns, 1);
  assert.equal(rec.story.world.place.primary, "Chai Tapri");
  assert.equal(rec.story.cast.characters[0].name, "Meera");
});

await test("GenerationLifecycleTracker handles quiet, impersonate and background swipe", () => {
  const tracker = new GenerationLifecycleTracker();
  const quiet = tracker.beginFromInterceptor({ chatId: "c1", generationType: "quiet", userMessage: "" });
  assert.equal(shouldTrackGeneration(quiet), false);

  tracker.beginFromInterceptor({ chatId: "c1", generationType: "normal", userMessage: "Hi" });
  const started = tracker.attachStarted({ generationId: "g1", chatId: "c1", backgroundSwipe: true });
  assert.equal(shouldTrackGeneration(started), false);

  const consumed = tracker.consumeEnded({ generationId: "g1", chatId: "c1" });
  assert.ok(consumed);
  assert.equal(tracker.peek("c1"), null);
});

await test("Preset conflict detection detects overlaps, v1.4.1 npc_lives, and never disables Relations/Tracker", () => {
  const dto = createMockPresetDTO();
  const snap = snapshotFromPresetDTO(dto, "chat");
  assert.equal(snap.isWeft, true);
  assert.equal(snap.hasNpcLives, true);
  assert.equal(snap.versionHint, "1.4.1");

  const cfg = createDefaultConfig();
  cfg.ownership.dice = "managed";
  cfg.ownership.surprise = "managed";
  const report = detectPresetConflicts(snap, cfg);
  assert.equal(report.compatible, false);
  assert.ok(report.conflicts.some(c => c.id === "dice_overlap"));
  assert.ok(report.conflicts.some(c => c.id === "surprise_overlap"));
  assert.ok(report.conflicts.some(c => c.id === "v141_npc_lives_active"));
  // Never propose disabling relations or tracker
  assert.ok(!report.proposedFixes.some(f => f.name === "relations" || f.name === "tracker_mode"));
});

await test("Preset bridge creates backup, enforces expected_cache_revision, preserves sibling metadata, and restores", async () => {
  const host = createMockHost();
  const store = new WeftV4Store(host.storage);
  await store.ready;

  const writeRes = await applyPresetVariableChanges(
    host,
    store,
    "preset-weft-141",
    [{ blockId: "blk-dice", name: "dice_mode", value: "off" }],
    "Conflict merge test",
  );
  assert.equal(writeRes.ok, true);
  assert.equal(host.getPreset().cache_revision, 5);
  assert.equal(host.getPreset().metadata.promptVariables["blk-dice"].dice_mode, "off");
  assert.equal(host.getPreset().metadata.customSibling.keep, true);

  const restored = await restorePresetFromBackup(host, store, writeRes.backupId);
  assert.equal(restored.ok, true);
  assert.equal(host.getPreset().cache_revision, 6);
  assert.equal(host.getPreset().metadata.promptVariables["blk-dice"].dice_mode, "choices");
});

await test("Verified-tap dice rolls deterministically and rejects invalid kinds", () => {
  const roll = rollVerifiedChoice("story:1", "careful", () => 10);
  assert.ok(roll);
  assert.equal(roll.modifier, 2);
  assert.equal(roll.total, 12);
  assert.equal(roll.outcome, "success");
  assert.equal(rollVerifiedChoice("phone:1", "phone", () => 10), null);
});

await test("Full backend lifecycle: get_state -> interceptor -> generation -> Decision -> swipe -> test_decision", async () => {
  const host = createMockHost();
  attachWeftV4Backend(host);

  await host.sendFrontend({ type: "get_state", chatId: "chat-live" });
  const init = host.sent.find(m => m.type === "init_state");
  assert.ok(init);
  assert.equal(init.preset.hasNpcLives, true);
  assert.equal(init.publicView.turn, 0);

  // Register a verified choice tap
  await host.sendFrontend({
    type: "register_choice_tap",
    chatId: "chat-live",
    actionId: "story:1",
    text: "Check phone",
    kind: "investigate",
    modifier: 1,
  });

  // Run interceptor with flagged chat history + trailing preset nudge
  const intercepted = await host.runInterceptor(
    [
      { role: "system", content: "STATIC PREFIX" },
      { role: "user", content: "Check my phone [roll:investigate]", __isChatHistory: true },
      { role: "user", content: "PRESET CLOSING NUDGE" },
    ],
    { chatId: "chat-live", generationType: "normal", presetId: "preset-weft-141" },
  );

  // Static prefix MUST stay untouched
  assert.equal(intercepted.messages[0].content, "STATIC PREFIX");
  // Director block inserted after flagged history, BEFORE preset closing nudge
  assert.ok(intercepted.messages.length === 4);
  assert.ok(String(intercepted.messages[2].content).includes("[Weft Companion Director]"));
  assert.ok(String(intercepted.messages[2].content).includes("Verified Tap"));
  assert.ok(String(intercepted.messages[2].content).includes("Texting"));
  assert.equal(host.getDecisionCalls(), 1);

  // Emit generation started & ended
  await host.emit("GENERATION_STARTED", { generationId: "gen-1", chatId: "chat-live", targetMessageId: "m1" });
  await host.emit("GENERATION_ENDED", {
    generationId: "gen-1",
    chatId: "chat-live",
    messageId: "m1",
    content: `<scene th="crimson">Dadar East | Saturday, 19 Dec, 19:05 | Humid dusk</scene>
<World_State><clock>Saturday, 19 Dec, 19:05</clock><place>Irani Tapri | Dadar East</place><npc>Name: Meera\nMood: Brisk\nSecret: Manifest inside\nBond: 28 | Familiar</npc><arc>Setup</arc><phase>Early Simmer</phase></World_State>
<prop><script>alert("xss")</script></prop>
<choices><c k="careful">*Wait quietly* || steady</c></choices>`,
  });

  const latest = [...host.sent].reverse().find(m => m.type === "state_updated");
  assert.ok(latest);
  assert.equal(latest.publicView.turn, 1);
  // Godmode audit should fire from mock Decision response
  assert.ok(latest.auditFlags.some(f => f.kind === "godmode"));
  // Weft already reported Meera's bond (28), so Decision MUST NOT double-count it!
  assert.equal(latest.rawCast.characters[0].meters.bond.value, 28);
  assert.equal(latest.rawCast.characters[0].meters.bond.source, "weft");

  // UI HTML escaping check for inert prop markup
  const codexHtml = renderCodex(latest, {
    tab: "codex",
    castFilter: "all",
    castSearch: "",
    codexTab: "docs",
    codexSearch: "",
    presetSearch: "",
    revealedSpoilers: new Set(),
    openSections: new Set(),
    decisionTestMessage: null,
    decisionTestOk: null,
    timeskipSpan: "",
    timeskipActivity: "",
  });
  assert.ok(!codexHtml.includes("<script>"), "Raw script tag must never be emitted");
  assert.ok(codexHtml.includes("&lt;script&gt;"));

  // Health check button
  await host.sendFrontend({ type: "test_decision", chatId: "chat-live" });
  const testRes = host.sent.find(m => m.type === "decision_test");
  assert.ok(testRes && testRes.ok === true);

  // Backup export
  await host.sendFrontend({ type: "export_backup", chatId: "chat-live" });
  const exp = host.sent.find(m => m.type === "backup_export");
  assert.ok(exp && exp.json.includes("weft-companion-backup-v4"));

  // Explicit escaping helper sanity
  assert.equal(esc(`<a href="x">'`), `&lt;a href=&quot;x&quot;&gt;&#39;`);
});

console.log(`\n============================================`);
console.log(`WEFT V4 LIFECYCLE & BRIDGE: ${passed} TESTS PASSED`);
console.log(`============================================`);
