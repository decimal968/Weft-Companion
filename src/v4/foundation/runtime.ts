/**
 * Weft Companion v4
 * Runtime context isolation, diagnostics and storage envelopes.
 */

import {
  hasCapability,
  isRecord,
  nonEmptyString,
} from "./common";

export const FOUNDATION_VERSION = "4.0.0-alpha.1";

export const STORAGE_SCHEMA_VERSION = 1;

export interface ChatContextToken {
  chatId: string;
  epoch: number;
  revision: number;
}

export class ChatContext {
  private activeChatId: string | null = null;

  private epoch = 0;

  private revision = 0;

  get chatId(): string | null {
    return this.activeChatId;
  }

  select(chatId: unknown): boolean {
    const next = nonEmptyString(chatId);

    if (next === this.activeChatId) {
      return false;
    }

    this.activeChatId = next;

    this.epoch++;

    this.revision = 0;

    return true;
  }

  /**
   * Invalidate older view or sync operations whenever
   * relevant local state changes.
   */
  invalidate(): void {
    this.revision++;
  }

  capture(): ChatContextToken | null {
    if (!this.activeChatId) return null;

    return {
      chatId: this.activeChatId,
      epoch: this.epoch,
      revision: this.revision,
    };
  }

  isCurrent(
    token: ChatContextToken | null,
  ): boolean {
    return (
      token !== null &&
      token.chatId === this.activeChatId &&
      token.epoch === this.epoch &&
      token.revision === this.revision
    );
  }
}

/**
 * State and UI refreshes use independent operation keys.
 *
 * Never use one global sequence counter for all turns.
 */
export class OperationTracker {
  private readonly latest = new Map<
    string,
    number
  >();

  private counter = 0;

  begin(key: string): number {
    const id = ++this.counter;

    this.latest.set(key, id);

    return id;
  }

  isLatest(key: string, id: number): boolean {
    return this.latest.get(key) === id;
  }

  finish(key: string, id: number): void {
    if (this.isLatest(key, id)) {
      this.latest.delete(key);
    }
  }

  invalidate(key: string): void {
    this.latest.delete(key);
  }

  clear(): void {
    this.latest.clear();
  }
}

export type HealthState =
  | "unknown"
  | "ready"
  | "working"
  | "connected"
  | "degraded"
  | "failed"
  | "unavailable"
  | "disabled";

export type DiagnosticArea =
  | "backend"
  | "frontend"
  | "bridge"
  | "storage"
  | "chat"
  | "composer"
  | "preset"
  | "decisions"
  | "interceptor"
  | "generation"
  | "parser"
  | "recovery";

export interface DiagnosticEntry {
  area: DiagnosticArea;
  state: HealthState;
  code: string;
  at: number;
}

export interface DiagnosticSnapshot {
  version: string;
  updatedAt: number;
  current: DiagnosticEntry[];
  recent: DiagnosticEntry[];
}

export class Diagnostics {
  private readonly health = new Map<
    DiagnosticArea,
    DiagnosticEntry
  >();

  private readonly entries: DiagnosticEntry[] = [];

  private readonly capacity: number;

  constructor(capacity = 60) {
    this.capacity = Number.isFinite(capacity)
      ? Math.max(
          1,
          Math.min(200, Math.floor(capacity)),
        )
      : 60;
  }

  record(
    area: DiagnosticArea,
    state: HealthState,
    code: string,
  ): void {
    // Accept stable status codes, not raw story content.
    const safeCode =
      /^[A-Z][A-Z0-9_]{0,63}$/.test(code)
        ? code
        : "UNCLASSIFIED";

    const entry: DiagnosticEntry = {
      area,
      state,
      code: safeCode,
      at: Date.now(),
    };

    this.health.set(area, entry);

    this.entries.push(entry);

    if (this.entries.length > this.capacity) {
      this.entries.splice(
        0,
        this.entries.length - this.capacity,
      );
    }
  }

  get(
    area: DiagnosticArea,
  ): DiagnosticEntry | null {
    const entry = this.health.get(area);

    return entry ? { ...entry } : null;
  }

  snapshot(): DiagnosticSnapshot {
    return {
      version: FOUNDATION_VERSION,
      updatedAt: Date.now(),
      current: [...this.health.values()].map(
        entry => ({ ...entry }),
      ),
      recent: this.entries.map(
        entry => ({ ...entry }),
      ),
    };
  }

  clear(): void {
    this.health.clear();
    this.entries.length = 0;
  }
}

export interface RuntimeCapabilities {
  decisions: boolean;
  composer: boolean;
}

export function detectCapabilities(
  capabilities: unknown,
): RuntimeCapabilities {
  return {
    decisions: hasCapability(
      capabilities,
      "decisions-v1",
    ),
    composer: hasCapability(
      capabilities,
      "composer-v1",
    ),
  };
}

export interface StorageEnvelope<T> {
  schema: number;
  chatId: string;
  revision: number;
  updatedAt: number;
  data: T;
}

export function createEnvelope<T>(
  chatId: string,
  data: T,
  revision = 0,
): StorageEnvelope<T> {
  const id = nonEmptyString(chatId);

  if (!id) {
    throw new Error("A real chat ID is required");
  }

  if (
    !Number.isSafeInteger(revision) ||
    revision < 0
  ) {
    throw new Error("Invalid storage revision");
  }

  return {
    schema: STORAGE_SCHEMA_VERSION,
    chatId: id,
    revision,
    updatedAt: Date.now(),
    data,
  };
}

export function isStorageEnvelope(
  value: unknown,
  expectedChatId: string,
): value is StorageEnvelope<unknown> {
  if (!isRecord(value)) return false;

  return (
    value.schema === STORAGE_SCHEMA_VERSION &&
    value.chatId === expectedChatId &&
    typeof value.revision === "number" &&
    Number.isSafeInteger(value.revision) &&
    value.revision >= 0 &&
    typeof value.updatedAt === "number" &&
    Number.isFinite(value.updatedAt) &&
    Object.prototype.hasOwnProperty.call(
      value,
      "data",
    )
  );
}

/**
 * Stable, reversible filename encoding for valid chat IDs.
 * Prefix prevents special path names such as "." and "..".
 */
export function chatStoragePath(
  chatId: string,
): string {
  const id = nonEmptyString(chatId);

  if (!id) {
    throw new Error("Missing chat ID");
  }

  return `v4/chats/chat-${encodeURIComponent(id)}.json`;
}
