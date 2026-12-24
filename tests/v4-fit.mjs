import assert from "node:assert/strict";
import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { createDefaultConfig, createDefaultModules } from "../src/v4/runtime/config.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

const config = createDefaultConfig();
config.decisionProfile = "balanced";
config.features.intentions = true;

async function run(evaluate) {
  const session = createChatSession("c1");
  session.story.cast.characters.push({ name: "Mira", aliases: [], presence: "present", roles: [], meters: {} });
  session.meta.intentions = [
    { id: "a", who: "Mira", plan: "Pour the coffee", trigger: "", turn: 0 },
    { id: "b", who: "Mira", plan: "Sail to sea", trigger: "", turn: 0 },
  ];
  session.meta.plans = [{ id: "arc", title: "T", status: "active", beats: [{ text: "A ship docks", state: "pending" }] }];
  const host = { decisions: { evaluate }, registerInterceptor() {}, sendToFrontend() {}, onFrontendMessage() {} };
  const out = await runPreTurnDirector({
    host, session, config, modules: createDefaultModules(), presetVars: {},
    messages: [{ role: "system", content: "S" }, { role: "user", content: "I sit down.", __isChatHistory: true }],
    context: { chatId: "c1", generationType: "normal" },
  });
  return JSON.stringify(out);
}

let asked;
const filtered = await run(async req => {
  asked = Object.keys(req.questions).filter(k => k.startsWith("fit_"));
  return { answers: { fit_int_0: { noul: 0.9 }, fit_int_1: { noul: 0.1 }, fit_beat_0: { noul: 0.1 } } };
});
assert.deepEqual(asked, ["fit_int_0", "fit_int_1", "fit_beat_0"]);
assert.match(filtered, /Pour the coffee/);
assert.doesNotMatch(filtered, /Sail to sea|A ship docks/);

const failed = await run(async () => { throw new Error("down"); });
assert.match(failed, /Sail to sea/);
assert.match(failed, /A ship docks/);
const { buildDirectorPreview } = await import("../src/v4/director/interceptor.ts");
const preview = createChatSession("c2");
preview.meta.plans = [{ id: "arc", title: "T", status: "active", beats: [{ text: "A ship docks", state: "pending" }] }];
assert.match(buildDirectorPreview(preview, config).text, /A ship docks/);
console.log("v4-fit: ok");
