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
import { replayAiMeters, type AiMeterLog } from "../engine/aiMeters";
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
  /** Decision-model meter changes to replay on top of the parsed text. */
  aiMeters?: AiMeterLog;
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
      replayAiMeters(story, options.aiMeters, msg, text);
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
    replayAiMeters(story, options.aiMeters, msg, text);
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

/**
 * Re-applies manual characters, aliases, pins, field locks, manual world/RPG
 * locks, and manual/resolved threads & timers onto a freshly rebuilt StoryMemory
 * so editing a typo or navigating swipes never erases user edits.
 */
export function preserveManualState(
  previous: StoryMemory,
  rebuilt: StoryMemory,
  opts?: { lockedOnly?: boolean },
): StoryMemory {
  // Rollback drops statuses set by the replaced reply; only user-locked ones carry over.
  const keepStatus = (item: { locked?: boolean; status: string }) =>
    Boolean(item.locked) || (!opts?.lockedOnly && item.status !== "active");
  const next = JSON.parse(JSON.stringify(rebuilt)) as StoryMemory;

  // 1. Cast manual characters, pins, aliases, and locked fields
  for (const prevChar of previous.cast.characters) {
    const prevKey = prevChar.name.trim().toLowerCase();
    const target = next.cast.characters.find(
      c =>
        c.id === prevChar.id ||
        c.name.trim().toLowerCase() === prevKey ||
        c.aliases.some(a => a.trim().toLowerCase() === prevKey),
    );

    if (!target) {
      if (prevChar.manual || prevChar.pinned || Object.values(prevChar.locks).some(Boolean)) {
        next.cast.characters.push(JSON.parse(JSON.stringify(prevChar)));
      }
      continue;
    }

    if (prevChar.pinned) target.pinned = true;
    if (prevChar.manual) target.manual = true;

    const mergedAliases = new Set([...target.aliases, ...prevChar.aliases]);
    if (prevChar.locks.name) {
      target.name = prevChar.name;
    }
    target.aliases = [...mergedAliases].filter(
      a => a.trim().toLowerCase() !== target.name.trim().toLowerCase(),
    );

    target.locks = { ...prevChar.locks };
    if (prevChar.locks.roles) target.roles = [...prevChar.roles];
    if (prevChar.locks.addresses) {
      target.addresses = prevChar.addresses.map(a => ({ ...a }));
      target.rawAddresses = [...prevChar.rawAddresses];
    }
    if (prevChar.locks.presence) target.presence = prevChar.presence;
    if (prevChar.locks.mood) target.mood = prevChar.mood;
    if (prevChar.locks.outfit) target.outfit = prevChar.outfit;
    if (prevChar.locks.position) target.position = prevChar.position;
    if (prevChar.locks.want) target.want = prevChar.want;
    if (prevChar.locks.thought) target.thought = prevChar.thought;
    if (prevChar.locks.secret) target.secret = prevChar.secret;
    if (prevChar.locks.activity) target.activity = prevChar.activity;
    for (const meter of ["bond", "spark", "heat"] as const) {
      if (prevChar.locks[meter] && prevChar.meters[meter]) {
        target.meters[meter] = { ...prevChar.meters[meter]! };
      } else if (!target.meters[meter] && prevChar.meters[meter]?.source === "manual") {
        target.meters[meter] = { ...prevChar.meters[meter]! };
      }
    }
  }

  // 2. World locks + manual/resolved threads & timers
  next.world.locks = { ...previous.world.locks };
  if (previous.world.locks.clock && previous.world.clock) next.world.clock = { ...previous.world.clock };
  if (previous.world.locks.place && previous.world.place) next.world.place = { ...previous.world.place };
  if (previous.world.locks.weather) next.world.weather = previous.world.weather;
  if (previous.world.locks.temperature) next.world.temperatureC = previous.world.temperatureC;
  if (previous.world.locks.arc) {
    next.world.arc = previous.world.arc;
    next.world.rawArc = previous.world.rawArc;
  }
  if (previous.world.locks.phase) {
    next.world.phase = previous.world.phase;
    next.world.rawPhase = previous.world.rawPhase;
  }
  if (previous.world.locks.player) next.world.player = { ...previous.world.player };

  const inactiveThreadKeys = new Set<string>();
  for (const prevThread of previous.world.threads) {
    const existing = next.world.threads.find(t => t.key === prevThread.key);
    if (!existing && prevThread.manual) {
      next.world.threads.push({ ...prevThread });
    } else if (existing && keepStatus(prevThread)) {
      existing.status = prevThread.status;
      existing.locked = prevThread.locked;
      if (existing.status !== "active") inactiveThreadKeys.add(existing.key);
    }
  }
  if (inactiveThreadKeys.size > 0) {
    next.world.activeThreads = next.world.activeThreads.filter(
      text => !inactiveThreadKeys.has(text.trim().toLowerCase().replace(/\s+/g, " ")),
    );
  }

  const inactiveTimerKeys = new Set<string>();
  for (const prevTimer of previous.world.timers) {
    const existing = next.world.timers.find(t => t.key === prevTimer.key);
    if (!existing && prevTimer.manual) {
      next.world.timers.push({ ...prevTimer });
    } else if (existing && keepStatus(prevTimer)) {
      existing.status = prevTimer.status;
      existing.locked = prevTimer.locked;
      if (existing.status !== "active") inactiveTimerKeys.add(existing.key);
    }
  }
  if (inactiveTimerKeys.size > 0) {
    next.world.activeTimers = next.world.activeTimers.filter(
      timer => !inactiveTimerKeys.has(timer.label.trim().toLowerCase().replace(/\s+/g, " ")),
    );
  }

  // 3. RPG locks
  next.rpg.locks = { ...previous.rpg.locks };
  if (previous.rpg.locks.cash) next.rpg.cash = previous.rpg.cash ? { ...previous.rpg.cash } : null;
  if (previous.rpg.locks.stats) {
    next.rpg.stats = { ...previous.rpg.stats };
    next.rpg.points = previous.rpg.points;
  }
  if (previous.rpg.locks.resources) {
    next.rpg.hp = previous.rpg.hp ? { ...previous.rpg.hp } : null;
    next.rpg.mp = previous.rpg.mp ? { ...previous.rpg.mp } : null;
    next.rpg.sp = previous.rpg.sp ? { ...previous.rpg.sp } : null;
    next.rpg.xp = previous.rpg.xp ? { ...previous.rpg.xp } : null;
  }

  return next;
}
