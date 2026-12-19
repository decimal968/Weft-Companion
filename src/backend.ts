import type { SpindleBackendAPI } from './shared/spindle';
import type { ExtensionConfig, StoryArc, StoryPhase, WeftVars } from './shared/types';
import { clampMeter, healWeftXml, pickNpcColor } from './backend/deterministic';
import { handlePostTurn } from './backend/postTurn';
import { handlePreTurnIntercept } from './backend/preTurn';
import {
  optimizePresetForCompanion,
  pushVarsToActivePreset,
  restorePresetBackup,
  syncFromActivePreset
} from './backend/presetSync';
import { DynamicModulesMap, WeftStore } from './backend/store';

declare const spindle: SpindleBackendAPI;

const store = new WeftStore(spindle);
let activeChatId = 'default';
let lastUserMessage = '';

void (async () => {
  await store.init();
  spindle.log.info('[Weft Companion] Loaded and initialized.');
})();

if (typeof spindle.registerMacro === 'function') {
  spindle.registerMacro('weft_state', async (ctx) => {
    const state = await store.getChatState(ctx?.chatId ?? activeChatId);
    return store.formatCompactState(state);
  });
}

spindle.registerInterceptor(async (messages, context) => {
  if (context.chatId) activeChatId = context.chatId;
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  if (lastUser && typeof lastUser.content === 'string') {
    lastUserMessage = lastUser.content;
  }
  return handlePreTurnIntercept(spindle, store, messages, context);
}, 50);

if (typeof spindle.registerMessageContentProcessor === 'function') {
  spindle.registerMessageContentProcessor(async (content, ctx) => {
    const cfg = store.getConfig();
    if (!cfg.enabled || !cfg.features.xmlAutoHealer || ctx?.role === 'user') return content;
    const { text } = healWeftXml(content);
    return text;
  });
}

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

// Live two-way sync whenever user switches or edits their preset in Lumiverse
subscribeEvent('PRESET_CHANGED', async (payload: any) => {
  const state = await store.getChatState(activeChatId);
  await syncFromActivePreset(spindle, state, store.getConfig(), payload?.presetId);
  await store.saveChatState(state);
  spindle.sendToFrontend({ type: 'state_updated', chatId: activeChatId, state });
});

spindle.onFrontendMessage(async (payload: any, userId?: string) => {
  if (!payload || typeof payload !== 'object') return;
  const chatId: string = payload.chatId || activeChatId;
  activeChatId = chatId;

  switch (payload.type) {
    case 'get_state': {
      const state = await store.getChatState(chatId);
      await syncFromActivePreset(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend(
        {
          type: 'init_state',
          chatId,
          state,
          config: store.getConfig(),
          modules: store.getModules(),
          decisionsSupported: Boolean(spindle.decisions?.evaluate)
        },
        userId
      );
      break;
    }

    case 'sync_preset': {
      const state = await store.getChatState(chatId);
      await syncFromActivePreset(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      spindle.toast?.('Synced with active Weft preset', 'success', userId);
      break;
    }

    case 'optimize_preset': {
      const state = await store.getChatState(chatId);
      const res = await optimizePresetForCompanion(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      if (res.ok) {
        spindle.toast?.(
          res.applied.length ? `Merged preset (${res.applied.join(', ')})` : 'Preset already conflict-free!',
          'success',
          userId
        );
      } else {
        spindle.toast?.(`Preset sync error: ${res.error}`, 'error', userId);
      }
      break;
    }

    case 'restore_preset': {
      const state = await store.getChatState(chatId);
      const res = await restorePresetBackup(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      spindle.toast?.(res.ok ? 'Restored original Weft preset settings' : `Restore failed: ${res.error}`, res.ok ? 'success' : 'error', userId);
      break;
    }

    case 'update_config': {
      const next = payload.config as ExtensionConfig;
      await store.saveConfig(next);
      const state = await store.getChatState(chatId);
      await syncFromActivePreset(spindle, state, next);
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'config_updated', config: next }, userId);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'save_modules': {
      const next = payload.modules as DynamicModulesMap;
      await store.saveModules(next);
      spindle.sendToFrontend({ type: 'modules_updated', modules: store.getModules() }, userId);
      spindle.toast?.('Saved dynamic modules', 'success', userId);
      break;
    }

    case 'set_weft_vars': {
      const state = await store.getChatState(chatId);
      const patch = (payload.vars ?? {}) as Partial<WeftVars>;
      state.weftVars = { ...state.weftVars, ...patch };
      // Two-way sync directly to the active Lumiverse preset's promptVariables
      await pushVarsToActivePreset(spindle, state, patch as Record<string, unknown>);
      await syncFromActivePreset(spindle, state, store.getConfig());
      await store.saveChatState(state);
      if (spindle.variables?.setLocal) {
        for (const [k, v] of Object.entries(patch)) {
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

    case 'save_vars_as_default': {
      const state = await store.getChatState(chatId);
      const cfg = store.getConfig();
      cfg.defaultWeftVars = { ...state.weftVars };
      await store.saveConfig(cfg);
      spindle.sendToFrontend({ type: 'config_updated', config: cfg }, userId);
      spindle.toast?.('Saved current Weft vars as default', 'success', userId);
      break;
    }

    case 'reset_chat_vars': {
      const state = await store.getChatState(chatId);
      state.weftVars = { ...store.getConfig().defaultWeftVars };
      await pushVarsToActivePreset(spindle, state, state.weftVars as unknown as Record<string, unknown>);
      await syncFromActivePreset(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'set_arc_phase': {
      const state = await store.getChatState(chatId);
      if (payload.arc) state.arc = payload.arc as StoryArc;
      if (payload.phase) state.phase = payload.phase as StoryPhase;
      await store.saveChatState(state);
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
        secret: payload.secret ?? existing?.secret,
        bond: typeof payload.bond === 'number' ? clampMeter(payload.bond) : existing?.bond ?? 20,
        spark: typeof payload.spark === 'number' ? clampMeter(payload.spark) : existing?.spark ?? 10,
        heat: typeof payload.heat === 'number' ? clampMeter(payload.heat) : existing?.heat ?? 0,
        color: payload.color ?? existing?.color ?? pickNpcColor(name),
        present: typeof payload.present === 'boolean' ? payload.present : existing?.present ?? true,
        lastUpdatedTurn: state.turnCount
      };
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'nudge_npc_meter': {
      const state = await store.getChatState(chatId);
      const npc = state.npcs[String(payload.name ?? '')];
      const field = payload.field as 'bond' | 'spark' | 'heat';
      const delta = Number(payload.delta ?? 0);
      if (npc && (field === 'bond' || field === 'spark' || field === 'heat')) {
        npc[field] = clampMeter(npc[field] + delta);
        npc.lastUpdatedTurn = state.turnCount;
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      }
      break;
    }

    case 'delete_npc': {
      const state = await store.getChatState(chatId);
      const name = String(payload.name ?? '');
      if (state.npcs[name]) {
        delete state.npcs[name];
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      }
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

    case 'delete_codex_entry': {
      const state = await store.getChatState(chatId);
      if (payload.collection === 'items') state.items = state.items.filter((i) => i.id !== payload.id);
      if (payload.collection === 'props') state.props = state.props.filter((p) => p.id !== payload.id);
      if (payload.collection === 'lore') state.lore = state.lore.filter((l) => l.term !== payload.id);
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'dismiss_flag': {
      const state = await store.getChatState(chatId);
      const flag = state.lastTelemetry?.auditFlags.find((f) => f.code === payload.code);
      if (flag) {
        flag.dismissed = true;
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      }
      break;
    }

    default:
      break;
  }
});
