import type { SpindleFrontendContext } from './shared/spindle';
import { WeftDrawerController } from './frontend/drawer';

let cleanupFns: Array<() => void> = [];

export function setup(ctx: SpindleFrontendContext): () => void {
  ctx.deferReady?.();
  cleanupFns = [];

  let activeChatId = ctx.composer?.getState?.().chatId ?? 'default';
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
      controller?.update(payload.state, payload.config, Boolean(payload.decisionsSupported), payload.modules);
    } else if (payload.type === 'state_updated' && payload.state) {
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
  ctx.sendToBackend({ type: 'get_state', chatId: activeChatId });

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
