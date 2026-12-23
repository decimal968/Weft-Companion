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

/** The preset gates its own dice rules off when Companion rolls, so the card format travels with the result. */
export function diceCardInstruction(result: ChoiceRollResult, theme: string): string {
  const verdict =
    result.natural === "critical" ? "nat 20"
    : result.natural === "fumble" ? "nat 1"
    : result.outcome === "success" ? "success"
    : result.outcome === "success_at_cost" ? "success, at a cost"
    : "fail";
  const mod = `${result.modifier >= 0 ? "+" : ""}${result.modifier}`;
  return (
    `Show it as one line right before the prose, filling in the name and the attempt: ` +
    `<Dice th="${theme}"><who>name</who><act>what they attempt, 3-8 words</act><roll>${result.roll}</roll>` +
    `<mod>${mod}</mod><dc>${result.dc}</dc><total>${result.total}</total><verdict>${verdict}</verdict></Dice>\n` +
    `If the tapped action cannot fail at real cost, ignore this roll and write no <Dice> line.`
  );
}

export function formatDiceTag(kind: string): string {
  return `[roll:${kind.trim().toLowerCase()}]`;
}
