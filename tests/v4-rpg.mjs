import assert from "node:assert/strict";

import {
  parseStatusWindow,
  parseResource,
  parseEquipment,
  parseEffect,
  parseCash,
  parseObjective,
  parseRpgStructure,
  parseReportedDice,
  parseNotices,
  parseTimeskips,
  parseItemDiscoveries,
  calculateMaximums,
  attributeModifier,
  auditMaximums,
  validateAllocation,
  sameDayDeadlineMinutes,
  resolveChoiceOutcome,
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

const turn3 = `
<Dice th="crimson">
<who>Arjun</who>
<act>slip past the platform gate into the moving local</act>
<roll>14</roll>
<mod>+1</mod>
<dc>15</dc>
<total>15</total>
<verdict>success</verdict>
</Dice>

<Notice k="info" th="crimson">
<ln>Dadar checkpoint cleared</ln>
<ln>+10 XP</ln>
</Notice>

<Status th="crimson" open>
<nm>Arjun</nm>
<lv>1</lv>
<race>Human</race>
<rank>E</rank>
<cls>Courier</cls>
<ttl>Night Runner</ttl>

<hp>58/58</hp>
<mp>26/26</mp>
<sp>23/26</sp>
<xp>10/100</xp>

<str>5</str>
<dex>6</dex>
<int>6</int>
<cha>5</cha>
<con>6</con>
<wis>5</wis>

<pts>0</pts>

<wpn>
<it>Folding Utility Knife (common)</it>
</wpn>

<arm>
<it>Waxed Rain Jacket (common)</it>
</arm>

<acc>
<it>Brass Token (uncommon)</it>
</acc>

<skl>
<it>Crowd Slip I</it>
</skl>

<log>SP -2 (dash to moving local); +10 XP (cleared Dadar checkpoint); Damp Cuff expired</log>

<bag>
<itm t="misc" n="1">Torn Train Slip</itm>
<itm t="key" n="1">Meera's Chit</itm>
<itm t="misc" n="1">Cheap Power Bank</itm>
</bag>

<cash>850 INR</cash>

<quests>
<quest s="active" k="main">
<qt>The Locker on Four</qt>
<ob x="0">Reach CST Platform 4 before 21:40 (0/1)</ob>
<ob x="0">Inspect locker 17 with the Brass Token (0/1)</ob>
<rw>40 XP, 1,200 INR</rw>
<pn>Kulkarni flags your transit pass</pn>
</quest>
</quests>
</Status>
`;

const status = parseStatusWindow(turn3);

const result = parseRpgStructure(turn3);

check("Status window detected", () => {
  assert.ok(status);
  assert.equal(status.theme, "crimson");
});

check("Player name extracted", () => {
  assert.equal(status.name, "Arjun");
});

check("Player level and rank extracted", () => {
  assert.equal(status.level, 1);
  assert.equal(status.rank, "E");
});

check("Character class and title extracted", () => {
  assert.equal(status.playerClass, "Courier");
  assert.equal(status.title, "Night Runner");
  assert.equal(status.race, "Human");
});

check("Missing subclass and guild are not invented", () => {
  assert.equal(status.subclass, null);
  assert.equal(status.guild, null);
});

check("HP current and maximum extracted", () => {
  assert.equal(status.hp.current, 58);
  assert.equal(status.hp.maximum, 58);
});

check("MP current and maximum extracted", () => {
  assert.equal(status.mp.current, 26);
  assert.equal(status.mp.maximum, 26);
});

check("SP current and maximum extracted", () => {
  assert.equal(status.sp.current, 23);
  assert.equal(status.sp.maximum, 26);
});

check("XP current and maximum extracted", () => {
  assert.equal(status.xp.current, 10);
  assert.equal(status.xp.maximum, 100);
});

check("Zero resource remains valid", () => {
  assert.equal(parseResource("0/100").current, 0);
});

check("Resource without maximum is supported", () => {
  const value = parseResource("42");

  assert.equal(value.current, 42);
  assert.equal(value.maximum, null);
});

check("Invalid resource is not converted to zero", () => {
  assert.equal(parseResource("unknown"), null);
});

check("All six player stats extracted", () => {
  assert.deepEqual(status.stats, {
    str: 5,
    dex: 6,
    int: 6,
    cha: 5,
    con: 6,
    wis: 5,
  });
});

check("Zero available points preserved", () => {
  assert.equal(status.points, 0);
});

check("Weapon name and rarity extracted", () => {
  assert.equal(
    status.weapons[0].name,
    "Folding Utility Knife",
  );

  assert.equal(status.weapons[0].rarity, "common");
});

check("Armor extracted", () => {
  assert.equal(
    status.armor[0].name,
    "Waxed Rain Jacket",
  );
});

check("Equipped accessory extracted", () => {
  assert.equal(
    status.accessories[0].name,
    "Brass Token",
  );

  assert.equal(
    status.accessories[0].rarity,
    "uncommon",
  );
});

check("Unknown equipment suffix preserved", () => {
  const item = parseEquipment(
    "Ancient Ring (engraved)",
  );

  assert.equal(item.name, "Ancient Ring (engraved)");
  assert.equal(item.rarity, null);
});

check("Multiple weapons remain separate", () => {
  const sample = parseStatusWindow(
    "<Status><wpn>" +
    "<it>Knife</it><it>Bow</it>" +
    "</wpn></Status>",
  );

  assert.equal(sample.weapons.length, 2);
});

check("Player skill extracted", () => {
  assert.deepEqual(
    status.skills,
    ["Crowd Slip I"],
  );
});

check("Missing effects remain unspecified", () => {
  assert.equal(status.effects, null);
});

check("Explicit empty effects remain empty", () => {
  const sample = parseStatusWindow(
    "<Status><fx></fx></Status>",
  );

  assert.deepEqual(sample.effects, []);
});

check("Damp Cuff duration extracted", () => {
  const effect = parseEffect("Damp Cuff: 10 min");

  assert.equal(effect.name, "Damp Cuff");
  assert.equal(effect.durationMinutes, 10);
});

check("Hour duration converts to minutes", () => {
  assert.equal(
    parseEffect("Exhausted: 2 hours").durationMinutes,
    120,
  );
});

check("Unknown effect duration is not invented", () => {
  assert.equal(
    parseEffect("Cursed").durationMinutes,
    null,
  );
});

check("Expiration evidence remains available", () => {
  assert.ok(
    status.log[0].includes("Damp Cuff expired"),
  );
});

check("Inventory contains three entries", () => {
  assert.equal(status.inventory.length, 3);
});

check("Inventory quantity parsed", () => {
  assert.equal(status.inventory[0].quantity, 1);
});

check("Inventory type parsed", () => {
  assert.equal(status.inventory[1].type, "key");

  assert.equal(
    status.inventory[1].name,
    "Meera's Chit",
  );
});

check("Equipped accessory not inserted into bag", () => {
  assert.equal(
    status.inventory.some(
      item => item.name === "Brass Token",
    ),
    false,
  );
});

check("Quantity and rarity support reordered attributes", () => {
  const sample = parseStatusWindow(
    '<Status><bag><itm r="rare" n="3" t="tool">' +
    "Key</itm></bag></Status>",
  );

  assert.equal(sample.inventory[0].quantity, 3);
  assert.equal(sample.inventory[0].rarity, "rare");
});

check("Missing inventory differs from empty inventory", () => {
  assert.equal(
    parseStatusWindow("<Status></Status>").inventory,
    null,
  );

  assert.deepEqual(
    parseStatusWindow(
      "<Status><bag></bag></Status>",
    ).inventory,
    [],
  );
});

check("Cash amount and currency extracted", () => {
  assert.equal(status.cash.amount, 850);
  assert.equal(status.cash.currency, "INR");
});

check("Thousands separators supported", () => {
  assert.equal(parseCash("1,200 INR").amount, 1200);
});

check("Rupee prefix supported", () => {
  assert.equal(parseCash("₹850").amount, 850);
});

check("Nonstandard currency is preserved as raw text", () => {
  const money = parseCash("12 gold and 4 silver");

  assert.equal(money.amount, null);
  assert.equal(money.raw, "12 gold and 4 silver");
});

check("Main quest extracted", () => {
  assert.equal(status.quests.length, 1);

  const quest = status.quests[0];

  assert.equal(quest.title, "The Locker on Four");
  assert.equal(quest.kind, "main");
  assert.equal(quest.status, "active");
});

check("Quest objectives extracted separately", () => {
  assert.equal(
    status.quests[0].objectives.length,
    2,
  );
});

check("Quest completion flag preserved", () => {
  assert.equal(
    status.quests[0].objectives[0].completed,
    false,
  );

  assert.equal(
    parseObjective("Done", "1").completed,
    true,
  );
});

check("Quest progress preserved", () => {
  const objective = status.quests[0].objectives[0];

  assert.equal(objective.progress, 0);
  assert.equal(objective.target, 1);
});

check("Quest deadline extracted", () => {
  assert.equal(
    status.quests[0].objectives[0].deadline,
    "21:40",
  );
});

check("Quest rewards and penalties preserved", () => {
  const quest = status.quests[0];

  assert.deepEqual(
    quest.rewards,
    ["40 XP, 1,200 INR"],
  );

  assert.deepEqual(
    quest.penalties,
    ["Kulkarni flags your transit pass"],
  );
});

check("Same-day deadline has 144 minutes remaining", () => {
  assert.equal(
    sameDayDeadlineMinutes(19 * 60 + 16, "21:40"),
    144,
  );
});

check("Passed deadline is not silently moved to tomorrow", () => {
  assert.equal(
    sameDayDeadlineMinutes(22 * 60, "21:40"),
    -20,
  );
});

check("Weft HP, MP and SP formulas match Arjun", () => {
  assert.deepEqual(
    calculateMaximums(1, status.stats, true),
    {
      hp: 58,
      mp: 26,
      sp: 26,
    },
  );

  assert.deepEqual(
    auditMaximums(status, true),
    [],
  );
});

check("No MP invented when magic is disabled", () => {
  assert.equal(
    calculateMaximums(1, status.stats, false).mp,
    null,
  );
});

check("Level increases maximum HP and SP", () => {
  const next = calculateMaximums(
    2,
    status.stats,
    true,
  );

  assert.equal(next.hp, 62);
  assert.equal(next.sp, 27);
});

check("Formula discrepancies are reported, not rewritten", () => {
  const changed = structuredClone(status);

  changed.hp.maximum = 100;

  const issues = auditMaximums(changed, true);

  assert.equal(issues.length, 1);
  assert.equal(issues[0].expected, 58);
  assert.equal(changed.hp.maximum, 100);
});

check("Weft stat modifier bands supported", () => {
  const cases = [
    [1, -2],
    [2, -2],
    [3, -1],
    [4, -1],
    [5, 0],
    [6, 0],
    [7, 1],
    [8, 1],
    [9, 2],
    [10, 2],
    [11, 3],
    [12, 3],
    [13, 4],
    [14, 4],
    [15, 5],
    [16, 5],
    [17, 6],
    [20, 6],
  ];

  for (const [score, expected] of cases) {
    assert.equal(attributeModifier(score), expected);
  }
});

check("Valid allocation calculates remaining points", () => {
  const allocation = validateAllocation(
    { str: 1, dex: 2 },
    5,
  );

  assert.equal(allocation.total, 3);
  assert.equal(allocation.remaining, 2);
});

check("Excess allocation rejected", () => {
  assert.throws(() =>
    validateAllocation({ str: 5 }, 2),
  );
});

check("Negative allocation rejected", () => {
  assert.throws(() =>
    validateAllocation({ dex: -1 }, 3),
  );
});

check("Unknown stats rejected", () => {
  assert.throws(() =>
    validateAllocation({ luck: 1 }, 5),
  );
});

check("Notice lines preserved separately", () => {
  assert.equal(result.notices.length, 1);

  assert.deepEqual(
    result.notices[0].lines,
    ["Dadar checkpoint cleared", "+10 XP"],
  );
});

check("Item Notice extracted", () => {
  const notice = parseNotices(
    '<Notice k="item">' +
    "<ln>You obtained an item</ln>" +
    "<it>Brass Token (uncommon)</it>" +
    "</Notice>",
  )[0];

  assert.equal(
    notice.items[0],
    "Brass Token (uncommon)",
  );
});

check("XP Notice does not mutate Status XP", () => {
  assert.equal(result.status.xp.current, 10);
});

check("Item card works with theme before kind", () => {
  const item = parseItemDiscoveries(
    '<item th="crimson" k="clue">' +
    "Torn Train Slip | damp pink thermal paper | " +
    "stamped 21:40 CST platform 4" +
    "</item>",
  )[0];

  assert.equal(item.kind, "clue");
  assert.equal(item.name, "Torn Train Slip");

  assert.equal(
    item.description,
    "damp pink thermal paper",
  );

  assert.equal(item.details.length, 1);
});

check("All item event kinds are retained", () => {
  for (const kind of [
    "got", "found", "clue", "lost",
  ]) {
    const item = parseItemDiscoveries(
      `<item k="${kind}">Token</item>`,
    )[0];

    assert.equal(item.kind, kind);
  }
});

check("Mumbai dice arithmetic verified", () => {
  const dice = result.dice[0];

  assert.equal(dice.who, "Arjun");
  assert.equal(dice.roll, 14);
  assert.equal(dice.modifier, 1);
  assert.equal(dice.dc, 15);
  assert.equal(dice.total, 15);
  assert.equal(dice.expectedTotal, 15);
  assert.equal(dice.arithmeticValid, true);
  assert.equal(dice.meetsDC, true);
});

check("Reported success at cost is preserved", () => {
  const dice = parseReportedDice(
    "<Dice>" +
    "<who>Arjun</who>" +
    "<roll>14</roll><mod>+0</mod>" +
    "<dc>15</dc><total>14</total>" +
    "<verdict>success, at a cost</verdict>" +
    "</Dice>",
  )[0];

  assert.equal(dice.arithmeticValid, true);
  assert.equal(dice.meetsDC, false);

  assert.equal(
    dice.verdict,
    "success, at a cost",
  );
});

check("Meera roll is handled independently", () => {
  const dice = parseReportedDice(
    "<Dice><who>Meera</who>" +
    "<roll>17</roll><mod>+2</mod>" +
    "<dc>15</dc><total>19</total>" +
    "<verdict>success</verdict></Dice>",
  )[0];

  assert.equal(dice.who, "Meera");
  assert.equal(dice.expectedTotal, 19);
});

check("Incorrect dice arithmetic detected", () => {
  const data = parseRpgStructure(
    "<Dice><roll>14</roll><mod>+1</mod>" +
    "<total>19</total></Dice>",
  );

  assert.equal(data.dice[0].arithmeticValid, false);

  assert.ok(
    data.warnings.includes("DICE_ARITHMETIC_MISMATCH"),
  );
});

check("Missing modifier is not assumed zero", () => {
  const dice = parseReportedDice(
    "<Dice><roll>15</roll></Dice>",
  )[0];

  assert.equal(dice.modifier, null);
  assert.equal(dice.expectedTotal, null);
});

check("Choice roll success threshold", () => {
  assert.equal(
    resolveChoiceOutcome(12, 0).outcome,
    "success",
  );
});

check("Choice success at cost threshold", () => {
  assert.equal(
    resolveChoiceOutcome(10, 0).outcome,
    "success_at_cost",
  );

  assert.equal(
    resolveChoiceOutcome(11, 0).outcome,
    "success_at_cost",
  );
});

check("Choice failure threshold", () => {
  assert.equal(
    resolveChoiceOutcome(9, 0).outcome,
    "failure",
  );
});

check("Natural 20 and natural 1 identified", () => {
  assert.equal(
    resolveChoiceOutcome(20, -3).natural,
    "critical",
  );

  assert.equal(
    resolveChoiceOutcome(1, 2).natural,
    "fumble",
  );
});

check("Timeskip supports multiple events and changes", () => {
  const skip = parseTimeskips(
    "<Timeskip>" +
    "<fr>Saturday, 19 Dec, 19:16</fr>" +
    "<len>30 minutes</len>" +
    "<to>Saturday, 19 Dec, 19:46</to>" +
    "<ev>The train reaches Byculla.</ev>" +
    "<ev>Rain grows heavier.</ev>" +
    "<chg>SP recovered.</chg>" +
    "</Timeskip>",
  )[0];

  assert.equal(skip.length, "30 minutes");
  assert.equal(skip.events.length, 2);
  assert.equal(skip.changes.length, 1);
  assert.equal(skip.interrupted, false);
});

check("Interrupted timeskip preserves halt reason", () => {
  const skip = parseTimeskips(
    "<Timeskip>" +
    "<len>1 hour</len>" +
    "<halt>Inspector boards the train.</halt>" +
    "</Timeskip>",
  )[0];

  assert.equal(skip.interrupted, true);

  assert.equal(
    skip.haltReason,
    "Inspector boards the train.",
  );
});

check("Custom status labels preserved", () => {
  const sample = parseStatusWindow(
    '<Status><hp l="Vitality">25/30</hp></Status>',
  );

  assert.equal(sample.labels.hp, "Vitality");
});

check("Status-only allocation response supported", () => {
  const sample = parseRpgStructure(
    '<Notice k="change"><ln>DEX increased</ln></Notice>' +
    "<Status><dex>7</dex><pts>0</pts></Status>",
  );

  assert.equal(sample.status.stats.dex, 7);
  assert.equal(sample.status.points, 0);
  assert.equal(sample.notices.length, 1);
});

check("Malformed Status produces warning", () => {
  const sample = parseRpgStructure(
    "<Status><hp>30/30</hp>",
  );

  assert.equal(sample.status, null);

  assert.ok(
    sample.warnings.includes("INCOMPLETE_STATUS_BLOCK"),
  );
});

check("Plain story does not produce fake RPG data", () => {
  const sample = parseRpgStructure(
    "The train moves through the rain.",
  );

  assert.equal(sample.status, null);
  assert.equal(sample.dice.length, 0);
  assert.equal(sample.notices.length, 0);
});

check("RPG extraction is deterministic", () => {
  assert.deepEqual(
    parseRpgStructure(turn3),
    parseRpgStructure(turn3),
  );
});

console.log("");
console.log("============================================");
console.log(`WEFT RPG PARSER: ${passed} TESTS PASSED`);
console.log("============================================");
