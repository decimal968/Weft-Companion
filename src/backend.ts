import type { SpindleBackendAPI } from './shared/spindle';
import type { StoryArc, StoryPhase, WeftVars } from './shared/types';
import { clampMeter, healWeftXml, pickNpcColor, uid } from './backend/deterministic';
import { testDecision } from './backend/decisions';
import { handlePostTurn } from './backend/postTurn';
import { handlePreTurnIntercept } from './backend/preTurn';
import { isWeftVarKey, pushVarsToActivePreset, syncFromActivePreset } from './backend/presetSync';
import { DynamicModulesMap, normalizeConfig, WeftStore } from './backend/store';

declare const spindle: SpindleBackendAPI;

const ARCS: StoryArc[] = ['setup', 'escalation', 'complication', 'crisis', 'resolution'];
const PHASES: StoryPhase[] = ['Early Simmer', 'Building', 'Midpoint Tension', 'Climax', 'Breather'];
const TIMER_KINDS = ['thread', 'seed', 'timer'] as const;

const store = new WeftStore(spindle);
let activeChatId = '';
/** Last real user message per chat, so the post-turn audit sees what the reply was answering. */
const lastUserMessage = new Map<string, string>();
let warnedEmptyPayload = false;

store.ready.then(() => spindle.log.info('[Weft Companion] Loaded and initialized.'));

if (typeof spindle.registerMacro === 'function') {
  spindle.registerMacro('weft_state', async (ctx) => {
    await store.ready;
    const id = ctx?.chatId ?? activeChatId;
    if (!id) return '';
    return store.formatCompactState(await store.getChatState(id));
  });
}

spindle.registerInterceptor(async (messages, context) => {
  if (context.chatId) activeChatId = context.chatId;
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  if (context.chatId && lastUser && typeof lastUser.content === 'string') {
    lastUserMessage.set(context.chatId, lastUser.content.replace(/\s*\[roll\s*:\s*[a-z_]+\s*\]/gi, '').trim());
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
  await store.ready;
  // Only real story replies advance the story (not summaries, impersonation or other quiet generations).
  const kind = String(payload?.generationType ?? payload?.type ?? '').toLowerCase();
  if (payload?.quiet === true || kind === 'quiet' || kind === 'impersonate') return;

  const chatId: string = payload?.chatId ?? activeChatId;
  if (!chatId) return;
  activeChatId = chatId;

  const content: string = payload?.content ?? payload?.text ?? '';
  if (!content.trim() && !warnedEmptyPayload) {
    warnedEmptyPayload = true;
    spindle.log.warn(
      '[Weft Companion] GENERATION_ENDED carried no message text, so state tracking is idle. Payload keys:',
      Object.keys(payload ?? {})
    );
  }

  await handlePostTurn(spindle, store, {
    chatId,
    messageId: payload?.messageId,
    content,
    userMessage: lastUserMessage.get(chatId) ?? '',
    userId: payload?.userId
  });
});

// Live sync whenever the user switches or edits their preset in Lumiverse
subscribeEvent('PRESET_CHANGED', async (payload: any) => {
  await store.ready;
  if (!activeChatId) return;
  const state = await store.getChatState(activeChatId);
  await syncFromActivePreset(spindle, state, store.getConfig(), payload?.presetId);
  await store.saveChatState(state);
  spindle.sendToFrontend({ type: 'state_updated', chatId: activeChatId, state });
});

spindle.onFrontendMessage(async (payload: any, userId?: string) => {
  if (!payload || typeof payload !== 'object') return;
  await store.ready;
  // get_state may arrive before any chat id is known: answer with a throwaway in-memory state so the drawer can draw.
  const placeholder = payload.type === 'get_state' && !payload.chatId && !activeChatId;
  const chatId: string = payload.chatId || activeChatId || (placeholder ? 'default' : '');
  // Config/module edits don't need a chat; everything else does.
  const chatless = payload.type === 'update_config' || payload.type === 'save_modules' || payload.type === 'test_decision';
  if (!chatId && !chatless) return;
  if (chatId && !placeholder) activeChatId = chatId;

  switch (payload.type) {
    case 'get_state': {
      const state = await store.getChatState(chatId);
      await syncFromActivePreset(spindle, state, store.getConfig());
      if (!placeholder) await store.saveChatState(state);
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

    case 'test_decision': {
      spindle.sendToFrontend({ type: 'decision_test', result: await testDecision(spindle, store.getConfig()) }, userId);
      break;
    }

    case 'sync_preset': {
      const state = await store.getChatState(chatId);
      const info = await syncFromActivePreset(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      if (info.connected) spindle.toast?.(`Synced with "${info.presetName}"`, 'success', userId);
      else spindle.toast?.('No active preset found', 'warning', userId);
      break;
    }

    case 'update_config': {
      const next = normalizeConfig(payload.config);
      await store.saveConfig(next);
      spindle.sendToFrontend({ type: 'config_updated', config: store.getConfig() }, userId);
      if (chatId) {
        const state = await store.getChatState(chatId);
        await syncFromActivePreset(spindle, state, store.getConfig());
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      }
      break;
    }

    case 'save_modules': {
      await store.saveModules(payload.modules as DynamicModulesMap);
      spindle.sendToFrontend({ type: 'modules_updated', modules: store.getModules() }, userId);
      spindle.toast?.('Saved dynamic modules', 'success', userId);
      break;
    }

    case 'set_weft_vars': {
      const state = await store.getChatState(chatId);
      const patch: Record<string, unknown> = {};
      for (const [k, v] of Object.entries((payload.vars ?? {}) as Record<string, unknown>)) {
        if (isWeftVarKey(k)) patch[k] = v;
      }
      if (Object.keys(patch).length === 0) break;
      state.weftVars = { ...state.weftVars, ...(patch as Partial<WeftVars>) };

      // Preset is the source of truth. If the write fails, keep the local change and say so,
      // rather than re-syncing and silently snapping the tile back.
      const res = await pushVarsToActivePreset(spindle, state, patch);
      if (res.ok) await syncFromActivePreset(spindle, state, store.getConfig());
      else spindle.toast?.(`Not written to preset (${res.error}); applied to Companion only until the next sync.`, 'warning', userId);

      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'save_vars_as_default': {
      const state = await store.getChatState(chatId);
      const cfg = store.getConfig();
      await store.saveConfig({ ...cfg, defaultWeftVars: { ...state.weftVars }, defaultsSaved: true });
      spindle.sendToFrontend({ type: 'config_updated', config: store.getConfig() }, userId);
      spindle.toast?.('Saved current Weft vars as default', 'success', userId);
      break;
    }

    case 'reset_chat_vars': {
      const cfg = store.getConfig();
      if (!cfg.defaultsSaved) {
        // Never overwrite the preset with the extension's built-in guesses.
        spindle.toast?.('Press "Save Default" first so Reset knows what to restore.', 'warning', userId);
        break;
      }
      const state = await store.getChatState(chatId);
      state.weftVars = { ...cfg.defaultWeftVars };
      const res = await pushVarsToActivePreset(spindle, state, state.weftVars as unknown as Record<string, unknown>);
      if (res.ok) await syncFromActivePreset(spindle, state, cfg);
      else spindle.toast?.(`Not written to preset (${res.error})`, 'warning', userId);
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'set_arc_phase': {
      const state = await store.getChatState(chatId);
      if (ARCS.includes(payload.arc)) state.arc = payload.arc;
      if (PHASES.includes(payload.phase)) state.phase = payload.phase;
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: 'state_updated', chatId, state }, userId);
      break;
    }

    case 'upsert_npc': {
      const state = await store.getChatState(chatId);
      const name = String(payload.name ?? '').trim();
      if (!name) break;
      const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
      const existing = state.npcs[name];
      state.npcs[name] = {
        name,
        role: str(payload.role) ?? existing?.role ?? 'Cast',
        address: str(payload.address) ?? existing?.address ?? name,
        mood: str(payload.mood) ?? existing?.mood ?? 'Neutral',
        want: str(payload.want) ?? existing?.want ?? '',
        secret: str(payload.secret) ?? existing?.secret,
        bond: typeof payload.bond === 'number' ? clampMeter(payload.bond) : existing?.bond ?? 20,
        spark: typeof payload.spark === 'number' ? clampMeter(payload.spark) : existing?.spark ?? 10,
        heat: typeof payload.heat === 'number' ? clampMeter(payload.heat) : existing?.heat ?? 0,
        color: str(payload.color) ?? existing?.color ?? pickNpcColor(name),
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
      if (npc && (field === 'bond' || field === 'spark' || field === 'heat') && Number.isFinite(delta)) {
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
      const kind = (TIMER_KINDS as readonly string[]).includes(payload.kind) ? (payload.kind as (typeof TIMER_KINDS)[number]) : 'timer';
      state.timers.unshift({ id: uid(kind), label, kind, resolved: false, createdAtTurn: state.turnCount });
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
