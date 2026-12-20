/**
 * Weft Companion v4
 * Relationship meter progression and ownership.
 */

export const RELATIONSHIP_METERS = [
  "bond",
  "spark",
  "heat",
] as const;

export type RelationshipMeter =
  typeof RELATIONSHIP_METERS[number];

export type FallSpeed =
  | "realistic"
  | "slow"
  | "moderate"
  | "fast";

export type MeterSource =
  | "weft"
  | "decision"
  | "manual"
  | "migration";

export type MechanicOwnership =
  | "native"
  | "assisted"
  | "managed"
  | "disabled";

export interface RememberedMeter {
  value: number;

  stage: string;

  reportedStage: string | null;

  source: MeterSource;

  updatedTurn: number;
}

export type MeterMemory = Record<
  RelationshipMeter,
  RememberedMeter | null
>;

export const POSITIVE_PROGRESSION_CAPS:
  Record<FallSpeed, number> = {
    realistic: 2,
    slow: 3,
    moderate: 6,
    fast: 10,
  };

const BOND_STAGES = [
  [85, "Bonded"],
  [65, "Close"],
  [45, "Trusted"],
  [25, "Familiar"],
  [10, "Acquainted"],
  [0, "Stranger"],
] as const;

const SPARK_STAGES = [
  [85, "Consumed"],
  [65, "Charged"],
  [45, "Attracted"],
  [25, "Interested"],
  [10, "Noticed"],
  [0, "None"],
] as const;

const HEAT_STAGES = [
  [75, "Past thinking"],
  [50, "Hot"],
  [25, "Warm"],
  [0, "Calm"],
] as const;

export function emptyMeterMemory(): MeterMemory {
  return {
    bond: null,
    spark: null,
    heat: null,
  };
}

export function isValidMeterValue(
  value: number,
): boolean {
  return (
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
  );
}

export function relationshipStage(
  meter: RelationshipMeter,
  value: number,
): string {
  if (!isValidMeterValue(value)) {
    throw new RangeError("Invalid relationship meter");
  }

  const stages = meter === "bond"
    ? BOND_STAGES
    : meter === "spark"
      ? SPARK_STAGES
      : HEAT_STAGES;

  for (const [minimum, label] of stages) {
    if (value >= minimum) return label;
  }

  throw new Error("Unable to resolve relationship stage");
}

export function createRememberedMeter(
  meter: RelationshipMeter,
  value: number,
  source: MeterSource,
  turn: number,
  reportedStage: string | null = null,
): RememberedMeter {
  if (!Number.isSafeInteger(turn) || turn < 0) {
    throw new RangeError("Invalid meter turn");
  }

  return {
    value,
    stage: relationshipStage(meter, value),
    reportedStage,
    source,
    updatedTurn: turn,
  };
}

export function positiveProgressionLimit(
  speed: FallSpeed,
  milestone: boolean,
): number {
  const limit = POSITIVE_PROGRESSION_CAPS[speed];

  if (!Number.isFinite(limit)) {
    throw new Error("Unknown progression speed");
  }

  return milestone ? limit * 3 : limit;
}

export interface MeterProposal {
  meter: RelationshipMeter;

  previous: RememberedMeter | null;

  turn: number;

  ownership: MechanicOwnership;

  locked: boolean;

  speed: FallSpeed;

  delta: number;

  milestone: boolean;

  explicitReadingThisTurn: boolean;
}

export type MeterDecisionReason =
  | "applied"
  | "capped"
  | "locked"
  | "disabled"
  | "native_ownership"
  | "explicit_reading"
  | "already_updated"
  | "missing_baseline"
  | "invalid_delta"
  | "no_change";

export interface MeterDecision {
  next: RememberedMeter | null;

  reason: MeterDecisionReason;

  appliedDelta: number;
}

/**
 * Only for calculated progression after a turn
 * has been accepted by the story engine.
 *
 * Calling this function does not modify state.
 */
export function evaluateMeterProposal(
  proposal: MeterProposal,
): MeterDecision {
  const previous = proposal.previous;

  const skip = (
    reason: MeterDecisionReason,
  ): MeterDecision => ({
    next: previous,
    reason,
    appliedDelta: 0,
  });

  if (!Number.isSafeInteger(proposal.turn) || proposal.turn < 1) {
    throw new RangeError("Invalid proposal turn");
  }

  if (proposal.locked) {
    return skip("locked");
  }

  if (proposal.ownership === "disabled") {
    return skip("disabled");
  }

  if (proposal.ownership === "native") {
    return skip("native_ownership");
  }

  if (proposal.explicitReadingThisTurn) {
    return skip("explicit_reading");
  }

  if (!previous) {
    return skip("missing_baseline");
  }

  if (previous.updatedTurn >= proposal.turn) {
    return skip("already_updated");
  }

  if (
    !Number.isSafeInteger(proposal.delta) ||
    Math.abs(proposal.delta) > 100
  ) {
    return skip("invalid_delta");
  }

  if (proposal.delta === 0) {
    return skip("no_change");
  }

  const limit = positiveProgressionLimit(
    proposal.speed,
    proposal.milestone,
  );

  const allowedDelta = proposal.delta > 0
    ? Math.min(proposal.delta, limit)
    : proposal.delta;

  const nextValue = Math.min(
    100,
    Math.max(0, previous.value + allowedDelta),
  );

  const appliedDelta = nextValue - previous.value;

  if (appliedDelta === 0) {
    return skip("no_change");
  }

  return {
    next: createRememberedMeter(
      proposal.meter,
      nextValue,
      "decision",
      proposal.turn,
    ),

    appliedDelta,

    reason:
      appliedDelta === proposal.delta
        ? "applied"
        : "capped",
  };
}
