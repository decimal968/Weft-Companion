/**
 * Weft Companion v4
 * Chat history selection and cache-safe insertion.
 */

import {
  isRecord,
  nonEmptyString,
} from "./common";

export interface PromptMessage {
  role: "system" | "user" | "assistant";
  content: unknown;
  __isChatHistory?: boolean;
  __isWorldInfoEntry?: boolean;
  sourceMessageId?: string;
  sourceIndexInChat?: number;
}

export type GenerationKind =
  | "normal"
  | "continue"
  | "regenerate"
  | "swipe"
  | "impersonate"
  | "quiet";

export function isStoryGeneration(
  kind: unknown,
): boolean {
  return (
    kind === "normal" ||
    kind === "continue" ||
    kind === "regenerate" ||
    kind === "swipe"
  );
}

export function extractMessageText(
  content: unknown,
): string {
  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) return "";

  const fragments: string[] = [];

  for (const part of content) {
    if (!isRecord(part)) continue;

    if (
      part.type === "text" &&
      typeof part.text === "string"
    ) {
      fragments.push(part.text);
    }
  }

  return fragments.join("\n");
}

export function isStoredHistory(
  message: PromptMessage,
): boolean {
  return (
    message.__isChatHistory === true &&
    message.__isWorldInfoEntry !== true
  );
}

export function findLastHistoryIndex(
  messages: readonly PromptMessage[],
): number {
  for (
    let index = messages.length - 1;
    index >= 0;
    index--
  ) {
    const message = messages[index];

    if (message && isStoredHistory(message)) {
      return index;
    }
  }

  return -1;
}

export function findLatestUserInput<
  T extends PromptMessage,
>(
  messages: readonly T[],
): T | null {
  for (
    let index = messages.length - 1;
    index >= 0;
    index--
  ) {
    const message = messages[index];

    if (
      message &&
      message.role === "user" &&
      isStoredHistory(message)
    ) {
      return message;
    }
  }

  return null;
}

export interface HistoryEntry {
  role: "user" | "assistant";
  text: string;
  messageId?: string;
  index?: number;
}

export function collectStoryHistory(
  messages: readonly PromptMessage[],
  maximumEntries = 6,
  maximumCharacters = 5000,
): HistoryEntry[] {
  if (
    !Number.isFinite(maximumEntries) ||
    !Number.isFinite(maximumCharacters)
  ) {
    return [];
  }

  const limit = Math.max(
    0,
    Math.floor(maximumEntries),
  );

  let remaining = Math.max(
    0,
    Math.floor(maximumCharacters),
  );

  const result: HistoryEntry[] = [];

  for (
    let index = messages.length - 1;
    index >= 0 &&
    result.length < limit &&
    remaining > 0;
    index--
  ) {
    const message = messages[index];

    if (
      !message ||
      !isStoredHistory(message) ||
      message.role === "system"
    ) {
      continue;
    }

    const text = extractMessageText(
      message.content,
    ).trim();

    if (!text) continue;

    const fragment = text.length > remaining
      ? text.slice(-remaining)
      : text;

    remaining -= fragment.length;

    result.push({
      role: message.role,
      text: fragment,
      messageId:
        nonEmptyString(message.sourceMessageId)
        ?? undefined,
      index: message.sourceIndexInChat,
    });
  }

  return result.reverse();
}

export interface DirectorInsertion<
  T extends PromptMessage,
> {
  messages: Array<T | PromptMessage>;
  inserted: boolean;
  messageIndex: number | null;
  breakdown: Array<{
    messageIndex: number;
    name: string;
  }>;
}

/**
 * Insert exactly one new director message immediately
 * after the last stored history message.
 *
 * Do not modify the input array or existing messages.
 * Do not guess the history boundary when flags are absent.
 */
export function insertDirectorBlock<
  T extends PromptMessage,
>(
  messages: readonly T[],
  directorText: string,
): DirectorInsertion<T> {
  const text = directorText.trim();

  const boundary = findLastHistoryIndex(messages);

  if (!text || boundary < 0) {
    return {
      messages: [...messages],
      inserted: false,
      messageIndex: null,
      breakdown: [],
    };
  }

  const index = boundary + 1;

  const director: PromptMessage = {
    role: "system",
    content: text,
  };

  return {
    messages: [
      ...messages.slice(0, index),
      director,
      ...messages.slice(index),
    ],
    inserted: true,
    messageIndex: index,
    breakdown: [
      {
        messageIndex: index,
        name: "Weft Companion Director",
      },
    ],
  };
}
