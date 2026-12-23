/**
 * Weft Companion v4
 * Who the player is engaging with, the cues built around that character,
 * and the automatic corrections carried over from the last reply.
 *
 * Pure module: zero host APIs, zero storage writes, zero Decision calls.
 */

import type { CharacterMemory } from "../engine/castMemory";
import type { AuditFlagEntry } from "../storage/store";
import { buildAuditFixNote } from "./guardrails";

export type PacingChoice = "linger" | "advance" | "breather";

export interface IntimacyThresholds {
  minBond: number;
  minSpark: number;
}

/* ── Focus character ─────────────────────────────────────────────── */

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Position of the last whole-word mention of any of the names, or -1. */
function lastMention(text: string, names: readonly string[]): number {
  let best = -1;
  for (const name of names) {
    const pattern = new RegExp(
      `(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`,
      "giu",
    );
    for (const match of text.matchAll(pattern)) {
      best = Math.max(best, match.index ?? -1);
    }
  }
  return best;
}

function mentionNames(
  char: CharacterMemory,
  present: readonly CharacterMemory[],
): string[] {
  const names = [char.name, ...char.aliases];
  const first = char.name.split(/\s+/)[0] ?? "";
  const shared = present.some(
    other => other !== char && other.name.split(/\s+/)[0]?.toLowerCase() === first.toLowerCase(),
  );
  if (first.length >= 3 && first !== char.name && !shared) names.push(first);
  return names.map(n => n.trim()).filter(n => n.length >= 2);
}

/**
 * The present character this turn is about. Returns null rather than
 * guessing when several are present and nothing points at one of them.
 */
export function resolveFocusCharacter(input: {
  characters: readonly CharacterMemory[];
  userText: string;
  /** Recent history, oldest first. */
  recentTexts?: readonly string[];
  pickedId?: string | null;
}): CharacterMemory | null {
  const present = input.characters.filter(c => c.presence === "present");
  if (present.length === 0) return null;

  const picked = input.pickedId ? present.find(c => c.id === input.pickedId) : undefined;
  if (picked) return picked;
  if (present.length === 1) return present[0]!;

  const texts = [input.userText, ...[...(input.recentTexts ?? [])].reverse()];
  for (const text of texts) {
    if (!text) continue;
    let winner: CharacterMemory | null = null;
    let position = -1;
    for (const char of present) {
      const at = lastMention(text, mentionNames(char, present));
      if (at > position) {
        winner = char;
        position = at;
      }
    }
    if (winner) return winner;
  }
  return null;
}

/* ── Cues ────────────────────────────────────────────────────────── */

function tidy(value: string | null | undefined, max = 90): string {
  const clean = String(value ?? "").replace(/\s+/g, " ").trim().replace(/[.!;,]+$/, "");
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function addressNote(char: CharacterMemory): string {
  const pairs = char.addresses
    .slice(0, 2)
    .map(a => `${a.speaker}→"${a.term}"`)
    .join(", ");
  return pairs ? ` Keep address as established: ${pairs}.` : "";
}

/** Meters that are tracked and below threshold. Untracked meters are ignored. */
function shortfalls(char: CharacterMemory, thresholds: IntimacyThresholds): string[] {
  const out: string[] = [];
  const bond = char.meters.bond?.value;
  const spark = char.meters.spark?.value;
  if (typeof bond === "number" && bond < thresholds.minBond) out.push(`Bond ${bond}/${thresholds.minBond}`);
  if (typeof spark === "number" && spark < thresholds.minSpark) out.push(`Spark ${spark}/${thresholds.minSpark}`);
  return out;
}

export function buildIntimacyGateCue(
  focus: CharacterMemory | null,
  characters: readonly CharacterMemory[],
  thresholds: IntimacyThresholds,
): string | null {
  if (focus) {
    const short = shortfalls(focus, thresholds);
    if (short.length === 0) return null;
    const want = tidy(focus.want);
    return `[Slow-Burn Gate] ${focus.name} isn't there yet (${short.join(", ")}). Keep escalation earned: ${focus.name} hesitates, deflects or changes footing${want ? ` in a way that fits wanting this: ${want}` : ""}.`;
  }

  // Unknown target: only gate when every present character would fail anyway.
  const present = characters.filter(c => c.presence === "present");
  if (present.length === 0 || !present.every(c => shortfalls(c, thresholds).length > 0)) return null;
  return `[Slow-Burn Gate] Nobody here is there yet (needs Bond ${thresholds.minBond} / Spark ${thresholds.minSpark}). Keep escalation earned: lean into tension, hesitation or a change of footing.`;
}

const GENERIC_PACING: Record<PacingChoice, string> = {
  linger: "[Pacing Cue] Slow down and linger on the emotional beat, subtext, or physical tension.",
  advance: "[Pacing Cue] Keep momentum moving forward with one concrete shift, action, or reveal.",
  breather: "[Pacing Cue] Let the moment breathe briefly after recent intensity before escalating again.",
};

export function buildPacingCue(pace: PacingChoice, focus: CharacterMemory | null): string {
  if (!focus) return GENERIC_PACING[pace];

  const name = focus.name;
  const want = tidy(focus.want);
  const mood = tidy(focus.mood, 50);
  let cue: string;

  if (pace === "linger") {
    cue = want
      ? `Slow down on ${name}. What they want (${want}) should show in what they do and hold back, not in what they announce.`
      : mood
        ? `Slow down on ${name}. Let their current mood (${mood}) show through action and subtext.`
        : `Slow down and stay on ${name}'s reaction before moving on.`;
  } else if (pace === "advance") {
    cue = want
      ? `Move the scene: ${name} takes one concrete step toward what they want (${want}).`
      : `Move the scene: ${name} does, decides or reveals one concrete thing without being prompted.`;
  } else {
    cue = want
      ? `Give ${name} and the player a quieter beat. Leave what ${name} wants (${want}) unresolved for now.`
      : `Give ${name} and the player a quieter beat before anything escalates again.`;
  }

  return `[Pacing Cue] ${cue}${addressNote(focus)}`;
}

/* ── Automatic corrections ───────────────────────────────────────── */

const CORRECTION_PRIORITY: readonly AuditFlagEntry["kind"][] = [
  "godmode",
  "omniscience",
  "backbone_fold",
  "secret_blurt",
  "address_slip",
  "clock",
  "semantic_loop",
  "dice_arithmetic",
  "formula",
  "slop",
];

/**
 * Corrections for the reply produced at `turn`. Skips dismissed flags and
 * ones the player already queued by hand. Capped to keep the prompt lean.
 */
export function selectAutoCorrections(
  flags: readonly AuditFlagEntry[],
  turn: number,
  opts?: { expectedClock?: string | null; max?: number },
): { id: string; note: string }[] {
  const max = opts?.max ?? 2;
  const out: { id: string; note: string }[] = [];
  const ranked = flags
    .filter(f => f.turn === turn && !f.dismissed && !f.fixQueuedAt)
    .sort((a, b) => CORRECTION_PRIORITY.indexOf(a.kind) - CORRECTION_PRIORITY.indexOf(b.kind));

  for (const flag of ranked) {
    const note = buildAuditFixNote(flag, { expectedClock: opts?.expectedClock ?? null });
    if (out.some(existing => existing.note === note)) continue;
    out.push({ id: flag.id, note });
    if (out.length >= max) break;
  }
  return out;
}
