/**
 * Weft Companion v4
 * Character identity, presentation and relationship parsing.
 */

import {
  elements,
  fields,
  inlineText,
  lastElement,
  parseInteger,
  parseLineFields,
  uniqueText,
} from "./markup";

export interface MeterReading {
  value: number;
  stage: string | null;
}

export interface CharacterMeters {
  bond: MeterReading | null;
  spark: MeterReading | null;
  heat: MeterReading | null;
}

export interface PlayerSnapshot {
  name: string;
  outfit: string | null;
  position: string | null;
  condition: string | null;
  carry: string | null;
}

export interface PresentCharacter {
  name: string;
  presence: "present";
  mood: string | null;
  thought: string | null;
  outfit: string | null;
  position: string | null;
  want: string | null;
  secret: string | null;
  meters: CharacterMeters;
}

export interface OffscreenCharacter {
  name: string;
  presence: "offscreen";
  activity: string;
  meters: CharacterMeters;
}

export interface AddressEntry {
  speaker: string;
  term: string;
}

export interface RelationshipProfile {
  name: string;
  roles: string[];
  addresses: AddressEntry[];
  rawAddresses: string[];
}

export interface RelationBlock {
  mode: string | null;
  profiles: RelationshipProfile[];
}

export interface InnerThought {
  name: string;
  thought: string;
}

function text(
  value: string | undefined,
): string | null {
  return value ? inlineText(value) || null : null;
}

export function parseMeter(
  raw: string | null | undefined,
): MeterReading | null {
  if (!raw) return null;

  const match =
    /^\s*(\d{1,3})(?:\s*\/\s*100)?(?:\s*\|\s*(.+))?\s*$/
      .exec(raw);

  if (!match) return null;

  const value = parseInteger(match[1], 0, 100);

  if (value === null) return null;

  return {
    value,
    stage: text(match[2]),
  };
}

export function parsePlayer(
  body: string,
): PlayerSnapshot | null {
  const data = parseLineFields(body);

  const name = text(data.name);

  if (!name) return null;

  return {
    name,
    outfit: text(data.outfit),
    position: text(data.pos ?? data.position),
    condition: text(data.cond ?? data.condition),
    carry: text(data.carry),
  };
}

export function parsePresentCharacter(
  body: string,
): PresentCharacter | null {
  const data = parseLineFields(body);

  const name = text(data.name);

  if (!name) return null;

  return {
    name,
    presence: "present",
    mood: text(data.mood),
    thought: text(data.think ?? data.thought),
    outfit: text(data.outfit),
    position: text(data.pos ?? data.position),
    want: text(data.want),
    secret: text(data.secret),

    meters: {
      bond: parseMeter(data.bond),
      spark: parseMeter(data.spark),
      heat: parseMeter(data.heat),
    },
  };
}

export function parseOffscreenCharacter(
  body: string,
): OffscreenCharacter | null {
  const raw = inlineText(body);

  const separator = raw.indexOf(":");

  if (separator <= 0) return null;

  const name = raw.slice(0, separator).trim();

  if (!name) return null;

  const remainder = raw.slice(separator + 1).trim();

  const chunks = remainder
    .split("|")
    .map(inlineText);

  const meters: CharacterMeters = {
    bond: null,
    spark: null,
    heat: null,
  };

  const activity: string[] = [];

  for (const chunk of chunks) {
    const match =
      /^(bond|spark|heat)\s*:?\s*(\d{1,3})(?:\s*\/\s*100)?(?:\s*\(([^)]+)\)|\s+([A-Za-z][A-Za-z ]*))?$/i
        .exec(chunk);

    if (match) {
      const key = match[1].toLowerCase() as
        keyof CharacterMeters;

      const stage = (match[3] ?? match[4] ?? "").trim();
      meters[key] = parseMeter(
        stage ? `${match[2]} | ${stage}` : match[2],
      );

      continue;
    }

    if (chunk) activity.push(chunk);
  }

  return {
    name,
    presence: "offscreen",
    activity: activity.join(" | "),
    meters,
  };
}

export function parseAddressEntries(
  raw: string,
): AddressEntry[] {
  const result: AddressEntry[] = [];

  for (const part of raw.split("|")) {
    const separator = part.indexOf(":");

    if (separator <= 0) continue;

    const speaker = inlineText(
      part.slice(0, separator),
    );

    const term = inlineText(
      part.slice(separator + 1),
    );

    if (!speaker || !term) continue;

    result.push({
      speaker,
      term,
    });
  }

  return result;
}

export function parseRelations(
  input: string,
): RelationBlock | null {
  const block = lastElement(input, "Relations");

  if (!block) return null;

  const profiles: RelationshipProfile[] = [];

  for (const profile of elements(block.body, "rp")) {
    const name = text(profile.attributes.n);

    if (!name) continue;

    const addresses = fields(profile.body, "ra");

    profiles.push({
      name,
      roles: uniqueText(fields(profile.body, "rr")),
      addresses: addresses.flatMap(
        parseAddressEntries,
      ),
      rawAddresses: addresses,
    });
  }

  return {
    mode: block.attributes.st || block.attributes.mode || null,
    profiles,
  };
}

export function parseInnerChatter(
  input: string,
): InnerThought[] {
  const block = lastElement(
    input,
    "NPC_Inner_Chatter",
  );

  if (!block) return [];

  const thoughts: InnerThought[] = [];

  for (const raw of block.body.split(/\r?\n/)) {
    const line = raw.trim();

    if (!line) continue;

    const separator = line.indexOf(":");

    if (separator <= 0) {
      const previous = thoughts[thoughts.length - 1];

      if (previous) {
        previous.thought = inlineText(
          `${previous.thought} ${line}`,
        );
      }

      continue;
    }

    const name = inlineText(
      line.slice(0, separator),
    );

    const thought = inlineText(
      line.slice(separator + 1),
    );

    if (name && thought) {
      thoughts.push({
        name,
        thought,
      });
    }
  }

  return thoughts;
}
