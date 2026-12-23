import assert from "node:assert/strict";
import { rankByFocus, readShift } from "../src/v4/director/relationScoring.ts";
import { replayAiMeters } from "../src/v4/engine/aiMeters.ts";

const who = name => ({ name, aliases: [] });
assert.equal(rankByFocus([who("Mira"), who("Sol")], "I turn to Sol.", "Mira waves. Mira grins.")[0].name, "Sol");
assert.equal(readShift({ score: 5 }).delta, 2);
assert.equal(readShift({ score: 0 }).delta, -3);
assert.equal(readShift({ score: 4, confidence: 0.3 }), null);
assert.equal(readShift({ score: 4.5, confidence: 0.4, probabilities: { 3: 0.1, 4: 0.4, 5: 0.5 } }).delta, 2);
assert.equal(readShift({ score: 3.6, confidence: 0.4, probabilities: { 1: 0.3, 3: 0.2, 4: 0.1, 5: 0.4 } }), null);

const story = { cast: { characters: [{ name: "Mira", aliases: [], meters: { bond: { value: 60 } } }] } };
const msg = { id: "m1" };
const { recordAiMeters } = await import("../src/v4/engine/aiMeters.ts");
const log = {};
recordAiMeters(log, "m1", "Hi.", [{ name: "Mira", meter: "bond", delta: 1, state: { value: 41 }, absolute: true }]);
replayAiMeters(story, log, msg, "Hi.");
assert.equal(story.cast.characters[0].meters.bond.value, 41);
console.log("relationship scoring: ok");

// End to end: Managed overrides the tracker's numbers; Assisted keeps them.
const { runPostTurnPipeline } = await import("../src/v4/director/postTurn.ts");
const { createChatSession } = await import("../src/v4/storage/store.ts");
const { createDefaultConfig } = await import("../src/v4/runtime/config.ts");

const tracker = (bond, spark) => `<World_State><npc>Name: Meera\nMood: Calm\nBond: ${bond}\nSpark: ${spark}</npc></World_State>`;
async function run(mode, answers) {
  const session = createChatSession("chat-rel");
  const host = {
    log: { info() {}, warn() {}, error() {} },
    decisions: { async evaluate() { return { answers }; } },
  };
  const config = createDefaultConfig();
  config.ownership.relations = mode;
  const turn = (content, cfg, id) => runPostTurnPipeline({
    host, session, config: cfg, presetVars: { fall_speed: "slow" }, sourceId: id, messageId: id, content, userMessage: "Meera?",
  });
  await turn(`${tracker(20, 10)} She nods.`, { ...config, decisionProfile: "deterministic" }, "a");
  const reply = `${tracker(60, 50)} She takes your hand.`;
  await turn(reply, config, "b");
  return { session, reply, meters: session.story.cast.characters[0].meters };
}

const sure = { bond_shift: { score: 4, confidence: 0.9 }, spark_shift: { score: 3, confidence: 0.9 } };
const managed = await run("managed", sure);
assert.equal(managed.meters.bond.value, 21, "decision sets the change");
assert.equal(managed.meters.spark.value, 10, "a confident no-change beats the tracker's jump");
const history = managed.session.meta.meterHistory.filter(e => e.meter === "bond");
assert.equal(history.at(-1).before, 20);
assert.equal(history.at(-1).after, 21);

const rebuilt = { cast: { characters: [{ name: "Meera", aliases: [], meters: { bond: { value: 60 }, spark: { value: 50 } } }] } };
replayAiMeters(rebuilt, managed.session.meta.aiMeters, { id: "b" }, managed.reply);
assert.equal(rebuilt.cast.characters[0].meters.bond.value, 21);
assert.equal(rebuilt.cast.characters[0].meters.spark.value, 10);

const unsure = await run("managed", { bond_shift: { score: 4, confidence: 0.2 } });
assert.equal(unsure.meters.bond.value, 23, "unsure: tracker value, capped by fall_speed");
assert.equal((await run("assisted", sure)).meters.bond.value, 60);
console.log("relationship managed mode: ok");
