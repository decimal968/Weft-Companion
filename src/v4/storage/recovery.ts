/**
 * Weft Companion v4
 * Deterministic existing-chat recovery (quick, recent, full, selective).
 * Reads only the active swipe of assistant messages.
 * Zero Decision calls. Never edits stored messages.
 */

import { parseWeftTurn } from "../parsers/turn";
import {
  createStoryMemory,
  reconcileStoryTurn,
  type StoryMemory,
} from "../engine/reconcile";
import type { SpindleChatMessage } from "../runtime/hostTypes";

export type RecoveryMode = "quick" | "recent" | "full" | "selective";

export interface RecoveryOptions {
  mode: RecoveryMode;
  /** Number of trailing assistant messages for 'recent' (default 12) or 'quick' (default 4). */
  limit?: number;
  /** Specific message IDs to include for 'selective'. */
  messageIds?: string[];
  /** Optional baseline state when rebuilding selectively. */
  baseline?: StoryMemory;
}

export interface RecoveryResult {
  story: StoryMemory;
  scannedMessages: number;
  appliedTurns: number;
  skippedEmpty: number;
  warnings: string[];
}

export function getActiveMessageContent(msg: SpindleChatMessage): string {
  if (
    Array.isArray(msg.swipes) &&
    msg.swipes.length > 0 &&
    typeof msg.swipe_id === "number" &&
    msg.swipe_id >= 0 &&
    msg.swipe_id < msg.swipes.length
  ) {
    return String(msg.swipes[msg.swipe_id] ?? "");
  }
  return typeof msg.content === "string" ? msg.content : "";
}

export function recoverStoryFromMessages(
  messages: readonly SpindleChatMessage[],
  options: RecoveryOptions,
): RecoveryResult {
  const assistantMessages = messages.filter(m => m.role === "assistant");

  let selected: SpindleChatMessage[];
  if (options.mode === "quick") {
    const count = Math.max(1, options.limit ?? 4);
    selected = assistantMessages.slice(-count);
  } else if (options.mode === "recent") {
    const count = Math.max(1, options.limit ?? 12);
    selected = assistantMessages.slice(-count);
  } else if (options.mode === "selective" && options.messageIds) {
    const allowed = new Set(options.messageIds);
    selected = assistantMessages.filter(m => allowed.has(m.id));
  } else {
    selected = [...assistantMessages];
  }

  let story = options.baseline
    ? (JSON.parse(JSON.stringify(options.baseline)) as StoryMemory)
    : createStoryMemory();
  let nextTurn = story.turn + 1;
  let appliedTurns = 0;
  let skippedEmpty = 0;
  const warnings = new Set<string>();

  for (const msg of selected) {
    const text = getActiveMessageContent(msg);
    if (!text.trim()) {
      skippedEmpty++;
      continue;
    }

    const parsed = parseWeftTurn(text);
    if (!parsed.hasStructure) {
      skippedEmpty++;
      continue;
    }

    const sourceId = msg.id
      ? `${msg.id}:sw${typeof msg.swipe_id === "number" ? msg.swipe_id : 0}`
      : `recover-${nextTurn}`;

    const result = reconcileStoryTurn(story, parsed, nextTurn, { sourceId });
    if (result.applied) {
      story = result.state;
      appliedTurns++;
      nextTurn++;
    }
    for (const w of result.warnings) warnings.add(w);
  }

  return {
    story,
    scannedMessages: selected.length,
    appliedTurns,
    skippedEmpty,
    warnings: [...warnings],
  };
}
