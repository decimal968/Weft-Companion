/**
 * Weft Companion v4
 * Deterministic verified-tap DC12 choice dice arbiter.
 *
 * Never rolls on ordinary typed messages.
 */

import { resolveChoiceOutcome, type ChoiceOutcome } from "../parsers/events";
import { choiceModifier } from "../parsers/choices";

export interface ChoiceRollResult {
  actionId: string;
  kind: string;
  roll: number;
  modifier: number;
  total: number;
  dc: number;
  outcome: ChoiceOutcome;
  natural: "critical" | "fumble" | null;
  directive: string;
}

export function rollVerifiedChoice(
  actionId: string,
  kind: string,
  randomInt?: () => number,
): ChoiceRollResult | null {
  const modifier = choiceModifier(kind);
  if (modifier === null) return null;

  const raw = randomInt ? randomInt() : Math.floor(Math.random() * 20) + 1;
  const roll = Math.min(20, Math.max(1, Math.trunc(raw)));
  const resolved = resolveChoiceOutcome(roll, modifier);

  const label =
    resolved.outcome === "success"
      ? "SUCCESS"
      : resolved.outcome === "success_at_cost"
        ? "SUCCESS AT COST"
        : "FAILURE";

  const critNote =
    resolved.natural === "critical"
      ? " (Natural 20 — add a meaningful bonus)"
      : resolved.natural === "fumble"
        ? " (Natural 1 — sharp complication)"
        : "";

  const directive =
    `[Dice Result · Verified Tap] ${kind} check: d20=${roll} ` +
    `${modifier >= 0 ? "+" : ""}${modifier} = ${resolved.total} vs DC ${resolved.dc} -> ${label}${critNote}. ` +
    `Honor this exact result without rerolling.`;

  return {
    actionId,
    kind,
    roll,
    modifier,
    total: resolved.total,
    dc: resolved.dc,
    outcome: resolved.outcome,
    natural: resolved.natural,
    directive,
  };
}

export function formatDiceTag(kind: string): string {
  return `[roll:${kind.trim().toLowerCase()}]`;
}
