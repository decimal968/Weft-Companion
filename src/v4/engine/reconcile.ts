/**
 * Weft Companion v4
 * Unified pure story memory and turn reconciliation engine.
 *
 * Combines Cast, World, RPG, Codex and Communications memory into
 * one deterministic, JSON-serializable state snapshot with idempotent
 * turn application and spoiler-safe public projections.
 *
 * No host APIs, storage writes or Decision calls.
 */

import type { ParsedAction } from "../parsers/actions";
import type { parseWeftTurn } from "../parsers/turn";

import {
  createCastMemory,
  publicCharacterView,
  reconcileCast,
  summarizeCast,
  type CastMemory,
  type CastReconciliationOptions,
} from "./castMemory";

import {
  createWorldMemory,
  publicWorldView,
  reconcileWorld,
  type WorldMemory,
  type WorldReconciliationOptions,
} from "./worldMemory";

import {
  createRpgMemory,
  publicRpgView,
  reconcileRpg,
  type RpgMemory,
  type RpgReconciliationOptions,
} from "./rpgMemory";

import {
  createCodexMemory,
  publicCodexView,
  reconcileCodex,
  type CodexMemory,
  type CodexReconciliationOptions,
} from "./codexMemory";

import {
  createCommunicationsMemory,
  publicCommunicationsView,
  reconcileCommunications,
  type CommunicationsMemory,
  type CommsReconciliationOptions,
} from "./commsMemory";

import type { RelationshipMeter } from "./meters";

export type ParsedWeftTurn = ReturnType<typeof parseWeftTurn>;

export const STORY_MEMORY_VERSION = 1;

export interface ObservedMeterUpdate {
  characterId: string;
  meter: RelationshipMeter;
}

export interface TurnChangeSummary {
  turn: number;
  sourceId: string | null;
  clockChanged: boolean;
  locationChanged: boolean;
  elapsedMinutes: number | null;
  castAdded: string[];
  becamePresent: string[];
  becameOffscreen: string[];
  observedMeters: ObservedMeterUpdate[];
  threadsAdded: string[];
  seedsAdded: string[];
  timersAdded: string[];
  timeskipsAdded: number;
  statusUpdated: boolean;
  newDiscoveries: string[];
  expiredEffects: string[];
  newDiceCount: number;
  newNoticesCount: number;
  newLore: string[];
  newDocuments: number;
  newArtifacts: number;
  phoneMessagesAdded: number;
  discordMessagesAdded: number;
  twitterPostsAdded: number;
  actionCount: number;
  warnings: string[];
}

export interface StoryMemory {
  version: number;
  turn: number;
  lastSourceId: string | null;
  appliedSourceIds: string[];

  cast: CastMemory;
  world: WorldMemory;
  rpg: RpgMemory;
  codex: CodexMemory;
  communications: CommunicationsMemory;

  /** Current turn actions only (bound to latest response). */
  latestActions: ParsedAction[];

  /** Bounded list of per-turn summaries for Home/timeline/diagnostics. */
  turnHistory: TurnChangeSummary[];

  /** Warnings emitted by the most recently applied turn. */
  warnings: string[];
}

export interface StoryReconciliationOptions {
  sourceId?: string | null;
  cast?: CastReconciliationOptions;
  world?: WorldReconciliationOptions;
  rpg?: RpgReconciliationOptions;
  codex?: CodexReconciliationOptions;
  communications?: CommsReconciliationOptions;
  maxTurnHistory?: number;
  maxAppliedSources?: number;
}

export type ReconciliationSkipReason =
  | "INVALID_TURN"
  | "STALE_TURN"
  | "DUPLICATE_SOURCE";

export interface StoryReconciliationResult {
  applied: boolean;
  reason: ReconciliationSkipReason | null;
  state: StoryMemory;
  changes: TurnChangeSummary | null;
  warnings: string[];
}

const DEFAULT_MAX_HISTORY = 60;
const DEFAULT_MAX_SOURCES = 200;

export function createStoryMemory(): StoryMemory {
  return {
    version: STORY_MEMORY_VERSION,
    turn: 0,
    lastSourceId: null,
    appliedSourceIds: [],
    cast: createCastMemory(),
    world: createWorldMemory(),
    rpg: createRpgMemory(),
    codex: createCodexMemory(),
    communications: createCommunicationsMemory(),
    latestActions: [],
    turnHistory: [],
    warnings: [],
  };
}

export function reconcileStoryTurn(
  previous: StoryMemory,
  parsedTurn: ParsedWeftTurn,
  turn: number,
  options: StoryReconciliationOptions = {},
): StoryReconciliationResult {
  if (!Number.isSafeInteger(turn) || turn < 1) {
    return {
      applied: false,
      reason: "INVALID_TURN",
      state: previous,
      changes: null,
      warnings: ["INVALID_TURN"],
    };
  }

  const sourceId = options.sourceId?.trim() || null;

  if (sourceId && previous.appliedSourceIds.includes(sourceId)) {
    return {
      applied: false,
      reason: "DUPLICATE_SOURCE",
      state: previous,
      changes: null,
      warnings: ["DUPLICATE_SOURCE"],
    };
  }

  if (turn <= previous.turn) {
    return {
      applied: false,
      reason: "STALE_TURN",
      state: previous,
      changes: null,
      warnings: ["STALE_TURN"],
    };
  }

  const playerName =
    parsedTurn.playerName ??
    previous.cast.playerName ??
    previous.world.player.name ??
    previous.rpg.name ??
    null;

  const castUpdate = reconcileCast(
    previous.cast,
    parsedTurn.story,
    turn,
    {
      ...options.cast,
      playerName: options.cast?.playerName ?? playerName,
    },
  );

  const worldUpdate = reconcileWorld(
    previous.world,
    parsedTurn.story,
    parsedTurn.rpg.timeskips,
    turn,
    {
      ...options.world,
      playerName: options.world?.playerName ?? playerName,
    },
  );

  const rpgUpdate = reconcileRpg(
    previous.rpg,
    parsedTurn.rpg,
    turn,
    options.rpg,
  );

  const codexUpdate = reconcileCodex(
    previous.codex,
    parsedTurn.codex,
    turn,
    options.codex,
  );

  const commsUpdate = reconcileCommunications(
    previous.communications,
    parsedTurn.communications,
    turn,
    options.communications,
  );

  const warningSet = new Set<string>([
    ...parsedTurn.warnings,
    ...castUpdate.warnings,
    ...worldUpdate.warnings,
    ...rpgUpdate.warnings,
  ]);
  const warnings = [...warningSet];

  const latestActions = parsedTurn.actions.map(action => ({ ...action }));

  const changes: TurnChangeSummary = {
    turn,
    sourceId,
    clockChanged: worldUpdate.clockChanged,
    locationChanged: worldUpdate.locationChanged,
    elapsedMinutes: worldUpdate.elapsedMinutes,
    castAdded: [...castUpdate.added],
    becamePresent: [...castUpdate.becamePresent],
    becameOffscreen: [...castUpdate.becameOffscreen],
    observedMeters: castUpdate.observedMeters.map(item => ({ ...item })),
    threadsAdded: [...worldUpdate.threadsAdded],
    seedsAdded: [...worldUpdate.seedsAdded],
    timersAdded: [...worldUpdate.timersAdded],
    timeskipsAdded: worldUpdate.timeskipsAdded,
    statusUpdated: rpgUpdate.statusUpdated,
    newDiscoveries: [...rpgUpdate.newDiscoveries],
    expiredEffects: [...rpgUpdate.expiredEffects],
    newDiceCount: rpgUpdate.newDiceCount,
    newNoticesCount: rpgUpdate.newNoticesCount,
    newLore: [...codexUpdate.newLore],
    newDocuments: codexUpdate.newDocuments,
    newArtifacts: codexUpdate.newArtifacts,
    phoneMessagesAdded: commsUpdate.phoneMessagesAdded,
    discordMessagesAdded: commsUpdate.discordMessagesAdded,
    twitterPostsAdded: commsUpdate.twitterPostsAdded,
    actionCount: latestActions.length,
    warnings,
  };

  const maxHistory = options.maxTurnHistory ?? DEFAULT_MAX_HISTORY;
  const turnHistory = [...previous.turnHistory, changes];
  const trimmedHistory = turnHistory.length > maxHistory
    ? turnHistory.slice(turnHistory.length - maxHistory)
    : turnHistory;

  const maxSources = options.maxAppliedSources ?? DEFAULT_MAX_SOURCES;
  const nextSources = sourceId
    ? [...previous.appliedSourceIds, sourceId]
    : [...previous.appliedSourceIds];
  const trimmedSources = nextSources.length > maxSources
    ? nextSources.slice(nextSources.length - maxSources)
    : nextSources;

  const state: StoryMemory = {
    version: STORY_MEMORY_VERSION,
    turn,
    lastSourceId: sourceId ?? previous.lastSourceId,
    appliedSourceIds: trimmedSources,
    cast: castUpdate.state,
    world: worldUpdate.state,
    rpg: rpgUpdate.state,
    codex: codexUpdate.state,
    communications: commsUpdate.state,
    latestActions,
    turnHistory: trimmedHistory,
    warnings,
  };

  return {
    applied: true,
    reason: null,
    state,
    changes,
    warnings,
  };
}

export function buildPublicStoryView(state: StoryMemory) {
  return {
    version: state.version,
    turn: state.turn,
    playerName:
      state.cast.playerName ??
      state.world.player.name ??
      state.rpg.name ??
      null,
    castSummary: summarizeCast(state.cast),
    cast: state.cast.characters.map(publicCharacterView),
    world: publicWorldView(state.world),
    rpg: publicRpgView(state.rpg),
    codex: publicCodexView(state.codex),
    communications: publicCommunicationsView(state.communications),
    latestActions: state.latestActions.map(action => ({ ...action })),
    lastTurnChanges:
      state.turnHistory.length > 0
        ? state.turnHistory[state.turnHistory.length - 1]
        : null,
    warnings: [...state.warnings],
  };
}

export type PublicStoryView = ReturnType<typeof buildPublicStoryView>;
