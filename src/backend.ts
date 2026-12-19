import type { SpindleBackendAPI } from './shared/spindle';
import type { ExtensionConfig, WeftVars } from './shared/types';
import { healWeftXml, pickNpcColor } from './backend/deterministic';
import { handlePostTurn } from './backend/postTurn';
import { handlePreTurnIntercept } from './backend/preTurn';
import { WeftStore } from './backend/store';

declare const spindle: SpindleBackendAPI;

const store = new WeftStore(spindle);
let activeChatId = 'default';
let lastUserMessage = '';

void (async () => {
  await store.init();
  spindle.log.info('[Weft Companion] Loaded and initialized.');
})();

// 1. Register {{weft_state}} custom macro for optional preset placement
if (typeof spindle.registerMacro === 'function') {
  spindle.registerMacro('weft_state', async (ctx) => {
    const state = await store.getChatState(ctx?.chatId ?? activeChatId);
    return store.formatCompactState(state);
  });
}

// 2. Register cache-safe pre-turn prompt interceptor
spindle.registerInterceptor(async (messages, context) => {
  if (context.chatId) activeChatId = context.chatId;
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  if (lastUser && typeof lastUser.content === 'string') {
    lastUserMessage = lastUser.content;
  }
  return handlePreTurnIntercept(spindle, store, messages, context);
}, 50);

// 3. Optional XML auto-healer before message content is persisted
if (typeof spindle.registerMessageContentProcessor === 'function') {
  spindle.registerMessageContentProcessor(async (content, ctx) => {
    const cfg = store.getConfig();
    if (!cfg.enabled || !cfg.features.xmlAutoHealer || ctx?.role === 'user') return content;
    const { text } = healWeftXml(content);
    return text;
  });
}

// 4. Async post-generation state update + semantic audit
const subscribeEvent = (eventName: string, handler: (payload: any) => void | Promise<void>) => {
  if (spindle.events?.on) return spindle.events.on(eventName, handler);
  if (spindle.on) return spindle.on(eventName, handler);
  return undefined;
};

subscribeEvent('GENERATION_ENDED', async (payload: any) => {
  const chatId = payload?.chatId ?? activeChatId;
  activeChatId = chatId;
  await handlePostTurn(spindle, store, {
    chatId,
    messageId: payload?.messageId,
    content: payload?.content ?? payload?.text ?? '',
    userMessage: lastUserMessage,
    userId: payload?.userId
  });
});

// 5. Frontend <-> Backend RPC router
spindle.onFrontendMessage(async (payload: any, userId?: string) => {
  if (!payload || typeof payload !== 'object') return;
  const chatId: string = payload.chatId || activeChatId;
  activeChatId = chatId;

  switch (payload.type) {
    case 'get_state': {
      const state = await store.getChatState(chatId);
      spindle.sendToFrontend(
        {
          type: 'init_state',
          chatId,
          state,
          config: store.getConfig(),
          decisionsSupported: Boolean(spindle.decisions?.evaluate)
        },
        userId
      );
      break;
    }

    case 'update_config': {
      const next = payload.config as ExtensionConfig;
      await store.saveConfig(next);
      spindle.sendToFrontend({ type: 'config_updated', config: next }, userId);
      break;
    }

    case 'set_weft_vars': {
      const state = await store.getChatState(chatId);
      state.weftVars = { ...state.weftVars, ...(payload.vars as Partial<WeftVars>) };
      await store.saveChatState(state);
      // Mirror key overrides into chat-scoped variables when host supports it
      if (spindle.variables?.setLocal) {
        for (const [k, v] of Object.entries(payload.vars ?? {})) {
          try {
            await spindle.variables.setLocal(chatId, k, v);
          } catch {
            // non-fatal
          }
        }
      }
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'upsert_npc': {
      const state = await store.getChatState(chatId);
      const name = String(payload.name ?? '').trim();
      if (!name) break;
      const existing = state.npcs[name];
      state.npcs[name] = {
        name,
        role: payload.role ?? existing?.role ?? 'Cast',
        address: payload.address ?? existing?.address ?? name,
        mood: payload.mood ?? existing?.mood ?? 'Neutral',
        want: payload.want ?? existing?.want ?? '',
        bond: typeof payload.bond === 'number' ? payload.bond : existing?.bond ?? 20,
        spark: typeof payload.spark === 'number' ? payload.spark : existing?.spark ?? 10,
        heat: typeof payload.heat === 'number' ? payload.heat : existing?.heat ?? 0,
        color: payload.color ?? existing?.color ?? pickNpcColor(name),
        present: typeof payload.present === 'boolean' ? payload.present : existing?.present ?? true,
        lastUpdatedTurn: state.turnCount
      };
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'add_timer': {
      const state = await store.getChatState(chatId);
      const label = String(payload.label ?? '').trim();
      if (!label) break;
      state.timers.unshift({
        id: `timer_${Date.now()}`,
        label,
        kind: payload.kind ?? 'timer',
        resolved: false,
        createdAtTurn: state.turnCount
      });
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'toggle_timer': {
      const state = await store.getChatState(chatId);
      const timer = state.timers.find((t) => t.id === payload.id);
      if (timer) {
        timer.resolved = !timer.resolved;
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      }
      break;
    }

    default:
      break;
  }
});
