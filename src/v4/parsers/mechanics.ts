/**
 * Weft Companion v4
 * Deterministic RPG calculations.
 *
 * Validation does not mutate reported story state.
 */

import type {
  ParsedStatus,
  PlayerStats,
  StatKey,
} from "./rpg";

import { STAT_KEYS } from "./rpg";

export interface ResourceMaximums {
  hp: number | null;
  sp: number | null;
  mp: number | null;
}

export function calculateMaximums(
  level: number | null,
  stats: PlayerStats,
  magicEnabled: boolean,
): ResourceMaximums {
  const validLevel =
    level !== null &&
    Number.isSafeInteger(level) &&
    level >= 1;

  const con = stats.con;
  const intelligence = stats.int;

  const validCon =
    con !== null &&
    Number.isSafeInteger(con) &&
    con >= 0;

  const validInt =
    intelligence !== null &&
    Number.isSafeInteger(intelligence) &&
    intelligence >= 0;

  function safe(value: number): number | null {
    return Number.isSafeInteger(value)
      ? value
      : null;
  }

  return {
    hp:
      validLevel && validCon
        ? safe(40 + 3 * con + 4 * (level - 1))
        : null,

    sp:
      validLevel && validCon
        ? safe(14 + 2 * con + level - 1)
        : null,

    mp:
      magicEnabled && validInt
        ? safe(14 + 2 * intelligence)
        : null,
  };
}

export function attributeModifier(
  score: number,
): number | null {
  if (
    !Number.isSafeInteger(score) ||
    score < 1
  ) {
    return null;
  }

  if (score <= 2) return -2;
  if (score <= 4) return -1;
  if (score <= 6) return 0;
  if (score <= 8) return 1;
  if (score <= 10) return 2;
  if (score <= 12) return 3;
  if (score <= 14) return 4;
  if (score <= 16) return 5;

  return 6;
}

export interface ResourceDiscrepancy {
  resource: "hp" | "sp" | "mp";
  reported: number;
  expected: number;
}

export function auditMaximums(
  status: ParsedStatus,
  magicEnabled: boolean,
): ResourceDiscrepancy[] {
  const expected = calculateMaximums(
    status.level,
    status.stats,
    magicEnabled,
  );

  const result: ResourceDiscrepancy[] = [];

  for (const key of ["hp", "sp", "mp"] as const) {
    const reported = status[key]?.maximum;
    const calculated = expected[key];

    if (
      reported !== null &&
      reported !== undefined &&
      calculated !== null &&
      reported !== calculated
    ) {
      result.push({
        resource: key,
        reported,
        expected: calculated,
      });
    }
  }

  return result;
}

export type Allocation = Partial<
  Record<StatKey, number>
>;

export function validateAllocation(
  allocation: Allocation,
  availablePoints: number,
): {
  total: number;
  remaining: number;
  allocation: Allocation;
} {
  if (
    !Number.isSafeInteger(availablePoints) ||
    availablePoints < 0
  ) {
    throw new Error("Invalid available points");
  }

  const normalized: Allocation = {};

  let total = 0;

  for (const key of Object.keys(allocation)) {
    if (!(STAT_KEYS as readonly string[]).includes(key)) {
      throw new Error("Unsupported stat");
    }

    const stat = key as StatKey;

    const value = allocation[stat];

    if (
      value === undefined ||
      !Number.isSafeInteger(value) ||
      value < 0
    ) {
      throw new Error("Invalid allocation value");
    }

    if (value === 0) continue;

    total += value;

    if (
      !Number.isSafeInteger(total) ||
      total > availablePoints
    ) {
      throw new Error("Allocation exceeds available points");
    }

    normalized[stat] = value;
  }

  return {
    total,
    remaining: availablePoints - total,
    allocation: normalized,
  };
}

export function sameDayDeadlineMinutes(
  currentMinuteOfDay: number,
  deadline: string,
): number | null {
  if (
    !Number.isInteger(currentMinuteOfDay) ||
    currentMinuteOfDay < 0 ||
    currentMinuteOfDay >= 1440
  ) {
    return null;
  }

  const parsed =
    /^([01]?\d|2[0-3]):([0-5]\d)$/
      .exec(deadline);

  if (!parsed) return null;

  return (
    Number(parsed[1]) * 60 +
    Number(parsed[2]) -
    currentMinuteOfDay
  );
}
