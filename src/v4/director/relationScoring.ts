/** Questions and answer reading for Decision-model relationship scoring. */
import { isRecord } from "../foundation/common";
import { readScoreAnswer } from "../foundation/decisions";
import type { CharacterMemory } from "../engine/castMemory";

export const MAX_SCORED = 4;
/** Level index 3 is "no change", so delta = round(score) - 3. */
const NEUTRAL = 3;

export const SHIFT_LEVELS = {
  bond: [
    "Trust shattered: betrayal, cruelty or abandonment",
    "Clear damage: a lie, insult or broken promise",
    "Minor friction or added distance",
    "No meaningful change: routine talk or nothing between them",
    "Small warmth: kindness, attention or honesty",
    "Noticeable trust: real help, vulnerability or a kept promise",
    "Deep connection: a sacrifice or confession that changes things",
  ],
  spark: [
    "Attraction destroyed: revulsion or harsh rejection",
    "Clear cooling: rejection or discomfort",
    "Slightly cooler or awkward",
    "No meaningful change in romantic or physical chemistry",
    "Slight tension: a look, tease or lingering moment",
    "Clear pull: mutual flirting or charged closeness",
    "Charged: an unmistakable romantic breakthrough",
  ],
  heat: [
    "Stopped completely: fear, refusal or disgust",
    "Cooling off sharply",
    "Easing slightly",
    "Steady, or no physical intensity",
    "Simmering: a small rise",
    "Rising fast",
    "Boiling over",
  ],
} as const;

/** Characters named by the player come first, then those the reply talks about most. */
export function rankByFocus(
  characters: readonly CharacterMemory[],
  playerText: string,
  reply: string,
): CharacterMemory[] {
  const mentions = (text: string, c: CharacterMemory) =>
    [c.name, c.name.split(/\s+/)[0], ...c.aliases]
      .filter((n, i, all) => n.length > 1 && all.indexOf(n) === i)
      .reduce((most, name) => {
        const safe = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const hits = text.match(new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "giu"));
        return Math.max(most, hits?.length ?? 0);
      }, 0);
  return [...characters]
    .map(c => ({ c, score: mentions(playerText, c) * 1000 + mentions(reply, c) }))
    .sort((a, b) => b.score - a.score)
    .map(x => x.c);
}

/** Returns the meter change, or null when the model is too unsure to act on. */
export function readShift(answer: unknown): { delta: number; score: number } | null {
  const reading = readScoreAnswer(answer);
  if (!reading) return null;
  const delta = Math.max(-NEUTRAL, Math.min(NEUTRAL, Math.round(reading.score) - NEUTRAL));
  const probs = isRecord(answer) && isRecord(answer.probabilities) ? answer.probabilities : null;
  const levels = probs ? Object.entries(probs).map(([k, p]) => [Number(k), Number(p)]) : [];
  let sure = reading.confidence >= 0.5;
  if (levels.length && levels.every(([k, p]) => Number.isInteger(k) && Number.isFinite(p))) {
    // Neighbouring levels split probability, so judge the direction, not one level.
    const mass = levels
      .filter(([k]) => Math.sign(k - NEUTRAL) === Math.sign(delta))
      .reduce((sum, [, p]) => sum + p, 0);
    sure = mass >= (delta === 0 ? 0.5 : 0.6);
  }
  return sure ? { delta, score: reading.score } : null;
}
