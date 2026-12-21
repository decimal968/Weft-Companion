import assert from "node:assert/strict";

import {
  parseWeftTurn,
} from "../src/v4/parsers/index.ts";

import {
  createStoryMemory,
  reconcileStoryTurn,
  buildPublicStoryView,
} from "../src/v4/engine/index.ts";

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

const MUMBAI_TURN_1 = `
<bub bs="card" th="crimson">
<scene cine th="crimson">Dadar East, Irani Chai Tapri | Saturday, 19 Dec, 19:05 | Humid dusk under blinking sodium lamps</scene>
<item th="crimson" k="clue">Torn Train Slip | damp pink thermal paper | stamped 21:40 CST platform 4</item>
<lore term="Hawala-line">An informal night courier network operating out of Mumbai rail junctions.</lore>
<note th="crimson" from="Meera">Platform 4 locker 17. Drop the token before Kulkarni clears the flyover.</note>
<Notice k="item" th="crimson"><ln>Acquired</ln><it>Brass Token (uncommon)</it></Notice>
<World_State style="strip">
<clock>Saturday, 19 Dec, 19:05</clock>
<place>Irani Chai Tapri | Dadar East</place>
<weather>Humid haze, 27C</weather>
<pc>
Name: Arjun
Outfit: Dark windbreaker
Condition: Alert
</pc>
<npc>
Name: Meera
Mood: Brisk, watchful
Outfit: Maroon kurta
Thought: He looks jumpy tonight.
Secret: The envelope holds a passenger manifest, not cash.
Bond: 28 | Familiar
Spark: 0 | None
</npc>
<off>Inspector Kulkarni: sipping tea | bond 6 | spark 0</off>
<thread>Envelope must stay sealed</thread>
<thread>Police interest outside tapri</thread>
<seed>Blue ink circle matches earlier drop: 0 turns</seed>
<timer>Kulkarni finishes tea: stop-and-search risk: 2 turns</timer>
<arc>Setup</arc>
<phase>Early Simmer</phase>
</World_State>
<Relations mode="show">
<rp n="Arjun"><ra>Meera: beta | Kulkarni: lad</ra></rp>
<npc n="Meera"><rr>Your hawala contact</rr><rr>Kulkarni's quiet nuisance</rr><ra>You: Meera | Kulkarni: that tea-stall woman</ra></npc>
<npc n="Inspector Kulkarni"><rr>Your precinct problem</rr><ra>You: Kulkarni | Meera: inspector sahib</ra></npc>
</Relations>
<choices th="crimson">
<c k="investigate">*Compare the slip under the sodium lamp* || spots a smudge</c>
<c k="action">*Pocket the token* || keeps hands clear</c>
<c k="social">"Order us two more." || +trust</c>
<c k="wild">*Drop the token on the table* || chaos</c>
</choices>
`;

const MUMBAI_TURN_2 = `
<bub bs="card" th="crimson">
<scene cine th="crimson">Dadar East, Footbridge Approach | Saturday, 19 Dec, 19:08 | Mist settling</scene>
<sign>PLATFORM 3 & 4 — CST SLOW</sign>
<lore term="Hawala-line">Hawala-line</lore>
[phone][contact]Raju_Relay[/contact][subtitle]online[/subtitle][device_time]19:08[/device_time][battery]64%[/battery][/phone]
[imsg][contact]Raju_Relay[/contact][side]in[/side][time]19:07[/time][text]kulkarni pulled the dadar north barricade 10 mins ago. skip the main ramp[/text][status]READ[/status][/imsg]
[imreplies]
1 | on the stairs now, who tipped kulkarni?
2 | send the full locker log
3 | going dark till cst
[/imreplies]
[RECORD: Transit Locker Manifest Fragment]
Station: Chhatrapati Shivaji Terminus (Platform 4)
Locker ID: 17-B | Key Type: Brass Token (unnumbered)
[/RECORD]
<World_State style="strip">
<clock>Saturday, 19 Dec, 19:08</clock>
<place>Footbridge Approach | Dadar East</place>
<weather>Humid haze, 26C</weather>
<off>Meera: behind the stall | bond 28 | spark 0</off>
<off>Inspector Kulkarni: stepping out of jeep | bond 6 | spark 0</off>
<off>Raju_Relay: typing remotely | bond 16 | spark 0</off>
<thread>Envelope must stay sealed</thread>
<thread>Who tipped off Kulkarni</thread>
<thread>Unlogged badge 17-B</thread>
<seed>Blue ink circle matches earlier drop: 1 turn</seed>
<seed>Unlogged badge help: 0 turns</seed>
<timer>Kulkarni checks footbridge mouth: stop-and-search risk: 1 turn</timer>
<arc>Escalation</arc>
<phase>Building</phase>
</World_State>
<choices th="crimson">
<c k="careful">*Blend into commuters* || steady</c>
<c k="investigate">*Open Discord or Twitter* || intel</c>
<c k="action">*Vault railing* || risky jump</c>
<c k="wild">*Throw folded chit* || loud</c>
</choices>
`;

const MUMBAI_TURN_3 = `
<bub bs="card" th="crimson">
<scene cine th="crimson">CST Slow Local, Carriage 4 | Saturday, 19 Dec, 19:16 | Rattling steel</scene>
<lore term="Ladies' Divider">yellow-painted partition marking the adjacent coach</lore>
<screen th="crimson" title="COACH DISPLAY">NEXT: PAREL — MIND THE GAP</screen>
<lore term="Night-Desk">informal courier Discord relay used to dodge precinct sweeps</lore>
[dcchannel][server]Bambai Night-Desk[/server][name]dadar-south-line[/name][topic]live checkpoints[/topic][status]5 online[/status][/dcchannel]
[dcmembers]
Raju_Relay — online · watching CST feed
Vicky_V — online · Parel footbridge
Tariq_M — idle · Byculla stall
Meera_S — offline
[/dcmembers]
[dcmsg][author]Vicky_V[/author][color]#E07A5F[/color][time]Today at 19:13[/time][text]two constables near dadar ticket window[/text][/dcmsg]
[dcreplies]
1 | boarded 19:08 slow, parcel exit noted
2 | who saw the maroon shawl?
3 | confirm 17-B clerk badge status
[/dcreplies]
[twpost][author]MumbaiRailWatch[/author][handle]@MumRailWatch[/handle][time]7:12 PM · 19 Dec[/time][text]Unscheduled police barricade slowed traffic outside Dadar East.[/text][metrics]18.4K Views[/metrics][reply_count]14[/reply_count][retweet_count]9[/retweet_count][like_count]63[/like_count][replies][twreply][author]Prashant[/author][handle]@prash_dadar[/handle][time]3m[/time][text]jeep leaving for station road[/text][/twreply][/replies][/twpost]
[twactions]
1 | Bookmark the traffic thread
2 | Check @prash_dadar's recent replies
3 | Close the app
[/twactions]
<Status th="crimson">
<nm>Arjun</nm><lv>1</lv><race>Human</race><rank>E</rank><cls>Courier</cls>
<hp>58/58</hp><mp>26/26</mp><sp>23/26</sp><xp>10/100</xp>
<str>5</str><dex>6</dex><int>6</int><cha>5</cha><con>6</con><wis>5</wis><pts>0</pts>
<wpn><it>Folding Utility Knife (common)</it></wpn>
<arm><it>Waxed Rain Jacket (common)</it></arm>
<acc><it>Brass Token (uncommon)</it></acc>
<skl><it>Crowd Slip I</it></skl>
<fx></fx>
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
<rw>40 XP, 1,200 INR</rw>
</quest>
</quests>
<log>SP -2 (dash to moving local); +10 XP (cleared Dadar checkpoint); Damp Cuff expired</log>
</Status>
<World_State style="strip">
<clock>Saturday, 19 Dec, 19:16</clock>
<place>CST Slow Local, Carriage 4 | Approaching Parel</place>
<weather>25C</weather>
<npc>
Name: Ticket Checker
Mood: Brisk, routine
Secret: Keeps an unofficial pass list for RPF.
Bond: 0 | Stranger
Spark: 0 | None
</npc>
<off>Meera: behind the stall | bond 28 | spark 0</off>
<off>Inspector Kulkarni: leaving newsstand | bond 6 | spark 0</off>
<off>Raju_Relay: watching CST feed | bond 16 | spark 0</off>
<thread>Envelope must stay sealed</thread>
<thread>Who tipped off Kulkarni</thread>
<thread>Unlogged badge 17-B</thread>
<thread>Early RPF shift near parcel exit</thread>
<seed>Blue ink circle matches earlier drop: 2 turns</seed>
<seed>Unlogged badge help: 1 turn</seed>
<timer>Kulkarni radios CST desk: RPF watch: 3 turns</timer>
<arc>Escalation</arc>
<phase>Building</phase>
</World_State>
<choices th="crimson">
<c k="careful">*Pocket the phone and show pass* || clears check</c>
<c k="investigate">*Open Instagram or Tumblr* || check feed</c>
<c k="action">*Step off at Parel* || dodges checker</c>
<c k="wild">*Hand crumpled 100-rupee note* || risky bribe</c>
</choices>
`;

const s0 = createStoryMemory();
const res1 = reconcileStoryTurn(s0, parseWeftTurn(MUMBAI_TURN_1), 1, { sourceId: "msg-1" });
const res2 = reconcileStoryTurn(res1.state, parseWeftTurn(MUMBAI_TURN_2), 2, { sourceId: "msg-2" });
const res3 = reconcileStoryTurn(res2.state, parseWeftTurn(MUMBAI_TURN_3), 3, { sourceId: "msg-3" });

test("All three Mumbai turns apply cleanly", () => {
  assert.equal(res1.applied, true);
  assert.equal(res2.applied, true);
  assert.equal(res3.applied, true);
  assert.equal(res3.state.turn, 3);
  assert.equal(res3.state.turnHistory.length, 3);
});

test("Sequential cast counts match 2 -> 3 -> 4 and social handles stay out of Cast", () => {
  assert.equal(res1.state.cast.characters.length, 2);
  assert.equal(res2.state.cast.characters.length, 3);
  assert.equal(res3.state.cast.characters.length, 4);
  assert.ok(!res3.state.cast.characters.some(c => c.name === "Vicky_V"));
  assert.ok(!res3.state.cast.characters.some(c => c.name === "Tariq_M"));
  assert.ok(!res3.state.cast.characters.some(c => c.name === "Meera_S"));
  assert.ok(!res3.state.cast.characters.some(c => c.name === "Arjun"));
});

test("Turn 3 has 10 current actions and no stale phone replies", () => {
  assert.equal(res3.state.latestActions.length, 10);
  assert.equal(res3.state.communications.latestSuggestedReplies.phone.length, 0);
  assert.equal(res3.state.communications.latestSuggestedReplies.discord.length, 3);
  assert.equal(res3.state.communications.latestSuggestedReplies.twitter.length, 3);
  assert.equal(res3.state.communications.phoneThreads[0].messages.length, 1);
});

test("Unique lore accumulates 1 -> 1 -> 3 and documents/artifacts are preserved", () => {
  assert.equal(res1.state.codex.lore.length, 1);
  assert.equal(res2.state.codex.lore.length, 1);
  assert.equal(res3.state.codex.lore.length, 3);
  assert.equal(res3.state.codex.documents.length, 1);
  assert.equal(res3.state.codex.documents[0].kind, "RECORD");
  assert.equal(res3.state.codex.artifacts.length, 3);
});

test("Duplicate sourceId and stale turn are safely skipped", () => {
  const dup = reconcileStoryTurn(res3.state, parseWeftTurn(MUMBAI_TURN_3), 4, { sourceId: "msg-3" });
  assert.equal(dup.applied, false);
  assert.equal(dup.reason, "DUPLICATE_SOURCE");
  assert.equal(dup.state, res3.state);

  const stale = reconcileStoryTurn(res3.state, parseWeftTurn(MUMBAI_TURN_2), 2, { sourceId: "msg-2-new" });
  assert.equal(stale.applied, false);
  assert.equal(stale.reason, "STALE_TURN");
  assert.equal(stale.state, res3.state);
});

test("Public story view strips all private character thoughts and secrets", () => {
  const view = buildPublicStoryView(res3.state);
  assert.equal(view.playerName, "Arjun");
  assert.equal(view.world.clock, "Saturday, 19 Dec, 19:16");
  assert.equal(view.rpg.sp.current, 23);
  for (const character of view.cast) {
    assert.equal("thought" in character, false);
    assert.equal("secret" in character, false);
  }
});

test("StoryMemory is immutable and supports full JSON round-trip", () => {
  assert.equal(s0.turn, 0);
  assert.equal(res1.state.turn, 1);
  const parsed = JSON.parse(JSON.stringify(res3.state));
  assert.deepEqual(parsed, res3.state);
});

console.log(`\n============================================`);
console.log(`WEFT STORY ENGINE: ${passed} TESTS PASSED`);
console.log(`============================================`);
