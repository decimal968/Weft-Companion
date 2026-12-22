import assert from "node:assert/strict";

import {
  parseAttributes,
  firstElement,
  fields,
  parseStoryClock,
  formatStoryTime,
  sameDayElapsedMinutes,
  parseScene,
  parseMeter,
  parseOffscreenCharacter,
  parseWorldState,
  parseChoiceBlock,
  parseStoryStructure,
  parseSeed,
  parseTimer,
} from "../src/v4/parsers/index.ts";

let passed = 0;

function check(name, test) {
  try {
    test();

    passed++;

    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);

    throw error;
  }
}

/*
 * Focused structural regression fixtures adapted from
 * the three user-provided Mumbai Night Register replies.
 * These are not the complete original responses.
 */

const turn1 = `
OOC: Starting the test.

<bub bs="card" th="crimson">

<scene cine th="crimson">Dadar East, Irani Chai Tapri | Saturday, 19 Dec, 19:05 | Humid dusk under blinking sodium lamps</scene>

<Relations th="crimson" st="show" open>
<rp n="Arjun">
<ra>Meera: beta | Kulkarni: lad</ra>
</rp>

<rp n="Meera">
<rr>Your hawala contact</rr>
<rr>Kulkarni's quiet nuisance</rr>
<ra>You: Meera | Kulkarni: that tea-stall woman</ra>
</rp>

<rp n="Inspector Kulkarni">
<rr>Your precinct problem</rr>
<ra>You: Kulkarni | Meera: inspector sahib</ra>
</rp>
</Relations>

<World_State th="crimson" st="strip" open>
<clock>Saturday, 19 Dec, 19:05</clock>
<place>Irani Chai Tapri | Dadar East</place>
<weather>Humid dusk, 27C, flickering neon and sodium streetlamps</weather>

<pc>
name: Arjun
outfit: dark tee, waxed rain jacket, damp left cuff
pos: seated on plastic stool at the steel counter
cond: dry face, milk stain on sleeve, alert
carry: brass token, torn train slip, folded chit
</pc>

<npc>
name: Meera
mood: brisk, watchful
think: Hope the boy keeps his phone muted until he clears the flyover.
outfit: maroon cotton kurta, faded shawl, silver ring
pos: perched on next stool, tapping her steel tea glass
want: the token moved to CST locker 17 before Kulkarni checks the bridge
bond: 28 | Familiar
spark: 0 | None
secret: the envelope inside locker 17 carries a passenger manifest, not cash
</npc>

<off>Inspector Kulkarni: parked near Dadar flyover checking scooter plates | bond 6 | spark 0</off>

<thread>Why Meera insists on keeping the envelope sealed until CST</thread>
<thread>Inspector Kulkarni's sudden interest in night couriers near Dadar</thread>

<seed>Blue-ink locker digits match a stamped thermal receipt: suggests an earlier drop: 0 turns</seed>

<timer>Kulkarni finishes tea and patrols past the tapri: stop-and-search risk: 2 turns</timer>

<arc>Setup</arc>
<phase>Early Simmer</phase>
</World_State>

<NPC_Inner_Chatter th="crimson" open>
Meera: Two minutes max and he is still staring at damp paper.
</NPC_Inner_Chatter>

<choices th="crimson" open>
<c k="investigate">*Compare the torn slip to Meera's chit* "Who wrote the blue ink?" || learn the earlier courier's hint, loses time</c>
<c k="action">*Pocket the brass token and pull out your phone* || triggers messaging UI test next reply</c>
<c k="social">*Slide a crisp note across the counter* "Order us two more, then tell me the catch." || +trust with Meera, spends 40 INR || needs 40 INR</c>
<c k="wild">*Drop the brass token loudly beside the saucer rack* "Someone else's drop?" || tests Meera's nerve, draws curb attention</c>
</choices>
`;

const turn2 = `
<bub bs="card" th="crimson">
<scene cine th="crimson">Dadar East, Footbridge Approach | Saturday, 19 Dec, 19:08 | Mist settling under buzzing platform boards</scene>

<World_State th="crimson" st="strip" open>
<clock>Saturday, 19 Dec, 19:08</clock>
<place>Footbridge Approach | Dadar East</place>
<weather>Mist settling, 26C, buzzing fluorescent tube boards</weather>

<pc>
name: Arjun
pos: three steps up the wet concrete footbridge stair
carry: brass token, torn train slip, folded chit, buzzing phone
</pc>

<off>Meera: slipped behind the newspaper stall toward the lane | bond 28 | spark 0</off>
<off>Inspector Kulkarni: stepping out of jeep outside the Irani tapri | bond 6 | spark 0</off>
<off>Raju_Relay: typing from a night relay terminal | bond 16 | spark 0</off>

<thread>Why Meera insists on keeping the envelope sealed until CST</thread>
<thread>Who tipped Inspector Kulkarni off about Dadar North</thread>
<thread>Unlogged clerk badge access on locker 17-B last night</thread>

<seed>Blue-ink locker digits match a stamped thermal receipt: suggests an earlier drop: 1 turn</seed>
<seed>Unlogged clerk badge on 17-B: suggests station-side help: 0 turns</seed>

<timer>Kulkarni checks footbridge mouth: stop-and-search risk: 1 turn</timer>

<arc>Escalation</arc>
<phase>Building</phase>
</World_State>

<NPC_Inner_Chatter th="crimson" open>
Inspector Kulkarni: That shutter dropped half a second too fast.
Raju_Relay: Last time someone hit 17-B off-ledger, the kid disappeared for a week.
</NPC_Inner_Chatter>
`;

const turn3 = `
<bub bs="card" th="crimson">
<scene cine th="crimson">CST Slow Local, Carriage 4 | Saturday, 19 Dec, 19:16 | Rattling steel and wet fluorescent hum</scene>

<World_State th="crimson" st="strip" open>
<clock>Saturday, 19 Dec, 19:16</clock>
<place>CST Slow Local, Carriage 4 | Approaching Parel</place>
<weather>Night rain mist, 25C, buzzing fluorescent coach lights</weather>

<pc>
name: Arjun
outfit: dark tee, waxed rain jacket, nearly dry cuff
pos: standing by the open door beside the grab-bar
cond: breathing steady, light sweat, alert
carry: brass token, torn train slip, folded chit, phone in hand
</pc>

<npc>
name: Ticket Checker
mood: brisk, routine
think: Half this doorway crowd holds expired passes on rainy nights.
outfit: black coat, white shirt, silver ticket punch
pos: stepping down the rear aisle clicking his punch
want: check doorway commuters before Parel
bond: 0 | Stranger
spark: 0 | None
secret: keeps an unofficial pass list for RPF inspectors on night duty
</npc>

<off>Meera: laying low behind Dadar East newsstand lane | bond 28 | spark 0</off>
<off>Inspector Kulkarni: stranded on Dadar platform heading toward the jeep | bond 6 | spark 0</off>
<off>Raju_Relay: active in the Bambai Night-Desk channel | bond 16 | spark 0</off>

<thread>Why Meera insists on keeping the envelope sealed until CST</thread>
<thread>Who tipped Inspector Kulkarni off about Dadar North</thread>
<thread>Unlogged clerk badge access on locker 17-B last night</thread>
<thread>Early RPF shift change near CST Platform 4 parcel exit</thread>

<seed>Blue-ink locker digits match a stamped thermal receipt: suggests an earlier drop: 2 turns</seed>
<seed>Unlogged clerk badge on 17-B: suggests station-side help: 1 turn</seed>

<timer>Kulkarni radios CST desk with slow-local departure time: RPF watch: 3 turns</timer>

<arc>Escalation</arc>
<phase>Building</phase>
</World_State>

<choices th="crimson" open>
<c k="careful">*Pocket the phone and pull out your regular commuter pass* || clears ticket check smoothly, no heat</c>
<c k="investigate">*Open Instagram or Tumblr from the rider feed* || tests remaining social media UI cards</c>
<c k="action">*Step off onto Parel platform as the train slows* || dodges ticket checker, delays CST arrival</c>
<c k="wild">*Hand the ticket checker a crumpled 100-rupee note with your pass* "Keep the line quiet, uncle." || risky bribe, fast reputation shift</c>
</choices>
`;

const one = parseStoryStructure(turn1);
const two = parseStoryStructure(turn2);
const three = parseStoryStructure(turn3);

check("Markup accepts bare open and cine attributes", () => {
  const result = parseAttributes(
    ' cine th="crimson" open',
  );

  assert.equal(result.th, "crimson");
  assert.equal(result.cine, "");
  assert.equal(result.open, "");
});

check("Single quoted attributes work", () => {
  assert.equal(
    parseAttributes(" n='Meera'").n,
    "Meera",
  );
});

check("Different attribute orders work", () => {
  const item = firstElement(
    '<item th="crimson" k="clue">Ticket</item>',
    "item",
  );

  assert.equal(item.attributes.k, "clue");
  assert.equal(item.attributes.th, "crimson");
});

check("Repeated fields remain separate", () => {
  assert.deepEqual(
    fields("<rr>One</rr><rr>Two</rr>", "rr"),
    ["One", "Two"],
  );
});

check("Bubble theme extracted", () => {
  assert.equal(one.bubble.theme, "crimson");
  assert.equal(one.bubble.style, "card");
});

check("Cinematic scene detected", () => {
  assert.equal(one.scene.cinematic, true);
  assert.equal(one.scene.theme, "crimson");
});

check("Scene location extracted", () => {
  assert.equal(
    one.scene.place,
    "Dadar East, Irani Chai Tapri",
  );
});

check("Scene atmosphere extracted", () => {
  assert.equal(
    one.scene.atmosphere,
    "Humid dusk under blinking sodium lamps",
  );
});

check("Story clock reads 24-hour format", () => {
  assert.equal(one.clock.hour, 19);
  assert.equal(one.clock.minute, 5);
  assert.equal(one.clock.day, 19);
  assert.equal(one.clock.month, "Dec");
  assert.equal(one.clock.weekday, "Saturday");
});

check("Clock formatting preserves leading zero", () => {
  assert.equal(formatStoryTime(one.clock), "19:05");
});

check("Invalid April date rejected", () => {
  assert.equal(
    parseStoryClock("Saturday, 31 Apr, 19:05"),
    null,
  );
});

check("Invalid February date rejected", () => {
  assert.equal(
    parseStoryClock("Sunday, 30 Feb, 22:00"),
    null,
  );
});

check("Possible leap-day accepted without year", () => {
  assert.ok(
    parseStoryClock("Saturday, 29 Feb, 12:30"),
  );
});

check("Invalid time rejected", () => {
  assert.equal(
    parseStoryClock("Saturday, 19 Dec, 24:61"),
    null,
  );
});

check("First transition takes three minutes", () => {
  assert.equal(
    sameDayElapsedMinutes(one.clock, two.clock),
    3,
  );
});

check("Second transition takes eight minutes", () => {
  assert.equal(
    sameDayElapsedMinutes(two.clock, three.clock),
    8,
  );
});

check("Total elapsed story time is eleven minutes", () => {
  assert.equal(
    sameDayElapsedMinutes(one.clock, three.clock),
    11,
  );
});

check("Location and sub-location preserved", () => {
  assert.equal(
    three.world.place.primary,
    "CST Slow Local, Carriage 4",
  );

  assert.equal(
    three.world.place.secondary,
    "Approaching Parel",
  );
});

check("Weather temperature extracted", () => {
  assert.equal(one.world.temperatureC, 27);
  assert.equal(two.world.temperatureC, 26);
  assert.equal(three.world.temperatureC, 25);
});

check("Player identity extracted", () => {
  assert.equal(one.playerName, "Arjun");
  assert.equal(three.world.player.name, "Arjun");
});

check("Player position remains separate from outfit", () => {
  assert.equal(
    three.world.player.position,
    "standing by the open door beside the grab-bar",
  );

  assert.ok(
    three.world.player.outfit.includes("waxed rain jacket"),
  );
});

check("Multiline NPC is parsed", () => {
  assert.equal(one.world.present.length, 1);
  assert.equal(one.world.present[0].name, "Meera");

  assert.equal(
    one.world.present[0].mood,
    "brisk, watchful",
  );
});

check("Relationship stages are preserved", () => {
  const meters = one.world.present[0].meters;

  assert.equal(meters.bond.value, 28);
  assert.equal(meters.bond.stage, "Familiar");

  assert.equal(meters.spark.value, 0);
  assert.equal(meters.spark.stage, "None");
});

check("Missing heat remains unknown", () => {
  assert.equal(
    one.world.present[0].meters.heat,
    null,
  );
});

check("NPC thought and secret are separate", () => {
  const npc = one.world.present[0];

  assert.ok(npc.thought.includes("phone muted"));
  assert.ok(npc.secret.includes("passenger manifest"));
});

check("Zero meter is not missing data", () => {
  assert.equal(parseMeter("0 | Stranger").value, 0);
});

check("Invalid meter is not silently accepted", () => {
  assert.equal(parseMeter("134 | Familiar"), null);
  assert.equal(parseMeter("-5"), null);
});

check("Offscreen NPC supports bond without colon", () => {
  const npc = one.world.offscreen[0];

  assert.equal(npc.name, "Inspector Kulkarni");
  assert.equal(npc.meters.bond.value, 6);
  assert.equal(npc.meters.spark.value, 0);
});

check("Offscreen NPC also supports colon meters", () => {
  const npc = parseOffscreenCharacter(
    "Meera: Waiting near the shop | bond: 28 | spark: 0",
  );

  assert.equal(npc.meters.bond.value, 28);
  assert.equal(npc.activity, "Waiting near the shop");
});

check("Turn two contains zero present NPCs", () => {
  assert.equal(two.world.present.length, 0);
  assert.equal(two.world.offscreen.length, 3);
});

check("Remote participant is physically offscreen", () => {
  const raju = two.world.offscreen.find(
    npc => npc.name === "Raju_Relay",
  );

  assert.equal(raju.meters.bond.value, 16);
  assert.equal(raju.presence, "offscreen");
});

check("NPC can appear without Relations profile", () => {
  assert.equal(three.world.present.length, 1);

  assert.equal(
    three.world.present[0].name,
    "Ticket Checker",
  );

  assert.equal(
    three.world.present[0].meters.bond.value,
    0,
  );
});

check("Multiple relationship roles survive", () => {
  const meera = one.relations.profiles.find(
    profile => profile.name === "Meera",
  );

  assert.deepEqual(meera.roles, [
    "Your hawala contact",
    "Kulkarni's quiet nuisance",
  ]);
});

check("Player address relationships extracted", () => {
  const player = one.relations.profiles.find(
    profile => profile.name === "Arjun",
  );

  assert.deepEqual(player.addresses, [
    {
      speaker: "Meera",
      term: "beta",
    },

    {
      speaker: "Kulkarni",
      term: "lad",
    },
  ]);
});

check("Relations and presence have separate sources", () => {
  assert.equal(one.relations.profiles.length, 3);
  assert.equal(one.world.present.length, 1);
});

check("Offscreen inner thoughts are preserved", () => {
  assert.equal(two.chatter.length, 2);

  assert.equal(
    two.chatter[0].name,
    "Inspector Kulkarni",
  );

  assert.equal(
    two.chatter[1].name,
    "Raju_Relay",
  );
});

check("Thread count follows the structured snapshot", () => {
  assert.equal(one.world.threads.length, 2);
  assert.equal(two.world.threads.length, 3);
  assert.equal(three.world.threads.length, 4);
});

check("Seed age increases across turns", () => {
  assert.equal(one.world.seeds[0].ageTurns, 0);
  assert.equal(two.world.seeds[0].ageTurns, 1);
  assert.equal(three.world.seeds[0].ageTurns, 2);
});

check("Second seed remains independently tracked", () => {
  assert.equal(three.world.seeds.length, 2);

  assert.equal(
    three.world.seeds[1].ageTurns,
    1,
  );
});

check("Timer countdown parsed separately from seeds", () => {
  assert.equal(
    one.world.timers[0].remainingTurns,
    2,
  );

  assert.equal(
    two.world.timers[0].remainingTurns,
    1,
  );

  assert.equal(
    three.world.timers[0].remainingTurns,
    3,
  );
});

check("Narrative detail preserves additional colons", () => {
  const seed = parseSeed(
    "Old invoice: station: north entrance: 2 turns",
  );

  assert.equal(seed.label, "Old invoice");
  assert.equal(seed.detail, "station: north entrance");
  assert.equal(seed.ageTurns, 2);
});

check("Clock inside timer label remains intact", () => {
  const timer = parseTimer(
    "Reach CST before 21:40: 3 turns",
  );

  assert.equal(timer.label, "Reach CST before 21:40");

  assert.equal(timer.remainingTurns, 3);
});

check("Unknown countdown remains unknown", () => {
  const timer = parseTimer(
    "Checkpoint at sundown",
  );

  assert.equal(timer.remainingTurns, null);
});

check("Story arc tracks explicit values", () => {
  assert.equal(one.world.arc, "Setup");
  assert.equal(two.world.arc, "Escalation");
  assert.equal(three.world.arc, "Escalation");
});

check("Scene phase tracks explicit values", () => {
  assert.equal(one.world.phase, "Early Simmer");
  assert.equal(two.world.phase, "Building");
  assert.equal(three.world.phase, "Building");
});

check("Four story choices extracted", () => {
  assert.equal(one.choices.choices.length, 4);
  assert.equal(three.choices.choices.length, 4);
});

check("Choice text excludes stakes", () => {
  const first = one.choices.choices[0];

  assert.equal(first.kind, "investigate");
  assert.equal(first.modifier, 1);
  assert.equal(first.text.includes("||"), false);

  assert.ok(first.stakes.includes("loses time"));
});

check("Choice requirements remain separate", () => {
  const social = one.choices.choices[2];

  assert.equal(social.requirement, "needs 40 INR");

  assert.equal(social.modifier, 0);
});

check("Wild action uses modifier minus three", () => {
  assert.equal(
    three.choices.choices[3].modifier,
    -3,
  );
});

check("Choice heat attribute is supported", () => {
  const result = parseChoiceBlock(
    '<choices><c h="2" k="social">Speak || Risk</c></choices>',
  );

  assert.equal(result.choices[0].heat, 2);
});

check("Unknown choice modifiers are not invented", () => {
  const result = parseChoiceBlock(
    '<choices><c k="intimate">Test</c></choices>',
  );

  assert.equal(result.choices[0].modifier, null);
});

check("Missing choices differ from empty choices", () => {
  assert.equal(parseChoiceBlock("No choices"), null);

  assert.equal(
    parseChoiceBlock("<choices></choices>").choices.length,
    0,
  );
});

check("Missing World State remains absent", () => {
  assert.equal(parseWorldState("Plain prose"), null);
});

check("Scene location fallback is available", () => {
  const result = parseStoryStructure(
    "<scene>Station | Saturday, 19 Dec, 19:16 | Rain</scene>",
  );

  assert.equal(result.location, "Station");
  assert.equal(result.clock.hour, 19);
});

check("World clock fallback handles invalid scene clock", () => {
  const result = parseStoryStructure(
    "<scene>Station | Evening | Rain</scene>" +
    "<World_State>" +
    "<clock>Saturday, 19 Dec, 19:16</clock>" +
    "</World_State>",
  );

  assert.equal(result.clock.minute, 16);

  assert.ok(
    result.warnings.includes("INVALID_SCENE_CLOCK"),
  );
});

check("Malformed World State is reported", () => {
  const result = parseStoryStructure(
    "<World_State><place>Station</place>",
  );

  assert.equal(result.world, null);

  assert.ok(
    result.warnings.includes("INCOMPLETE_WORLD_STATE_BLOCK"),
  );
});

check("Custom prop markup cannot inject a fake world snapshot", () => {
  const result = parseStoryStructure(
    "<prop><World_State><place>Fake</place></World_State></prop>",
  );

  assert.equal(result.world, null);
});

check("Commented tracker markup is ignored", () => {
  const result = parseStoryStructure(
    "<!-- <World_State><place>Fake</place></World_State> -->",
  );

  assert.equal(result.world, null);
});

check("Unknown arc is exposed without inventing a stage", () => {
  const result = parseWorldState(
    "<World_State><arc>Mystery</arc></World_State>",
  );

  assert.equal(result.arc, null);

  assert.equal(result.rawArc, "Mystery");

  assert.ok(
    result.warnings.includes("UNKNOWN_STORY_ARC"),
  );
});

check("Plain OOC reply is not a structured story", () => {
  const result = parseStoryStructure(
    "OOC: Yes, that is correct.",
  );

  assert.equal(result.hasStoryStructure, false);
});

check("Parsing is deterministic and repeatable", () => {
  assert.deepEqual(
    parseStoryStructure(turn3),
    parseStoryStructure(turn3),
  );
});

check("Arc and phase match Weft substring stems like Complication and Midpoint Tension", () => {
  const sample = `<World_State>
<clock>Tuesday, 24 Nov, 10:39</clock>
<place>Stairwell | Hotel</place>
<arc>Complication — Bua nearby</arc>
<phase>Midpoint Tension (high)</phase>
</World_State>`;
  const parsed = parseStoryStructure(sample);
  assert.equal(parsed.world.arc, "Complication");
  assert.equal(parsed.world.phase, "Midpoint Tension");
});

console.log("");
console.log("============================================");
console.log(`WEFT WORLD PARSER: ${passed} TESTS PASSED`);
console.log("============================================");
