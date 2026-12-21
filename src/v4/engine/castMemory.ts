/**
 * Weft Companion v4
 * Persistent-ready character reconciliation.
 *
 * All updates are pure.
 * No host APIs, storage writes or Decision calls.
 */

import type {
  ParsedStoryStructure,
} from "../parsers/story";

import {
  characterKey,
  characterName,
  createCharacterId,
  mergeDistinctText,
  resolveCharacterIdentity,
  type CharacterIdentity,
} from "./identity";

import {
  createRememberedMeter,
  emptyMeterMemory,
  isValidMeterValue,
  RELATIONSHIP_METERS,
  type MeterMemory,
  type RelationshipMeter,
} from "./meters";

export type CharacterPresence =
  | "present"
  | "offscreen"
  | "unknown";

export const CHARACTER_LOCKS = [
  "name",
  "roles",
  "addresses",
  "presence",
  "bond",
  "spark",
  "heat",
  "mood",
  "outfit",
  "position",
  "want",
  "thought",
  "secret",
  "activity",
] as const;

export type CharacterLock =
  typeof CHARACTER_LOCKS[number];

export type CharacterLockMap =
  Partial<Record<CharacterLock, boolean>>;

export interface RememberedAddress {
  speaker: string;
  term: string;
}

export interface CharacterMemory extends CharacterIdentity {
  roles: string[];

  addresses: RememberedAddress[];

  rawAddresses: string[];

  presence: CharacterPresence;

  mood: string | null;

  outfit: string | null;

  position: string | null;

  want: string | null;

  thought: string | null;

  secret: string | null;

  activity: string | null;

  meters: MeterMemory;

  locks: CharacterLockMap;

  pinned: boolean;

  manual: boolean;

  firstSeenTurn: number;

  lastUpdatedTurn: number;

  lastPresentTurn: number | null;

  lastOffscreenTurn: number | null;
}

export interface CastMemory {
  turn: number;

  playerName: string | null;

  playerAddresses: RememberedAddress[];

  characters: CharacterMemory[];
}

export interface CastUpdate {
  state: CastMemory;

  added: string[];

  becamePresent: string[];

  becameOffscreen: string[];

  observedMeters: {
    characterId: string;
    meter: RelationshipMeter;
  }[];

  warnings: string[];
}

export function createCastMemory(): CastMemory {
  return {
    turn: 0,
    playerName: null,
    playerAddresses: [],
    characters: [],
  };
}

export function createCharacterMemory(
  name: string,
  turn: number,
  existing: readonly CharacterIdentity[] = [],
): CharacterMemory {
  const normalized = characterName(name);

  return {
    id: createCharacterId(normalized, existing),
    name: normalized,
    aliases: [],

    roles: [],
    addresses: [],
    rawAddresses: [],

    presence: "unknown",

    mood: null,
    outfit: null,
    position: null,
    want: null,
    thought: null,
    secret: null,
    activity: null,

    meters: emptyMeterMemory(),
    locks: {},

    pinned: false,
    manual: false,

    firstSeenTurn: turn,
    lastUpdatedTurn: turn,

    lastPresentTurn: null,
    lastOffscreenTurn: null,
  };
}

function cloneCharacter(
  character: CharacterMemory,
): CharacterMemory {
  return {
    ...character,

    aliases: [...character.aliases],
    roles: [...character.roles],

    addresses: character.addresses.map(
      address => ({ ...address }),
    ),

    rawAddresses: [...character.rawAddresses],

    locks: { ...character.locks },

    meters: {
      bond: character.meters.bond
        ? { ...character.meters.bond }
        : null,

      spark: character.meters.spark
        ? { ...character.meters.spark }
        : null,

      heat: character.meters.heat
        ? { ...character.meters.heat }
        : null,
    },
  };
}

function cloneCast(
  previous: CastMemory,
): CastMemory {
  return {
    ...previous,

    playerAddresses: previous.playerAddresses.map(
      address => ({ ...address }),
    ),

    characters: previous.characters.map(
      cloneCharacter,
    ),
  };
}

function mergeAddresses(
  previous: readonly RememberedAddress[],
  incoming: readonly RememberedAddress[],
): RememberedAddress[] {
  const result = previous.map(
    address => ({ ...address }),
  );

  for (const address of incoming) {
    if (!address.speaker.trim() || !address.term.trim()) {
      continue;
    }

    const index = result.findIndex(
      entry =>
        characterKey(entry.speaker) ===
        characterKey(address.speaker),
    );

    const updated = {
      speaker: address.speaker.trim(),
      term: address.term.trim(),
    };

    if (index === -1) {
      result.push(updated);
    } else {
      result[index] = updated;
    }
  }

  return result;
}

function updateText(
  character: CharacterMemory,

  field:
    | "mood"
    | "outfit"
    | "position"
    | "want"
    | "thought"
    | "secret"
    | "activity",

  value: string | null | undefined,
): void {
  if (character.locks[field]) return;

  const text = value?.trim();

  if (text) {
    character[field] = text;
  }
}

export interface CastReconciliationOptions {
  playerName?: string | null;

  /**
   * Enable only when the caller knows the World State
   * contains a complete physical-presence snapshot.
   */
  completePresenceSnapshot?: boolean;
}

export function reconcileCast(
  previous: CastMemory,
  story: ParsedStoryStructure,
  turn: number,
  options: CastReconciliationOptions = {},
): CastUpdate {
  if (
    !Number.isSafeInteger(turn) ||
    turn <= previous.turn
  ) {
    throw new RangeError(
      "Cast reconciliation requires a newer turn",
    );
  }

  const state = cloneCast(previous);

  state.turn = turn;

  const warnings = new Set<string>();

  const added: string[] = [];

  const observedMeters: CastUpdate["observedMeters"] = [];

  const world = story.world;

  const reportedPlayer =
    story.playerName ??
    options.playerName ??
    null;

  if (
    state.playerName &&
    reportedPlayer &&
    characterKey(state.playerName) !==
      characterKey(reportedPlayer)
  ) {
    warnings.add("PLAYER_NAME_CHANGED");
  }

  state.playerName =
    reportedPlayer ??
    state.playerName;

  const playerKey = state.playerName
    ? characterKey(state.playerName)
    : null;

  const isPlayer = (name: string): boolean => {
    const key = characterKey(name);

    return Boolean(
      key === "you" ||
      key === "{{user}}" ||
      (playerKey && key === playerKey),
    );
  };

  // Remove an accidentally inferred player profile once
  // the actual player identity becomes available.
  state.characters = state.characters.filter(character => {
    if (!isPlayer(character.name)) return true;

    if (character.manual) {
      warnings.add("MANUAL_CHARACTER_PLAYER_CONFLICT");
      return true;
    }

    state.playerAddresses = mergeAddresses(
      state.playerAddresses,
      character.addresses,
    );

    warnings.add("PLAYER_PROFILE_RECLASSIFIED");

    return false;
  });

  const obtain = (
    name: string,
  ): CharacterMemory | null => {
    if (!name.trim() || isPlayer(name)) return null;

    const resolution = resolveCharacterIdentity(
      state.characters,
      name,
    );

    if (resolution.kind === "ambiguous") {
      warnings.add("AMBIGUOUS_CHARACTER_IDENTITY");
      return null;
    }

    if (resolution.id) {
      return state.characters.find(
        character => character.id === resolution.id,
      ) ?? null;
    }

    const character = createCharacterMemory(
      name,
      turn,
      state.characters,
    );

    state.characters.push(character);

    added.push(character.id);

    return character;
  };

  for (const profile of story.relations?.profiles ?? []) {
    if (isPlayer(profile.name)) {
      state.playerAddresses = mergeAddresses(
        state.playerAddresses,
        profile.addresses,
      );

      continue;
    }

    const character = obtain(profile.name);

    if (!character) continue;

    character.lastUpdatedTurn = turn;

    if (!character.locks.roles) {
      character.roles = mergeDistinctText(
        character.roles,
        profile.roles,
      );
    }

    if (!character.locks.addresses) {
      character.addresses = mergeAddresses(
        character.addresses,
        profile.addresses,
      );

      character.rawAddresses = mergeDistinctText(
        character.rawAddresses,
        profile.rawAddresses,
      );
    }
  }

  const reportedPresence = new Set<string>();
  const presentIds = new Set<string>();

  const applyMeters = (
    character: CharacterMemory,

    incoming: Partial<Record<
      RelationshipMeter,
      { value: number; stage: string | null } | null
    >>,
  ): void => {
    for (const meter of RELATIONSHIP_METERS) {
      const reading = incoming[meter];

      if (!reading) continue;

      if (!isValidMeterValue(reading.value)) {
        warnings.add("INVALID_REPORTED_METER");
        continue;
      }

      observedMeters.push({
        characterId: character.id,
        meter,
      });

      if (character.locks[meter]) continue;

      const remembered = createRememberedMeter(
        meter,
        reading.value,
        "weft",
        turn,
        reading.stage,
      );

      if (
        reading.stage &&
        characterKey(reading.stage) !==
          characterKey(remembered.stage)
      ) {
        warnings.add("REPORTED_METER_STAGE_MISMATCH");
      }

      character.meters[meter] = remembered;
    }
  };

  for (const npc of world?.present ?? []) {
    const character = obtain(npc.name);

    if (!character) continue;

    reportedPresence.add(character.id);
    presentIds.add(character.id);

    character.lastUpdatedTurn = turn;

    if (!character.locks.presence) {
      character.presence = "present";
      character.lastPresentTurn = turn;
    }

    updateText(character, "mood", npc.mood);
    updateText(character, "outfit", npc.outfit);
    updateText(character, "position", npc.position);
    updateText(character, "want", npc.want);
    updateText(character, "thought", npc.thought);
    updateText(character, "secret", npc.secret);

    applyMeters(character, npc.meters);
  }

  for (const npc of world?.offscreen ?? []) {
    const character = obtain(npc.name);

    if (!character) continue;

    if (presentIds.has(character.id)) {
      warnings.add("CONFLICTING_PHYSICAL_PRESENCE");
      continue;
    }

    reportedPresence.add(character.id);

    character.lastUpdatedTurn = turn;

    if (!character.locks.presence) {
      character.presence = "offscreen";
      character.lastOffscreenTurn = turn;
    }

    updateText(
      character,
      "activity",
      npc.activity,
    );

    applyMeters(character, npc.meters);
  }

  if (world && options.completePresenceSnapshot) {
    for (const character of state.characters) {
      if (
        character.locks.presence ||
        reportedPresence.has(character.id)
      ) {
        continue;
      }

      // Absence is not proof of an offscreen location.
      character.presence = "unknown";
    }
  }

  // Chatter is private memory, not physical presence.
  // Do not create a new NPC from chatter alone.
  for (const entry of story.chatter ?? []) {
    if (isPlayer(entry.name)) continue;

    const identity = resolveCharacterIdentity(
      state.characters,
      entry.name,
    );

    if (identity.kind !== "matched") continue;

    const character = state.characters.find(
      item => item.id === identity.id,
    );

    if (!character) continue;

    updateText(character, "thought", entry.thought);

    character.lastUpdatedTurn = turn;
  }

  const previousPresence = new Map(
    previous.characters.map(
      character => [character.id, character.presence],
    ),
  );

  const becamePresent = state.characters
    .filter(character =>
      character.presence === "present" &&
      previousPresence.get(character.id) !== "present"
    )
    .map(character => character.id);

  const becameOffscreen = state.characters
    .filter(character =>
      character.presence === "offscreen" &&
      previousPresence.get(character.id) !== "offscreen"
    )
    .map(character => character.id);

  return {
    state,
    added,
    becamePresent,
    becameOffscreen,
    observedMeters,
    warnings: [...warnings],
  };
}

export interface ManualCharacterPatch {
  name?: string;

  aliases?: string[];

  roles?: string[];

  addresses?: RememberedAddress[];

  presence?: CharacterPresence;

  mood?: string | null;

  outfit?: string | null;

  position?: string | null;

  want?: string | null;

  thought?: string | null;

  secret?: string | null;

  activity?: string | null;

  pinned?: boolean;

  locks?: CharacterLockMap;

  meters?: Partial<Record<
    RelationshipMeter,
    number | null
  >>;
}

export function addManualCharacter(
  previous: CastMemory,
  name: string,
): CastMemory {
  const normalized = characterName(name);

  const key = characterKey(normalized);

  if (
    key === "you" ||
    key === "{{user}}" ||
    (
      previous.playerName &&
      characterKey(previous.playerName) === key
    )
  ) {
    throw new Error("Cannot add player as NPC");
  }

  const resolution = resolveCharacterIdentity(
    previous.characters,
    normalized,
  );

  if (resolution.kind !== "unknown") {
    throw new Error("Character identity already exists");
  }

  const state = cloneCast(previous);

  const character = createCharacterMemory(
    normalized,
    state.turn,
    state.characters,
  );

  character.manual = true;

  state.characters.push(character);

  return state;
}

export function editManualCharacter(
  previous: CastMemory,
  id: string,
  patch: ManualCharacterPatch,
): CastMemory {
  const state = cloneCast(previous);

  const character = state.characters.find(
    item => item.id === id,
  );

  if (!character) {
    throw new Error("Unknown character");
  }

  const otherCharacters = state.characters.filter(
    item => item.id !== id,
  );

  const nextName = patch.name !== undefined
    ? characterName(patch.name)
    : character.name;

  const oldName = character.name;

  let aliases = patch.aliases !== undefined
    ? mergeDistinctText([], patch.aliases)
    : [...character.aliases];

  if (characterKey(nextName) !== characterKey(oldName)) {
    aliases = mergeDistinctText(aliases, [oldName]);
  }

  aliases = aliases.filter(
    alias => characterKey(alias) !== characterKey(nextName),
  );

  for (const value of [nextName, ...aliases]) {
    const key = characterKey(value);

    if (
      key === "you" ||
      key === "{{user}}" ||
      (
        state.playerName &&
        key === characterKey(state.playerName)
      )
    ) {
      throw new Error("Character identity conflicts with player");
    }

    const resolution = resolveCharacterIdentity(
      otherCharacters,
      value,
    );

    if (resolution.kind !== "unknown") {
      throw new Error("Character identity conflict");
    }
  }

  character.name = nextName;
  character.aliases = aliases;

  if (patch.roles !== undefined) {
    character.roles = mergeDistinctText(
      [],
      patch.roles,
    );
  }

  if (patch.addresses !== undefined) {
    character.addresses = mergeAddresses(
      [],
      patch.addresses,
    );

    character.rawAddresses = [];
  }

  if (patch.presence !== undefined) {
    if (
      patch.presence !== "present" &&
      patch.presence !== "offscreen" &&
      patch.presence !== "unknown"
    ) {
      throw new Error("Invalid character presence");
    }

    character.presence = patch.presence;

    if (patch.presence === "present") {
      character.lastPresentTurn = state.turn;
    }

    if (patch.presence === "offscreen") {
      character.lastOffscreenTurn = state.turn;
    }
  }

  const fields = [
    "mood",
    "outfit",
    "position",
    "want",
    "thought",
    "secret",
    "activity",
  ] as const;

  for (const field of fields) {
    const value = patch[field];

    if (value !== undefined) {
      character[field] = value?.trim() || null;
    }
  }

  if (patch.pinned !== undefined) {
    character.pinned = patch.pinned;
  }

  if (patch.locks !== undefined) {
    for (const lock of CHARACTER_LOCKS) {
      const value = patch.locks[lock];

      if (typeof value === "boolean") {
        character.locks[lock] = value;
      }
    }
  }

  if (patch.meters) {
    for (const meter of RELATIONSHIP_METERS) {
      const value = patch.meters[meter];

      if (value === undefined) continue;

      if (value === null) {
        character.meters[meter] = null;
      } else {
        const rounded = Math.round(Number(value));
        if (!Number.isFinite(rounded)) {
          throw new RangeError("Invalid relationship meter");
        }
        character.meters[meter] = createRememberedMeter(
          meter,
          rounded,
          "manual",
          state.turn,
        );
      }
    }
  }

  character.manual = true;

  character.lastUpdatedTurn = state.turn;

  return state;
}

export function deleteCharacter(
  previous: CastMemory,
  id: string,
): CastMemory {
  const state = cloneCast(previous);
  const idx = state.characters.findIndex(character => character.id === id);
  if (idx < 0) {
    throw new Error(`Character not found: ${id}`);
  }
  state.characters.splice(idx, 1);
  return state;
}

export function summarizeCast(
  state: CastMemory,
) {
  const present = state.characters.filter(
    character => character.presence === "present",
  );

  const offscreen = state.characters.filter(
    character => character.presence === "offscreen",
  );

  const unknown = state.characters.filter(
    character => character.presence === "unknown",
  );

  return {
    total: state.characters.length,
    present: present.length,
    offscreen: offscreen.length,
    unknown: unknown.length,

    pinned: state.characters.filter(
      character => character.pinned,
    ).length,
  };
}

/**
 * Safe default projection for presentation.
 * No thought, secret or private desire fields.
 *
 * This is not a substitute for a full character
 * knowledge/visibility policy.
 */
export function publicCharacterView(
  character: CharacterMemory,
) {
  const copy = cloneCharacter(character);

  return {
    id: copy.id,

    name: copy.name,

    aliases: copy.aliases,

    roles: copy.roles,

    addresses: copy.addresses,

    presence: copy.presence,

    mood: copy.mood,

    outfit: copy.outfit,

    position: copy.position,

    meters: copy.meters,

    pinned: copy.pinned,

    firstSeenTurn: copy.firstSeenTurn,

    lastUpdatedTurn: copy.lastUpdatedTurn,

    lastPresentTurn: copy.lastPresentTurn,

    lastOffscreenTurn: copy.lastOffscreenTurn,
  };
}

export type PublicCharacterView =
  ReturnType<typeof publicCharacterView>;
