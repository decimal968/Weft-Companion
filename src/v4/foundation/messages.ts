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

export function findFirstHistoryIndex(
  messages: readonly PromptMessage[],
): number {
  for (let index = 0; index < messages.length; index++) {
    const message = messages[index];
    if (message && isStoredHistory(message)) {
      return index;
    }
  }
  return -1;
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

export interface DirectorPlacement {
  role: "system" | "user" | "assistant";
  position: "post_history" | "pre_history" | "prompt_end" | "in_history";
  depth: number;
}

/**
 * Resolves the insertion index using only host-tagged stored history messages.
 * Preset and extension messages never count as turns.
 */
export function resolveDirectorInsertionIndex(
  messages: readonly PromptMessage[],
  placement: DirectorPlacement,
): number {
  if (placement.position === "prompt_end") {
    return messages.length;
  }

  const historyIndices: number[] = [];
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    if (message && isStoredHistory(message)) {
      historyIndices.push(i);
    }
  }

  if (historyIndices.length === 0) {
    return placement.position === "pre_history" ? 0 : messages.length;
  }

  if (placement.position === "pre_history") {
    return historyIndices[0];
  }

  const depth = Number.isFinite(placement.depth)
    ? Math.max(0, Math.floor(placement.depth))
    : 0;

  if (placement.position === "post_history" || depth === 0) {
    return historyIndices[historyIndices.length - 1] + 1;
  }

  return historyIndices[Math.max(0, historyIndices.length - depth)];
}

/**
 * Insert exactly one new director message at the configured placement.
 * When `placement` is omitted, defaults strictly to post_history and does
 * not guess the history boundary when flags are absent (cache-safe contract).
 *
 * Do not modify the input array or existing messages.
 */
export function insertDirectorBlock<
  T extends PromptMessage,
>(
  messages: readonly T[],
  directorText: string,
  placement?: DirectorPlacement,
): DirectorInsertion<T> {
  const text = directorText.trim();

  if (!text) {
    return {
      messages: [...messages],
      inserted: false,
      messageIndex: null,
      breakdown: [],
    };
  }

  let index: number;
  let role: "system" | "user" | "assistant" = "system";

  if (!placement) {
    const boundary = findLastHistoryIndex(messages);
    if (boundary < 0) {
      return {
        messages: [...messages],
        inserted: false,
        messageIndex: null,
        breakdown: [],
      };
    }
    index = boundary + 1;
  } else {
    index = resolveDirectorInsertionIndex(messages, placement);
    role = placement.role;
  }

  const director: PromptMessage = {
    role,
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
