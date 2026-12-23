/**
 * Weft Companion v4
 * Preset <-> Companion handoffs: the director slot, movable preset modules,
 * OOC detection and choice tags.
 *
 * Lumiverse resolves macros and prompt-target regexes during assembly, before
 * interceptors run. Everything here works on that assembled prompt and never
 * touches stored chat history.
 */

import {
  extractMessageText,
  findLastHistoryIndex,
  isStoredHistory,
  type PromptMessage,
} from "../foundation/messages";

/** What {{weft_director}} resolves to. The interceptor swaps it for the real block. */
export const DIRECTOR_SLOT = "⟦weft:director⟧";

/** Also matches the raw macro, which passes through as text if registration ever fails. */
const SLOT_SOURCE = "⟦weft:director⟧|\\{\\{\\s*weft_director\\s*\\}\\}";

/** Same pattern as the preset's Closing Contract, plus the spelled-out form. */
const OOC_RE = /^\s*(?:\(\(|[(\[<*_\s]*ooc\b|out[- ]of[- ]character)/i;

export function isOocText(text: string): boolean {
  return OOC_RE.test(text);
}

export function findChoiceTag(text: string): string | null {
  let kind: string | null = null;
  for (const match of text.matchAll(/\[roll\s*:\s*([a-z]+)\s*\]/gi)) kind = match[1].toLowerCase();
  return kind;
}

function mapText<T extends PromptMessage>(message: T, fn: (text: string) => string): T {
  if (typeof message.content === "string") {
    const next = fn(message.content);
    return next === message.content ? message : { ...message, content: next };
  }
  if (!Array.isArray(message.content)) return message;
  let changed = false;
  const parts = message.content.map((part: unknown) => {
    const rec = part as { type?: unknown; text?: unknown };
    if (!rec || rec.type !== "text" || typeof rec.text !== "string") return part;
    const next = fn(rec.text);
    if (next !== rec.text) changed = true;
    return { ...rec, text: next };
  });
  return changed ? { ...message, content: parts } : message;
}

/** Replace the first slot with `text` and clear any others. Null when there is no slot. */
export function fillDirectorSlot<T extends PromptMessage>(
  messages: readonly T[],
  text: string,
): { messages: T[]; index: number } | null {
  let index = -1;
  const out = messages.map((message, i) => {
    if (isStoredHistory(message)) return message;
    return mapText(message, body =>
      body.replace(new RegExp(SLOT_SOURCE, "g"), () => {
        if (index >= 0) return "";
        index = i;
        return text;
      }),
    );
  });
  return index >= 0 ? { messages: out, index } : null;
}

/** Remove unused slots. Lumiverse drops any message this leaves empty. */
export function stripDirectorSlot<T extends PromptMessage>(messages: readonly T[]): T[] {
  return messages.map(message =>
    isStoredHistory(message)
      ? message
      : mapText(message, body => body.replace(new RegExp(SLOT_SOURCE, "g"), "")),
  );
}

export type MovableModule = "intimate" | "social";

const MARKER_SOURCE = "<!--wc:move:(intimate|social)-->([\\s\\S]*?)<!--/wc:move:\\1-->";

/**
 * Cut the preset's marked modules out of the static prompt, keeping their full
 * text. They are always cut (so the cached prefix stays identical from turn to
 * turn) and pasted back after history only when the scene calls for them.
 */
export function extractMovableModules<T extends PromptMessage>(
  messages: readonly T[],
): { messages: T[]; modules: Partial<Record<MovableModule, string>> } {
  const modules: Partial<Record<MovableModule, string>> = {};
  const out = messages.map(message => {
    if (isStoredHistory(message)) return message;
    return mapText(message, body =>
      body.replace(new RegExp(MARKER_SOURCE, "g"), (_all, name: MovableModule, inner: string) => {
        const text = inner.trim();
        if (text) modules[name] = modules[name] ? `${modules[name]}\n\n${text}` : text;
        return "";
      }),
    );
  });
  return { messages: out, modules };
}

export function insertAfterHistory<T extends PromptMessage>(messages: readonly T[], text: string): T[] {
  const last = findLastHistoryIndex(messages);
  const at = last >= 0 ? last + 1 : messages.length;
  const block = { role: "system", content: text } as T;
  return [...messages.slice(0, at), block, ...messages.slice(at)];
}

const SOCIAL_CUE =
  /\b(discord|twitter|tweets?|instagram|insta|tumblr|reblogs?|twitch|live ?stream|stories|posts?|posted|dms?)\b|\[\/?(?:dc|ig|tw|tb)[a-z]*\]/i;

/**
 * Which moved modules this turn needs. Deliberately biased toward including:
 * a module is left out only when the Decision model confidently read the scene
 * as something else and nothing else points to it.
 */
export function neededModules(input: {
  sceneMode: string | null;
  sceneConfidence: number | null;
  minConfidence: number;
  intimacyProbability: number | null;
  intimacyTurnCount: number;
  recentText: string;
}): Record<MovableModule, boolean> {
  const unsure =
    !input.sceneMode ||
    (input.sceneConfidence !== null && input.sceneConfidence < input.minConfidence);
  return {
    intimate:
      unsure ||
      input.sceneMode === "intimate" ||
      (input.intimacyProbability ?? 0) >= 0.5 ||
      input.intimacyTurnCount > 0,
    social: unsure || input.sceneMode === "social_media" || SOCIAL_CUE.test(input.recentText),
  };
}

export function latestAssistantText(messages: readonly PromptMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    if (message.role === "assistant" && isStoredHistory(message)) return extractMessageText(message.content);
  }
  return "";
}
