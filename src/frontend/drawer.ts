import {
  DEFAULT_CONFIG,
  DEFAULT_MODULES,
  RPC_EVENTS,
  RPC_METHODS,
  WEFT_THEME_ACCENTS,
  createEmptyChatState,
} from '../shared/constants';
import type { DrawerTabHandle, SpindleFrontendContext } from '../shared/spindle';
import type {
  ChatState,
  DynamicModule,
  PresetBridgeSnapshot,
  WeftConfig,
} from '../shared/types';
import { MountManager, el } from './mountManager';
import { injectWeftStyles } from './styles';
import { renderCastView } from './views/castView';
import { renderCodexView, type CodexSubTab } from './views/codexView';
import { renderHomeView } from './views/homeView';
import { renderMoreView } from './views/moreView';
import { renderWorldView } from './views/worldView';

type MainTab = 'home' | 'cast' | 'world' | 'codex' | 'more';

export class WeftDrawerApp {
  private readonly ctx: SpindleFrontendContext;
  private readonly tabHandle: DrawerTabHandle;
  private readonly moreMounts = new MountManager();
  private readonly unsubs: Array<() => void> = [];

  private activeTab: MainTab = 'home';
  private activeCodexSubTab: CodexSubTab = 'lore';
  private castSearch = '';
  private codexSearch = '';
  private state: ChatState = createEmptyChatState('default_chat');
  private config: WeftConfig = structuredClone(DEFAULT_CONFIG);
  private modules: DynamicModule[] = structuredClone(DEFAULT_MODULES);
  private presetSnapshot: PresetBridgeSnapshot | null = null;

  private shell!: HTMLElement;
  private headerSub!: HTMLElement;
  private panels!: Record<MainTab, HTMLElement>;
  private navButtons!: Record<MainTab, HTMLButtonElement>;

  constructor(ctx: SpindleFrontendContext, tabHandle: DrawerTabHandle) {
    this.ctx = ctx;
    this.tabHandle = tabHandle;
    injectWeftStyles();
    this.buildPersistentShell();
    this.bindSubscriptions();
    void this.refreshAll();
  }

  private buildPersistentShell(): void {
    const root = this.tabHandle.root;
    root.replaceChildren();

    this.shell = el('div', 'weft-v4-shell');

    const header = el('div', 'weft-v4-header');
    const titleWrap = el('div', 'weft-v4-title-wrap');
    const title = el('div', 'weft-v4-title');
    title.append(el('span', 'weft-v4-dot'), el('span', '', 'Weft Companion'));
    this.headerSub = el('div', 'weft-v4-sub', 'Crimson Journal · v4.0.0');
    titleWrap.append(title, this.headerSub);

    const refreshBtn = el('button', 'weft-v4-btn weft-v4-btn-sm', 'Sync');
    refreshBtn.onclick = () => void this.refreshAll();
    header.append(titleWrap, refreshBtn);

    const body = el('div', 'weft-v4-body');
    this.panels = {
      home: el('div', 'weft-v4-panel is-active'),
      cast: el('div', 'weft-v4-panel'),
      world: el('div', 'weft-v4-panel'),
      codex: el('div', 'weft-v4-panel'),
      more: el('div', 'weft-v4-panel'),
    };
    body.append(
      this.panels.home,
      this.panels.cast,
      this.panels.world,
      this.panels.codex,
      this.panels.more,
    );

    const nav = el('nav', 'weft-v4-nav');
    const tabs: Array<{ id: MainTab; label: string }> = [
      { id: 'home', label: 'Home' },
      { id: 'cast', label: 'Cast' },
      { id: 'world', label: 'World' },
      { id: 'codex', label: 'Codex' },
      { id: 'more', label: 'More' },
    ];
    this.navButtons = {} as Record<MainTab, HTMLButtonElement>;
    for (const t of tabs) {
      const btn = el(
        'button',
        `weft-v4-nav-btn${t.id === this.activeTab ? ' is-active' : ''}`,
        t.label,
      );
      btn.onclick = () => this.switchTab(t.id);
      this.navButtons[t.id] = btn;
      nav.append(btn);
    }

    this.shell.append(header, body, nav);
    root.append(this.shell);
  }

  private bindSubscriptions(): void {
    const onState = this.ctx.rpc.on?.(RPC_EVENTS.STATE_UPDATED, (next: ChatState) => {
      if (!next) return;
      this.state = next;
      this.applyTheme();
      this.renderActivePanel();
    });
    if (onState) this.unsubs.push(onState);

    const onConfig = this.ctx.rpc.on?.(RPC_EVENTS.CONFIG_UPDATED, (next: WeftConfig) => {
      if (!next) return;
      this.config = next;
      this.applyTheme();
      this.renderActivePanel();
    });
    if (onConfig) this.unsubs.push(onConfig);

    const onPreset = this.ctx.rpc.on?.(RPC_EVENTS.PRESET_UPDATED, () => {
      void this.refreshPresetSnapshot();
    });
    if (onPreset) this.unsubs.push(onPreset);

    this.unsubs.push(
      this.tabHandle.onActivate(() => {
        void this.refreshAll();
      }),
    );
  }

  private switchTab(tab: MainTab): void {
    if (this.activeTab === tab) return;
    if (this.activeTab === 'more') {
      this.moreMounts.destroyAll();
    }
    this.activeTab = tab;
    for (const key of Object.keys(this.panels) as MainTab[]) {
      this.panels[key].classList.toggle('is-active', key === tab);
      this.navButtons[key].classList.toggle('is-active', key === tab);
    }
    this.renderActivePanel();
  }

  private applyTheme(): void {
    const themeKey = this.state.scene.theme || this.config.ui.theme || 'crimson';
    const palette = WEFT_THEME_ACCENTS[themeKey] ?? WEFT_THEME_ACCENTS.crimson;
    this.shell.style.setProperty('--wf-accent', palette.accent);
    this.shell.style.setProperty('--wf-accent-soft', palette.soft);

    const loc = this.state.scene.location || 'Ready';
    const clk = this.state.scene.clock.time24 ? ` · ${this.state.scene.clock.time24}` : '';
    this.headerSub.textContent = `${loc}${clk}`;

    const activeTimers = this.state.world.timers.filter((t) => !t.expired && t.remaining > 0).length;
    this.tabHandle.setBadge(activeTimers > 0 ? activeTimers : null);
  }

  async refreshAll(): Promise<void> {
    try {
      const [state, config, modules] = await Promise.all([
        this.ctx.rpc.call<ChatState>(RPC_METHODS.GET_STATE),
        this.ctx.rpc.call<WeftConfig>(RPC_METHODS.GET_CONFIG),
        this.ctx.rpc.call<DynamicModule[]>(RPC_METHODS.GET_MODULES),
      ]);
      if (state) this.state = state;
      if (config) this.config = config;
      if (modules) this.modules = modules;
      await this.refreshPresetSnapshot();
      this.applyTheme();
      this.renderActivePanel();
    } catch {
      // keep existing UI state on transient RPC error
    }
  }

  private async refreshPresetSnapshot(): Promise<void> {
    try {
      this.presetSnapshot = await this.ctx.rpc.call<PresetBridgeSnapshot>(
        RPC_METHODS.GET_PRESET_SNAPSHOT,
      );
      if (this.activeTab === 'more') {
        this.renderActivePanel();
      }
    } catch {
      // ignore if presets permission is not granted
    }
  }

  private renderActivePanel(): void {
    if (this.activeTab === 'home') {
      renderHomeView(this.panels.home, this.state, this.ctx, {
        onQuickRoll: async (kind) => {
          const roll = await this.ctx.rpc.call(RPC_METHODS.QUEUE_ROLL, { kind });
          this.ctx.ui.toast?.(`Rolled ${roll?.raw ?? kind}`, 'info');
          await this.refreshAll();
        },
        onQuickTimeskip: async (duration) => {
          await this.ctx.rpc.call(RPC_METHODS.QUEUE_TIMESKIP, { duration });
          this.ctx.composer?.insertText?.(`[Skip: ${duration}] `, { at: 'start' });
          this.ctx.ui.toast?.(`Queued timeskip: ${duration}`, 'info');
          await this.refreshAll();
        },
        onClearPending: async () => {
          await this.ctx.rpc.call(RPC_METHODS.CLEAR_PENDING);
          await this.refreshAll();
        },
      });
    } else if (this.activeTab === 'cast') {
      renderCastView(this.panels.cast, this.state, this.config, this.castSearch, (q) => {
        this.castSearch = q;
        this.renderActivePanel();
      });
    } else if (this.activeTab === 'world') {
      renderWorldView(this.panels.world, this.state);
    } else if (this.activeTab === 'codex') {
      renderCodexView(
        this.panels.codex,
        this.state,
        this.ctx,
        this.activeCodexSubTab,
        this.codexSearch,
        (sub) => {
          this.activeCodexSubTab = sub;
          this.codexSearch = '';
          this.renderActivePanel();
        },
        (q) => {
          this.codexSearch = q;
          this.renderActivePanel();
        },
      );
    } else if (this.activeTab === 'more') {
      void renderMoreView(
        this.panels.more,
        this.moreMounts,
        this.state,
        this.config,
        this.modules,
        this.presetSnapshot,
        this.ctx,
        {
          onSaveConfig: async (patch) => {
            this.config = await this.ctx.rpc.call<WeftConfig>(RPC_METHODS.SAVE_CONFIG, patch);
            this.applyTheme();
            this.renderActivePanel();
          },
          onSaveModules: async (mods) => {
            this.modules = await this.ctx.rpc.call<DynamicModule[]>(RPC_METHODS.SAVE_MODULES, mods);
            this.renderActivePanel();
          },
          onRebuildChat: async () => {
            this.state = await this.ctx.rpc.call<ChatState>(RPC_METHODS.REBUILD_CHAT);
            this.applyTheme();
            this.renderActivePanel();
          },
          onUpdatePresetVar: async (presetId, blockId, varName, value) => {
            const res = await this.ctx.rpc.call(RPC_METHODS.SET_PRESET_VARIABLE, {
              presetId,
              blockId,
              varName,
              value,
            });
            if (res?.ok) {
              this.ctx.ui.toast?.(`Synced ${varName}`, 'success');
              await this.refreshPresetSnapshot();
            } else {
              this.ctx.ui.toast?.(res?.error || 'Preset sync failed', 'error');
            }
          },
        },
      );
    }
  }

  destroy(): void {
    this.moreMounts.destroyAll();
    for (const u of this.unsubs) {
      try {
        u();
      } catch {
        // ignore
      }
    }
    this.tabHandle.destroy();
  }
}
