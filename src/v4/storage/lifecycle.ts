/**
 * Weft Companion v4
 * Per-chat generation transaction tracking.
 *
 * Bridges registerInterceptor (which has generationType but no generationId)
 * with GENERATION_STARTED / GENERATION_ENDED / GENERATION_STOPPED events
 * (where GENERATION_ENDED has no generationType or quiet flag).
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
  verifiedTap: {
    actionId: string;
    text: string;
    kind: string;
    modifier: number;
  } | null;
  startedAt: number;
}

export class GenerationLifecycleTracker {
  private readonly pendingByChat = new Map<string, PendingGeneration>();
  private readonly byGenerationId = new Map<string, PendingGeneration>();

  beginFromInterceptor(input: {
    chatId: string;
    generationType: GenerationKind | string;
    userMessage: string;
    verifiedTap?: PendingGeneration["verifiedTap"];
  }): PendingGeneration {
    const tx: PendingGeneration = {
      chatId: input.chatId,
      generationId: null,
      generationType: input.generationType || "normal",
      targetMessageId: null,
      targetSwipeId: null,
      backgroundSwipe: false,
      userMessage: input.userMessage,
      verifiedTap: input.verifiedTap ?? null,
      startedAt: Date.now(),
    };
    this.pendingByChat.set(input.chatId, tx);
    return tx;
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

    let tx = this.pendingByChat.get(chatId);
    if (!tx) {
      tx = {
        chatId,
        generationId: null,
        generationType: "normal",
        targetMessageId: null,
        targetSwipeId: null,
        backgroundSwipe: false,
        userMessage: "",
        verifiedTap: null,
        startedAt: Date.now(),
      };
      this.pendingByChat.set(chatId, tx);
    }

    tx.generationId = payload.generationId ?? tx.generationId;
    tx.targetMessageId = payload.targetMessageId ?? tx.targetMessageId;
    tx.targetSwipeId =
      typeof payload.targetSwipeId === "number" ? payload.targetSwipeId : tx.targetSwipeId;
    tx.backgroundSwipe = Boolean(payload.backgroundSwipe);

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
    if (generationId) this.byGenerationId.delete(generationId);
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
