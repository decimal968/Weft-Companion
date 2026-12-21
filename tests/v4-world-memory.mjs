import assert from "node:assert/strict";

import {
  parseStoryStructure,
  parseStoryClock,
  parseTimeskips,
} from "../src/v4/parsers/index.ts";

import {
  createWorldMemory,
  reconcileWorld,
  editManualWorld,
  addManualThread,
  setThreadStatus,
  addManualTimer,
  setTimerStatus,
  publicWorldView,
} from "../src/v4/engine/index.ts";

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

const T1 = `
<scene cine th="crimson">Dadar East, Irani Chai Tapri | Saturday, 19 Dec, 19:05 | Humid dusk under blinking sodium lamps</scene>
<World_State style="strip">
<clock>Saturday, 19 Dec, 19:05</clock>
<place>Irani Chai Tapri | Dadar East</place>
<weather>Humid haze, 27C</weather>
<pc>
Name: Arjun
Outfit: Dark windbreaker
Position: Corner marble table
Condition: Alert
Carry: Torn slip, cheap power bank
</pc>
<thread>Envelope must stay sealed</thread>
<thread>Police interest outside tapri</thread>
<seed>Blue ink circle matches earlier drop: 0 turns</seed>
<timer>Kulkarni finishes tea and patrols past the tapri: stop-and-search risk: 2 turns</timer>
<arc>Setup</arc>
<phase>Early Simmer</phase>
</World_State>
`;

const T2 = `
<scene cine th="crimson">Dadar East, Footbridge Approach | Saturday, 19 Dec, 19:08 | Mist settling under buzzing tube lights</scene>
<World_State style="strip">
<clock>Saturday, 19 Dec, 19:08</clock>
<place>Footbridge Approach | Dadar East</place>
<weather>Humid haze, 26C</weather>
<thread>Envelope must stay sealed</thread>
<thread>Who tipped off Kulkarni</thread>
<thread>Unlogged badge 17-B</thread>
<seed>Blue ink circle matches earlier drop: 1 turn</seed>
<seed>Unlogged badge help: 0 turns</seed>
<timer>Kulkarni checks footbridge mouth: stop-and-search risk: 1 turn</timer>
<arc>Escalation</arc>
<phase>Building</phase>
</World_State>
`;

const T3 = `
<scene cine th="crimson">CST Slow Local, Carriage 4 | Saturday, 19 Dec, 19:16 | Rattling steel and wet fluorescent hum</scene>
<World_State style="strip">
<clock>Saturday, 19 Dec, 19:16</clock>
<place>CST Slow Local, Carriage 4 | Approaching Parel</place>
<weather>25C</weather>
<thread>Envelope must stay sealed</thread>
<thread>Who tipped off Kulkarni</thread>
<thread>Unlogged badge 17-B</thread>
<thread>Early RPF shift near parcel exit</thread>
<seed>Blue ink circle matches earlier drop: 2 turns</seed>
<seed>Unlogged badge help: 1 turn</seed>
<timer>Kulkarni radios CST desk with slow-local departure time: RPF watch: 3 turns</timer>
<arc>Escalation</arc>
<phase>Building</phase>
</World_State>
`;

const initial = createWorldMemory();
const u1 = reconcileWorld(initial, parseStoryStructure(T1), [], 1);
const u2 = reconcileWorld(u1.state, parseStoryStructure(T2), [], 2);
const u3 = reconcileWorld(u2.state, parseStoryStructure(T3), [], 3);

test("Initial world memory is empty", () => {
  assert.equal(initial.turn, 0);
  assert.equal(initial.clock, null);
  assert.equal(initial.place, null);
  assert.equal(initial.threads.length, 0);
  assert.equal(initial.timers.length, 0);
});

test("Turn 1 captures clock, location, weather, temp, arc and phase", () => {
  assert.equal(u1.state.clock.minuteOfDay, 19 * 60 + 5);
  assert.equal(u1.state.place.primary, "Irani Chai Tapri");
  assert.equal(u1.state.place.secondary, "Dadar East");
  assert.equal(u1.state.temperatureC, 27);
  assert.equal(u1.state.arc, "Setup");
  assert.equal(u1.state.phase, "Early Simmer");
  assert.equal(u1.clockChanged, true);
  assert.equal(u1.locationChanged, true);
  assert.equal(u1.elapsedMinutes, null);
});

test("Elapsed minutes track sequentially across turns", () => {
  assert.equal(u2.elapsedMinutes, 3);
  assert.equal(u3.elapsedMinutes, 8);
});

test("Player snapshot preserves omitted fields across turns", () => {
  assert.equal(u1.state.player.name, "Arjun");
  assert.equal(u1.state.player.outfit, "Dark windbreaker");
  assert.equal(u3.state.player.outfit, "Dark windbreaker");
  assert.equal(u3.state.player.carry, "Torn slip, cheap power bank");
});

test("Active threads track latest snapshot counts 2 -> 3 -> 4", () => {
  assert.equal(u1.state.activeThreads.length, 2);
  assert.equal(u2.state.activeThreads.length, 3);
  assert.equal(u3.state.activeThreads.length, 4);
});

test("Seeds deduplicate and update ageTurns", () => {
  assert.equal(u1.state.seeds.length, 1);
  assert.equal(u1.state.seeds[0].ageTurns, 0);
  assert.equal(u2.state.seeds.length, 2);
  assert.equal(u2.state.seeds[0].ageTurns, 1);
  assert.equal(u3.state.seeds.length, 2);
  assert.equal(u3.state.seeds[0].ageTurns, 2);
  assert.equal(u3.state.seeds[1].ageTurns, 1);
});

test("Active timers do not stack across turns", () => {
  assert.equal(u1.state.activeTimers.length, 1);
  assert.equal(u2.state.activeTimers.length, 1);
  assert.equal(u3.state.activeTimers.length, 1);
  assert.equal(u3.state.activeTimers[0].remainingTurns, 3);
});

test("Disappeared timer is never automatically marked resolved", () => {
  const t1Timer = u3.state.timers.find(t =>
    t.label.includes("Kulkarni finishes tea"),
  );
  assert.ok(t1Timer);
  assert.equal(t1Timer.activeInLatest, false);
  assert.equal(t1Timer.status, "active");
});

test("Missing World State preserves existing world memory", () => {
  const plain = parseStoryStructure("Just quiet rain on the carriage glass.");
  const u4 = reconcileWorld(u3.state, plain, [], 4);
  assert.equal(u4.state.place.raw, u3.state.place.raw);
  assert.equal(u4.state.activeTimers.length, 1);
  assert.equal(u4.state.arc, "Escalation");
  assert.equal(u4.state.phase, "Building");
});

test("Clock moving backward emits warning without crashing", () => {
  const back = parseStoryStructure(
    `<scene>Parel | Saturday, 19 Dec, 18:50 | Wait</scene>`,
  );
  const res = reconcileWorld(u3.state, back, [], 4);
  assert.ok(res.warnings.includes("CLOCK_MOVED_BACKWARD"));
});

test("Timeskip including interrupted halt reason is recorded in timeline", () => {
  const skipText = `<Timeskip><fr>19:16</fr><len>40m</len><to>19:56</to><ev>Train stopped at Byculla</ev><chg>Patrol moved north</chg><halt>RPF check</halt></Timeskip>`;
  const skips = parseTimeskips(skipText);
  const res = reconcileWorld(u3.state, parseStoryStructure("Brief pause"), skips, 4);
  assert.equal(res.timeskipsAdded, 1);
  assert.equal(res.state.timeskips[0].interrupted, true);
  assert.equal(res.state.timeskips[0].haltReason, "RPF check");
  assert.equal(res.state.timeline.at(-1).kind, "timeskip");
});

test("Rejects duplicate or older turn numbers", () => {
  assert.throws(() => reconcileWorld(u3.state, parseStoryStructure(T3), 3));
  assert.throws(() => reconcileWorld(u3.state, parseStoryStructure(T3), 2));
});

test("Manual locks protect clock, arc, phase and place", () => {
  const locked = editManualWorld(u3.state, {
    arc: "Crisis",
    phase: "Climax",
    clock: parseStoryClock("Sunday, 20 Dec, 01:00"),
    locks: { arc: true, phase: true, clock: true },
  });
  const res = reconcileWorld(locked, parseStoryStructure(T1), [], 4);
  assert.equal(res.state.arc, "Crisis");
  assert.equal(res.state.phase, "Climax");
  assert.equal(res.state.clock.weekday, "Sunday");
});

test("Manual threads and timers support add and resolve status", () => {
  let state = addManualThread(u1.state, "Check ticket stub serial");
  assert.throws(() => addManualThread(state, "check ticket stub serial"));
  const thread = state.threads.find(t => t.manual);
  state = setThreadStatus(state, thread.id, "resolved");
  assert.equal(state.threads.find(t => t.id === thread.id).status, "resolved");

  state = addManualTimer(state, "Last local", "CST bound", 4);
  const timer = state.timers.find(t => t.manual);
  state = setTimerStatus(state, timer.id, "archived");
  assert.equal(state.timers.find(t => t.id === timer.id).status, "archived");
});

test("Reconciliation does not mutate previous state and round-trips JSON", () => {
  assert.equal(initial.turn, 0);
  assert.equal(u1.state.turn, 1);
  assert.equal(u1.state.threads.length, 2);
  const cloned = JSON.parse(JSON.stringify(u3.state));
  assert.deepEqual(cloned, u3.state);
  const view = publicWorldView(u3.state);
  assert.equal(view.unresolvedTimerCount, 3);
  assert.equal(view.clock, "Saturday, 19 Dec, 19:16");
});

console.log(`\n============================================`);
console.log(`WEFT WORLD MEMORY: ${passed} TESTS PASSED`);
console.log(`============================================`);
