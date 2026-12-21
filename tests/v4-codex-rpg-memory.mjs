import assert from "node:assert/strict";

import {
  parseRpgStructure,
  parseCodexStructure,
  parseCommunications,
} from "../src/v4/parsers/index.ts";

import {
  createRpgMemory,
  reconcileRpg,
  editManualRpg,
  questDeadlines,
  createCodexMemory,
  reconcileCodex,
  searchCodex,
  createCommunicationsMemory,
  reconcileCommunications,
} from "../src/v4/engine/index.ts";

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

const STATUS_T1 = `
<item th="crimson" k="clue">Brass Token | unnumbered transit locker token | warm in your palm</item>
<Notice k="info" th="crimson"><ln>Dadar checkpoint cleared</ln><ln>+10 XP</ln></Notice>
<Status th="crimson">
<nm>Arjun</nm>
<lv>1</lv>
<race>Human</race>
<rank>E</rank>
<cls>Courier</cls>
<hp>58/58</hp>
<mp>26/26</mp>
<sp>25/26</sp>
<xp>0/100</xp>
<str>5</str><dex>6</dex><int>6</int><cha>5</cha><con>6</con><wis>5</wis>
<pts>0</pts>
<wpn><it>Folding Utility Knife (common)</it></wpn>
<arm><it>Waxed Rain Jacket (common)</it></arm>
<acc><it>Brass Token (uncommon)</it></acc>
<skl><it>Crowd Slip I</it></skl>
<fx><it>Damp Cuff: 10 min</it></fx>
<bag>
<itm t="misc" r="common" n="1">Torn Train Slip</itm>
<itm t="key" r="common" n="1">Meera's Chit</itm>
<itm t="misc" r="common" n="1">Cheap Power Bank</itm>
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
<Dice th="crimson"><who>Arjun</who><act>Crowd slip</act><roll>14</roll><mod>0</mod><dc>15</dc><total>14</total><res>Success at cost</res></Dice>
`;

const STATUS_T3 = `
<Notice k="info" th="crimson"><ln>Dadar checkpoint cleared</ln><ln>+10 XP</ln></Notice>
<Status th="crimson">
<sp>23/26</sp>
<xp>10/100</xp>
<fx><it>Wet Shoes: 5 min</it></fx>
<log>SP -2 (dash to moving local); +10 XP (cleared Dadar checkpoint); Damp Cuff expired</log>
</Status>
`;

const rpg0 = createRpgMemory();
const r1 = reconcileRpg(rpg0, parseRpgStructure(STATUS_T1), 1, { magicEnabled: true });
const r2 = reconcileRpg(r1.state, parseRpgStructure(STATUS_T3), 2, { magicEnabled: true });

test("Status T1 records full RPG snapshot and formula audit", () => {
  assert.equal(r1.state.hasStatus, true);
  assert.equal(r1.state.name, "Arjun");
  assert.equal(r1.state.hp.current, 58);
  assert.equal(r1.state.hp.maximum, 58);
  assert.equal(r1.state.mp.maximum, 26);
  assert.equal(r1.state.sp.current, 25);
  assert.equal(r1.state.inventory.length, 3);
  assert.equal(r1.state.effects.length, 1);
  assert.equal(r1.state.effects[0].name, "Damp Cuff");
  assert.equal(r1.state.formulaDiscrepancies.length, 0);
});

test("Discovery deduplicates against equipped accessory", () => {
  assert.equal(r1.state.discoveries.length, 1);
  assert.equal(r1.state.discoveries[0].name, "Brass Token");
  assert.equal(r1.state.discoveries[0].alreadyInBagOrGear, true);
});

test("Omitted Status lists preserve previous equipment, skills, bag and quests", () => {
  assert.equal(r2.state.weapons.length, 1);
  assert.equal(r2.state.accessories.length, 1);
  assert.equal(r2.state.skills.length, 1);
  assert.equal(r2.state.inventory.length, 3);
  assert.equal(r2.state.quests.length, 1);
});

test("Explicit effect expiration in log removes effect cleanly", () => {
  assert.deepEqual(r2.expiredEffects, ["Damp Cuff"]);
  assert.equal(r2.state.effects.length, 1);
  assert.equal(r2.state.effects[0].name, "Wet Shoes");
  assert.equal(r2.state.expiredEffects.length, 1);
  assert.ok(!r2.warnings.includes("EFFECT_MISSING_WITHOUT_EXPIRATION"));
});

test("Missing effect without expiration evidence is kept with warning", () => {
  const missing = parseRpgStructure(`<Status><fx><it>Adrenaline: 3 min</it></fx></Status>`);
  const r3 = reconcileRpg(r2.state, missing, 3, { magicEnabled: true });
  assert.ok(r3.warnings.includes("EFFECT_MISSING_WITHOUT_EXPIRATION"));
  assert.ok(r3.state.effects.some(e => e.name === "Wet Shoes" && !e.reportedInLatestStatus));
  assert.ok(r3.state.effects.some(e => e.name === "Adrenaline" && e.reportedInLatestStatus));
});

test("Notice XP never double-applies onto Status XP", () => {
  assert.equal(r1.state.xp.current, 0);
  assert.equal(r2.state.xp.current, 10);
});

test("Quest deadlines compute same-day remaining minutes", () => {
  const deadlines = questDeadlines(r2.state, 19 * 60 + 16);
  assert.equal(deadlines.length, 1);
  assert.equal(deadlines[0].deadline, "21:40");
  assert.equal(deadlines[0].minutesRemaining, 144);
});

test("Manual RPG lock prevents automatic overwrite", () => {
  const locked = editManualRpg(r1.state, {
    cash: { raw: "999 INR", amount: 999, currency: "INR" },
    locks: { cash: true },
  });
  const res = reconcileRpg(
    locked,
    parseRpgStructure(`<Status><cash>10 INR</cash></Status>`),
    2,
  );
  assert.equal(res.state.cash.amount, 999);
});

test("Codex preserves first rich lore definition and records alternatives", () => {
  const c0 = createCodexMemory();
  const c1 = reconcileCodex(
    c0,
    parseCodexStructure(`<lore term="Hawala-line">Night courier network.</lore><note from="Meera">Locker 17.</note>`),
    1,
  );
  const c2 = reconcileCodex(
    c1.state,
    parseCodexStructure(`<lore term="Hawala-line">Hawala-line</lore><lore term="Hawala-line">Informal rail relay.</lore><prop><script>alert(1)</script></prop>`),
    2,
  );
  assert.equal(c2.state.lore.length, 1);
  assert.equal(c2.state.lore[0].definition, "Night courier network.");
  assert.equal(c2.state.lore[0].mentions, 3);
  assert.deepEqual(c2.state.lore[0].alternatives, ["Informal rail relay."]);
  const prop = c2.state.artifacts.find(a => a.kind === "prop");
  assert.ok(prop);
  assert.equal(prop.containsMarkup, true);
  assert.equal(prop.content, "<script>alert(1)</script>");
  assert.equal(searchCodex(c2.state, "locker").artifacts.length, 1);
});

test("Communications archives threads while clearing stale quick replies", () => {
  const m0 = createCommunicationsMemory();
  const m1 = reconcileCommunications(
    m0,
    parseCommunications(`
[phone][contact]Raju_Relay[/contact][subtitle]online[/subtitle][battery]64%[/battery][/phone]
[imsg][contact]Raju_Relay[/contact][side]in[/side][time]19:07[/time][text]skip the main ramp[/text][/imsg]
[imreplies]
1 | on the stairs now
2 | send locker log
[/imreplies]
`),
    1,
  );
  assert.equal(m1.state.phoneThreads.length, 1);
  assert.equal(m1.state.latestSuggestedReplies.phone.length, 2);

  const m2 = reconcileCommunications(
    m1.state,
    parseCommunications(`
[dcchannel][server]Bambai Night-Desk[/server][name]dadar-south-line[/name][status]5 online[/status][/dcchannel]
[dcmsg][author]Vicky_V[/author][time]19:13[/time][text]two constables near window[/text][/dcmsg]
[dcreplies]
1 | boarded 19:08 slow
[/dcreplies]
`),
    2,
  );
  assert.equal(m2.state.phoneThreads[0].messages.length, 1);
  assert.equal(m2.state.latestSuggestedReplies.phone.length, 0);
  assert.equal(m2.state.discordChannels.length, 1);
  assert.equal(m2.state.latestSuggestedReplies.discord.length, 1);
});

console.log(`\n============================================`);
console.log(`WEFT CODEX/RPG/COMMS MEMORY: ${passed} TESTS PASSED`);
console.log(`============================================`);
