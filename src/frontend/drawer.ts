import { CARD_THEME_PALETTES } from '../shared/constants';
import type { SpindleFrontendContext } from '../shared/spindle';
import type { ChatState, ExtensionConfig, WeftVars } from '../shared/types';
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
  private state: ChatState | null = null;
  private config: ExtensionConfig | null = null;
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
      // Fallback inline style tag if host DOM helper differs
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

  update(state: ChatState, config?: ExtensionConfig, decisionsSupported?: boolean): void {
    this.state = state;
    if (config) this.config = config;
    if (typeof decisionsSupported === 'boolean') this.decisionsSupported = decisionsSupported;
    this.applyTheme(state.weftVars.card_theme || 'crimson');
    this.render();
  }

  updateConfig(config: ExtensionConfig): void {
    this.config = config;
    this.render();
  }

  private insertIntoComposer(text: string): void {
    const composer = this.ctx.composer;
    if (composer && (this.ctx.host?.capabilities?.['composer-v1'] ?? 1) >= 1) {
      const st = composer.getState();
      if (st.mounted) {
        composer.setText(text);
        composer.focus();
      }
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

    if (action === 'insert-skip') {
      const spanEl = this.root.querySelector<HTMLInputElement>('#wc-skip-span');
      const actEl = this.root.querySelector<HTMLInputElement>('#wc-skip-activity');
      const span = (target.dataset.preset || spanEl?.value || 'Next morning').trim();
      const act = (actEl?.value || '').trim();
      this.insertIntoComposer(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`);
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

    if (action === 'add-npc') {
      const nameEl = this.root.querySelector<HTMLInputElement>('#wc-npc-name');
      const roleEl = this.root.querySelector<HTMLInputElement>('#wc-npc-role');
      const addrEl = this.root.querySelector<HTMLInputElement>('#wc-npc-address');
      const name = nameEl?.value.trim();
      const role = roleEl?.value.trim() || 'Cast';
      const address = addrEl?.value.trim() || name || '';
      if (name) {
        this.ctx.sendToBackend({ type: 'upsert_npc', chatId: this.state.chatId, name, role, address });
        if (nameEl) nameEl.value = '';
        if (roleEl) roleEl.value = '';
        if (addrEl) addrEl.value = '';
      }
      return;
    }

    if (action === 'insert-fix' && target.dataset.detail) {
      this.insertIntoComposer(`((OOC: Please revise the previous reply to fix this Weft rule slip: ${target.dataset.detail}))`);
    }
  }

  private handleChange(ev: Event): void {
    const el = ev.target as HTMLInputElement | HTMLSelectElement | null;
    if (!el || !this.state) return;

    if (el.dataset.weftVar) {
      const key = el.dataset.weftVar as keyof WeftVars;
      const val = el.type === 'number' ? Number(el.value) : el.value;
      this.ctx.sendToBackend({
        type: 'set_weft_vars',
        chatId: this.state.chatId,
        vars: { [key]: val }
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
    const flagsHtml = t.auditFlags
      .map(
        (f) => `
      <div class="wc-flag">
        <div class="wc-row">
          <strong>${esc(f.label)}</strong>
          <button class="wc-btn-ghost" data-action="insert-fix" data-detail="${esc(f.detail)}">Insert Fix</button>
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

  private renderCast(st: ChatState): string {
    const npcs = Object.values(st.npcs);
    const cards =
      npcs.length === 0
        ? `<div class="wc-empty">No cast tracked yet.<br/>NPCs populate automatically from &lt;Relations&gt; or add one below.</div>`
        : npcs
            .map(
              (n) => `
          <div class="wc-card wc-card-accent">
            <div class="wc-row">
              <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                <span class="wc-avatar" style="background:${esc(n.color)}">${esc(n.name.slice(0, 1).toUpperCase())}</span>
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:13.5px;">${esc(n.name)}</div>
                  <div class="wc-muted">${esc(n.role)} · Address: <strong>${esc(n.address)}</strong></div>
                </div>
              </div>
              <input class="wc-color-input" type="color" value="${esc(n.color)}" data-npc-color="1" data-npc-name="${esc(n.name)}" title="Lock dialogue color" />
            </div>
            <div class="wc-bar-wrap"><span>Bond</span><div class="wc-bar wc-bar-bond"><span style="width:${n.bond}%"></span></div><span>${n.bond}</span></div>
            <div class="wc-bar-wrap"><span>Spark</span><div class="wc-bar wc-bar-spark"><span style="width:${n.spark}%"></span></div><span>${n.spark}</span></div>
            <div class="wc-bar-wrap"><span>Heat</span><div class="wc-bar wc-bar-heat"><span style="width:${n.heat}%"></span></div><span>${n.heat}</span></div>
          </div>`
            )
            .join('');

    return `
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
          <div class="wc-timer-item">
            <span style="${t.resolved ? 'text-decoration:line-through;opacity:0.5;' : ''}">
              <span class="wc-pill wc-pill-neutral" style="margin-right:6px;">${esc(t.kind)}</span>${esc(t.label)}
            </span>
            <button class="wc-btn-ghost" data-action="toggle-timer" data-id="${esc(t.id)}">${t.resolved ? 'Reopen' : 'Done'}</button>
          </div>`
            )
            .join('');

    return `
      <div class="wc-card wc-card-accent">
        <div class="wc-section-title">Scene Clock</div>
        <div class="wc-clock-big">${esc(st.clock?.raw || 'Waiting for <scene> clock…')}</div>
        <div class="wc-muted">${esc([st.place, st.weather].filter(Boolean).join(' · ') || 'Location & weather will sync automatically')}</div>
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
    `;
  }

  private renderCodex(st: ChatState): string {
    const q = this.codexQuery;
    const items = st.items.filter((i) => !q || i.text.toLowerCase().includes(q));
    const lore = st.lore.filter((l) => !q || l.term.toLowerCase().includes(q) || l.definition.toLowerCase().includes(q));
    const props = st.props.filter((p) => !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));

    return `
      <input id="wc-codex-search" class="wc-input" value="${esc(this.codexQuery)}" placeholder="Search items, clues, lore, or props…" />
      <div class="wc-card">
        <div class="wc-section-title">Inventory &amp; Clues (${items.length})</div>
        ${items.length === 0 ? '<div class="wc-empty">No &lt;item&gt; entries captured yet.</div>' : items.map((i) => `<div class="wc-timer-item"><span><span class="wc-pill" style="margin-right:6px;">${esc(i.kind)}</span>${esc(i.text)}</span></div>`).join('')}
      </div>
      <div class="wc-card">
        <div class="wc-section-title">Lore Glossary (${lore.length})</div>
        ${lore.length === 0 ? '<div class="wc-empty">No &lt;lore&gt; terms captured yet.</div>' : lore.map((l) => `<div class="wc-timer-item"><div><strong>${esc(l.term)}</strong><div class="wc-muted">${esc(l.definition)}</div></div></div>`).join('')}
      </div>
      <div class="wc-card">
        <div class="wc-section-title">Collected Props &amp; Docs (${props.length})</div>
        ${props.length === 0 ? '<div class="wc-empty">No [DOCUMENT]/[LETTER] blocks captured yet.</div>' : props.map((p) => `<div class="wc-timer-item"><span><span class="wc-pill wc-pill-neutral" style="margin-right:6px;">${esc(p.tag)}</span><strong>${esc(p.title)}</strong></span></div>`).join('')}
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

    return `
      <div class="wc-card">
        <div class="wc-section-title">Weft Control Deck (Per-Chat)</div>
        <div class="wc-grid-2">
          ${selectRow('Pace', 'pace', ['slow', 'steady', 'brisk'])}
          ${selectRow('Reply Length', 'reply_length', ['brief', 'short', 'medium', 'long'])}
          ${selectRow('Fall Speed', 'fall_speed', ['realistic', 'slow', 'moderate', 'fast'])}
          ${selectRow('Intimacy Gate', 'intimacy_gate', ['earned', 'open', 'override'])}
          ${selectRow('Sex Pace', 'sex_pace', ['quick', 'normal', 'linger', 'drawn'])}
          ${selectRow('Dice Mode', 'dice_mode', ['off', 'choices', 'player', 'everyone'])}
          ${selectRow('Bubble Style', 'bubble_style', ['off', 'card', 'rail', 'novel', 'letter'])}
          <div class="wc-field">
            <label>Card Theme</label>
            <select class="wc-select" data-weft-var="card_theme">${themes}</select>
          </div>
        </div>
      </div>
      <div class="wc-card">
        <div class="wc-section-title">Decision &amp; Guardrail Modules</div>
        <div>${featuresHtml}</div>
      </div>
    `;
  }
}
