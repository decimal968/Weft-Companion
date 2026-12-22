/**
 * Weft Companion v4
 * Automatic & manual Cast deduplication / alias merging.
 *
 * Strictly conservative so two DIFFERENT people are never merged:
 *   1. Honorific variants ("Mahesh" <-> "Mahesh ji", "Dr. Patel" <-> "Patel")
 *   2. Unique singular kinship role ("Papa" / "Your father" <-> "Mahesh ji" / "Your father")
 *      when one card is a generic kinship label (or meterless) and the other is the
 *      sole proper-named character sharing that exact singular role.
 *
 * Always keeps the absorbed card's name as an alias on the target so future
 * turns and Full Recoveries recognize both names as the same person.
 */

import { characterKey } from "./identity";
import type { CastMemory, CharacterMemory } from "./castMemory";
import type { StoryMemory } from "./reconcile";

export interface CastMergeEvent {
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  reason: "honorific" | "kinship_role" | "manual";
}

const HONORIFIC_RE =
  /^(?:dr\.?|mr\.?|mrs\.?|ms\.?|prof\.?|sir|madam)\s+|\s+(?:ji|bhai|didi|saheb|sahab|sir|madam|uncle|aunty|auntie)$/gi;

const GENERIC_KINSHIP_NAMES = new Set([
  "papa",
  "dad",
  "daddy",
  "father",
  "baba",
  "abba",
  "maa",
  "ma",
  "mom",
  "mommy",
  "mother",
  "amma",
  "mummy",
  "ammi",
  "didi",
  "bhaiya",
  "bhai",
  "bua",
  "fufa",
  "fufaji",
  "chacha",
  "chachi",
  "mama",
  "mami",
  "nana",
  "nani",
  "dada",
  "dadi",
  "wife",
  "husband",
  "boss",
  "grandpa",
  "grandma",
  "grandfather",
  "grandmother",
]);

const SINGULAR_ROLE_RE =
  /^(?:(?:your|[a-z]+['’]s)\s+)?(?:(?:paternal|maternal)\s+)?(?:father|mother|husband|wife|fianc[eé]e?|paternal\s+aunt|maternal\s+aunt|paternal\s+uncle|maternal\s+uncle|stepfather|stepmother|grandfather|grandmother)$/i;

function normalizeBaseName(raw: string): string {
  let s = raw.trim().toLowerCase().replace(/\s+/g, " ");
  for (let i = 0; i < 2; i++) {
    s = s.replace(HONORIFIC_RE, "").trim();
  }
  return s.replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

function normalizeRole(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\s+/g, " ")
    .replace(/[.,;!?]+$/g, "");
}

function isGenericKinshipName(name: string): boolean {
  const base = normalizeBaseName(name);
  if (!base) return false;
  return GENERIC_KINSHIP_NAMES.has(base);
}

function meterCount(char: CharacterMemory): number {
  let n = 0;
  if (char.meters.bond) n++;
  if (char.meters.spark) n++;
  if (char.meters.heat) n++;
  return n;
}

function richnessScore(char: CharacterMemory): number {
  return (
    meterCount(char) * 20 +
    (char.pinned ? 15 : 0) +
    (char.manual ? 10 : 0) +
    (isGenericKinshipName(char.name) ? 0 : 12) +
    char.roles.length * 4 +
    char.aliases.length * 3 +
    (char.secret ? 5 : 0) +
    (char.want ? 3 : 0) +
    (char.thought ? 2 : 0) +
    (char.mood ? 2 : 0) +
    (char.outfit ? 2 : 0) +
    (char.activity ? 2 : 0) +
    (char.presence === "present" ? 4 : 0)
  );
}

function mergeDistinctStrings(a: readonly string[], b: readonly string[], excludeKey?: string): string[] {
  const seen = new Set<string>();
  if (excludeKey) seen.add(excludeKey);
  const out: string[] = [];
  for (const item of [...a, ...b]) {
    const clean = item.trim();
    const key = characterKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

function mergeOneInto(
  target: CharacterMemory,
  source: CharacterMemory,
): CharacterMemory {
  const targetKey = characterKey(target.name);
  const mergedAliases = mergeDistinctStrings(
    target.aliases,
    [source.name, ...source.aliases],
    targetKey,
  );

  const addrSeen = new Set<string>();
  const mergedAddresses = [];
  for (const addr of [...target.addresses, ...source.addresses]) {
    const k = `${addr.speaker.toLowerCase()}::${addr.term.toLowerCase()}`;
    if (addrSeen.has(k)) continue;
    addrSeen.add(k);
    mergedAddresses.push({ ...addr });
  }

  const nextLocks = { ...target.locks };
  for (const [k, v] of Object.entries(source.locks)) {
    if (v) (nextLocks as Record<string, boolean>)[k] = true;
  }

  return {
    ...target,
    aliases: mergedAliases,
    roles: mergeDistinctStrings(target.roles, source.roles),
    addresses: mergedAddresses,
    rawAddresses: mergeDistinctStrings(target.rawAddresses, source.rawAddresses),
    presence:
      target.locks.presence
        ? target.presence
        : source.locks.presence
          ? source.presence
          : target.presence === "present" || source.presence === "present"
            ? "present"
            : "offscreen",
    mood: target.mood ?? source.mood,
    outfit: target.outfit ?? source.outfit,
    position: target.position ?? source.position,
    want: target.want ?? source.want,
    thought: target.thought ?? source.thought,
    secret: target.secret ?? source.secret,
    activity: target.activity ?? source.activity,
    meters: {
      bond: target.meters.bond ?? source.meters.bond,
      spark: target.meters.spark ?? source.meters.spark,
      heat: target.meters.heat ?? source.meters.heat,
    },
    locks: nextLocks,
    pinned: target.pinned || source.pinned,
    manual: target.manual || source.manual,
    firstSeenTurn: Math.min(target.firstSeenTurn, source.firstSeenTurn),
    lastUpdatedTurn: Math.max(target.lastUpdatedTurn, source.lastUpdatedTurn),
    lastPresentTurn:
      target.lastPresentTurn === null
        ? source.lastPresentTurn
        : source.lastPresentTurn === null
          ? target.lastPresentTurn
          : Math.max(target.lastPresentTurn, source.lastPresentTurn),
    lastOffscreenTurn:
      target.lastOffscreenTurn === null
        ? source.lastOffscreenTurn
        : source.lastOffscreenTurn === null
          ? target.lastOffscreenTurn
          : Math.max(target.lastOffscreenTurn, source.lastOffscreenTurn),
  };
}

export function mergeCharacters(
  cast: CastMemory,
  sourceId: string,
  targetId: string,
): CastMemory {
  if (!sourceId || !targetId || sourceId === targetId) {
    throw new Error("Pick two different characters to merge.");
  }
  const source = cast.characters.find(c => c.id === sourceId);
  const target = cast.characters.find(c => c.id === targetId);
  if (!source || !target) {
    throw new Error("Character not found.");
  }
  const merged = mergeOneInto(target, source);
  return {
    ...cast,
    characters: cast.characters
      .filter(c => c.id !== sourceId)
      .map(c => (c.id === targetId ? merged : c)),
  };
}

function findSafeAutoMergePair(
  characters: readonly CharacterMemory[],
): { source: CharacterMemory; target: CharacterMemory; reason: "honorific" | "kinship_role" } | null {
  // Rule 1: Exact honorific variant ("Mahesh" <-> "Mahesh ji", "Dr. Rao" <-> "Rao")
  for (let i = 0; i < characters.length; i++) {
    for (let j = i + 1; j < characters.length; j++) {
      const a = characters[i];
      const b = characters[j];
      const ba = normalizeBaseName(a.name);
      const bb = normalizeBaseName(b.name);
      if (ba.length >= 3 && ba === bb) {
        const keepA = richnessScore(a) >= richnessScore(b);
        return {
          target: keepA ? a : b,
          source: keepA ? b : a,
          reason: "honorific",
        };
      }
    }
  }

  // Rule 2: Unique singular kinship role ("Papa" / "Your father" <-> "Mahesh ji" / "Your father")
  const byRole = new Map<string, CharacterMemory[]>();
  for (const c of characters) {
    for (const r of c.roles) {
      const norm = normalizeRole(r);
      if (!SINGULAR_ROLE_RE.test(norm)) continue;
      const list = byRole.get(norm) ?? [];
      if (!list.includes(c)) list.push(c);
      byRole.set(norm, list);
    }
  }

  for (const group of byRole.values()) {
    if (group.length < 2) continue;
    const properNamed = group.filter(c => !isGenericKinshipName(c.name));
    const genericNamed = group.filter(c => isGenericKinshipName(c.name));

    // Only auto-merge when there is EXACTLY ONE proper-named owner of this singular role
    if (properNamed.length === 1 && genericNamed.length >= 1) {
      const target = properNamed[0];
      const source = genericNamed[0];
      // Extra safety: don't merge two cards that both have DIFFERENT recorded bond meters
      const tBond = target.meters.bond?.value;
      const sBond = source.meters.bond?.value;
      if (tBond !== undefined && sBond !== undefined && Math.abs(tBond - sBond) > 15) {
        continue;
      }
      return { target, source, reason: "kinship_role" };
    }

    // Or if two cards share a singular role and one has NO meters at all while the other does
    if (group.length === 2) {
      const [a, b] = group;
      const aMeters = meterCount(a);
      const bMeters = meterCount(b);
      if ((aMeters === 0) !== (bMeters === 0) && (isGenericKinshipName(a.name) || isGenericKinshipName(b.name))) {
        const keepA = aMeters > bMeters;
        return {
          target: keepA ? a : b,
          source: keepA ? b : a,
          reason: "kinship_role",
        };
      }
    }
  }

  return null;
}

/**
 * Automatically merges unambiguous duplicate cast entries in place (pure).
 * Returns the exact same story reference if nothing needed merging.
 */
export function autoMergeDuplicateCast(
  story: StoryMemory,
): { story: StoryMemory; merged: CastMergeEvent[] } {
  let cast = story.cast;
  const merged: CastMergeEvent[] = [];

  for (let pass = 0; pass < 10; pass++) {
    const pair = findSafeAutoMergePair(cast.characters);
    if (!pair) break;
    cast = mergeCharacters(cast, pair.source.id, pair.target.id);
    merged.push({
      sourceId: pair.source.id,
      sourceName: pair.source.name,
      targetId: pair.target.id,
      targetName: pair.target.name,
      reason: pair.reason,
    });
  }

  if (merged.length === 0) return { story, merged };
  return {
    story: {
      ...story,
      cast,
    },
    merged,
  };
}

export interface PossibleDuplicatePair {
  id: string;
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  reason: string;
}

/**
 * Finds pairs that look suspiciously like the same person (shared nickname stem,
 * same singular role with ambiguous names, or identical spoken address) so the
 * user can confirm or dismiss in 1 tap instead of silently auto-merging.
 */
export function findPossibleDuplicateCast(
  story: StoryMemory,
  maxPairs = 3,
): PossibleDuplicatePair[] {
  const chars = story.cast.characters;
  const out: PossibleDuplicatePair[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < chars.length && out.length < maxPairs; i++) {
    for (let j = i + 1; j < chars.length && out.length < maxPairs; j++) {
      const a = chars[i];
      const b = chars[j];
      const key = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
      if (seen.has(key)) continue;

      const ba = normalizeBaseName(a.name);
      const bb = normalizeBaseName(b.name);
      let reason: string | null = null;

      // 1. One name is a >=4-char word prefix of the other ("Alex" vs "Alexander", "Dev" vs "Devangi")
      if (ba.length >= 4 && bb.length >= 4 && ba !== bb) {
        if (bb.startsWith(ba) || ba.startsWith(bb)) {
          reason = "Similar name";
        }
      }

      // 2. Shared non-generic first word + empty meters on one ("Ramesh" vs "Ramesh Verma")
      if (!reason && ba && bb) {
        const wa = ba.split(" ")[0];
        const wb = bb.split(" ")[0];
        if (wa.length >= 4 && wa === wb && ba !== bb) {
          reason = `Shares "${wa}"`;
        }
      }

      // 3. Same singular role (when auto-merge held back for safety)
      if (!reason) {
        for (const ra of a.roles) {
          const na = normalizeRole(ra);
          if (!SINGULAR_ROLE_RE.test(na)) continue;
          if (b.roles.some(rb => normalizeRole(rb) === na)) {
            reason = `Same role: ${ra}`;
            break;
          }
        }
      }

      if (!reason) continue;
      seen.add(key);
      const keepA = richnessScore(a) >= richnessScore(b);
      const target = keepA ? a : b;
      const source = keepA ? b : a;
      out.push({
        id: `dup_${source.id}_${target.id}`,
        sourceId: source.id,
        sourceName: source.name,
        targetId: target.id,
        targetName: target.name,
        reason,
      });
    }
  }

  return out;
}
