/**
 * Weft Companion v4
 * Pure structured story extraction.
 *
 * No storage writes.
 * No Decision API calls.
 * No NPC progression.
 * No automatic state mutation.
 */

import {
  elements,
  opening,
  trackingSource,
} from "./markup";

import {
  parseBubblePresentation,
  parseScene,
} from "./scene";

import {
  parseRelations,
  parseInnerChatter,
} from "./cast";

import {
  parseWorldState,
} from "./world";

import {
  parseChoiceBlock,
} from "./choices";

export function parseStoryStructure(
  input: string,
) {
  const source = trackingSource(input);

  const bubble = parseBubblePresentation(source);

  const scene = parseScene(source);

  const world = parseWorldState(source);

  const relations = parseRelations(source);

  const chatter = parseInnerChatter(source);

  const choices = parseChoiceBlock(source);

  const warnings = [
    ...(world?.warnings ?? []),
    ...(choices?.warnings ?? []),
  ];

  const trackedBlocks = [
    "scene",
    "Relations",
    "World_State",
    "NPC_Inner_Chatter",
    "choices",
  ];

  for (const tag of trackedBlocks) {
    const found = elements(source, tag);

    if (
      opening(source, tag) &&
      found.length === 0
    ) {
      warnings.push(
        `INCOMPLETE_${tag.toUpperCase()}_BLOCK`,
      );
    }

    if (found.length > 1) {
      warnings.push(
        `MULTIPLE_${tag.toUpperCase()}_BLOCKS`,
      );
    }
  }

  if (scene && !scene.clock) {
    warnings.push("INVALID_SCENE_CLOCK");
  }

  if (scene?.clock && world?.clock) {
    const first = scene.clock;
    const last = world.clock;

    if (
      first.day !== last.day ||
      first.monthIndex !== last.monthIndex ||
      first.weekdayIndex !== last.weekdayIndex ||
      first.minuteOfDay !== last.minuteOfDay
    ) {
      warnings.push("SCENE_WORLD_CLOCK_DIFFERENCE");
    }
  }

  return {
    bubble,
    scene,
    world,
    relations,
    chatter,
    choices,

    clock: world?.clock ?? scene?.clock ?? null,

    location:
      world?.place?.raw ??
      scene?.place ??
      null,

    playerName: world?.player?.name ?? null,

    hasStoryStructure: Boolean(
      scene ||
      world ||
      relations ||
      choices,
    ),

    warnings,
  };
}

export type ParsedStoryStructure =
  ReturnType<typeof parseStoryStructure>;
