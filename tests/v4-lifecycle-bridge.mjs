import assert from "node:assert/strict";

import {
  parseEffect,
  parseOffscreenCharacter,
  parseRelations,
} from "../src/v4/parsers/index.ts";

import {
  createStoryMemory,
  editManualCharacter,
} from "../src/v4/engine/index.ts";

import {
  createDefaultConfig,
  createDefaultModules,
  normalizeConfig,
  normalizeModules,
} from "../src/v4/runtime/index.ts";

import {
  createChatSession,
  findCheckpointBefore,
  GenerationLifecycleTracker,
  migrateV3ChatState,
  parseBackupJson,
  preserveManualState,
  recordCheckpoint,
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
import { esc, formatActionText, renderCodex, renderMore } from "../src/v4/ui/views.ts";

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
        for (const [qKey, qDef] of Object.entries(req.questions ?? {})) {
          assert.ok(
            typeof qDef?.instructions === "string" && qDef.instructions.trim().length > 0,
            `Question ${qKey} requires valid instructions`,
          );
        }
        const answers = {};
        if (req.questions.ping) answers.ping = { noul: 0.92 };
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

  const consumedBg = tracker.consumeEnded({ generationId: "g1", chatId: "c1" });
  assert.ok(consumedBg);
  // Foreground normal tx remains intact until its own generation ends
  assert.equal(tracker.peek("c1")?.userMessage, "Hi");
  const consumedFg = tracker.consumeEnded({ chatId: "c1" });
  assert.ok(consumedFg);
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

  // Switch Companion dice ownership to managed so verified tap resolves instead of deferring to Weft dice_mode="choices"
  await host.sendFrontend({
    type: "update_config",
    chatId: "chat-live",
    config: { ...init.config, ownership: { ...init.config.ownership, dice: "managed" } },
  });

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
    pendingDeleteId: null,
    busyActions: new Set(),
  });
  assert.ok(!codexHtml.includes("<script>"), "Raw script tag must never be emitted");
  assert.ok(codexHtml.includes("&lt;script&gt;"));

  // Health check button
  await host.sendFrontend({ type: "test_decision", chatId: "chat-live" });
  const testRes = host.sent.find(m => m.type === "decision_test");
  assert.ok(testRes && testRes.ok === true);

  // Backup export & validated import round-trip
  await host.sendFrontend({ type: "export_backup", chatId: "chat-live" });
  const exp = host.sent.find(m => m.type === "backup_export");
  assert.ok(exp && exp.json.includes("weft-companion-backup-v4"));
  const parsedBk = parseBackupJson(exp.json, "chat-live");
  assert.equal(parsedBk.session.story.turn, 1);

  // Explicit escaping helper sanity
  assert.equal(esc(`<a href="x">'`), `&lt;a href=&quot;x&quot;&gt;&#39;`);
});

await test("Audit regression: Relations mode='show' parsed properly", () => {
  const rel = parseRelations(`<Relations mode="show"><rp n="Meera"><rr>Contact</rr><ra>You -> Meera</ra></rp></Relations>`);
  assert.ok(rel);
  assert.equal(rel.mode, "show");
  assert.equal(rel.profiles.length, 1);
  assert.equal(rel.profiles[0].name, "Meera");
});

await test("Audit regression: lifecycle handles started-before-interceptor & background swipe isolation", () => {
  const tracker = new GenerationLifecycleTracker();
  tracker.attachStarted({ generationId: "fg-1", chatId: "c1", targetMessageId: "m5", targetSwipeId: 0 });
  const tx = tracker.beginFromInterceptor({ chatId: "c1", generationType: "regenerate", userMessage: "Try again" });
  assert.equal(tx.generationId, "fg-1");
  assert.equal(tx.targetMessageId, "m5");
  assert.equal(tx.generationType, "regenerate");
  tracker.attachDirectorOutcome(tx, { sceneMode: "action", proposedCooldowns: { phone_text: 5 } });
  assert.equal(tx.sceneMode, "action");
  assert.equal(tx.proposedCooldowns.phone_text, 5);

  // Background swipe started & discarded must NOT clobber foreground fg-1
  tracker.attachStarted({ generationId: "bg-1", chatId: "c1", backgroundSwipe: true });
  tracker.discard("c1", "bg-1");
  assert.equal(tracker.peek("c1")?.generationId, "fg-1");
});

await test("Regression: oldest checkpoint after a later turn never rolls back to an empty story", () => {
  const session = createChatSession("c2");
  const s = createStoryMemory();
  s.turn = 30;
  recordCheckpoint(session, "only-msg", s);
  assert.equal(findCheckpointBefore(session, "only-msg"), null);
});

await test("Audit regression: first-turn regeneration rollback returns Turn 0 story", () => {
  const session = createChatSession("c1");
  const s1 = createStoryMemory();
  s1.turn = 1;
  recordCheckpoint(session, "first-msg", s1);
  const rolled = findCheckpointBefore(session, "first-msg");
  assert.ok(rolled);
  assert.equal(rolled.turn, 0);
});

await test("Audit regression: preserveManualState retains manual cast, locks, aliases, and resolved trackers", () => {
  const host = createMockHost();
  const base = recoverStoryFromMessages(host.messages, { mode: "full" }).story;
  const withManual = JSON.parse(JSON.stringify(base));
  withManual.cast.characters[0].pinned = true;
  withManual.cast.characters[0].aliases.push("M.");
  withManual.cast.characters[0].locks.bond = true;
  withManual.cast.characters[0].meters.bond = { value: 60, stage: "Trusted", reportedStage: null, source: "manual", updatedTurn: 1 };
  withManual.cast.characters.push({
    ...JSON.parse(JSON.stringify(withManual.cast.characters[0])),
    id: "npc_custom",
    name: "Inspector Kulkarni",
    manual: true,
    pinned: true,
    aliases: [],
  });
  withManual.world.threads.push({
    id: "thread_custom",
    key: "hidden key",
    text: "Hidden key",
    status: "active",
    activeInLatest: false,
    manual: true,
    locked: true,
    firstSeenTurn: 1,
    lastSeenTurn: 1,
  });
  withManual.world.timers.push({
    id: "timer_done",
    key: "alarm",
    label: "Alarm",
    detail: null,
    raw: "Alarm",
    remainingTurns: 2,
    status: "resolved",
    activeInLatest: true,
    manual: false,
    locked: true,
    firstSeenTurn: 1,
    lastSeenTurn: 1,
    lastReportedTurn: 1,
  });

  const fresh = JSON.parse(JSON.stringify(base));
  fresh.world.timers.push({ ...withManual.world.timers[0], status: "active", locked: false });
  fresh.world.activeTimers.push({ label: "Alarm", detail: null, raw: "Alarm", remainingTurns: 2 });

  const merged = preserveManualState(withManual, fresh);
  assert.equal(merged.cast.characters.length, 2);
  assert.equal(merged.cast.characters[0].meters.bond.value, 60);
  assert.ok(merged.cast.characters[0].aliases.includes("M."));
  assert.equal(merged.world.threads.some(t => t.text === "Hidden key"), true);
  assert.equal(merged.world.timers.find(t => t.key === "alarm")?.status, "resolved");
  assert.equal(merged.world.activeTimers.some(t => t.label === "Alarm"), false);
});

await test("Audit regression: unflagged preset nudge ignored, mismatched/weft-owned tap clears without rolling", async () => {
  const host = createMockHost();
  const session = createChatSession("c-dice");
  session.meta.verifiedChoiceTap = {
    actionId: "story:1",
    text: "Pick the lock",
    kind: "careful",
    modifier: 2,
    tappedAt: Date.now(),
  };

  // Mismatched typed message with trailing unflagged preset nudge containing [roll:careful]
  const out = await runPreTurnDirector({
    host,
    session,
    config: { ...createDefaultConfig(), decisionProfile: "deterministic", ownership: { ...createDefaultConfig().ownership, dice: "managed" } },
    modules: createDefaultModules(),
    presetVars: { dice_mode: "off" },
    messages: [
      { role: "user", content: "I sip tea quietly", __isChatHistory: true },
      { role: "user", content: "Pick the lock [roll:careful]" }, // NOT history!
    ],
    context: { chatId: "c-dice", generationType: "normal" },
  });
  assert.equal(out.diceRoll, null);
  assert.equal(session.meta.verifiedChoiceTap, null, "Mismatched tap must be cleared");

  // Weft dice_mode='choices' with non-managed ownership refuses double-roll
  session.meta.verifiedChoiceTap = {
    actionId: "story:1",
    text: "Pick the lock",
    kind: "careful",
    modifier: 2,
    tappedAt: Date.now(),
  };
  const out2 = await runPreTurnDirector({
    host,
    session,
    config: { ...createDefaultConfig(), decisionProfile: "deterministic", ownership: { ...createDefaultConfig().ownership, dice: "assisted" } },
    modules: createDefaultModules(),
    presetVars: { dice_mode: "choices" },
    messages: [{ role: "user", content: "Pick the lock [roll:careful]", __isChatHistory: true }],
    context: { chatId: "c-dice", generationType: "normal" },
  });
  assert.equal(out2.diceRoll, null);
  assert.equal(session.meta.verifiedChoiceTap, null);
});

await test("Audit regression: moduleCooldowns deferred until GENERATION_ENDED and NOT committed on GENERATION_STOPPED", async () => {
  const host = createMockHost();
  attachWeftV4Backend(host);
  await host.sendFrontend({ type: "get_state", chatId: "c-cd" });

  await host.runInterceptor(
    [{ role: "user", content: "I text Meera right away", __isChatHistory: true }],
    { chatId: "c-cd", generationType: "normal", presetId: "preset-weft-141" },
  );
  await host.emit("GENERATION_STARTED", { generationId: "stop-1", chatId: "c-cd" });
  await host.emit("GENERATION_STOPPED", { generationId: "stop-1", chatId: "c-cd" });

  // Stopped turn must NOT persist cooldown
  const rawAfterStop = await host.storage.getJson("v4/chats/c-cd.json", { fallback: null });
  const cdAfterStop = rawAfterStop?.data?.meta?.moduleCooldowns ?? {};
  assert.deepEqual(cdAfterStop, {});
});

await test("Audit regression: concurrent manual lock during async post-turn Decision is never overwritten", async () => {
  const baseHost = createMockHost();
  let releaseEval;
  const evalGate = new Promise(resolve => { releaseEval = resolve; });
  const slowHost = {
    ...baseHost,
    decisions: {
      async evaluate(req, opts) {
        await evalGate;
        return baseHost.decisions.evaluate(req, opts);
      },
    },
  };

  const session = createChatSession("c-race");
  const cfg = { ...createDefaultConfig(), decisionProfile: "balanced" };
  const turnPromise = runPostTurnPipeline({
    host: slowHost,
    session,
    config: cfg,
    presetVars: { fall_speed: "slow", reply_length: "tiny" },
    sourceId: "m-race",
    messageId: "m-race",
    content: `<World_State><clock>Saturday, 19 Dec, 19:05</clock><place>Cafe | West</place><npc>Name: Aria\nMood: Calm</npc></World_State>\n${"word ".repeat(240)}`,
    userMessage: "Hi",
    sceneMode: "intimate",
    proposedCooldowns: { phone_text: 1 },
    onImmediateUpdate: () => {
      // Simulate user locking & setting Aria's bond to 55 while Decision evaluate is in flight
      session.story.cast = editManualCharacter(session.story.cast, session.story.cast.characters[0].id, {
        meters: { bond: 55 },
        locks: { bond: true },
      });
    },
  });

  releaseEval();
  await turnPromise;
  const aria = session.story.cast.characters[0];
  assert.equal(aria.meters.bond.value, 55);
  assert.equal(aria.locks.bond, true);
  assert.equal(session.meta.moduleCooldowns.phone_text, 1);
  assert.equal(session.meta.intimacyTurnCount, 1);
  // Slop reply-length telemetry fires for ~240 prose words against 'tiny' (150 cap)
  assert.ok(session.auditFlags.some(f => f.kind === "slop"));
});

await test("Audit regression: chatless config/preset updates never write __preview__ storage, apply_preset_fix/delete_character/invalid clock/import_backup", async () => {
  const host = createMockHost();
  attachWeftV4Backend(host);

  // No chatId bound yet
  await host.sendFrontend({ type: "get_state" });
  await host.sendFrontend({ type: "update_config", config: { ...createDefaultConfig(), theme: "ivory" } });
  const previewUpdate = [...host.sent].reverse().find(m => m.type === "state_updated");
  assert.equal(previewUpdate?.config.theme, "ivory");
  assert.equal(previewUpdate?.chatId, "__preview__");
  assert.equal([...host.storage.map.keys()].some(k => k.includes("__preview__")), false, "Must never persist __preview__ chat file");

  // PRESET_CHANGED while chatless still broadcasts update
  await host.emit("PRESET_CHANGED", { presetId: "preset-weft-141" });

  // Single conflict fix via apply_preset_fix
  await host.sendFrontend({
    type: "apply_preset_fix",
    change: { blockId: "blk-dice", name: "relations", value: "hidden" },
  });
  assert.equal(host.getPreset().metadata.promptVariables["blk-dice"].relations, "hidden");

  // Real chat: add/delete character + invalid clock rejected safely + import_backup
  await host.sendFrontend({ type: "get_state", chatId: "chat-ops" });
  await host.sendFrontend({ type: "add_character", chatId: "chat-ops", name: "Temp NPC" });
  let snap = [...host.sent].reverse().find(m => m.type === "state_updated" && m.chatId === "chat-ops");
  const npcId = snap.rawCast.characters[0].id;
  await host.sendFrontend({ type: "delete_character", chatId: "chat-ops", id: npcId });
  snap = [...host.sent].reverse().find(m => m.type === "state_updated" && m.chatId === "chat-ops");
  assert.equal(snap.rawCast.characters.length, 0);

  // Set valid clock, then send unparseable clock -> must NOT wipe clock to null
  await host.sendFrontend({ type: "edit_world", chatId: "chat-ops", patch: { clock: "Monday, 14 Oct, 19:30", locks: { clock: true } } });
  await host.sendFrontend({ type: "edit_world", chatId: "chat-ops", patch: { clock: "not-a-valid-clock" } });
  snap = [...host.sent].reverse().find(m => m.type === "state_updated" && m.chatId === "chat-ops");
  assert.ok(snap.rawWorld.clock && snap.rawWorld.clock.raw.includes("19:30"));
  assert.ok(host.sent.some(m => m.type === "toast" && m.level === "error" && String(m.text).includes("clock")));

  // Import backup round-trip
  await host.sendFrontend({ type: "export_backup", chatId: "chat-ops" });
  const exported = [...host.sent].reverse().find(m => m.type === "backup_export").json;
  await host.sendFrontend({ type: "import_backup", chatId: "chat-ops", json: "{bad json" });
  assert.ok(host.sent.some(m => m.type === "toast" && m.level === "error" && String(m.text).includes("JSON")));
  await host.sendFrontend({ type: "import_backup", chatId: "chat-ops", json: exported });
  assert.ok(host.sent.some(m => m.type === "toast" && m.level === "ok" && String(m.text).includes("Imported backup")));
});

await test("Audit regression: continue generation re-reads full stored message and storage write failure logs diagnostics", async () => {
  const host = createMockHost();
  attachWeftV4Backend(host);
  await host.sendFrontend({ type: "get_state", chatId: "chat-cont" });

  await host.runInterceptor(
    [{ role: "user", content: "Continue", __isChatHistory: true }],
    { chatId: "chat-cont", generationType: "continue", presetId: "preset-weft-141" },
  );
  await host.emit("GENERATION_STARTED", { generationId: "cont-1", chatId: "chat-cont", targetMessageId: "a1" });
  // Payload contains only continuation delta with no XML; stored message a1 has full World_State!
  await host.emit("GENERATION_ENDED", { generationId: "cont-1", chatId: "chat-cont", messageId: "a1", content: "and then rain tapped the glass." });
  const snap = [...host.sent].reverse().find(m => m.type === "state_updated" && m.chatId === "chat-cont");
  assert.equal(snap.rawCast.characters[0]?.name, "Meera");

  // Storage write error reporting
  const errEvents = [];
  const failingStore = new WeftV4Store({
    async getJson(_p, o) { return o?.fallback ?? null; },
    async setJson() { throw new Error("disk full"); },
  }, { onWriteError: (p) => errEvents.push(p) });
  await failingStore.ready;
  await assert.rejects(() => failingStore.saveConfig(createDefaultConfig()));
  assert.equal(errEvents.length, 1);
});

await test("Audit regression: operator-scoped host requiring userId works across get_state, apply_preset_fix, restore_backup, and interceptor", async () => {
  const base = createMockHost();
  const opHost = {
    ...base,
    presets: {
      async getActive(chatId, userId) {
        if (!userId) throw new Error("userId is required for operator-scoped extensions");
        assert.equal(userId, "op-user-42");
        return base.presets.getActive(chatId);
      },
      async get(id, userId) {
        if (!userId) throw new Error("userId is required for operator-scoped extensions");
        assert.equal(userId, "op-user-42");
        return base.presets.get(id);
      },
      async update(id, patch, userId) {
        if (!userId) throw new Error("userId is required for operator-scoped extensions");
        assert.equal(userId, "op-user-42");
        return base.presets.update(id, patch);
      },
    },
    onFrontendMessage(handler) {
      base.onFrontendMessage(handler);
      opHost._handler = handler;
    },
    async sendFrontendAs(payload, userId) {
      await opHost._handler(payload, userId);
    },
  };

  attachWeftV4Backend(opHost);

  // Event before any frontend userId still reports exact error instead of silent wipe
  await base.emit("PRESET_CHANGED", { presetId: "preset-weft-141" });
  const preUser = [...base.sent].reverse().find(m => m.type === "state_updated");
  assert.match(preUser.preset.error ?? "", /userId is required/i);

  // Once frontend sends get_state with userId, preset links cleanly
  await opHost.sendFrontendAs({ type: "get_state", chatId: "chat-op" }, "op-user-42");
  const linked = [...base.sent].reverse().find(m => m.type === "init_state" && m.chatId === "chat-op");
  assert.equal(linked.preset.isWeft, true);
  assert.equal(linked.preset.hasNpcLives, true);
  assert.equal(linked.preset.error, null);

  // Applying a fix forwards userId and writes cleanly
  await opHost.sendFrontendAs(
    { type: "apply_preset_fix", chatId: "chat-op", change: { blockId: "blk-dice", name: "relations", value: "hidden" } },
    "op-user-42",
  );
  assert.equal(base.getPreset().metadata.promptVariables["blk-dice"].relations, "hidden");

  // Restoring preset backup forwards userId cleanly
  const afterFix = [...base.sent].reverse().find(m => m.type === "state_updated" && m.chatId === "chat-op");
  const presetBk = afterFix.backups.find(b => b.kind === "preset");
  assert.ok(presetBk);
  await opHost.sendFrontendAs({ type: "restore_backup", chatId: "chat-op", backupId: presetBk.id }, "op-user-42");
  assert.equal(base.getPreset().metadata.promptVariables["blk-dice"].relations, "off");

  // Interceptor without context.userId reuses remembered userId for chat-op
  const res = await base.runInterceptor(
    [{ role: "user", content: "Hello", __isChatHistory: true }],
    { chatId: "chat-op", generationType: "normal", presetId: "preset-weft-141" },
  );
  assert.ok(Array.isArray(res.messages));
});

await test("Audit regression: exiting a chat clears stale CYOA/story state while keeping preset linked", async () => {
  const host = createMockHost();
  attachWeftV4Backend(host);

  await host.sendFrontend({ type: "get_state", chatId: "chat-exit" });
  await host.emit("GENERATION_ENDED", {
    generationId: "g-exit",
    chatId: "chat-exit",
    messageId: "m-exit",
    content: `<scene th="crimson">Indore | Monday, 23 Nov, 22:05 | Warm</scene>
<World_State><clock>Monday, 23 Nov, 22:05</clock><place>Suite | Indore</place><arc>Setup</arc><phase>Early Simmer</phase></World_State>
<choices><c k="intimate">*Pull the sheet up* "Sleep against me."</c></choices>`,
  });
  const activeSnap = [...host.sent].reverse().find(m => m.type === "state_updated" && m.chatId === "chat-exit");
  assert.equal(activeSnap.publicView.latestActions.length, 1);

  // User exits chat to Lumiverse home screen -> CHAT_SWITCHED with chatId: null
  await host.emit("CHAT_SWITCHED", { chatId: null });
  const clearedSnap = [...host.sent].reverse().find(m => m.type === "init_state" && m.reason === "chat_switch");
  assert.ok(clearedSnap);
  assert.equal(clearedSnap.chatId, "__preview__");
  assert.equal(clearedSnap.publicView.turn, 0);
  assert.equal(clearedSnap.publicView.latestActions.length, 0);
  assert.equal(clearedSnap.preset.isWeft, true, "Preset stays linked on home screen");

  // Re-enter chat, then explicitly send get_state with chatId: null
  await host.sendFrontend({ type: "get_state", chatId: "chat-exit" });
  await host.sendFrontend({ type: "get_state", chatId: null });
  const explicitClear = [...host.sent].reverse().find(m => m.type === "init_state" && m.reason === "chat_switch");
  assert.equal(explicitClear.chatId, "__preview__");
  assert.equal(explicitClear.publicView.latestActions.length, 0);

  // Escaped CYOA formatting preserves apostrophes and blocks injected HTML
  const formatted = formatActionText(`*Hold close* "I'm not going anywhere." <img src=x onerror=alert(1)>`);
  assert.ok(formatted.includes(`<em class="wc-act-em">Hold close</em>`));
  assert.ok(formatted.includes(`<span class="wc-act-q">“I&#39;m not going anywhere.”</span>`));
  assert.ok(!formatted.includes("<img"));
  assert.ok(formatted.includes("&lt;img"));
});

await test("Audit regression: operator-scoped decisions.evaluate receives userId in request payload", async () => {
  const base = createMockHost();
  let decisionCalls = 0;
  let lastDecisionUserId = null;
  const requireDecisionUser = (req) => {
    decisionCalls++;
    if (!req || typeof req.userId !== "string" || !req.userId.trim()) {
      throw new Error("userId is required for operator-scoped extensions");
    }
    lastDecisionUserId = req.userId;
  };
  const opHost = {
    ...base,
    decisions: {
      async evaluate(req, opts) {
        requireDecisionUser(req);
        return base.decisions.evaluate(req, opts);
      },
    },
    onFrontendMessage(fn) {
      base.onFrontendMessage(fn);
      opHost._handler = fn;
    },
    async sendFrontendAs(payload, uid) {
      await opHost._handler(payload, uid);
    },
  };

  attachWeftV4Backend(opHost);

  // 1. Health check button passes userId inside request.input.userId
  await opHost.sendFrontendAs({ type: "get_state", chatId: "chat-dec-op" }, "op-dec-99");
  await opHost.sendFrontendAs({ type: "test_decision", chatId: "chat-dec-op" }, "op-dec-99");
  const testRes = [...base.sent].reverse().find(m => m.type === "decision_test");
  assert.ok(testRes && testRes.ok === true, `Expected test_decision ok, got: ${testRes?.message}`);
  assert.equal(lastDecisionUserId, "op-dec-99");

  // 2. Pre-turn interceptor reuses remembered userId even if context.userId is omitted
  const beforePre = decisionCalls;
  await base.runInterceptor(
    [{ role: "user", content: "I step closer and ask about the key.", __isChatHistory: true }],
    { chatId: "chat-dec-op", generationType: "normal", presetId: "preset-weft-141" },
  );
  assert.ok(decisionCalls > beforePre, "Expected pre-turn Decision evaluation to run");
  assert.equal(lastDecisionUserId, "op-dec-99");

  // 3. Post-turn pipeline reuses remembered userId even if event payload.userId is omitted
  const beforePost = decisionCalls;
  await base.emit("GENERATION_ENDED", {
    generationId: "g-dec-op",
    chatId: "chat-dec-op",
    messageId: "m-dec-op",
    content: `<World_State><clock>Monday, 23 Nov, 22:10</clock><place>Hallway | Manor</place><arc>Setup</arc><phase>Early Simmer</phase><npc name="Meera" here="1" mood="Wary"/></World_State>
Meera pauses near the lantern.`,
  });
  // Allow async post-turn evaluation to settle
  await new Promise(resolve => setTimeout(resolve, 25));
  assert.ok(decisionCalls > beforePost, "Expected post-turn Decision evaluation to run");
  assert.equal(lastDecisionUserId, "op-dec-99");
});

await test("Decision connection & model catalog: operator-scoped listing, switching, test, escaping & fallback", async () => {
  const base = createMockHost();
  const seenListOpts = [];
  const seenModelCalls = [];
  const seenEvalReqs = [];
  const connections = [
    {
      id: "conn-openrouter",
      name: "OpenRouter <b>Fast</b>",
      provider: "openrouter",
      model: "google/gemini-2.5-flash",
      is_default: true,
      has_api_key: true,
    },
    {
      id: "conn-local",
      name: "Local Ollama",
      provider: "openai_compatible",
      model: "qwen3:8b",
      is_default: false,
      has_api_key: false,
    },
  ];
  const modelsByConn = {
    "conn-openrouter": [
      { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash" },
      { id: "openai/gpt-4o-mini", label: "GPT-4o <mini>" },
    ],
    "conn-local": [
      { id: "qwen3:8b", label: "Qwen3 8B" },
      { id: "llama3.2:3b", label: "Llama 3.2 3B" },
    ],
  };

  const opHost = {
    ...base,
    decisions: {
      async evaluate(req, opts) {
        seenEvalReqs.push(req);
        return base.decisions.evaluate(req, opts);
      },
      async listConnections(opts) {
        seenListOpts.push(opts);
        if (!opts?.userId) throw new Error("userId required for listConnections");
        return connections;
      },
      async getModels(id, opts) {
        seenModelCalls.push({ id, opts });
        if (!opts?.userId) throw new Error("userId required for getModels");
        return modelsByConn[id] ?? [];
      },
    },
    onFrontendMessage(fn) {
      base.onFrontendMessage(fn);
      opHost._handler = fn;
    },
    async sendFrontendAs(payload, uid) {
      await opHost._handler(payload, uid);
    },
  };

  attachWeftV4Backend(opHost);

  // 1. Initial get_state loads connections + default connection's models with userId
  await opHost.sendFrontendAs({ type: "get_state", chatId: "chat-dec-cat" }, "op-cat-1");
  const init = [...base.sent].reverse().find(m => m.type === "init_state");
  assert.ok(init?.decisionCatalog?.supported === true);
  assert.equal(init.decisionCatalog.connections.length, 2);
  assert.equal(init.decisionCatalog.modelsConnectionId, "conn-openrouter");
  assert.equal(init.decisionCatalog.models.length, 2);
  assert.equal(seenListOpts[0]?.userId, "op-cat-1");
  assert.equal(seenModelCalls[0]?.id, "conn-openrouter");
  assert.equal(seenModelCalls[0]?.opts?.userId, "op-cat-1");

  // 2. Render More -> Decision Director shows selects, escapes HTML in names/labels
  const moreHtml = renderMore(init, {
    tab: "more",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    presetSearch: "",
    revealedSpoilers: new Set(),
    openSections: new Set(["more_intelligence"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    timeskipSpan: "",
    timeskipActivity: "",
    pendingDeleteId: null,
    busyActions: new Set(),
  });
  assert.ok(moreHtml.includes('data-action="set_decision_connection"'));
  assert.ok(moreHtml.includes('data-action="set_decision_model"'));
  assert.ok(moreHtml.includes('id="wc-decision-model-input"'));
  assert.ok(!moreHtml.includes("<b>Fast</b>"), "Connection names must be HTML escaped");
  assert.ok(moreHtml.includes("&lt;b&gt;Fast&lt;/b&gt;"));
  assert.ok(!moreHtml.includes("GPT-4o <mini>"), "Model labels must be HTML escaped");
  assert.ok(moreHtml.includes("GPT-4o &lt;mini&gt;"));

  // 3. Switching connection loads the new connection's models
  await opHost.sendFrontendAs(
    {
      type: "update_config",
      chatId: "chat-dec-cat",
      config: { ...init.config, decisionConnectionId: "conn-local", decisionModel: "" },
    },
    "op-cat-1",
  );
  const afterSwitch = [...base.sent].reverse().find(m => m.type === "state_updated");
  assert.equal(afterSwitch.decisionCatalog.modelsConnectionId, "conn-local");
  assert.equal(afterSwitch.decisionCatalog.models[0].id, "qwen3:8b");

  // 4. Selecting model + testing sends connection_id and model to evaluate
  await opHost.sendFrontendAs(
    {
      type: "update_config",
      chatId: "chat-dec-cat",
      config: { ...afterSwitch.config, decisionModel: "llama3.2:3b" },
    },
    "op-cat-1",
  );
  await opHost.sendFrontendAs({ type: "test_decision", chatId: "chat-dec-cat" }, "op-cat-1");
  const lastEval = seenEvalReqs[seenEvalReqs.length - 1];
  assert.equal(lastEval.connection_id, "conn-local");
  assert.equal(lastEval.model, "llama3.2:3b");
  assert.equal(lastEval.userId, "op-cat-1");
  const testRes = [...base.sent].reverse().find(m => m.type === "decision_test");
  assert.ok(testRes?.ok && testRes.message.includes("Local Ollama"), `Unexpected message: ${testRes?.message}`);

  // 5. Refresh connections & models endpoints respond cleanly
  const prevListCount = seenListOpts.length;
  await opHost.sendFrontendAs({ type: "refresh_decision_connections", chatId: "chat-dec-cat" }, "op-cat-1");
  assert.equal(seenListOpts.length, prevListCount + 1);
  const prevModelCount = seenModelCalls.length;
  await opHost.sendFrontendAs({ type: "refresh_decision_models", chatId: "chat-dec-cat" }, "op-cat-1");
  assert.equal(seenModelCalls.length, prevModelCount + 1);

  // 6. Fallback when listConnections is unavailable renders manual Connection ID input
  const noListBase = createMockHost();
  attachWeftV4Backend(noListBase);
  await noListBase.sendFrontend({ type: "get_state", chatId: "chat-no-list" });
  const noListInit = [...noListBase.sent].reverse().find(m => m.type === "init_state");
  assert.equal(noListInit.decisionCatalog.supported, false);
  const fallbackHtml = renderMore(noListInit, {
    tab: "more",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    presetSearch: "",
    revealedSpoilers: new Set(),
    openSections: new Set(["more_intelligence"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    timeskipSpan: "",
    timeskipActivity: "",
    pendingDeleteId: null,
    busyActions: new Set(),
  });
  assert.ok(fallbackHtml.includes('id="wc-decision-conn-input"'));
  assert.ok(fallbackHtml.includes('id="wc-decision-model-input"'));
});

console.log(`\n============================================`);
console.log(`WEFT V4 LIFECYCLE & BRIDGE: ${passed} TESTS PASSED`);
console.log(`============================================`);
