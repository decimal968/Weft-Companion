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
  kind: "godmode" | "omniscience" | "secret_blurt" | "address_slip" | "backbone_fold" | "semantic_loop" | "dice_arithmetic" | "formula" | "clock" | "slop";
  message: string;
  confidence: number | null;
  dismissed: boolean;
  excerpt?: string | null;
  suggestedFix?: string | null;
  fixQueuedAt?: string | null;
}

import type { MeterDeltaEntry } from "../director/chronicle";
import type { LastRecallSummary, RecallLogEntry } from "../director/recall";
import type { LastWorldTickSummary } from "../director/worldTick";

export interface DirectorNote {
  id: string;
  text: string;
  kind: "custom" | "pace" | "complication" | "atmosphere" | "comms" | "timer" | "guardrail";
  createdAt: string;
  sourceFlagId?: string;
  /** Optional directive lifecycle fields (backwards-compatible with one-shot notes). */
  status?: "dormant" | "armed" | "done";
  /** If set, stays dormant until story turn >= whenTurn. */
  whenTurn?: number;
  /** Turns-to-live while armed (1 = one-shot, 0 = sticky until manually cleared). */
  ttl?: number;
  /** Remaining armed turns before auto-expiry. */
  remainingTurns?: number;
  /** Reply that last spent a turn of this note, so regenerating it is free. */
  lastUsedMessageId?: string;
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
  directorQueue: DirectorNote[];
  /** The roll made for one user message, so a regenerate or swipe keeps the same result. */
  lastChoiceRoll?: { messageId: string; result: import("../director/dice").ChoiceRollResult } | null;
  lastRecall: LastRecallSummary | null;
  recallLog?: RecallLogEntry[];
  lastDirectorBlock?: { turn: number; at: string; text: string } | null;
  lastAssistantProse?: string | null;
  worldTickCooldowns?: Record<string, number>;
  lastWorldTick?: LastWorldTickSummary | null;
  meterHistory?: MeterDeltaEntry[];
  aiMeters?: import("../engine/aiMeters").AiMeterLog;
  knowledge?: import("../engine/knowledge").SecretEntry[];
  knowSuggestions?: import("../engine/knowledge").KnowSuggestion[];
  autoSecrets?: string[];
  autoPromises?: string[];
  promises?: import("../engine/promises").PromiseThread[];
  intentions?: import("../engine/intentions").Intention[];
  intentionError?: string | null;
  autoLog?: import("../engine/autopilot").AutoEntry[];
  autoRejected?: string[];
  autoCatchupKey?: string;
  autoPlanTurn?: number;
  autoGrowthTurn?: number;
  placeSettings?: Record<string, import("../engine/scenery").Setting>;
  placeOverrides?: Record<string, import("../engine/scenery").Setting>;
  plans?: import("../engine/plans").PlotArc[];
  growth?: import("../engine/growth").GrowthNote[];
  /** State before the last automatic rebuild, until kept, undone or a new reply arrives. */
  rollback?: { before: StoryMemory; lines: string[] } | null;
  forkDiff?: { title: string; lines: string[] } | null;
  pages?: { id: string; who: string; kind: "diary" | "text"; text: string; turn: number }[];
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
    directorQueue: [],
    lastRecall: null,
    lastAssistantProse: null,
    worldTickCooldowns: {},
    lastWorldTick: null,
    meterHistory: [],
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
  if (idx < 0) return null;
  // Only the first turn has a known "before" state. A later oldest checkpoint
  // (after trimming or a rebuild) must not roll the story back to empty.
  if (idx === 0) return session.checkpoints[0].turn <= 1 ? createStoryMemory() : null;
  return JSON.parse(JSON.stringify(session.checkpoints[idx - 1].story)) as StoryMemory;
}

export function clearCheckpoints(session: ChatSessionRecord): void {
  session.checkpoints = [];
}

export class WeftV4Store {
  private readonly storage: SpindleStorageAPI;
  private readonly onWriteError?: (path: string, err: unknown) => void;
  private config: CompanionConfig = createDefaultConfig();
  private modules: DynamicModuleDefinition[] = createDefaultModules();
  private backups: BackupRecord[] = [];
  private readonly cache = new Map<string, ChatSessionRecord>();
  private readonly revisions = new Map<string, number>();
  private readonly writeQueues = new Map<string, Promise<void>>();
  readonly ready: Promise<void>;

  constructor(storage: SpindleStorageAPI, opts?: { onWriteError?: (path: string, err: unknown) => void }) {
    this.storage = storage;
    this.onWriteError = opts?.onWriteError;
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
    try {
      await this.storage.setJson(CONFIG_PATH, this.config, { indent: 2 });
    } catch (err) {
      this.onWriteError?.(CONFIG_PATH, err);
      throw err;
    }
    return this.config;
  }

  getModules(): DynamicModuleDefinition[] {
    return this.modules;
  }

  async saveModules(next: unknown): Promise<DynamicModuleDefinition[]> {
    this.modules = normalizeModules(next);
    try {
      await this.storage.setJson(MODULES_PATH, this.modules, { indent: 2 });
    } catch (err) {
      this.onWriteError?.(MODULES_PATH, err);
      throw err;
    }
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
    try {
      await this.storage.setJson(BACKUPS_PATH, this.backups, { indent: 2 });
    } catch (err) {
      this.onWriteError?.(BACKUPS_PATH, err);
      throw err;
    }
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
      if (!Array.isArray(session.meta.directorQueue)) session.meta.directorQueue = [];
      if (session.meta.lastRecall === undefined) session.meta.lastRecall = null;
      if (session.meta.lastAssistantProse === undefined) session.meta.lastAssistantProse = null;
      if (!session.meta.worldTickCooldowns || typeof session.meta.worldTickCooldowns !== "object") {
        session.meta.worldTickCooldowns = {};
      }
      if (session.meta.lastWorldTick === undefined) session.meta.lastWorldTick = null;
      if (!Array.isArray(session.meta.meterHistory)) session.meta.meterHistory = [];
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
        const envelope = createEnvelope(chatId, session, nextRev);
        const path = chatStoragePath(chatId);
        try {
          await this.storage.setJson(path, envelope, { indent: 2 });
          this.revisions.set(chatId, nextRev);
        } catch (err) {
          this.onWriteError?.(path, err);
          throw err;
        }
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

export interface ParsedBackupPayload {
  config?: unknown;
  modules?: unknown;
  session: ChatSessionRecord;
}

export function parseBackupJson(rawJson: string, targetChatId: string): ParsedBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Backup is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Backup payload must be an object.");
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.schema !== "weft-companion-backup-v4") {
    throw new Error("Unsupported backup schema (expected weft-companion-backup-v4).");
  }
  if (!obj.session || typeof obj.session !== "object") {
    throw new Error("Backup is missing session data.");
  }
  const rawSession = obj.session as Partial<ChatSessionRecord>;
  if (!rawSession.story || typeof rawSession.story !== "object") {
    throw new Error("Backup session is missing story state.");
  }
  const base = createChatSession(targetChatId);
  const story = JSON.parse(JSON.stringify(rawSession.story)) as StoryMemory;
  if (!story.cast || !story.world || !story.rpg || !story.codex || !story.communications) {
    throw new Error("Backup story state is incomplete.");
  }
  const session: ChatSessionRecord = {
    chatId: targetChatId,
    story,
    meta: rawSession.meta && typeof rawSession.meta === "object"
      ? {
          ...createEmptyMeta(),
          ...rawSession.meta,
          moduleCooldowns:
            rawSession.meta.moduleCooldowns && typeof rawSession.meta.moduleCooldowns === "object"
              ? { ...rawSession.meta.moduleCooldowns }
              : {},
          verifiedChoiceTap: null,
        }
      : base.meta,
    decisionLog: Array.isArray(rawSession.decisionLog) ? rawSession.decisionLog.slice(0, MAX_DECISION_LOG) : [],
    auditFlags: Array.isArray(rawSession.auditFlags) ? rawSession.auditFlags.slice(0, MAX_AUDIT_FLAGS) : [],
    checkpoints: [],
    boundPresetId: typeof rawSession.boundPresetId === "string" ? rawSession.boundPresetId : null,
    boundPresetName: typeof rawSession.boundPresetName === "string" ? rawSession.boundPresetName : null,
  };
  return {
    config: obj.config,
    modules: obj.modules,
    session,
  };
}
