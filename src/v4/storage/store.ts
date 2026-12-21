/**
 * Weft Companion v4
 * Persistent storage with serialized per-chat write queues,
 * StorageEnvelope versioning, checkpoints and safe backups.
 */

import {
  chatStoragePath,
  createEnvelope,
  isStorageEnvelope,
  STORAGE_SCHEMA_VERSION,
} from "../foundation/runtime";

import {
  createStoryMemory,
  type StoryMemory,
} from "../engine/reconcile";

import {
  createDefaultConfig,
  createDefaultModules,
  normalizeConfig,
  normalizeModules,
  type CompanionConfig,
  type DynamicModuleDefinition,
} from "../runtime/config";

import type { SpindleStorageAPI } from "../runtime/hostTypes";

export interface DecisionLogEntry {
  id: string;
  at: string;
  turn: number;
  phase: "pre" | "post" | "test";
  model: string | null;
  durationMs: number;
  ok: boolean;
  /** Privacy-safe summary labels only — never raw private prompts. */
  summary: string;
  errorCode: string | null;
}

export interface AuditFlagEntry {
  id: string;
  turn: number;
  kind: "godmode" | "omniscience" | "address_slip" | "backbone_fold" | "dice_arithmetic" | "formula";
  message: string;
  confidence: number | null;
  dismissed: boolean;
}

export interface ChatRuntimeMeta {
  intimacyTurnCount: number;
  moduleCooldowns: Record<string, number>;
  lastDecisionAt: string | null;
  lastError: string | null;
  verifiedChoiceTap: {
    actionId: string;
    text: string;
    kind: string;
    modifier: number;
    tappedAt: number;
  } | null;
}

export interface ChatCheckpoint {
  messageId: string;
  turn: number;
  savedAt: string;
  story: StoryMemory;
}

export interface ChatSessionRecord {
  chatId: string;
  story: StoryMemory;
  meta: ChatRuntimeMeta;
  decisionLog: DecisionLogEntry[];
  auditFlags: AuditFlagEntry[];
  /** Bounded checkpoints for safe regenerate/swipe/edit rollback. */
  checkpoints: ChatCheckpoint[];
  /** Per-chat preset override preview/snapshot metadata (does not auto-write). */
  boundPresetId: string | null;
  boundPresetName: string | null;
}

export interface BackupRecord {
  id: string;
  createdAt: string;
  reason: string;
  kind: "chat" | "preset" | "full";
  payload: unknown;
}

const CONFIG_PATH = "v4/config.json";
const LEGACY_CONFIG_PATH = "config.json";
const MODULES_PATH = "v4/modules.json";
const LEGACY_MODULES_PATH = "modules.json";
const BACKUPS_PATH = "v4/backups.json";

const MAX_CHECKPOINTS = 12;
const MAX_DECISION_LOG = 24;
const MAX_AUDIT_FLAGS = 40;
const MAX_BACKUPS = 20;

export function createEmptyMeta(): ChatRuntimeMeta {
  return {
    intimacyTurnCount: 0,
    moduleCooldowns: {},
    lastDecisionAt: null,
    lastError: null,
    verifiedChoiceTap: null,
  };
}

export function createChatSession(chatId: string): ChatSessionRecord {
  return {
    chatId,
    story: createStoryMemory(),
    meta: createEmptyMeta(),
    decisionLog: [],
    auditFlags: [],
    checkpoints: [],
    boundPresetId: null,
    boundPresetName: null,
  };
}

export function appendDecisionLog(
  session: ChatSessionRecord,
  entry: DecisionLogEntry,
): void {
  session.decisionLog.unshift(entry);
  if (session.decisionLog.length > MAX_DECISION_LOG) {
    session.decisionLog = session.decisionLog.slice(0, MAX_DECISION_LOG);
  }
  session.meta.lastDecisionAt = entry.at;
}

export function appendAuditFlag(
  session: ChatSessionRecord,
  flag: AuditFlagEntry,
): void {
  if (session.auditFlags.some(f => f.turn === flag.turn && f.kind === flag.kind && f.message === flag.message)) {
    return;
  }
  session.auditFlags.unshift(flag);
  if (session.auditFlags.length > MAX_AUDIT_FLAGS) {
    session.auditFlags = session.auditFlags.slice(0, MAX_AUDIT_FLAGS);
  }
}

export function recordCheckpoint(
  session: ChatSessionRecord,
  messageId: string,
  story: StoryMemory,
): void {
  if (!messageId) return;
  const clone = JSON.parse(JSON.stringify(story)) as StoryMemory;
  const existingIdx = session.checkpoints.findIndex(cp => cp.messageId === messageId);
  const record: ChatCheckpoint = {
    messageId,
    turn: story.turn,
    savedAt: new Date().toISOString(),
    story: clone,
  };
  if (existingIdx >= 0) {
    session.checkpoints[existingIdx] = record;
  } else {
    session.checkpoints.push(record);
  }
  if (session.checkpoints.length > MAX_CHECKPOINTS) {
    session.checkpoints = session.checkpoints.slice(session.checkpoints.length - MAX_CHECKPOINTS);
  }
}

export function findCheckpointBefore(
  session: ChatSessionRecord,
  targetMessageId: string,
): StoryMemory | null {
  const idx = session.checkpoints.findIndex(cp => cp.messageId === targetMessageId);
  if (idx <= 0) return null;
  return JSON.parse(JSON.stringify(session.checkpoints[idx - 1].story)) as StoryMemory;
}

export class WeftV4Store {
  private readonly storage: SpindleStorageAPI;
  private config: CompanionConfig = createDefaultConfig();
  private modules: DynamicModuleDefinition[] = createDefaultModules();
  private backups: BackupRecord[] = [];
  private readonly cache = new Map<string, ChatSessionRecord>();
  private readonly revisions = new Map<string, number>();
  private readonly writeQueues = new Map<string, Promise<void>>();
  readonly ready: Promise<void>;

  constructor(storage: SpindleStorageAPI) {
    this.storage = storage;
    this.ready = this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      const v4Cfg = await this.storage.getJson<unknown>(CONFIG_PATH, { fallback: null });
      if (v4Cfg !== null) {
        this.config = normalizeConfig(v4Cfg);
      } else {
        const legacyCfg = await this.storage.getJson<unknown>(LEGACY_CONFIG_PATH, { fallback: null });
        this.config = normalizeConfig(legacyCfg);
      }
    } catch {
      this.config = createDefaultConfig();
    }

    try {
      const v4Mods = await this.storage.getJson<unknown>(MODULES_PATH, { fallback: null });
      if (v4Mods !== null) {
        this.modules = normalizeModules(v4Mods);
      } else {
        const legacyMods = await this.storage.getJson<unknown>(LEGACY_MODULES_PATH, { fallback: null });
        this.modules = normalizeModules(legacyMods);
      }
    } catch {
      this.modules = createDefaultModules();
    }

    try {
      const savedBackups = await this.storage.getJson<BackupRecord[]>(BACKUPS_PATH, { fallback: [] });
      if (Array.isArray(savedBackups)) {
        this.backups = savedBackups.slice(0, MAX_BACKUPS);
      }
    } catch {
      this.backups = [];
    }
  }

  getConfig(): CompanionConfig {
    return this.config;
  }

  async saveConfig(next: unknown): Promise<CompanionConfig> {
    this.config = normalizeConfig(next);
    await this.storage.setJson(CONFIG_PATH, this.config, { indent: 2 });
    return this.config;
  }

  getModules(): DynamicModuleDefinition[] {
    return this.modules;
  }

  async saveModules(next: unknown): Promise<DynamicModuleDefinition[]> {
    this.modules = normalizeModules(next);
    await this.storage.setJson(MODULES_PATH, this.modules, { indent: 2 });
    return this.modules;
  }

  getBackups(): BackupRecord[] {
    return [...this.backups];
  }

  async createBackup(kind: BackupRecord["kind"], reason: string, payload: unknown): Promise<BackupRecord> {
    const record: BackupRecord = {
      id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      reason,
      kind,
      payload: JSON.parse(JSON.stringify(payload)),
    };
    this.backups.unshift(record);
    if (this.backups.length > MAX_BACKUPS) {
      this.backups = this.backups.slice(0, MAX_BACKUPS);
    }
    await this.storage.setJson(BACKUPS_PATH, this.backups, { indent: 2 });
    return record;
  }

  getBackupById(id: string): BackupRecord | null {
    return this.backups.find(b => b.id === id) ?? null;
  }

  async getSession(chatId: string): Promise<ChatSessionRecord> {
    const cached = this.cache.get(chatId);
    if (cached) return cached;

    const path = chatStoragePath(chatId);
    let session: ChatSessionRecord | null = null;
    try {
      const raw = await this.storage.getJson<unknown>(path, { fallback: null });
      if (isStorageEnvelope(raw, chatId) && raw.schema === STORAGE_SCHEMA_VERSION && raw.data && typeof raw.data === "object") {
        session = raw.data as ChatSessionRecord;
        this.revisions.set(chatId, raw.revision);
      }
    } catch {
      session = null;
    }

    if (!session) {
      session = createChatSession(chatId);
      this.revisions.set(chatId, 0);
    } else {
      // Defensive fill for older partial records
      if (!session.meta) session.meta = createEmptyMeta();
      if (!Array.isArray(session.decisionLog)) session.decisionLog = [];
      if (!Array.isArray(session.auditFlags)) session.auditFlags = [];
      if (!Array.isArray(session.checkpoints)) session.checkpoints = [];
      if (!session.story) session.story = createStoryMemory();
    }

    this.cache.set(chatId, session);
    return session;
  }

  saveSession(session: ChatSessionRecord): Promise<void> {
    const chatId = session.chatId;
    this.cache.set(chatId, session);

    const prev = this.writeQueues.get(chatId) ?? Promise.resolve();
    const task = prev
      .catch(() => undefined)
      .then(async () => {
        const nextRev = (this.revisions.get(chatId) ?? 0) + 1;
        this.revisions.set(chatId, nextRev);
        const envelope = createEnvelope(chatId, session, nextRev);
        await this.storage.setJson(chatStoragePath(chatId), envelope, { indent: 2 });
      });

    this.writeQueues.set(chatId, task);
    return task;
  }

  async replaceSession(session: ChatSessionRecord): Promise<void> {
    this.cache.set(session.chatId, session);
    await this.saveSession(session);
  }

  async readLegacyChatState(chatId: string): Promise<unknown | null> {
    const safeKey = chatId.replace(/[^a-zA-Z0-9._-]/g, "_");
    try {
      return await this.storage.getJson<unknown>(`chats/${safeKey}.json`, { fallback: null });
    } catch {
      return null;
    }
  }

  exportSnapshot(session: ChatSessionRecord): string {
    return JSON.stringify(
      {
        schema: "weft-companion-backup-v4",
        exportedAt: new Date().toISOString(),
        config: this.config,
        modules: this.modules,
        session,
      },
      null,
      2,
    );
  }
}
