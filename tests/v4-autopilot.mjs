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
