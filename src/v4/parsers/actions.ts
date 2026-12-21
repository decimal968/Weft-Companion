/**
 * Weft Companion v4
 * Unified story and communication actions.
 *
 * Extraction does not send composer text or roll dice.
 */

import type {
  ChoiceBlock,
} from "./choices";

import type {
  ParsedCommunications,
} from "./communications";

export type ActionSource =
  | "story"
  | "phone"
  | "discord"
  | "twitter";

export interface ParsedAction {
  id: string;
  source: ActionSource;
  index: number;
  text: string;

  kind: string | null;
  heat: number | null;
  stakes: string | null;
  requirement: string | null;
  modifier: number | null;

  context: string | null;

  supportsChoiceDice: boolean;
  needsContextReview: boolean;
}

export function collectActions(
  choices: ChoiceBlock | null,
  communications: ParsedCommunications,
): ParsedAction[] {
  const result: ParsedAction[] = [];

  for (const choice of choices?.choices ?? []) {
    result.push({
      id: `story:${choice.index}`,
      source: "story",
      index: choice.index,
      text: choice.text,
      kind: choice.kind,
      heat: choice.heat,
      stakes: choice.stakes,
      requirement: choice.requirement,
      modifier: choice.modifier,

      context: null,

      supportsChoiceDice:
        choice.modifier !== null,

      needsContextReview: false,
    });
  }

  const phone = communications.phone;

  const contacts = new Set<string>();

  for (const header of phone.headers) {
    if (header.contact) {
      contacts.add(header.contact);
    }
  }

  for (const message of phone.messages) {
    if (message.contact) {
      contacts.add(message.contact);
    }
  }

  const phoneContext = contacts.size === 1
    ? [...contacts][0]
    : null;

  const discord = communications.discord;

  const channel =
    discord.channels.length === 1
      ? discord.channels[0]
      : null;

  const twitter = communications.twitter;

  const groups = [
    {
      source: "phone" as const,

      entries: phone.suggestedReplies,

      context: phoneContext,

      needsReview: contacts.size !== 1,
    },

    {
      source: "discord" as const,

      entries: discord.suggestedReplies,

      context: channel?.name ?? null,

      needsReview:
        discord.channels.length !== 1 ||
        !channel?.name,
    },

    {
      source: "twitter" as const,

      entries: twitter.suggestedActions,

      context:
        twitter.posts.length === 1
          ? twitter.posts[0].handle
          : null,

      needsReview: twitter.posts.length > 1,
    },
  ];

  for (const group of groups) {
    let ordinal = 0;

    for (const entry of group.entries) {
      ordinal++;

      result.push({
        id: `${group.source}:${ordinal}`,
        source: group.source,

        index: entry.index,
        text: entry.text,

        kind: null,
        heat: null,
        stakes: null,
        requirement: null,
        modifier: null,

        context: group.context,

        supportsChoiceDice: false,

        needsContextReview: group.needsReview,
      });
    }
  }

  return result;
}
