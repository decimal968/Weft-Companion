import assert from "node:assert/strict";

import {
  analyzeProseGuardrails,
  buildAuditFixNote,
  isAuditFlagEnabled,
  SURPRISE_PROMPTS,
} from "../src/v4/director/guardrails.ts";
import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { runPostTurnPipeline } from "../src/v4/director/postTurn.ts";
import { createDefaultConfig, createDefaultModules, SURPRISE_SOURCE_KEYS } from "../src/v4/runtime/config.ts";
import { createChatSession } from "../src/v4/storage/store.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import { renderHome } from "../src/v4/ui/views.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`PASS ${name}`);
}

await test("Detects contrastive negation, stock clichés, and captures bounded excerpt", () => {
  const res = analyzeProseGuardrails({
    content:
      "<scene>Room | Sunday, 20 Dec, 22:00</scene>It was not anger, just exhaustion settling over her shoulders. The faint smell of ozone drifted in from the fuse box.",
    antiSlopLevel: "strict",
  });
  const cliche = res.findings.find(f => f.code === "cliche");
  assert.ok(cliche, "Expected consolidated cliché finding");
  assert.ok(cliche.message.includes("contrastive-negation"));
  assert.ok(cliche.message.includes("ozone-cliche"));
  assert.ok(cliche.excerpt && cliche.excerpt.length <= 110);
  assert.ok(cliche.suggestedFix.includes("contrastive negation"));
});

await test("Respects anti_slop normal (skips strictOnly) and off (skips style checks)", () => {
  const text = "It was not anger, just exhaustion settling over her shoulders.";
  const normal = analyzeProseGuardrails({ content: text, antiSlopLevel: "normal" });
  assert.equal(normal.findings.length, 0, "contrastive-negation should be strictOnly");

  const off = analyzeProseGuardrails({
    content: "The smell of ozone filled the hall.",
    antiSlopLevel: "off",
    replyLengthKey: "tiny",
  });
  assert.equal(off.findings.length, 0, "anti_slop=off should disable cliché detection");
});

await test("Detects repeated sentence openers and cross-turn verbatim echo", () => {
  const prev = "Rain rattled the corrugated awning above the stall while the kettle hissed softly.";
  const curr = [
    "She watched the door carefully without speaking a word.",
    "She watched the clock tick closer to midnight.",
    "She watched the streetlamp flicker across the wet pavement.",
    "Rain rattled the corrugated awning above the stall while the kettle hissed softly.",
  ].join(" ");
  const res = analyzeProseGuardrails({
    content: curr,
    previousProse: prev,
    antiSlopLevel: "strict",
  });
  assert.ok(res.findings.some(f => f.code === "opener"));
  assert.ok(res.findings.some(f => f.code === "echo"));
});

await test("Length overshoot includes exact target word cap in suggestedFix", () => {
  const words = Array.from({ length: 240 }, (_, i) => `word${i}`).join(" ");
  const res = analyzeProseGuardrails({
    content: `<scene>Hall | Sunday, 20 Dec, 22:00</scene>${words}`,
    replyLengthKey: "brief",
  });
  const len = res.findings.find(f => f.code === "len");
  assert.ok(len);
  assert.ok(len.suggestedFix.includes("150"));
});

await test("buildAuditFixNote handles every audit flag kind cleanly", () => {
  const kinds = [
    "godmode",
    "omniscience",
    "address_slip",
    "backbone_fold",
    "clock",
    "slop",
    "formula",
    "dice_arithmetic",
  ];
  for (const kind of kinds) {
    const note = buildAuditFixNote(
      { kind, message: `Sample ${kind} issue`, suggestedFix: null },
      { expectedClock: "Sunday, 20 Dec, 22:15" },
    );
    assert.ok(note.length > 20 && note.length <= 280, `Invalid note length for ${kind}`);
  }
  const clockNote = buildAuditFixNote(
    { kind: "clock", message: "Clock moved back", suggestedFix: null },
    { expectedClock: "Sunday, 20 Dec, 22:15" },
  );
  assert.ok(clockNote.includes("Sunday, 20 Dec, 22:15"));
});

await test("Post-turn clock backward warning embeds previous clock anchor and runs style checks", async () => {
  const session = createChatSession("chat-clock");
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "deterministic";
  cfg.features.clockValidator = true;
  cfg.features.slopTelemetry = true;

  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  // Turn 1 sets baseline clock and prose
  await runPostTurnPipeline({
    host,
    session,
    config: cfg,
    presetVars: { reply_length: "medium", anti_slop: "strict" },
    sourceId: "src-1",
    content: `<scene>Station | Sunday, 20 Dec, 22:30</scene>The platform hummed beneath flickering fluorescent bulbs as rain swept past.`,
    userMessage: "I wait.",
  });

  // Turn 2 moves clock backward and triggers a cliché + echo
  await runPostTurnPipeline({
    host,
    session,
    config: cfg,
    presetVars: { reply_length: "medium", anti_slop: "strict" },
    sourceId: "src-2",
    content: `<scene>Station | Sunday, 20 Dec, 21:00</scene>A shiver ran; it sends a shiver down her spine. The platform hummed beneath flickering fluorescent bulbs as rain swept past.`,
    userMessage: "I look around.",
  });

  const clockFlag = session.auditFlags.find(f => f.kind === "clock");
  assert.ok(clockFlag, "Expected clock backward flag");
  assert.ok(clockFlag.message.includes("22:30"));
  assert.ok(clockFlag.suggestedFix?.includes("22:30"));

  assert.ok(session.auditFlags.some(f => f.kind === "slop" && f.id.includes("cliche")));
  assert.ok(session.auditFlags.some(f => f.kind === "slop" && f.id.includes("echo")));
});

await test("Grounded surprise prompts replace bare source words", async () => {
  for (const key of SURPRISE_SOURCE_KEYS) {
    assert.ok(SURPRISE_PROMPTS[key] && SURPRISE_PROMPTS[key].length > 35);
  }
  const session = createChatSession("chat-surprise");
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "deterministic";
  cfg.features.surpriseRoller = true;
  cfg.ownership.surprise = "managed";
  cfg.surpriseChance = 1;
  cfg.surpriseSources = {
    anatomy: false,
    powers: false,
    personality: false,
    initiative: false,
    setting: false,
    mishap: true,
  };

  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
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
      { role: "system", content: "STATIC" },
      { role: "user", content: "I open the locker.", __isChatHistory: true },
    ],
    context: { chatId: "chat-surprise", generationType: "normal" },
    random: () => 0,
  });

  assert.equal(outcome.surpriseSource, "mishap");
  const injected = String(outcome.result.messages[2].content);
  assert.ok(injected.includes("[Surprise Beat · mishap]"));
  assert.ok(injected.includes(SURPRISE_PROMPTS.mishap));
});

await test("End-to-end queue_audit_fix escapes excerpt, deduplicates, injects on regen, survives stop, and consumes on end", async () => {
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
  await frontendHandler({ type: "get_state", chatId: "chat-fix" });

  // Trigger a real post-turn slop flag with HTML characters in the excerpt
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g1", chatId: "chat-fix", targetMessageId: "m1" });
  }
  for (const fn of events.get("GENERATION_ENDED") ?? []) {
    await fn({
      generationId: "g1",
      chatId: "chat-fix",
      messageId: "m1",
      content: `<scene>Hall | Sunday, 20 Dec, 22:00</scene>It was not a threat, just <img src=x onerror=alert(1)> a warning.`,
    });
  }
  await new Promise(r => setTimeout(r, 20));

  const stateWithFlag = [...sent].reverse().find(m => m.type === "state_updated");
  const flag = stateWithFlag.auditFlags.find(f => f.kind === "slop");
  assert.ok(flag, "Expected slop flag from post-turn pipeline");

  // UI escapes excerpt safely; the fix is automatic, with a manual button when auto-correct is off
  const htmlBefore = renderHome(stateWithFlag);
  assert.ok(htmlBefore.includes("Auto-fix next turn"));
  const htmlManual = renderHome({
    ...stateWithFlag,
    config: { ...stateWithFlag.config, features: { ...stateWithFlag.config.features, autoCorrect: false } },
  });
  assert.ok(htmlManual.includes("Fix on Next Regen"));
  assert.ok(!htmlBefore.includes("<img src=x onerror=alert(1)>"));

  // Arm fix twice -> should deduplicate to 1 note
  await frontendHandler({ type: "queue_audit_fix", chatId: "chat-fix", flagId: flag.id });
  await frontendHandler({ type: "queue_audit_fix", chatId: "chat-fix", flagId: flag.id });
  const armed = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(armed.directorQueue.length, 1);
  assert.equal(armed.directorQueue[0].kind, "guardrail");
  assert.equal(armed.directorQueue[0].sourceFlagId, flag.id);

  const htmlArmed = renderHome(armed);
  assert.ok(htmlArmed.includes("Fix armed"));

  // Injects during regenerate
  const regenOut = await interceptor(
    [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I step back.", __isChatHistory: true },
    ],
    { chatId: "chat-fix", generationType: "regenerate" },
  );
  assert.ok(String(regenOut.messages[2].content).includes("[Director Queue · This Turn Only]"));
  assert.ok(String(regenOut.messages[2].content).includes("contrastive negation"));

  // Survives GENERATION_STOPPED
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g-stop", chatId: "chat-fix", targetMessageId: "m1" });
  }
  for (const fn of events.get("GENERATION_STOPPED") ?? []) {
    await fn({ generationId: "g-stop", chatId: "chat-fix" });
  }
  await frontendHandler({ type: "get_state", chatId: "chat-fix" });
  const afterStop = [...sent].reverse().find(m => m.type === "init_state");
  assert.equal(afterStop.directorQueue.length, 1, "Fix note must survive stopped regen");

  // Consumed on successful GENERATION_ENDED
  await interceptor(
    [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I step back.", __isChatHistory: true },
    ],
    { chatId: "chat-fix", generationType: "regenerate" },
  );
  for (const fn of events.get("GENERATION_STARTED") ?? []) {
    await fn({ generationId: "g-ok", chatId: "chat-fix", targetMessageId: "m1" });
  }
  for (const fn of events.get("GENERATION_ENDED") ?? []) {
    await fn({
      generationId: "g-ok",
      chatId: "chat-fix",
      messageId: "m1",
      content: `<scene>Hall | Sunday, 20 Dec, 22:02</scene>Cold rain tapped the glass while Meera tightened her coat.`,
    });
  }
  await new Promise(r => setTimeout(r, 20));
  const afterOk = [...sent].reverse().find(m => m.type === "state_updated");
  assert.equal(afterOk.directorQueue.length, 0, "Fix note must be consumed after successful regen");
});

await test("All Decision questions across interceptor, postTurn, and backendApp keep required instructions", async () => {
  const captured = [];
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "thorough";

  const mockHost = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson(_p, o) { return o?.fallback ?? null; }, async setJson() {} },
    decisions: {
      async evaluate(req) {
        for (const [key, q] of Object.entries(req.questions ?? {})) {
          assert.ok(
            typeof q.instructions === "string" && q.instructions.trim().length > 0,
            `Question ${key} missing valid instructions`,
          );
          captured.push(key);
        }
        return { model: "mock", answers: {} };
      },
    },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };

  const session = createChatSession("chat-qcheck");
  session.story.turn = 2;
  await runPreTurnDirector({
    host: mockHost,
    session,
    config: cfg,
    modules: createDefaultModules(),
    presetVars: {},
    messages: [
      { role: "system", content: "STATIC" },
      { role: "user", content: "I ask about the key.", __isChatHistory: true },
    ],
    context: { chatId: "chat-qcheck", generationType: "normal" },
  });

  await runPostTurnPipeline({
    host: mockHost,
    session,
    config: cfg,
    presetVars: {},
    sourceId: "src-q",
    content: `<scene>Room | Sunday, 20 Dec, 22:05</scene>She sets the tea down quietly.`,
    userMessage: "I ask about the key.",
  });

  assert.ok(captured.includes("is_ooc"));
  assert.ok(captured.includes("audit_godmode"));
});

await test("Length Warnings and Quality Guardrails toggles suppress length alerts & flags cleanly", () => {
  const longProse = Array.from({ length: 1300 }, (_, i) => `word${i}`).join(" ");
  const withLen = analyzeProseGuardrails({
    content: longProse,
    replyLengthKey: "xl",
    checkLength: true,
  });
  assert.ok(withLen.findings.some(f => f.code === "len"));

  const withoutLen = analyzeProseGuardrails({
    content: longProse,
    replyLengthKey: "xl",
    checkLength: false,
  });
  assert.ok(!withoutLen.findings.some(f => f.code === "len"));

  const lenFlag = {
    id: "aud_5_slop_len",
    kind: "slop",
    message: "Reply ran ~1328 prose words (target ≤900 for 'xl').",
  };
  const clicheFlag = {
    id: "aud_5_slop_cliche",
    kind: "slop",
    message: "Detected cliché: ozone-cliche",
  };
  assert.equal(isAuditFlagEnabled(lenFlag, { slopTelemetry: true, lengthGuardrail: false }), false);
  assert.equal(isAuditFlagEnabled(clicheFlag, { slopTelemetry: true, lengthGuardrail: false }), true);
  assert.equal(isAuditFlagEnabled(clicheFlag, { slopTelemetry: false, lengthGuardrail: true }), false);
});

console.log(`\n============================================`);
console.log(`WEFT V4 ACTIVE GUARDRAILS: ${passed} TESTS PASSED`);
console.log(`============================================`);
