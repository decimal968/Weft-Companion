import type { SpindleFrontendContext } from './shared/spindle';
import { WeftDrawerController } from './frontend/drawer';

let cleanupFns: Array<() => void> = [];

export function setup(ctx: SpindleFrontendContext): () => void {
  ctx.deferReady?.();
  cleanupFns = [];

  // No chat yet (composer not mounted) means no request; the composer listener below asks once a chat is known.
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
      if (payload.chatId && activeChatId && payload.chatId !== activeChatId) return;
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
  if (activeChatId) ctx.sendToBackend({ type: 'get_state', chatId: activeChatId });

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
