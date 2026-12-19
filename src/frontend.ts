import type { SpindleFrontendContext } from './shared/spindle';
import { WeftDrawerController } from './frontend/drawer';

let cleanupFns: Array<() => void> = [];

export function setup(ctx: SpindleFrontendContext): () => void {
  ctx.deferReady?.();
  cleanupFns = [];

  // May be null if the host doesn't expose a chat id yet; we still ask the backend so the drawer always draws.
  let activeChatId: string | null = ctx.composer?.getState?.().chatId ?? null;
  let controller: WeftDrawerController | null = null;

  const tab = ctx.ui?.registerDrawerTab?.({
    id: 'weft_companion',
    title: 'Weft Companion',
    shortName: 'Weft',
    description: 'Slow-burn director, live cast/relations, CYOA, codex, and Weft control deck.',
    keywords: ['weft', 'slowburn', 'codex', 'relations', 'timeskip', 'decisions', 'cyoa']
  });

  const mountRoot = tab?.root ?? tab?.element ?? null;
  if (mountRoot) {
    controller = new WeftDrawerController(ctx, mountRoot);
    cleanupFns.push(() => controller?.destroy());
    if (tab?.destroy) cleanupFns.push(() => tab.destroy?.());
  }

  const unsubBackend = ctx.onBackendMessage((payload: any) => {
    if (!payload || typeof payload !== 'object') return;
    if (payload.type === 'init_state' && payload.state) {
      // A slow reply for a chat we've since left must not overwrite the current one.
      if (payload.chatId && activeChatId && payload.chatId !== 'default' && payload.chatId !== activeChatId) return;
      controller?.update(payload.state, payload.config, Boolean(payload.decisionsSupported), payload.modules);
    } else if (payload.type === 'state_updated' && payload.state) {
      if (!activeChatId && payload.chatId) {
        // Host gave us no composer/chat id: adopt the chat the backend is talking about and fetch config + modules too.
        activeChatId = payload.chatId;
        ctx.sendToBackend({ type: 'get_state', chatId: activeChatId });
      }
      if (!payload.chatId || payload.chatId === activeChatId) {
        controller?.update(payload.state);
      }
    } else if (payload.type === 'config_updated' && payload.config) {
      controller?.updateConfig(payload.config);
    } else if (payload.type === 'decision_test' && payload.result) {
      controller?.setDecisionTest(payload.result);
    } else if (payload.type === 'modules_updated' && payload.modules) {
      controller?.updateModules(payload.modules);
    }
  });
  cleanupFns.push(unsubBackend);

  if (ctx.composer?.onChange && (ctx.host?.capabilities?.['composer-v1'] ?? 1) >= 1) {
    const unsubComposer = ctx.composer.onChange((st) => {
      if (st.chatId && st.chatId !== activeChatId) {
        activeChatId = st.chatId;
        ctx.sendToBackend({ type: 'get_state', chatId: activeChatId });
      }
    });
    cleanupFns.push(unsubComposer);
  }

  ctx.ready?.();
  ctx.sendToBackend({ type: 'get_state', chatId: activeChatId ?? undefined });

  // Chat id often becomes known a moment after setup (or only once the composer mounts): keep looking briefly.
  if (!activeChatId && ctx.composer?.getState) {
    let tries = 0;
    const timer = setInterval(() => {
      const id = ctx.composer?.getState?.().chatId ?? null;
      if (id) {
        activeChatId = id;
        ctx.sendToBackend({ type: 'get_state', chatId: id });
      }
      if (id || ++tries >= 40) clearInterval(timer);
    }, 1500);
    cleanupFns.push(() => clearInterval(timer));
  }

  return () => {
    teardown(ctx);
  };
}

export function teardown(ctx?: SpindleFrontendContext): void {
  for (const fn of cleanupFns) {
    try {
      fn();
    } catch {
      // ignore teardown errors
    }
  }
  cleanupFns = [];
  ctx?.dom?.cleanup?.();
}
