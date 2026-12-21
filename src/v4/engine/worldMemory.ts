/**
 * Weft Companion v4
 * Persistent-ready world, clock, timeline, thread, seed and timer memory.
 *
 * All updates are pure.
 * No host APIs, storage writes or Decision calls.
 */

import {
  formatStoryClock,
  sameDayElapsedMinutes,
  type ParsedClock,
} from "../parsers/scene";

import type {
  ParsedStoryStructure,
} from "../parsers/story";

import type {
  NarrativeSeed,
  NarrativeTimer,
  ParsedLocation,
  ScenePhase,
  StoryArc,
} from "../parsers/world";

import type {
  ParsedTimeskip,
} from "../parsers/events";

import {
  characterKey,
} from "./identity";

export const WORLD_LOCKS = [
  "clock",
  "place",
  "weather",
  "temperature",
  "arc",
  "phase",
  "player",
] as const;

export type WorldLock = typeof WORLD_LOCKS[number];

export type WorldLockMap = Partial<Record<WorldLock, boolean>>;

export type TrackedItemStatus =
  | "active"
  | "resolved"
  | "archived";

export interface PlayerMemory {
  name: string | null;
  outfit: string | null;
  position: string | null;
  condition: string | null;
  carry: string | null;
}

export interface TimelineEntry {
  turn: number;
  kind: "scene" | "timeskip";
  clock: ParsedClock | null;
  clockText: string | null;
  place: string | null;
  weather: string | null;
  temperatureC: number | null;
  elapsedMinutes: number | null;
  summary: string | null;
}

export interface TimeskipRecord {
  turn: number;
  from: string | null;
  length: string | null;
  to: string | null;
  events: string[];
  changes: string[];
  interrupted: boolean;
  haltReason: string | null;
}

export interface TrackedThread {
  id: string;
  key: string;
  text: string;
  status: TrackedItemStatus;
  activeInLatest: boolean;
  manual: boolean;
  locked: boolean;
  firstSeenTurn: number;
  lastSeenTurn: number;
}

export interface TrackedSeed {
  id: string;
  key: string;
  label: string;
  detail: string | null;
  raw: string;
  ageTurns: number | null;
  status: TrackedItemStatus;
  activeInLatest: boolean;
  manual: boolean;
  locked: boolean;
  firstSeenTurn: number;
  lastSeenTurn: number;
}

export interface TrackedTimer {
  id: string;
  key: string;
  label: string;
  detail: string | null;
  raw: string;
  remainingTurns: number | null;
  status: TrackedItemStatus;
  activeInLatest: boolean;
  manual: boolean;
  locked: boolean;
  firstSeenTurn: number;
  lastSeenTurn: number;
  lastReportedTurn: number | null;
}

export interface WorldMemory {
  turn: number;

  clock: ParsedClock | null;
  place: ParsedLocation | null;
  weather: string | null;
  temperatureC: number | null;

  arc: StoryArc | null;
  phase: ScenePhase | null;
  rawArc: string | null;
  rawPhase: string | null;

  player: PlayerMemory;

  /**
   * Latest reported snapshot entries only (never stacked across turns).
   */
  activeThreads: string[];
  activeSeeds: NarrativeSeed[];
  activeTimers: NarrativeTimer[];

  /**
   * Persistent deduplicated memory across turns.
   * Disappearing from a later snapshot sets activeInLatest = false
   * and NEVER automatically marks an item resolved.
   */
  threads: TrackedThread[];
  seeds: TrackedSeed[];
  timers: TrackedTimer[];

  timeline: TimelineEntry[];
  timeskips: TimeskipRecord[];

  locks: WorldLockMap;
}

export interface WorldUpdate {
  state: WorldMemory;
  clockChanged: boolean;
  locationChanged: boolean;
  elapsedMinutes: number | null;
  threadsAdded: string[];
  seedsAdded: string[];
  timersAdded: string[];
  timeskipsAdded: number;
  warnings: string[];
}

export interface WorldReconciliationOptions {
  playerName?: string | null;
  maxTimelineEntries?: number;
  maxTimeskips?: number;
  maxThreads?: number;
  maxSeeds?: number;
  maxTimers?: number;
}

export interface ManualWorldPatch {
  clock?: ParsedClock | null;
  place?: ParsedLocation | null;
  weather?: string | null;
  temperatureC?: number | null;
  arc?: StoryArc | null;
  phase?: ScenePhase | null;
  player?: Partial<PlayerMemory>;
  locks?: WorldLockMap;
}

const DEFAULT_MAX_TIMELINE = 120;
const DEFAULT_MAX_TIMESKIPS = 40;
const DEFAULT_MAX_THREADS = 80;
const DEFAULT_MAX_SEEDS = 80;
const DEFAULT_MAX_TIMERS = 60;

function cloneClock(clock: ParsedClock | null): ParsedClock | null {
  return clock ? { ...clock } : null;
}

function cloneLocation(place: ParsedLocation | null): ParsedLocation | null {
  return place ? { ...place } : null;
}

function cloneWorld(state: WorldMemory): WorldMemory {
  return {
    turn: state.turn,
    clock: cloneClock(state.clock),
    place: cloneLocation(state.place),
    weather: state.weather,
    temperatureC: state.temperatureC,
    arc: state.arc,
    phase: state.phase,
    rawArc: state.rawArc,
    rawPhase: state.rawPhase,
    player: { ...state.player },
    activeThreads: [...state.activeThreads],
    activeSeeds: state.activeSeeds.map(seed => ({ ...seed })),
    activeTimers: state.activeTimers.map(timer => ({ ...timer })),
    threads: state.threads.map(thread => ({ ...thread })),
    seeds: state.seeds.map(seed => ({ ...seed })),
    timers: state.timers.map(timer => ({ ...timer })),
    timeline: state.timeline.map(entry => ({
      ...entry,
      clock: cloneClock(entry.clock),
    })),
    timeskips: state.timeskips.map(skip => ({
      ...skip,
      events: [...skip.events],
      changes: [...skip.changes],
    })),
    locks: { ...state.locks },
  };
}

function clocksEqual(a: ParsedClock | null, b: ParsedClock | null): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    a.weekdayIndex === b.weekdayIndex &&
    a.day === b.day &&
    a.monthIndex === b.monthIndex &&
    a.minuteOfDay === b.minuteOfDay
  );
}

function locationsEqual(
  a: ParsedLocation | null,
  b: ParsedLocation | null,
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return characterKey(a.raw) === characterKey(b.raw);
}

function makeScopedId(
  prefix: string,
  key: string,
  existing: readonly { id: string }[],
): string {
  const base = `${prefix}:${key}`;
  const used = new Set(existing.map(item => item.id));
  if (!used.has(base)) return base;

  let suffix = 2;
  while (used.has(`${base}:${suffix}`)) {
    suffix++;
  }
  return `${base}:${suffix}`;
}

function trimWithManualPriority<T extends { manual: boolean; locked: boolean; status: TrackedItemStatus; lastSeenTurn: number }>(
  items: T[],
  limit: number,
): T[] {
  if (items.length <= limit) return items;

  const protectedItems = items.filter(
    item => item.manual || item.locked || item.status === "active",
  );
  const removable = items
    .filter(item => !(item.manual || item.locked || item.status === "active"))
    .sort((a, b) => a.lastSeenTurn - b.lastSeenTurn);

  const allowedRemovable = Math.max(0, limit - protectedItems.length);
  const keepSet = new Set<T>([
    ...protectedItems,
    ...removable.slice(removable.length - allowedRemovable),
  ]);

  return items.filter(item => keepSet.has(item));
}

function normalizePlaceFromScene(
  scenePlace: string | null | undefined,
): ParsedLocation | null {
  if (!scenePlace) return null;
  const raw = scenePlace.trim();
  if (!raw) return null;
  const parts = raw.split("|").map(part => part.trim()).filter(Boolean);
  if (!parts.length) return null;
  return {
    raw,
    primary: parts[0],
    secondary: parts.length > 1 ? parts.slice(1).join(" | ") : null,
  };
}

export function createWorldMemory(): WorldMemory {
  return {
    turn: 0,
    clock: null,
    place: null,
    weather: null,
    temperatureC: null,
    arc: null,
    phase: null,
    rawArc: null,
    rawPhase: null,
    player: {
      name: null,
      outfit: null,
      position: null,
      condition: null,
      carry: null,
    },
    activeThreads: [],
    activeSeeds: [],
    activeTimers: [],
    threads: [],
    seeds: [],
    timers: [],
    timeline: [],
    timeskips: [],
    locks: {},
  };
}

export function reconcileWorld(
  previous: WorldMemory,
  story: ParsedStoryStructure,
  timeskips: readonly ParsedTimeskip[],
  turn: number,
  options: WorldReconciliationOptions = {},
): WorldUpdate {
  if (!Number.isSafeInteger(turn) || turn <= previous.turn) {
    throw new RangeError("World reconciliation requires a newer turn");
  }

  const state = cloneWorld(previous);
  state.turn = turn;

  const warnings = new Set<string>();
  const threadsAdded: string[] = [];
  const seedsAdded: string[] = [];
  const timersAdded: string[] = [];

  const world = story.world;

  // Clock
  const previousClock = previous.clock;
  const incomingClock = world?.clock ?? story.scene?.clock ?? null;
  let clockChanged = false;
  let elapsedMinutes: number | null = null;

  if (incomingClock && !state.locks.clock) {
    if (previousClock) {
      const sameDay = sameDayElapsedMinutes(previousClock, incomingClock);
      if (sameDay !== null) {
        elapsedMinutes = sameDay;
      } else if (
        previousClock.day === incomingClock.day &&
        previousClock.monthIndex === incomingClock.monthIndex &&
        previousClock.weekdayIndex === incomingClock.weekdayIndex &&
        incomingClock.minuteOfDay < previousClock.minuteOfDay
      ) {
        warnings.add("CLOCK_MOVED_BACKWARD");
      }
    }

    clockChanged = !clocksEqual(previousClock, incomingClock);
    state.clock = cloneClock(incomingClock);
  }

  // Location
  const previousPlace = previous.place;
  const incomingPlace =
    world?.place ??
    normalizePlaceFromScene(story.scene?.place) ??
    null;
  let locationChanged = false;

  if (incomingPlace && !state.locks.place) {
    locationChanged = !locationsEqual(previousPlace, incomingPlace);
    state.place = cloneLocation(incomingPlace);
  }

  // Weather & temperature
  if (world?.weather && !state.locks.weather) {
    state.weather = world.weather;
  }

  if (
    world?.temperatureC !== null &&
    world?.temperatureC !== undefined &&
    !state.locks.temperature
  ) {
    state.temperatureC = world.temperatureC;
  }

  // Arc & phase
  if (world?.rawArc && !state.locks.arc) {
    state.rawArc = world.rawArc;
    if (world.arc) state.arc = world.arc;
  }

  if (world?.rawPhase && !state.locks.phase) {
    state.rawPhase = world.rawPhase;
    if (world.phase) state.phase = world.phase;
  }

  // Player physical snapshot
  if (!state.locks.player) {
    const incomingPlayer = world?.player;
    const playerName = incomingPlayer?.name ?? story.playerName ?? options.playerName ?? null;
    if (playerName) state.player.name = playerName;
    if (incomingPlayer?.outfit) state.player.outfit = incomingPlayer.outfit;
    if (incomingPlayer?.position) state.player.position = incomingPlayer.position;
    if (incomingPlayer?.condition) state.player.condition = incomingPlayer.condition;
    if (incomingPlayer?.carry) state.player.carry = incomingPlayer.carry;
  }

  // Threads, seeds, timers (only when an authoritative World_State snapshot exists)
  if (world) {
    // Threads
    state.activeThreads = [...world.threads];
    const seenThreadKeys = new Set<string>();
    for (const thread of state.threads) {
      thread.activeInLatest = false;
    }

    for (const text of world.threads) {
      const key = characterKey(text);
      if (!key || seenThreadKeys.has(key)) continue;
      seenThreadKeys.add(key);

      const existing = state.threads.find(item => item.key === key);
      if (existing) {
        existing.activeInLatest = true;
        existing.lastSeenTurn = turn;
        if (!existing.locked && existing.status === "active") {
          existing.text = text;
        }
      } else {
        const record: TrackedThread = {
          id: makeScopedId("thread", key, state.threads),
          key,
          text,
          status: "active",
          activeInLatest: true,
          manual: false,
          locked: false,
          firstSeenTurn: turn,
          lastSeenTurn: turn,
        };
        state.threads.push(record);
        threadsAdded.push(record.id);
      }
    }

    // Seeds
    state.activeSeeds = world.seeds.map(seed => ({ ...seed }));
    const seenSeedKeys = new Set<string>();
    for (const seed of state.seeds) {
      seed.activeInLatest = false;
    }

    for (const incoming of world.seeds) {
      const key = characterKey(incoming.label);
      if (!key || seenSeedKeys.has(key)) continue;
      seenSeedKeys.add(key);

      const existing = state.seeds.find(item => item.key === key);
      if (existing) {
        existing.activeInLatest = true;
        existing.lastSeenTurn = turn;
        if (!existing.locked) {
          existing.raw = incoming.raw;
          if (incoming.detail) existing.detail = incoming.detail;
          if (incoming.ageTurns !== null) {
            existing.ageTurns = incoming.ageTurns;
          }
        }
      } else {
        const record: TrackedSeed = {
          id: makeScopedId("seed", key, state.seeds),
          key,
          label: incoming.label,
          detail: incoming.detail,
          raw: incoming.raw,
          ageTurns: incoming.ageTurns,
          status: "active",
          activeInLatest: true,
          manual: false,
          locked: false,
          firstSeenTurn: turn,
          lastSeenTurn: turn,
        };
        state.seeds.push(record);
        seedsAdded.push(record.id);
      }
    }

    // Timers (latest snapshot active; disappearance never auto-resolves)
    state.activeTimers = world.timers.map(timer => ({ ...timer }));
    const seenTimerKeys = new Set<string>();
    for (const timer of state.timers) {
      timer.activeInLatest = false;
    }

    for (const incoming of world.timers) {
      const key = characterKey(incoming.label);
      if (!key || seenTimerKeys.has(key)) continue;
      seenTimerKeys.add(key);

      const existing = state.timers.find(item => item.key === key);
      if (existing) {
        existing.activeInLatest = true;
        existing.lastSeenTurn = turn;
        existing.lastReportedTurn = turn;
        if (!existing.locked) {
          existing.raw = incoming.raw;
          if (incoming.detail) existing.detail = incoming.detail;
          if (incoming.remainingTurns !== null) {
            existing.remainingTurns = incoming.remainingTurns;
          }
        }
      } else {
        const record: TrackedTimer = {
          id: makeScopedId("timer", key, state.timers),
          key,
          label: incoming.label,
          detail: incoming.detail,
          raw: incoming.raw,
          remainingTurns: incoming.remainingTurns,
          status: "active",
          activeInLatest: true,
          manual: false,
          locked: false,
          firstSeenTurn: turn,
          lastSeenTurn: turn,
          lastReportedTurn: turn,
        };
        state.timers.push(record);
        timersAdded.push(record.id);
      }
    }
  }

  // Timeskips
  let timeskipsAdded = 0;
  for (const skip of timeskips) {
    state.timeskips.push({
      turn,
      from: skip.from,
      length: skip.length,
      to: skip.to,
      events: [...skip.events],
      changes: [...skip.changes],
      interrupted: skip.interrupted,
      haltReason: skip.haltReason,
    });
    timeskipsAdded++;

    state.timeline.push({
      turn,
      kind: "timeskip",
      clock: cloneClock(state.clock),
      clockText: skip.to ?? (state.clock ? formatStoryClock(state.clock) : null),
      place: state.place?.raw ?? null,
      weather: state.weather,
      temperatureC: state.temperatureC,
      elapsedMinutes: null,
      summary: skip.interrupted
        ? `Timeskip interrupted${skip.haltReason ? `: ${skip.haltReason}` : ""}`
        : `Timeskip${skip.length ? ` (${skip.length})` : ""}`,
    });
  }

  // Scene timeline entry (only when scene/world reported clock or place changed or first snapshot)
  const hasSceneAnchor = Boolean(world || story.scene);
  if (
    hasSceneAnchor &&
    (previous.timeline.length === 0 || clockChanged || locationChanged)
  ) {
    state.timeline.push({
      turn,
      kind: "scene",
      clock: cloneClock(state.clock),
      clockText: state.clock ? formatStoryClock(state.clock) : null,
      place: state.place?.raw ?? null,
      weather: state.weather,
      temperatureC: state.temperatureC,
      elapsedMinutes,
      summary: story.scene?.atmosphere || null,
    });
  }

  // Enforce bounded histories
  const maxTimeline = options.maxTimelineEntries ?? DEFAULT_MAX_TIMELINE;
  const maxTimeskips = options.maxTimeskips ?? DEFAULT_MAX_TIMESKIPS;
  if (state.timeline.length > maxTimeline) {
    state.timeline = state.timeline.slice(state.timeline.length - maxTimeline);
  }
  if (state.timeskips.length > maxTimeskips) {
    state.timeskips = state.timeskips.slice(state.timeskips.length - maxTimeskips);
  }

  state.threads = trimWithManualPriority(
    state.threads,
    options.maxThreads ?? DEFAULT_MAX_THREADS,
  );
  state.seeds = trimWithManualPriority(
    state.seeds,
    options.maxSeeds ?? DEFAULT_MAX_SEEDS,
  );
  state.timers = trimWithManualPriority(
    state.timers,
    options.maxTimers ?? DEFAULT_MAX_TIMERS,
  );

  return {
    state,
    clockChanged,
    locationChanged,
    elapsedMinutes,
    threadsAdded,
    seedsAdded,
    timersAdded,
    timeskipsAdded,
    warnings: [...warnings],
  };
}

export function editManualWorld(
  previous: WorldMemory,
  patch: ManualWorldPatch,
): WorldMemory {
  const state = cloneWorld(previous);

  if ("clock" in patch) state.clock = cloneClock(patch.clock ?? null);
  if ("place" in patch) state.place = cloneLocation(patch.place ?? null);
  if ("weather" in patch) state.weather = patch.weather ?? null;
  if ("temperatureC" in patch) state.temperatureC = patch.temperatureC ?? null;
  if ("arc" in patch) {
    state.arc = patch.arc ?? null;
    state.rawArc = patch.arc ?? null;
  }
  if ("phase" in patch) {
    state.phase = patch.phase ?? null;
    state.rawPhase = patch.phase ?? null;
  }
  if (patch.player) {
    state.player = { ...state.player, ...patch.player };
  }
  if (patch.locks) {
    state.locks = { ...state.locks, ...patch.locks };
  }

  return state;
}

export function addManualThread(
  previous: WorldMemory,
  text: string,
): WorldMemory {
  const cleaned = text.trim();
  const key = characterKey(cleaned);
  if (!key) throw new Error("Thread text cannot be empty");

  const state = cloneWorld(previous);
  if (state.threads.some(thread => thread.key === key)) {
    throw new Error("Thread already exists");
  }

  state.threads.push({
    id: makeScopedId("thread", key, state.threads),
    key,
    text: cleaned,
    status: "active",
    activeInLatest: false,
    manual: true,
    locked: true,
    firstSeenTurn: state.turn,
    lastSeenTurn: state.turn,
  });

  return state;
}

export function setThreadStatus(
  previous: WorldMemory,
  id: string,
  status: TrackedItemStatus,
): WorldMemory {
  if (status !== "active" && status !== "resolved" && status !== "archived") {
    throw new Error(`Invalid thread status: ${status}`);
  }
  const state = cloneWorld(previous);
  const target = state.threads.find(item => item.id === id);
  if (!target) throw new Error(`Thread not found: ${id}`);
  target.status = status;
  target.locked = true;
  if (status !== "active") {
    state.activeThreads = state.activeThreads.filter(
      text => characterKey(text) !== target.key,
    );
  }
  return state;
}

export function addManualTimer(
  previous: WorldMemory,
  label: string,
  detail: string | null = null,
  remainingTurns: number | null = null,
): WorldMemory {
  const cleaned = label.trim();
  const key = characterKey(cleaned);
  if (!key) throw new Error("Timer label cannot be empty");

  const state = cloneWorld(previous);
  if (state.timers.some(timer => timer.key === key)) {
    throw new Error("Timer already exists");
  }

  const raw =
    detail && remainingTurns !== null
      ? `${cleaned}: ${detail}: ${remainingTurns} turns`
      : detail
        ? `${cleaned}: ${detail}`
        : remainingTurns !== null
          ? `${cleaned}: ${remainingTurns} turns`
          : cleaned;

  state.timers.push({
    id: makeScopedId("timer", key, state.timers),
    key,
    label: cleaned,
    detail: detail?.trim() || null,
    raw,
    remainingTurns,
    status: "active",
    activeInLatest: false,
    manual: true,
    locked: true,
    firstSeenTurn: state.turn,
    lastSeenTurn: state.turn,
    lastReportedTurn: null,
  });

  return state;
}

export function setTimerStatus(
  previous: WorldMemory,
  id: string,
  status: TrackedItemStatus,
): WorldMemory {
  if (status !== "active" && status !== "resolved" && status !== "archived") {
    throw new Error(`Invalid timer status: ${status}`);
  }
  const state = cloneWorld(previous);
  const target = state.timers.find(item => item.id === id);
  if (!target) throw new Error(`Timer not found: ${id}`);
  target.status = status;
  target.locked = true;
  if (status !== "active") {
    state.activeTimers = state.activeTimers.filter(
      timer => characterKey(timer.label) !== target.key,
    );
  }
  return state;
}

export function publicWorldView(state: WorldMemory) {
  return {
    turn: state.turn,
    clock: state.clock ? formatStoryClock(state.clock) : null,
    place: state.place?.raw ?? null,
    weather: state.weather,
    temperatureC: state.temperatureC,
    arc: state.arc,
    phase: state.phase,
    player: { ...state.player },
    activeThreads: [...state.activeThreads],
    activeSeeds: state.activeSeeds.map(seed => ({ ...seed })),
    activeTimers: state.activeTimers.map(timer => ({ ...timer })),
    unresolvedTimerCount: state.timers.filter(t => t.status === "active").length,
    unresolvedThreadCount: state.threads.filter(t => t.status === "active").length,
    timeskipCount: state.timeskips.length,
  };
}

export type PublicWorldView = ReturnType<typeof publicWorldView>;
