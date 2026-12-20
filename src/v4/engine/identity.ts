/**
 * Weft Companion v4
 * Deterministic character identity helpers.
 *
 * No fuzzy auto-merging.
 * Aliases must be explicitly supplied.
 */

export function characterKey(
  value: string,
): string {
  return value
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function characterName(
  value: string,
): string {
  const name = value.trim().replace(/\s+/g, " ");

  if (!name) {
    throw new Error("Character name cannot be empty");
  }

  return name;
}

export interface CharacterIdentity {
  id: string;
  name: string;
  aliases: string[];
}

export interface IdentityResolution {
  kind: "matched" | "unknown" | "ambiguous";
  id: string | null;
}

export function resolveCharacterIdentity(
  characters: readonly CharacterIdentity[],
  input: string,
): IdentityResolution {
  const key = characterKey(input);

  if (!key) {
    return {
      kind: "unknown",
      id: null,
    };
  }

  const matches = characters.filter(character =>
    characterKey(character.name) === key ||
    character.aliases.some(
      alias => characterKey(alias) === key,
    ),
  );

  if (matches.length === 1) {
    return {
      kind: "matched",
      id: matches[0].id,
    };
  }

  return {
    kind: matches.length > 1
      ? "ambiguous"
      : "unknown",

    id: null,
  };
}

export function mergeDistinctText(
  previous: readonly string[],
  incoming: readonly string[],
): string[] {
  const seen = new Set<string>();

  const result: string[] = [];

  for (const value of [...previous, ...incoming]) {
    const text = value.trim();

    const key = characterKey(text);

    if (!key || seen.has(key)) continue;

    seen.add(key);

    result.push(text);
  }

  return result;
}

export function createCharacterId(
  name: string,
  existing: readonly CharacterIdentity[],
): string {
  const base = `npc:${characterKey(name)}`;

  const used = new Set(
    existing.map(character => character.id),
  );

  if (!used.has(base)) return base;

  let suffix = 2;

  while (used.has(`${base}:${suffix}`)) {
    suffix++;
  }

  return `${base}:${suffix}`;
}
