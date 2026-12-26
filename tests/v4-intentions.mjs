import assert from "node:assert/strict";
import * as I from "../src/v4/engine/intentions.ts";
import { writeIntentions } from "../src/v4/director/intentionWriter.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

const mira = { name: "Mira", aliases: [], presence: "present" };
const session = createChatSession("c1");
session.story.turn = 3;
session.story.cast.characters.push(mira);
let messages = [{ id: "m1", role: "assistant", text: "Mira eyes the letter." }];
const host = { generate: { quiet: async () => ({ content: '```json\n{"add":[{"who":"mira","plan":"Read the letter","trigger":"she is alone"},{"who":"{{user}}","plan":"x"}],"close":[]}\n```' }) } };
const run = () => writeIntentions({ host, session, messageId: "m1", turn: 3, readMessages: async () => messages });

assert.equal(await run(), "applied");
assert.equal(await run(), "applied");
const list = session.meta.intentions;
assert.equal(list.length, 1, "a rerun replaces, and the player gets no intentions");
assert.match(I.intentionDirective(list, [mira], 3, false), /Read the letter \| When: she is alone/);
assert.equal(I.intentionDirective(list, [mira], 3, true), null, "regenerate ignores the replaced reply");
assert.equal(I.reconcileIntentions(list, new Map([["m1", "other"]])).length, 0, "swipe or edit drops it");

const kept = I.editIntention(list, "save", { id: list[0].id, plan: "Burn it" }, 4);
assert.equal(I.reconcileIntentions(kept, new Map()).length, 1, "player edits survive");

const closed = I.applyIntentionReply(list, JSON.stringify({ close: [list[0].id] }), [mira], { messageId: "m2", hash: "a", turn: 4 });
assert.ok(closed[0].done);
assert.equal(I.reconcileIntentions(closed, new Map([["m1", list[0].source.hash]]))[0].done, undefined, "closure undone");
assert.equal(I.applyIntentionReply(list, "nope", [mira], { messageId: "m2", hash: "a", turn: 4 }), null);

let reads = 0;
const stale = await writeIntentions({ host, session, messageId: "m1", turn: 3, readMessages: async () => (reads++ ? [] : messages) });
assert.equal(stale, "skipped");
let sent;
const spy = { generate: { quiet: async req => { sent = req; return { content: '{"add":[]}' }; } } };
await writeIntentions({ host: spy, session, messageId: "m1", turn: 3, connectionId: "conn-2", readMessages: async () => messages });
assert.equal(sent.connection_id, "conn-2");
await writeIntentions({ host: spy, session, messageId: "m1", turn: 3, readMessages: async () => messages });
assert.ok(!("connection_id" in sent), "empty choice uses the active connection");
const src = { messageId: "m1", hash: "a", turn: 3 };
const messy = 'I will use {braces}. {"add":[{"who":"Mira","plan":"Hide it","trigger":"dusk",},],"close":[]} Done {ok}';
assert.equal(I.applyIntentionReply([], messy, [mira], src).length, 1);
let tries = 0;
const flaky = { generate: { quiet: async () => ({ content: tries++ ? '{"add":[]}' : "" }) } };
assert.equal(await writeIntentions({ host: flaky, session, messageId: "m1", turn: 3, readMessages: async () => messages }), "applied");
assert.equal(tries, 2);
const blocked = { generate: { quiet: async () => ({ content: "", finish_reason: "SAFETY" }) } };
await writeIntentions({ host: blocked, session, messageId: "m1", turn: 3, readMessages: async () => messages });
assert.match(session.meta.intentionError, /stop: SAFETY/);
const streaming = { generate: {
  quiet: async () => ({ content: "" }),
  quietStream: async function* () {
    yield { type: "token", token: '{"add":[{"who":"Mira","plan":"Call home",' };
    yield { type: "token", token: '"trigger":"night"}]}' };
    yield { type: "done", content: "" };
  },
} };
assert.equal(await writeIntentions({ host: streaming, session, messageId: "m1", turn: 3, readMessages: async () => messages }), "applied");
assert.ok(session.meta.intentions.some(i => i.plan === "Call home"));
assert.equal(I.textHash("She nods. <World_State><clock>1</clock></World_State>"), I.textHash("She nods."));
const chat = createChatSession("c9");
chat.story.turn = 8;
const base = { aliases: [], roles: [], meters: {}, locks: {} };
chat.story.cast.characters.push(
  { ...base, id: "1", name: "Aarohi", presence: "unknown", lastUpdatedTurn: 5, activity: "Walking home" },
  { ...base, id: "2", name: "Dad", presence: "offscreen", lastUpdatedTurn: 8, activity: "At work" },
  { ...base, id: "3", name: "Locked", presence: "unknown", lastUpdatedTurn: 5, want: "Stay", locks: { want: true } },
);
const upd = { generate: { quiet: async () => ({ content: JSON.stringify({ add: [{ who: "Aarohi", plan: "Text back", trigger: "soon" }], updates: [
  { who: "Aarohi", doing: "Grading papers", want: "Sleep" }, { who: "Dad", doing: "Flying", want: "Land" }, { who: "Locked", want: "Leave" } ] }) }) } };
assert.equal(await writeIntentions({ host: upd, session: chat, messageId: "m1", turn: 8, readMessages: async () => messages }), "applied");
const [a, dad, locked] = chat.story.cast.characters;
assert.equal(a.activity, "Grading papers");
assert.equal(a.presence, "unknown");
assert.equal(dad.activity, "At work", "tracker data wins");
assert.equal(dad.want, "Land", "offscreen lines carry no want, so the writer fills it");
assert.equal(locked.want, "Stay");
assert.equal(chat.meta.intentions.length, 1, "away characters can have intentions");
console.log("v4-intentions: ok");
