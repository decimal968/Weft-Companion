import type { GenerationType } from '../../shared/spindle';

export interface PendingInterception {
  chatId: string;
  generationType: GenerationType;
  startedAt: number;
  presetId: string | null;
  playerMessage: string;
  injectedModules: string[];
  generationId?: string;
}

const DEFAULT_TTL_MS = 90_000;

export class GenerationCoordinator {
  private readonly pendingByChat = new Map<string, PendingInterception>();
  private readonly activeByGenId = new Map<string, PendingInterception>();
  private readonly ttlMs: number;

  constructor(ttlMs = DEFAULT_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  registerInterception(
    entry: Omit<PendingInterception, 'startedAt'>,
    signal?: AbortSignal,
  ): PendingInterception {
    this.pruneExpired();
    const record: PendingInterception = {
      ...entry,
      startedAt: Date.now(),
    };
    this.pendingByChat.set(entry.chatId, record);

    if (signal) {
      const onAbort = () => {
        const current = this.pendingByChat.get(entry.chatId);
        if (current === record) {
          this.pendingByChat.delete(entry.chatId);
        }
        if (record.generationId) {
          this.activeByGenId.delete(record.generationId);
        }
      };
      if (signal.aborted) {
        onAbort();
      } else {
        signal.addEventListener('abort', onAbort, { once: true });
      }
    }

    return record;
  }

  bindGenerationStarted(chatId: string, generationId: string): PendingInterception | null {
    this.pruneExpired();
    const pending = this.pendingByChat.get(chatId);
    if (!pending) return null;
    pending.generationId = generationId;
    this.activeByGenId.set(generationId, pending);
    return pending;
  }

  consumeGenerationEnded(chatId: string, generationId?: string): PendingInterception | null {
    this.pruneExpired();
    if (generationId && this.activeByGenId.has(generationId)) {
      const rec = this.activeByGenId.get(generationId)!;
      this.activeByGenId.delete(generationId);
      if (this.pendingByChat.get(chatId) === rec) {
        this.pendingByChat.delete(chatId);
      }
      return rec;
    }

    const pending = this.pendingByChat.get(chatId) ?? null;
    if (pending) {
      this.pendingByChat.delete(chatId);
      if (pending.generationId) {
        this.activeByGenId.delete(pending.generationId);
      }
    }
    return pending;
  }

  clearStopped(chatId: string, generationId?: string): void {
    this.consumeGenerationEnded(chatId, generationId);
  }

  peek(chatId: string): PendingInterception | null {
    this.pruneExpired();
    return this.pendingByChat.get(chatId) ?? null;
  }

  private pruneExpired(): void {
    const now = Date.now();
    for (const [chatId, rec] of this.pendingByChat.entries()) {
      if (now - rec.startedAt > this.ttlMs) {
        this.pendingByChat.delete(chatId);
        if (rec.generationId) {
          this.activeByGenId.delete(rec.generationId);
        }
      }
    }
    for (const [genId, rec] of this.activeByGenId.entries()) {
      if (now - rec.startedAt > this.ttlMs) {
        this.activeByGenId.delete(genId);
      }
    }
  }
}
