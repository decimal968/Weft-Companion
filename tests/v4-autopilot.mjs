import assert from "node:assert/strict";
import { runAutopilot } from "../src/v4/director/autopilotRunner.ts";
import { rollBack, undoChange } from "../src/v4/engine/autopilot.ts";
import { textHash } from "../src/v4/engine/intentions.ts";
import { createDefaultConfig } from "../src/v4/runtime/config.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

const config = createDefaultConfig();
config.decisionProfile = "balanced";
const messages = [{ id: "m1", role: "assistant", text: '"Stay away," she said. Later: "I saved you a seat." The seal breaks.' }];
const session = createChatSession("c1");
session.story.cast.characters.push({ name: "Mira", aliases: [], presence: "present", roles: [], meters: {} });
let score = 0.95;
const host = {
  generate: { quiet: async req => ({ content: req.messages[0].content.startsWith("You plan")
    ? '{"arcs":[{"title":"The letter","beats":["A seal breaks","A name slips"]}]}'
    : '{"notes":[{"who":"Mira","note":"Warmer","quotes":["Stay away","I saved you a seat."]}]}' }) },
  decisions: { evaluate: async req => ({ answers: Object.fromEntries(Object.keys(req.questions).map(k => [k, { noul: score }])) }) },
};
const run = turn => runAutopilot({ host, session, config, messageId: "m1", turn, readMessages: async () => messages });

await run(20);
assert.equal(session.meta.plans[0].status, "active");
assert.equal(session.meta.growth[0].status, "active");
await run(21);
assert.equal(session.meta.plans[0].beats[0].state, "planted");
assert.deepEqual(session.meta.autoLog.map(e => e.kind), ["plan", "growth", "beat"]);

undoChange(session.meta, session.meta.autoLog[2].id);
assert.equal(session.meta.plans[0].beats[0].state, "pending");
await run(22);
assert.equal(session.meta.plans[0].beats[0].state, "pending", "an undone change is not repeated");

rollBack(session.meta, s => s.hash !== textHash("swiped"));
assert.equal(session.meta.plans.length, 0);
assert.equal(session.meta.growth.length, 0);
assert.equal(session.meta.autoPlanTurn, undefined, "a replaced reply can be redone");

const doubtful = createChatSession("c2");
doubtful.story.cast.characters.push(session.story.cast.characters[0]);
score = 0.4;
await runAutopilot({ host, session: doubtful, config, messageId: "m1", turn: 20, readMessages: async () => messages });
assert.equal((doubtful.meta.plans ?? []).length, 0, "doubt means no");
assert.equal((doubtful.meta.growth ?? []).length, 0);
console.log("v4-autopilot: ok");

const s3 = createChatSession("c3");
s3.meta.knowledge = [{ id: "sec", text: "The key is fake", states: {}, hidden: false }];
s3.meta.knowSuggestions = [
  { id: "1", secretId: "sec", name: "Mira", state: "knows", messageId: "m1", confidence: 0.9 },
  { id: "2", secretId: "sec", name: "Bo", state: "knows", messageId: "m1", confidence: 0.75 },
];
s3.story.world.threads.push({ id: "t1", text: "Return the ring", status: "active", lastSeenTurn: 1 });
score = 0.9;
await runAutopilot({ host, session: s3, config, messageId: "m1", turn: 3, readMessages: async () => messages,
  resolved: [{ id: "r", kind: "thread", targetId: "t1", label: "Return the ring", chapterLabel: "Ch 1", evidence: "The ring was returned." }] });
assert.deepEqual(s3.meta.knowledge[0].states, { Mira: "knows" });
assert.equal(s3.meta.knowSuggestions.length, 0, "unsure suggestions are dropped");
assert.equal(s3.story.world.threads[0].status, "resolved");
for (const e of [...s3.meta.autoLog]) undoChange(s3.meta, e.id, s3.story);
assert.deepEqual(s3.meta.knowledge[0].states, {});
assert.equal(s3.story.world.threads[0].status, "active");
console.log("v4-autopilot step two: ok");
