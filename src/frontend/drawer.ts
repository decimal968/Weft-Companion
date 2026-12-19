import { CARD_THEME_PALETTES } from '../shared/constants';
import type { SpindleFrontendContext } from '../shared/spindle';
import type { ChatState, ExtensionConfig, SurpriseSource, WeftVars } from '../shared/types';
import { buildWeftStyles } from './styles';

type ViewKey = 'home' | 'cast' | 'world' | 'codex' | 'sync' | 'skip' | 'add_cast';
type SyncSubTab = 'preset' | 'director' | 'modules';

const ARC_ORDER = ['setup', 'escalation', 'complication', 'crisis', 'resolution'] as const;

const CYCLE_OPTIONS: Record<string, string[]> = {
  content_mode: ['explicit', 'fade', 'clean'],
  pace: ['slow', 'steady', 'brisk'],
  reply_length: ['brief', 'short', 'medium', 'long'],
  fall_speed: ['realistic', 'slow', 'moderate', 'fast'],
  intimacy_gate: ['earned', 'open', 'override'],
  sex_pace: ['quick', 'normal', 'linger', 'drawn'],
  backbone: ['standard', 'strong', 'unyielding'],
  dice_mode: ['off', 'choices', 'player', 'everyone'],
  bubble_style: ['off', 'card', 'rail', 'novel', 'letter'],
  language: ['english', 'hinglish', 'hindi'],
  address_culture: ['auto', 'indian', 'western'],
  anti_slop: ['off', 'standard', 'strict'],
  system_mode: ['off', 'on']
};

const FEATURE_LABELS: Record<keyof ExtensionConfig['features'], string> = {
  preTurnDirector: 'Pre-Turn Decision Director',
  dynamicModuleRouter: 'Cache-Safe Module Router',
  slowBurnGatekeeper: 'Slow-Burn & Intimacy Gate',
  surpriseRoller: 'Intimate Surprise Roller',
  diceArbiter: 'Dice on Tapped Choices (1d20)',
  postTurnStateEngine: 'Post-Turn Meter Engine',
  semanticAuditor: 'Semantic Guardrail Auditor',
  clockValidator: '24h Clock Rollover Fixer',
  xmlAutoHealer: 'XML Tag Auto-Healer',
  slopTelemetry: 'Length & Anti-Slop Linter'
};

const THRESHOLD_LABELS: Record<keyof ExtensionConfig['thresholds'], string> = {
  ooc: 'OOC Bypass',
  moduleRoute: 'Module Routing',
  intimacyGate: 'Intimacy Gate',
  diceTrigger: 'Dice Trigger',
  timerTrigger: 'World Moves Timer',
  interruptTrigger: 'NPC Interrupt',
  milestone: '3x Milestone',
  auditFlag: 'Audit Flag Floor'
};

const SVG = {
  cast: `<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>`,
  world: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  codex: `<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  sync: `<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>`
};

function esc(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSvgRing(label: string, value: number, color: string): string {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 21;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  return `
    <div class="wc-ring-box">
      <svg class="wc-ring-svg" viewBox="0 0 54 54">
        <circle cx="27" cy="27" r="${r}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="5"/>
        <circle cx="27" cy="27" r="${r}" fill="none" stroke="${color}" stroke-width="5"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
          transform="rotate(-90 27 27)"/>
        <text x="27" y="31" text-anchor="middle" fill="#ffffff" font-size="12.5" font-weight="800">${clamped}</text>
      </svg>
      <span class="wc-ring-label">${label}</span>
    </div>`;
}

export class WeftDrawerController {
  private view: ViewKey = 'home';
  private syncSubTab: SyncSubTab = 'preset';
  private codexQuery = '';
  private cyoaIncludeRoll = true;
  private statAllocDraft: Record<string, number> = {};
  private state: ChatState | null = null;
  private config: ExtensionConfig | null = null;
  private modules: Record<string, string> = {};
  private decisionsSupported = false;
  private removeStyleFn: (() => void) | null = null;
  private currentTheme = '';
  private lastRendered = '';

  constructor(
    private readonly ctx: SpindleFrontendContext,
    private readonly root: HTMLElement
  ) {
    this.root.addEventListener('click', (ev) => this.handleClick(ev));
    this.root.addEventListener('change', (ev) => this.handleChange(ev));
    this.root.addEventListener('input', (ev) => this.handleInput(ev));
    this.applyTheme('crimson');
    this.render(); // show the "Connecting…" tile immediately instead of an empty panel
  }

  private applyTheme(themeName: string): void {
    if (this.currentTheme === themeName && this.removeStyleFn) return;
    this.currentTheme = themeName;
    try {
      this.removeStyleFn?.();
    } catch {
      // ignore
    }
    const css = buildWeftStyles(themeName);
    if (typeof this.ctx.dom?.addStyle === 'function') {
      this.removeStyleFn = this.ctx.dom.addStyle(css) ?? null;
    } else {
      const styleEl = document.createElement('style');
      styleEl.setAttribute('data-weft-companion-style', '1');
      styleEl.textContent = css;
      document.head.appendChild(styleEl);
      this.removeStyleFn = () => styleEl.remove();
    }
  }

  destroy(): void {
    try {
      this.removeStyleFn?.();
    } catch {
      // ignore
    }
    this.removeStyleFn = null;
  }

  update(
    state: ChatState,
    config?: ExtensionConfig,
    decisionsSupported?: boolean,
    modules?: Record<string, string>
  ): void {
    this.state = state;
    if (config) this.config = config;
    if (modules) this.modules = modules;
    if (typeof decisionsSupported === 'boolean') this.decisionsSupported = decisionsSupported;
    this.applyTheme(state.weftVars.card_theme || 'crimson');
    this.render();
  }

  updateConfig(config: ExtensionConfig): void {
    this.config = config;
    this.render();
  }

  updateModules(modules: Record<string, string>): void {
    this.modules = modules;
    this.render();
  }

  private writeComposer(text: string, sendNow = false): void {
    const composer = this.ctx.composer;
    if (!composer || (this.ctx.host?.capabilities?.['composer-v1'] ?? 1) < 1) return;
    const st = composer.getState();
    if (!st.mounted) return;
    composer.setText(text);
    composer.focus();
    if (sendNow && typeof composer.send === 'function') {
      void composer.send().catch(() => {});
    }
  }

  private handleClick(ev: Event): void {
    const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-action]');
    if (!target || !this.state) return;
    const action = target.dataset.action;

    if (action === 'nav' && target.dataset.view) {
      this.view = target.dataset.view as ViewKey;
      this.render();
      return;
    }

    if (action === 'sync-subtab' && target.dataset.sub) {
      this.syncSubTab = target.dataset.sub as SyncSubTab;
      this.render();
      return;
    }

    if (action === 'cycle-var' && target.dataset.key) {
      const key = target.dataset.key as keyof WeftVars;
      const opts = CYCLE_OPTIONS[key];
      if (!opts) return;
      const cur = String(this.state.weftVars[key]).toLowerCase();
      const next = opts[(opts.indexOf(cur) + 1) % opts.length];
      this.ctx.sendToBackend({ type: 'set_weft_vars', chatId: this.state.chatId, vars: { [key]: next } });
      return;
    }

    if (action === 'set-var' && target.dataset.key && target.dataset.val !== undefined) {
      this.ctx.sendToBackend({
        type: 'set_weft_vars',
        chatId: this.state.chatId,
        vars: { [target.dataset.key]: target.dataset.val }
      });
      return;
    }

    if (action === 'sync-preset') {
      this.ctx.sendToBackend({ type: 'sync_preset', chatId: this.state.chatId });
      return;
    }

    if (action === 'cyoa-pick' && target.dataset.index) {
      const choice = this.state.lastChoices.find((c) => String(c.index) === target.dataset.index);
      if (!choice) return;
      const suffix = ` [roll:${this.cyoaIncludeRoll ? choice.kind : 'none'}]`;
      this.writeComposer(`${choice.text}${suffix}`, target.dataset.send === '1');
      return;
    }

    if (action === 'nudge-meter' && target.dataset.npc && target.dataset.field && target.dataset.delta) {
      this.ctx.sendToBackend({
        type: 'nudge_npc_meter',
        chatId: this.state.chatId,
        name: target.dataset.npc,
        field: target.dataset.field,
        delta: Number(target.dataset.delta)
      });
      return;
    }

    if (action === 'toggle-present' && target.dataset.npc) {
      const npc = this.state.npcs[target.dataset.npc];
      if (!npc) return;
      this.ctx.sendToBackend({
        type: 'upsert_npc',
        chatId: this.state.chatId,
        name: npc.name,
        present: !npc.present
      });
      return;
    }

    if (action === 'delete-npc' && target.dataset.npc) {
      this.ctx.sendToBackend({ type: 'delete_npc', chatId: this.state.chatId, name: target.dataset.npc });
      return;
    }

    if (action === 'add-npc') {
      const nameEl = this.root.querySelector<HTMLInputElement>('#wc-npc-name');
      const roleEl = this.root.querySelector<HTMLInputElement>('#wc-npc-role');
      const addrEl = this.root.querySelector<HTMLInputElement>('#wc-npc-address');
      const name = nameEl?.value.trim();
      if (name) {
        this.ctx.sendToBackend({
          type: 'upsert_npc',
          chatId: this.state.chatId,
          name,
          role: roleEl?.value.trim() || 'Cast',
          address: addrEl?.value.trim() || name
        });
        this.view = 'cast';
        this.render();
      }
      return;
    }

    if (action === 'insert-skip') {
      const spanEl = this.root.querySelector<HTMLInputElement>('#wc-skip-span');
      const actEl = this.root.querySelector<HTMLInputElement>('#wc-skip-activity');
      const span = (target.dataset.preset || spanEl?.value || 'Next morning').trim();
      const act = (actEl?.value || '').trim();
      this.writeComposer(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, target.dataset.send === '1');
      this.view = 'home';
      this.render();
      return;
    }

    if (action === 'add-timer') {
      const input = this.root.querySelector<HTMLInputElement>('#wc-new-timer');
      const kind = this.root.querySelector<HTMLSelectElement>('#wc-new-timer-kind')?.value || 'timer';
      const label = input?.value.trim();
      if (label) {
        this.ctx.sendToBackend({ type: 'add_timer', chatId: this.state.chatId, label, kind });
        if (input) input.value = '';
      }
      return;
    }

    if (action === 'toggle-timer' && target.dataset.id) {
      this.ctx.sendToBackend({ type: 'toggle_timer', chatId: this.state.chatId, id: target.dataset.id });
      return;
    }

    if (action === 'delete-codex' && target.dataset.collection && target.dataset.id) {
      this.ctx.sendToBackend({
        type: 'delete_codex_entry',
        chatId: this.state.chatId,
        collection: target.dataset.collection,
        id: target.dataset.id
      });
      return;
    }

    if (action === 'alloc-stat' && target.dataset.stat && target.dataset.delta) {
      const stat = target.dataset.stat;
      const delta = Number(target.dataset.delta);
      const maxPts = this.state.statusWindow?.points ?? 0;
      const spent = Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0);
      const cur = this.statAllocDraft[stat] ?? 0;
      if (delta > 0 && spent >= maxPts) return;
      if (delta < 0 && cur <= 0) return;
      this.statAllocDraft[stat] = cur + delta;
      this.render();
      return;
    }

    if (action === 'insert-allocate') {
      const entries = Object.entries(this.statAllocDraft)
        .filter(([, v]) => v > 0)
        .map(([k, v]) => `${k} +${v}`);
      if (entries.length === 0) return;
      this.writeComposer(`[Allocate: ${entries.join(', ')}]`, target.dataset.send === '1');
      this.statAllocDraft = {};
      this.render();
      return;
    }

    if (action === 'insert-fix' && target.dataset.detail) {
      this.writeComposer(`((OOC: Please revise the previous reply to fix this Weft rule slip: ${target.dataset.detail}))`);
      return;
    }

    if (action === 'dismiss-flag' && target.dataset.code) {
      this.ctx.sendToBackend({ type: 'dismiss_flag', chatId: this.state.chatId, code: target.dataset.code });
      return;
    }

    if (action === 'save-vars-default') {
      this.ctx.sendToBackend({ type: 'save_vars_as_default', chatId: this.state.chatId });
      return;
    }

    if (action === 'reset-chat-vars') {
      this.ctx.sendToBackend({ type: 'reset_chat_vars', chatId: this.state.chatId });
      return;
    }

    if (action === 'save-modules') {
      const next: Record<string, string> = { ...this.modules };
      this.root.querySelectorAll<HTMLTextAreaElement>('[data-module-key]').forEach((ta) => {
        if (ta.dataset.moduleKey) next[ta.dataset.moduleKey] = ta.value;
      });
      this.ctx.sendToBackend({ type: 'save_modules', modules: next });
    }
  }

  private handleChange(ev: Event): void {
    const el = ev.target as HTMLInputElement | HTMLSelectElement | null;
    if (!el || !this.state) return;

    if (el.id === 'wc-cyoa-roll-toggle') {
      this.cyoaIncludeRoll = (el as HTMLInputElement).checked;
      return;
    }

    if (el.dataset.weftVar) {
      const key = el.dataset.weftVar as keyof WeftVars;
      const val = el.type === 'number' || el.type === 'range' ? Number(el.value) : el.value;
      this.ctx.sendToBackend({ type: 'set_weft_vars', chatId: this.state.chatId, vars: { [key]: val } });
      return;
    }

    if (el.dataset.arcPhase) {
      this.ctx.sendToBackend({ type: 'set_arc_phase', chatId: this.state.chatId, [el.dataset.arcPhase]: el.value });
      return;
    }

    if (el.dataset.npcColor && el.dataset.npcName) {
      this.ctx.sendToBackend({
        type: 'upsert_npc',
        chatId: this.state.chatId,
        name: el.dataset.npcName,
        color: el.value
      });
      return;
    }

    if (el.dataset.featureToggle && this.config) {
      const feat = el.dataset.featureToggle as keyof ExtensionConfig['features'];
      this.ctx.sendToBackend({
        type: 'update_config',
        config: { ...this.config, features: { ...this.config.features, [feat]: (el as HTMLInputElement).checked } }
      });
      return;
    }

    if (el.dataset.surpriseSource && this.config) {
      const src = el.dataset.surpriseSource as SurpriseSource;
      this.ctx.sendToBackend({
        type: 'update_config',
        config: {
          ...this.config,
          surpriseSources: { ...this.config.surpriseSources, [src]: (el as HTMLInputElement).checked }
        }
      });
      return;
    }

    if (el.dataset.thresholdKey && this.config) {
      const key = el.dataset.thresholdKey as keyof ExtensionConfig['thresholds'];
      this.ctx.sendToBackend({
        type: 'update_config',
        config: { ...this.config, thresholds: { ...this.config.thresholds, [key]: Number(el.value) } }
      });
      return;
    }

    if (el.dataset.intimacyKey && this.config) {
      const key = el.dataset.intimacyKey as keyof ExtensionConfig['intimacyThresholds'];
      this.ctx.sendToBackend({
        type: 'update_config',
        config: {
          ...this.config,
          intimacyThresholds: { ...this.config.intimacyThresholds, [key]: Number(el.value) }
        }
      });
      return;
    }

    if ((el.id === 'wc-decision-conn' || el.id === 'wc-decision-model') && this.config) {
      this.ctx.sendToBackend({
        type: 'update_config',
        config: {
          ...this.config,
          decisionConnectionId: this.root.querySelector<HTMLInputElement>('#wc-decision-conn')?.value.trim() ?? '',
          decisionModel: this.root.querySelector<HTMLInputElement>('#wc-decision-model')?.value.trim() ?? ''
        }
      });
    }
  }

  private handleInput(ev: Event): void {
    const el = ev.target as HTMLInputElement | null;
    if (el?.id === 'wc-codex-search') {
      this.codexQuery = el.value.trim().toLowerCase();
      this.render();
    }
  }

  render(): void {
    if (!this.state) {
      this.root.innerHTML = `<div class="wc-hud"><div class="wc-viewport"><div class="wc-tile"><div class="wc-meta">Connecting to Weft Companion…</div></div></div></div>`;
      return;
    }

    const st = this.state;
    const sync = st.presetSync;

    const topBar =
      this.view === 'home'
        ? `
      <div class="wc-strip">
        <div class="wc-strip-left">
          <span class="wc-led ${this.decisionsSupported ? '' : 'amber'}"></span>
          <span>${esc(st.clock?.raw || `Turn ${st.turnCount} · Ready`)}</span>
        </div>
        <div class="wc-strip-right">
          ${
            sync?.connected
              ? `<span class="wc-chip ok">Synced</span>`
              : `<span class="wc-chip">Local</span>`
          }
          <span class="wc-chip accent">${this.decisionsSupported ? 'AI Dir' : 'Det'}</span>
        </div>
      </div>`
        : `
      <div class="wc-subhead">
        <button class="wc-back" data-action="nav" data-view="home">← HUD</button>
        <div class="wc-subtitle">${esc(this.getViewTitle())}</div>
        <span class="wc-chip">T${st.turnCount}</span>
      </div>`;

    let body = '';
    if (this.view === 'home') body = this.renderHomeHud(st);
    else if (this.view === 'cast') body = this.renderCastView(st);
    else if (this.view === 'world') body = this.renderWorldView(st);
    else if (this.view === 'codex') body = this.renderCodexView(st);
    else if (this.view === 'sync') body = this.renderSyncView(st);
    else if (this.view === 'skip') body = this.renderQuickSkipView(st);
    else if (this.view === 'add_cast') body = this.renderAddCastView();

    // State pushes re-render the whole drawer; keep what the user was doing (typing, scroll position).
    const key = `${this.view}:${this.syncSubTab}`;
    const keepScroll = key === this.lastRendered;
    const scrollTop = keepScroll ? (this.root.querySelector<HTMLElement>('.wc-viewport')?.scrollTop ?? 0) : 0;
    const form = this.captureForm();

    this.root.innerHTML = `
      <div class="wc-hud">
        ${topBar}
        <div class="wc-viewport">${body}</div>
        <div class="wc-dock">
          <button class="wc-dock-btn" data-action="nav" data-view="skip">⏩ Skip</button>
          <button class="wc-dock-btn" data-action="nav" data-view="add_cast">+ Cast</button>
          <button class="wc-dock-btn primary" data-action="sync-preset">↻ Sync</button>
        </div>
      </div>
    `;

    this.lastRendered = key;
    const vp = this.root.querySelector<HTMLElement>('.wc-viewport');
    if (vp && scrollTop) vp.scrollTop = scrollTop;
    this.restoreForm(form);
  }

  private captureForm(): { values: Map<string, string>; focus: string | null; selStart: number | null; selEnd: number | null } {
    const values = new Map<string, string>();
    let focus: string | null = null;
    let selStart: number | null = null;
    let selEnd: number | null = null;
    const rootNode = this.root.getRootNode() as Document | ShadowRoot;
    const active = rootNode.activeElement ?? document.activeElement;
    this.root
      .querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input[id], textarea[id], select[id], textarea[data-module-key]')
      .forEach((el) => {
        if (el instanceof HTMLInputElement && ['checkbox', 'radio', 'range', 'color'].includes(el.type)) return;
        const k = el.id || `module:${el.dataset.moduleKey}`;
        values.set(k, el.value);
        if (el === active) {
          focus = k;
          if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
            selStart = el.selectionStart;
            selEnd = el.selectionEnd;
          }
        }
      });
    return { values, focus, selStart, selEnd };
  }

  private restoreForm(form: { values: Map<string, string>; focus: string | null; selStart: number | null; selEnd: number | null }): void {
    const find = (k: string) =>
      k.startsWith('module:')
        ? this.root.querySelector<HTMLTextAreaElement>(`textarea[data-module-key="${CSS.escape(k.slice(7))}"]`)
        : this.root.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`#${CSS.escape(k)}`);
    for (const [k, v] of form.values) {
      const el = find(k);
      if (el && el.value !== v) el.value = v;
    }
    if (form.focus) {
      const el = find(form.focus);
      if (el) {
        el.focus();
        if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && form.selStart !== null) {
          try {
            el.setSelectionRange(form.selStart, form.selEnd ?? form.selStart);
          } catch {
            // number inputs don't support selection
          }
        }
      }
    }
  }

  private getViewTitle(): string {
    const map: Record<ViewKey, string> = {
      home: 'Weft HUD',
      cast: 'Cast & Relations',
      world: 'Clock & World',
      codex: 'Codex & Status',
      sync: 'Weft Sync & Tuning',
      skip: 'Timeskip Builder',
      add_cast: 'Add Cast Member'
    };
    return map[this.view];
  }

  private renderHomeHud(st: ChatState): string {
    const npcs = Object.values(st.npcs);
    const inScene = npcs.filter((n) => n.present);
    const leadNpc = inScene[0] ?? npcs[0] ?? null;
    const openTimers = st.timers.filter((t) => !t.resolved).length;
    const codexTotal = st.items.length + st.lore.length + st.props.length;
    const sync = st.presetSync;
    const arcIdx = Math.max(0, ARC_ORDER.indexOf(st.arc as (typeof ARC_ORDER)[number]));
    const activeFlags = (st.lastTelemetry?.auditFlags ?? []).filter((f) => !f.dismissed);

    const flagsHtml = activeFlags
      .map(
        (f) => `
      <div class="wc-alert">
        <div class="wc-row">
          <strong>${esc(f.label)}</strong>
          <div class="wc-btn-row">
            <button class="wc-btn-ghost" data-action="insert-fix" data-detail="${esc(f.detail)}">Fix</button>
            <button class="wc-mini" data-action="dismiss-flag" data-code="${esc(f.code)}">×</button>
          </div>
        </div>
        <div class="wc-meta" style="white-space:normal;">${esc(f.detail)}</div>
      </div>`
      )
      .join('');

    const leadCard = leadNpc
      ? `
      <button class="wc-tile interactive accent-frame" data-action="nav" data-view="cast">
        <div class="wc-tile-top">
          <div>
            <div class="wc-kicker">Active Lead · ${esc(leadNpc.role)}</div>
            <div class="wc-kpi" style="margin-top:2px;">${esc(leadNpc.name)} <span class="wc-meta">"${esc(leadNpc.address)}"</span></div>
          </div>
          <span class="wc-chip">${inScene.length} in scene ›</span>
        </div>
        <div class="wc-rings">
          ${renderSvgRing('Bond', leadNpc.bond, '#34d399')}
          ${renderSvgRing('Spark', leadNpc.spark, '#f472b6')}
          ${renderSvgRing('Heat', leadNpc.heat, '#fb7185')}
        </div>
      </button>`
      : `
      <button class="wc-tile interactive accent-frame" data-action="nav" data-view="add_cast">
        <div class="wc-tile-top">
          <div>
            <div class="wc-kicker">Relationship Gauges</div>
            <div class="wc-kpi" style="margin-top:2px;">Tap to Track Lead Cast</div>
          </div>
          <span class="wc-chip accent">+ Add ›</span>
        </div>
        <div class="wc-meta">Or play a turn—NPCs auto-populate from &lt;Relations&gt; &amp; &lt;World_State&gt;.</div>
      </button>`;

    const pacingCard = `
      <button class="wc-tile interactive" data-action="nav" data-view="world">
        <div class="wc-tile-top">
          <div class="wc-kicker">Story Pacing · ${esc(st.phase)}</div>
          <span class="wc-chip">${esc(st.arc)}</span>
        </div>
        <div class="wc-arc-track">
          ${ARC_ORDER.map((_, i) => `<span class="wc-arc-pip ${i < arcIdx ? 'done' : i === arcIdx ? 'now' : ''}"></span>`).join('')}
        </div>
        <div class="wc-row">
          <span class="wc-meta">${esc(st.place || 'Scene location syncing…')}</span>
          ${st.lastTelemetry ? `<span class="wc-meta">${st.lastTelemetry.words}/${st.lastTelemetry.wordCap}w · ${st.lastTelemetry.slopHits.length} slop</span>` : ''}
        </div>
      </button>`;

    const cyoaStrip =
      st.lastChoices.length > 0
        ? `
      <div class="wc-tile accent-frame">
        <div class="wc-tile-top">
          <div class="wc-kicker">CYOA Choices (${st.lastChoices.length})</div>
          <label class="wc-meta" style="display:flex;align-items:center;gap:4px;cursor:pointer;">
            <input id="wc-cyoa-roll-toggle" type="checkbox" ${this.cyoaIncludeRoll ? 'checked' : ''} /> [roll]
          </label>
        </div>
        ${st.lastChoices
          .slice(0, 4)
          .map(
            (c) => `
          <div class="wc-item-row">
            <div class="wc-row">
              <span class="wc-chip accent">${esc(c.kind)}</span>
              <div class="wc-btn-row">
                <button class="wc-btn-ghost" data-action="cyoa-pick" data-index="${c.index}" data-send="0">Edit</button>
                <button class="wc-btn-ghost" style="background:var(--wc-accent);color:#fff;border-color:transparent;" data-action="cyoa-pick" data-index="${c.index}" data-send="1">Send</button>
              </div>
            </div>
            <div style="font-size:12px;">${esc(c.text)}</div>
          </div>`
          )
          .join('')}
      </div>`
        : '';

    return `
      ${flagsHtml}
      ${leadCard}
      ${pacingCard}
      ${cyoaStrip}
      <div class="wc-bento">
        <button class="wc-tile interactive" data-action="nav" data-view="cast">
          <div class="wc-tile-top">
            <div class="wc-tile-icon">${SVG.cast}</div>
            <span class="wc-meta">›</span>
          </div>
          <div class="wc-kicker">Cast &amp; Meters</div>
          <div class="wc-kpi">${npcs.length}</div>
          <div class="wc-meta">${inScene.length} in scene · ${npcs.length - inScene.length} off</div>
        </button>

        <button class="wc-tile interactive" data-action="nav" data-view="world">
          <div class="wc-tile-top">
            <div class="wc-tile-icon">${SVG.world}</div>
            <span class="wc-meta">›</span>
          </div>
          <div class="wc-kicker">World &amp; Logs</div>
          <div class="wc-kpi">${openTimers}</div>
          <div class="wc-meta">timers · ${st.decisionLog.length} AI logs</div>
        </button>

        <button class="wc-tile interactive" data-action="nav" data-view="codex">
          <div class="wc-tile-top">
            <div class="wc-tile-icon">${SVG.codex}</div>
            <span class="wc-meta">›</span>
          </div>
          <div class="wc-kicker">Codex &amp; RPG</div>
          <div class="wc-kpi">${codexTotal}</div>
          <div class="wc-meta">${st.items.length} items · ${st.props.length} docs</div>
        </button>

        <button class="wc-tile interactive" data-action="nav" data-view="sync">
          <div class="wc-tile-top">
            <div class="wc-tile-icon">${SVG.sync}</div>
            <span class="wc-meta">›</span>
          </div>
          <div class="wc-kicker">Weft Sync</div>
          <div class="wc-kpi">${sync?.connected ? 'Linked' : 'Local'}</div>
          <div class="wc-meta">${esc(st.weftVars.pace)} · ${esc(st.weftVars.intimacy_gate)}</div>
        </button>
      </div>
    `;
  }

  private renderCastView(st: ChatState): string {
    const npcs = Object.values(st.npcs);
    const minBond = this.config?.intimacyThresholds.minBond ?? 45;
    const minSpark = this.config?.intimacyThresholds.minSpark ?? 40;

    const meter = (npcName: string, label: string, field: 'bond' | 'spark' | 'heat', value: number, tickAt?: number) => `
      <div class="wc-meter-line">
        <span>${label}</span>
        <div class="wc-bar wc-bar-${field}">
          <span class="wc-bar-fill" style="width:${value}%"></span>
          ${typeof tickAt === 'number' ? `<span class="wc-gate-tick" style="left:${tickAt}%"></span>` : ''}
        </div>
        <span>${value}</span>
        <span style="display:inline-flex;gap:3px;">
          <button class="wc-mini" data-action="nudge-meter" data-npc="${esc(npcName)}" data-field="${field}" data-delta="-5">−</button>
          <button class="wc-mini" data-action="nudge-meter" data-npc="${esc(npcName)}" data-field="${field}" data-delta="5">+</button>
        </span>
      </div>`;

    if (npcs.length === 0) {
      return `
        <div class="wc-tile">
          <div class="wc-kpi">No Cast Tracked</div>
          <div class="wc-meta" style="white-space:normal;">NPCs populate automatically from Weft's &lt;Relations&gt; and &lt;World_State&gt; tags, or add one manually.</div>
          <button class="wc-btn" data-action="nav" data-view="add_cast">+ Add Cast Member</button>
        </div>`;
    }

    return npcs
      .map(
        (n) => `
      <div class="wc-npc" style="--npc-color:${esc(n.color)};${n.present ? '' : 'opacity:0.72;'}">
        <div class="wc-row">
          <div style="display:flex;align-items:center;gap:9px;min-width:0;">
            <span class="wc-avatar" style="background:${esc(n.color)}">${esc(n.name.slice(0, 1).toUpperCase())}</span>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:13.5px;">${esc(n.name)}</div>
              <div class="wc-meta">${esc(n.role)} · "${esc(n.address)}"</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:5px;">
            <button class="wc-btn-ghost" data-action="toggle-present" data-npc="${esc(n.name)}">${n.present ? 'In Scene' : 'Off'}</button>
            <input type="color" value="${esc(n.color)}" data-npc-color="1" data-npc-name="${esc(n.name)}" style="width:24px;height:24px;border:none;background:none;cursor:pointer;" />
          </div>
        </div>
        ${meter(n.name, 'Bond', 'bond', n.bond, minBond)}
        ${meter(n.name, 'Spark', 'spark', n.spark, minSpark)}
        ${meter(n.name, 'Heat', 'heat', n.heat)}
        <div class="wc-row">
          <span class="wc-meta">Gate tick: ${minBond}B / ${minSpark}S</span>
          <button class="wc-btn-ghost wc-btn-danger" data-action="delete-npc" data-npc="${esc(n.name)}">Remove</button>
        </div>
      </div>`
      )
      .join('');
  }

  private renderAddCastView(): string {
    return `
      <div class="wc-tile accent-frame">
        <div class="wc-kicker">New / Update Character</div>
        <input id="wc-npc-name" class="wc-input" placeholder="Character Name (e.g. Aarav)" />
        <input id="wc-npc-role" class="wc-input" placeholder="Role (e.g. Rival, Childhood Friend)" />
        <input id="wc-npc-address" class="wc-input" placeholder="Exact Form of Address (e.g. yaar, didi, sir)" />
        <button class="wc-btn" data-action="add-npc">Save to Cast</button>
      </div>`;
  }

  private renderQuickSkipView(st: ChatState): string {
    return `
      <div class="wc-tile accent-frame">
        <div class="wc-kicker">Current Scene Clock</div>
        <div class="wc-kpi">${esc(st.clock?.raw || 'No clock parsed yet')}</div>
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="30 mins">+30m</button>
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="2 hours">+2h</button>
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="Next morning">Morning</button>
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="3 days">+3d</button>
        </div>
        <input id="wc-skip-span" class="wc-input" placeholder="Custom span (e.g. 4 hours, Next Friday)" />
        <input id="wc-skip-activity" class="wc-input" placeholder="Activity during skip (optional)" />
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" data-action="insert-skip" data-send="0">Insert Draft</button>
          <button class="wc-btn" data-action="insert-skip" data-send="1">Send [Skip:]</button>
        </div>
      </div>`;
  }

  private renderWorldView(st: ChatState): string {
    return `
      <div class="wc-tile accent-frame">
        <div class="wc-kicker">Arc &amp; Phase</div>
        <div class="wc-bento">
          <select class="wc-select" data-arc-phase="arc">
            ${ARC_ORDER.map((a) => `<option value="${a}" ${st.arc === a ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
          <select class="wc-select" data-arc-phase="phase">
            ${['Early Simmer', 'Building', 'Midpoint Tension', 'Climax', 'Breather'].map((p) => `<option value="${p}" ${st.phase === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="wc-tile">
        <div class="wc-kicker">Threads, Seeds &amp; Timers (${st.timers.length})</div>
        ${
          st.timers.length === 0
            ? '<div class="wc-meta">No active timers yet.</div>'
            : st.timers
                .map(
                  (t) => `
              <div class="wc-item-row">
                <div class="wc-row">
                  <span style="${t.resolved ? 'text-decoration:line-through;opacity:0.5;' : ''}"><span class="wc-chip" style="margin-right:6px;">${esc(t.kind)}</span>${esc(t.label)}</span>
                  <button class="wc-btn-ghost" data-action="toggle-timer" data-id="${esc(t.id)}">${t.resolved ? 'Reopen' : 'Done'}</button>
                </div>
              </div>`
                )
                .join('')
        }
        <div class="wc-btn-row">
          <select id="wc-new-timer-kind" class="wc-select" style="width:92px;flex-shrink:0;">
            <option value="timer">Timer</option>
            <option value="seed">Seed</option>
            <option value="thread">Thread</option>
          </select>
          <input id="wc-new-timer" class="wc-input" placeholder="Add thread or timer…" />
        </div>
        <button class="wc-btn" data-action="add-timer">Add</button>
      </div>

      <div class="wc-tile">
        <div class="wc-kicker">Live Decision Model Log (${st.decisionLog.length})</div>
        ${
          st.decisionLog.length === 0
            ? '<div class="wc-meta">Play a turn to inspect live Decision evaluations.</div>'
            : st.decisionLog
                .slice(0, 6)
                .map(
                  (e) => `
              <div class="wc-item-row">
                <div class="wc-row"><span class="wc-chip accent">${e.phase} · T${e.turn}</span><span class="wc-meta">${esc(e.model || 'default')}</span></div>
                <div style="font-size:12px;">${esc(e.summary)}</div>
                ${e.injectedModules?.length ? `<div class="wc-meta">Modules: ${esc(e.injectedModules.join(', '))}</div>` : ''}
                ${e.diceRoll ? `<div class="wc-meta">Dice: ${esc(e.diceRoll)}</div>` : ''}
                ${e.meterDeltas ? `<div class="wc-meta">Δ B${e.meterDeltas.bond >= 0 ? '+' : ''}${e.meterDeltas.bond} · S${e.meterDeltas.spark >= 0 ? '+' : ''}${e.meterDeltas.spark} · H${e.meterDeltas.heat >= 0 ? '+' : ''}${e.meterDeltas.heat}</div>` : ''}
              </div>`
                )
                .join('')
        }
      </div>`;
  }

  private renderCodexView(st: ChatState): string {
    const q = this.codexQuery;
    const items = st.items.filter((i) => !q || i.text.toLowerCase().includes(q));
    const lore = st.lore.filter((l) => !q || l.term.toLowerCase().includes(q) || l.definition.toLowerCase().includes(q));
    const props = st.props.filter((p) => !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
    const sw = st.statusWindow;

    const statusHtml = sw
      ? `
      <div class="wc-tile accent-frame">
        <div class="wc-row"><div class="wc-kicker">RPG Status Window</div>${sw.points > 0 ? `<span class="wc-chip accent">${Math.max(0, sw.points - Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0))} pts</span>` : ''}</div>
        <div class="wc-bento">
          ${Object.entries(sw.stats)
            .map(([k, v]) => {
              const add = this.statAllocDraft[k] ?? 0;
              return `<div class="wc-item-row"><div class="wc-row"><strong>${esc(k)} ${v}${add ? `+${add}` : ''}</strong>${sw.points > 0 ? `<span style="display:inline-flex;gap:3px;"><button class="wc-mini" data-action="alloc-stat" data-stat="${esc(k)}" data-delta="-1">−</button><button class="wc-mini" data-action="alloc-stat" data-stat="${esc(k)}" data-delta="1">+</button></span>` : ''}</div></div>`;
            })
            .join('')}
        </div>
        ${Object.values(this.statAllocDraft).some((x) => x > 0) ? `<button class="wc-btn" data-action="insert-allocate" data-send="1">Send [Allocate]</button>` : ''}
      </div>`
      : '';

    return `
      <input id="wc-codex-search" class="wc-input" value="${esc(this.codexQuery)}" placeholder="Search items, clues, lore, documents…" />
      ${statusHtml}
      <div class="wc-tile">
        <div class="wc-kicker">Items &amp; Clues (${items.length})</div>
        ${items.length === 0 ? '<div class="wc-meta">Captured from &lt;item&gt; tags.</div>' : items.map((i) => `<div class="wc-item-row"><div class="wc-row"><span><span class="wc-chip accent" style="margin-right:6px;">${esc(i.kind)}</span>${esc(i.text)}</span><button class="wc-mini" data-action="delete-codex" data-collection="items" data-id="${esc(i.id)}">×</button></div></div>`).join('')}
      </div>
      <div class="wc-tile">
        <div class="wc-kicker">Lore Glossary (${lore.length})</div>
        ${lore.length === 0 ? '<div class="wc-meta">Captured from &lt;lore&gt; tags.</div>' : lore.map((l) => `<div class="wc-item-row"><div class="wc-row"><strong>${esc(l.term)}</strong><button class="wc-mini" data-action="delete-codex" data-collection="lore" data-id="${esc(l.term)}">×</button></div><div class="wc-meta" style="white-space:normal;">${esc(l.definition)}</div></div>`).join('')}
      </div>
      <div class="wc-tile">
        <div class="wc-kicker">Archived Documents (${props.length})</div>
        ${props.length === 0 ? '<div class="wc-meta">Captured from [DOCUMENT] / [LETTER] blocks.</div>' : props.map((p) => `<div class="wc-item-row"><div class="wc-row"><strong><span class="wc-chip" style="margin-right:6px;">${esc(p.tag)}</span>${esc(p.title)}</strong><button class="wc-mini" data-action="delete-codex" data-collection="props" data-id="${esc(p.id)}">×</button></div><pre class="wc-pre">${esc(p.content)}</pre></div>`).join('')}
      </div>`;
  }

  private renderCycleTile(label: string, key: keyof WeftVars, current: string): string {
    const opts = CYCLE_OPTIONS[key] ?? [];
    const idx = Math.max(0, opts.indexOf(String(current).toLowerCase()));
    return `
      <button class="wc-cycle-tile" data-action="cycle-var" data-key="${key}">
        <span class="wc-kicker">${label}</span>
        <span class="wc-cycle-val">
          <span>${esc(String(current))}</span>
          <span class="wc-cycle-dots">${opts.map((_, i) => `<span class="wc-cycle-dot ${i === idx ? 'on' : ''}"></span>`).join('')}</span>
        </span>
      </button>`;
  }

  private renderSyncView(st: ChatState): string {
    const v = st.weftVars;
    const sync = st.presetSync;
    const notes = sync?.notes ?? [];
    const canReset = Boolean(this.config?.defaultsSaved);

    const subBar = `
      <div class="wc-subtabs">
        <button class="wc-subtab ${this.syncSubTab === 'preset' ? 'active' : ''}" data-action="sync-subtab" data-sub="preset">Preset</button>
        <button class="wc-subtab ${this.syncSubTab === 'director' ? 'active' : ''}" data-action="sync-subtab" data-sub="director">Director</button>
        <button class="wc-subtab ${this.syncSubTab === 'modules' ? 'active' : ''}" data-action="sync-subtab" data-sub="modules">Modules</button>
      </div>`;

    if (this.syncSubTab === 'preset') {
      return `
        ${subBar}
        <div class="wc-tile accent-frame">
          <div class="wc-row">
            <div>
              <div class="wc-kicker">Two-Way Preset Sync</div>
              <div style="font-weight:700;margin-top:2px;">${esc(sync?.presetName || 'No active preset')}</div>
            </div>
            <button class="wc-btn-ghost" data-action="sync-preset">↻</button>
          </div>
          ${
            sync?.connected && !sync.isWeftPreset
              ? `<div class="wc-warn-box"><div class="wc-meta" style="white-space:normal;">This preset doesn't look like Weft, so tiles are read-only here (nothing is written to it).</div></div>`
              : ''
          }
          ${notes.map((n) => `<div class="wc-meta" style="white-space:normal;">• ${esc(n)}</div>`).join('')}
        </div>

        <div class="wc-tile">
          <div class="wc-row"><span class="wc-kicker">Card Theme</span><span class="wc-meta" style="text-transform:capitalize;">${esc(v.card_theme)}</span></div>
          <div class="wc-swatches">
            ${Object.entries(CARD_THEME_PALETTES)
              .map(([name, pal]) => `<button class="wc-swatch ${v.card_theme === name ? 'active' : ''}" style="background:${pal.accent};" title="${name}" data-action="set-var" data-key="card_theme" data-val="${name}"></button>`)
              .join('')}
          </div>
        </div>

        <div class="wc-kicker" style="padding:0 2px;">Tap Any Tile to Cycle (Syncs Directly to Preset)</div>
        <div class="wc-set-grid">
          ${this.renderCycleTile('Pace', 'pace', v.pace)}
          ${this.renderCycleTile('Length', 'reply_length', v.reply_length)}
          ${this.renderCycleTile('Fall Speed', 'fall_speed', v.fall_speed)}
          ${this.renderCycleTile('Intimacy Gate', 'intimacy_gate', v.intimacy_gate)}
          ${this.renderCycleTile('Sex Pace', 'sex_pace', v.sex_pace)}
          ${this.renderCycleTile('Content', 'content_mode', v.content_mode)}
          ${this.renderCycleTile('Backbone', 'backbone', v.backbone)}
          ${this.renderCycleTile('Dice Mode', 'dice_mode', v.dice_mode)}
          ${this.renderCycleTile('Bubble', 'bubble_style', v.bubble_style)}
          ${this.renderCycleTile('Language', 'language', v.language)}
          ${this.renderCycleTile('Address', 'address_culture', v.address_culture)}
          ${this.renderCycleTile('Anti-Slop', 'anti_slop', v.anti_slop)}
        </div>
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" style="flex:1;" data-action="save-vars-default">Save Default</button>
          <button class="wc-btn-ghost" style="flex:1;${canReset ? '' : 'opacity:0.45;'}" data-action="reset-chat-vars" title="${canReset ? 'Restore your saved defaults' : 'Press Save Default first'}">Reset</button>
        </div>`;
    }

    if (this.syncSubTab === 'director' && this.config) {
      return `
        ${subBar}
        <div class="wc-tile">
          <div class="wc-kicker">Decision Model Connection</div>
          <div class="wc-bento">
            <input id="wc-decision-conn" class="wc-input" value="${esc(this.config.decisionConnectionId)}" placeholder="Connection ID (default)" />
            <input id="wc-decision-model" class="wc-input" value="${esc(this.config.decisionModel)}" placeholder="Model override" />
          </div>
          <div class="wc-bento">
            <div><div class="wc-kicker">Min Bond</div><input class="wc-input" type="number" min="0" max="100" value="${this.config.intimacyThresholds.minBond}" data-intimacy-key="minBond" /></div>
            <div><div class="wc-kicker">Min Spark</div><input class="wc-input" type="number" min="0" max="100" value="${this.config.intimacyThresholds.minSpark}" data-intimacy-key="minSpark" /></div>
          </div>
        </div>
        <div class="wc-tile">
          <div class="wc-kicker">Active Modules</div>
          ${(Object.keys(this.config.features) as Array<keyof ExtensionConfig['features']>)
            .map((k) => `<label class="wc-toggle"><span>${esc(FEATURE_LABELS[k] ?? k)}</span><input class="wc-switch" type="checkbox" data-feature-toggle="${esc(k)}" ${this.config!.features[k] ? 'checked' : ''} /></label>`)
            .join('')}
        </div>
        <div class="wc-tile">
          <div class="wc-kicker">Confidence Floors</div>
          ${(Object.keys(this.config.thresholds) as Array<keyof ExtensionConfig['thresholds']>)
            .map((k) => `<div style="margin-top:4px;"><div class="wc-row"><span class="wc-meta">${esc(THRESHOLD_LABELS[k] ?? k)}</span><span class="wc-meta">${Math.round(this.config!.thresholds[k] * 100)}%</span></div><input class="wc-range" type="range" min="0.4" max="0.95" step="0.05" value="${this.config!.thresholds[k]}" data-threshold-key="${esc(k)}" /></div>`)
            .join('')}
        </div>
        <div class="wc-tile">
          <div class="wc-kicker">Surprise Sources (${Math.round((v.surprise_chance ?? 0.35) * 100)}%)</div>
          <input class="wc-range" type="range" min="0" max="1" step="0.05" value="${v.surprise_chance ?? 0.35}" data-weft-var="surprise_chance" />
          ${(Object.keys(this.config.surpriseSources) as SurpriseSource[])
            .map((k) => `<label class="wc-toggle"><span style="text-transform:capitalize;">${esc(k)}</span><input class="wc-switch" type="checkbox" data-surprise-source="${esc(k)}" ${this.config!.surpriseSources[k] ? 'checked' : ''} /></label>`)
            .join('')}
        </div>`;
    }

    return `
      ${subBar}
      <div class="wc-tile">
        <div class="wc-kicker">On-Demand Modules (modules.json)</div>
        ${Object.entries(this.modules)
          .map(([k, val]) => `<div><div class="wc-kicker" style="margin-bottom:4px;">${esc(k)}</div><textarea class="wc-textarea" data-module-key="${esc(k)}">${esc(val)}</textarea></div>`)
          .join('')}
        <button class="wc-btn" data-action="save-modules">Save Dynamic Modules</button>
      </div>`;
  }
}
