import assert from "node:assert/strict";

import { attachWeftV4Backend } from "../src/v4/backendApp.ts";
import {
  buildIntimacyGateCue,
  buildPacingCue,
  resolveFocusCharacter,
  selectAutoCorrections,
} from "../src/v4/director/focus.ts";

async function test(name, fn) {
  await fn();
  console.log(`PASS ${name}`);
}

const thresholds = { minBond: 45, minSpark: 40 };

function npc(id, name, meters = {}, extra = {}) {
  return {
    id,
    name,
    aliases: [],
    addresses: [],
    presence: "present",
    want: null,
    mood: null,
    meters: Object.fromEntries(Object.entries(meters).map(([k, value]) => [k, { value }])),
    ...extra,
  };
}

await test("Focus follows who is named, and never guesses", () => {
  const cast = [npc("m", "Meera Nair"), npc("a", "Aarav")];
  const pick = (userText, recentTexts, pickedId) =>
    resolveFocusCharacter({ characters: cast, userText, recentTexts, pickedId })?.id ?? null;
  assert.equal(pick("I look at Meera."), "m");
  assert.equal(pick("Meera can wait. I turn to Aarav."), "a");
  assert.equal(pick("I step closer.", ["Aarav leans on the door.", "Meera smiles."]), "m");
  assert.equal(pick("I step closer."), null);
  assert.equal(pick("I step closer.", [], "a"), "a");
  assert.equal(resolveFocusCharacter({ characters: [cast[1]], userText: "hi" })?.id, "a");
});

await test("Gate judges the engaged character only", () => {
  const close = npc("m", "Meera", { bond: 70, spark: 10 });
  const stranger = npc("a", "Aarav", { bond: 5, spark: 80 });
  // Old behaviour took max bond + max spark across both and let this through.
  const gate = buildIntimacyGateCue(stranger, [close, stranger], thresholds);
  assert.match(gate, /Aarav isn't there yet \(Bond 5\/45\)/);
  assert.match(buildIntimacyGateCue(close, [close, stranger], thresholds), /Spark 10\/40/);
  const ready = npc("r", "Riya", { bond: 60, spark: 60 });
  assert.equal(buildIntimacyGateCue(ready, [ready, stranger], thresholds), null);
});

await test("Untracked meters are not treated as zero", () => {
  const spouse = npc("s", "Kabir");
  assert.equal(buildIntimacyGateCue(spouse, [spouse], thresholds), null);
  assert.equal(buildIntimacyGateCue(null, [spouse, npc("a", "Aarav", { bond: 1 })], thresholds), null);
});

await test("Pacing cue is built from tracked state, with a generic fallback", () => {
  const meera = npc("m", "Meera", {}, {
    want: "the manifest back before midnight.",
    addresses: [{ speaker: "Meera", term: "yaar" }],
  });
  const cue = buildPacingCue("advance", meera);
  assert.match(cue, /^\[Pacing Cue\] Move the scene: Meera/);
  assert.ok(cue.includes("the manifest back before midnight)"));
  assert.ok(cue.includes('Meera→"yaar"'));
  assert.match(buildPacingCue("linger", null), /Slow down and linger/);
});

await test("Corrections skip dismissed, hand-queued and older flags, capped at two", () => {
  const flag = (id, kind, extra = {}) => ({
    id, kind, turn: 3, message: id, dismissed: false, confidence: 1, suggestedFix: `fix ${id}`, ...extra,
  });
  const picked = selectAutoCorrections(
    [
      flag("slop", "slop"),
      flag("god", "godmode"),
      flag("fold", "backbone_fold"),
      flag("gone", "omniscience", { dismissed: true }),
      flag("queued", "omniscience", { fixQueuedAt: "now" }),
      flag("old", "godmode", { turn: 2 }),
    ],
    3,
  );
  assert.deepEqual(picked.map(f => f.id), ["god", "fold"]);
});

function createHost() {
  const map = new Map();
  const events = new Map();
  const sent = [];
  let interceptor;
  let frontend;
  const answers = { pre: {} };
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: {
      async getJson(k, o) { return map.has(k) ? JSON.parse(JSON.stringify(map.get(k))) : (o?.fallback ?? null); },
      async setJson(k, v) { map.set(k, JSON.parse(JSON.stringify(v))); },
    },
    decisions: {
      async evaluate(req) {
        return { model: "mock", answers: req.questions.is_ooc ? answers.pre : {} };
      },
    },
    registerInterceptor(fn) { interceptor = fn; },
    on(name, fn) { events.set(name, [...(events.get(name) ?? []), fn]); return () => {}; },
    sendToFrontend(p) { sent.push(p); },
    onFrontendMessage(fn) { frontend = fn; },
  };
  attachWeftV4Backend(host);
  const emit = async (name, payload) => { for (const fn of events.get(name) ?? []) await fn(payload); };
  return {
    answers,
    sent,
    send: payload => frontend({ chatId: "chat-q", ...payload }),
    async reply(messageId, content, generationType = "normal") {
      await interceptor(
        [{ role: "user", content: "I wait.", __isChatHistory: true }],
        { chatId: "chat-q", generationType },
      );
      await emit("GENERATION_STARTED", { generationId: `g-${messageId}-${generationType}`, chatId: "chat-q", targetMessageId: messageId });
      await emit("GENERATION_ENDED", { generationId: `g-${messageId}-${generationType}`, chatId: "chat-q", messageId, content });
      await new Promise(r => setTimeout(r, 20));
    },
    async prompt(userText, generationType = "normal") {
      const out = await interceptor(
        [{ role: "user", content: userText, __isChatHistory: true }],
        { chatId: "chat-q", generationType },
      );
      return out.messages.map(m => String(m.content)).join("\n");
    },
  };
}

const SLOPPY = `<scene>Hall | Sunday, 20 Dec, 22:00</scene>It was not a threat, just a warning.`;
const CLEAN = `<scene>Hall | Sunday, 20 Dec, 22:02</scene>Cold rain tapped the glass while Meera tightened her coat.`;

await test("A flagged reply is corrected on the next turn, once, and not after it is replaced", async () => {
  const h = createHost();
  await h.send({ type: "get_state" });
  await h.reply("m1", SLOPPY);

  const next = await h.prompt("I step back.");
  assert.ok(next.includes("[Auto-Correction · This Turn Only]"));
  assert.ok(next.includes("contrastive negation"));
  assert.ok((await h.prompt("I step back.", "regenerate")).includes("[Auto-Correction"));
  assert.ok(!(await h.prompt("I step back.", "continue")).includes("[Auto-Correction"));

  // Regenerating m1 cleanly must drop the discarded reply's flag
  await h.reply("m1", CLEAN, "regenerate");
  assert.ok(!(await h.prompt("I step back.")).includes("[Auto-Correction"));
});

await test("Auto-correct can be switched off", async () => {
  const h = createHost();
  await h.send({ type: "get_state" });
  const { config } = h.sent.find(m => m.type === "init_state");
  await h.send({ type: "update_config", config: { ...config, features: { ...config.features, autoCorrect: false } } });
  await h.reply("m1", SLOPPY);
  assert.ok(!(await h.prompt("I step back.")).includes("[Auto-Correction"));
});

await test("Full turn: the engaged character drives gate and pacing cue", async () => {
  const h = createHost();
  await h.send({ type: "get_state" });
  await h.reply(
    "m1",
    `<scene>Stall | Saturday, 19 Dec, 19:05</scene>
<World_State><npc>Name: Meera\nBond: 70 | Close\nSpark: 60 | Drawn</npc><npc>Name: Aarav\nWant: to leave before anyone recognises him\nBond: 5 | Stranger\nSpark: 5 | Noticed</npc></World_State>`,
  );
  h.answers.pre = {
    pushing_intimacy: { noul: 0.95 },
    pacing_nudge: { choice: "linger", confidence: 0.9 },
    focus_npc: { choice: "c2", confidence: 0.9 },
  };
  const block = await h.prompt("I lean in close.");
  assert.match(block, /\[Slow-Burn Gate\] Aarav isn't there yet \(Bond 5\/45, Spark 5\/40\)/);
  assert.match(block, /\[Pacing Cue\] Slow down on Aarav\. What they want \(to leave before anyone recognises him\)/);
});
