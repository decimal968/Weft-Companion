<scene cine th="crimson">Sassoon Dock Alley | Friday, 14 Nov, 00:15 | tense, slick concrete</scene>

<Dice k="observe">Observe Check | 1d20 [16] = 16 | Strong Success</Dice>

The drizzle eases into a salt mist. Under the sodium lamp, you spot a fresh chalk mark beside the warehouse shutter—the same shorthand used in the <lore term="Night Register">Night Register</lore>.

<sign title="Berth 9 Gate Notice">AUTHORIZED PORT PERSONNEL ONLY — NIGHT CLEARANCE AFTER 23:00 REQUIRES SEALED CHIT</sign>

<!-- DC_START -->
[dcchannel]#dock-watch[/dcchannel]
[dcmembers]meera_r, kilo9, arjun_v[/dcmembers]
[dcmsg]kilo9|Van #3 cleared south gate 4 mins ago.|00:11[/dcmsg]
[dcmsg]meera_r|Copy. Staying off main road.|00:13[/dcmsg]
[dcreplies]Confirm plate|Hold south gate[/dcreplies]
<!-- DC_END -->

<World_State>
<npc name="Meera">
location: Sassoon Dock Alley
mood: focused
bond: 44
spark: 28
heat: 14
thinking: He caught the chalk mark before I could point it out.
want: Slip inside Berth 9 without tripping the gate log.
</npc>
<off>Inspector Deshmukh: Leaving Gateway precinct toward Colaba | bond 12 | spark 0</off>
<thread>Berth 9 undeclared shipment</thread>
<seed>Meera Trust (2/5)</seed>
<timer>Patrol Sweep: 2 turns</timer>
<arc>Mumbai Night Register</arc>
<phase>Infiltration</phase>
</World_State>

<choices>
<c k="subtle">*Signal Meera toward the side drainage grate* "Give me thirty seconds on the lock." || Quiet entry</c>
<c k="social">*Walk up to the gate sentry with the manifest* "Delivery verification for K.D." || High risk bluff</c>
</choices>
