/**
 * Weft Companion v4
 * Provisional Cast Hygiene — pure quarantine & GC layer.
 *
 * A character card is PROVISIONAL when it was auto-discovered from a single
 * passing mention and never proved relevant:
 *   - never pinned or locked by the user
 *   - never marked present in a scene
 *   - seen on exactly 1 turn (firstSeenTurn === lastUpdatedTurn)
 *   - no tracked relations, meters, roles, addresses, want, secret, thought,
 *     or mentions inside active threads/seeds/timers.
 *
 * Provisional entries are hidden from default Cast counts/views and swept
 * after PROVISIONAL_GRACE_TURNS without recurring or gaining attachments.
 */

import type { CharacterMemory } from "./castMemory";
import type { StoryMemory } from "./reconcile";

export const PROVISIONAL_GRACE_TURNS = 3;

export function hasCastAttachments(story: StoryMemory, char: CharacterMemory): boolean {
  if (char.pinned) return true;
  if (char.locks.bond || char.locks.spark || char.locks.heat) return true;
  if (char.meters.bond || char.meters.spark || char.meters.heat) return true;
  if (char.addresses.length > 0 || char.rawAddresses.length > 0) return true;
  if (char.roles.length > 0) return true;
  if (char.want || char.secret || char.thought || char.activity) return true;

  const needles = [char.name, ...char.aliases]
    .map(n => n.trim().toLowerCase())
    .filter(n => n.length >= 2);
  if (needles.length === 0) return false;

  const mentions = (text: string | null | undefined): boolean => {
    if (!text) return false;
    const low = text.toLowerCase();
    return needles.some(n => low.includes(n));
  };

  if (story.world.threads.some(t => t.status === "active" && mentions(t.text))) return true;
  if (story.world.seeds.some(s => s.status === "active" && (mentions(s.label) || mentions(s.detail)))) return true;
  if (story.world.timers.some(t => t.status === "active" && (mentions(t.label) || mentions(t.detail)))) return true;
  return false;
}

export function isProvisionalCharacter(story: StoryMemory, char: CharacterMemory): boolean {
  if (char.presence === "present") return false;
  if (char.firstSeenTurn !== char.lastUpdatedTurn) return false;
  return !hasCastAttachments(story, char);
}

/**
 * Drops provisional cast entries older than PROVISIONAL_GRACE_TURNS.
 * Returns the exact same object reference when nothing is swept.
 */
export function sweepProvisionalCast(
  story: StoryMemory,
  graceTurns = PROVISIONAL_GRACE_TURNS,
): { story: StoryMemory; removed: string[] } {
  const now = story.turn;
  const kept: CharacterMemory[] = [];
  const removed: string[] = [];

  for (const char of story.cast.characters) {
    const age = Math.max(0, now - char.firstSeenTurn);
    if (age > graceTurns && isProvisionalCharacter(story, char)) {
      removed.push(char.name);
      continue;
    }
    kept.push(char);
  }

  if (removed.length === 0) {
    return { story, removed };
  }

  return {
    story: {
      ...story,
      cast: {
        ...story.cast,
        characters: kept,
      },
    },
    removed,
  };
}
