import assert from "node:assert/strict";

import {
  parseStoryStructure,
} from "../src/v4/parsers/index.ts";

import {
  characterKey,
  resolveCharacterIdentity,
  createCastMemory,
  reconcileCast,
  summarizeCast,
  relationshipStage,
  createRememberedMeter,
  positiveProgressionLimit,
  evaluateMeterProposal,
  addManualCharacter,
  editManualCharacter,
  publicCharacterView,
} from "../src/v4/engine/index.ts";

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

const firstResponse = `
<Relations>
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

<World_State>
<clock>Saturday, 19 Dec, 19:05</clock>

<pc>
name: Arjun
</pc>

<npc>
name: Meera
mood: brisk, watchful
outfit: maroon kurta
position: behind the counter
want: move the token before Kulkarni arrives
secret: the envelope contains a passenger manifest
bond: 28 | Familiar
spark: 0 | None
</npc>

<off>Inspector Kulkarni: finishing tea | bond 6 | spark 0</off>
</World_State>
`;

const secondResponse = `
<Relations>
<rp n="Arjun">
<ra>Meera: beta | Kulkarni: lad</ra>
</rp>

<rp n="Meera">
<rr>Your hawala contact</rr>
</rp>

<rp n="Inspector Kulkarni">
<rr>Your precinct problem</rr>
</rp>

<rp n="Raju_Relay">
<rr>Your line dispatcher</rr>
<ra>You: Raju</ra>
</rp>
</Relations>

<World_State>
<clock>Saturday, 19 Dec, 19:08</clock>

<pc>
name: Arjun
</pc>

<off>Meera: behind the stall | bond 28 | spark 0</off>

<off>Inspector Kulkarni: stepping out of his jeep | bond 6 | spark 0</off>

<off>Raju_Relay: typing remotely | bond 16 | spark 0</off>
</World_State>
`;

const thirdResponse = `
<Relations>
<rp n="Arjun">
<ra>Meera: beta | Kulkarni: lad</ra>
</rp>

<rp n="Meera">
<rr>Your hawala contact</rr>
</rp>

<rp n="Inspector Kulkarni">
<rr>Your precinct problem</rr>
</rp>

<rp n="Raju_Relay">
<rr>Your line dispatcher</rr>
</rp>
</Relations>

<World_State>
<clock>Saturday, 19 Dec, 19:16</clock>

<pc>
name: Arjun
</pc>

<npc>
name: Ticket Checker
mood: brisk, routine
secret: unofficial pass list for RPF
bond: 0 | Stranger
spark: 0 | None
</npc>

<off>Meera: behind the stall | bond 28 | spark 0</off>
<off>Inspector Kulkarni: radioing CST | bond 6 | spark 0</off>
<off>Raju_Relay: watching Discord | bond 16 | spark 0</off>
</World_State>
`;

const story1 = parseStoryStructure(firstResponse);
const story2 = parseStoryStructure(secondResponse);
const story3 = parseStoryStructure(thirdResponse);

const empty = createCastMemory();

const update1 = reconcileCast(
  empty,
  story1,
  1,
  { playerName: "Arjun" },
);

const update2 = reconcileCast(
  update1.state,
  story2,
  2,
  { playerName: "Arjun" },
);

const update3 = reconcileCast(
  update2.state,
  story3,
  3,
  { playerName: "Arjun" },
);

const state1 = update1.state;
const state2 = update2.state;
const state3 = update3.state;

function find(state, name) {
  const character = state.characters.find(
    entry => entry.name === name,
  );

  assert.ok(character, `Missing character: ${name}`);

  return character;
}

const meera1 = find(state1, "Meera");
const meera2 = find(state2, "Meera");
const meera3 = find(state3, "Meera");

check("Initial cast memory is empty", () => {
  assert.equal(empty.characters.length, 0);
  assert.equal(empty.turn, 0);
});

check("Character identity ignores capitalization", () => {
  assert.equal(
    characterKey(" MEERA "),
    characterKey("Meera"),
  );
});

check("Character identity normalizes whitespace", () => {
  assert.equal(
    characterKey("Inspector   Kulkarni"),
    "inspector kulkarni",
  );
});

check("Social handles are not fuzzy-matched", () => {
  assert.notEqual(
    characterKey("Meera"),
    characterKey("Meera_S"),
  );
});

check("First turn contains two NPCs", () => {
  assert.equal(state1.characters.length, 2);
});

check("Second turn contains three NPCs", () => {
  assert.equal(state2.characters.length, 3);
});

check("Third turn contains four NPCs", () => {
  assert.equal(state3.characters.length, 4);
});

check("Player is not added to Cast", () => {
  assert.equal(
    state3.characters.some(
      character => character.name === "Arjun",
    ),
    false,
  );
});

check("Player identity retained", () => {
  assert.equal(state3.playerName, "Arjun");
});

check("Player address entries retained", () => {
  assert.ok(
    state3.playerAddresses.some(
      entry =>
        entry.speaker === "Meera" &&
        entry.term === "beta",
    ),
  );
});

check("First turn physical presence is accurate", () => {
  const summary = summarizeCast(state1);

  assert.equal(summary.present, 1);
  assert.equal(summary.offscreen, 1);
});

check("Second turn has no physically present NPC", () => {
  const summary = summarizeCast(state2);

  assert.equal(summary.present, 0);
  assert.equal(summary.offscreen, 3);
});

check("Third turn physical presence is accurate", () => {
  const summary = summarizeCast(state3);

  assert.equal(summary.present, 1);
  assert.equal(summary.offscreen, 3);
});

check("Character ID remains stable across turns", () => {
  assert.equal(meera1.id, meera2.id);
  assert.equal(meera2.id, meera3.id);
});

check("Multiple relationship roles survive later omission", () => {
  assert.equal(meera1.roles.length, 2);
  assert.equal(meera3.roles.length, 2);
});

check("Meera becomes offscreen", () => {
  assert.equal(meera1.presence, "present");
  assert.equal(meera2.presence, "offscreen");
});

check("Last physically present turn is retained", () => {
  assert.equal(meera3.lastPresentTurn, 1);
  assert.equal(meera3.lastOffscreenTurn, 3);
});

check("Previous mood survives offscreen tracking", () => {
  assert.equal(meera3.mood, "brisk, watchful");
});

check("Previous outfit survives offscreen tracking", () => {
  assert.equal(meera3.outfit, "maroon kurta");
});

check("Previous private secret survives offscreen tracking", () => {
  assert.match(meera3.secret, /passenger manifest/);
});

check("Offscreen activity is remembered", () => {
  assert.match(meera3.activity, /stall/);
});

check("Meera Bond remains 28", () => {
  assert.equal(meera3.meters.bond.value, 28);
});

check("Meera Bond stage is Familiar", () => {
  assert.equal(meera3.meters.bond.stage, "Familiar");
});

check("Zero Spark is a known reading", () => {
  assert.equal(meera3.meters.spark.value, 0);
});

check("Unreported Heat remains unknown", () => {
  assert.equal(meera3.meters.heat, null);
});

check("Remote dispatcher remains offscreen", () => {
  const raju = find(state3, "Raju_Relay");

  assert.equal(raju.presence, "offscreen");
  assert.equal(raju.meters.bond.value, 16);
});

check("New NPC can be discovered without a Relations profile", () => {
  const checker = find(state3, "Ticket Checker");

  assert.equal(checker.presence, "present");
});

check("Explicit zero Bond is retained", () => {
  const checker = find(state3, "Ticket Checker");

  assert.equal(checker.meters.bond.value, 0);

  assert.equal(
    checker.meters.bond.stage,
    "Stranger",
  );
});

check("Second turn adds exactly one known NPC", () => {
  assert.equal(update2.added.length, 1);
});

check("Third turn adds exactly one known NPC", () => {
  assert.equal(update3.added.length, 1);
});

check("Cast reconciliation does not mutate previous state", () => {
  assert.equal(state1.characters.length, 2);
  assert.equal(state1.turn, 1);
  assert.equal(meera1.presence, "present");
});

check("Duplicate turn application is rejected", () => {
  assert.throws(
    () => reconcileCast(state3, story3, 3),
    /newer turn/,
  );
});

check("Older turn application is rejected", () => {
  assert.throws(
    () => reconcileCast(state3, story2, 2),
    /newer turn/,
  );
});

check("Missing World State does not erase Cast", () => {
  const result = reconcileCast(
    state3,
    parseStoryStructure("Ordinary narration."),
    4,
  );

  assert.equal(result.state.characters.length, 4);

  assert.equal(
    find(result.state, "Ticket Checker").presence,
    "present",
  );
});

check("Complete snapshot may downgrade missing presence to unknown", () => {
  const result = reconcileCast(
    state3,
    parseStoryStructure(
      "<World_State><place>Parel</place></World_State>",
    ),
    4,
    { completePresenceSnapshot: true },
  );

  assert.equal(
    find(result.state, "Ticket Checker").presence,
    "unknown",
  );
});

check("Relationship-only profiles do not imply presence", () => {
  const story = parseStoryStructure(
    '<Relations><rp n="Vicky">' +
    "<rr>Remote observer</rr>" +
    "</rp></Relations>",
  );

  const result = reconcileCast(
    createCastMemory(),
    story,
    1,
  );

  assert.equal(
    find(result.state, "Vicky").presence,
    "unknown",
  );
});

check("Social messages alone do not add NPCs", () => {
  const story = parseStoryStructure(
    "[dcmsg][author]Meera_S[/author]" +
    "[text]Hello[/text][/dcmsg]",
  );

  const result = reconcileCast(state3, story, 4);

  assert.equal(result.state.characters.length, 4);
});

check("Bond stages follow Weft thresholds", () => {
  assert.equal(relationshipStage("bond", 0), "Stranger");
  assert.equal(relationshipStage("bond", 9), "Stranger");
  assert.equal(relationshipStage("bond", 10), "Acquainted");
  assert.equal(relationshipStage("bond", 25), "Familiar");
  assert.equal(relationshipStage("bond", 45), "Trusted");
  assert.equal(relationshipStage("bond", 65), "Close");
  assert.equal(relationshipStage("bond", 85), "Bonded");
});

check("Spark stages follow Weft thresholds", () => {
  assert.equal(relationshipStage("spark", 0), "None");
  assert.equal(relationshipStage("spark", 10), "Noticed");
  assert.equal(relationshipStage("spark", 25), "Interested");
  assert.equal(relationshipStage("spark", 45), "Attracted");
  assert.equal(relationshipStage("spark", 65), "Charged");
  assert.equal(relationshipStage("spark", 85), "Consumed");
});

check("Heat stages follow Weft thresholds", () => {
  assert.equal(relationshipStage("heat", 0), "Calm");
  assert.equal(relationshipStage("heat", 25), "Warm");
  assert.equal(relationshipStage("heat", 50), "Hot");
  assert.equal(relationshipStage("heat", 75), "Past thinking");
});

check("Invalid relationship readings are rejected", () => {
  assert.throws(() => relationshipStage("bond", -1));
  assert.throws(() => relationshipStage("spark", 101));
  assert.throws(() => relationshipStage("heat", NaN));
});

check("Progression limits follow preset speeds", () => {
  assert.equal(positiveProgressionLimit("realistic", false), 2);
  assert.equal(positiveProgressionLimit("slow", false), 3);
  assert.equal(positiveProgressionLimit("moderate", false), 6);
  assert.equal(positiveProgressionLimit("fast", false), 10);
});

check("Positive milestone limit triples", () => {
  assert.equal(positiveProgressionLimit("realistic", true), 6);
  assert.equal(positiveProgressionLimit("slow", true), 9);
  assert.equal(positiveProgressionLimit("moderate", true), 18);
  assert.equal(positiveProgressionLimit("fast", true), 30);
});

const baselineProposal = {
  meter: "bond",

  previous: createRememberedMeter(
    "bond",
    28,
    "weft",
    1,
  ),

  turn: 2,

  ownership: "assisted",
  locked: false,
  speed: "slow",
  delta: 2,
  milestone: false,

  explicitReadingThisTurn: false,
};

function propose(patch = {}) {
  return evaluateMeterProposal({
    ...baselineProposal,
    ...patch,
  });
}

check("Calculated progression applies once", () => {
  const result = propose();

  assert.equal(result.reason, "applied");
  assert.equal(result.next.value, 30);
  assert.equal(result.appliedDelta, 2);
});

check("Slow progression limits oversized positive increase", () => {
  const result = propose({ delta: 17 });

  assert.equal(result.reason, "capped");
  assert.equal(result.next.value, 31);
});

check("Milestones permit larger positive progression", () => {
  const result = propose({
    delta: 15,
    milestone: true,
  });

  assert.equal(result.next.value, 37);
});

check("Native ownership blocks Companion progression", () => {
  const result = propose({
    ownership: "native",
  });

  assert.equal(result.reason, "native_ownership");
  assert.equal(result.next.value, 28);
});

check("Disabled ownership blocks Companion progression", () => {
  const result = propose({
    ownership: "disabled",
  });

  assert.equal(result.reason, "disabled");
});

check("Explicit Weft meter prevents duplicate progression", () => {
  const result = propose({
    explicitReadingThisTurn: true,
  });

  assert.equal(result.reason, "explicit_reading");
  assert.equal(result.next.value, 28);
});

check("Already updated meter cannot progress twice", () => {
  const initial = propose();

  const repeat = propose({
    previous: initial.next,
  });

  assert.equal(repeat.reason, "already_updated");
});

check("Locked meter rejects progression", () => {
  const result = propose({ locked: true });

  assert.equal(result.reason, "locked");
  assert.equal(result.next.value, 28);
});

check("Missing baseline does not invent a relationship", () => {
  const result = propose({ previous: null });

  assert.equal(result.reason, "missing_baseline");
});

check("Meter cannot exceed 100", () => {
  const result = propose({
    previous: createRememberedMeter(
      "bond",
      99,
      "weft",
      1,
    ),
    delta: 5,
  });

  assert.equal(result.next.value, 100);
});

check("Meter cannot fall below zero", () => {
  const result = propose({
    previous: createRememberedMeter(
      "bond",
      2,
      "weft",
      1,
    ),
    delta: -10,
  });

  assert.equal(result.next.value, 0);
});

check("Invalid model delta is rejected", () => {
  assert.equal(
    propose({ delta: NaN }).reason,
    "invalid_delta",
  );

  assert.equal(
    propose({ delta: 1.5 }).reason,
    "invalid_delta",
  );
});

check("Manual character can be added", () => {
  const result = addManualCharacter(
    state3,
    "Priya",
  );

  assert.equal(result.characters.length, 5);
  assert.equal(find(result, "Priya").manual, true);
});

check("Manual duplicate character is rejected", () => {
  assert.throws(
    () => addManualCharacter(state3, " meera "),
    /already exists/,
  );
});

check("Player cannot be added manually as NPC", () => {
  assert.throws(
    () => addManualCharacter(state3, "Arjun"),
    /player/i,
  );
});

check("Manual aliases resolve existing identity", () => {
  const edited = editManualCharacter(
    state3,
    meera3.id,
    { aliases: ["Tea Stall Contact"] },
  );

  const result = resolveCharacterIdentity(
    edited.characters,
    "tea stall contact",
  );

  assert.equal(result.id, meera3.id);
});

check("Alias collisions are rejected", () => {
  assert.throws(
    () => editManualCharacter(
      state3,
      meera3.id,
      { aliases: ["Raju_Relay"] },
    ),
    /identity conflict/,
  );
});

check("Renaming preserves stable ID and previous alias", () => {
  const edited = editManualCharacter(
    state3,
    meera3.id,
    { name: "Meera Joshi" },
  );

  const renamed = find(edited, "Meera Joshi");

  assert.equal(renamed.id, meera3.id);
  assert.ok(renamed.aliases.includes("Meera"));
});

check("Manual meter lock protects against later reported values", () => {
  const edited = editManualCharacter(
    state2,
    meera2.id,
    {
      meters: { bond: 55 },
      locks: { bond: true },
    },
  );

  const result = reconcileCast(
    edited,
    story3,
    3,
  );

  const meera = find(result.state, "Meera");

  assert.equal(meera.meters.bond.value, 55);

  assert.equal(meera.meters.bond.source, "manual");
});

check("Manual presence lock survives automatic reports", () => {
  const edited = editManualCharacter(
    state2,
    meera2.id,
    {
      presence: "present",
      locks: { presence: true },
    },
  );

  const result = reconcileCast(
    edited,
    story3,
    3,
  );

  assert.equal(
    find(result.state, "Meera").presence,
    "present",
  );
});

check("Unlocked meters resume tracking", () => {
  const edited = editManualCharacter(
    state2,
    meera2.id,
    {
      meters: { bond: 55 },
      locks: { bond: false },
    },
  );

  const result = reconcileCast(
    edited,
    story3,
    3,
  );

  assert.equal(
    find(result.state, "Meera").meters.bond.value,
    28,
  );
});

check("Manual out-of-range meter is rejected", () => {
  assert.throws(
    () => editManualCharacter(
      state3,
      meera3.id,
      { meters: { bond: 101 } },
    ),
  );
});

check("Character pinning is supported", () => {
  const result = editManualCharacter(
    state3,
    meera3.id,
    { pinned: true },
  );

  assert.equal(summarizeCast(result).pinned, 1);
});

check("Public projection excludes private fields", () => {
  const view = publicCharacterView(meera3);

  assert.equal("secret" in view, false);
  assert.equal("thought" in view, false);
  assert.equal("want" in view, false);
});

check("Public projection preserves useful visible state", () => {
  const view = publicCharacterView(meera3);

  assert.equal(view.name, "Meera");
  assert.equal(view.meters.bond.value, 28);
});

check("Public projection does not alias stored meter objects", () => {
  const view = publicCharacterView(meera3);

  view.meters.bond.value = 99;

  assert.equal(meera3.meters.bond.value, 28);
});

check("Manual changes preserve original state", () => {
  editManualCharacter(
    state3,
    meera3.id,
    { name: "Changed" },
  );

  assert.equal(meera3.name, "Meera");
});

check("Character memory supports JSON round trips", () => {
  const restored = JSON.parse(JSON.stringify(state3));

  assert.deepEqual(restored, state3);
});

check("Repeated reconciliation from same baseline is deterministic", () => {
  const first = reconcileCast(
    state2,
    story3,
    3,
  );

  const second = reconcileCast(
    state2,
    story3,
    3,
  );

  assert.deepEqual(first, second);
});

console.log("");
console.log("============================================");
console.log(`WEFT CHARACTER MEMORY: ${passed} TESTS PASSED`);
console.log("============================================");

console.log("Mumbai sequential cast simulation:");

console.log("Turn 1:", summarizeCast(state1));
console.log("Turn 2:", summarizeCast(state2));
console.log("Turn 3:", summarizeCast(state3));
