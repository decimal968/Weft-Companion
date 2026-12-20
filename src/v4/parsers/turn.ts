/**
 * Weft Companion v4
 *
 * Main pure turn extraction entry point.
 *
 * One input message -> one structured result.
 *
 * This layer does not write storage, resolve rolls,
 * send messages, change presets or call Decisions.
 */

import {
  trackingSource,
} from "./markup";

import {
  removeBracketBlocks,
} from "./brackets";

import {
  DOCUMENT_TAGS,
  parseCodexStructure,
} from "./codex";

import {
  COMMUNICATION_TAGS,
  parseCommunications,
} from "./communications";

import {
  parseStoryStructure,
} from "./story";

import {
  parseRpgStructure,
} from "./events";

import {
  collectActions,
} from "./actions";

export function parseWeftTurn(
  input: string,
) {
  const tracking = trackingSource(input);

  // Generated documents and supported communication
  // bodies are not authoritative tracker sources.
  const storySource = removeBracketBlocks(
    tracking,
    [
      ...DOCUMENT_TAGS,
      ...COMMUNICATION_TAGS,
    ],
  );

  const story = parseStoryStructure(storySource);

  const rpg = parseRpgStructure(storySource);

  const codex = parseCodexStructure(input);

  const communications = parseCommunications(input);

  const actions = collectActions(
    story.choices,
    communications,
  );

  const warnings = new Set<string>([
    ...story.warnings,
    ...rpg.warnings,
    ...communications.warnings,
  ]);

  const playerName =
    story.playerName ??
    rpg.status?.name ??
    null;

  if (
    story.playerName &&
    rpg.status?.name &&
    story.playerName.trim().toLowerCase() !==
      rpg.status.name.trim().toLowerCase()
  ) {
    warnings.add("PLAYER_IDENTITY_CONFLICT");
  }

  const hasCommunications = Boolean(
    communications.phone.headers.length ||
    communications.phone.messages.length ||
    communications.discord.channels.length ||
    communications.discord.messages.length ||
    communications.twitter.posts.length ||
    actions.some(action => action.source !== "story"),
  );

  const hasCodex = Boolean(
    codex.lore.length ||
    codex.documents.length ||
    codex.artifacts.length ||
    rpg.items.length,
  );

  const hasRpg = Boolean(
    rpg.status ||
    rpg.dice.length ||
    rpg.notices.length ||
    rpg.timeskips.length,
  );

  const hasStructure = Boolean(
    story.hasStoryStructure ||
    hasCommunications ||
    hasCodex ||
    hasRpg,
  );

  return {
    playerName,

    clock: story.clock,
    location: story.location,

    story,
    rpg,
    codex,
    communications,
    actions,

    hasStructure,
    hasCommunications,
    hasCodex,
    hasRpg,

    warnings: [...warnings],
  };
}

export type ParsedWeftTurn =
  ReturnType<typeof parseWeftTurn>;
