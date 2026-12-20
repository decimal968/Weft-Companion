import assert from "node:assert/strict";

import {
  bracketBlocks,
  bracketField,
  parseNumberedReplies,
  parseLore,
  combineLore,
  parseDocuments,
  parseArtifacts,
  parsePhone,
  parseDiscord,
  parseTwitter,
  parseCommunications,
  parseWeftTurn,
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

const phoneFixture = `
<!-- PHONE_MESSAGES_START -->

[phone]
[contact]Raju_Relay[/contact]
[subtitle]online[/subtitle]
[device_time]19:08[/device_time]
[battery]64%[/battery]
[/phone]

[imsg]
[contact]Raju_Relay[/contact]
[side]in[/side]
[time]19:07[/time]
[text]kulkarni pulled the dadar north barricade 10 mins ago. skip the main ramp[/text]
[status]READ[/status]
[/imsg]

[imsg]
[contact]Raju_Relay[/contact]
[side]in[/side]
[time]19:08[/time]
[text]pulled the old night-desk log before they wiped it. check locker 17 tag[/text]
[status]READ[/status]
[/imsg]

[ityping]
[contact]Raju_Relay[/contact]
[/ityping]

[imreplies]
1 | on the stairs now, who tipped kulkarni?
2 | send the full locker log
3 | going dark till cst
[/imreplies]

<!-- PHONE_MESSAGES_END -->
`;

const discordFixture = `
<!-- DC_START -->

[dcchannel]
[server]Bambai Night-Desk[/server]
[name]dadar-south-line[/name]
[topic]live checkpoints & locker flags[/topic]
[status]5 online[/status]
[/dcchannel]

[dcmembers]
Raju_Relay — online · watching CST feed
Vicky_V — online · Parel footbridge
Tariq_M — idle · Byculla stall
Meera_S — offline
[/dcmembers]

[dcmsg]
[author]Vicky_V[/author]
[color]#E07A5F[/color]
[time]Today at 19:13[/time]
[text]two constables near dadar ticket window, one checking maroon shawls. anyone got eyes on south ramp?[/text]
[/dcmsg]

[dcmsg]
[author]Raju_Relay[/author]
[color]#6BA3BE[/color]
[time]Today at 19:14[/time]
[reply_to]two constables near dadar ticket window[/reply_to]
[text]runner cleared slow local. keep comms off till masjid[/text]
[reaction]👀 2[/reaction]
[/dcmsg]

[dcmsg]
[author]Tariq_M[/author]
[color]#9B8F78[/color]
[time]Today at 19:15[/time]
[text]rpf changed shift early at cst platform 4. tell whoever holds brass to use the parcel exit[/text]
[/dcmsg]

[dcreplies]
1 | boarded 19:08 slow, parcel exit noted
2 | who saw the maroon shawl?
3 | confirm 17-B clerk badge status
[/dcreplies]

<!-- DC_END -->
`;

const twitterFixture = `
<!-- TW_START -->

[twpost]
[author]MumbaiRailWatch[/author]
[handle]@MumRailWatch[/handle]
[time]7:12 PM · 19 Dec[/time]
[text]Unscheduled police barricade briefly slowed scooter traffic outside Dadar East tea lane. Footbridge crowd moving normally now. #MumbaiLocal #Dadar[/text]
[metrics]18.4K Views[/metrics]
[reply_count]14[/reply_count]
[retweet_count]9[/retweet_count]
[like_count]63[/like_count]

[replies]

[twreply]
[author]Prashant[/author]
[handle]@prash_dadar[/handle]
[time]3m[/time]
[text]nah that jeep is still parked near the newsstand, just saw it leaving for station road[/text]
[/twreply]

[twreply]
[author]Sonia K[/author]
[handle]@soniak_commute[/handle]
[time]1m[/time]
[text]every friday night same drama while the 7:08 slow runs late[/text]
[/twreply]

[/replies]
[/twpost]

[twactions]
1 | Bookmark the traffic thread for station-side updates
2 | Check @prash_dadar's recent replies for jeep sightings
3 | Close the app and dim the screen brightness
[/twactions]

<!-- TW_END -->
`;

const recordFixture = `
[RECORD: Transit Locker Manifest Fragment]
Station: Chhatrapati Shivaji Terminus (Platform 4)
Locker ID: 17-B | Key Type: Brass Token (unnumbered)
Last Access: 18 Dec, 22:14 — Clerk badge not logged
Note: Envelope held for Courier Night Runner.
[/RECORD]
`;

const loreFixture = `
<lore term="Hawala-line">An informal night courier network operating out of south and central Mumbai rail junctions.</lore>

<lore term="Night-Desk">informal courier Discord relay used to dodge precinct sweeps</lore>

<lore term="Ladies' Divider">yellow-painted partition marking the adjacent coach on Mumbai suburban trains</lore>
`;

const storyFixture = `
<bub bs="card" th="crimson">

<scene cine th="crimson">CST Slow Local, Carriage 4 | Saturday, 19 Dec, 19:16 | Rattling steel and wet fluorescent hum</scene>

<Status open th="crimson">
<nm>Arjun</nm>
<hp>58/58</hp>
<sp>23/26</sp>
<xp>10/100</xp>
<pts>0</pts>
</Status>

<World_State open>
<clock>Saturday, 19 Dec, 19:16</clock>
<place>CST Slow Local, Carriage 4 | Approaching Parel</place>
<pc>
name: Arjun
</pc>

<npc>
name: Ticket Checker
mood: brisk, routine
bond: 0 | Stranger
spark: 0 | None
</npc>

<arc>Escalation</arc>
<phase>Building</phase>
</World_State>

<choices open>
<c k="careful">*Pocket the phone* || clears ticket check</c>
<c k="investigate">*Open Instagram* || tests remaining cards</c>
<c k="action">*Step off onto Parel platform* || delays arrival</c>
<c k="wild">*Offer the checker 100 rupees* || risky bribe</c>
</choices>
`;

const phone = parsePhone(phoneFixture);
const discord = parseDiscord(discordFixture);
const twitter = parseTwitter(twitterFixture);

const combined = parseWeftTurn(
  storyFixture +
  discordFixture +
  twitterFixture +
  loreFixture,
);

check("Bracket fields support mixed case", () => {
  assert.equal(
    bracketField("[TEXT]Hello[/TEXT]", "text"),
    "Hello",
  );
});

check("Repeated bracket siblings remain separate", () => {
  assert.equal(
    bracketBlocks(
      "[imsg]A[/imsg][imsg]B[/imsg]",
      "imsg",
    ).length,
    2,
  );
});

check("Numbered replies retain original order", () => {
  const result = parseNumberedReplies(
    "1 | First\n2 | Second\n3 | Third",
  );

  assert.equal(result.length, 3);
  assert.equal(result[1].text, "Second");
});

check("Pipes inside a reply are preserved", () => {
  const result = parseNumberedReplies(
    "1 | Take the train | avoid the bridge",
  );

  assert.equal(
    result[0].text,
    "Take the train | avoid the bridge",
  );
});

check("Malformed reply entries are ignored", () => {
  const result = parseNumberedReplies(
    "0 | Invalid\nhello\n2 | Valid",
  );

  assert.equal(result.length, 1);
});

check("Duplicate reply indices are not duplicated", () => {
  const result = parseNumberedReplies(
    "1 | Original\n1 | Duplicate",
  );

  assert.equal(result.length, 1);
});

check("Lore terms extracted", () => {
  assert.equal(parseLore(loreFixture).length, 3);
});

check("Lore supports apostrophes", () => {
  const lore = parseLore(loreFixture);

  assert.equal(lore[2].term, "Ladies' Divider");
});

check("Repeated lore term is classified as mention", () => {
  const mention = parseLore(
    '<lore term="Hawala-line">Hawala-line</lore>',
  )[0];

  assert.equal(mention.mentionOnly, true);
  assert.equal(mention.definition, null);
});

check("Later repetition does not destroy useful lore", () => {
  const original = parseLore(loreFixture)[0];

  const repeated = parseLore(
    '<lore term="Hawala-line">Hawala-line</lore>',
  )[0];

  const first = combineLore(null, original);

  const updated = combineLore(first, repeated);

  assert.equal(updated.definition, original.definition);
  assert.equal(updated.mentions, 2);
});

check("Alternative lore definition retained", () => {
  const first = combineLore(
    null,
    parseLore(loreFixture)[0],
  );

  const updated = combineLore(
    first,
    parseLore(
      '<lore term="Hawala-line">A second description.</lore>',
    )[0],
  );

  assert.equal(updated.alternatives.length, 1);
  assert.equal(updated.definition, first.definition);
});

check("Titled record extracted", () => {
  const record = parseDocuments(recordFixture)[0];

  assert.equal(record.kind, "RECORD");

  assert.equal(
    record.title,
    "Transit Locker Manifest Fragment",
  );
});

check("Document line breaks preserved", () => {
  const record = parseDocuments(recordFixture)[0];

  assert.ok(record.content.includes("\n"));

  assert.ok(record.content.includes("17-B"));
});

check("Every supported document kind parses", () => {
  for (const tag of [
    "DOCUMENT",
    "LETTER",
    "RECORD",
    "TRANSCRIPT",
    "LOG",
    "ARCHIVE",
    "CLIPPING",
    "ANNOTATION",
  ]) {
    const documents = parseDocuments(
      `[${tag}: Example]Text[/${tag}]`,
    );

    assert.equal(documents.length, 1);
    assert.equal(documents[0].title, "Example");
  }
});

check("Untitled document supported", () => {
  const record = parseDocuments(
    "[LETTER]Dear Arjun[/LETTER]",
  )[0];

  assert.equal(record.title, null);
  assert.equal(record.content, "Dear Arjun");
});

check("Documents retain source order", () => {
  const documents = parseDocuments(
    "[RECORD]First[/RECORD]" +
    "[LETTER]Second[/LETTER]",
  );

  assert.equal(documents[0].kind, "RECORD");
  assert.equal(documents[1].kind, "LETTER");
});

check("Note sender extracted", () => {
  const note = parseArtifacts(
    '<note th="crimson" from="Meera">' +
    "Platform 4 locker 17." +
    "</note>",
  )[0];

  assert.equal(note.sender, "Meera");
  assert.equal(note.theme, "crimson");
});

check("Environmental sign extracted", () => {
  const sign = parseArtifacts(
    "<sign>PLATFORM 3 & 4 — CST SLOW</sign>",
  )[0];

  assert.equal(sign.kind, "sign");

  assert.ok(sign.content.includes("CST SLOW"));
});

check("Screen title extracted", () => {
  const screen = parseArtifacts(
    '<screen th="crimson" title="COACH DISPLAY">' +
    "NEXT: PAREL — MIND THE GAP" +
    "</screen>",
  )[0];

  assert.equal(screen.title, "COACH DISPLAY");
});

check("Custom prop stored as markup data", () => {
  const prop = parseArtifacts(
    "<prop><div>Ticket</div></prop>",
  )[0];

  assert.equal(prop.containsMarkup, true);

  assert.equal(prop.content, "<div>Ticket</div>");
});

check("Phone header is independent of sibling messages", () => {
  assert.equal(phone.headers.length, 1);
  assert.equal(phone.messages.length, 2);
});

check("Phone contact extracted", () => {
  assert.equal(
    phone.headers[0].contact,
    "Raju_Relay",
  );
});

check("Phone subtitle and device time extracted", () => {
  assert.equal(phone.headers[0].subtitle, "online");
  assert.equal(phone.headers[0].deviceTime, "19:08");
});

check("Battery percentage extracted", () => {
  assert.equal(phone.headers[0].battery, 64);
});

check("Invalid battery is not accepted", () => {
  const result = parsePhone(
    "[phone][battery]140%[/battery][/phone]",
  );

  assert.equal(result.headers[0].battery, null);
});

check("Phone message direction extracted", () => {
  assert.equal(phone.messages[0].direction, "in");
});

check("Phone read receipts extracted", () => {
  assert.equal(phone.messages[0].status, "READ");
  assert.equal(phone.messages[1].time, "19:08");
});

check("Typing indicator extracted", () => {
  assert.deepEqual(phone.typing, ["Raju_Relay"]);
});

check("Three phone replies extracted", () => {
  assert.equal(phone.suggestedReplies.length, 3);

  assert.equal(
    phone.suggestedReplies[1].text,
    "send the full locker log",
  );
});

check("Outgoing phone messages supported", () => {
  const result = parsePhone(
    "[imsg][side]out[/side][text]Hello[/text][/imsg]",
  );

  assert.equal(
    result.messages[0].direction,
    "out",
  );
});

check("Discord server name extracted", () => {
  assert.equal(
    discord.channels[0].server,
    "Bambai Night-Desk",
  );
});

check("Discord channel extracted", () => {
  assert.equal(
    discord.channels[0].name,
    "dadar-south-line",
  );
});

check("Discord online count preserved", () => {
  assert.equal(discord.channels[0].onlineCount, 5);
});

check("Listed members independent of online count", () => {
  assert.equal(discord.members.length, 4);
});

check("Discord member activity parsed", () => {
  assert.equal(discord.members[0].name, "Raju_Relay");

  assert.equal(
    discord.members[0].activity,
    "watching CST feed",
  );
});

check("Offline member has no invented activity", () => {
  assert.equal(discord.members[3].status, "offline");
  assert.equal(discord.members[3].activity, null);
});

check("Discord messages extracted", () => {
  assert.equal(discord.messages.length, 3);
});

check("Discord author color extracted", () => {
  assert.equal(
    discord.messages[1].color,
    "#6BA3BE",
  );
});

check("Invalid Discord color is discarded", () => {
  const sample = parseDiscord(
    "[dcmsg]" +
    "[color]not-a-color[/color]" +
    "[text]Example[/text]" +
    "[/dcmsg]",
  );

  assert.equal(sample.messages[0].color, null);
});

check("Discord quote extracted separately", () => {
  assert.equal(
    discord.messages[1].replyTo,
    "two constables near dadar ticket window",
  );
});

check("Discord reaction preserved", () => {
  assert.deepEqual(
    discord.messages[1].reactions,
    ["👀 2"],
  );
});

check("Discord suggested replies extracted", () => {
  assert.equal(discord.suggestedReplies.length, 3);
});

check("Twitter parent author extracted", () => {
  assert.equal(
    twitter.posts[0].author,
    "MumbaiRailWatch",
  );
});

check("Twitter parent handle extracted", () => {
  assert.equal(
    twitter.posts[0].handle,
    "@MumRailWatch",
  );
});

check("Twitter metrics preserved", () => {
  const post = twitter.posts[0];

  assert.equal(post.metrics, "18.4K Views");

  assert.equal(post.replyCount, 14);
  assert.equal(post.repostCount, 9);
  assert.equal(post.likeCount, 63);
});

check("Twitter nested replies extracted", () => {
  const post = twitter.posts[0];

  assert.equal(post.replies.length, 2);

  assert.equal(post.replies[0].author, "Prashant");
  assert.equal(post.replies[1].author, "Sonia K");
});

check("Twitter visible replies differ from total replies", () => {
  const post = twitter.posts[0];

  assert.equal(post.replyCount, 14);
  assert.equal(post.replies.length, 2);
});

check("Twitter reply does not become parent author", () => {
  const sample = parseTwitter(
    "[twpost]" +
    "[text]Original post[/text]" +
    "[replies][twreply]" +
    "[author]Nested author[/author]" +
    "[text]Reply[/text]" +
    "[/twreply][/replies][/twpost]",
  );

  assert.equal(sample.posts[0].author, null);
});

check("Three Twitter actions extracted", () => {
  assert.equal(twitter.suggestedActions.length, 3);
});

check("Combined turn identifies player", () => {
  assert.equal(combined.playerName, "Arjun");

  assert.equal(combined.rpg.status.sp.current, 23);
});

check("Combined turn retains current location", () => {
  assert.ok(combined.location.includes("Parel"));
});

check("Unified Action Center has ten actions", () => {
  assert.equal(combined.actions.length, 10);
});

check("Story actions remain separate", () => {
  assert.equal(
    combined.actions.filter(
      action => action.source === "story",
    ).length,
    4,
  );
});

check("Social actions never enable story-choice dice", () => {
  const social = combined.actions.filter(
    action => action.source !== "story",
  );

  assert.equal(social.length, 6);

  assert.ok(
    social.every(
      action =>
        !action.supportsChoiceDice &&
        action.modifier === null,
    ),
  );
});

check("Action IDs are unique within the response", () => {
  assert.equal(
    new Set(
      combined.actions.map(action => action.id),
    ).size,
    combined.actions.length,
  );
});

check("Social participants do not become present NPCs", () => {
  assert.equal(combined.story.world.present.length, 1);

  assert.equal(
    combined.story.world.present[0].name,
    "Ticket Checker",
  );
});

check("Phone replies retain contact context", () => {
  const phoneTurn = parseWeftTurn(phoneFixture);

  assert.equal(phoneTurn.actions.length, 3);

  assert.equal(
    phoneTurn.actions[0].context,
    "Raju_Relay",
  );
});

check("Ambiguous phone contacts require review", () => {
  const turn = parseWeftTurn(
    "[phone][contact]One[/contact][/phone]" +
    "[phone][contact]Two[/contact][/phone]" +
    "[imreplies]1 | Hello[/imreplies]",
  );

  assert.equal(
    turn.actions[0].needsContextReview,
    true,
  );
});

check("Document text cannot supply fake player status", () => {
  const sample = parseWeftTurn(
    "[RECORD: Example]" +
    "<Status><nm>Fake</nm></Status>" +
    "[/RECORD]",
  );

  assert.equal(sample.rpg.status, null);
  assert.equal(sample.codex.documents.length, 1);
});

check("Phone text cannot supply a fake World State", () => {
  const sample = parseWeftTurn(
    "[imsg][text]" +
    "<World_State><place>Fake</place></World_State>" +
    "[/text][/imsg]",
  );

  assert.equal(sample.story.world, null);
});

check("Player identity conflicts are reported", () => {
  const sample = parseWeftTurn(
    "<Status><nm>One</nm></Status>" +
    "<World_State><pc>name: Two</pc></World_State>",
  );

  assert.ok(
    sample.warnings.includes("PLAYER_IDENTITY_CONFLICT"),
  );
});

check("Malformed Discord markup produces a warning", () => {
  const sample = parseCommunications(
    "[dcmsg][text]Incomplete[/text]",
  );

  assert.ok(
    sample.warnings.includes("INCOMPLETE_DCMSG_BLOCK"),
  );
});

check("Plain OOC input has no false tracked structure", () => {
  const sample = parseWeftTurn(
    "OOC: Yes, everything is working.",
  );

  assert.equal(sample.hasStructure, false);
  assert.equal(sample.actions.length, 0);
});

check("Current response does not inherit old actions", () => {
  const first = parseWeftTurn(phoneFixture);
  const second = parseWeftTurn(storyFixture);

  assert.equal(first.actions.length, 3);

  assert.equal(
    second.actions.some(
      action => action.source === "phone",
    ),
    false,
  );
});

check("Combined parsing is repeatable", () => {
  const raw =
    storyFixture +
    phoneFixture +
    discordFixture +
    twitterFixture +
    loreFixture +
    recordFixture;

  assert.deepEqual(
    parseWeftTurn(raw),
    parseWeftTurn(raw),
  );
});

console.log("");
console.log("============================================");
console.log(`WEFT CODEX ENGINE: ${passed} TESTS PASSED`);
console.log("============================================");
