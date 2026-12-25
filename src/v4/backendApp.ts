import { runAutopilot } from "./director/autopilotRunner";
import { rollBack, undoChange } from "./engine/autopilot";
import { settingFor, remember, isSetting, placeKey } from "./engine/scenery";
import { writeGrowth } from "./director/growthWriter";
import { editGrowth } from "./engine/growth";
import { writePlans } from "./director/planWriter";
import { editPlan } from "./engine/plans";
import { writeIntentions, type StoryLine } from "./director/intentionWriter";
import { editIntention, reconcileIntentions, textHash } from "./engine/intentions";
/**
 * Weft Companion v4
 * Native Lumiverse Spindle backend orchestrator.
 *
 * Exported as createWeftV4Backend(host) so the complete lifecycle is
 * testable outside the live host.
 */

import { withGeminiDecisions } from "./foundation/geminiDecisions";
import { runQuietGeneration } from "./foundation/async";
import { diffStories } from "./engine/storyDiff";
import { cycleState } from "./engine/knowledge";
import {
  CoalescedWork,
  Diagnostics,
  detectCapabilities,
  evaluateWithBudget,
  extractMessageText,
  findLatestUserInput,
  readNoulAnswer,
  sanitizeErrorMessage,
} from "./foundation";

import {
  addManualCharacter,
  addManualThread,
  addManualTimer,
  autoMergeDuplicateCast,
  buildPublicStoryView,
  deleteCharacter,
  editManualCharacter,
  editManualRpg,
  editManualWorld,
  findPossibleDuplicateCast,
  isProvisionalCharacter,
  mergeCharacters,
  questDeadlines,
  setThreadStatus,
  setTimerStatus,
  type ManualCharacterPatch,
  type ManualRpgPatch,
  type ManualWorldPatch,
  type PossibleDuplicatePair,
  type TrackedItemStatus,
} from "./engine";

import { parseStoryClock } from "./parsers/scene";
import { parseLocation } from "./parsers/world";

import {
  COMPANION_VERSION,
  createDefaultConfig,
  createDefaultModules,
  type SpindleBackendHost,
  type SpindleMacroContext,
  type SpindleChatMessage,
} from "./runtime";

import {
  appendDecisionLog,
  buildSourceId,
  clearCheckpoints,
  createChatSession,
  findCheckpointBefore,
  GenerationLifecycleTracker,
  getActiveMessageContent,
  migrateV3ChatState,
  parseBackupJson,
  preserveManualState,
  recoverStoryFromMessages,
  shouldTrackGeneration,
  WeftV4Store,
  type ChatSessionRecord,
  type RecoveryMode,
} from "./storage";

import {
  applyPresetVariableChanges,
  detectPresetConflicts,
  emptyPresetSnapshot,
  generateSampleParagraph,
  readActivePresetSnapshot,
  restorePresetFromBackup,
  type ActivePresetSnapshot,
} from "./bridge";

import {
  runPostTurnDirectorSafe,
} from "./backendHelpers";

import {
  appendMeterHistory,
  buildAuditFixNote,
  buildCoGmWhisper,
  buildDirectorPreview,
  buildPreviouslyOnRecap,
  collectWorldPulse,
  computeMeterTrends,
  detectActiveChatWorldBooks,
  diffCharacterMeters,
  fetchWorldBookEntries,
  findLaggingItems,
  findResolvedWorldItemsFromBook,
  listHostWorldBooks,
  parseLumiBooksCodex,
  pickLatestChapterSummary,
  queryCortexContext,
  repairTurnStateBlock,
  runPreTurnDirector,
  runThreadCatchup,
  runTidyMemory,
  selectRelevantWorldBookContext,
  snapshotCharacterMeters,
  type MeterDeltaEntry,
  type ParsedLumiBooksCodexEntry,
  type PreviouslyOnRecap,
  type RecallLogEntry,
  type ResolvedWorldSuggestion,
  type WorldBookChapterSummary,
  type WorldBookEntrySnapshot,
  type WorldBookMatchedPreview,
  type WorldBookSummary,
  type WorldPulseItem,
} from "./director";
import { DIRECTOR_SLOT, stripDirectorSlot, isOocText } from "./director/handoff";

export interface CortexStatusState {
  supported: boolean;
  lastMatchedCount: number;
  lastError: string | null;
  lastQueriedAt: string | null;
}

export interface WorldBookCatalogState {
  supported: boolean;
  books: WorldBookSummary[];
  autoDetectedIds: string[];
  detectedSources: Record<string, string>;
  detectedChatId: string;
  entryCount: number;
  lastMatchedCount: number;
  lastMatched: WorldBookMatchedPreview[];
  latestChapter: WorldBookChapterSummary | null;
  parsedCodex: ParsedLumiBooksCodexEntry[];
  lastError: string | null;
  loadedAt: string | null;
}

export interface DecisionConnectionSummary {
  id: string;
  name: string;
  provider: string;
  model: string;
  isDefault: boolean;
  hasApiKey: boolean | null;
  apiUrl?: string;
}

export interface DecisionModelOption {
  id: string;
  label: string;
  protocol?: string;
}

export interface DecisionCatalogState {
  supported: boolean;
  connections: DecisionConnectionSummary[];
  modelsSupported: boolean;
  modelsConnectionId: string;
  models: DecisionModelOption[];
  error: string | null;
  modelsError: string | null;
}

export interface BackendStatePayload {
  knowledge?: import("./engine/knowledge").SecretEntry[];
  knowSuggestions?: import("./engine/knowledge").KnowSuggestion[];
  intentions?: import("./engine/intentions").Intention[];
  intentionError?: string | null;
  placeSetting?: import("./engine/scenery").Setting | null;
  placeOverride?: import("./engine/scenery").Setting | null;
  plans?: import("./engine/plans").PlotArc[];
  autoLog?: import("./engine/autopilot").AutoEntry[];
  growth?: import("./engine/growth").GrowthNote[];
  writerConnections?: { id: string; name: string; model: string }[];
  promises?: import("./engine/promises").PromiseThread[];
  rollback?: string[] | null;
  forkDiff?: { title: string; lines: string[] } | null;
  pages?: { id: string; who: string; kind: "diary" | "text"; text: string; turn: number }[];
  type: "init_state" | "state_updated";
  reason?: "chat_switch";
  chatId: string;
  version: string;
  config: ReturnType<WeftV4Store["getConfig"]>;
  modules: ReturnType<WeftV4Store["getModules"]>;
  publicView: ReturnType<typeof buildPublicStoryView>;
  rawCast: ChatSessionRecord["story"]["cast"];
  rawWorld: ChatSessionRecord["story"]["world"];
  rawRpg: ChatSessionRecord["story"]["rpg"];
  rawCodex: ChatSessionRecord["story"]["codex"];
  rawComms: ChatSessionRecord["story"]["communications"];
  deadlines: ReturnType<typeof questDeadlines>;
  decisionLog: ChatSessionRecord["decisionLog"];
  lastError: string | null;
  auditFlags: ChatSessionRecord["auditFlags"];
  directorQueue: ChatSessionRecord["meta"]["directorQueue"];
  lastRecall: ChatSessionRecord["meta"]["lastRecall"];
  recallLog: RecallLogEntry[];
  provisionalCastIds: string[];
  laggingCount: number;
  worldPulse: WorldPulseItem[];
  lastWorldTick: ChatSessionRecord["meta"]["lastWorldTick"];
  meterHistory: MeterDeltaEntry[];
  meterTrends: Record<string, Partial<Record<"bond" | "spark" | "heat", number>>>;
  coGmWhisper: string | null;
  duplicateHints: PossibleDuplicatePair[];
  previouslyOn: PreviouslyOnRecap | null;
  decisionCatalog: DecisionCatalogState;
  worldBookCatalog: WorldBookCatalogState;
  cortexStatus: CortexStatusState;
  resolvedSuggestions: ResolvedWorldSuggestion[];
  preset: {
    presetId: string | null;
    presetName: string | null;
    source: string;
    cacheRevision: number | null;
    isWeft: boolean;
    versionHint: string | null;
    hasNpcLives: boolean;
    error: string | null;
    variables: {
      blockId: string;
      blockName: string;
      name: string;
      type: string;
      label: string;
      description: string;
      value: string | number;
      defaultValue: string | number;
      source: string;
      options: { id: string; label: string }[];
      min?: number;
      max?: number;
      step?: number;
    }[];
  };
  conflicts: ReturnType<typeof detectPresetConflicts>;
  backups: { id: string; createdAt: string; kind: string; reason: string }[];
  diagnostics: ReturnType<Diagnostics["snapshot"]>;
  capabilities: {
    decisions: boolean;
    presets: boolean;
    chat: boolean;
    generation: boolean;
    decisionsV1: boolean;
    worldBooks: boolean;
    cortex: boolean;
  };
}

function isRealChatId(id: string | null | undefined): id is string {
  return Boolean(id && id !== "__preview__" && id !== "__default__" && id !== "__test__");
}

function emptyDecisionCatalog(host: SpindleBackendHost): DecisionCatalogState {
  return {
    supported: Boolean(host.decisions?.listConnections),
    connections: [],
    modelsSupported: Boolean(host.decisions?.getModels),
    modelsConnectionId: "",
    models: [],
    error: null,
    modelsError: null,
  };
}

function normalizeDecisionConnections(raw: unknown): DecisionConnectionSummary[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
      ? Array.isArray((raw as { connections?: unknown }).connections)
        ? (raw as { connections: unknown[] }).connections
        : Array.isArray((raw as { data?: unknown }).data)
          ? (raw as { data: unknown[] }).data
          : []
      : [];

  const out: DecisionConnectionSummary[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === "string" ? rec.id.trim() : "";
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const hasKeyRaw = typeof rec.has_api_key === "boolean"
      ? rec.has_api_key
      : typeof rec.hasApiKey === "boolean"
        ? rec.hasApiKey
        : null;
    const isDefault = Boolean(rec.is_default ?? rec.isDefault);
    out.push({
      id,
      name: (typeof rec.name === "string" && rec.name.trim()) ? rec.name.trim() : id,
      provider: (typeof rec.provider === "string" && rec.provider.trim()) ? rec.provider.trim() : "unknown",
      model: typeof rec.model === "string" ? rec.model.trim() : "",
      isDefault,
      hasApiKey: hasKeyRaw,
      ...(typeof rec.api_url === "string" ? { apiUrl: rec.api_url } : {}),
    });
  }
  return out;
}

function normalizeDecisionModels(raw: unknown): DecisionModelOption[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
      ? Array.isArray((raw as { models?: unknown }).models)
        ? (raw as { models: unknown[] }).models
        : Array.isArray((raw as { data?: unknown }).data)
          ? (raw as { data: unknown[] }).data
          : []
      : [];

  const out: DecisionModelOption[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    if (typeof item === "string") {
      const id = item.trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push({ id, label: id });
      continue;
    }
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === "string" ? rec.id.trim() : "";
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const label = (typeof rec.label === "string" && rec.label.trim())
      ? rec.label.trim()
      : (typeof rec.name === "string" && rec.name.trim())
        ? rec.name.trim()
        : id;
    const protocol = (typeof rec.protocol === "string" && rec.protocol.trim()) ? rec.protocol.trim() : undefined;
    out.push({ id, label, ...(protocol ? { protocol } : {}) });
  }
  return out;
}

function healWeftXmlSafe(content: string): string {
  let out = content;
  const pairedTags = [
    "scene",
    "choices",
    "prop",
    "World_State",
    "Relations",
    "Timeskip",
    "Status",
    "NPC_Inner_Chatter",
  ];
  for (const tag of pairedTags) {
    const openRegex = new RegExp(`<${tag}\\b[^>]*>`, "gi");
    const closeRegex = new RegExp(`</${tag}>`, "gi");
    const opens = (out.match(openRegex) ?? []).filter(t => !t.endsWith("/>")).length;
    const closes = (out.match(closeRegex) ?? []).length;
    for (let i = 0; i < opens - closes; i++) {
      out += `\n</${tag}>`;
    }
  }
  return out;
}

export function attachWeftV4Backend(rawHost: SpindleBackendHost) {
  const { host, gemini } = withGeminiDecisions(rawHost);
  const lifecycle = new GenerationLifecycleTracker();
  const diagnostics = new Diagnostics(60);
  const store = new WeftV4Store(host.storage, {
    onWriteError: (_path, err) => {
      diagnostics.record("storage", "degraded", "WRITE_FAILED");
      host.log.error("[Weft Companion v4] Storage write failed:", err);
    },
  });
  const presetCache = new Map<string, ActivePresetSnapshot>();
  const presetRefreshWork = new CoalescedWork<ActivePresetSnapshot>();
  const decisionCatalogCache = new Map<string, DecisionCatalogState>();
  const worldBookCatalog: WorldBookCatalogState = {
    supported: Boolean(host.world_books?.list),
    books: [],
    autoDetectedIds: [],
    detectedSources: {},
    detectedChatId: "",
    entryCount: 0,
    lastMatchedCount: 0,
    lastMatched: [],
    latestChapter: null,
    parsedCodex: [],
    lastError: null,
    loadedAt: null,
  };
  const cortexStatus: CortexStatusState = {
    supported: Boolean(host.memories?.cortex?.query || host.memories?.cortex?.getCached),
    lastMatchedCount: 0,
    lastError: null,
    lastQueriedAt: null,
  };
  let worldBookEntryCache: { key: string; at: number; entries: WorldBookEntrySnapshot[] } | null = null;
  const lastPostUserMsg = new Map<string, string>();

  async function resolveCortexForTurn(
    chatId: string,
    queryText: string,
    userId?: string,
    signal?: AbortSignal,
  ): Promise<string | null> {
    const cfg = store.getConfig().cortexMemory;
    if (!cfg?.enabled || !cortexStatus.supported || !isRealChatId(chatId)) return null;
    const res = await queryCortexContext(host, {
      chatId,
      queryText,
      userId,
      topK: cfg.topK,
      maxChars: cfg.maxChars,
      signal,
    });
    cortexStatus.supported = res.supported;
    cortexStatus.lastMatchedCount = res.items.length;
    cortexStatus.lastError = res.error;
    cortexStatus.lastQueriedAt = new Date().toISOString();
    return res.summaryText || null;
  }

  function getEffectiveWorldBookIds(): string[] {
    const cfg = store.getConfig().worldBookContext;
    if (cfg.mode === "manual") return cfg.bookIds;
    return worldBookCatalog.autoDetectedIds;
  }

  async function detectForChat(
    chatId: string,
    userId?: string,
    activatedWorldInfo?: readonly unknown[],
  ): Promise<string[]> {
    if (!isRealChatId(chatId)) {
      worldBookCatalog.autoDetectedIds = [];
      worldBookCatalog.detectedSources = {};
      worldBookCatalog.detectedChatId = "";
      return [];
    }
    const detected = await detectActiveChatWorldBooks(host, chatId, worldBookCatalog.books, {
      userId,
      activatedWorldInfo,
    });
    worldBookCatalog.autoDetectedIds = detected.bookIds;
    worldBookCatalog.detectedSources = detected.sources;
    worldBookCatalog.detectedChatId = chatId;
    if (detected.error && !worldBookCatalog.lastError) {
      worldBookCatalog.lastError = detected.error;
    }
    return detected.bookIds;
  }

  async function refreshWorldBookCatalog(userId?: string, chatId?: string): Promise<WorldBookCatalogState> {
    const res = await listHostWorldBooks(host, userId);
    worldBookCatalog.supported = res.supported;
    worldBookCatalog.books = res.books;
    worldBookCatalog.lastError = res.error;
    worldBookCatalog.loadedAt = new Date().toISOString();
    worldBookEntryCache = null;

    if (res.supported && !res.error) {
      const targetChat = chatId && isRealChatId(chatId) ? chatId : activeChatId;
      await detectForChat(targetChat, userId);
      const effectiveIds = getEffectiveWorldBookIds();
      if (effectiveIds.length > 0) {
        await getLinkedWorldBookEntries(effectiveIds, userId, true);
      } else {
        worldBookCatalog.entryCount = 0;
        worldBookCatalog.lastMatchedCount = 0;
      }
    }
    return worldBookCatalog;
  }

  async function getLinkedWorldBookEntries(
    bookIds: readonly string[],
    userId?: string,
    force = false,
  ): Promise<WorldBookEntrySnapshot[]> {
    if (!bookIds.length || typeof host.world_books?.entries?.list !== "function") {
      worldBookCatalog.entryCount = 0;
      return [];
    }
    const cleanUid = userId?.trim() || "";
    const key = `${cleanUid}:${[...bookIds].sort().join(",")}`;
    const now = Date.now();
    if (!force && worldBookEntryCache && worldBookEntryCache.key === key && now - worldBookEntryCache.at < 15_000) {
      return worldBookEntryCache.entries;
    }
    const knownNames = new Map(worldBookCatalog.books.map(b => [b.id, b.name]));
    const loaded = await fetchWorldBookEntries(host, bookIds, knownNames, userId);
    worldBookEntryCache = { key, at: now, entries: loaded.entries };
    worldBookCatalog.entryCount = loaded.entries.length;
    worldBookCatalog.latestChapter = pickLatestChapterSummary(loaded.entries);
    worldBookCatalog.parsedCodex = parseLumiBooksCodex(loaded.entries);
    worldBookCatalog.loadedAt = new Date().toISOString();
    worldBookCatalog.lastError = loaded.errors.length > 0 ? loaded.errors.join(" | ") : null;
    return loaded.entries;
  }

  async function resolveWorldBookContextForTurn(
    session: ChatSessionRecord,
    queryText: string,
    userId?: string,
    activatedWorldInfo?: readonly unknown[],
  ): Promise<{ summaryText: string; dedupeText: string } | null> {
    const cfg = store.getConfig().worldBookContext;
    if (!cfg.enabled) return null;

    if (cfg.mode === "auto") {
      if (
        worldBookCatalog.supported &&
        (!worldBookCatalog.loadedAt || (worldBookCatalog.lastError && Boolean(userId)))
      ) {
        await refreshWorldBookCatalog(userId, session.chatId);
      } else if (
        worldBookCatalog.detectedChatId !== session.chatId ||
        (worldBookCatalog.autoDetectedIds.length === 0 && Array.isArray(activatedWorldInfo) && activatedWorldInfo.length > 0)
      ) {
        await detectForChat(session.chatId, userId, activatedWorldInfo);
      }
    }

    const effectiveIds = getEffectiveWorldBookIds();
    if (effectiveIds.length === 0) {
      worldBookCatalog.lastMatchedCount = 0;
      return null;
    }
    const entries = await getLinkedWorldBookEntries(effectiveIds, userId);
    if (entries.length === 0) {
      worldBookCatalog.lastMatchedCount = 0;
      return null;
    }
    const names = [
      ...session.story.cast.characters.filter(c => c.presence === "present").map(c => c.name),
      ...session.story.world.activeTimers.slice(0, 3).map(t => t.label),
      ...session.story.world.threads.filter(t => t.status === "active").slice(0, 3).map(t => t.text),
    ];
    const selected = selectRelevantWorldBookContext(entries, {
      queryText,
      names,
      maxChars: cfg.maxChars,
      maxItems: 6,
    });
    worldBookCatalog.lastMatchedCount = selected.items.length;
    worldBookCatalog.lastMatched = selected.items.map(item => ({
      bookName: item.bookName,
      label: item.label,
      score: Number(item.score.toFixed(1)),
      excerpt: item.text,
      constant: item.constant,
    }));
    return { summaryText: selected.summaryText, dedupeText: selected.dedupeText };
  }
  const userIdByChat = new Map<string, string>();
  let lastUserId: string | undefined;
  let activeChatId = "";
  let lastErrorToastKey = "";
  let lastErrorToastAt = 0;

  function notifyDecisionFailure(message: string, code: string | null, userId?: string): void {
    diagnostics.record("decisions", "degraded", (code || "FAILED").slice(0, 32).toUpperCase());
    const now = Date.now();
    if (message === lastErrorToastKey && now - lastErrorToastAt < 30_000) return;
    lastErrorToastKey = message;
    lastErrorToastAt = now;
    host.sendToFrontend({ type: "toast", level: "error", text: message }, userId);
  }

  function rememberUserId(chatId: string | undefined, userId: unknown): string | undefined {
    const clean = typeof userId === "string" && userId.trim() ? userId.trim() : undefined;
    if (clean) {
      lastUserId = clean;
      if (isRealChatId(chatId)) userIdByChat.set(chatId, clean);
    }
    return clean;
  }

  function resolveUserId(chatId?: string, explicitUserId?: unknown): string | undefined {
    const remembered = rememberUserId(chatId, explicitUserId);
    return remembered ?? (isRealChatId(chatId) ? userIdByChat.get(chatId) : undefined) ?? lastUserId;
  }

  const caps = detectCapabilities(host.host?.capabilities);
  diagnostics.record("backend", "ready", "V4_STARTED");
  diagnostics.record(
    "decisions",
    host.decisions?.evaluate ? "connected" : "unavailable",
    host.decisions?.evaluate ? "API_PRESENT" : "API_MISSING",
  );
  diagnostics.record(
    "preset",
    host.presets?.getActive ? "connected" : "unavailable",
    host.presets?.getActive ? "API_PRESENT" : "API_MISSING",
  );

  function subscribe(eventName: string, handler: (payload: Record<string, unknown>) => void | Promise<void>) {
    if (host.events?.on) return host.events.on(eventName, handler);
    if (host.on) return host.on(eventName, handler);
    return undefined;
  }

  async function refreshPreset(
    chatId: string,
    explicitPresetId?: string | null,
    explicitUserId?: unknown,
  ): Promise<ActivePresetSnapshot> {
    const realChat = isRealChatId(chatId) ? chatId : undefined;
    const uid = resolveUserId(realChat, explicitUserId);
    const key = realChat ?? "__default__";
    return presetRefreshWork.run(key, async () => {
      const snap = await readActivePresetSnapshot(host, realChat, explicitPresetId, uid);
      presetCache.set(key, snap);
      if (snap.error) {
        diagnostics.record(
          "preset",
          "degraded",
          `${uid ? "U1_" : "U0_"}${snap.error.slice(0, 36).toUpperCase().replace(/[^A-Z0-9_]/g, "_")}`,
        );
      } else if (snap.presetId) {
        diagnostics.record("preset", "connected", snap.hasNpcLives ? "WEFT_V141" : snap.isWeft ? "WEFT_OK" : "NON_WEFT");
      } else {
        diagnostics.record("preset", "unknown", uid ? "U1_NO_PRESET" : "U0_NO_PRESET");
      }
      return snap;
    });
  }

  function getCachedPreset(chatId: string): ActivePresetSnapshot {
    const key = isRealChatId(chatId) ? chatId : "__default__";
    return presetCache.get(key) ?? presetCache.get("__default__") ?? emptyPresetSnapshot(null);
  }

  function getCachedDecisionCatalog(userId?: string): DecisionCatalogState {
    const key = userId?.trim() || "__default__";
    return decisionCatalogCache.get(key) ?? decisionCatalogCache.get("__default__") ?? emptyDecisionCatalog(host);
  }

  async function refreshDecisionModels(
    effectiveUserId: string | undefined,
    connectionId: string,
    baseCatalog?: DecisionCatalogState,
  ): Promise<DecisionCatalogState> {
    const key = effectiveUserId?.trim() || "__default__";
    const current = baseCatalog ?? getCachedDecisionCatalog(effectiveUserId);
    const trimmedConn = connectionId.trim();
    const next: DecisionCatalogState = {
      ...current,
      modelsSupported: Boolean(host.decisions?.getModels),
      modelsConnectionId: trimmedConn,
      models: [],
      modelsError: null,
    };

    if (!trimmedConn || !host.decisions?.getModels) {
      decisionCatalogCache.set(key, next);
      return next;
    }

    try {
      const rawModels = effectiveUserId
        ? await host.decisions.getModels(trimmedConn, { userId: effectiveUserId })
        : await host.decisions.getModels(trimmedConn);
      next.models = normalizeDecisionModels(rawModels);
    } catch (err) {
      next.modelsError = err instanceof Error ? err.message : "Could not load models";
      diagnostics.record("decisions", "degraded", "MODELS_LIST_FAILED");
    }
    decisionCatalogCache.set(key, next);
    return next;
  }

  async function refreshDecisionCatalog(
    effectiveUserId?: string,
    preferredConnectionId?: string,
  ): Promise<DecisionCatalogState> {
    const key = effectiveUserId?.trim() || "__default__";
    const next = emptyDecisionCatalog(host);

    if (!host.decisions?.listConnections) {
      decisionCatalogCache.set(key, next);
      return next;
    }

    try {
      const rawConns = effectiveUserId
        ? await host.decisions.listConnections({ userId: effectiveUserId })
        : await host.decisions.listConnections();
      next.connections = normalizeDecisionConnections(rawConns);
      diagnostics.record(
        "decisions",
        "connected",
        next.connections.length > 0 ? `CONNS_${next.connections.length}` : "CONNS_EMPTY",
      );
    } catch (err) {
      next.error = err instanceof Error ? err.message : "Could not list Decision connections";
      diagnostics.record("decisions", "degraded", "CONNS_LIST_FAILED");
      decisionCatalogCache.set(key, next);
      return next;
    }

    const explicitConn = (preferredConnectionId ?? store.getConfig().decisionConnectionId ?? "").trim();
    const fallbackConn =
      next.connections.find(c => c.isDefault)?.id ??
      next.connections[0]?.id ??
      "";
    const targetConn = explicitConn || fallbackConn;
    if (!targetConn) {
      decisionCatalogCache.set(key, next);
      return next;
    }
    return refreshDecisionModels(effectiveUserId, targetConn, next);
  }

  async function getSessionOrPreview(chatId: string): Promise<ChatSessionRecord> {
    return isRealChatId(chatId) ? store.getSession(chatId) : createChatSession("__preview__");
  }

  async function safeSaveSession(session: ChatSessionRecord, userId?: string): Promise<boolean> {
    if (!isRealChatId(session.chatId)) return false;
    try {
      await store.saveSession(session);
      return true;
    } catch {
      host.sendToFrontend({ type: "toast", level: "error", text: "Storage write failed — check diagnostics." }, userId);
      return false;
    }
  }

  // Cached per user: the state payload is built synchronously
  const writerConnections = new Map<string, { id: string; name: string; model: string }[]>();
  async function refreshWriterConnections(userId?: string): Promise<boolean> {
    if (!host.connections?.list) return false;
    try {
      const raw = (await host.connections.list(userId)) as unknown;
      const rows = (Array.isArray(raw) ? raw : (raw as { data?: unknown[] } | null)?.data ?? []) as Record<string, unknown>[];
      writerConnections.set(userId ?? "", rows
        .filter(r => typeof r?.id === "string")
        .map(r => ({ id: String(r.id), name: String(r.name ?? r.id), model: String(r.model ?? "") })));
      return true;
    } catch {
      diagnostics.record("generation", "degraded", "CONNECTIONS_UNAVAILABLE");
      return false;
    }
  }

  function buildPayload(
    type: "init_state" | "state_updated",
    session: ChatSessionRecord,
    preset: ActivePresetSnapshot,
    userId?: string,
  ): BackendStatePayload {
    const config = store.getConfig();
    const conflicts = detectPresetConflicts(preset, config);
    const minute = session.story.world.clock?.minuteOfDay ?? null;
    const deadlines = minute !== null ? questDeadlines(session.story.rpg, minute) : [];
    const effectiveUid = resolveUserId(isRealChatId(session.chatId) ? session.chatId : undefined, userId);

    return {
      type,
      chatId: session.chatId,
      version: COMPANION_VERSION,
      config,
      modules: store.getModules(),
      publicView: buildPublicStoryView(session.story),
      rawCast: session.story.cast,
      rawWorld: session.story.world,
      rawRpg: session.story.rpg,
      rawCodex: session.story.codex,
      rawComms: session.story.communications,
      deadlines,
      decisionLog: session.decisionLog,
      lastError: session.meta.lastError ?? null,
      auditFlags: session.auditFlags,
      directorQueue: session.meta.directorQueue ?? [],
      knowledge: session.meta.knowledge ?? [],
      knowSuggestions: session.meta.knowSuggestions ?? [],
      intentions: session.meta.intentions ?? [],
      placeSetting: settingFor(session.meta, session.story.world.place?.raw),
      placeOverride: session.meta.placeOverrides?.[placeKey(session.story.world.place?.raw)] ?? null,
      plans: session.meta.plans ?? [],
      autoLog: session.meta.autoLog ?? [],
      growth: session.meta.growth ?? [],
      intentionError: session.meta.intentionError ?? null,
      writerConnections: writerConnections.get(resolveUserId(session.chatId, userId) ?? "") ?? [],
      promises: session.meta.promises ?? [],
      rollback: session.meta.rollback?.lines ?? null,
      forkDiff: session.meta.forkDiff ?? null,
      pages: session.meta.pages ?? [],
      lastRecall: session.meta.lastRecall ?? null,
      recallLog: session.meta.recallLog ?? [],
      provisionalCastIds: session.story.cast.characters
        .filter(c => isProvisionalCharacter(session.story, c))
        .map(c => c.id),
      laggingCount: findLaggingItems(session.story, 2).length,
      worldPulse: collectWorldPulse(session.story, {
        maxItems: 6,
        includeOnCooldown: true,
        cooldowns: session.meta.worldTickCooldowns ?? {},
      }),
      lastWorldTick: session.meta.lastWorldTick ?? null,
      meterHistory: session.meta.meterHistory ?? [],
      meterTrends: computeMeterTrends(session.meta.meterHistory, session.story.turn, 10),
      coGmWhisper: buildCoGmWhisper({
        lastDecision: session.decisionLog[0] ?? null,
        lastRecall: session.meta.lastRecall ?? null,
        lastWorldTick: session.meta.lastWorldTick ?? null,
        worldBookMatched: worldBookCatalog.lastMatchedCount,
        turn: session.story.turn,
      }),
      duplicateHints: findPossibleDuplicateCast(session.story),
      previouslyOn: buildPreviouslyOnRecap(session.story, session.meta.meterHistory, {
        deadlines,
        chapterSummary:
          store.getConfig().worldBookContext.enabled ? worldBookCatalog.latestChapter : null,
      }),
      decisionCatalog: getCachedDecisionCatalog(effectiveUid),
      worldBookCatalog: {
        ...worldBookCatalog,
        books: [...worldBookCatalog.books],
        autoDetectedIds: [...worldBookCatalog.autoDetectedIds],
        detectedSources: { ...worldBookCatalog.detectedSources },
        lastMatched: [...worldBookCatalog.lastMatched],
        parsedCodex: [...worldBookCatalog.parsedCodex],
      },
      cortexStatus: { ...cortexStatus },
      resolvedSuggestions:
        store.getConfig().worldBookContext.enabled && worldBookEntryCache?.entries.length
          ? findResolvedWorldItemsFromBook(session.story, worldBookEntryCache.entries)
          : [],
      preset: {
        presetId: preset.presetId,
        presetName: preset.presetName,
        source: preset.source,
        cacheRevision: preset.cacheRevision,
        isWeft: preset.isWeft,
        versionHint: preset.versionHint,
        hasNpcLives: preset.hasNpcLives,
        error: preset.error,
        variables: preset.readings.map(r => ({
          blockId: r.definition.blockId,
          blockName: r.definition.blockName,
          name: r.definition.name,
          type: r.definition.type,
          label: r.definition.label,
          description: r.definition.description,
          value: r.value,
          defaultValue: r.definition.defaultValue,
          source: r.source,
          options: r.definition.options,
          min: r.definition.min,
          max: r.definition.max,
          step: r.definition.step,
        })),
      },
      conflicts,
      backups: store.getBackups().map(b => ({
        id: b.id,
        createdAt: b.createdAt,
        kind: b.kind,
        reason: b.reason,
      })),
      diagnostics: diagnostics.snapshot(),
      capabilities: {
        decisions: Boolean(host.decisions?.evaluate),
        presets: Boolean(host.presets?.getActive),
        chat: Boolean(host.chat?.getMessages),
        generation: Boolean(
          host.generate?.quiet ||
          host.generation?.generate ||
          host.generation?.generateQuiet,
        ),
        decisionsV1: caps.decisions,
        worldBooks: Boolean(host.world_books?.list && host.world_books?.entries?.list),
        cortex: Boolean(host.memories?.cortex?.query || host.memories?.cortex?.getCached),
      },
    };
  }

  function pushUpdate(
    session: ChatSessionRecord,
    userId?: string,
    type: "init_state" | "state_updated" = "state_updated",
    reason?: "chat_switch",
  ) {
    const preset = getCachedPreset(session.chatId);
    const payload = buildPayload(type, session, preset, userId);
    if (reason) payload.reason = reason;
    host.sendToFrontend(payload, userId);
  }

  // Optional non-destructive XML closer for truncated assistant messages
  if (typeof host.registerMessageContentProcessor === "function") {
    host.registerMessageContentProcessor((content, ctx) => {
      if (!store.getConfig().features.xmlAutoHealer) return content;
      if (ctx?.role === "user" || ctx?.role === "system") return content;
      if (!content || typeof content !== "string") return content;
      return healWeftXmlSafe(content);
    });
  }

  // Optional compact macro
  if (typeof host.registerMacro === "function") {
    const macro = (name: string, description: string, handler: (ctx?: SpindleMacroContext) => Promise<string>) =>
      host.registerMacro!({ name, category: "extension:weft_companion", description, volatile: true, handler });

    macro("weft_state", "Current story clock, place, arc and who is present.", async ctx => {
      await store.ready;
      const id = ctx?.env?.chat?.id ?? activeChatId;
      if (!isRealChatId(id)) return "";
      const session = await store.getSession(id);
      const w = session.story.world;
      const bits: string[] = [];
      if (w.clock) bits.push(w.clock.raw);
      if (w.place) bits.push(w.place.raw);
      if (w.arc || w.phase) bits.push(`${w.arc ?? "?"}/${w.phase ?? "?"}`);
      const present = session.story.cast.characters.filter(c => c.presence === "present").map(c => c.name);
      if (present.length) bits.push(`Present: ${present.join(", ")}`);
      return bits.join(" | ");
    });
    // Resolved while the prompt is assembled, before this turn's decisions exist: hold the place only
    macro("weft_director", "Slot for the Weft Companion director block.", async () => {
      await store.ready;
      return store.getConfig().enabled ? DIRECTOR_SLOT : "";
    });
  }

  /** The latest user message exactly as stored, and whether nothing has answered it yet. */
  async function readStoredUser(chatId: string, messageId?: string) {
    if (!host.chat?.getMessages) return null;
    try {
      const list = await host.chat.getMessages(chatId, { tail: 6, includeExtra: false });
      let at = messageId ? list.findIndex(m => m.id === messageId) : -1;
      if (at < 0) {
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].role === "user") {
            at = i;
            break;
          }
        }
      }
      if (at < 0 || list[at].role !== "user") return null;
      // An empty assistant row may already exist for the reply being generated
      const isNewest = list.slice(at + 1).every(m => !String(m.content ?? "").trim());
      return { id: list[at].id, content: String(list[at].content ?? ""), isNewest };
    } catch {
      return null;
    }
  }

  // Cache-safe pre-turn interceptor
  host.registerInterceptor(async (messages, context) => {
    await store.ready;
    const chatId = context.chatId ?? activeChatId;
    if (!isRealChatId(chatId)) return { messages: stripDirectorSlot(messages) };
    activeChatId = chatId;

    const session = await store.getSession(chatId);
    const cachedPreset = presetCache.get(chatId);
    const preset =
      !cachedPreset ||
      (cachedPreset.error && Boolean(resolveUserId(chatId, context.userId))) ||
      (context.presetId && cachedPreset.presetId !== context.presetId)
        ? await refreshPreset(chatId, context.presetId ?? null, context.userId)
        : cachedPreset;
    const genType = String(context.generationType ?? "normal");
    // Background calls, including the writer's, must not replace the pending story turn
    if (genType === "quiet") return { messages: stripDirectorSlot(messages) };

    // Extract latest real player message strictly via __isChatHistory === true (ignores unflagged preset nudges!)
    const lastUser = findLatestUserInput(messages);
    const userText = lastUser ? extractMessageText(lastUser.content) : "";
    if (userText) lastPostUserMsg.set(chatId, userText);

    const hadTap = Boolean(session.meta.verifiedChoiceTap);
    const prevLogLen = session.decisionLog.length;
    const prevLastError = session.meta.lastError ?? null;
    const prevRecallTurn = session.meta.lastRecall?.turn ?? -1;
    const prevRecallLogLen = session.meta.recallLog?.length ?? 0;
    const prevRecallLogAt = session.meta.recallLog?.[0]?.at ?? "";
    const prevBlockAt = session.meta.lastDirectorBlock?.at ?? "";
    const prevTickTurn = session.meta.lastWorldTick?.turn ?? -1;

    const tx = lifecycle.beginFromInterceptor({
      chatId,
      generationType: genType,
      userMessage: userText,
      verifiedTap: session.meta.verifiedChoiceTap
        ? {
            actionId: session.meta.verifiedChoiceTap.actionId,
            text: session.meta.verifiedChoiceTap.text,
            kind: session.meta.verifiedChoiceTap.kind,
            modifier: session.meta.verifiedChoiceTap.modifier,
          }
        : null,
    });

    const resolvedUserId = resolveUserId(chatId, context.userId);
    const [wbCtx, cortexCtx] = await Promise.all([
      resolveWorldBookContextForTurn(session, userText, resolvedUserId, context.activatedWorldInfo),
      resolveCortexForTurn(chatId, userText, resolvedUserId, context.signal),
    ]);
    const outcome = await runPreTurnDirector({
      host,
      session,
      config: store.getConfig(),
      modules: store.getModules(),
      presetVars: preset.byName,
      messages,
      context,
      userId: resolvedUserId,
      worldBookContext: wbCtx,
      cortexContext: cortexCtx,
      // Only read the chat when a choice roll could apply to this turn
      storedUser:
        store.getConfig().enabled &&
        store.getConfig().ownership.dice !== "disabled" &&
        (store.getConfig().ownership.dice !== "native" || hadTap || session.meta.lastChoiceRoll)
          ? await readStoredUser(chatId, lastUser?.sourceMessageId)
          : null,
    });

    lifecycle.attachDirectorOutcome(tx, {
      sceneMode: outcome.sceneMode,
      proposedCooldowns: outcome.proposedCooldowns,
      proposedWorldTickCooldowns: outcome.proposedWorldTickCooldowns,
      consumedDirectorNoteIds: outcome.consumedDirectorNoteIds,
    });

    diagnostics.record(
      "interceptor",
      outcome.skippedReason ? "ready" : "working",
      outcome.skippedReason ?? "DIRECTOR_APPLIED",
    );

    // Persist if tap was consumed/cleared, dice rolled, module injected, recall updated, world tick recorded, OOC detected, or Decision log updated.
    // Proposed cooldowns, worldTickCooldowns, and directorQueue consumption remain deferred until GENERATION_ENDED succeeds.
    if (
      outcome.diceRoll ||
      outcome.injectedModules.length > 0 ||
      outcome.recalledCount > 0 ||
      outcome.worldTickCount > 0 ||
      outcome.isOoc ||
      (hadTap && !session.meta.verifiedChoiceTap) ||
      (session.meta.lastRecall?.turn ?? -1) !== prevRecallTurn ||
      (session.meta.lastError ?? null) !== prevLastError ||
      (session.meta.recallLog?.length ?? 0) !== prevRecallLogLen ||
      (session.meta.recallLog?.[0]?.at ?? "") !== prevRecallLogAt ||
      (session.meta.lastDirectorBlock?.at ?? "") !== prevBlockAt ||
      (session.meta.lastWorldTick?.turn ?? -1) !== prevTickTurn ||
      session.decisionLog.length !== prevLogLen
    ) {
      await safeSaveSession(session, resolvedUserId);
      if (session.meta.lastError && session.meta.lastError !== prevLastError) {
        const latest = session.decisionLog[0];
        notifyDecisionFailure(session.meta.lastError, latest?.errorCode ?? "ERROR", resolvedUserId);
      }
      pushUpdate(session, resolvedUserId);
    }

    // Paths that skip the director (OOC, disabled, quiet) must not send the raw slot
    return { ...outcome.result, messages: stripDirectorSlot(outcome.result.messages) };
  }, 50);

  async function readStoryLines(chatId: string): Promise<StoryLine[]> {
    const list = (await host.chat?.getMessages?.(chatId)) ?? [];
    return list.map(m => ({ id: m.id, role: String(m.role), text: getActiveMessageContent(m) }));
  }

  // Runs after the turn is saved, one chat at a time, so the reply is never held up
  const intentionQueue = new Map<string, Promise<void>>();
  function queueIntentions(session: ChatSessionRecord, messageId: string, userId?: string) {
    const turn = session.story.turn;
    const run = async () => {
      const outcome = await writeIntentions({ host, session, messageId, turn, userId, connectionId: store.getConfig().intentionConnectionId || undefined, readMessages: () => readStoryLines(session.chatId) });
      if (outcome === "failed") {
        diagnostics.record("generation", "degraded", "INTENTIONS_FAILED");
        if (activeChatId === session.chatId) pushUpdate(session, userId);
      }
      // A reset or restore during the call replaces the session; do not save over it
      if (outcome !== "applied" || (await store.getSession(session.chatId)) !== session) return;
      await safeSaveSession(session, userId);
      if (activeChatId === session.chatId) pushUpdate(session, userId);
    };
    const chain = (intentionQueue.get(session.chatId) ?? Promise.resolve())
      .then(run)
      .catch(() => diagnostics.record("generation", "degraded", "INTENTIONS_FAILED"));
    intentionQueue.set(session.chatId, chain);
  }

  // Shares the writer queue, so intentions and plans never write over each other
  function queueAutopilot(session: ChatSessionRecord, messageId: string, userId?: string) {
    const turn = session.story.turn;
    const run = async () => {
      if ((await store.getSession(session.chatId)) !== session) return;
      const changed = await runAutopilot({ host, session, config: store.getConfig(), messageId, turn, userId, readMessages: () => readStoryLines(session.chatId),
        resolved: store.getConfig().worldBookContext.enabled && worldBookEntryCache?.entries.length
          ? findResolvedWorldItemsFromBook(session.story, worldBookEntryCache.entries) : [] });
      if (!changed || (await store.getSession(session.chatId)) !== session) return;
      await safeSaveSession(session, userId);
      if (activeChatId === session.chatId) pushUpdate(session, userId);
    };
    const chain = (intentionQueue.get(session.chatId) ?? Promise.resolve())
      .then(run)
      .catch(() => diagnostics.record("generation", "degraded", "AUTOPILOT_FAILED"));
    intentionQueue.set(session.chatId, chain);
  }

  const planning = new Set<string>();

  // Generation lifecycle events
  subscribe("GENERATION_STARTED", payload => {
    lifecycle.attachStarted({
      generationId: typeof payload.generationId === "string" ? payload.generationId : undefined,
      chatId: typeof payload.chatId === "string" ? payload.chatId : undefined,
      targetMessageId: typeof payload.targetMessageId === "string" ? payload.targetMessageId : undefined,
      targetSwipeId: typeof payload.targetSwipeId === "number" ? payload.targetSwipeId : undefined,
      backgroundSwipe: Boolean(payload.backgroundSwipe),
    });
  });

  subscribe("GENERATION_STOPPED", payload => {
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    const genId = typeof payload.generationId === "string" ? payload.generationId : undefined;
    if (isRealChatId(chatId)) lifecycle.discard(chatId, genId);
    diagnostics.record("generation", "ready", "STOPPED_DISCARDED");
  });

  subscribe("GENERATION_ENDED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    const genId = typeof payload.generationId === "string" ? payload.generationId : undefined;
    const tx = lifecycle.consumeEnded({ generationId: genId, chatId });

    if (payload.error) {
      diagnostics.record("generation", "degraded", "GENERATION_ERROR");
      return;
    }

    if (!isRealChatId(chatId)) return;
    activeChatId = chatId;

    if (tx && !shouldTrackGeneration(tx)) {
      diagnostics.record("generation", "ready", "IGNORED_NON_STORY");
      return;
    }

    const messageId = typeof payload.messageId === "string" ? payload.messageId : tx?.targetMessageId ?? undefined;
    const kind = String(tx?.generationType ?? "normal").toLowerCase();

    let content = typeof payload.content === "string" ? payload.content : "";
    // Continuation payloads may contain only the appended delta; re-read full stored message when available
    const resolvedUserId = resolveUserId(chatId, payload.userId);
    if (kind === "continue" && host.chat?.getMessages) {
      try {
        const list = await host.chat.getMessages(chatId);
        const match =
          (messageId ? list.find(m => m.id === messageId) : undefined) ??
          [...list].reverse().find(m => m.role === "assistant");
        if (match) {
          const full = getActiveMessageContent(match);
          if (full.trim()) content = full;
        }
      } catch {
        // Fall back to payload.content
      }
    }

    if (!content.trim()) {
      diagnostics.record("parser", "degraded", "EMPTY_GENERATION_CONTENT");
      return;
    }

    const session = await store.getSession(chatId);

    // If regenerate, swipe, or continue replaces an existing message, roll back to prior checkpoint first
    if ((kind === "regenerate" || kind === "swipe" || kind === "continue") && messageId) {
      let prior = findCheckpointBefore(session, messageId);
      // No usable checkpoint: rebuild from the messages before this one so it is not counted twice
      if (!prior && host.chat?.getMessages) {
        try {
          const list = await host.chat.getMessages(chatId);
          const at = list.findIndex(m => m.id === messageId);
          if (at >= 0) prior = recoverStoryFromMessages(list.slice(0, at), { mode: "full", aiMeters: session.meta.aiMeters }).story;
        } catch {
          // Keep the current story
        }
      }
      if (prior) {
        // Keep edits, pins and locks the player made since the checkpoint
        session.story = preserveManualState(session.story, prior, { lockedOnly: true });
      }
    }

    const cachedPreset = presetCache.get(chatId);
    const preset =
      !cachedPreset || (cachedPreset.error && Boolean(resolveUserId(chatId, payload.userId)))
        ? await refreshPreset(chatId, undefined, payload.userId)
        : cachedPreset;
    const sourceId = buildSourceId(
      messageId,
      tx?.targetSwipeId ?? null,
      genId ?? `turn-${Date.now()}`,
    );

    // Continue only adds to a reply, so its changes stand; anything else replaces it
    if (kind === "continue") {
      for (const e of session.meta.autoLog ?? []) if (e.source.messageId === messageId) e.source.hash = textHash(content);
    } else {
      rollBack(session.meta, source => source.messageId === messageId, session.story);
    }
    const prevPostError = session.meta.lastError ?? null;
    const postUserMsg = tx?.userMessage || lastPostUserMsg.get(chatId) || "";
    const postQuery = `${postUserMsg}\n${content.slice(-800)}`;
    const [wbPostCtx, cortexPostCtx] = await Promise.all([
      resolveWorldBookContextForTurn(session, postQuery, resolvedUserId),
      resolveCortexForTurn(chatId, postQuery, resolvedUserId),
    ]);
    const outcome = await runPostTurnDirectorSafe({
      host,
      session,
      config: store.getConfig(),
      presetVars: preset.byName,
      sourceId,
      messageId,
      content,
      userMessage: postUserMsg,
      sceneMode: tx?.sceneMode ?? null,
      proposedCooldowns: tx?.proposedCooldowns,
      proposedWorldTickCooldowns: tx?.proposedWorldTickCooldowns,
      consumedDirectorNoteIds: tx?.consumedDirectorNoteIds,
      worldBookContext: wbPostCtx?.summaryText ?? null,
      cortexContext: cortexPostCtx,
      userId: resolvedUserId,
      onImmediateUpdate: () => {
        diagnostics.record("parser", "ready", `TURN_${session.story.turn}`);
        pushUpdate(session, resolvedUserId);
      },
    });

    await safeSaveSession(session);
    if (session.meta.lastError && session.meta.lastError !== prevPostError) {
      const latest = session.decisionLog[0];
      notifyDecisionFailure(session.meta.lastError, latest?.errorCode ?? "ERROR", resolvedUserId);
    }
    if (outcome.applied) {
      pushUpdate(session, resolvedUserId);
      if (messageId && store.getConfig().features.intentions && !isOocText(postUserMsg)) queueIntentions(session, messageId, resolvedUserId);
      if (messageId && store.getConfig().features.autopilot && !isOocText(postUserMsg)) queueAutopilot(session, messageId, resolvedUserId);
    }
  });

  function rebaseMetaAfterRecovery(session: ChatSessionRecord, mode: RecoveryMode): void {
    const t = session.story.turn;
    const full = mode === "full";
    if (full || (session.meta.lastWorldTick && session.meta.lastWorldTick.turn !== t && session.meta.lastWorldTick.turn > t) || (session.meta.lastWorldTick && Math.abs(t - session.meta.lastWorldTick.turn) > 25)) {
      session.meta.lastWorldTick = null;
    }
    if (full || (session.meta.lastRecall && (session.meta.lastRecall.turn > t + 1 || Math.abs(t - session.meta.lastRecall.turn) > 25))) {
      session.meta.lastRecall = null;
    }
    if (full) {
      session.meta.worldTickCooldowns = {};
      session.meta.moduleCooldowns = {};
    } else {
      const wt = session.meta.worldTickCooldowns;
      if (wt) {
        for (const [k, v] of Object.entries(wt)) {
          if (typeof v === "number" && v > t) delete wt[k];
        }
      }
      for (const [k, v] of Object.entries(session.meta.moduleCooldowns ?? {})) {
        if (typeof v === "number" && v > t) delete session.meta.moduleCooldowns[k];
      }
    }
  }

  // Safe active-swipe rebuild helper for edit/delete/swipe navigation
  async function rebuildChatQuick(chatId: string, messages?: SpindleChatMessage[]) {
    if (!isRealChatId(chatId)) return;
    if (!messages && !host.chat?.getMessages) return;
    const uid = resolveUserId(chatId, undefined);
    const list = messages ?? (await host.chat!.getMessages(chatId));
    const session = await store.getSession(chatId);
    const previous = session.meta.rollback?.before ?? session.story;
    const recovered = recoverStoryFromMessages(list, { mode: "full", aiMeters: session.meta.aiMeters });
    session.story = autoMergeDuplicateCast(preserveManualState(session.story, recovered.story)).story;
    rebaseMetaAfterRecovery(session, "full");
    clearCheckpoints(session);
    session.meta.knowSuggestions = [];
    const liveText = new Map(list.map(m => [m.id, textHash(getActiveMessageContent(m))]));
    rollBack(session.meta, source => liveText.get(source.messageId) !== source.hash, session.story);
    session.meta.intentions = reconcileIntentions(
      session.meta.intentions ?? [],
      new Map(list.map(m => [m.id, textHash(getActiveMessageContent(m))])),
    );
    const lines = diffStories(previous, session.story);
    session.meta.rollback = lines.length ? { before: previous, lines } : null;
    // Drop warnings and meter history left over from deleted or replaced replies
    session.auditFlags = session.auditFlags.filter(f => f.turn <= session.story.turn);
    session.meta.meterHistory = (session.meta.meterHistory ?? []).filter(e => e.turn <= session.story.turn);
    await safeSaveSession(session, uid);
    diagnostics.record("recovery", "ready", `REBUILT_${recovered.appliedTurns}`);
    pushUpdate(session, uid);
  }

  subscribe("MESSAGE_SWIPED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    if (!isRealChatId(chatId)) return;
    rememberUserId(chatId, payload.userId);
    const action = String(payload.action ?? "");
    if (action === "navigated" || action === "deleted") {
      await rebuildChatQuick(chatId);
    }
  });

  subscribe("MESSAGE_EDITED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    if (!isRealChatId(chatId)) return;
    rememberUserId(chatId, payload.userId);
    await rebuildChatQuick(chatId);
  });

  subscribe("MESSAGE_DELETED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    if (!isRealChatId(chatId)) return;
    rememberUserId(chatId, payload.userId);
    await rebuildChatQuick(chatId);
  });

  subscribe("CHAT_SWITCHED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : "";
    if (!isRealChatId(chatId)) {
      activeChatId = "";
      await refreshPreset("", undefined, payload.userId);
      pushUpdate(createChatSession("__preview__"), resolveUserId(undefined, payload.userId), "init_state", "chat_switch");
      return;
    }
    activeChatId = chatId;
    const session = await store.getSession(chatId);
    await refreshPreset(chatId, undefined, payload.userId);
    pushUpdate(session, resolveUserId(chatId, payload.userId), "init_state", "chat_switch");
  });

  subscribe("PRESET_CHANGED", async payload => {
    await store.ready;
    const presetId = typeof payload.presetId === "string" ? payload.presetId : null;
    if (!isRealChatId(activeChatId)) {
      await refreshPreset("", presetId, payload.userId);
      pushUpdate(createChatSession("__preview__"), resolveUserId(undefined, payload.userId));
      return;
    }
    await refreshPreset(activeChatId, presetId, payload.userId);
    const session = await store.getSession(activeChatId);
    pushUpdate(session, resolveUserId(activeChatId, payload.userId));
  });

  // Frontend bridge
  host.onFrontendMessage(async (payload, userId) => {
    if (!payload || typeof payload !== "object") return;
    await store.ready;

    const type = String(payload.type ?? "");
    const explicitEmptyChat =
      type === "get_state" &&
      (payload.chatId === null || payload.chatId === "");
    const incomingChatId = typeof payload.chatId === "string" ? payload.chatId : "";
    const hasIncomingReal = isRealChatId(incomingChatId);
    if (explicitEmptyChat) activeChatId = "";
    const hasActiveReal = isRealChatId(activeChatId);
    const chatId = explicitEmptyChat
      ? "__preview__"
      : hasIncomingReal
        ? incomingChatId
        : hasActiveReal
          ? activeChatId
          : "__preview__";
    if (hasIncomingReal) activeChatId = incomingChatId;
    const effectiveUserId = resolveUserId(isRealChatId(chatId) ? chatId : undefined, userId);

    const requireChat = (silent = false): string | null => {
      if (isRealChatId(chatId)) return chatId;
      if (!silent) {
        host.sendToFrontend({ type: "toast", level: "info", text: "Open a chat in Lumiverse first." }, userId);
      }
      return null;
    };

    switch (type) {
      case "get_state": {
        await refreshWriterConnections(effectiveUserId);
        const session = await getSessionOrPreview(chatId);
        if (isRealChatId(chatId)) {
          const deduped = autoMergeDuplicateCast(session.story);
          if (deduped.merged.length > 0) {
            session.story = deduped.story;
            await safeSaveSession(session, effectiveUserId);
            host.sendToFrontend(
              {
                type: "toast",
                level: "ok",
                text: `Merged ${deduped.merged.map(m => `${m.sourceName} → ${m.targetName}`).join(", ")}.`,
              },
              userId,
            );
          }
        }
        await Promise.all([
          refreshPreset(isRealChatId(chatId) ? chatId : "", undefined, effectiveUserId),
          refreshDecisionCatalog(effectiveUserId),
          worldBookCatalog.supported &&
          (!worldBookCatalog.loadedAt || (worldBookCatalog.lastError && Boolean(effectiveUserId)))
            ? refreshWorldBookCatalog(effectiveUserId, chatId)
            : worldBookCatalog.supported &&
                isRealChatId(chatId) &&
                worldBookCatalog.detectedChatId !== chatId
              ? detectForChat(chatId, effectiveUserId).then(async ids => {
                  if (store.getConfig().worldBookContext.mode === "auto") {
                    if (ids.length > 0) await getLinkedWorldBookEntries(ids, effectiveUserId, true);
                    else {
                      worldBookCatalog.entryCount = 0;
                      worldBookCatalog.lastMatchedCount = 0;
                    }
                  }
                  return worldBookCatalog;
                })
              : Promise.resolve(worldBookCatalog),
        ]);
        pushUpdate(session, userId, "init_state", explicitEmptyChat ? "chat_switch" : undefined);
        return;
      }

      case "refresh_world_books": {
        const res = await refreshWorldBookCatalog(effectiveUserId, chatId);
        const activeCount = getEffectiveWorldBookIds().length;
        host.sendToFrontend(
          {
            type: "toast",
            level: res.lastError ? "error" : "ok",
            text: res.lastError
              ? res.lastError
              : res.supported
                ? store.getConfig().worldBookContext.mode === "auto"
                  ? `Detected ${res.autoDetectedIds.length} active book(s) for this chat (${res.books.length} total).`
                  : `${activeCount} manual book(s) active (${res.books.length} total).`
                : "Host does not expose World Books API.",
          },
          userId,
        );
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "set_world_book_mode": {
        const mode = payload.mode === "manual" ? "manual" : "auto";
        const cfg = store.getConfig();
        await store.saveConfig({
          ...cfg,
          worldBookContext: {
            ...cfg.worldBookContext,
            mode,
          },
        });
        worldBookEntryCache = null;
        if (mode === "auto" && worldBookCatalog.supported) {
          if (!worldBookCatalog.loadedAt) {
            await refreshWorldBookCatalog(effectiveUserId, chatId);
          } else {
            const ids = await detectForChat(chatId, effectiveUserId);
            if (ids.length > 0) await getLinkedWorldBookEntries(ids, effectiveUserId, true);
            else {
              worldBookCatalog.entryCount = 0;
              worldBookCatalog.lastMatchedCount = 0;
            }
          }
        } else {
          const manualIds = cfg.worldBookContext.bookIds;
          if (manualIds.length > 0) await getLinkedWorldBookEntries(manualIds, effectiveUserId, true);
          else {
            worldBookCatalog.entryCount = 0;
            worldBookCatalog.lastMatchedCount = 0;
          }
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "toggle_world_book": {
        const bookId = typeof payload.bookId === "string" ? payload.bookId.trim() : "";
        if (!bookId) return;
        const cfg = store.getConfig();
        const prev = cfg.worldBookContext.bookIds;
        const exists = prev.includes(bookId);
        const nextIds = exists ? prev.filter(id => id !== bookId) : [...prev, bookId];
        await store.saveConfig({
          ...cfg,
          worldBookContext: {
            ...cfg.worldBookContext,
            enabled: nextIds.length > 0 ? true : cfg.worldBookContext.enabled,
            mode: "manual",
            bookIds: nextIds,
          },
        });
        worldBookEntryCache = null;
        if (nextIds.length > 0) {
          await getLinkedWorldBookEntries(nextIds, effectiveUserId, true);
        } else {
          worldBookCatalog.entryCount = 0;
          worldBookCatalog.lastMatchedCount = 0;
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "preview_prompt": {
        const session = await getSessionOrPreview(chatId);
        const preset = getCachedPreset(session.chatId);
        const preview = buildDirectorPreview(session, store.getConfig(), preset.byName);
        host.sendToFrontend({ type: "prompt_preview", chatId: session.chatId, preview }, userId);
        return;
      }

      case "update_config": {
        const prevConnId = store.getConfig().decisionConnectionId;
        try {
          await store.saveConfig(payload.config);
        } catch {
          host.sendToFrontend({ type: "toast", level: "error", text: "Could not save settings." }, userId);
        }
        const nextConnId = store.getConfig().decisionConnectionId;
        if (nextConnId !== prevConnId) {
          const catalog = getCachedDecisionCatalog(effectiveUserId);
          const targetConn =
            nextConnId ||
            catalog.connections.find(c => c.isDefault)?.id ||
            catalog.connections[0]?.id ||
            "";
          await refreshDecisionModels(effectiveUserId, targetConn, catalog);
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "save_gemini_connection":
      case "delete_gemini_connection": {
        try {
          if (!gemini) throw new Error("This Lumiverse version lacks the CORS proxy or secure enclave.");
          const cfg = store.getConfig();
          let selected = cfg.decisionConnectionId;
          let model = cfg.decisionModel;
          if (type === "save_gemini_connection") {
            const input = (payload.connection ?? {}) as Record<string, unknown>;
            const id = await gemini.save(input, effectiveUserId);
            // A new connection is selected; editing the selected one drops the model override.
            if (!input.id || id === selected) {
              selected = id;
              model = "";
            }
          } else {
            const id = String(payload.id ?? "");
            await gemini.remove(id, effectiveUserId);
            if (id === selected) {
              selected = "";
              model = "";
            }
          }
          await store.saveConfig({ ...cfg, decisionConnectionId: selected, decisionModel: model });
          await refreshDecisionCatalog(effectiveUserId);
          host.sendToFrontend(
            { type: "toast", level: "ok", text: type === "save_gemini_connection" ? "Gemini connection saved." : "Gemini connection deleted." },
            userId,
          );
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: sanitizeErrorMessage(err) }, userId);
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "refresh_decision_connections": {
        const catalog = await refreshDecisionCatalog(effectiveUserId);
        host.sendToFrontend(
          {
            type: "toast",
            level: catalog.error ? "error" : "ok",
            text: catalog.error
              ? catalog.error
              : catalog.supported
                ? `Found ${catalog.connections.length} Decision connection(s).`
                : "Host does not expose Decision connection listing — use manual ID override.",
          },
          userId,
        );
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "refresh_decision_models": {
        const catalog = getCachedDecisionCatalog(effectiveUserId);
        const requested = typeof payload.connectionId === "string" ? payload.connectionId.trim() : "";
        const targetConn =
          requested ||
          store.getConfig().decisionConnectionId ||
          catalog.connections.find(c => c.isDefault)?.id ||
          catalog.connections[0]?.id ||
          "";
        const updated = await refreshDecisionModels(effectiveUserId, targetConn, catalog);
        host.sendToFrontend(
          {
            type: "toast",
            level: updated.modelsError ? "error" : "ok",
            text: updated.modelsError
              ? updated.modelsError
              : updated.modelsSupported
                ? `Loaded ${updated.models.length} model(s).`
                : "Host does not expose Decision model listing.",
          },
          userId,
        );
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "save_modules": {
        try {
          await store.saveModules(payload.modules);
        } catch {
          host.sendToFrontend({ type: "toast", level: "error", text: "Could not save modules." }, userId);
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "set_preset_vars": {
        const snap = await refreshPreset(chatId, undefined, effectiveUserId);
        if (!snap.presetId) {
          host.sendToFrontend({ type: "toast", level: "error", text: snap.error ?? "No active preset detected." }, userId);
          pushUpdate(await getSessionOrPreview(chatId), userId);
          return;
        }
        if (!Array.isArray(payload.changes) || payload.changes.length === 0) return;
        const result = await applyPresetVariableChanges(
          host,
          store,
          snap.presetId,
          payload.changes as { blockId: string; name: string; value: unknown }[],
          "Companion preset variable update",
          effectiveUserId,
        );
        if (result.snapshot) presetCache.set(isRealChatId(chatId) ? chatId : "__default__", result.snapshot);
        host.sendToFrontend({ type: "toast", level: result.ok ? "ok" : "error", text: result.ok ? `Updated ${result.appliedCount} setting(s).` : result.error ?? "Update failed" }, userId);
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "apply_preset_fix": {
        const rawChange = payload.change as { blockId?: unknown; name?: unknown; value?: unknown } | undefined;
        if (!rawChange || typeof rawChange.blockId !== "string" || typeof rawChange.name !== "string") {
          host.sendToFrontend({ type: "toast", level: "error", text: "Invalid preset fix payload." }, userId);
          return;
        }
        const snap = await refreshPreset(chatId, undefined, effectiveUserId);
        if (!snap.presetId) {
          host.sendToFrontend({ type: "toast", level: "error", text: snap.error ?? "No active preset detected." }, userId);
          pushUpdate(await getSessionOrPreview(chatId), userId);
          return;
        }
        const result = await applyPresetVariableChanges(
          host,
          store,
          snap.presetId,
          [{ blockId: rawChange.blockId, name: rawChange.name, value: rawChange.value }],
          `Preset fix: ${rawChange.name}`,
          effectiveUserId,
        );
        if (result.snapshot) presetCache.set(isRealChatId(chatId) ? chatId : "__default__", result.snapshot);
        host.sendToFrontend({
          type: "toast",
          level: result.ok ? "ok" : "error",
          text: result.ok ? `Applied ${rawChange.name} with backup.` : result.error ?? "Fix failed",
        }, userId);
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "merge_conflicts": {
        const snap = await refreshPreset(chatId, undefined, effectiveUserId);
        if (!snap.presetId) {
          host.sendToFrontend({ type: "toast", level: "error", text: snap.error ?? "No active preset detected." }, userId);
          pushUpdate(await getSessionOrPreview(chatId), userId);
          return;
        }
        const report = detectPresetConflicts(snap, store.getConfig());
        const fixes = Array.isArray(payload.fixes) && payload.fixes.length > 0
          ? payload.fixes
          : report.proposedFixes;
        if (!fixes.length) {
          host.sendToFrontend({ type: "toast", level: "info", text: "No automatic conflict changes needed." }, userId);
          pushUpdate(await getSessionOrPreview(chatId), userId);
          return;
        }
        const result = await applyPresetVariableChanges(
          host,
          store,
          snap.presetId,
          fixes as { blockId: string; name: string; value: unknown }[],
          "Merge & Fix Conflicts",
          effectiveUserId,
        );
        if (result.snapshot) presetCache.set(isRealChatId(chatId) ? chatId : "__default__", result.snapshot);
        host.sendToFrontend({
          type: "toast",
          level: result.ok ? "ok" : "error",
          text: result.ok ? `Merged ${result.appliedCount} change(s) with backup.` : result.error ?? "Merge failed",
        }, userId);
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "reset_settings": {
        const keepConnection = payload.keepConnection !== false;
        const prevCfg = store.getConfig();
        const prevMods = store.getModules();
        try {
          await store.createBackup("full", "Before resetting settings", {
            config: prevCfg,
            modules: prevMods,
          });
          const nextCfg = createDefaultConfig();
          if (keepConnection) {
            nextCfg.decisionConnectionId = prevCfg.decisionConnectionId;
            nextCfg.decisionModel = prevCfg.decisionModel;
          }
          await store.saveConfig(nextCfg);
          await store.saveModules(createDefaultModules());
          worldBookEntryCache = null;
          if (worldBookCatalog.supported && nextCfg.worldBookContext.mode === "auto" && isRealChatId(chatId)) {
            const ids = await detectForChat(chatId, effectiveUserId);
            if (ids.length > 0) await getLinkedWorldBookEntries(ids, effectiveUserId, true);
            else {
              worldBookCatalog.entryCount = 0;
              worldBookCatalog.lastMatchedCount = 0;
            }
          }
          host.sendToFrontend(
            {
              type: "toast",
              level: "ok",
              text: keepConnection
                ? "Settings reset to defaults (backup saved, AI connection kept)."
                : "Settings reset to defaults (backup saved).",
            },
            userId,
          );
        } catch (err) {
          host.sendToFrontend(
            { type: "toast", level: "error", text: `Reset failed: ${sanitizeErrorMessage(err)}` },
            userId,
          );
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "restore_backup": {
        const backupId = typeof payload.backupId === "string" ? payload.backupId : "";
        const backup = store.getBackupById(backupId);
        if (!backup) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Backup not found." }, userId);
          return;
        }
        if (backup.kind === "preset") {
          const result = await restorePresetFromBackup(host, store, backupId, effectiveUserId);
          if (result.snapshot) presetCache.set(isRealChatId(chatId) ? chatId : "__default__", result.snapshot);
          host.sendToFrontend({ type: "toast", level: result.ok ? "ok" : "error", text: result.ok ? "Preset backup restored." : result.error ?? "Restore failed" }, userId);
          pushUpdate(await getSessionOrPreview(chatId), userId);
          return;
        }
        if (backup.kind === "full") {
          try {
            const raw = backup.payload as { config?: unknown; modules?: unknown } | null;
            if (!raw || typeof raw !== "object" || !raw.config || typeof raw.config !== "object") {
              throw new Error("Backup payload is missing settings.");
            }
            await store.saveConfig(raw.config);
            if (Array.isArray(raw.modules)) {
              await store.saveModules(raw.modules);
            }
            worldBookEntryCache = null;
            host.sendToFrontend({ type: "toast", level: "ok", text: "Settings backup restored." }, userId);
            pushUpdate(await getSessionOrPreview(chatId), userId);
          } catch (err) {
            host.sendToFrontend(
              { type: "toast", level: "error", text: err instanceof Error ? err.message : "Restore failed" },
              userId,
            );
          }
          return;
        }
        if (backup.kind === "chat") {
          const realId = requireChat();
          if (!realId) return;
          try {
            const rawSession = backup.payload as Partial<ChatSessionRecord> | null;
            if (!rawSession || !rawSession.story) {
              throw new Error("Backup payload is missing story state.");
            }
            const current = await store.getSession(realId);
            await store.createBackup("chat", "Before restoring backup", current);
            const restored = createChatSession(realId);
            restored.story = JSON.parse(JSON.stringify(rawSession.story));
            if (rawSession.meta && typeof rawSession.meta === "object") {
              restored.meta = { ...restored.meta, ...rawSession.meta, verifiedChoiceTap: null };
            }
            if (Array.isArray(rawSession.decisionLog)) restored.decisionLog = rawSession.decisionLog;
            if (Array.isArray(rawSession.auditFlags)) restored.auditFlags = rawSession.auditFlags;
            clearCheckpoints(restored);
            await store.replaceSession(restored);
            host.sendToFrontend({ type: "toast", level: "ok", text: "Chat backup restored." }, userId);
            pushUpdate(restored, userId);
          } catch (err) {
            host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Restore failed" }, userId);
          }
          return;
        }
        pushUpdate(await getSessionOrPreview(chatId), userId);
        return;
      }

      case "test_decision": {
        if (!host.decisions?.evaluate) {
          host.sendToFrontend({ type: "decision_test", ok: false, message: "Decisions API not available." }, userId);
          return;
        }
        const cfg = store.getConfig();
        const started = Date.now();
        try {
          const res = await evaluateWithBudget(
            (req, opts) => host.decisions!.evaluate(req, opts),
            {
              ...(effectiveUserId ? { userId: effectiveUserId } : {}),
              connection_id: cfg.decisionConnectionId || undefined,
              model: cfg.decisionModel || undefined,
              state: "Health check: player waves hello at a quiet train station.",
              questions: {
                ping: {
                  type: "noul" as const,
                  instructions: "Did a friendly greeting occur in the state?",
                  criteria: {
                    true: "A friendly greeting occurred.",
                    false: "No greeting occurred.",
                  },
                },
              },
            },
            { timeoutMs: 8000 },
          );
          const ans = readNoulAnswer(res?.answers?.ping);
          if (!ans) throw new Error("Decision response missing valid noul score");
          diagnostics.record("decisions", "connected", "HEALTH_OK");
          const realId = isRealChatId(chatId) ? chatId : null;
          if (realId) {
            const session = await store.getSession(realId);
            session.meta.lastError = null;
            appendDecisionLog(session, {
              id: `dec_${Date.now()}_test`,
              at: new Date().toISOString(),
              turn: session.story.turn,
              phase: "test",
              model: res?.model ?? null,
              durationMs: Date.now() - started,
              ok: true,
              summary: `Health OK (noul=${ans.probability.toFixed(2)})`,
              errorCode: null,
            });
            await safeSaveSession(session, userId);
            pushUpdate(session, userId);
          }
          const activeConn = getCachedDecisionCatalog(effectiveUserId).connections.find(
            c => c.id === cfg.decisionConnectionId,
          );
          const connLabel = cfg.decisionConnectionId
            ? activeConn?.name ?? cfg.decisionConnectionId
            : "default";
          host.sendToFrontend({
            type: "decision_test",
            ok: true,
            message: `OK (${Date.now() - started}ms · ${connLabel} · ${res?.model ?? (cfg.decisionModel || "default")} · p=${ans.probability.toFixed(2)})`,
          }, userId);
        } catch (err) {
          const code = err instanceof Error ? err.name || "ERROR" : "ERROR";
          const msg = sanitizeErrorMessage(err);
          diagnostics.record("decisions", "degraded", "HEALTH_FAILED");
          const realId = isRealChatId(chatId) ? chatId : null;
          if (realId) {
            const session = await store.getSession(realId);
            session.meta.lastError = `Health test (${code}): ${msg}`;
            appendDecisionLog(session, {
              id: `dec_${Date.now()}_test_err`,
              at: new Date().toISOString(),
              turn: session.story.turn,
              phase: "test",
              model: null,
              durationMs: Date.now() - started,
              ok: false,
              summary: `Test failed: ${msg}`,
              errorCode: code,
            });
            await safeSaveSession(session, userId);
            pushUpdate(session, userId);
          }
          host.sendToFrontend({
            type: "decision_test",
            ok: false,
            message: msg,
          }, userId);
        }
        return;
      }

      case "dismiss_last_error": {
        const realId = requireChat(true);
        if (!realId) return;
        const session = await store.getSession(realId);
        session.meta.lastError = null;
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "register_choice_tap": {
        const realId = requireChat(true);
        if (!realId) return;
        const session = await store.getSession(realId);
        if (
          typeof payload.actionId === "string" &&
          typeof payload.kind === "string" &&
          typeof payload.modifier === "number"
        ) {
          session.meta.verifiedChoiceTap = {
            actionId: payload.actionId,
            text: typeof payload.text === "string" ? payload.text : "",
            kind: payload.kind,
            modifier: payload.modifier,
            tappedAt: Date.now(),
          };
          await safeSaveSession(session, userId);
        }
        return;
      }

      case "queue_director_note": {
        const realId = requireChat();
        if (!realId) return;
        const text = typeof payload.text === "string" ? payload.text.trim().slice(0, 280) : "";
        if (!text) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Enter a note for the next turn." }, userId);
          return;
        }
        const validKinds = new Set(["custom", "pace", "complication", "atmosphere", "comms", "timer", "guardrail"]);
        const kind =
          typeof payload.kind === "string" && validKinds.has(payload.kind)
            ? (payload.kind as ChatSessionRecord["meta"]["directorQueue"][number]["kind"])
            : "custom";
        const session = await store.getSession(realId);
        if (!Array.isArray(session.meta.directorQueue)) session.meta.directorQueue = [];
        if (session.meta.directorQueue.length >= 5) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Director Queue holds up to 5 notes." }, userId);
          return;
        }
        const rawWhen = typeof payload.whenTurn === "number" && Number.isFinite(payload.whenTurn) && payload.whenTurn > 0
          ? Math.floor(payload.whenTurn)
          : undefined;
        const rawTtl = typeof payload.ttl === "number" && Number.isFinite(payload.ttl) && payload.ttl >= 0
          ? Math.min(20, Math.floor(payload.ttl))
          : 1;
        const nextTurn = session.story.turn + 1;
        const status: "dormant" | "armed" =
          typeof rawWhen === "number" && nextTurn < rawWhen ? "dormant" : "armed";
        session.meta.directorQueue.push({
          id: `dir_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          text,
          kind,
          createdAt: new Date().toISOString(),
          status,
          ...(rawWhen ? { whenTurn: rawWhen } : {}),
          ttl: rawTtl,
          ...(rawTtl > 0 ? { remainingTurns: rawTtl } : {}),
        });
        await safeSaveSession(session, userId);
        const toastMsg = status === "dormant"
          ? `Scheduled for turn ${rawWhen}.`
          : rawTtl === 0
            ? "Added sticky directive."
            : rawTtl > 1
              ? `Queued for ${rawTtl} turns.`
              : "Queued for next turn (one-shot).";
        host.sendToFrontend({ type: "toast", level: "ok", text: toastMsg }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "repair_turn": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        let prose = typeof session.meta.lastAssistantProse === "string" ? session.meta.lastAssistantProse : "";
        let sourceMsgId: string | undefined;
        if (host.chat?.getMessages) {
          try {
            const list = await host.chat.getMessages(realId);
            const lastAssistant = [...list].reverse().find(m => m.role === "assistant");
            if (lastAssistant) {
              const latest = getActiveMessageContent(lastAssistant);
              if (latest.trim()) {
                prose = latest;
                sourceMsgId = lastAssistant.id;
              }
            }
          } catch {
            // Fall back to lastAssistantProse
          }
        }
        const sourceId = sourceMsgId ?? `repair_${session.story.turn}_${Date.now()}`;
        const res = await repairTurnStateBlock({
          host,
          story: session.story,
          prose,
          sourceId,
          userId: effectiveUserId,
          chatId: realId,
        });
        if (!res.ok || !res.story) {
          host.sendToFrontend({ type: "toast", level: "error", text: res.error ?? "Repair failed." }, userId);
          return;
        }
        session.story = res.story;
        await safeSaveSession(session, userId);
        host.sendToFrontend({
          type: "toast",
          level: "ok",
          text: `Repaired state block (T${session.story.turn}, ${res.attempts} pass${res.attempts > 1 ? "es" : ""}).`,
        }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "catchup_threads": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const lastSkip = session.story.world.timeskips[session.story.world.timeskips.length - 1];
        const res = await runThreadCatchup({
          host,
          story: session.story,
          spanLabel: lastSkip?.length ?? null,
          userId: effectiveUserId,
          chatId: realId,
        });
        if (!res.ok) {
          host.sendToFrontend({ type: "toast", level: "error", text: res.error ?? "Catch-up failed." }, userId);
          return;
        }
        if (res.applied > 0) {
          session.story = res.story;
          await safeSaveSession(session, userId);
          host.sendToFrontend({
            type: "toast",
            level: "ok",
            text: `Updated ${res.applied} lagging thread${res.applied > 1 ? "s" : ""}.`,
          }, userId);
          pushUpdate(session, userId);
        } else {
          host.sendToFrontend({ type: "toast", level: "info", text: "No lagging threads needed updates." }, userId);
        }
        return;
      }

      case "tidy_memory": {
        const realId = requireChat();
        if (!realId) return;
        const scope = payload.scope === "seeds" ? "seeds" : "lore";
        const session = await store.getSession(realId);
        const res = await runTidyMemory({
          host,
          story: session.story,
          scope,
          userId: effectiveUserId,
          chatId: realId,
        });
        if (!res.ok) {
          host.sendToFrontend({ type: "toast", level: "error", text: res.error ?? "Tidy failed." }, userId);
          return;
        }
        if (res.merged > 0) {
          session.story = res.story;
          await safeSaveSession(session, userId);
          host.sendToFrontend({
            type: "toast",
            level: "ok",
            text: `Merged ${res.merged} duplicate ${scope === "seeds" ? "seed" : "lore"} entr${res.merged > 1 ? "ies" : "y"}.`,
          }, userId);
          pushUpdate(session, userId);
        } else {
          host.sendToFrontend({ type: "toast", level: "info", text: `No duplicate ${scope} entries found.` }, userId);
        }
        return;
      }

      case "generate_sample_preview": {
        const realId = isRealChatId(chatId) ? chatId : undefined;
        const preset = getCachedPreset(realId ?? "");
        const res = await generateSampleParagraph({
          host,
          preset: preset.rawPreset ?? null,
          presetVars: preset.byName,
          userId: effectiveUserId,
          chatId: realId,
        });
        host.sendToFrontend({
          type: "sample_preview",
          ok: res.ok,
          text: res.text,
          error: res.error,
        }, userId);
        return;
      }

      case "queue_audit_fix": {
        const realId = requireChat();
        if (!realId) return;
        const flagId =
          typeof payload.flagId === "string"
            ? payload.flagId
            : typeof payload.id === "string"
              ? payload.id
              : "";
        if (!flagId) return;
        const session = await store.getSession(realId);
        const flag = session.auditFlags.find(f => f.id === flagId);
        if (!flag) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Quality alert not found." }, userId);
          return;
        }
        if (!Array.isArray(session.meta.directorQueue)) session.meta.directorQueue = [];
        if (session.meta.directorQueue.some(n => n.sourceFlagId === flag.id)) {
          host.sendToFrontend({ type: "toast", level: "info", text: "Fix is already armed in Director's Queue." }, userId);
          pushUpdate(session, userId);
          return;
        }
        const fixText = buildAuditFixNote(flag, {
          expectedClock: session.story.world.clock?.raw ?? null,
        });
        if (session.meta.directorQueue.some(n => n.text === fixText)) {
          flag.fixQueuedAt = new Date().toISOString();
          await safeSaveSession(session, userId);
          host.sendToFrontend({ type: "toast", level: "info", text: "Matching guardrail is already armed." }, userId);
          pushUpdate(session, userId);
          return;
        }
        if (session.meta.directorQueue.length >= 5) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Director Queue is full (5/5). Clear or remove a note first." }, userId);
          return;
        }
        session.meta.directorQueue.push({
          id: `dir_fix_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          text: fixText,
          kind: "guardrail",
          createdAt: new Date().toISOString(),
          sourceFlagId: flag.id,
        });
        flag.fixQueuedAt = new Date().toISOString();
        await safeSaveSession(session, userId);
        host.sendToFrontend({ type: "toast", level: "ok", text: "Fix armed for next regen or turn." }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "remove_director_note": {
        const realId = requireChat(true);
        if (!realId || typeof payload.id !== "string") return;
        const session = await store.getSession(realId);
        if (Array.isArray(session.meta.directorQueue)) {
          session.meta.directorQueue = session.meta.directorQueue.filter(n => n.id !== payload.id);
        }
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "clear_director_queue": {
        const realId = requireChat(true);
        if (!realId) return;
        const session = await store.getSession(realId);
        session.meta.directorQueue = [];
        await safeSaveSession(session, userId);
        host.sendToFrontend({ type: "toast", level: "ok", text: "Director Queue cleared." }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "recover_chat": {
        const realId = requireChat();
        if (!realId) return;
        if (!host.chat?.getMessages) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Host chat history API unavailable." }, userId);
          return;
        }
        try {
          const mode = (payload.mode === "quick" || payload.mode === "recent" || payload.mode === "full" || payload.mode === "selective"
            ? payload.mode
            : "full") as RecoveryMode;
          const messages = await host.chat.getMessages(realId);
          const session = await store.getSession(realId);
          const recovered = recoverStoryFromMessages(messages, {
            aiMeters: session.meta.aiMeters,
            mode,
            limit: typeof payload.limit === "number" ? payload.limit : undefined,
          });
          // A short window replaces the whole story, so never let it move memory backwards
          if ((mode === "quick" || mode === "recent") && session.story.turn > recovered.appliedTurns) {
            host.sendToFrontend({ type: "toast", level: "info", text: `Nothing changed: this would cut your memory from turn ${session.story.turn} to ${recovered.appliedTurns}. Use Full Rebuild instead.` }, userId);
            return;
          }
          await store.createBackup("chat", `Before ${mode} recovery`, session);
          session.story = autoMergeDuplicateCast(preserveManualState(session.story, recovered.story)).story;
          rebaseMetaAfterRecovery(session, mode);
          clearCheckpoints(session);
          await safeSaveSession(session, userId);
          diagnostics.record("recovery", "ready", `RECOVERED_${recovered.appliedTurns}`);
          host.sendToFrontend({
            type: "toast",
            level: "ok",
            text: `Recovered ${recovered.appliedTurns} turn(s) from ${recovered.scannedMessages} message(s).`,
          }, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Recovery failed" }, userId);
        }
        return;
      }

      case "migrate_v3": {
        const realId = requireChat();
        if (!realId) return;
        try {
          const legacy = await store.readLegacyChatState(realId);
          const result = migrateV3ChatState(legacy);
          if (!result.migrated) {
            host.sendToFrontend({ type: "toast", level: "info", text: "No v3.2.0 chat state found for this chat." }, userId);
            return;
          }
          const session = await store.getSession(realId);
          if (session.story.turn > result.story.turn) {
            host.sendToFrontend({ type: "toast", level: "info", text: "Nothing changed: your current memory is newer than the v3 data." }, userId);
            return;
          }
          await store.createBackup("chat", "Before v3 migration", session);
          session.story = result.story;
          clearCheckpoints(session);
          await safeSaveSession(session, userId);
          host.sendToFrontend({
            type: "toast",
            level: "ok",
            text: `Migrated ${result.summary.npcs} cast, ${result.summary.lore} lore, ${result.summary.timers + result.summary.threads} trackers.`,
          }, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Migration failed" }, userId);
        }
        return;
      }

      case "add_character": {
        const realId = requireChat();
        if (!realId || typeof payload.name !== "string") return;
        const session = await store.getSession(realId);
        try {
          let nextCast = addManualCharacter(session.story.cast, payload.name);
          const patch = (payload.patch ?? null) as ManualCharacterPatch | null;
          if (patch && Object.keys(patch).length > 0) {
            const added = nextCast.characters[nextCast.characters.length - 1];
            if (added) nextCast = editManualCharacter(nextCast, added.id, patch);
          }
          session.story.cast = nextCast;
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not add character" }, userId);
        }
        return;
      }

      case "edit_character": {
        const realId = requireChat();
        if (!realId || typeof payload.id !== "string") return;
        const session = await store.getSession(realId);
        try {
          const beforeMeters = snapshotCharacterMeters(session.story);
          session.story.cast = editManualCharacter(session.story.cast, payload.id, (payload.patch ?? {}) as ManualCharacterPatch);
          const manualDeltas = diffCharacterMeters(beforeMeters, session.story, session.story.turn, "manual");
          if (manualDeltas.length > 0) {
            session.meta.meterHistory = appendMeterHistory(session.meta.meterHistory, manualDeltas);
          }
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not update character" }, userId);
        }
        return;
      }

      case "merge_character": {
        const realId = requireChat();
        if (!realId || typeof payload.sourceId !== "string" || typeof payload.targetId !== "string") return;
        const session = await store.getSession(realId);
        try {
          const srcName = session.story.cast.characters.find(c => c.id === payload.sourceId)?.name ?? "Character";
          const tgtName = session.story.cast.characters.find(c => c.id === payload.targetId)?.name ?? "Character";
          session.story.cast = mergeCharacters(session.story.cast, payload.sourceId, payload.targetId);
          await safeSaveSession(session, userId);
          host.sendToFrontend({ type: "toast", level: "ok", text: `Merged ${srcName} into ${tgtName} (saved as alias).` }, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not merge characters" }, userId);
        }
        return;
      }

      case "delete_character": {
        const realId = requireChat();
        if (!realId || typeof payload.id !== "string") return;
        const session = await store.getSession(realId);
        try {
          session.story.cast = deleteCharacter(session.story.cast, payload.id);
          await safeSaveSession(session, userId);
          host.sendToFrontend({ type: "toast", level: "ok", text: "Character removed." }, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not remove character" }, userId);
        }
        return;
      }

      case "edit_world": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        try {
          const rawPatch = (payload.patch ?? {}) as Record<string, unknown>;
          const patch: ManualWorldPatch = {};
          if (typeof rawPatch.clock === "string") {
            const trimmedClock = rawPatch.clock.trim();
            if (trimmedClock) {
              const parsedClock = parseStoryClock(trimmedClock);
              if (!parsedClock) {
                host.sendToFrontend({ type: "toast", level: "error", text: "Could not parse clock (use e.g. Monday, 14 Oct, 19:30)." }, userId);
                return;
              }
              patch.clock = parsedClock;
            }
          }
          if (typeof rawPatch.place === "string") {
            const trimmedPlace = rawPatch.place.trim();
            if (trimmedPlace) {
              const parsedPlace = parseLocation(trimmedPlace);
              if (!parsedPlace) {
                host.sendToFrontend({ type: "toast", level: "error", text: "Location cannot be blank." }, userId);
                return;
              }
              patch.place = parsedPlace;
            }
          }
          if (typeof rawPatch.weather === "string") patch.weather = rawPatch.weather.trim() || null;
          if (typeof rawPatch.arc === "string") patch.arc = rawPatch.arc as ManualWorldPatch["arc"];
          if (typeof rawPatch.phase === "string") patch.phase = rawPatch.phase as ManualWorldPatch["phase"];
          if (rawPatch.locks && typeof rawPatch.locks === "object") {
            patch.locks = rawPatch.locks as ManualWorldPatch["locks"];
          }
          session.story.world = editManualWorld(session.story.world, patch);
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not update world state" }, userId);
        }
        return;
      }

      case "add_thread": {
        const realId = requireChat();
        if (!realId || typeof payload.text !== "string") return;
        const session = await store.getSession(realId);
        try {
          session.story.world = addManualThread(session.story.world, payload.text);
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Invalid thread" }, userId);
        }
        return;
      }

      case "set_thread_status": {
        const realId = requireChat();
        if (!realId || typeof payload.id !== "string" || typeof payload.status !== "string") return;
        const session = await store.getSession(realId);
        try {
          session.story.world = setThreadStatus(session.story.world, payload.id, payload.status as TrackedItemStatus);
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not update thread" }, userId);
        }
        return;
      }

      case "add_timer": {
        const realId = requireChat();
        if (!realId || typeof payload.label !== "string") return;
        const session = await store.getSession(realId);
        try {
          session.story.world = addManualTimer(
            session.story.world,
            payload.label,
            typeof payload.detail === "string" ? payload.detail : null,
            typeof payload.remainingTurns === "number" ? payload.remainingTurns : null,
          );
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Invalid timer" }, userId);
        }
        return;
      }

      case "set_timer_status": {
        const realId = requireChat();
        if (!realId || typeof payload.id !== "string" || typeof payload.status !== "string") return;
        const session = await store.getSession(realId);
        try {
          session.story.world = setTimerStatus(session.story.world, payload.id, payload.status as TrackedItemStatus);
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not update timer" }, userId);
        }
        return;
      }

      case "edit_rpg": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        try {
          session.story.rpg = editManualRpg(session.story.rpg, (payload.patch ?? {}) as ManualRpgPatch);
          await safeSaveSession(session, userId);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not update RPG state" }, userId);
        }
        return;
      }

      case "edit_knowledge": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const list = (session.meta.knowledge ??= []);
        const entry = list.find(s => s.id === payload.id);
        const person = payload.characterId === "__user__" ? { name: "{{user}}", aliases: [], secret: null } : session.story.cast.characters.find(c => c.id === payload.characterId);
        const add = (text: string, states: Record<string, "knows">, hidden: boolean) => {
          if (text && list.length < 40 && !list.some(s => s.text === text)) {
            list.push({ id: `sec_${Date.now()}_${list.length}`, text: text.slice(0, 300), states, hidden });
          }
        };
        if (payload.op === "add") add(String(payload.text ?? "").trim(), {}, false);
        else if (payload.op === "import" && person?.secret) add(person.secret.trim(), { [person.name]: "knows" }, true);
        else if (payload.op === "cycle" && entry && person) cycleState(entry, person);
        else if (payload.op === "remove") session.meta.knowledge = list.filter(s => s.id !== payload.id);
        else if (payload.op === "accept" || payload.op === "dismiss") {
          const idea = session.meta.knowSuggestions?.find(k => k.id === payload.id);
          const target = list.find(s => s.id === idea?.secretId);
          if (idea && target && payload.op === "accept") target.states[idea.name] = idea.state;
          session.meta.knowSuggestions = (session.meta.knowSuggestions ?? []).filter(k => k.id !== payload.id);
        }
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "refresh_writer_connections": {
        const ok = await refreshWriterConnections(effectiveUserId);
        if (!ok) host.sendToFrontend({ type: "toast", level: "error", text: "Could not list connections. Check the generation permission." }, userId);
        pushUpdate(await getSessionOrPreview(chatId), effectiveUserId);
        return;
      }

      case "write_growth":
      case "write_plans": {
        const arcs = payload.type === "write_plans";
        const realId = requireChat();
        if (!realId || planning.has(realId)) return;
        planning.add(realId);
        const say = (level: "info" | "ok" | "error", text: string) => host.sendToFrontend({ type: "toast", level, text }, userId);
        say("info", arcs ? "Drafting plans…" : "Reviewing character growth…");
        // Not awaited, so other taps are handled while the model writes
        void (async () => {
          const session = await store.getSession(realId);
          const error = await (arcs ? writePlans : writeGrowth)({
            host,
            session,
            messages: await readStoryLines(realId),
            userId: effectiveUserId,
            connectionId: store.getConfig().intentionConnectionId || undefined,
          });
          if (error) return say("error", `Drafting failed: ${error}`.slice(0, 200));
          if ((await store.getSession(realId)) !== session) return;
          await safeSaveSession(session, effectiveUserId);
          say("ok", "Done. Check the drafts in the Ledger.");
          pushUpdate(session, effectiveUserId);
        })()
          .catch(() => say("error", "Drafting failed."))
          .finally(() => planning.delete(realId));
        return;
      }

      case "undo_auto": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        undoChange(session.meta, payload.id, session.story);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "edit_growth": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        session.meta.growth = editGrowth(session.meta.growth ?? [], String(payload.op), payload);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "edit_plan": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        session.meta.plans = editPlan(session.meta.plans ?? [], String(payload.op), payload);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "set_place_setting": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const place = session.story.world.place?.raw;
        if (!place) return;
        session.meta.placeOverrides = remember(session.meta.placeOverrides, place, isSetting(payload.value) ? payload.value : null);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "edit_intention": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        session.meta.intentions = editIntention(session.meta.intentions ?? [], String(payload.op), payload, session.story.turn);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "edit_promise": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const list = (session.meta.promises ??= []);
        const found = list.find(p => p.id === payload.id);
        const text = typeof payload.text === "string" ? payload.text.trim().slice(0, 160) : "";
        const who = typeof payload.who === "string" ? payload.who.trim().slice(0, 60) : "";
        if (payload.op === "add" && text && who && list.length < 30) {
          list.push({ id: `pr_${Date.now()}`, who, text, turn: session.story.turn, done: false });
        } else if (payload.op === "toggle" && found) found.done = !found.done;
        else if (payload.op === "remove") session.meta.promises = list.filter(p => p.id !== payload.id);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "rollback_keep":
      case "rollback_undo": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        if (type === "rollback_undo" && session.meta.rollback) {
          session.story = session.meta.rollback.before;
          clearCheckpoints(session);
        }
        session.meta.rollback = null;
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "fork_compare": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const load = (id: unknown) => {
          if (id === "now") return { name: "Now", story: session.story };
          const backup = typeof id === "string" ? store.getBackupById(id) : null;
          const saved = backup?.payload as ChatSessionRecord | undefined;
          return saved?.chatId === realId && saved.story ? { name: backup!.reason.replace(/^Bookmark:\s*/i, ""), story: saved.story } : null;
        };
        const a = load(payload.a);
        const b = load(payload.b);
        if (!a || !b) {
          host.sendToFrontend({ type: "toast", level: "info", text: "That save point belongs to another chat." }, userId);
          return;
        }
        session.meta.forkDiff = { title: `${a.name} → ${b.name}`, lines: diffStories(a.story, b.story) };
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "page_write": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const who = session.story.cast.characters.find(c => c.id === payload.characterId);
        if (!who) return;
        const kind = payload.kind === "text" ? "text" : "diary";
        const say = (level: "info" | "error", text: string) => host.sendToFrontend({ type: "toast", level, text }, userId);
        say("info", `Writing ${who.name}'s page…`);
        const result = await runQuietGeneration(host, {
          system: `You write a short ${kind === "text" ? "text message a character typed but never sent" : "private diary scrap"} for a roleplay character who is offscreen. Under 90 words, in their own voice. Do not invent major plot events or decide anything for the player. Output only the page.`,
          user: JSON.stringify({
            character: who.name,
            role: who.roles[0],
            mood: who.mood,
            want: who.want,
            thought: who.thought,
            secret: who.secret,
            bond: who.meters.bond?.value,
            time: session.story.world.clock?.raw,
            place: session.story.world.place?.raw,
          }),
          maxTokens: 600,
          temperature: 0.8,
          userId: effectiveUserId,
        });
        const text = result.text.trim();
        if (!result.ok || !text) {
          say("error", "Could not write the page. Try again.");
          return;
        }
        session.meta.pages = [
          { id: `pg_${Date.now()}`, who: who.name, kind, text: text.slice(0, 800), turn: session.story.turn } as const,
          ...(session.meta.pages ?? []),
        ].slice(0, 10);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "page_remove": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        session.meta.pages = (session.meta.pages ?? []).filter(p => p.id !== payload.id);
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "dismiss_flag": {
        const realId = requireChat();
        if (!realId || typeof payload.id !== "string") return;
        const session = await store.getSession(realId);
        const ids = Array.isArray(payload.ids) ? payload.ids : [payload.id];
        for (const flag of session.auditFlags) if (ids.includes(flag.id)) flag.dismissed = true;
        await safeSaveSession(session, userId);
        pushUpdate(session, userId);
        return;
      }

      case "save_bookmark": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        const rawLabel = typeof payload.label === "string" ? payload.label.trim() : "";
        const fallbackLabel = `T${session.story.turn} · ${session.story.world.place?.raw ?? "Save Point"}`;
        const label = (rawLabel || fallbackLabel).slice(0, 60);
        await store.createBackup("chat", `Bookmark: ${label}`, session);
        host.sendToFrontend({ type: "toast", level: "ok", text: `Saved bookmark "${label}".` }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "export_backup": {
        const realId = requireChat();
        if (!realId) return;
        const session = await store.getSession(realId);
        host.sendToFrontend({
          type: "backup_export",
          json: store.exportSnapshot(session),
        }, userId);
        return;
      }

      case "import_backup": {
        const realId = requireChat();
        if (!realId) return;
        const rawJson = typeof payload.json === "string" ? payload.json : "";
        if (!rawJson.trim()) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Paste backup JSON first." }, userId);
          return;
        }
        try {
          const parsed = parseBackupJson(rawJson, realId);
          const current = await store.getSession(realId);
          await store.createBackup("chat", "Before JSON import", current);
          if (parsed.config !== undefined) await store.saveConfig(parsed.config);
          if (parsed.modules !== undefined) await store.saveModules(parsed.modules);
          await store.replaceSession(parsed.session);
          diagnostics.record("recovery", "ready", "BACKUP_IMPORTED");
          host.sendToFrontend({ type: "toast", level: "ok", text: `Imported backup (Turn ${parsed.session.story.turn}).` }, userId);
          pushUpdate(parsed.session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Invalid backup JSON." }, userId);
        }
        return;
      }
    }
  });

  store.ready.then(() => {
    host.log.info(`[Weft Companion v${COMPANION_VERSION}] Ready.`);
  });

  return { store, diagnostics, lifecycle };
}
