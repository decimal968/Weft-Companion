/**
 * Weft Companion v4
 * Structured World State extraction.
 */

import {
  elements,
  field,
  fields,
  inlineText,
  lastElement,
  uniqueText,
} from "./markup";

import {
  parseOffscreenCharacter,
  parsePlayer,
  parsePresentCharacter,
  type OffscreenCharacter,
  type PlayerSnapshot,
  type PresentCharacter,
} from "./cast";

import {
  extractTemperature,
  parseStoryClock,
  type ParsedClock,
} from "./scene";

export const STORY_ARCS = [
  "Setup",
  "Escalation",
  "Complication",
  "Crisis",
  "Resolution",
] as const;

export const SCENE_PHASES = [
  "Early Simmer",
  "Building",
  "Midpoint Tension",
  "Climax",
  "Breather",
] as const;

export type StoryArc = typeof STORY_ARCS[number];

export type ScenePhase = typeof SCENE_PHASES[number];

export interface NarrativeSeed {
  raw: string;
  label: string;
  detail: string | null;
  ageTurns: number | null;
}

export interface NarrativeTimer {
  raw: string;
  label: string;
  detail: string | null;
  remainingTurns: number | null;
}

export interface ParsedLocation {
  raw: string;
  primary: string;
  secondary: string | null;
}

export interface WorldSnapshot {
  style: string | null;
  clock: ParsedClock | null;
  place: ParsedLocation | null;
  weather: string | null;
  temperatureC: number | null;

  player: PlayerSnapshot | null;

  present: PresentCharacter[];
  offscreen: OffscreenCharacter[];

  threads: string[];
  seeds: NarrativeSeed[];
  timers: NarrativeTimer[];

  arc: StoryArc | null;
  phase: ScenePhase | null;

  rawArc: string | null;
  rawPhase: string | null;

  warnings: string[];
}

export function parseLocation(
  value: string | null,
): ParsedLocation | null {
  if (!value) return null;

  const parts = value
    .split("|")
    .map(inlineText)
    .filter(Boolean);

  if (!parts.length) return null;

  return {
    raw: value,
    primary: parts[0],
    secondary:
      parts.length > 1
        ? parts.slice(1).join(" | ")
        : null,
  };
}

const ARC_STEMS: readonly [RegExp, StoryArc][] = [
  [/setup/i, "Setup"],
  [/escal/i, "Escalation"],
  [/complic/i, "Complication"],
  [/crisis/i, "Crisis"],
  [/resol/i, "Resolution"],
];

const PHASE_STEMS: readonly [RegExp, ScenePhase][] = [
  [/simmer|early/i, "Early Simmer"],
  [/build/i, "Building"],
  [/midpoint|tension/i, "Midpoint Tension"],
  [/climax/i, "Climax"],
  [/breather/i, "Breather"],
];

function knownValue<T extends string>(
  raw: string | null,
  options: readonly T[],
  stems?: readonly [RegExp, T][],
): T | null {
  if (!raw) return null;

  const clean = raw.trim().toLowerCase();
  const exact = options.find(
    item => item.toLowerCase() === clean,
  );
  if (exact) return exact;

  if (stems) {
    for (const [re, value] of stems) {
      if (re.test(clean)) return value;
    }
  }
  return null;
}

function splitNarrativeEntry(
  value: string,
): {
  raw: string;
  label: string;
  detail: string | null;
  turns: number | null;
} {
  const raw = inlineText(value);

  const match =
    /(?:\s*:\s*|\s*\|\s*)(\d+)\s*turns?\s*$/i
      .exec(raw);

  const number = match
    ? Number(match[1])
    : null;

  const turns =
    number !== null &&
    Number.isSafeInteger(number)
      ? number
      : null;

  const content = match && turns !== null
    ? raw.slice(0, match.index).trim()
    : raw;

  // Only split descriptive delimiters.
  // A time such as 21:40 is not a delimiter.
  const delimiter = /:\s+/.exec(content);

  if (!delimiter) {
    return {
      raw,
      label: content,
      detail: null,
      turns,
    };
  }

  return {
    raw,
    label: content
      .slice(0, delimiter.index)
      .trim(),

    detail: content
      .slice(delimiter.index + delimiter[0].length)
      .trim() || null,

    turns,
  };
}

export function parseSeed(
  value: string,
): NarrativeSeed {
  const parsed = splitNarrativeEntry(value);

  return {
    raw: parsed.raw,
    label: parsed.label,
    detail: parsed.detail,
    ageTurns: parsed.turns,
  };
}

export function parseTimer(
  value: string,
): NarrativeTimer {
  const parsed = splitNarrativeEntry(value);

  return {
    raw: parsed.raw,
    label: parsed.label,
    detail: parsed.detail,
    remainingTurns: parsed.turns,
  };
}

export function parseWorldState(
  input: string,
): WorldSnapshot | null {
  const block = lastElement(input, "World_State");

  if (!block) return null;

  const body = block.body;

  const warnings: string[] = [];

  const clockText = field(body, "clock");

  const clock = parseStoryClock(clockText);

  if (clockText && !clock) {
    warnings.push("INVALID_WORLD_CLOCK");
  }

  const weather = field(body, "weather");

  const playerBlock = lastElement(body, "pc");

  const player = playerBlock
    ? parsePlayer(playerBlock.body)
    : null;

  if (playerBlock && !player) {
    warnings.push("INVALID_PLAYER_RECORD");
  }

  const present: PresentCharacter[] = [];

  for (const node of elements(body, "npc")) {
    const character =
      parsePresentCharacter(node.body);

    if (character) {
      present.push(character);
    } else {
      warnings.push("INVALID_PRESENT_CHARACTER");
    }
  }

  const offscreen: OffscreenCharacter[] = [];

  for (const node of elements(body, "off")) {
    const character =
      parseOffscreenCharacter(node.body);

    if (character) {
      offscreen.push(character);
    } else {
      warnings.push("INVALID_OFFSCREEN_CHARACTER");
    }
  }

  const rawArc = field(body, "arc");

  const rawPhase = field(body, "phase");

  const arc = knownValue(rawArc, STORY_ARCS, ARC_STEMS);

  const phase = knownValue(rawPhase, SCENE_PHASES, PHASE_STEMS);

  if (rawArc && !arc) {
    warnings.push("UNKNOWN_STORY_ARC");
  }

  if (rawPhase && !phase) {
    warnings.push("UNKNOWN_SCENE_PHASE");
  }

  return {
    style: block.attributes.st || null,
    clock,
    place: parseLocation(field(body, "place")),
    weather,
    temperatureC: extractTemperature(weather),
    player,
    present,
    offscreen,

    threads: uniqueText(fields(body, "thread")),

    seeds: uniqueText(fields(body, "seed"))
      .map(parseSeed),

    timers: uniqueText(fields(body, "timer"))
      .map(parseTimer),

    arc,
    phase,
    rawArc,
    rawPhase,
    warnings,
  };
}
