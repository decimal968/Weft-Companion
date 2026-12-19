import { CARD_THEME_PALETTES, DICE_DC } from '../shared/constants';
import type { SpindleFrontendContext } from '../shared/spindle';
import type { ChatState, ExtensionConfig, SurpriseSource, WeftVars } from '../shared/types';
import { buildWeftStyles } from './styles';

type TabKey = 'cast' | 'threads' | 'codex' | 'deck';

const FEATURE_LABELS: Record<keyof ExtensionConfig['features'], string> = {
  preTurnDirector: 'Pre-Turn Decision Director',
  dynamicModuleRouter: 'Cache-Safe Module Router',
  slowBurnGatekeeper: 'Slow-Burn & Intimacy Gate',
  surpriseRoller: 'Intimate Surprise Roller',
  diceArbiter: 'Smart 1d20 Dice Arbiter',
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

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class WeftDrawerController {
  private activeTab: TabKey = 'cast';
  private codexQuery = '';
  private cyoaIncludeRoll = true;
  private statAllocDraft: Record<string, number> = {};
  private state: ChatState | null = null;
  private config: ExtensionConfig | null = null;
  private modules: Record<string, string> = {};
  private decisionsSupported = false;
  private removeStyleFn: (() => void) | null = null;
  private currentTheme = '';

  constructor(
    private readonly ctx: SpindleFrontendContext,
    private readonly root: HTMLElement
  ) {
    this.root.addEventListener('click', (ev) => this.handleClick(ev));
    this.root.addEventListener('change', (ev) => this.handleChange(ev));
    this.root.addEventListener('input', (ev) => this.handleInput(ev));
    this.applyTheme('crimson');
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

    if (action === 'tab' && target.dataset.tab) {
      this.activeTab = target.dataset.tab as TabKey;
      this.render();
      return;
    }

    if (action === 'cyoa-pick' && target.dataset.index) {
      const choice = this.state.lastChoices.find((c) => String(c.index) === target.dataset.index);
      if (!choice) return;
      const suffix = this.cyoaIncludeRoll ? ` [roll:${choice.kind}]` : '';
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
        if (nameEl) nameEl.value = '';
        if (roleEl) roleEl.value = '';
        if (addrEl) addrEl.value = '';
      }
      return;
    }

    if (action === 'insert-skip') {
      const spanEl = this.root.querySelector<HTMLInputElement>('#wc-skip-span');
      const actEl = this.root.querySelector<HTMLInputElement>('#wc-skip-activity');
      const span = (target.dataset.preset || spanEl?.value || 'Next morning').trim();
      const act = (actEl?.value || '').trim();
      this.writeComposer(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, target.dataset.send === '1');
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
      let val: string | number = el.value;
      if (el.type === 'number' || el.type === 'range') val = Number(el.value);
      this.ctx.sendToBackend({
        type: 'set_weft_vars',
        chatId: this.state.chatId,
        vars: { [key]: val }
      });
      return;
    }

    if (el.dataset.arcPhase) {
      this.ctx.sendToBackend({
        type: 'set_arc_phase',
        chatId: this.state.chatId,
        [el.dataset.arcPhase]: el.value
      });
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
      const next: ExtensionConfig = {
        ...this.config,
        features: { ...this.config.features, [feat]: (el as HTMLInputElement).checked }
      };
      this.ctx.sendToBackend({ type: 'update_config', config: next });
      return;
    }

    if (el.dataset.surpriseSource && this.config) {
      const src = el.dataset.surpriseSource as SurpriseSource;
      const next: ExtensionConfig = {
        ...this.config,
        surpriseSources: { ...this.config.surpriseSources, [src]: (el as HTMLInputElement).checked }
      };
      this.ctx.sendToBackend({ type: 'update_config', config: next });
      return;
    }

    if (el.dataset.thresholdKey && this.config) {
      const key = el.dataset.thresholdKey as keyof ExtensionConfig['thresholds'];
      const next: ExtensionConfig = {
        ...this.config,
        thresholds: { ...this.config.thresholds, [key]: Number(el.value) }
      };
      this.ctx.sendToBackend({ type: 'update_config', config: next });
      return;
    }

    if (el.dataset.intimacyKey && this.config) {
      const key = el.dataset.intimacyKey as keyof ExtensionConfig['intimacyThresholds'];
      const next: ExtensionConfig = {
        ...this.config,
        intimacyThresholds: { ...this.config.intimacyThresholds, [key]: Number(el.value) }
      };
      this.ctx.sendToBackend({ type: 'update_config', config: next });
      return;
    }

    if ((el.id === 'wc-decision-conn' || el.id === 'wc-decision-model') && this.config) {
      const next: ExtensionConfig = {
        ...this.config,
        decisionConnectionId: this.root.querySelector<HTMLInputElement>('#wc-decision-conn')?.value.trim() ?? '',
        decisionModel: this.root.querySelector<HTMLInputElement>('#wc-decision-model')?.value.trim() ?? ''
      };
      this.ctx.sendToBackend({ type: 'update_config', config: next });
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
      this.root.innerHTML = `<div class="wc-root"><div class="wc-body"><div class="wc-empty">Loading Weft Companion…</div></div></div>`;
      return;
    }

    const st = this.state;
    const statusLabel = this.decisionsSupported ? 'Decisions Ready' : 'Deterministic';

    this.root.innerHTML = `
      <div class="wc-root">
        <div class="wc-topbar">
          <div class="wc-status-group">
            <span class="wc-pill">
              <span class="wc-dot ${this.decisionsSupported ? '' : 'warn'}"></span>
              ${esc(statusLabel)}
            </span>
            <span class="wc-pill wc-pill-neutral">${esc(st.arc)} · ${esc(st.phase)}</span>
          </div>
          <span class="wc-muted">Turn ${st.turnCount}</span>
        </div>
        <div class="wc-tabs-wrap">
          <div class="wc-tabs">
            <button class="wc-tab ${this.activeTab === 'cast' ? 'active' : ''}" data-action="tab" data-tab="cast">Cast</button>
            <button class="wc-tab ${this.activeTab === 'threads' ? 'active' : ''}" data-action="tab" data-tab="threads">Threads</button>
            <button class="wc-tab ${this.activeTab === 'codex' ? 'active' : ''}" data-action="tab" data-tab="codex">Codex</button>
            <button class="wc-tab ${this.activeTab === 'deck' ? 'active' : ''}" data-action="tab" data-tab="deck">Control</button>
          </div>
        </div>
        <div class="wc-body">
          ${this.renderTelemetryStrip()}
          ${this.activeTab === 'cast' ? this.renderCast(st) : ''}
          ${this.activeTab === 'threads' ? this.renderThreads(st) : ''}
          ${this.activeTab === 'codex' ? this.renderCodex(st) : ''}
          ${this.activeTab === 'deck' ? this.renderDeck(st) : ''}
        </div>
      </div>
    `;
  }

  private renderTelemetryStrip(): string {
    const t = this.state?.lastTelemetry;
    if (!t) return '';
    const activeFlags = t.auditFlags.filter((f) => !f.dismissed);
    const flagsHtml = activeFlags
      .map(
        (f) => `
      <div class="wc-flag">
        <div class="wc-row">
          <strong>${esc(f.label)}</strong>
          <div class="wc-btn-row">
            <button class="wc-btn-ghost" data-action="insert-fix" data-detail="${esc(f.detail)}">Fix OOC</button>
            <button class="wc-btn-ghost" data-action="dismiss-flag" data-code="${esc(f.code)}">×</button>
          </div>
        </div>
        <div class="wc-muted">${esc(f.detail)} (${Math.round(f.confidence * 100)}%)</div>
      </div>`
      )
      .join('');

    return `
      <div class="wc-card wc-card-accent">
        <div class="wc-row">
          <span class="wc-muted">Last Turn · <strong>${t.words}</strong>/${t.wordCap}w · <strong>${t.paragraphs}</strong>/${t.paragraphCap}p</span>
          <span class="wc-pill wc-pill-neutral">Slop: ${t.slopHits.length}</span>
        </div>
        ${flagsHtml}
      </div>
    `;
  }

  private renderCyoaCard(st: ChatState): string {
    if (!st.lastChoices || st.lastChoices.length === 0) return '';
    const rows = st.lastChoices
      .map(
        (c) => `
      <div class="wc-list-item">
        <div class="wc-row">
          <span class="wc-pill">${esc(c.kind)} (${c.modifier >= 0 ? '+' : ''}${c.modifier} vs DC ${DICE_DC})</span>
          <span class="wc-muted">${'🔥'.repeat(c.heat)}</span>
        </div>
        <div>${esc(c.text)}</div>
        ${c.stakes ? `<div class="wc-muted">Stakes: ${esc(c.stakes)}</div>` : ''}
        ${c.requirement ? `<div class="wc-muted">Req: ${esc(c.requirement)}</div>` : ''}
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" data-action="cyoa-pick" data-index="${c.index}" data-send="0">Edit in Composer</button>
          <button class="wc-btn" data-action="cyoa-pick" data-index="${c.index}" data-send="1">Send</button>
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="wc-card wc-card-accent">
        <div class="wc-row">
          <div class="wc-section-title">CYOA Choices (${st.lastChoices.length})</div>
          <label class="wc-muted" style="display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input id="wc-cyoa-roll-toggle" type="checkbox" ${this.cyoaIncludeRoll ? 'checked' : ''} /> [roll]
          </label>
        </div>
        ${rows}
      </div>
    `;
  }

  private renderCast(st: ChatState): string {
    const npcs = Object.values(st.npcs);
    const meterRow = (npcName: string, label: string, field: 'bond' | 'spark' | 'heat', value: number) => `
      <div class="wc-bar-wrap">
        <span>${label}</span>
        <div class="wc-bar wc-bar-${field}"><span style="width:${value}%"></span></div>
        <span>${value}</span>
        <span style="display:inline-flex;gap:3px;">
          <button class="wc-mini-btn" data-action="nudge-meter" data-npc="${esc(npcName)}" data-field="${field}" data-delta="-5">−</button>
          <button class="wc-mini-btn" data-action="nudge-meter" data-npc="${esc(npcName)}" data-field="${field}" data-delta="5">+</button>
        </span>
      </div>
    `;

    const cards =
      npcs.length === 0
        ? `<div class="wc-empty">No cast tracked yet.<br/>NPCs populate automatically from &lt;Relations&gt; or &lt;World_State&gt;, or add one below.</div>`
        : npcs
            .map(
              (n) => `
          <div class="wc-card ${n.present ? 'wc-card-accent' : ''}" style="${n.present ? '' : 'opacity:0.72;'}">
            <div class="wc-row">
              <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                <span class="wc-avatar" style="background:${esc(n.color)}">${esc(n.name.slice(0, 1).toUpperCase())}</span>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:13.5px;">${esc(n.name)}</div>
                  <div class="wc-muted">${esc(n.role)} · Address: <strong>${esc(n.address)}</strong></div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:5px;">
                <button class="wc-btn-ghost" data-action="toggle-present" data-npc="${esc(n.name)}">${n.present ? 'In Scene' : 'Offscreen'}</button>
                <input class="wc-color-input" type="color" value="${esc(n.color)}" data-npc-color="1" data-npc-name="${esc(n.name)}" title="Lock dialogue color" />
              </div>
            </div>
            ${n.mood || n.want ? `<div class="wc-muted">${esc([n.mood ? `Mood: ${n.mood}` : '', n.want ? `Want: ${n.want}` : ''].filter(Boolean).join(' · '))}</div>` : ''}
            ${meterRow(n.name, 'Bond', 'bond', n.bond)}
            ${meterRow(n.name, 'Spark', 'spark', n.spark)}
            ${meterRow(n.name, 'Heat', 'heat', n.heat)}
            <div class="wc-row" style="justify-content:flex-end;">
              <button class="wc-btn-ghost wc-btn-danger" data-action="delete-npc" data-npc="${esc(n.name)}">Remove</button>
            </div>
          </div>`
            )
            .join('');

    return `
      ${this.renderCyoaCard(st)}
      ${cards}
      <div class="wc-card">
        <div class="wc-section-title">Add / Update Cast</div>
        <div class="wc-field">
          <label for="wc-npc-name">Character Name</label>
          <input id="wc-npc-name" class="wc-input" placeholder="e.g. Aarav" />
        </div>
        <div class="wc-grid-2">
          <div class="wc-field">
            <label for="wc-npc-role">Role</label>
            <input id="wc-npc-role" class="wc-input" placeholder="e.g. Rival" />
          </div>
          <div class="wc-field">
            <label for="wc-npc-address">Form of Address</label>
            <input id="wc-npc-address" class="wc-input" placeholder="e.g. yaar / sir" />
          </div>
        </div>
        <button class="wc-btn" data-action="add-npc">Save Cast Member</button>
      </div>
    `;
  }

  private renderThreads(st: ChatState): string {
    const timersHtml =
      st.timers.length === 0
        ? `<div class="wc-empty">No active timers, seeds, or threads yet.</div>`
        : st.timers
            .map(
              (t) => `
          <div class="wc-list-item">
            <div class="wc-row">
              <span style="${t.resolved ? 'text-decoration:line-through;opacity:0.5;' : ''}">
                <span class="wc-pill wc-pill-neutral" style="margin-right:6px;">${esc(t.kind)}</span>${esc(t.label)}
              </span>
              <button class="wc-btn-ghost" data-action="toggle-timer" data-id="${esc(t.id)}">${t.resolved ? 'Reopen' : 'Done'}</button>
            </div>
          </div>`
            )
            .join('');

    const skipsHtml =
      st.timeskips.length === 0
        ? ''
        : `
      <details class="wc-details">
        <summary>Timeskip History (${st.timeskips.length})</summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
          ${st.timeskips
            .map(
              (ts) => `
            <div class="wc-list-item">
              <div class="wc-row"><strong>${esc(ts.length || 'Skip')}</strong><span class="wc-muted">Turn ${ts.turn}</span></div>
              <div class="wc-muted">${esc([ts.from, ts.to].filter(Boolean).join(' → '))}</div>
              ${ts.summary ? `<div>${esc(ts.summary)}</div>` : ''}
            </div>`
            )
            .join('')}
        </div>
      </details>`;

    const logHtml =
      st.decisionLog.length === 0
        ? `<div class="wc-muted" style="margin-top:6px;">No Decision Model evaluations logged yet.</div>`
        : st.decisionLog
            .slice(0, 8)
            .map(
              (entry) => `
          <div class="wc-list-item" style="margin-top:6px;">
            <div class="wc-row">
              <span class="wc-pill">${entry.phase.toUpperCase()} · T${entry.turn}</span>
              <span class="wc-muted">${esc(entry.model || 'default')}</span>
            </div>
            <div>${esc(entry.summary)}</div>
            ${entry.injectedModules?.length ? `<div class="wc-muted">Injected: ${esc(entry.injectedModules.join(', '))}</div>` : ''}
            ${entry.diceRoll ? `<div class="wc-muted">Dice: ${esc(entry.diceRoll)}</div>` : ''}
            ${entry.meterDeltas ? `<div class="wc-muted">Deltas: B${entry.meterDeltas.bond >= 0 ? '+' : ''}${entry.meterDeltas.bond} · S${entry.meterDeltas.spark >= 0 ? '+' : ''}${entry.meterDeltas.spark} · H${entry.meterDeltas.heat >= 0 ? '+' : ''}${entry.meterDeltas.heat}${entry.meterDeltas.milestone ? ' (3x Milestone!)' : ''}</div>` : ''}
          </div>`
            )
            .join('');

    return `
      <div class="wc-card wc-card-accent">
        <div class="wc-section-title">Scene Clock &amp; Pacing</div>
        <div class="wc-clock-big">${esc(st.clock?.raw || 'Waiting for <scene> clock…')}</div>
        <div class="wc-muted">${esc([st.place, st.weather].filter(Boolean).join(' · ') || 'Location & weather sync automatically')}</div>
        <div class="wc-grid-2">
          <div class="wc-field">
            <label>Arc</label>
            <select class="wc-select" data-arc-phase="arc">
              ${['setup', 'escalation', 'complication', 'crisis', 'resolution'].map((a) => `<option value="${a}" ${st.arc === a ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
          </div>
          <div class="wc-field">
            <label>Phase</label>
            <select class="wc-select" data-arc-phase="phase">
              ${['Early Simmer', 'Building', 'Midpoint Tension', 'Climax', 'Breather'].map((p) => `<option value="${p}" ${st.phase === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
      <div class="wc-card">
        <div class="wc-section-title">One-Click Timeskip</div>
        <div class="wc-grid-2">
          <div class="wc-field">
            <label for="wc-skip-span">Time Span</label>
            <input id="wc-skip-span" class="wc-input" placeholder="e.g. 2 hours" />
          </div>
          <div class="wc-field">
            <label for="wc-skip-activity">Activity (Optional)</label>
            <input id="wc-skip-activity" class="wc-input" placeholder="e.g. walking home" />
          </div>
        </div>
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="30 mins">+30m</button>
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="Next morning">Morning</button>
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="3 days">+3d</button>
          <button class="wc-btn" data-action="insert-skip">Insert [Skip:]</button>
        </div>
      </div>
      <div class="wc-card">
        <div class="wc-section-title">Threads, Seeds &amp; Timers</div>
        ${timersHtml}
        <div class="wc-grid-2">
          <select id="wc-new-timer-kind" class="wc-select">
            <option value="timer">Timer</option>
            <option value="seed">Seed</option>
            <option value="thread">Thread</option>
          </select>
          <input id="wc-new-timer" class="wc-input" placeholder="New thread or timer" />
        </div>
        <button class="wc-btn" data-action="add-timer">Add Thread / Timer</button>
      </div>
      ${skipsHtml}
      <details class="wc-details">
        <summary>Live Decision Model Log (${st.decisionLog.length})</summary>
        ${logHtml}
      </details>
    `;
  }

  private renderStatusCard(st: ChatState): string {
    const sw = st.statusWindow;
    if (!sw && st.weftVars.system_mode !== 'on') return '';
    if (!sw) {
      return `<div class="wc-card"><div class="wc-section-title">RPG Status Sheet</div><div class="wc-empty">System mode is ON. Waiting for &lt;Status&gt; block…</div></div>`;
    }

    const spent = Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0);
    const remaining = Math.max(0, sw.points - spent);
    const statRows = Object.entries(sw.stats)
      .map(([k, v]) => {
        const added = this.statAllocDraft[k] ?? 0;
        return `
        <div class="wc-list-item">
          <div class="wc-row">
            <strong>${esc(k)}: ${v}${added > 0 ? ` (+${added})` : ''}</strong>
            ${
              sw.points > 0
                ? `<span style="display:inline-flex;gap:4px;">
                    <button class="wc-mini-btn" data-action="alloc-stat" data-stat="${esc(k)}" data-delta="-1">−</button>
                    <button class="wc-mini-btn" data-action="alloc-stat" data-stat="${esc(k)}" data-delta="1">+</button>
                  </span>`
                : ''
            }
          </div>
        </div>`;
      })
      .join('');

    return `
      <div class="wc-card wc-card-accent">
        <div class="wc-row">
          <div class="wc-section-title">Status Window</div>
          ${sw.points > 0 ? `<span class="wc-pill">Unspent Pts: ${remaining}</span>` : ''}
        </div>
        <div class="wc-grid-2">
          ${sw.hp ? `<div class="wc-pill wc-pill-neutral">HP: ${esc(sw.hp)}</div>` : ''}
          ${sw.mp ? `<div class="wc-pill wc-pill-neutral">MP: ${esc(sw.mp)}</div>` : ''}
          ${sw.sp ? `<div class="wc-pill wc-pill-neutral">SP: ${esc(sw.sp)}</div>` : ''}
          ${sw.xp ? `<div class="wc-pill wc-pill-neutral">XP: ${esc(sw.xp)}</div>` : ''}
        </div>
        ${statRows ? `<div class="wc-grid-2">${statRows}</div>` : ''}
        ${
          spent > 0
            ? `<div class="wc-btn-row">
                <button class="wc-btn-ghost" data-action="insert-allocate" data-send="0">Insert [Allocate]</button>
                <button class="wc-btn" data-action="insert-allocate" data-send="1">Send [Allocate]</button>
              </div>`
            : ''
        }
        ${sw.gear.length ? `<div class="wc-muted">Gear: ${esc(sw.gear.join(' · '))}</div>` : ''}
        ${sw.skills.length ? `<div class="wc-muted">Skills: ${esc(sw.skills.join(' · '))}</div>` : ''}
        ${sw.quests.length ? `<div class="wc-muted">Quests: ${esc(sw.quests.join(' · '))}</div>` : ''}
      </div>
    `;
  }

  private renderCodex(st: ChatState): string {
    const q = this.codexQuery;
    const items = st.items.filter((i) => !q || i.text.toLowerCase().includes(q));
    const lore = st.lore.filter((l) => !q || l.term.toLowerCase().includes(q) || l.definition.toLowerCase().includes(q));
    const props = st.props.filter((p) => !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));

    return `
      <input id="wc-codex-search" class="wc-input" value="${esc(this.codexQuery)}" placeholder="Search items, clues, lore, or documents…" />
      ${this.renderStatusCard(st)}
      <div class="wc-card">
        <div class="wc-section-title">Inventory &amp; Clues (${items.length})</div>
        ${
          items.length === 0
            ? '<div class="wc-empty">No &lt;item&gt; entries captured yet.</div>'
            : items
                .map(
                  (i) => `
              <div class="wc-list-item">
                <div class="wc-row">
                  <span><span class="wc-pill" style="margin-right:6px;">${esc(i.kind)}</span>${esc(i.text)}</span>
                  <button class="wc-mini-btn" data-action="delete-codex" data-collection="items" data-id="${esc(i.id)}">×</button>
                </div>
              </div>`
                )
                .join('')
        }
      </div>
      <div class="wc-card">
        <div class="wc-section-title">Lore Glossary (${lore.length})</div>
        ${
          lore.length === 0
            ? '<div class="wc-empty">No &lt;lore&gt; terms captured yet.</div>'
            : lore
                .map(
                  (l) => `
              <div class="wc-list-item">
                <div class="wc-row">
                  <strong>${esc(l.term)}</strong>
                  <button class="wc-mini-btn" data-action="delete-codex" data-collection="lore" data-id="${esc(l.term)}">×</button>
                </div>
                <div class="wc-muted">${esc(l.definition)}</div>
              </div>`
                )
                .join('')
        }
      </div>
      <div class="wc-card">
        <div class="wc-section-title">Collected Props &amp; Docs (${props.length})</div>
        ${
          props.length === 0
            ? '<div class="wc-empty">No [DOCUMENT]/[LETTER] blocks captured yet.</div>'
            : props
                .map(
                  (p) => `
              <details class="wc-details">
                <summary>
                  <span class="wc-pill wc-pill-neutral" style="margin-right:6px;">${esc(p.tag)}</span>${esc(p.title)}
                </summary>
                <pre class="wc-pre">${esc(p.content)}</pre>
                <div class="wc-row" style="justify-content:flex-end;margin-top:6px;">
                  <button class="wc-btn-ghost wc-btn-danger" data-action="delete-codex" data-collection="props" data-id="${esc(p.id)}">Remove</button>
                </div>
              </details>`
                )
                .join('')
        }
      </div>
    `;
  }

  private renderDeck(st: ChatState): string {
    const v = st.weftVars;
    const themes = Object.keys(CARD_THEME_PALETTES)
      .map((t) => `<option value="${t}" ${v.card_theme === t ? 'selected' : ''}>${t}</option>`)
      .join('');

    const selectRow = (label: string, key: keyof WeftVars, options: string[]) => `
      <div class="wc-field">
        <label>${label}</label>
        <select class="wc-select" data-weft-var="${key}">
          ${options.map((o) => `<option value="${o}" ${String(v[key]) === o ? 'selected' : ''}>${o}</option>`).join('')}
        </select>
      </div>
    `;

    const featuresHtml = this.config
      ? (Object.keys(this.config.features) as Array<keyof ExtensionConfig['features']>)
          .map(
            (k) => `
        <label class="wc-toggle-row">
          <span>${esc(FEATURE_LABELS[k] ?? k)}</span>
          <input class="wc-switch" type="checkbox" data-feature-toggle="${esc(k)}" ${this.config!.features[k] ? 'checked' : ''} />
        </label>`
          )
          .join('')
      : '';

    const surpriseHtml = this.config
      ? (Object.keys(this.config.surpriseSources) as SurpriseSource[])
          .map(
            (k) => `
        <label class="wc-toggle-row">
          <span style="text-transform:capitalize;">${esc(k)}</span>
          <input class="wc-switch" type="checkbox" data-surprise-source="${esc(k)}" ${this.config!.surpriseSources[k] ? 'checked' : ''} />
        </label>`
          )
          .join('')
      : '';

    const thresholdsHtml = this.config
      ? (Object.keys(this.config.thresholds) as Array<keyof ExtensionConfig['thresholds']>)
          .map(
            (k) => `
        <div class="wc-field">
          <div class="wc-row"><label>${esc(THRESHOLD_LABELS[k] ?? k)}</label><span class="wc-muted">${Math.round(this.config!.thresholds[k] * 100)}%</span></div>
          <input class="wc-range" type="range" min="0.4" max="0.95" step="0.05" value="${this.config!.thresholds[k]}" data-threshold-key="${esc(k)}" />
        </div>`
          )
          .join('')
      : '';

    const modulesEditorHtml = Object.entries(this.modules)
      .map(
        ([k, val]) => `
      <div class="wc-field" style="margin-top:8px;">
        <label>${esc(k)}</label>
        <textarea class="wc-textarea" data-module-key="${esc(k)}">${esc(val)}</textarea>
      </div>`
      )
      .join('');

    return `
      <div class="wc-card">
        <div class="wc-section-title">Weft Control Deck (Per-Chat)</div>
        <div class="wc-grid-2">
          ${selectRow('Content Mode', 'content_mode', ['explicit', 'fade', 'clean'])}
          ${selectRow('Pace', 'pace', ['slow', 'steady', 'brisk'])}
          ${selectRow('Reply Length', 'reply_length', ['brief', 'short', 'medium', 'long'])}
          <div class="wc-field">
            <label>Paragraph Cap</label>
            <input class="wc-input" type="number" min="1" max="10" value="${v.paragraph_cap}" data-weft-var="paragraph_cap" />
          </div>
          ${selectRow('Fall Speed', 'fall_speed', ['realistic', 'slow', 'moderate', 'fast'])}
          ${selectRow('Intimacy Gate', 'intimacy_gate', ['earned', 'open', 'override'])}
          ${selectRow('Sex Pace', 'sex_pace', ['quick', 'normal', 'linger', 'drawn'])}
          ${selectRow('Backbone', 'backbone', ['standard', 'strong', 'unyielding'])}
          ${selectRow('Dice Mode', 'dice_mode', ['off', 'choices', 'player', 'everyone'])}
          ${selectRow('Interrupt Rate', 'interrupt_rate', ['never', 'rare', 'normal', 'often'])}
          ${selectRow('Address Culture', 'address_culture', ['auto', 'indian', 'western'])}
          ${selectRow('Language', 'language', ['english', 'hinglish', 'hindi'])}
          ${selectRow('Anti-Slop', 'anti_slop', ['off', 'standard', 'strict'])}
          ${selectRow('System RPG Mode', 'system_mode', ['off', 'on'])}
          ${selectRow('Bubble Style', 'bubble_style', ['off', 'card', 'rail', 'novel', 'letter'])}
          <div class="wc-field">
            <label>Card Theme</label>
            <select class="wc-select" data-weft-var="card_theme">${themes}</select>
          </div>
        </div>
        <div class="wc-field">
          <div class="wc-row"><label>Surprise Chance</label><span class="wc-muted">${Math.round((v.surprise_chance ?? 0.35) * 100)}%</span></div>
          <input class="wc-range" type="range" min="0" max="1" step="0.05" value="${v.surprise_chance ?? 0.35}" data-weft-var="surprise_chance" />
        </div>
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" data-action="save-vars-default">Save as Default</button>
          <button class="wc-btn-ghost" data-action="reset-chat-vars">Reset Chat</button>
        </div>
      </div>

      <div class="wc-card">
        <div class="wc-section-title">Decision &amp; Guardrail Modules</div>
        <div>${featuresHtml}</div>
      </div>

      ${
        this.config
          ? `
      <details class="wc-details">
        <summary>Decision Connection, Thresholds &amp; Surprise Sources</summary>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
          <div class="wc-grid-2">
            <div class="wc-field">
              <label for="wc-decision-conn">Connection ID (blank = default)</label>
              <input id="wc-decision-conn" class="wc-input" value="${esc(this.config.decisionConnectionId)}" placeholder="Default profile" />
            </div>
            <div class="wc-field">
              <label for="wc-decision-model">Model Override (optional)</label>
              <input id="wc-decision-model" class="wc-input" value="${esc(this.config.decisionModel)}" placeholder="e.g. mercury-decide" />
            </div>
          </div>
          <div class="wc-grid-2">
            <div class="wc-field">
              <label>Earned Min Bond</label>
              <input class="wc-input" type="number" min="0" max="100" value="${this.config.intimacyThresholds.minBond}" data-intimacy-key="minBond" />
            </div>
            <div class="wc-field">
              <label>Earned Min Spark</label>
              <input class="wc-input" type="number" min="0" max="100" value="${this.config.intimacyThresholds.minSpark}" data-intimacy-key="minSpark" />
            </div>
          </div>
          <div class="wc-section-title" style="margin-top:4px;">Confidence Floors</div>
          ${thresholdsHtml}
          <div class="wc-section-title" style="margin-top:4px;">Enabled Surprise Sources</div>
          <div>${surpriseHtml}</div>
        </div>
      </details>`
          : ''
      }

      <details class="wc-details">
        <summary>Dynamic Module Specs (modules.json)</summary>
        ${modulesEditorHtml}
        <button class="wc-btn" style="margin-top:10px;" data-action="save-modules">Save Dynamic Modules</button>
      </details>
    `;
  }
}
