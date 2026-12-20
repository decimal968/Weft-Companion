import type { SpindleFrontendContext } from './shared/spindle';
import { WeftDrawerApp } from './frontend/drawer';
import { registerWeftPresetEditorTab } from './frontend/presetEditorTab';
import { openWeftQuickActionsModal } from './frontend/quickActionsModal';

export default function activateFrontend(ctx: SpindleFrontendContext) {
  const tabHandle = ctx.ui.registerDrawerTab({
    id: 'weft_companion_drawer',
    title: 'Weft Companion',
    shortName: 'Weft',
    icon: 'book-open',
  });

  const drawer = new WeftDrawerApp(ctx, tabHandle);

  const inputAction = ctx.ui.registerInputBarAction?.({
    id: 'weft_quick_actions',
    label: 'Weft Quick Actions',
    icon: 'sparkles',
    onClick: () => openWeftQuickActionsModal(ctx),
  });

  const destroyPresetTab = registerWeftPresetEditorTab(ctx);

  return {
    destroy() {
      drawer.destroy();
      inputAction?.destroy();
      destroyPresetTab?.();
    },
  };
}
