/**
 * Weft Companion v4
 * Native Lumiverse Spindle backend orchestrator.
 *
 * Exported as createWeftV4Backend(host) so the complete lifecycle is
 * testable outside the live host.
 */

import {
  Diagnostics,
  detectCapabilities,
  evaluateWithBudget,
  readNoulAnswer,
} from "./foundation";

import {
  addManualCharacter,
  addManualThread,
  addManualTimer,
  buildPublicStoryView,
  editManualCharacter,
  editManualRpg,
  editManualWorld,
  questDeadlines,
  setThreadStatus,
  setTimerStatus,
  type ManualCharacterPatch,
  type ManualRpgPatch,
  type ManualWorldPatch,
  type TrackedItemStatus,
} from "./engine";

import { parseStoryClock } from "./parsers/scene";
import { parseLocation } from "./parsers/world";

import {
  COMPANION_VERSION,
  type SpindleBackendHost,
  type SpindleChatMessage,
} from "./runtime";

import {
  appendDecisionLog,
  buildSourceId,
  createChatSession,
  findCheckpointBefore,
  GenerationLifecycleTracker,
  migrateV3ChatState,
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
  readActivePresetSnapshot,
  restorePresetFromBackup,
  type ActivePresetSnapshot,
} from "./bridge";

import {
  runPostTurnDirectorSafe,
} from "./backendHelpers";

import { runPreTurnDirector } from "./director";

export interface BackendStatePayload {
  type: "init_state" | "state_updated";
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
  auditFlags: ChatSessionRecord["auditFlags"];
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
    decisionsV1: boolean;
  };
}

export function attachWeftV4Backend(host: SpindleBackendHost) {
  const store = new WeftV4Store(host.storage);
  const lifecycle = new GenerationLifecycleTracker();
  const diagnostics = new Diagnostics(60);
  const presetCache = new Map<string, ActivePresetSnapshot>();
  const lastPostUserMsg = new Map<string, string>();
  let activeChatId = "";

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

  async function refreshPreset(chatId: string, explicitPresetId?: string | null): Promise<ActivePresetSnapshot> {
    const snap = await readActivePresetSnapshot(host, chatId || undefined, explicitPresetId);
    const key = chatId || "__default__";
    presetCache.set(key, snap);
    if (snap.error) {
      diagnostics.record("preset", "degraded", snap.error.slice(0, 40).toUpperCase().replace(/[^A-Z0-9_]/g, "_"));
    } else if (snap.presetId) {
      diagnostics.record("preset", "connected", snap.hasNpcLives ? "WEFT_V141" : snap.isWeft ? "WEFT_OK" : "NON_WEFT");
    } else {
      diagnostics.record("preset", "unknown", "NO_PRESET");
    }
    return snap;
  }

  function getCachedPreset(chatId: string): ActivePresetSnapshot {
    return presetCache.get(chatId || "__default__") ?? emptyPresetSnapshot(null);
  }

  function buildPayload(
    type: "init_state" | "state_updated",
    session: ChatSessionRecord,
    preset: ActivePresetSnapshot,
  ): BackendStatePayload {
    const config = store.getConfig();
    const conflicts = detectPresetConflicts(preset, config);
    const minute = session.story.world.clock?.minuteOfDay ?? null;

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
      deadlines: minute !== null ? questDeadlines(session.story.rpg, minute) : [],
      decisionLog: session.decisionLog,
      auditFlags: session.auditFlags,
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
        decisionsV1: caps.decisions,
      },
    };
  }

  function pushUpdate(session: ChatSessionRecord, userId?: string, type: "init_state" | "state_updated" = "state_updated") {
    const preset = getCachedPreset(session.chatId);
    host.sendToFrontend(buildPayload(type, session, preset), userId);
  }

  // Optional compact macro
  if (typeof host.registerMacro === "function") {
    host.registerMacro("weft_state", async ctx => {
      await store.ready;
      const id = ctx?.chatId ?? activeChatId;
      if (!id) return "";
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
  }

  // Cache-safe pre-turn interceptor
  host.registerInterceptor(async (messages, context) => {
    await store.ready;
    const chatId = context.chatId ?? activeChatId;
    if (!chatId) return { messages };
    activeChatId = chatId;

    const session = await store.getSession(chatId);
    const preset = presetCache.get(chatId) ?? (await refreshPreset(chatId, context.presetId ?? null));
    const genType = String(context.generationType ?? "normal");

    // Extract latest real player message using history flags (ignores preset nudges!)
    const lastUser = [...messages]
      .reverse()
      .find(m => m.role === "user" && m.__isChatHistory !== false);
    const userText =
      lastUser && typeof lastUser.content === "string"
        ? lastUser.content
        : "";
    if (userText) lastPostUserMsg.set(chatId, userText);

    lifecycle.beginFromInterceptor({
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

    const outcome = await runPreTurnDirector({
      host,
      session,
      config: store.getConfig(),
      modules: store.getModules(),
      presetVars: preset.byName,
      messages,
      context,
    });

    diagnostics.record(
      "interceptor",
      outcome.skippedReason ? "ready" : "working",
      outcome.skippedReason ?? "DIRECTOR_APPLIED",
    );

    if (outcome.diceRoll || outcome.injectedModules.length > 0 || outcome.isOoc) {
      await store.saveSession(session);
    }

    return outcome.result;
  }, 50);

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
    if (chatId) lifecycle.discard(chatId, genId);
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

    if (!chatId) return;
    activeChatId = chatId;

    if (tx && !shouldTrackGeneration(tx)) {
      diagnostics.record("generation", "ready", "IGNORED_NON_STORY");
      return;
    }

    const content = typeof payload.content === "string" ? payload.content : "";
    if (!content.trim()) {
      diagnostics.record("parser", "degraded", "EMPTY_GENERATION_CONTENT");
      return;
    }

    const messageId = typeof payload.messageId === "string" ? payload.messageId : tx?.targetMessageId ?? undefined;
    const session = await store.getSession(chatId);

    // If regenerate or swipe replaces an existing message, roll back to prior checkpoint first
    const kind = String(tx?.generationType ?? "normal").toLowerCase();
    if ((kind === "regenerate" || kind === "swipe") && messageId) {
      const prior = findCheckpointBefore(session, messageId);
      if (prior) {
        session.story = prior;
      }
    }

    const preset = presetCache.get(chatId) ?? (await refreshPreset(chatId));
    const sourceId = buildSourceId(
      messageId,
      tx?.targetSwipeId ?? null,
      genId ?? `turn-${Date.now()}`,
    );

    const outcome = await runPostTurnDirectorSafe({
      host,
      session,
      config: store.getConfig(),
      presetVars: preset.byName,
      sourceId,
      messageId,
      content,
      userMessage: tx?.userMessage || lastPostUserMsg.get(chatId) || "",
      onImmediateUpdate: () => {
        diagnostics.record("parser", "ready", `TURN_${session.story.turn}`);
        pushUpdate(session);
      },
    });

    await store.saveSession(session);
    if (outcome.applied) {
      pushUpdate(session);
    }
  });

  // Safe active-swipe rebuild helper for edit/delete/swipe navigation
  async function rebuildChatQuick(chatId: string, messages?: SpindleChatMessage[]) {
    if (!messages && !host.chat?.getMessages) return;
    const list = messages ?? (await host.chat!.getMessages(chatId));
    const session = await store.getSession(chatId);
    const recovered = recoverStoryFromMessages(list, { mode: "full" });
    session.story = recovered.story;
    await store.saveSession(session);
    diagnostics.record("recovery", "ready", `REBUILT_${recovered.appliedTurns}`);
    pushUpdate(session);
  }

  subscribe("MESSAGE_SWIPED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    if (!chatId) return;
    const action = String(payload.action ?? "");
    if (action === "navigated" || action === "deleted") {
      await rebuildChatQuick(chatId);
    }
  });

  subscribe("MESSAGE_EDITED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    if (!chatId) return;
    await rebuildChatQuick(chatId);
  });

  subscribe("MESSAGE_DELETED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : activeChatId;
    if (!chatId) return;
    await rebuildChatQuick(chatId);
  });

  subscribe("CHAT_SWITCHED", async payload => {
    await store.ready;
    const chatId = typeof payload.chatId === "string" ? payload.chatId : "";
    if (!chatId) return;
    activeChatId = chatId;
    const session = await store.getSession(chatId);
    await refreshPreset(chatId);
    pushUpdate(session, undefined, "init_state");
  });

  subscribe("PRESET_CHANGED", async payload => {
    await store.ready;
    if (!activeChatId) return;
    const presetId = typeof payload.presetId === "string" ? payload.presetId : null;
    await refreshPreset(activeChatId, presetId);
    const session = await store.getSession(activeChatId);
    pushUpdate(session);
  });

  // Frontend bridge
  host.onFrontendMessage(async (payload, userId) => {
    if (!payload || typeof payload !== "object") return;
    await store.ready;

    const type = String(payload.type ?? "");
    const incomingChatId = typeof payload.chatId === "string" ? payload.chatId : "";
    const placeholder = type === "get_state" && !incomingChatId && !activeChatId;
    const chatId = incomingChatId || activeChatId || (placeholder ? "__preview__" : "");
    if (chatId && !placeholder) activeChatId = chatId;

    switch (type) {
      case "get_state": {
        const session = chatId === "__preview__"
          ? createChatSession("__preview__")
          : await store.getSession(chatId);
        await refreshPreset(chatId === "__preview__" ? "" : chatId);
        pushUpdate(session, userId, "init_state");
        return;
      }

      case "update_config": {
        await store.saveConfig(payload.config);
        if (chatId) {
          const session = await store.getSession(chatId);
          pushUpdate(session, userId);
        }
        return;
      }

      case "save_modules": {
        await store.saveModules(payload.modules);
        if (chatId) {
          const session = await store.getSession(chatId);
          pushUpdate(session, userId);
        }
        return;
      }

      case "set_preset_vars": {
        const snap = await refreshPreset(chatId);
        if (!snap.presetId || !Array.isArray(payload.changes)) return;
        const result = await applyPresetVariableChanges(
          host,
          store,
          snap.presetId,
          payload.changes as { blockId: string; name: string; value: unknown }[],
          "Companion preset variable update",
        );
        if (result.snapshot) presetCache.set(chatId || "__default__", result.snapshot);
        host.sendToFrontend({ type: "toast", level: result.ok ? "ok" : "error", text: result.ok ? `Updated ${result.appliedCount} setting(s).` : result.error ?? "Update failed" }, userId);
        const session = await store.getSession(chatId);
        pushUpdate(session, userId);
        return;
      }

      case "merge_conflicts": {
        const snap = await refreshPreset(chatId);
        const report = detectPresetConflicts(snap, store.getConfig());
        const fixes = Array.isArray(payload.fixes) && payload.fixes.length > 0
          ? payload.fixes
          : report.proposedFixes;
        if (!snap.presetId || !fixes.length) {
          host.sendToFrontend({ type: "toast", level: "info", text: "No automatic conflict changes needed." }, userId);
          return;
        }
        const result = await applyPresetVariableChanges(
          host,
          store,
          snap.presetId,
          fixes as { blockId: string; name: string; value: unknown }[],
          "Merge & Fix Conflicts",
        );
        if (result.snapshot) presetCache.set(chatId || "__default__", result.snapshot);
        host.sendToFrontend({
          type: "toast",
          level: result.ok ? "ok" : "error",
          text: result.ok ? `Merged ${result.appliedCount} change(s) with backup.` : result.error ?? "Merge failed",
        }, userId);
        const session = await store.getSession(chatId);
        pushUpdate(session, userId);
        return;
      }

      case "restore_backup": {
        const backupId = typeof payload.backupId === "string" ? payload.backupId : "";
        const backup = store.getBackupById(backupId);
        if (!backup) return;
        if (backup.kind === "preset") {
          const result = await restorePresetFromBackup(host, store, backupId);
          if (result.snapshot) presetCache.set(chatId || "__default__", result.snapshot);
          host.sendToFrontend({ type: "toast", level: result.ok ? "ok" : "error", text: result.ok ? "Preset backup restored." : result.error ?? "Restore failed" }, userId);
        }
        const session = await store.getSession(chatId);
        pushUpdate(session, userId);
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
              connection_id: cfg.decisionConnectionId || undefined,
              model: cfg.decisionModel || undefined,
              state: "Health check: player waves hello at a quiet train station.",
              questions: {
                ping: {
                  type: "noul" as const,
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
          const session = chatId ? await store.getSession(chatId) : createChatSession("__test__");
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
          if (chatId) await store.saveSession(session);
          diagnostics.record("decisions", "connected", "HEALTH_OK");
          host.sendToFrontend({
            type: "decision_test",
            ok: true,
            message: `OK (${Date.now() - started}ms · ${res?.model ?? "default"} · p=${ans.probability.toFixed(2)})`,
          }, userId);
          if (chatId) pushUpdate(session, userId);
        } catch (err) {
          diagnostics.record("decisions", "degraded", "HEALTH_FAILED");
          host.sendToFrontend({
            type: "decision_test",
            ok: false,
            message: err instanceof Error ? err.message : "Decision health check failed",
          }, userId);
        }
        return;
      }

      case "register_choice_tap": {
        if (!chatId) return;
        const session = await store.getSession(chatId);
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
          await store.saveSession(session);
        }
        return;
      }

      case "recover_chat": {
        if (!chatId || !host.chat?.getMessages) {
          host.sendToFrontend({ type: "toast", level: "error", text: "Host chat history API unavailable." }, userId);
          return;
        }
        const mode = (payload.mode === "quick" || payload.mode === "recent" || payload.mode === "full" || payload.mode === "selective"
          ? payload.mode
          : "full") as RecoveryMode;
        const messages = await host.chat.getMessages(chatId);
        const recovered = recoverStoryFromMessages(messages, {
          mode,
          limit: typeof payload.limit === "number" ? payload.limit : undefined,
        });
        const session = await store.getSession(chatId);
        await store.createBackup("chat", `Before ${mode} recovery`, session);
        session.story = recovered.story;
        await store.saveSession(session);
        diagnostics.record("recovery", "ready", `RECOVERED_${recovered.appliedTurns}`);
        host.sendToFrontend({
          type: "toast",
          level: "ok",
          text: `Recovered ${recovered.appliedTurns} turn(s) from ${recovered.scannedMessages} message(s).`,
        }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "migrate_v3": {
        if (!chatId) return;
        const legacy = await store.readLegacyChatState(chatId);
        const result = migrateV3ChatState(legacy);
        if (!result.migrated) {
          host.sendToFrontend({ type: "toast", level: "info", text: "No v3.2.0 chat state found for this chat." }, userId);
          return;
        }
        const session = await store.getSession(chatId);
        await store.createBackup("chat", "Before v3 migration", session);
        session.story = result.story;
        await store.saveSession(session);
        host.sendToFrontend({
          type: "toast",
          level: "ok",
          text: `Migrated ${result.summary.npcs} cast, ${result.summary.lore} lore, ${result.summary.timers + result.summary.threads} trackers.`,
        }, userId);
        pushUpdate(session, userId);
        return;
      }

      case "add_character": {
        if (!chatId || typeof payload.name !== "string") return;
        const session = await store.getSession(chatId);
        try {
          let nextCast = addManualCharacter(session.story.cast, payload.name);
          const patch = (payload.patch ?? null) as ManualCharacterPatch | null;
          if (patch && Object.keys(patch).length > 0) {
            const added = nextCast.characters[nextCast.characters.length - 1];
            if (added) nextCast = editManualCharacter(nextCast, added.id, patch);
          }
          session.story.cast = nextCast;
          await store.saveSession(session);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not add character" }, userId);
        }
        return;
      }

      case "edit_character": {
        if (!chatId || typeof payload.id !== "string") return;
        const session = await store.getSession(chatId);
        try {
          session.story.cast = editManualCharacter(session.story.cast, payload.id, (payload.patch ?? {}) as ManualCharacterPatch);
          await store.saveSession(session);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Could not update character" }, userId);
        }
        return;
      }

      case "edit_world": {
        if (!chatId) return;
        const session = await store.getSession(chatId);
        const rawPatch = (payload.patch ?? {}) as Record<string, unknown>;
        const patch: ManualWorldPatch = {};
        if (typeof rawPatch.clock === "string") patch.clock = parseStoryClock(rawPatch.clock);
        if (typeof rawPatch.place === "string") patch.place = parseLocation(rawPatch.place);
        if (typeof rawPatch.weather === "string") patch.weather = rawPatch.weather;
        if (typeof rawPatch.arc === "string") patch.arc = rawPatch.arc as ManualWorldPatch["arc"];
        if (typeof rawPatch.phase === "string") patch.phase = rawPatch.phase as ManualWorldPatch["phase"];
        if (rawPatch.locks && typeof rawPatch.locks === "object") {
          patch.locks = rawPatch.locks as ManualWorldPatch["locks"];
        }
        session.story.world = editManualWorld(session.story.world, patch);
        await store.saveSession(session);
        pushUpdate(session, userId);
        return;
      }

      case "add_thread": {
        if (!chatId || typeof payload.text !== "string") return;
        const session = await store.getSession(chatId);
        try {
          session.story.world = addManualThread(session.story.world, payload.text);
          await store.saveSession(session);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Invalid thread" }, userId);
        }
        return;
      }

      case "set_thread_status": {
        if (!chatId || typeof payload.id !== "string" || typeof payload.status !== "string") return;
        const session = await store.getSession(chatId);
        session.story.world = setThreadStatus(session.story.world, payload.id, payload.status as TrackedItemStatus);
        await store.saveSession(session);
        pushUpdate(session, userId);
        return;
      }

      case "add_timer": {
        if (!chatId || typeof payload.label !== "string") return;
        const session = await store.getSession(chatId);
        try {
          session.story.world = addManualTimer(
            session.story.world,
            payload.label,
            typeof payload.detail === "string" ? payload.detail : null,
            typeof payload.remainingTurns === "number" ? payload.remainingTurns : null,
          );
          await store.saveSession(session);
          pushUpdate(session, userId);
        } catch (err) {
          host.sendToFrontend({ type: "toast", level: "error", text: err instanceof Error ? err.message : "Invalid timer" }, userId);
        }
        return;
      }

      case "set_timer_status": {
        if (!chatId || typeof payload.id !== "string" || typeof payload.status !== "string") return;
        const session = await store.getSession(chatId);
        session.story.world = setTimerStatus(session.story.world, payload.id, payload.status as TrackedItemStatus);
        await store.saveSession(session);
        pushUpdate(session, userId);
        return;
      }

      case "edit_rpg": {
        if (!chatId) return;
        const session = await store.getSession(chatId);
        session.story.rpg = editManualRpg(session.story.rpg, (payload.patch ?? {}) as ManualRpgPatch);
        await store.saveSession(session);
        pushUpdate(session, userId);
        return;
      }

      case "dismiss_flag": {
        if (!chatId || typeof payload.id !== "string") return;
        const session = await store.getSession(chatId);
        const flag = session.auditFlags.find(f => f.id === payload.id);
        if (flag) flag.dismissed = true;
        await store.saveSession(session);
        pushUpdate(session, userId);
        return;
      }

      case "export_backup": {
        if (!chatId) return;
        const session = await store.getSession(chatId);
        host.sendToFrontend({
          type: "backup_export",
          json: store.exportSnapshot(session),
        }, userId);
        return;
      }
    }
  });

  store.ready.then(() => {
    host.log.info(`[Weft Companion v${COMPANION_VERSION}] Ready.`);
  });

  return { store, diagnostics, lifecycle };
}
