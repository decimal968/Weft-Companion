import assert from "node:assert/strict";
import * as S from "../src/v4/engine/scenery.ts";
import { sceneCloth } from "../src/v4/ui/loom.ts";
import { runPostTurnPipeline } from "../src/v4/director/postTurn.ts";
import { createDefaultConfig } from "../src/v4/runtime/config.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

assert.equal(S.skyFrom("Roaring cedar firelight inside, cold winter wind outside"), "wind");
assert.equal(S.skyFrom("Warm rain-proof tent, but snow outside"), "snow");
assert.equal(S.skyFrom("Thunderstorm"), "storm");
assert.equal(S.skyFrom("Dust storm"), "sand");
assert.equal(S.skyFrom("Sunny, window open, grain fields"), "clear");
assert.equal(S.dayPart(949), "day");
assert.equal(S.dayPart(949, S.monthOf("Sunday, 2 Jan")), "dusk");

const html = sceneCloth({ clock: "15:49, 2 Jan", minuteOfDay: 949, place: "A | Office", weather: "windy", temperatureC: null, arc: null, phase: "Breather", setting: "indoor", seasonal: true });
assert.match(html, /data-time="dusk" data-sky="wind" data-setting="indoor"/);
assert.match(html, /Scene: Breather/);

const session = createChatSession("c1");
const config = createDefaultConfig();
config.decisionProfile = "balanced";
let asks = 0;
const host = { decisions: { async evaluate(req) {
  if (req.questions.place_setting) asks++;
  return { answers: { place_setting: { choice: "indoor", confidence: 0.9 } } };
} } };
const reply = "She waits. <World_State><clock>Sunday, 2 Jan, 15:49</clock><place>Hogwarts | Dungeon Office</place></World_State>";
const turn = id => runPostTurnPipeline({ host, session, config, presetVars: {}, sourceId: id, messageId: id, content: reply, userMessage: "Hi" });
await turn("a");
await turn("b");
const place = session.story.world.place.raw;
assert.equal(S.settingFor(session.meta, place), "indoor");
assert.equal(asks, 1, "a known place is not asked about again");
session.meta.placeOverrides = S.remember(session.meta.placeOverrides, place, "enclosed");
assert.equal(S.settingFor(session.meta, place), "enclosed");
console.log("v4-scenery: ok");
