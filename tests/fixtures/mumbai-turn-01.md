<scene cine th="crimson">Colaba Pier Tea Stall | Friday, 14 Nov, 23:40 | humid, watchful</scene>

Rain needles the corrugated awning while the harbor fog swallows the ferry buoys. You keep one thumb hooked in your jacket pocket as Meera slides a damp folder across the laminated table. The <lore term="Night Register">An off-books harbor ledger tracking undeclared cargo clearances after 23:00.</lore> is stamped in faded violet ink.

<item th="crimson" k="clue">Harbor Manifest #44 | Torn carbon copy from Berth 9 | Signed with initials K.D.</item>
<Notice k="item">Added Harbor Manifest #44 to your investigation clues.</Notice>

<note th="crimson" from="Meera">Don't trust the dockmaster's clerk. Meet at Sassoon Dock before 01:00 if the patrol clears.</note>

<!-- PHONE_MESSAGES_START -->
[phone]Meera Rao | Signal[/phone]
[imsg:Meera]Two patrol jeeps just turned past Regal Circle.|23:38[/imsg]
[imsg:Meera]Keep your hood up.|23:39[/imsg]
[imreplies]On my way|Hold position|Switch channels[/imreplies]
<!-- PHONE_MESSAGES_END -->

<Status>
<nm>Arjun</nm>
<lv>3</lv>
<hp>84/100</hp>
<mp>20/20</mp>
<sp>65/80</sp>
<xp>320/500</xp>
<str>11</str>
<dex>14</dex>
<int>15</int>
<wis>13</wis>
<pts>2</pts>
<cash>₹4,200</cash>
<wpn><it>Folding Utility Knife</it></wpn>
<bag><itm>Burner Phone</itm><itm>Harbor Manifest #44</itm></bag>
<fx>Rain-Soaked (2 turns)</fx>
<quests>
<quest>
<qt>Trace the Night Register</qt>
<ob x="1">Obtain Manifest #44 from Meera</ob>
<ob x="0">Verify initials K.D. at Sassoon Dock</ob>
<rw>Dockside access + 150 XP</rw>
<pn>Harbor patrol alert</pn>
</quest>
</quests>
</Status>

<Relations>
<rp n="Arjun">
<rr>Meera | Informant | Cautious trust</rr>
<rr>K.D. | Unknown Broker | Suspicious</rr>
<ra>Quietly observant | Owes Meera a favor</ra>
</rp>
<rp n="Meera">
<rr>Arjun | Ally | Testing his nerve</rr>
<ra>Sharp under pressure | Hiding a second ledger</ra>
</rp>
</Relations>

<World_State>
<pc>
name: Arjun
location: Colaba Pier Tea Stall
appearance: Dark wet windbreaker, calm posture
</pc>
<npc name="Meera">
location: Colaba Pier Tea Stall
mood: guarded
bond: 38
spark: 22
heat: 10
thinking: He hasn't flinched once since the sirens passed.
want: Get Arjun to Sassoon Dock before the berth shift changes.
secret: She photographed two extra pages she hasn't shown him yet.
</npc>
<off>Inspector Deshmukh: Reviewing berth CCTV near Gateway | bond 12 | spark 0</off>
<thread>Berth 9 undeclared shipment</thread>
<seed>Meera Trust (1/5)</seed>
<timer>Patrol Sweep: 3 turns</timer>
<arc>Mumbai Night Register</arc>
<phase>Investigation</phase>
</World_State>

<NPC_Inner_Chatter>
Meera: If he asks about page three, I'll know he read the watermark.
</NPC_Inner_Chatter>

<choices>
<c k="bold">*Tap the initials K.D. on the manifest* "You're holding back a page, Meera." || Tests her honesty || Observe</c>
<c k="subtle">*Fold the manifest into your inner pocket* "Let's walk toward Sassoon Dock before the jeeps loop back." || Preserves rapport</c>
</choices>
