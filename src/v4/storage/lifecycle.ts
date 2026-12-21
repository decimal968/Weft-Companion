/**
 * Weft Companion v4
 * Per-chat generation transaction tracking.
 *
 * Bridges registerInterceptor (which has generationType but no generationId)
 * with GENERATION_STARTED / GENERATION_ENDED / GENERATION_STOPPED events
 * (where GENERATION_ENDED has no generationType or quiet flag).
 *
 * Handles either event ordering (interceptor-before-started OR started-before-interceptor)
 * and keeps background alternative swipes isolated from active foreground turns.
 */

import type { GenerationKind } from "../foundation/messages";

export interface PendingGeneration {
  chatId: string;
  generationId: string | null;
  generationType: GenerationKind | string;
  targetMessageId: string | null;
  targetSwipeId: number | null;
  backgroundSwipe: boolean;
  userMessage: string;
  sceneMode: string | null;
  proposedCooldowns: Record<string, number>;
  proposedWorldTickCooldowns: Record<string, number>;
  consumedDirectorNoteIds: string[];
  verifiedTap: {
    actionId: string;
    text: string;
    kind: string;
    modifier: number;
  } | null;
  startedAt: number;
}

const PRE_STARTED_MERGE_WINDOW_MS = 15_000;

export class GenerationLifecycleTracker {
  private readonly pendingByChat = new Map<string, PendingGeneration>();
  private readonly byGenerationId = new Map<string, PendingGeneration>();

  beginFromInterceptor(input: {
    chatId: string;
    generationType: GenerationKind | string;
    userMessage: string;
    verifiedTap?: PendingGeneration["verifiedTap"];
  }): PendingGeneration {
    const existing = this.pendingByChat.get(input.chatId);
    const canMergeStarted =
      existing &&
      existing.generationId !== null &&
      Date.now() - existing.startedAt < PRE_STARTED_MERGE_WINDOW_MS;

    const tx: PendingGeneration = {
      chatId: input.chatId,
      generationId: canMergeStarted ? existing.generationId : null,
      generationType: input.generationType || "normal",
      targetMessageId: canMergeStarted ? existing.targetMessageId : null,
      targetSwipeId: canMergeStarted ? existing.targetSwipeId : null,
      backgroundSwipe: canMergeStarted ? existing.backgroundSwipe : false,
      userMessage: input.userMessage,
      sceneMode: null,
      proposedCooldowns: {},
      proposedWorldTickCooldowns: {},
      consumedDirectorNoteIds: [],
      verifiedTap: input.verifiedTap ?? null,
      startedAt: Date.now(),
    };

    if (!tx.backgroundSwipe) {
      this.pendingByChat.set(input.chatId, tx);
    }
    if (tx.generationId) {
      this.byGenerationId.set(tx.generationId, tx);
    }
    return tx;
  }

  attachDirectorOutcome(
    tx: PendingGeneration,
    outcome: {
      sceneMode: string | null;
      proposedCooldowns: Record<string, number>;
      proposedWorldTickCooldowns?: Record<string, number>;
      consumedDirectorNoteIds?: string[];
    },
  ): void {
    tx.sceneMode = outcome.sceneMode;
    tx.proposedCooldowns = { ...outcome.proposedCooldowns };
    tx.proposedWorldTickCooldowns = outcome.proposedWorldTickCooldowns
      ? { ...outcome.proposedWorldTickCooldowns }
      : {};
    tx.consumedDirectorNoteIds = outcome.consumedDirectorNoteIds
      ? [...outcome.consumedDirectorNoteIds]
      : [];
  }

  attachStarted(payload: {
    generationId?: string;
    chatId?: string;
    targetMessageId?: string;
    targetSwipeId?: number;
    backgroundSwipe?: boolean;
  }): PendingGeneration | null {
    const chatId = payload.chatId ?? "";
    if (!chatId) return null;

    const isBackground = Boolean(payload.backgroundSwipe);
    let tx = !isBackground ? this.pendingByChat.get(chatId) : undefined;
    if (!tx || (tx.generationId && payload.generationId && tx.generationId !== payload.generationId)) {
      tx = {
        chatId,
        generationId: null,
        generationType: "normal",
        targetMessageId: null,
        targetSwipeId: null,
        backgroundSwipe: isBackground,
        userMessage: "",
        sceneMode: null,
        proposedCooldowns: {},
        proposedWorldTickCooldowns: {},
        consumedDirectorNoteIds: [],
        verifiedTap: null,
        startedAt: Date.now(),
      };
      if (!isBackground) {
        this.pendingByChat.set(chatId, tx);
      }
    }

    tx.generationId = payload.generationId ?? tx.generationId;
    tx.targetMessageId = payload.targetMessageId ?? tx.targetMessageId;
    tx.targetSwipeId =
      typeof payload.targetSwipeId === "number" ? payload.targetSwipeId : tx.targetSwipeId;
    tx.backgroundSwipe = isBackground;

    if (tx.generationId) {
      this.byGenerationId.set(tx.generationId, tx);
    }
    return tx;
  }

  consumeEnded(payload: {
    generationId?: string;
    chatId?: string;
  }): PendingGeneration | null {
    const tx =
      (payload.generationId ? this.byGenerationId.get(payload.generationId) : undefined) ??
      (payload.chatId ? this.pendingByChat.get(payload.chatId) : undefined) ??
      null;

    if (!tx) return null;
    if (tx.generationId) this.byGenerationId.delete(tx.generationId);
    if (this.pendingByChat.get(tx.chatId) === tx) {
      this.pendingByChat.delete(tx.chatId);
    }
    return tx;
  }

  discard(chatId: string, generationId?: string): void {
    if (generationId) {
      const tx = this.byGenerationId.get(generationId);
      this.byGenerationId.delete(generationId);
      if (tx && this.pendingByChat.get(chatId) === tx) {
        this.pendingByChat.delete(chatId);
      }
      return;
    }
    const tx = this.pendingByChat.get(chatId);
    if (tx?.generationId) this.byGenerationId.delete(tx.generationId);
    this.pendingByChat.delete(chatId);
  }

  peek(chatId: string): PendingGeneration | null {
    return this.pendingByChat.get(chatId) ?? null;
  }
}

export function shouldTrackGeneration(tx: PendingGeneration): boolean {
  const kind = String(tx.generationType).toLowerCase();
  if (kind === "quiet" || kind === "impersonate") return false;
  // Background alternative swipes do not overwrite active state until selected
  if (tx.backgroundSwipe) return false;
  return true;
}

export function buildSourceId(
  messageId: string | undefined,
  swipeId: number | null | undefined,
  fallbackId: string,
): string {
  const base = messageId?.trim() || fallbackId;
  return typeof swipeId === "number" && swipeId >= 0 ? `${base}:sw${swipeId}` : base;
}
