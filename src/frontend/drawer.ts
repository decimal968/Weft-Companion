import { CARD_THEME_PALETTES } from '../shared/constants';
import type { SpindleFrontendContext } from '../shared/spindle';
import type { ChatState, ExtensionConfig, WeftVars } from '../shared/types';
import { buildWeftStyles } from './styles';

type TabKey = 'cast' | 'threads' | 'codex' | 'deck';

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

  constructor(
    private readonly ctx: SpindleFrontendContext,
    private readonly root: HTMLElement
  ) {
    this.root.addEventListener('click', (ev) => this.handleClick(ev));
    this.root.addEventListener('change', (ev) => this.handleChange(ev));
    this.root.addEventListener('input', (ev) => this.handleInput(ev));
  }

  update(state: ChatState, config?: ExtensionConfig, decisionsSupported?: boolean): void {
    this.state = state;
    if (config) this.config = config;
    if (typeof decisionsSupported === 'boolean') this.decisionsSupported = decisionsSupported;
    this.ctx.dom?.injectCss?.(buildWeftStyles(state.weftVars.card_theme), 'weft_companion_styles');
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
      const span = (spanEl?.value || target.dataset.preset || 'Next morning').trim();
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
      const name = this.root.querySelector<HTMLInputElement>('#wc-npc-name')?.value.trim();
      const role = this.root.querySelector<HTMLInputElement>('#wc-npc-role')?.value.trim() || 'Cast';
      const address = this.root.querySelector<HTMLInputElement>('#wc-npc-address')?.value.trim() || name || '';
      if (name) {
        this.ctx.sendToBackend({ type: 'upsert_npc', chatId: this.state.chatId, name, role, address });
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
      this.root.innerHTML = `<div class="wc-root"><div class="wc-body"><div class="wc-muted">Loading Weft Companion…</div></div></div>`;
      return;
    }

    const st = this.state;
    const statusLabel = this.decisionsSupported ? 'Decisions Ready' : 'Deterministic Mode';

    this.root.innerHTML = `
      <div class="wc-root">
        <div class="wc-header">
          <span class="wc-title">Weft Companion</span>
          <span class="wc-pill">${esc(statusLabel)}</span>
        </div>
        <div class="wc-tabs">
          <button class="wc-tab ${this.activeTab === 'cast' ? 'active' : ''}" data-action="tab" data-tab="cast">Cast</button>
          <button class="wc-tab ${this.activeTab === 'threads' ? 'active' : ''}" data-action="tab" data-tab="threads">Threads</button>
          <button class="wc-tab ${this.activeTab === 'codex' ? 'active' : ''}" data-action="tab" data-tab="codex">Codex</button>
          <button class="wc-tab ${this.activeTab === 'deck' ? 'active' : ''}" data-action="tab" data-tab="deck">Control</button>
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
      <div class="wc-card">
        <div class="wc-row">
          <span class="wc-muted">Turn ${t.turn}: ${t.words}/${t.wordCap}w · ${t.paragraphs}/${t.paragraphCap}p</span>
          <span class="wc-muted">Slop hits: ${t.slopHits.length}</span>
        </div>
        ${flagsHtml}
      </div>
    `;
  }

  private renderCast(st: ChatState): string {
    const npcs = Object.values(st.npcs);
    const cards =
      npcs.length === 0
        ? `<div class="wc-card wc-muted">No cast tracked yet. NPCs populate automatically from &lt;Relations&gt; or add one below.</div>`
        : npcs
            .map(
              (n) => `
          <div class="wc-card">
            <div class="wc-row">
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="wc-swatch" style="background:${esc(n.color)}"></span>
                <strong>${esc(n.name)}</strong>
                <span class="wc-muted">(${esc(n.role)})</span>
              </div>
              <input type="color" value="${esc(n.color)}" data-npc-color="1" data-npc-name="${esc(n.name)}" title="Lock dialogue color" />
            </div>
            <div class="wc-muted">Address: <strong>${esc(n.address)}</strong></div>
            <div class="wc-bar-wrap"><span>Bond</span><div class="wc-bar"><span style="width:${n.bond}%"></span></div><span>${n.bond}</span></div>
            <div class="wc-bar-wrap"><span>Spark</span><div class="wc-bar"><span style="width:${n.spark}%"></span></div><span>${n.spark}</span></div>
            <div class="wc-bar-wrap"><span>Heat</span><div class="wc-bar"><span style="width:${n.heat}%"></span></div><span>${n.heat}</span></div>
          </div>`
            )
            .join('');

    return `
      ${cards}
      <div class="wc-card">
        <strong>Add / Update Cast Member</strong>
        <input id="wc-npc-name" class="wc-input" placeholder="Name" />
        <div class="wc-grid-2">
          <input id="wc-npc-role" class="wc-input" placeholder="Role (e.g. Rival)" />
          <input id="wc-npc-address" class="wc-input" placeholder="Form of address" />
        </div>
        <button class="wc-btn" data-action="add-npc">Save Cast</button>
      </div>
    `;
  }

  private renderThreads(st: ChatState): string {
    const timersHtml =
      st.timers.length === 0
        ? `<div class="wc-muted">No active timers, seeds, or threads yet.</div>`
        : st.timers
            .map(
              (t) => `
          <div class="wc-row">
            <span style="${t.resolved ? 'text-decoration:line-through;opacity:0.55;' : ''}">[${esc(t.kind)}] ${esc(t.label)}</span>
            <button class="wc-btn-ghost" data-action="toggle-timer" data-id="${esc(t.id)}">${t.resolved ? 'Reopen' : 'Done'}</button>
          </div>`
            )
            .join('');

    return `
      <div class="wc-card">
        <div class="wc-row"><strong>Scene Clock</strong><span class="wc-pill">${esc(st.arc)} · ${esc(st.phase)}</span></div>
        <div>${esc(st.clock?.raw || 'No <scene> clock parsed yet')}</div>
        <div class="wc-muted">${esc([st.place, st.weather].filter(Boolean).join(' · ') || 'Location/weather pending')}</div>
      </div>
      <div class="wc-card">
        <strong>One-Click Timeskip Builder</strong>
        <div class="wc-grid-2">
          <input id="wc-skip-span" class="wc-input" placeholder="e.g. 2 hours / Next morning" />
          <input id="wc-skip-activity" class="wc-input" placeholder="Activity (optional)" />
        </div>
        <div class="wc-row">
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="30 mins">+30m</button>
          <button class="wc-btn-ghost" data-action="insert-skip" data-preset="Next morning">Morning</button>
          <button class="wc-btn" data-action="insert-skip">Insert [Skip:]</button>
        </div>
      </div>
      <div class="wc-card">
        <strong>Threads, Seeds &amp; Timers</strong>
        ${timersHtml}
        <div class="wc-grid-2">
          <select id="wc-new-timer-kind" class="wc-select">
            <option value="timer">Timer</option>
            <option value="seed">Seed</option>
            <option value="thread">Thread</option>
          </select>
          <input id="wc-new-timer" class="wc-input" placeholder="New thread or timer" />
        </div>
        <button class="wc-btn" data-action="add-timer">Add</button>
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
        <strong>Inventory &amp; Clues (${items.length})</strong>
        ${items.length === 0 ? '<div class="wc-muted">No &lt;item&gt; entries captured yet.</div>' : items.map((i) => `<div><span class="wc-pill">${esc(i.kind)}</span> ${esc(i.text)}</div>`).join('')}
      </div>
      <div class="wc-card">
        <strong>Lore Glossary (${lore.length})</strong>
        ${lore.length === 0 ? '<div class="wc-muted">No &lt;lore&gt; terms captured yet.</div>' : lore.map((l) => `<div><strong>${esc(l.term)}</strong>: <span class="wc-muted">${esc(l.definition)}</span></div>`).join('')}
      </div>
      <div class="wc-card">
        <strong>Collected Props &amp; Documents (${props.length})</strong>
        ${props.length === 0 ? '<div class="wc-muted">No [DOCUMENT]/[LETTER] blocks captured yet.</div>' : props.map((p) => `<div><span class="wc-pill">${esc(p.tag)}</span> <strong>${esc(p.title)}</strong></div>`).join('')}
      </div>
    `;
  }

  private renderDeck(st: ChatState): string {
    const v = st.weftVars;
    const themes = Object.keys(CARD_THEME_PALETTES)
      .map((t) => `<option value="${t}" ${v.card_theme === t ? 'selected' : ''}>${t}</option>`)
      .join('');

    const selectRow = (label: string, key: keyof WeftVars, options: string[]) => `
      <label>
        <div class="wc-muted">${label}</div>
        <select class="wc-select" data-weft-var="${key}">
          ${options.map((o) => `<option value="${o}" ${String(v[key]) === o ? 'selected' : ''}>${o}</option>`).join('')}
        </select>
      </label>
    `;

    const featuresHtml = this.config
      ? Object.entries(this.config.features)
          .map(
            ([k, enabled]) => `
        <label class="wc-row">
          <span>${esc(k)}</span>
          <input type="checkbox" data-feature-toggle="${esc(k)}" ${enabled ? 'checked' : ''} />
        </label>`
          )
          .join('')
      : '';

    return `
      <div class="wc-card">
        <strong>Weft Control Deck (Per-Chat)</strong>
        <div class="wc-grid-2">
          ${selectRow('Pace', 'pace', ['slow', 'steady', 'brisk'])}
          ${selectRow('Reply Length', 'reply_length', ['brief', 'short', 'medium', 'long'])}
          ${selectRow('Fall Speed', 'fall_speed', ['realistic', 'slow', 'moderate', 'fast'])}
          ${selectRow('Intimacy Gate', 'intimacy_gate', ['earned', 'open', 'override'])}
          ${selectRow('Sex Pace', 'sex_pace', ['quick', 'normal', 'linger', 'drawn'])}
          ${selectRow('Dice Mode', 'dice_mode', ['off', 'choices', 'player', 'everyone'])}
          ${selectRow('Bubble Style', 'bubble_style', ['off', 'card', 'rail', 'novel', 'letter'])}
          <label>
            <div class="wc-muted">Card Theme</div>
            <select class="wc-select" data-weft-var="card_theme">${themes}</select>
          </label>
        </div>
      </div>
      <div class="wc-card">
        <strong>Decision &amp; Guardrail Modules</strong>
        ${featuresHtml}
      </div>
    `;
  }
}
