import { RPC_EVENTS, RPC_METHODS } from './shared/constants';
import type {
  GenerationEndedPayloadDTO,
  GenerationStartedPayloadDTO,
  GenerationStoppedPayloadDTO,
  InterceptorContext,
  LlmMessageDTO,
  MessageSwipedPayloadDTO,
  SpindleBackendAPI,
} from './shared/spindle';
import type { ChatState, DynamicModule, WeftConfig } from './shared/types';
import {
  runPostTurnDecisionDirector,
  runPreTurnDecisionDirector,
  testDecisionModelConnection,
} from './backend/director/decisionDirector';
import {
  appendPostHistoryDirectorMessage,
  buildPostHistoryDirectorBlock,
  processPlayerCommandsInMessages,
  rollDiceForKind,
} from './backend/engine/promptBuilder';
import { rebuildStateFromMessages } from './backend/engine/rebuild';
import { reconcileTurn } from './backend/engine/reconciler';
import { parseTurnOutput } from './backend/parsers/index';
import { getActivePresetSnapshot, updatePresetVariable } from './backend/preset/bridge';
import { GenerationCoordinator } from './backend/runtime/correlation';
import { hasDecisionsCapability } from './backend/runtime/spindleAdapters';
import { WeftStore } from './backend/storage/store';

export function registerWeftBackend(spindle: SpindleBackendAPI): {
  store: WeftStore;
  coordinator: GenerationCoordinator;
  destroy: () => void;
} {
  const store = new WeftStore(spindle);
  const coordinator = new GenerationCoordinator();
  const unsubscribers: Array<() => void> = [];
  let activeChatId: string | null = null;

  const broadcastState = (state: ChatState) => {
    spindle.rpc.broadcast?.(RPC_EVENTS.STATE_UPDATED, state);
  };

  const resolveChatId = async (chatId?: string): Promise<string> => {
    if (chatId) {
      activeChatId = chatId;
      return chatId;
    }
    if (activeChatId) return activeChatId;
    const fromHost = await spindle.chats?.getActiveChatId?.();
    if (fromHost) {
      activeChatId = fromHost;
      return fromHost;
    }
    return 'default_chat';
  };

  // 1. Pre-turn cache-safe interceptor
  const unsubInterceptor = spindle.registerInterceptor(
    async (messages: LlmMessageDTO[], context: InterceptorContext) => {
      if (context.generationType === 'quiet' || context.generationType === 'impersonate') {
        return messages;
      }

      const chatId = context.chatId || (await resolveChatId());
      activeChatId = chatId;
      const [config, modules, state] = await Promise.all([
        store.getConfig(),
        store.getModules(),
        store.getChatState(chatId),
      ]);

      const {
        messages: sanitizedMessages,
        latestPlayerText,
        triggeredRoll,
        triggeredTimeskip,
      } = processPlayerCommandsInMessages(messages, state, config);

      if (triggeredRoll) {
        state.pendingRoll = triggeredRoll;
      }
      if (triggeredTimeskip) {
        state.pendingTimeskip = triggeredTimeskip;
      }

      const decisionResult = await runPreTurnDecisionDirector(
        spindle,
        state,
        config,
        modules,
        latestPlayerText,
        context.signal,
      );

      state.diagnostics.lastPreTurnAt = Date.now();
      state.diagnostics.lastGenerationType = context.generationType;
      state.diagnostics.decisionCapabilityAvailable = hasDecisionsCapability(spindle);
      state.diagnostics.lastDecisionLatencyMs = decisionResult.latencyMs;
      state.diagnostics.lastDecisionMode = decisionResult.mode;
      state.diagnostics.lastDecisionError = decisionResult.error ?? null;
      state.diagnostics.lastInjectedModules = decisionResult.activatedModules.map((m) => m.id);
      state.diagnostics.lastPresetId = context.presetId;

      coordinator.registerInterception(
        {
          chatId,
          generationType: context.generationType,
          presetId: context.presetId,
          playerMessage: latestPlayerText,
          injectedModules: state.diagnostics.lastInjectedModules,
        },
        context.signal,
      );

      await store.saveChatState(state);

      const directorBlock = buildPostHistoryDirectorBlock(
        state,
        config,
        decisionResult,
        triggeredRoll,
        triggeredTimeskip,
      );

      const finalMessages = appendPostHistoryDirectorMessage(sanitizedMessages, directorBlock);
      return {
        messages: finalMessages,
        breakdown: directorBlock
          ? [{ messageIndex: finalMessages.length - 1, name: 'Weft Companion Director' }]
          : undefined,
      };
    },
    { priority: 50, name: 'Weft Companion Director' },
  );
  unsubscribers.push(unsubInterceptor);

  // 2. Generation lifecycle events
  unsubscribers.push(
    spindle.events.on('GENERATION_STARTED', (payload: GenerationStartedPayloadDTO) => {
      if (!payload?.chatId || !payload?.generationId) return;
      activeChatId = payload.chatId;
      coordinator.bindGenerationStarted(payload.chatId, payload.generationId);
    }),
  );

  unsubscribers.push(
    spindle.events.on('GENERATION_STOPPED', (payload: GenerationStoppedPayloadDTO) => {
      if (!payload?.chatId) return;
      coordinator.clearStopped(payload.chatId, payload.generationId);
    }),
  );

  unsubscribers.push(
    spindle.events.on('GENERATION_ENDED', async (payload: GenerationEndedPayloadDTO) => {
      if (!payload?.chatId || payload.error) return;
      activeChatId = payload.chatId;
      coordinator.consumeGenerationEnded(payload.chatId, payload.generationId);

      const content = payload.content ?? '';
      if (!content.trim()) return;

      const [config, state] = await Promise.all([
        store.getConfig(),
        store.getChatState(payload.chatId),
      ]);

      const parsed = parseTurnOutput(content, config.guardrails.healUnclosedTags);
      const res = reconcileTurn(state, {
        messageId: payload.messageId || `gen_${payload.generationId || Date.now()}`,
        rawContent: content,
        parsed,
        config,
      });

      if (res.applied) {
        await store.saveChatState(state);
        broadcastState(state);

        // Optional async post-turn Decision Model pass (non-blocking)
        if (config.decisionDirector.enabled && config.decisionDirector.postTurnEnabled) {
          void runPostTurnDecisionDirector(spindle, state, config, content).then(async (postRes) => {
            if (postRes.mode !== 'model') return;
            const latest = await store.getChatState(payload.chatId);
            const noteParts: string[] = [];
            if (postRes.salienceScore !== null) noteParts.push(`Salience ${postRes.salienceScore.toFixed(1)}/10`);
            if (postRes.relationshipShift) noteParts.push(`Shift: ${postRes.relationshipShift}`);
            if (postRes.unresolvedPressure) noteParts.push('Unresolved pressure');
            if (noteParts.length > 0) {
              latest.codex.notices.push({
                id: `post_dd_${latest.turnCount}_${Date.now()}`,
                kind: 'director',
                text: noteParts.join(' · '),
                turn: latest.turnCount,
              });
              await store.saveChatState(latest);
              broadcastState(latest);
            }
          });
        }
      }
    }),
  );

  // 3. Swipe, edit, delete, chat switch, and preset change handlers
  const handleFullRebuild = async (chatId: string) => {
    if (!spindle.chats?.getMessages) return null;
    const [config, messages] = await Promise.all([
      store.getConfig(),
      spindle.chats.getMessages(chatId),
    ]);
    const rebuilt = rebuildStateFromMessages(chatId, messages ?? [], config);
    await store.saveChatState(rebuilt);
    broadcastState(rebuilt);
    return rebuilt;
  };

  unsubscribers.push(
    spindle.events.on('MESSAGE_SWIPED', async (payload: MessageSwipedPayloadDTO) => {
      if (!payload?.chatId) return;
      if (payload.action === 'navigated' || payload.action === 'deleted') {
        await handleFullRebuild(payload.chatId);
      }
    }),
  );

  unsubscribers.push(
    spindle.events.on('MESSAGE_EDITED', async (payload: { chatId?: string }) => {
      if (payload?.chatId) await handleFullRebuild(payload.chatId);
    }),
  );

  unsubscribers.push(
    spindle.events.on('MESSAGE_DELETED', async (payload: { chatId?: string }) => {
      if (payload?.chatId) await handleFullRebuild(payload.chatId);
    }),
  );

  unsubscribers.push(
    spindle.events.on('CHAT_SWITCHED', async (payload: { chatId?: string }) => {
      if (!payload?.chatId) return;
      activeChatId = payload.chatId;
      const state = await store.getChatState(payload.chatId);
      broadcastState(state);
    }),
  );

  unsubscribers.push(
    spindle.events.on('PRESET_CHANGED', async (payload: { presetId?: string }) => {
      spindle.rpc.broadcast?.(RPC_EVENTS.PRESET_UPDATED, { presetId: payload?.presetId ?? null });
    }),
  );

  // 4. RPC handlers for Frontend Drawer, Quick Actions Modal, and Preset Editor Tab
  spindle.rpc.handle(RPC_METHODS.GET_STATE, async (params?: { chatId?: string }) => {
    const chatId = await resolveChatId(params?.chatId);
    return store.getChatState(chatId);
  });

  spindle.rpc.handle(RPC_METHODS.GET_CONFIG, async () => store.getConfig());

  spindle.rpc.handle(RPC_METHODS.SAVE_CONFIG, async (patch: Partial<WeftConfig>) => {
    const updated = await store.saveConfig(patch);
    spindle.rpc.broadcast?.(RPC_EVENTS.CONFIG_UPDATED, updated);
    return updated;
  });

  spindle.rpc.handle(RPC_METHODS.GET_MODULES, async () => store.getModules());

  spindle.rpc.handle(RPC_METHODS.SAVE_MODULES, async (modules: DynamicModule[]) => {
    return store.saveModules(modules);
  });

  spindle.rpc.handle(RPC_METHODS.REBUILD_CHAT, async (params?: { chatId?: string }) => {
    const chatId = await resolveChatId(params?.chatId);
    const rebuilt = await handleFullRebuild(chatId);
    if (rebuilt) return rebuilt;
    return store.getChatState(chatId);
  });

  spindle.rpc.handle(
    RPC_METHODS.QUEUE_ROLL,
    async (params: { chatId?: string; kind: string }) => {
      const chatId = await resolveChatId(params?.chatId);
      const state = await store.getChatState(chatId);
      const roll = rollDiceForKind(params?.kind || 'check', state.turnCount + 1);
      state.pendingRoll = roll;
      state.codex.diceLog.push(roll);
      await store.saveChatState(state);
      broadcastState(state);
      return roll;
    },
  );

  spindle.rpc.handle(
    RPC_METHODS.QUEUE_TIMESKIP,
    async (params: { chatId?: string; duration: string }) => {
      const chatId = await resolveChatId(params?.chatId);
      const state = await store.getChatState(chatId);
      state.pendingTimeskip = (params?.duration || '').trim() || null;
      await store.saveChatState(state);
      broadcastState(state);
      return { ok: true, pendingTimeskip: state.pendingTimeskip };
    },
  );

  spindle.rpc.handle(RPC_METHODS.CLEAR_PENDING, async (params?: { chatId?: string }) => {
    const chatId = await resolveChatId(params?.chatId);
    const state = await store.getChatState(chatId);
    state.pendingRoll = null;
    state.pendingTimeskip = null;
    await store.saveChatState(state);
    broadcastState(state);
    return { ok: true };
  });

  spindle.rpc.handle(RPC_METHODS.GET_PRESET_SNAPSHOT, async (params?: { chatId?: string }) => {
    const chatId = await resolveChatId(params?.chatId);
    return getActivePresetSnapshot(spindle, chatId);
  });

  spindle.rpc.handle(
    RPC_METHODS.SET_PRESET_VARIABLE,
    async (params: { presetId: string; blockId: string; varName: string; value: unknown }) => {
      const res = await updatePresetVariable(
        spindle,
        params.presetId,
        params.blockId,
        params.varName,
        params.value,
      );
      if (res.ok) {
        spindle.rpc.broadcast?.(RPC_EVENTS.PRESET_UPDATED, { presetId: params.presetId });
      }
      return res;
    },
  );

  spindle.rpc.handle(RPC_METHODS.LIST_DECISION_CONNECTIONS, async () => {
    if (!spindle.decisions?.listConnections) return [];
    return spindle.decisions.listConnections();
  });

  spindle.rpc.handle(
    RPC_METHODS.LIST_DECISION_MODELS,
    async (params: { connectionId: string }) => {
      if (!spindle.decisions?.getModels || !params?.connectionId) return [];
      return spindle.decisions.getModels(params.connectionId);
    },
  );

  spindle.rpc.handle(RPC_METHODS.TEST_DECISION_MODEL, async () => {
    const config = await store.getConfig();
    return testDecisionModelConnection(spindle, config);
  });

  return {
    store,
    coordinator,
    destroy: () => {
      for (const unsub of unsubscribers) {
        try {
          unsub();
        } catch {
          // ignore cleanup errors
        }
      }
    },
  };
}

export default function activate(spindle: SpindleBackendAPI) {
  return registerWeftBackend(spindle);
}
