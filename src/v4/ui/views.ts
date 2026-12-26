import { renderPages, renderRollback, renderFork, renderFraying, renderPromises, renderCloth } from "./extras";
import { stateFor } from "../engine/knowledge";
/**
 * Weft Companion v4.2 — Studio Nocturne Views
 *
 * Pure, strictly escaped HTML renderers focused on what the chat bubble does NOT show:
 * live Co-GM telemetry, Director's Queue, Cast Chemistry, World Pulse, Guardrails,
 * Recall receipts, and Previously On… Chronicle.
 *
 * CYOA Choice Mirror is OFF by default (opt-in inside Settings → Appearance & Layout).
 */

import type { BackendStatePayload } from "../backendApp";
import { selectAutoCorrections } from "../director/focus";
import { isAuditFlagEnabled } from "../director/guardrails";
import type { DirectorPromptPreview } from "../director/interceptor";
import { attributeModifier } from "../parsers/mechanics";
import {
  DECISION_PROFILES,
  FLOATING_TAB_IDS,
  formatPromptPlacementLabel,
  HOME_CARD_IDS,
  HOME_PRESETS,
  SURPRISE_SOURCE_KEYS,
  type FloatingTabId,
  type HomeCardId,
} from "../runtime/config";
import { THEME_ORDER, THEME_PALETTES, weaveTexture } from "./themes";
import { esc, sceneCloth, swatch, woven, type MeterKind } from "./loom";
import { ICONS } from "./icons";

export type NavTab = "home" | "cast" | "threads" | "world" | "codex" | "more";
export type CastFilter = "all" | "present" | "offscreen" | "pinned";
export type CodexSubTab = "inventory" | "quests" | "rpg" | "lore" | "docs" | "comms";
export type SettingsSubTab = "ai" | "preset" | "look" | "system" | "guide";
export type HomeView = "changes" | "recall" | "recap" | "saves";
export type WorldView = "open" | "history" | "set" | "timers";

export interface UiLocalState {
  tab: NavTab;
  castFilter: CastFilter;
  castSearch: string;
  codexTab: CodexSubTab;
  codexSearch: string;
  homeView?: HomeView;
  boardView?: string;
  worldView?: WorldView;
  settingsTab?: SettingsSubTab;
  presetSearch: string;
  worldBookSearch?: string;
  revealedSpoilers: Set<string>;
  openSections: Set<string>;
  decisionTestMessage: string | null;
  decisionTestOk: boolean | null;
  promptPreview: DirectorPromptPreview | null;
  samplePreviewText: string | null;
  samplePreviewError: string | null;
  showProvisional: boolean;
  timeskipSpan: string;
  timeskipActivity: string;
  pendingDeleteId: string | null;
  dismissedResolvedIds?: Set<string>;
  dismissedDuplicateIds?: Set<string>;
  confirmResetSettings?: boolean;
  resetKeepConnection?: boolean;
  busyActions: Set<string>;
}

const PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"] as const;
const HOME_CARD_LABELS: Record<HomeCardId, string> = {
  scene: "Scene cloth",
  turn_changes: "Turn changes",
  actions: "Choice Mirror (opt-in)",
  cast: "In the weave (cast)",
  rpg: "RPG Vitals",
  quests: "Deadlines",
  events: "Still ticking",
};

export { esc };

/** Formats CYOA prose safely: escapes ALL raw HTML first, then wraps *action*, **bold**, and "dialogue". */
export function formatActionText(raw: string): string {
  let safe = esc(raw);
  safe = safe.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*([^*\n]+)\*/g, `<em class="wc-act-em">$1</em>`);
  safe = safe.replace(/&quot;((?:(?!&quot;)[^\n]){1,360})&quot;/g, `<span class="wc-act-q">“$1”</span>`);
  return safe;
}

function meterBar(
  label: string,
  value: number | null,
  max: number,
  cls: MeterKind,
): string {
  const known = value !== null && value !== undefined;
  return `
    <div class="wc-bar-row wc-m-${cls}">
      <div class="wc-bar-meta">
        <span class="wc-bar-name">${esc(label)}</span>
        <span class="wc-num">${known ? `${esc(value)}/${esc(max)}` : "—"}</span>
      </div>
      ${woven(value, max, cls, label)}
    </div>
  `;
}

function formatTrendBadge(delta: number | undefined): string {
  if (!delta) return "";
  const up = delta > 0;
  return `<span class="wc-trend ${up ? "up" : "down"}">${up ? "+" : ""}${esc(delta)}</span>`;
}

function rarityClass(rarity: string | null | undefined): string {
  const r = (rarity ?? "").toLowerCase();
  if (r === "uncommon") return "rar-uncommon";
  if (r === "rare") return "rar-rare";
  if (r === "epic") return "rar-epic";
  if (r === "legendary" || r === "mythic" || r === "artifact" || r === "unique") return "rar-legendary";
  return "";
}

function resolveActiveDecisionInfo(state: BackendStatePayload): {
  defaultConn: BackendStatePayload["decisionCatalog"]["connections"][number] | null;
  selectedConn: BackendStatePayload["decisionCatalog"]["connections"][number] | null;
  effectiveConn: BackendStatePayload["decisionCatalog"]["connections"][number] | null;
  savedConnMissing: boolean;
  modelsForActive: BackendStatePayload["decisionCatalog"]["models"];
} {
  const catalog = state.decisionCatalog ?? {
    supported: false,
    connections: [],
    modelsSupported: false,
    modelsConnectionId: "",
    models: [],
    error: null,
    modelsError: null,
  };
  const cfgId = state.config.decisionConnectionId.trim();
  const defaultConn = catalog.connections.find(c => c.isDefault) ?? null;
  const selectedConn = cfgId ? catalog.connections.find(c => c.id === cfgId) ?? null : null;
  const effectiveConn = selectedConn ?? defaultConn ?? catalog.connections[0] ?? null;
  const savedConnMissing = Boolean(cfgId && catalog.connections.length > 0 && !selectedConn);
  const modelsForActive =
    effectiveConn && catalog.modelsConnectionId === effectiveConn.id
      ? catalog.models
      : cfgId && catalog.modelsConnectionId === cfgId
        ? catalog.models
        : [];
  return { defaultConn, selectedConn, effectiveConn, savedConnMissing, modelsForActive };
}

function renderGeminiConnections(state: BackendStatePayload, ui: UiLocalState): string {
  const own = (state.decisionCatalog?.connections ?? []).filter(c => c.id.startsWith("gemini:"));
  const form = (c?: (typeof own)[number]) => {
    const key = c ? c.id.slice("gemini:".length) : "new";
    const section = `gemini_${key}`;
    const field = (name: string, label: string, value: string, placeholder: string, type = "text") =>
      `<input class="wc-input" id="wc-gemini-${key}-${name}" data-draft type="${type}" autocomplete="off" value="${esc(value)}" placeholder="${esc(placeholder)}" aria-label="${esc(label)}" />`;
    return `
      <details data-section="${esc(section)}"${ui.openSections.has(section) ? " open" : ""}>
        <summary class="wc-link-btn" style="list-style:none">${c ? `Edit ${esc(c.name)}` : "Add Gemini connection"}</summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
          ${field("name", "Connection name", c?.name ?? "", "Name, e.g. Gemini")}
          ${field("apiKey", "Gemini API key", "", c?.hasApiKey ? "API key saved (blank keeps it)" : "Gemini API key", "password")}
          ${field("model", "Default model", c?.model ?? "", "Model (gemini-decision-1)")}
          ${field("apiUrl", "API URL", c?.apiUrl ?? "", "API URL (blank = Google)")}
          <div class="wc-nowrap">
            <button class="wc-btn sm" data-action="save_gemini_connection" data-key="${esc(key)}" type="button">Save</button>
            ${c ? `<button class="wc-btn ghost sm" data-action="delete_gemini_connection" data-key="${esc(key)}" type="button">Delete</button>` : ""}
          </div>
        </div>
      </details>`;
  };
  return `
    <div class="wc-group-row col" style="gap:8px">
      <span class="wc-group-row-title">Gemini connections</span>
      ${own.map(c => form(c)).join("")}
      ${form()}
    </div>`;
}

function renderWriterConnection(state: BackendStatePayload): string {
  const conns = state.writerConnections ?? [];
  const chosen = state.config?.intentionConnectionId ?? "";
  return `<div class="wc-group-row col">
      <div class="wc-row-between">
        <span class="wc-group-row-title">Writer connection</span>
        <button class="wc-btn ghost xs" data-action="int_refresh_conns" type="button">Refresh</button>
      </div>
      <select class="wc-select" data-action="set_intention_connection" aria-label="Writer connection">
        <option value="">Active chat connection</option>
        ${conns.map(c => `<option value="${esc(c.id)}"${c.id === chosen ? " selected" : ""}>${esc(c.name)}${c.model ? ` (${esc(c.model)})` : ""}</option>`).join("")}
        ${chosen && !conns.some(c => c.id === chosen) ? `<option value="${esc(chosen)}" selected>Saved connection (not in list)</option>` : ""}
      </select>
      <div class="wc-group-row-sub">Text model for NPC intentions, story plans and character growth.</div>
    </div>`;
}

function renderDecisionSetup(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config;
  const busy = (id: string) => (ui.busyActions.has(id) ? ` disabled aria-busy="true"` : "");
  const catalog = state.decisionCatalog ?? {
    supported: false,
    connections: [],
    modelsSupported: false,
    modelsConnectionId: "",
    models: [],
    error: null,
    modelsError: null,
  };
  const { defaultConn, selectedConn, effectiveConn, savedConnMissing, modelsForActive } =
    resolveActiveDecisionInfo(state);
  const showManualConn =
    !catalog.supported ||
    catalog.connections.length === 0 ||
    savedConnMissing ||
    Boolean(catalog.error);
  const customModelMissing = Boolean(
    cfg.decisionModel &&
      modelsForActive.length > 0 &&
      !modelsForActive.some(m => m.id === cfg.decisionModel),
  );

  let connHint = "";
  if (!state.capabilities.decisions) {
    connHint = "Decisions API unavailable — running deterministically.";
  } else if (catalog.error) {
    connHint = `Connection error: ${catalog.error}`;
  } else if (selectedConn) {
    const parts = [selectedConn.provider];
    if (selectedConn.model) parts.push(selectedConn.model);
    if (selectedConn.hasApiKey === false) parts.push("no API key");
    else if (selectedConn.hasApiKey === true) parts.push("key set");
    connHint = parts.join(" · ");
  } else if (savedConnMissing) {
    connHint = `Saved ID "${cfg.decisionConnectionId}" not found — pick another or keep override.`;
  } else if (defaultConn) {
    const parts = [defaultConn.provider];
    if (defaultConn.model) parts.push(defaultConn.model);
    connHint = `Default: ${defaultConn.name} (${parts.join(" · ")})`;
  } else if (!catalog.supported) {
    connHint = "Manual Connection ID override (blank = Lumiverse default).";
  } else if (catalog.connections.length === 0) {
    connHint = "No connections found. Add one in Lumiverse Settings, then refresh.";
  } else {
    connHint = `Using default (${effectiveConn?.name ?? "auto"}).`;
  }

  return `
    <div class="wc-group-row col">
      <div class="wc-row-between">
        <span class="wc-group-row-title">Connection</span>
        <button class="wc-btn ghost xs" data-action="refresh_decision_connections" type="button"${busy("refresh_decision_connections")}>${ICONS.refresh} Refresh</button>
      </div>
      <select class="wc-select" data-action="set_decision_connection" aria-label="Decision connection"${!state.capabilities.decisions ? " disabled" : ""}>
        <option value=""${!cfg.decisionConnectionId ? " selected" : ""}>Lumiverse default${defaultConn ? ` (${esc(defaultConn.name)})` : ""}</option>
        ${catalog.connections
          .map(c => {
            const meta = [c.provider, c.model].filter(Boolean).join(" · ");
            const flags = `${c.isDefault ? " ★" : ""}${c.hasApiKey === false ? " · no key" : ""}`;
            return `<option value="${esc(c.id)}"${cfg.decisionConnectionId === c.id ? " selected" : ""}>${esc(c.name)}${meta ? ` (${esc(meta)})` : ""}${flags}</option>`;
          })
          .join("")}
        ${savedConnMissing ? `<option value="${esc(cfg.decisionConnectionId)}" selected>${esc(cfg.decisionConnectionId)} (saved override)</option>` : ""}
      </select>
      <div class="wc-group-row-sub">${esc(connHint)}</div>
      ${
        showManualConn
          ? `<div class="wc-nowrap">
               <input class="wc-input" id="wc-decision-conn-input" type="text" placeholder="Manual Connection ID" value="${esc(cfg.decisionConnectionId)}" aria-label="Manual Decision Connection ID" />
               <button class="wc-btn sm" data-action="save_decision_conn_id" type="button">Save</button>
             </div>`
          : ""
      }
    </div>

    <div class="wc-group-row col">
      <div class="wc-row-between">
        <span class="wc-group-row-title">Model</span>
        ${
          catalog.modelsSupported && (effectiveConn || cfg.decisionConnectionId)
            ? `<button class="wc-btn ghost xs" data-action="refresh_decision_models" type="button"${busy("refresh_decision_models")}>${ICONS.refresh} Load</button>`
            : ""
        }
      </div>
      ${
        modelsForActive.length > 0
          ? `<select class="wc-select" data-action="set_decision_model" aria-label="Decision model">
               <option value=""${!cfg.decisionModel ? " selected" : ""}>Connection default${effectiveConn?.model ? ` (${esc(effectiveConn.model)})` : ""}</option>
               ${modelsForActive
                 .map(m => `<option value="${esc(m.id)}"${cfg.decisionModel === m.id ? " selected" : ""}>${esc(m.label || m.id)}</option>`)
                 .join("")}
               ${customModelMissing ? `<option value="${esc(cfg.decisionModel)}" selected>${esc(cfg.decisionModel)} (custom)</option>` : ""}
             </select>`
          : ""
      }
      <div class="wc-group-row-sub">${
        catalog.modelsError
          ? esc(`Could not load models: ${catalog.modelsError}`)
          : modelsForActive.length > 0
            ? esc(`${modelsForActive.length} model${modelsForActive.length === 1 ? "" : "s"} · ${effectiveConn?.name ?? catalog.modelsConnectionId}`)
            : esc(effectiveConn?.model ? `Default: ${effectiveConn.model}` : "Blank uses connection default.")
      }</div>
      <details data-section="more_manual_model"${ui.openSections.has("more_manual_model") ? " open" : ""}>
        <summary class="wc-link-btn" style="list-style:none">Manual model ID override</summary>
        <div class="wc-nowrap" style="margin-top:8px">
          <input class="wc-input" id="wc-decision-model-input" type="text" placeholder="${effectiveConn?.model ? `Default: ${esc(effectiveConn.model)}` : "Custom model ID"}" value="${esc(cfg.decisionModel)}" aria-label="Decision model override" />
          <button class="wc-btn sm" data-action="save_decision_model_id" type="button">Save</button>
          ${cfg.decisionModel ? `<button class="wc-btn ghost sm" data-action="clear_decision_model_id" type="button">Clear</button>` : ""}
        </div>
      </details>
    </div>

    ${renderGeminiConnections(state, ui)}

    ${renderWriterConnection(state)}

    <div class="wc-group-row col" style="gap:8px">
      <div class="wc-row" style="justify-content:space-between">
        <button class="wc-btn primary sm wc-btn-grow" data-action="test_decision" type="button"${busy("test_decision")}>${ICONS.bolt} Test Connection</button>
      </div>
      ${ui.decisionTestMessage ? `<div class="wc-tag ${ui.decisionTestOk === true ? "ok" : ui.decisionTestOk === false ? "danger" : ""}" style="padding:7px 10px;white-space:normal;line-height:1.35">${esc(ui.decisionTestMessage)}</div>` : ""}
    </div>
  `;
}

function presetErrorHint(error: string | null): string {
  if (!error) return "No preset bound to this chat";
  if (error === "NO_ACTIVE_PRESET") return "No preset linked to this chat";
  if (error === "PRESETS_API_UNAVAILABLE") return "Host Presets API unavailable";
  if (error === "PRESET_NOT_FOUND") return "Preset ID not found";
  if (/userid/i.test(error)) return "Waiting for Lumiverse user context (tap Sync)";
  return error;
}

export function headerIsQuiet(state: BackendStatePayload | null): boolean {
  if (!state) return true;
  return (
    state.preset.isWeft &&
    !state.lastError &&
    (state.capabilities.decisions || state.config.decisionProfile === "deterministic") &&
    !state.conflicts.conflicts.some(c => c.severity === "conflict")
  );
}

export function renderHeader(state: BackendStatePayload | null): string {
  if (!state) {
    return `<div class="wc-brand"><span class="wc-brand-mark">Weft</span><span class="wc-brand-turn">loading</span></div>`;
  }
  const turn = state.publicView.turn;
  const presetShort = state.preset.presetId
    ? state.preset.hasNpcLives
      ? esc(state.preset.versionHint ?? "1.4.1")
      : state.preset.isWeft
        ? esc(state.preset.versionHint ?? "Weft")
        : "Other"
    : "No preset";
  const presetCls = state.preset.isWeft ? "ok" : "warn";
  const aiActive = state.config.decisionProfile !== "deterministic" && state.capabilities.decisions;
  const aiFailed = Boolean(state.lastError);
  const aiShort =
    state.config.decisionProfile === "deterministic"
      ? "Det."
      : aiFailed
        ? "AI err"
        : aiActive
          ? `${state.config.decisionProfile[0].toUpperCase()}${state.config.decisionProfile.slice(1)}`
          : "No AI";
  const aiCls = aiFailed
    ? "danger"
    : aiActive
      ? "accent"
      : state.config.decisionProfile === "deterministic"
        ? ""
        : "warn";
  const conflictCount = state.conflicts.conflicts.filter(c => c.severity === "conflict").length;

  return `
    <div class="wc-brand">
      <span class="wc-brand-mark">Weft</span>
      <span class="wc-brand-turn">${state.chatId === "__preview__" ? "no chat" : `turn ${esc(turn)}`}</span>
    </div>
    <div class="wc-health" role="status" aria-live="polite">
      <button class="wc-status-link ${presetCls}" data-action="go_section" data-tab="more" data-section="more_bridge" type="button" title="Preset Bridge"><span class="wc-dot"></span>${/^\d|^v\d/.test(String(presetShort)) ? "Preset " : ""}${presetShort}</button>
      <button class="wc-status-link ${aiCls}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button" title="Decision Director"><span class="wc-dot"></span>${esc(aiShort)}</button>
      ${conflictCount > 0 ? `<button class="wc-status-link danger" data-action="go_section" data-tab="more" data-section="more_bridge" type="button" title="Preset conflicts"><span class="wc-dot"></span>${conflictCount}</button>` : ""}
    </div>
    <button class="wc-icon-btn" data-action="refresh_state" type="button" aria-label="Refresh state and preset" title="Sync">${ICONS.refresh}</button>
  `;
}

const NAV_TAB_LABELS: Record<FloatingTabId, string> = {
  home: "Director",
  cast: "Cast",
  threads: "Ledger",
  world: "World",
  codex: "Codex",
  more: "Settings",
};

export function renderNav(
  active: NavTab,
  state: BackendStatePayload | null,
  mode: "drawer" | "floating" = "drawer",
): string {
  const openFlags = state?.auditFlags.filter(f => !f.dismissed && isAuditFlagEnabled(f, state.config.features)).length ?? 0;
  const conflictCount = state?.conflicts.conflicts.filter(c => c.severity === "conflict").length ?? 0;
  const queueCount = state?.directorQueue?.length ?? 0;
  const byId: Record<NavTab, { id: NavTab; label: string; icon: string; badge: number }> = {
    home: { id: "home", label: "Director", icon: ICONS.home, badge: openFlags > 0 ? openFlags : active !== "home" ? queueCount : 0 },
    cast: { id: "cast", label: "Cast", icon: ICONS.cast, badge: 0 },
    threads: { id: "threads", label: "Ledger", icon: ICONS.threads, badge: state?.knowSuggestions?.length ?? 0 },
    world: { id: "world", label: "World", icon: ICONS.world, badge: 0 },
    codex: { id: "codex", label: "Codex", icon: ICONS.codex, badge: 0 },
    more: { id: "more", label: "Settings", icon: ICONS.more, badge: conflictCount },
  };
  const order: NavTab[] =
    mode === "floating" && state?.config?.floatingTabs?.length
      ? state.config.floatingTabs
      : [...FLOATING_TAB_IDS];
  const items = order.map(id => byId[id]).filter(Boolean);

  return items
    .map(
      item => `
        <button class="wc-nav-btn${active === item.id ? " active" : ""}" data-nav="${item.id}" type="button" aria-label="${item.label}" aria-selected="${active === item.id ? "true" : "false"}">
          ${item.icon}
          <span>${item.label}</span>
          ${item.badge > 0 ? `<span class="wc-badge">${item.badge > 99 ? "99+" : item.badge}</span>` : ""}
        </button>
      `,
    )
    .join("");
}

/** A section heading: poster title on the left, one optional control on the right. */
function sectionHead(title: string, aside = ""): string {
  return `<div class="wc-head"><h3 class="wc-eyebrow">${title}</h3>${aside}</div>`;
}

function segmented<T extends string>(
  action: string,
  label: string,
  active: T,
  items: readonly { id: T; label: string; count?: number }[],
): string {
  return `<div class="wc-tabs" role="tablist" aria-label="${label}">
    ${items
      .map(
        t => `<button class="wc-tab${active === t.id ? " active" : ""}" role="tab" data-action="${action}" data-sub="${t.id}" type="button" aria-selected="${active === t.id}">${t.label}${t.count ? ` <span class="wc-tab-n">${t.count}</span>` : ""}</button>`,
      )
      .join("")}
  </div>`;
}

function renderSceneCloth(state: BackendStatePayload, footer: string): string {
  const w = state.publicView.world;
  return sceneCloth({
    clock: w.clock,
    minuteOfDay: state.rawWorld?.clock?.minuteOfDay ?? null,
    place: w.place ?? "Somewhere unwritten",
    weather: w.weather,
    temperatureC: w.temperatureC,
    arc: w.arc,
    phase: w.phase ?? "Early Simmer",
    footer,
    setting: state.placeSetting,
    seasonal: state.config?.features?.seasonalSky,
  });
}

export function renderHome(state: BackendStatePayload, ui?: UiLocalState): string {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const queue = state.directorQueue ?? [];
  const lastRecall = state.lastRecall;
  const lastDec = state.decisionLog[0] ?? null;
  const live = state.chatId !== "__preview__";
  const openAttr = (id: string) => (ui?.openSections.has(id) ? " open" : "");
  const cards: Record<string, string> = {};

  // 1. The scene, woven (or the bare loom before turn 1)
  cards.scene = isEmpty
    ? `<section class="wc-cloth bare" data-time="unknown" data-sky="clear" aria-label="Getting started">
        <div class="wc-warp" aria-hidden="true"></div>
        <h2 class="wc-place">The loom is strung</h2>
        <div class="wc-place-sub">Play a turn and the scene starts weaving itself here.</div>
      </section>
      <div class="wc-tile">
        ${sectionHead("Before the first thread", `<span class="wc-mono">v${esc(state.version)}</span>`)}
        <div class="wc-ready-list">
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Chat Binding</span>
              <span class="wc-ready-sub">${live ? "Connected to current chat" : "Waiting for active chat"}</span>
            </div>
            <span class="wc-tag ${live ? "ok" : "warn"}">${live ? "Live" : "Pending"}</span>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Preset Bridge</span>
              <span class="wc-ready-sub">${state.preset.presetId ? esc(state.preset.presetName ?? "Connected") : esc(presetErrorHint(state.preset.error))}</span>
            </div>
            <button class="wc-tag ${state.preset.isWeft ? "ok" : "warn"}" data-action="go_section" data-tab="more" data-section="more_bridge" type="button">${state.preset.isWeft ? (state.preset.hasNpcLives ? "v1.4.1" : "Weft") : state.preset.presetId ? "Other" : "Link"}</button>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Decision Director</span>
              <span class="wc-ready-sub">${(() => {
                if (!state.capabilities.decisions) return "Unavailable, running deterministically";
                const info = resolveActiveDecisionInfo(state);
                const modelBit = state.config.decisionModel || info.effectiveConn?.model || "";
                const connBit = info.selectedConn?.name ?? (state.config.decisionConnectionId || info.defaultConn?.name || "default");
                return `${esc(state.config.decisionProfile)}, ${esc(connBit)}${modelBit ? ` / ${esc(modelBit)}` : ""}`;
              })()}</span>
            </div>
            <button class="wc-tag ${state.capabilities.decisions && state.config.decisionProfile !== "deterministic" ? "accent" : ""}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">${state.capabilities.decisions ? "Setup" : "Off"}</button>
          </div>
        </div>
        ${
          state.capabilities.chat && live
            ? `<button class="wc-btn primary" data-action="recover_chat" data-mode="full" type="button">Recover Chat</button>
               <div class="wc-row" style="justify-content:center;gap:16px">
                 <button class="wc-link-btn" data-action="recover_chat" data-mode="quick" type="button">Quick (4)</button>
                 <button class="wc-link-btn" data-action="recover_chat" data-mode="recent" type="button">Recent (12)</button>
                 <button class="wc-link-btn" data-action="migrate_v3" type="button">Migrate v3</button>
               </div>`
            : ""
        }
      </div>`
    : renderSceneCloth(
        state,
        state.coGmWhisper
          ? `<div class="wc-whisper" title="What Weft Companion did on the latest turn"><span>${esc(state.coGmWhisper)}</span>${lastDec && !lastDec.ok ? `<span class="wc-whisper-ms">skipped</span>` : ""}</div>`
          : "",
      );

  // 2. Guardrails (only when something tripped)
  const visibleFlags = state.auditFlags.filter(f => !f.dismissed && isAuditFlagEnabled(f, state.config.features));
  const flagGroups = [...new Set(visibleFlags.map(f => f.message))].map(m => visibleFlags.filter(f => f.message === m));
  const activeFlags = flagGroups.slice(0, 4).map(g => g.reduce((a, b) => b.turn > a.turn ? b : a));
  const autoIds = new Set(
    state.config.features.autoCorrect && state.config.ownership.audits !== "disabled"
      ? selectAutoCorrections(visibleFlags, state.publicView.turn).map(f => f.id)
      : [],
  );
  const flagsHtml = activeFlags.length
    ? `<div class="wc-tile warn-tile">
         ${sectionHead(`Snagged threads <span class="wc-count">${flagGroups.length}</span>`, `<button class="wc-link-btn" data-action="go_section" data-tab="more" data-section="more_guardrails" type="button">Guardrails</button>`)}
         ${activeFlags
           .map(f => {
             const fixArmed = queue.some(n => n.sourceFlagId === f.id);
             return `<div class="wc-alert-item">
               <span class="wc-alert-msg">${esc(f.message)}</span>
               ${f.excerpt ? `<div class="wc-alert-quote">&ldquo;${esc(f.excerpt)}&rdquo;</div>` : ""}
               <div class="wc-row">
                 ${
                   fixArmed
                     ? `<span class="wc-tag ok">Fix armed</span>`
                     : autoIds.has(f.id)
                       ? `<span class="wc-tag ok">Auto-fix next turn</span>`
                       : `<button class="wc-btn xs primary" data-action="queue_audit_fix" data-id="${esc(f.id)}" type="button">Fix on Next Regen</button>`
                 }
                 <button class="wc-btn ghost xs" data-action="dismiss_flag" data-id="${esc(f.id)}" data-ids="${esc(visibleFlags.filter(x => x.message === f.message).map(x => x.id).join(","))}" type="button">Dismiss</button>
                 <span class="wc-mono wc-push">${(n => n > 1 ? `seen ${n}×, last ` : "")(visibleFlags.filter(x => x.message === f.message).length)}turn ${esc(f.turn)}</span>
               </div>
             </div>`;
           })
           .join("")}
       </div>`
    : "";

  // 3. The shuttle: everything that shapes the NEXT reply lives in one patch
  const offscreenNpc = pv.cast.find(c => c.presence === "offscreen") ?? null;
  const topTimer = pv.world.activeTimers[0] ?? null;
  const dials = !isEmpty && state.preset.isWeft
    ? ([["reply_length", "Length", "Quick reply length"], ["pace", "Pace", "Quick pacing"]] as const)
        .map(([name, label, aria]) => {
          const v = state.preset.variables.find(x => x.name === name && x.type === "select");
          return v
            ? `<label class="wc-dial"><span>${label}</span><select class="wc-select wc-dial-sel" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${aria}">${v.options.map(o => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>`
            : "";
        })
        .join("")
    : "";
  const vibe = (kind: string, text: string, label: string) =>
    `<button class="wc-chip" data-action="quick_director_note" data-kind="${kind}" data-text="${text}" type="button">${label}</button>`;
  const directorHtml = live
    ? `<div class="wc-tile console">
         ${sectionHead(
           `Director&rsquo;s Queue${queue.length ? ` <span class="wc-count">${queue.length}</span>` : ""}`,
           `<span class="wc-row">
              ${queue.length ? `<button class="wc-btn ghost xs" data-action="clear_director_queue" type="button">Clear</button>` : ""}
            </span>`,
         )}
         ${
           queue.length
             ? `<div class="wc-stack" style="gap:6px">${queue
                 .map(n => {
                   const sched =
                     n.status === "dormant" && typeof n.whenTurn === "number"
                       ? `<span class="wc-tag">turn ${esc(n.whenTurn)}</span> `
                       : n.ttl === 0
                         ? `<span class="wc-tag ok">sticky</span> `
                         : (n.remainingTurns ?? n.ttl ?? 1) > 1
                           ? `<span class="wc-tag accent">${esc(n.remainingTurns ?? n.ttl)} turns</span> `
                           : "";
                   return `<div class="wc-queue-item${n.kind === "guardrail" ? " guardrail" : ""}">
                     <span class="wc-queue-text">${n.kind === "guardrail" ? `<span class="wc-tag warn">Fix</span> ` : ""}${sched}${esc(n.text)}</span>
                     <button class="wc-x" data-action="remove_director_note" data-id="${esc(n.id)}" type="button" aria-label="Remove queued note">${ICONS.close}</button>
                   </div>`;
                 })
                 .join("")}</div>`
             : ""
         }
         <div class="wc-nowrap wc-send">
           <input class="wc-input" id="wc-director-note-input" data-bind="directorNote" type="text" maxlength="280" placeholder="Whisper to the next reply…" aria-label="Director note for next turn" />
           <button class="wc-btn primary" data-action="queue_director_note" type="button">Queue</button>
         </div>
         <details class="wc-recall-run" data-section="home_queue_more"${openAttr("home_queue_more")}>
           <summary><span>Schedule &amp; Vibes</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
           <div class="wc-stack">
             ${dials ? `<div class="wc-quick-dials">${dials}</div>` : ""}
             <div class="wc-chip-row">
               ${vibe("pace", "Lean into slow-burn tension: lingering eye contact, subtext, and held-back feeling. Do not rush.", "Slow Burn")}
               ${vibe("complication", "Heighten dramatic tension with sharp subtext, stakes, or a looming risk.", "Tension")}
               ${vibe("atmosphere", "Keep it grounded, warm, and domestic — small shared habits and quiet comfort.", "Domestic")}
               ${vibe("complication", "Drop an unexpected complication, interruption, or comedic misfire to shake up the beat.", "Chaos")}
               ${vibe("pace", "Quiet aftercare beat: check-ins, closeness, grounding details, and emotional breathing room.", "Aftercare")}
               ${offscreenNpc ? vibe("comms", `Have ${esc(offscreenNpc.name)} send a brief, natural in-character text message.`, `Text ${esc(offscreenNpc.name)}`) : ""}
               ${topTimer ? vibe("timer", `Naturally foreshadow or advance the active timer: ${esc(topTimer.label)}.`, "Advance timer") : ""}
             </div>
             <div class="wc-row" style="gap:14px">
               <label class="wc-row wc-mute">At turn <input class="wc-input wc-num-input" id="wc-director-when-input" type="number" min="1" placeholder="next" title="Optional turn number to trigger (blank = next turn)" aria-label="Trigger turn number" /></label>
               <label class="wc-row wc-mute">Lasts <input class="wc-input wc-num-input" id="wc-director-ttl-input" type="number" min="0" max="20" placeholder="1" title="Turns to stay armed (0 = sticky)" aria-label="Turns to stay armed" /></label>
             </div>
             ${state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="repair_turn" type="button" title="Rebuild missing Weft state block from latest reply">${ICONS.refresh} Repair</button>` : ""}
           </div>
         </details>
       </div>`
    : "";

  // 4. Who is in the room
  const highlightCast = [...pv.cast].filter(c => c.pinned || c.presence === "present").slice(0, 4);
  cards.cast = highlightCast.length
    ? `<div class="wc-tile">
         ${sectionHead("In the weave", `<button class="wc-link-btn" data-action="go_tab" data-tab="cast" type="button">All ${pv.cast.length}</button>`)}
         <div class="wc-ledger">
           ${highlightCast
             .map(
               c => `<div class="wc-person">
                 <div class="wc-npc-top">
                   ${swatch(c.id, c.name, c.presence === "present", true)}
                   <div class="wc-npc-id">
                     <div class="wc-npc-name">${esc(c.name)}</div>
                     <div class="wc-npc-sub">${esc(c.mood || c.roles[0] || c.presence)}</div>
                   </div>
                   ${c.presence === "present" ? "" : `<span class="wc-tag">away</span>`}
                 </div>
                 ${meterTrio(c.meters)}
               </div>`,
             )
             .join("")}
         </div>
       </div>`
    : "";

  // 5. Clocks running + lives offscreen
  const duePulse = (state.worldPulse ?? []).slice(0, 2).filter(p => p.kind === "offscreen_npc");
  cards.events = pv.world.activeTimers.length || duePulse.length
    ? `<div class="wc-tile">
         ${sectionHead("Still ticking", `<button class="wc-link-btn" data-action="go_tab" data-tab="world" type="button">World</button>`)}
         <div class="wc-ledger">
           ${pv.world.activeTimers
             .slice(0, 3)
             .map(t => `<div class="wc-ledger-row"><span class="wc-ledger-title">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-tag ${t.remainingTurns <= 1 ? "danger" : "warn"}">${esc(t.remainingTurns)} left</span>` : ""}</div>`)
             .join("")}
           ${duePulse
             .map(p => `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(p.label)}</span><span class="wc-mute">${esc(p.summary)}</span></div><button class="wc-btn xs" data-action="quick_director_note" data-kind="${esc(p.actionKind)}" data-text="${esc(p.actionNote)}" type="button">${esc(p.actionLabel)}</button></div>`)
             .join("")}
         </div>
       </div>`
    : "";

  // 6. Quest deadlines
  cards.quests = state.deadlines.length
    ? `<div class="wc-tile">
         ${sectionHead("Deadlines")}
         <div class="wc-ledger">
           ${state.deadlines
             .map(d => {
               const urgent = d.minutesRemaining !== null && d.minutesRemaining < 60;
               const rem = d.minutesRemaining === null
                 ? d.deadline
                 : d.minutesRemaining < 0
                   ? `Past (${d.deadline})`
                   : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m`;
               return `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(d.objectiveText)}</span><span class="wc-mute">${esc(d.questTitle)}</span></div><span class="wc-tag ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : urgent ? "warn" : ""}">${esc(rem)}</span></div>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  // 7. RPG vitals
  cards.rpg = pv.rpg.hasStatus
    ? `<div class="wc-tile">
         ${sectionHead(
           `${esc(pv.rpg.name ?? "Vitals")} <span class="wc-mono">Lv ${esc(pv.rpg.level ?? "?")}${pv.rpg.rank ? `, ${esc(pv.rpg.rank)}` : ""}</span>`,
           pv.rpg.cash ? `<span class="wc-cash">${esc(pv.rpg.cash.raw)}</span>` : "",
         )}
         <div class="wc-grid-2">
           ${pv.rpg.hp ? meterBar("HP", pv.rpg.hp.current, pv.rpg.hp.maximum ?? pv.rpg.hp.current, "hp") : ""}
           ${pv.rpg.sp ? meterBar("SP", pv.rpg.sp.current, pv.rpg.sp.maximum ?? pv.rpg.sp.current, "sp") : ""}
           ${pv.rpg.mp ? meterBar("MP", pv.rpg.mp.current, pv.rpg.mp.maximum ?? pv.rpg.mp.current, "mp") : ""}
           ${pv.rpg.xp ? meterBar("XP", pv.rpg.xp.current, pv.rpg.xp.maximum ?? 100, "xp") : ""}
         </div>
       </div>`
    : "";

  // 8. Opt-in Choice Mirror (hidden unless enabled in Settings)
  const actions = pv.latestActions;
  cards.actions = actions.length
    ? `<div class="wc-tile">
         ${sectionHead("Choice Mirror", `<span class="wc-mono">${esc(state.config.composerSendMode)}</span>`)}
         <div class="wc-choice-list">
           ${actions
             .map(a => {
               const kindKey = a.source === "story" ? (a.kind ?? "careful").toLowerCase() : a.source;
               const modLabel = a.modifier !== null ? `${a.modifier >= 0 ? "+" : ""}${a.modifier}` : null;
               return `<button class="wc-choice wc-k-${esc(kindKey)}" data-action="tap_choice" data-id="${esc(a.id)}" type="button">
                 <span class="wc-choice-meta"><span class="wc-choice-kind">${esc(a.source === "story" ? (a.kind ?? "choice") : a.source)}</span>${modLabel ? `<span class="wc-tag accent">DC12 ${esc(modLabel)}</span>` : ""}</span>
                 <span class="wc-choice-text">${formatActionText(a.text)}</span>
                 ${a.stakes ? `<span class="wc-choice-foot">${esc(a.stakes)}</span>` : ""}
               </button>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  const orderedKeys = state.config.homeLayout.order.filter(id => !hidden.has(id) && cards[id]);
  const boardGroups = [
    { id: "cast", label: "Cast", keys: ["cast"] },
    { id: "clocks", label: "Clocks", keys: ["events", "quests"] },
    { id: "vitals", label: "Vitals", keys: ["rpg"] },
  ]
    .map(g => ({ ...g, keys: orderedKeys.filter(k => g.keys.includes(k)) }))
    .filter(g => g.keys.length)
    .sort((x, y) => orderedKeys.indexOf(x.keys[0]) - orderedKeys.indexOf(y.keys[0]));
  const boardActive = boardGroups.find(g => g.id === ui?.boardView)?.id ?? boardGroups[0]?.id;
  const boardHtml = boardGroups.length
    ? `<div class="wc-board">${boardGroups.length > 1 ? segmented("board_view", "Scene board", boardActive, boardGroups) : ""}${boardGroups
        .map(g => `<div class="wc-pane" role="tabpanel"${g.id === boardActive ? "" : " hidden"}>${g.keys.map(k => cards[k]).join("")}</div>`)
        .join("")}</div>`
    : "";
  const choicesHtml = orderedKeys.includes("actions") ? cards.actions : "";

  const errorBannerHtml = state.lastError
    ? `<div class="wc-error-banner" role="alert">
         <div class="wc-error-banner-head">
           <span class="wc-tag danger">Decision Error</span>
           <button class="wc-x" data-action="dismiss_last_error" type="button" aria-label="Dismiss error">${ICONS.close}</button>
         </div>
         <div class="wc-error-banner-msg">${esc(state.lastError)}</div>
         <div class="wc-row">
           <button class="wc-btn xs primary" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">Check AI</button>
           <button class="wc-btn xs" data-action="test_decision" type="button">${ICONS.bolt} Retest</button>
         </div>
       </div>`
    : "";

  const logbook = renderLogbook(state, ui, hidden.has("turn_changes"));

  return `${errorBannerHtml}${orderedKeys.includes("scene") ? cards.scene : ""}${directorHtml}${flagsHtml}${choicesHtml}${boardHtml}${logbook}`;
}

/** Looking back: turn changes, recall, recap and save points share one panel. */
function renderLogbook(state: BackendStatePayload, ui: UiLocalState | undefined, hideChanges: boolean): string {
  if (state.chatId === "__preview__") return "";
  const panes: { id: HomeView; label: string; count?: number; html: string }[] = [];

  const ch = state.publicView.lastTurnChanges;
  if (ch && !hideChanges) {
    const msgs = ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded;
    const tags = [
      ch.elapsedMinutes !== null ? `<span class="wc-tag">+${esc(ch.elapsedMinutes)} min</span>` : "",
      ch.castAdded.length ? `<span class="wc-tag ok">+${ch.castAdded.length} cast</span>` : "",
      ch.threadsAdded.length ? `<span class="wc-tag">+${ch.threadsAdded.length} thread</span>` : "",
      ch.timersAdded.length ? `<span class="wc-tag warn">+${ch.timersAdded.length} timer</span>` : "",
      ch.newLore.length ? `<span class="wc-tag">+${ch.newLore.length} lore</span>` : "",
      ch.newDocuments ? `<span class="wc-tag">+${ch.newDocuments} doc</span>` : "",
      ch.newArtifacts ? `<span class="wc-tag">+${ch.newArtifacts} prop</span>` : "",
      ch.newDiceCount ? `<span class="wc-tag accent">${ch.newDiceCount} roll</span>` : "",
      ch.expiredEffects.length ? `<span class="wc-tag warn">${ch.expiredEffects.length} expired</span>` : "",
      msgs > 0 ? `<span class="wc-tag">+${msgs} msg</span>` : "",
    ].join("");
    panes.push({
      id: "changes",
      label: "Changes",
      html: `<div class="wc-mute">What turn ${esc(ch.turn)} added.</div><div class="wc-row">${tags || `<span class="wc-mute">Quiet beat, no state changes.</span>`}</div>`,
    });
  }

  const recall = state.lastRecall;
  if (recall) {
    panes.push({
      id: "recall",
      label: "Recall",
      count: recall.items.length,
      html: recall.items.length
        ? `<div class="wc-ledger">${recall.items
            .map(
              item => `<div class="wc-ledger-row">
                <div class="wc-ledger-main"><span class="wc-ledger-title">${esc(item.label)}</span><span class="wc-mute">${esc(item.text)}</span></div>
                <span class="wc-tag">${esc(item.kind)}, turn ${esc(item.turn)}</span>
              </div>`,
            )
            .join("")}</div>`
        : `<div class="wc-mute">No extra memories needed last turn (${esc(recall.dedupSkipped)} already in context).</div>`,
    });
  }

  const recap = state.previouslyOn;
  if (recap) {
    panes.push({
      id: "recap",
      label: "Previously On&hellip;",
      html: `<div class="wc-story">${esc(recap.headline)}</div>
        <div class="wc-mute">${esc(recap.settingLine)}</div>
        ${recap.presentNames.length ? `<div class="wc-row">${recap.presentNames.map(n => `<span class="wc-tag ok">${esc(n)}</span>`).join("")}</div>` : ""}
        ${recap.chapterSummary ? `<div><div class="wc-label">${esc(recap.chapterSummary.label)}</div><div class="wc-subtle">${esc(recap.chapterSummary.text)}</div></div>` : ""}
        ${recap.meterShifts.length ? `<div><div class="wc-label">Relationship shifts</div>${recap.meterShifts.map(s => `<div class="wc-subtle">${esc(s)}</div>`).join("")}</div>` : ""}
        ${recap.openHooks.length ? `<div><div class="wc-label">Open hooks</div>${recap.openHooks.map(h => `<div class="wc-subtle">${esc(h)}</div>`).join("")}</div>` : ""}
        <div class="wc-row">
          <button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Copy Recap</button>
          <button class="wc-btn ghost xs" data-action="go_tab" data-tab="world" type="button">Full chronicle</button>
        </div>`,
    });
  }

  const bookmarks = state.backups.filter(b => b.kind === "chat" && b.reason.startsWith("Bookmark:"));
  panes.push({
    id: "saves",
    label: "Save Points",
    count: bookmarks.length,
    html: `<div class="wc-nowrap">
        <input class="wc-input" id="wc-bookmark-label" type="text" maxlength="50" placeholder="Before big choice…" aria-label="Bookmark label" />
        <button class="wc-btn primary" data-action="save_bookmark" type="button">Save</button>
      </div>
      ${
        bookmarks.length
          ? `<div class="wc-ledger">${bookmarks
              .slice(0, 5)
              .map(
                b => `<div class="wc-ledger-row">
                  <div class="wc-ledger-main">
                    <span class="wc-ledger-title">${esc(b.reason.replace(/^Bookmark:\s*/i, ""))}</span>
                    <span class="wc-mute">${esc(b.createdAt.slice(0, 16).replace("T", " "))}</span>
                  </div>
                  <button class="wc-btn ghost xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>
                </div>`,
              )
              .join("")}</div>`
          : `<div class="wc-mute">No save points yet. Save one before a risky choice.</div>`
      }
      ${renderFork(state)}`,
  });

  const active = panes.find(p => p.id === ui?.homeView)?.id ?? panes[0].id;
  return `${renderRollback(state)}<details class="wc-fold" data-section="home_logbook"${ui?.openSections.has("home_logbook") ? " open" : ""}><summary><span>Story logbook</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body wc-logbook">
    ${panes.length > 1 ? segmented("home_view", "Story logbook", active, panes) : sectionHead(panes[0].label)}
    ${panes.map(p => `<div class="wc-pane" role="tabpanel"${p.id === active ? "" : " hidden"}>${p.html}</div>`).join("")}
  </div></details>`;
}

type Meters = BackendStatePayload["publicView"]["cast"][number]["meters"];
type Trends = Partial<Record<"bond" | "spark" | "heat", number>>;

/** Bond, Spark and Heat as three threads side by side. */
function meterTrio(meters: Meters, trends?: Trends): string {
  return `<div class="wc-npc-meters">
    ${(["bond", "spark", "heat"] as const)
      .map(k => {
        const label = k[0].toUpperCase() + k.slice(1);
        const value = meters[k]?.value ?? null;
        return `<div class="wc-mini-bar wc-m-${k}">
          <div class="wc-mini-bar-meta"><span>${label}</span><span class="wc-num">${formatTrendBadge(trends?.[k])}${value === null ? "—" : esc(value)}</span></div>
          ${woven(value, 100, k, label)}
        </div>`;
      })
      .join("")}
  </div>`;
}

export function renderCastList(state: BackendStatePayload, ui: UiLocalState): string {
  const q = ui.castSearch.trim().toLowerCase();
  const provisional = new Set(state.provisionalCastIds ?? []);
  const list = state.rawCast.characters
    .filter(c => {
      if (!ui.showProvisional && !q && provisional.has(c.id)) return false;
      if (ui.castFilter === "present" && c.presence !== "present") return false;
      if (ui.castFilter === "offscreen" && c.presence !== "offscreen") return false;
      if (ui.castFilter === "pinned" && !c.pinned) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.aliases.some(a => a.toLowerCase().includes(q)) ||
        c.roles.some(r => r.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (a.presence === "present" ? -1 : 1) - (b.presence === "present" ? -1 : 1));

  if (list.length === 0) {
    return `<div class="wc-tile wc-empty"><div class="wc-story">No one here yet</div><div class="wc-mute">Add a character above, recover the chat, or check Weft&rsquo;s tracker mode.</div></div>`;
  }

  return list
    .map((c, idx) => {
      const revealed = state.config.autoRevealSpoilers || ui.revealedSpoilers.has(c.id);
      const hasPrivate = Boolean(c.secret);
      const dossierKey = `npc_${c.id}`;
      const isOpen = ui.openSections.has(dossierKey) ? " open" : "";
      const lazyCls = idx >= 5 ? " wc-lazy" : "";
      const facts = ([
        [c.presence === "present" ? "Inner voice" : "Last thought", c.thought],
        ["Wants", c.want],
        ["Doing", c.activity],
        ["Wearing", c.outfit],
        ["Calls", c.addresses.map(a => `${a.speaker} → ${a.term}`).join(", ")],
      ] as const).filter(([, v]) => v);

      const tuner = (["bond", "spark", "heat"] as const)
        .map(k => {
          const label = k[0].toUpperCase() + k.slice(1);
          const m = c.meters[k];
          const step = k === "heat" ? 5 : 2;
          const locked = Boolean(c.locks[k]);
          const nudge = (delta: number) =>
            `<button class="wc-step-btn" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="${k}" data-delta="${delta}" type="button" aria-label="${delta > 0 ? "Raise" : "Lower"} ${label} by ${step}">${delta > 0 ? "+" : "−"}</button>`;
          const canNudge = k !== "heat" || Boolean(m);
          return `<div class="wc-tune wc-m-${k}">
            <div class="wc-tune-main">
              <div class="wc-bar-meta"><span class="wc-bar-name">${label}</span><span class="wc-bar-stage">${esc(m?.stage ?? "")}</span></div>
              ${woven(m?.value ?? null, 100, k, label)}
            </div>
            <div class="wc-tune-ctl">
              ${canNudge ? nudge(-step) : ""}
              <span class="wc-tune-val">${m?.value === null || m?.value === undefined ? "—" : esc(m.value)}</span>
              ${canNudge ? nudge(step) : ""}
              <button class="wc-step-btn lock${locked ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="${k}" data-locked="${locked ? "1" : "0"}" type="button" aria-pressed="${locked}" aria-label="${locked ? "Unlock" : "Lock"} ${label}" title="${locked ? "Locked: Weft cannot change it" : "Unlocked"}">${locked ? ICONS.lock : ICONS.unlock}</button>
            </div>
          </div>`;
        })
        .join("");

      return `<details class="wc-cast-card${lazyCls}" data-section="${esc(dossierKey)}"${isOpen}>
        <summary class="wc-npc-summary">
          <div class="wc-npc-top">
            ${swatch(c.id, c.name, c.presence === "present")}
            <div class="wc-npc-id">
              <div class="wc-npc-name">${esc(c.name)}${c.pinned ? ` <span class="wc-pinned" title="Pinned">${ICONS.pin}</span>` : ""}</div>
              <div class="wc-npc-sub">${esc([c.roles[0], c.mood].filter(Boolean).join(" · ") || "Character")}${c.aliases.length ? ` (${esc(c.aliases[0])})` : ""}</div>
            </div>
            <span class="wc-tag ${c.presence === "present" ? "ok" : ""}">${esc(c.presence === "present" ? "here" : "away")}</span>
            <span class="wc-chev">${ICONS.chevDown}</span>
          </div>
          ${meterTrio(c.meters, state.meterTrends?.[c.id])}
        </summary>
        <div class="wc-npc-dossier">
          ${facts.length ? `<dl class="wc-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
          ${
            hasPrivate
              ? `<div class="wc-spoiler">
                   <div class="wc-row-between">
                     <span class="wc-label">Private Notes</span>
                     <button class="wc-btn ghost xs" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                   </div>
                   ${
                     revealed
                       ? `<dl class="wc-facts">${c.secret ? `<dt>Secret</dt><dd>${esc(c.secret)}</dd>` : ""}</dl>`
                       : ""
                   }
                 </div>`
              : ""
          }
          ${worldFold(ui, `npc_tune_${esc(c.id)}`, "Adjust meters", `<div class="wc-tuner">${tuner}</div>`)}
          <div class="wc-row">
            <button class="wc-btn xs" data-action="toggle_char_presence" data-id="${esc(c.id)}" data-presence="${esc(c.presence)}" type="button">${c.presence === "present" ? "Move Away" : "Bring Here"}</button>
            <button class="wc-btn xs${c.pinned ? " active" : ""}" data-action="toggle_pin" data-id="${esc(c.id)}" data-pinned="${c.pinned ? "1" : "0"}" type="button">${ICONS.pin} ${c.pinned ? "Pinned" : "Pin"}</button>
            ${c.locks.presence ? `<button class="wc-btn xs active" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="presence" data-locked="1" type="button" title="Presence is locked — tap to let Weft update it">${ICONS.lock} Presence</button>` : ""}
          </div>
          <details class="wc-recall-run" data-section="npc_manage_${esc(c.id)}"${ui.openSections.has(`npc_manage_${c.id}`) ? " open" : ""}>
            <summary><span>Merge or delete</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
            <div class="wc-stack">
              ${
                state.rawCast.characters.length > 1
                  ? `<div class="wc-nowrap">
                       <select class="wc-select" id="wc-merge-target-${esc(c.id)}" aria-label="Merge ${esc(c.name)} into character">
                         <option value="">Merge into…</option>
                         ${state.rawCast.characters
                           .filter(other => other.id !== c.id)
                           .map(other => `<option value="${esc(other.id)}">${esc(other.name)}${other.roles[0] ? ` (${esc(other.roles[0])})` : ""}</option>`)
                           .join("")}
                       </select>
                       <button class="wc-btn sm" data-action="merge_character" data-id="${esc(c.id)}" type="button">Merge</button>
                     </div>`
                  : ""
              }
              <button class="wc-btn xs${ui.pendingDeleteId === c.id ? " danger" : " ghost"}" style="align-self:flex-start" data-action="delete_character" data-id="${esc(c.id)}" type="button">${ui.pendingDeleteId === c.id ? "Confirm Delete?" : "Delete character"}</button>
            </div>
          </details>
          <div class="wc-mute">Updated turn ${esc(c.lastUpdatedTurn)}${c.lastPresentTurn !== null ? `, last present turn ${esc(c.lastPresentTurn)}` : ""}</div>
        </div>
      </details>`;
    })
    .join("");
}

function renderKnowledge(state: BackendStatePayload, ui: UiLocalState): string {
  const secrets = state.knowledge ?? [];
  const people = state.rawCast.characters.filter(c => !(state.provisionalCastIds ?? []).includes(c.id));
  const importable = people.filter(c => c.secret && !secrets.some(s => s.text === c.secret!.trim()));
  const open = ui.openSections.has("knowledge") || !secrets.length ? " open" : "";
  const rows = secrets
    .map(s => {
      const shown = !s.hidden || state.config.autoRevealSpoilers || ui.revealedSpoilers.has(s.id);
      const chips = [{ id: "__user__", name: "{{user}}", aliases: [] as string[] }, ...people]
        .map(c => {
          const k = stateFor(s, c);
          return `<button class="wc-btn xs${k === "knows" ? " primary" : k ? " active" : " ghost"}" data-action="know_cycle" data-id="${esc(s.id)}" data-character="${esc(c.id)}" type="button">${c.id === "__user__" ? "You" : esc(c.name)}: ${k ?? "unaware"}</button>`;
        })
        .join("");
      return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${((o) => o ? `${esc(o.name)}&rsquo;s secret${shown ? `: ${esc(s.text)}` : " (hidden)"}` : shown ? esc(s.text) : "Hidden secret")(people.find(c => s.id === `sec_auto_${c.id}` || c.secret?.trim().slice(0, 300) === s.text))}</div>
        <div class="wc-row">${chips}</div>
        <div class="wc-row">
          ${s.hidden ? `<button class="wc-btn ghost xs" data-action="know_reveal" data-id="${esc(s.id)}" type="button">${shown ? "Hide" : "Reveal"}</button>` : ""}
          <button class="wc-btn ghost xs" data-action="know_remove" data-id="${esc(s.id)}" type="button">Remove</button>
        </div>
      </div>`;
    })
    .join("");
  const ideas = (state.knowSuggestions ?? [])
    .map(k => {
      const s = secrets.find(x => x.id === k.secretId);
      if (!s) return "";
      const shown = !s.hidden || state.config.autoRevealSpoilers || ui.revealedSpoilers.has(s.id);
      return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${k.name === "{{user}}" ? "You" : esc(k.name)} ${k.state === "knows" ? "may now know" : "may now suspect"}: ${shown ? esc(s.text) : "a hidden secret"}</div>
        <div class="wc-row">
          <button class="wc-btn xs primary" data-action="know_accept" data-id="${esc(k.id)}" type="button">Confirm</button>
          <button class="wc-btn ghost xs" data-action="know_dismiss" data-id="${esc(k.id)}" type="button">Dismiss</button>
        </div>
      </div>`;
    })
    .join("");
  const review = ideas ? `<div class="wc-tile warn-tile">${sectionHead("To confirm")}<div class="wc-ledger">${ideas}</div></div>` : "";
  return `${review}<details class="wc-fold" data-section="knowledge"${open}>
    <summary><span>Who knows what (${secrets.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-mute">Tap a name to switch between unaware, suspects and knows.</div>
      ${worldFold(ui, "know_new", "+ Add a secret", `<div class="wc-nowrap">
        <input class="wc-input" id="wc-secret-text" placeholder="Add a secret…" maxlength="300" aria-label="New secret" />
        <button class="wc-btn sm" data-action="know_add" type="button">Add</button>
      </div>
      ${importable.length ? `<div class="wc-row">${importable.map(c => `<button class="wc-btn ghost xs" data-action="know_import" data-character="${esc(c.id)}" type="button">+ ${esc(c.name)}&rsquo;s secret</button>`).join("")}</div>` : ""}`)}
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No secrets yet. Tracker secrets are added here after a reply, hidden until you reveal them. You can also add your own.</div>`}
    </div>
  </details>`;
}

function renderIntentions(state: BackendStatePayload, ui: UiLocalState): string {
  const on = state.config?.features?.intentions;
  const list = state.intentions ?? [];
  const shown = state.config?.autoRevealSpoilers || ui.revealedSpoilers.has("intentions");
  const rows = [...list]
    .sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)) || b.turn - a.turn)
    .map(i => `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${esc(i.who)}${i.done ? " (done)" : ""}</div>
        <textarea class="wc-textarea" id="wc-int-plan-${esc(i.id)}" data-draft maxlength="200" aria-label="Plan">${esc(i.plan)}</textarea>
        <input class="wc-input" id="wc-int-trigger-${esc(i.id)}" data-draft value="${esc(i.trigger)}" maxlength="120" placeholder="When…" aria-label="Trigger" />
        <div class="wc-row">
          <button class="wc-btn xs primary" data-action="int_save" data-id="${esc(i.id)}" type="button">Save</button>
          <button class="wc-btn ghost xs" data-action="int_toggle" data-id="${esc(i.id)}" type="button">${i.done ? "Reopen" : "Done"}</button>
          <button class="wc-btn ghost xs" data-action="int_remove" data-id="${esc(i.id)}" type="button">Delete</button>
        </div>
      </div>`)
    .join("");
  const failed = state.intentionError ? `<div class="wc-mute">Last write failed: ${esc(state.intentionError)}</div>` : "";
  const body = !list.length
    ? `<div class="wc-mute">No intentions yet.</div>`
    : shown
      ? `<div class="wc-ledger">${rows}</div>`
      : `<button class="wc-btn ghost xs" data-action="know_reveal" data-id="intentions" type="button">Reveal ${list.length} (spoilers)</button>`;
  return `<details class="wc-fold" data-section="intentions"${ui.openSections.has("intentions") ? " open" : ""}>
    <summary><span>NPC intentions (${list.filter(i => !i.done).length} open${list.some(i => i.done) ? `, ${list.filter(i => i.done).length} done` : ""})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-row"><span class="wc-mute">Write them after each reply and update untracked characters (one extra model call)</span>
        <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="intentions"${on ? " checked" : ""} aria-label="Toggle NPC intentions" /></div>
      ${failed}
      ${worldFold(ui, "int_new", "+ Add an intention", `<input class="wc-input" id="wc-int-who" data-draft placeholder="Character" maxlength="60" aria-label="Character" />
        <textarea class="wc-textarea" id="wc-int-plan" data-draft placeholder="Plan" maxlength="200" aria-label="New plan"></textarea>
        <input class="wc-input" id="wc-int-trigger" data-draft placeholder="When…" maxlength="120" aria-label="New trigger" />
        <button class="wc-btn sm" data-action="int_add" type="button">Add</button>`)}
      ${body}
    </div>
  </details>`;
}

function renderPlans(state: BackendStatePayload, ui: UiLocalState): string {
  const arcs = state.plans ?? [];
  const rows = arcs
    .map(a => {
      const shown = state.config?.autoRevealSpoilers || ui.revealedSpoilers.has(a.id);
      const id = esc(a.id);
      const button = (op: string, label: string, kind = "ghost") =>
        `<button class="wc-btn ${kind} xs" data-action="arc_${op}" data-id="${id}" type="button">${label}</button>`;
      const done = a.beats.filter(b => b.state !== "pending").length;
      const head = `<div class="wc-ledger-title">${a.status === "draft" ? "Draft" : done === a.beats.length ? "Finished" : "Active"} &middot; beat ${done} of ${a.beats.length}${shown ? `: ${esc(a.title)}` : ""}</div>`;
      const editor = shown
        ? `<input class="wc-input" id="wc-arc-title-${id}" data-draft value="${esc(a.title)}" maxlength="80" aria-label="Plan title" />
          <textarea class="wc-textarea" id="wc-arc-beats-${id}" data-draft aria-label="Beats, one per line">${esc(a.beats.map(b => b.text).join("\n"))}</textarea>
          <div class="wc-mute">${a.beats.map((b, n) => `${n + 1}. ${b.state}`).join(" &middot; ")}</div>`
        : "";
      return `<div class="wc-ledger-row col">${head}${editor}
        <div class="wc-row">
          <button class="wc-btn ghost xs" data-action="know_reveal" data-id="${id}" type="button">${shown ? "Hide" : "Reveal"}</button>
          ${a.status === "draft" ? button("approve", "Approve", "primary") : done < a.beats.length ? button("planted", "Planted", "primary") + button("skipped", "Skip") : ""}
          ${done ? button("back", "Undo beat") : ""}
          ${shown ? button("save", "Save") : ""}
          ${button("remove", "Delete")}
        </div>
      </div>`;
    })
    .join("");
  return `<details class="wc-fold" data-section="plans"${ui.openSections.has("plans") ? " open" : ""}>
    <summary><span>Story plans (${arcs.filter(a => a.status === "active").length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-mute">The narrator sees only the next beat of approved plans. Tap Planted once it has happened.</div>
      <div class="wc-row"><button class="wc-btn sm" data-action="arc_write" type="button">Draft 3 plans</button></div>
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No plans yet. Drafting uses the writer connection set in Settings.</div>`}
    </div>
  </details>`;
}

function renderGrowth(state: BackendStatePayload, ui: UiLocalState): string {
  const notes = state.growth ?? [];
  const rows = notes
    .map(g => {
      const shown = state.config?.autoRevealSpoilers || ui.revealedSpoilers.has(g.id);
      const id = esc(g.id);
      const button = (op: string, label: string, kind = "ghost") =>
        `<button class="wc-btn ${kind} xs" data-action="grow_${op}" data-id="${id}" type="button">${label}</button>`;
      return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${esc(g.who)} &middot; ${g.status === "draft" ? "Draft" : "Active"}</div>
        ${shown ? `<textarea class="wc-textarea" id="wc-grow-note-${id}" data-draft maxlength="320" aria-label="Growth note">${esc(g.note)}</textarea>
          ${g.quotes.map(q => `<div class="wc-mute">&ldquo;${esc(q)}&rdquo;</div>`).join("")}` : ""}
        <div class="wc-row">
          <button class="wc-btn ghost xs" data-action="know_reveal" data-id="${id}" type="button">${shown ? "Hide" : "Reveal"}</button>
          ${g.status === "draft" ? button("approve", "Approve", "primary") : ""}
          ${shown ? button("save", "Save") : ""}
          ${button("remove", "Delete")}
        </div>
      </div>`;
    })
    .join("");
  return `<details class="wc-fold" data-section="growth"${ui.openSections.has("growth") ? " open" : ""}>
    <summary><span>Character growth (${notes.filter(g => g.status === "active").length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-mute">Approved notes reach the narrator while that character is present.</div>
      <div class="wc-row"><button class="wc-btn sm" data-action="grow_write" type="button">Review growth</button></div>
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No notes yet. Run this after a good stretch of story.</div>`}
    </div>
  </details>`;
}

function renderAutopilot(state: BackendStatePayload, ui: UiLocalState): string {
  const log = state.autoLog ?? [];
  if (!log.length && !state.config?.features?.autopilot) return "";
  const rows = [...log]
    .reverse()
    .map(e => {
      // Labels stay free of spoilers
      const what =
        e.kind === "plan" ? "Started a story plan"
        : e.kind === "beat" ? (e.state === "planted" ? "Marked a beat planted" : "Skipped a stale beat")
        : e.kind === "growth" ? `Updated ${esc(e.who)}’s growth note`
        : e.kind === "knows" ? `Noted that ${e.name === "{{user}}" ? "you" : esc(e.name)} ${e.state === "knows" ? "learned" : "suspects"} a secret`
        : e.kind === "resolved" ? `Closed a ${e.itemKind}`
        : "Caught up lagging threads";
      return `<div class="wc-ledger-row"><span class="wc-mute">Turn ${esc(e.source.turn)} &middot; ${what}</span>
        <button class="wc-btn ghost xs" data-action="auto_undo" data-id="${esc(e.id)}" type="button">Undo</button></div>`;
    })
    .join("");
  return `<details class="wc-fold" data-section="autopilot"${ui.openSections.has("autopilot") ? " open" : ""}>
    <summary><span>Autopilot activity (${log.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">Nothing yet.</div>`}</div>
  </details>`;
}

export function renderThreads(state: BackendStatePayload, ui: UiLocalState): string {
  if (!state.rawCast.characters.length) {
    return `<div class="wc-tile wc-empty"><div class="wc-story">Nothing in the ledger yet</div><div class="wc-mute">They appear once the story has a cast.</div></div>`;
  }
  return `
    ${renderKnowledge(state, ui)}
    ${renderIntentions(state, ui)}
    ${renderAutopilot(state, ui)}
    ${renderPlans(state, ui)}
    ${renderGrowth(state, ui)}
    ${renderPromises(state, ui.openSections.has("promises") || !state.promises?.length, ui.openSections.has("promise_new"))}
    ${renderFraying(state, state.publicView.turn, ui.openSections.has("fraying"))}
    ${renderPages(state, ui)}
    ${renderCloth(state, ui.openSections.has("cloth"))}`;
}

export function renderCast(state: BackendStatePayload, ui: UiLocalState): string {
  const provisional = new Set(state.provisionalCastIds ?? []);
  const all = state.rawCast.characters.filter(c => ui.showProvisional || !provisional.has(c.id));
  const hiddenProvCount = provisional.size;
  const presentCount = all.filter(c => c.presence === "present").length;
  const offCount = all.filter(c => c.presence === "offscreen").length;
  const pinCount = all.filter(c => c.pinned).length;
  const addOpen = ui.openSections.has("cast_add") ? " open" : "";
  const dismissedDups = ui.dismissedDuplicateIds ?? new Set<string>();
  const dupHints = (state.duplicateHints ?? []).filter(d => !dismissedDups.has(d.id));
  const dupBannerHtml = dupHints.length
    ? `<div class="wc-tile warn-tile">
                  <div class="wc-ledger">
           ${dupHints
             .map(
               d => `<div class="wc-ledger-row col">
                 <div class="wc-row-between">
                   <span class="wc-ledger-title">${esc(d.sourceName)} &rarr; ${esc(d.targetName)}</span>
                   <span class="wc-tag">${esc(d.reason)}</span>
                 </div>
                 <div class="wc-row">
                   <button class="wc-btn xs primary" data-action="merge_duplicate_hint" data-source="${esc(d.sourceId)}" data-target="${esc(d.targetId)}" type="button">Merge</button>
                   <button class="wc-btn ghost xs" data-action="dismiss_duplicate_hint" data-id="${esc(d.id)}" type="button">Not same</button>
                 </div>
               </div>`,
             )
             .join("")}
         </div>
       </div>`
    : "";

  return `
    <div class="wc-sticky-tools">
      <div class="wc-search-wrap">
        <span class="wc-search-ico">${ICONS.search}</span>
        <input class="wc-input" data-bind="castSearch" type="search" placeholder="Search cast, alias, role…" value="${esc(ui.castSearch)}" aria-label="Search cast" />
      </div>
      <div class="wc-tabs" role="tablist" aria-label="Filter cast">
        ${([
          ["all", "All", all.length],
          ["present", "Here", presentCount],
          ["offscreen", "Away", offCount],
          ["pinned", "Pinned", pinCount],
        ] as [CastFilter, string, number][])
          .map(
            ([id, label, count]) =>
              `<button class="wc-tab${ui.castFilter === id ? " active" : ""}" data-action="cast_filter" data-filter="${id}" type="button" aria-pressed="${ui.castFilter === id ? "true" : "false"}">${label} <span class="wc-tab-n">${count}</span></button>`,
          )
          .join("")}
      </div>
    </div>
    ${dupBannerHtml ? worldFold(ui, "cast_dups", "Possible Duplicates", dupBannerHtml, dupHints.length) : ""}
    <div class="wc-list-stack" data-list="cast">${renderCastList(state, ui)}</div>
      ${
        hiddenProvCount > 0
          ? `<div class="wc-row-between">
               <span class="wc-mute">${hiddenProvCount} provisional mention${hiddenProvCount > 1 ? "s" : ""}</span>
               <button class="wc-link-btn" data-action="toggle_show_provisional" type="button">${ui.showProvisional ? "Hide" : "Show"}</button>
             </div>`
          : ""
      }
    <details class="wc-fold" data-section="cast_add"${addOpen}>
      <summary><span>${ICONS.plus} Add Character</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body">
        <div class="wc-grid-2-resp">
          <input class="wc-input" id="wc-add-npc-name" placeholder="Name" aria-label="Character name" />
          <input class="wc-input" id="wc-add-npc-role" placeholder="Role (optional)" aria-label="Character role" />
        </div>
        <button class="wc-btn primary sm" data-action="add_character" type="button">Add to Cast</button>
      </div>
    </details>
  `;
}

function worldFold(ui: UiLocalState, id: string, title: string, body: string, count?: number): string {
  return `<details class="wc-fold" data-section="${id}"${ui.openSections.has(id.replaceAll("&amp;", "&")) ? " open" : ""}><summary><span>${title}${count ? ` <span class="wc-count">${count}</span>` : ""}</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">${body}</div></details>`;
}

export function renderWorld(state: BackendStatePayload, ui: UiLocalState): string {
  const w = state.rawWorld;
  const view: WorldView = ui.worldView ?? "open";
  const pane = (id: WorldView, html: string) => `<div class="wc-pane-stack" role="tabpanel"${view === id ? "" : " hidden"}>${html}</div>`;
  const dismissedRes = ui.dismissedResolvedIds ?? new Set<string>();
  const resolvedSuggestions = (state.resolvedSuggestions ?? []).filter(s => !dismissedRes.has(s.id));
  const resolvedBannerHtml = resolvedSuggestions.length
    ? `<div class="wc-tile warn-tile">
                  <div class="wc-ledger">
           ${resolvedSuggestions
             .map(
               s => `<div class="wc-ledger-row col">
                 <div class="wc-row-between">
                   <span class="wc-ledger-title">${esc(s.label)}</span>
                   <span class="wc-tag">${esc(s.kind)}</span>
                 </div>
                 <span class="wc-mute">${esc(s.chapterLabel)}: &ldquo;${esc(s.evidence)}&rdquo;</span>
                 <div class="wc-row">
                   <button class="wc-btn xs primary" data-action="${s.kind === "timer" ? "set_timer_status" : "set_thread_status"}" data-id="${esc(s.targetId)}" data-status="resolved" type="button">Mark resolved</button>
                   <button class="wc-btn ghost xs" data-action="dismiss_resolved_suggestion" data-id="${esc(s.id)}" type="button">Dismiss</button>
                 </div>
               </div>`,
             )
             .join("")}
         </div>
       </div>`
    : "";

  const locks = [
    w.locks?.arc ? `<button class="wc-btn ghost xs" data-action="unlock_world_lock" data-key="arc" type="button" title="Arc is locked to your manual pick — tap to let Weft update it">${ICONS.lock} Arc locked</button>` : "",
    w.locks?.phase ? `<button class="wc-btn ghost xs" data-action="unlock_world_lock" data-key="phase" type="button" title="Scene phase is locked to your manual pick — tap to let Weft update it">${ICONS.lock} Scene locked</button>` : "",
  ].join("");

  const cloth = sceneCloth({
    clock: w.clock?.raw ?? null,
    minuteOfDay: w.clock?.minuteOfDay ?? null,
    place: w.place?.raw ?? "No location tracked",
    weather: w.weather ?? null,
    temperatureC: null,
    arc: w.arc,
    phase: w.phase ?? "Early Simmer",
    footer: locks ? `<div class="wc-row wc-locks">${locks}</div>` : "",
    setting: state.placeSetting,
    seasonal: state.config?.features?.seasonalSky,
  });

  const headerStyle = w.place?.raw
    ? `<div class="wc-nowrap">
        <span class="wc-mute">Header for this place</span>
        <select class="wc-select" data-action="set_place_setting" aria-label="Header style for this place">
          ${[["", "Auto"], ["outdoor", "Outdoors"], ["indoor", "Indoors"], ["enclosed", "No sky"]]
            .map(([v, label]) => `<option value="${v}"${(state.placeOverride ?? "") === v ? " selected" : ""}>${label}</option>`)
            .join("")}
        </select>
      </div>`
    : "";

  const pulseHtml =
    (state.worldPulse?.length ?? 0) > 0 || state.lastWorldTick
      ? `<div class="wc-tile">
           ${sectionHead("World Pulse", `<span class="wc-tag ${state.config.features.worldTick ? "ok" : ""}">${state.config.features.worldTick ? (state.lastWorldTick ? `turn ${esc(state.lastWorldTick.turn)}` : "Live") : "Off"}</span>`)}
           ${
             state.worldPulse && state.worldPulse.length
               ? `<div class="wc-ledger">
                    ${state.worldPulse
                      .slice(0, 5)
                      .map(
                        item => `<div class="wc-ledger-row">
                          <div class="wc-ledger-main">
                            <span class="wc-ledger-title">${esc(item.label)} <span class="wc-tag ${item.urgent ? "warn" : ""}">${esc(item.kind === "timer_due" ? "Timer" : item.kind === "seed_ripe" ? `Seed ${item.staleTurns}t` : `Away ${item.staleTurns}t`)}</span></span>
                            <span class="wc-mute">${esc(item.summary)}</span>
                          </div>
                          <button class="wc-btn xs" data-action="quick_director_note" data-kind="${esc(item.actionKind)}" data-text="${esc(item.actionNote)}" type="button">${esc(item.actionLabel)}</button>
                        </div>`,
                      )
                      .join("")}
                  </div>`
               : `<div class="wc-mute">No offscreen ripples due right now.</div>`
           }
           ${
             state.lastWorldTick
               ? `<div class="wc-mute">Last tick turn ${esc(state.lastWorldTick.turn)}${state.lastWorldTick.npcLivesActive ? ", npc_lives" : ""}${state.lastWorldTick.timeskipTriggered ? ", skip" : ""}: ${esc(state.lastWorldTick.items.map(i => i.label).join(", "))}</div>`
               : ""
           }
         </div>`
      : "";

  const threadRow = (t: (typeof w.threads)[number]) => `<div class="wc-ledger-row wc-thread ${t.status !== "active" ? "tied" : t.activeInLatest ? "live" : "held"}">
                   <div class="wc-ledger-main">
                     <span class="wc-ledger-title">${esc(t.text)}</span>
                     ${t.status === "active" && !t.activeInLatest ? `<span class="wc-mute">held since turn ${esc(t.lastSeenTurn)}</span>` : ""}
                   </div>
                   <button class="wc-btn ghost xs" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                 </div>`;
  const timerRow = (t: (typeof w.timers)[number]) => `<div class="wc-ledger-row">
                   <div class="wc-ledger-main">
                     <span class="wc-ledger-title">${esc(t.label)}</span>
                     ${t.detail ? `<span class="wc-mute">${esc(t.detail)}</span>` : ""}
                   </div>
                   <div class="wc-row wc-rigid">
                     <span class="wc-tag ${t.status === "active" ? (t.remainingTurns !== null && t.remainingTurns <= 1 ? "danger" : "warn") : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)} left` : esc(t.status)}</span>
                     <button class="wc-btn ghost xs" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Done" : "Open"}</button>
                   </div>
                 </div>`;
  const seedRow = (s: (typeof w.seeds)[number]) => `<div class="wc-ledger-row">
                   <div class="wc-ledger-main">
                     <span class="wc-ledger-title">${esc(s.label)}</span>
                     ${s.detail ? `<span class="wc-mute">${esc(s.detail)}</span>` : ""}
                   </div>
                   <span class="wc-tag">${s.ageTurns !== null ? `seed, ${esc(s.ageTurns)} old` : "seed"}</span>
                 </div>`;
  const ledger = (rows: string[]) => `<div class="wc-ledger">${rows.join("")}</div>`;
  const liveThreads = w.threads.filter(t => t.status === "active");
  const doneThreads = w.threads.filter(t => t.status !== "active");
  const liveTimers = w.timers.filter(t => t.status === "active");
  const doneTimers = w.timers.filter(t => t.status !== "active");

  const threadsHtml = `<div class="wc-tile">
    ${sectionHead("Plot Threads", state.laggingCount > 0 && state.capabilities.generation
        ? `<button class="wc-btn ghost xs" data-action="catchup_threads" type="button">Catch-Up (${state.laggingCount})</button>`
        : "")}
    ${liveThreads.length ? ledger(liveThreads.map(threadRow)) : `<div class="wc-mute">No open threads.</div>`}
  </div>
  ${worldFold(ui, "world_add_thread", "+ Add thread", `    <div class="wc-nowrap">
      <input class="wc-input" id="wc-add-thread-text" placeholder="Add plot thread…" aria-label="New thread" />
      <button class="wc-btn" data-action="add_thread" type="button">Add</button>
    </div>`)}
  ${doneThreads.length ? worldFold(ui, "world_done_threads", "Resolved threads", ledger(doneThreads.map(threadRow)), doneThreads.length) : ""}`;

  const timersHtml = `<div class="wc-tile">
    ${sectionHead("Timers")}
    ${liveTimers.length ? ledger(liveTimers.map(timerRow)) : `<div class="wc-mute">No running timers.</div>`}
  </div>
  ${worldFold(ui, "world_add_timer", "+ Add timer", `    <div class="wc-nowrap">
      <input class="wc-input" id="wc-add-timer-label" placeholder="Timer label…" aria-label="Timer label" />
      <input class="wc-input wc-turns" id="wc-add-timer-turns" type="number" min="0" placeholder="Turns" aria-label="Turns remaining" />
      <button class="wc-btn" data-action="add_timer" type="button">Add</button>
    </div>`)}
  ${w.seeds.length ? worldFold(ui, "world_seeds", "Seeds", `${w.seeds.filter(s => s.status === "active").length >= 2 && state.capabilities.generation
        ? `<button class="wc-btn ghost xs" data-action="tidy_memory" data-scope="seeds" type="button">Tidy</button>`
        : ""}${ledger(w.seeds.map(seedRow))}`, w.seeds.length) : ""}
  ${doneTimers.length ? worldFold(ui, "world_done_timers", "Finished timers", ledger(doneTimers.map(timerRow)), doneTimers.length) : ""}`;

  const chronicleHtml = state.meterHistory && state.meterHistory.length
    ? `<div class="wc-tile">
         ${sectionHead("Relationship Chronicle", state.previouslyOn ? `<button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Recap</button>` : "")}
         <div class="wc-ledger">
           ${state.meterHistory
             .slice(0, 14)
             .map(entry => {
               const positive = entry.delta !== null && entry.delta > 0;
               const negative = entry.delta !== null && entry.delta < 0;
               const cls = positive ? "ok" : negative ? "danger" : "";
               const deltaLabel =
                 entry.delta === null
                   ? `= ${entry.after}`
                   : `${entry.delta > 0 ? "+" : ""}${entry.delta} → ${entry.after}`;
               return `<div class="wc-ledger-row">
                 <div class="wc-ledger-main">
                   <span class="wc-ledger-title">${esc(entry.characterName)}, <span style="text-transform:capitalize">${esc(entry.meter)}</span>${entry.milestone ? ` <span class="wc-tag accent">Milestone</span>` : ""}</span>
                   <span class="wc-mute">turn ${esc(entry.turn)}, ${esc(entry.source)}${entry.stageChanged ? `, now ${esc(entry.stage)}` : ""}</span>
                 </div>
                 <span class="wc-tag ${cls}">${esc(deltaLabel)}</span>
               </div>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  const timelineHtml = w.timeline.length
    ? `<div class="wc-tile">
         ${sectionHead("Timeline")}
         <div class="wc-timeline">
           ${[...w.timeline].reverse().slice(0, 15).map(e => `<div class="wc-tl-item ${e.kind === "timeskip" ? "timeskip" : ""}">
             <div class="wc-row-between"><span class="wc-ledger-title">${esc(e.place ?? e.kind)}</span><span class="wc-mute">${esc(e.clockText ?? "")}</span></div>
             ${e.summary ? `<div class="wc-subtle">${esc(e.summary)}</div>` : ""}
             <div class="wc-mute">turn ${esc(e.turn)}, ${esc(e.kind)}${e.elapsedMinutes !== null ? `, +${esc(e.elapsedMinutes)} min` : ""}</div>
           </div>`).join("")}
         </div>
       </div>`
    : "";

  const setSceneHtml = `
    <div class="wc-tile">
      ${sectionHead("Timeskip", `<span class="wc-mute">goes to your composer</span>`)}
      <div class="wc-chip-row wrap">
        ${["15 minutes", "1 hour", "3 hours", "next morning", "next day"]
          .map(span => `<button class="wc-chip" data-action="preset_timeskip" data-span="${span}" type="button">+ ${span}</button>`)
          .join("")}
      </div>
      <div class="wc-grid-2-resp">
        <input class="wc-input" data-bind="timeskipSpan" placeholder="Span, e.g. 2 hours" value="${esc(ui.timeskipSpan)}" aria-label="Timeskip duration" />
        <input class="wc-input" data-bind="timeskipActivity" placeholder="Activity (optional)" value="${esc(ui.timeskipActivity)}" aria-label="Timeskip activity" />
      </div>
      <button class="wc-btn" data-action="insert_timeskip" type="button">Insert [Skip: …]</button>
    </div>
    ${worldFold(ui, "world_phase", "Scene phase", `
      <div class="wc-chip-row wrap">
        ${PHASES.map(p => `<button class="wc-chip${w.phase === p ? " active" : ""}" data-action="set_world_phase_btn" data-phase="${p}" type="button">${p}</button>`).join("")}
      </div>
      <div class="wc-mute">Tap a knot on the thread above to move the story arc.</div>`)}
    ${worldFold(ui, "world_edit", "Edit Clock, Place &amp; Weather", `
      <input class="wc-input" id="wc-edit-clock" placeholder="Monday, 14 Oct, 19:30" value="${esc(w.clock?.raw ?? "")}" aria-label="Scene clock" />
      <input class="wc-input" id="wc-edit-place" placeholder="Marine Drive | Rainy pier" value="${esc(w.place?.raw ?? "")}" aria-label="Scene location" />
      <input class="wc-input" id="wc-edit-weather" placeholder="Light mist, 24°C" value="${esc(w.weather ?? "")}" aria-label="Scene weather" />
      <button class="wc-btn primary" data-action="save_world_scene" type="button">Save &amp; Lock</button>`)}
  `;


  return `
    ${cloth}
    ${headerStyle}
    ${segmented("world_view", "World views", view, [
      { id: "open", label: "Threads", count: liveThreads.length },
      { id: "timers", label: "Timers", count: liveTimers.length },
      { id: "history", label: "History" },
      { id: "set", label: "Scene" },
    ])}
    ${pane("open", `${resolvedBannerHtml ? worldFold(ui, "world_resolved", "Looks Resolved in LumiBooks", resolvedBannerHtml, resolvedSuggestions.length) : ""}${threadsHtml}`)}
    ${pane("timers", `${timersHtml}${pulseHtml ? worldFold(ui, "world_pulse", "World Pulse", pulseHtml, state.worldPulse?.length) : ""}`)}
    ${pane("history", chronicleHtml || timelineHtml ? `${timelineHtml}${chronicleHtml ? worldFold(ui, "world_chronicle", "Relationship Chronicle", chronicleHtml) : ""}` : `<div class="wc-tile wc-empty"><div class="wc-story">Nothing woven yet</div><div class="wc-mute">Scenes and relationship shifts collect here as you play.</div></div>`)}
    ${pane("set", setSceneHtml)}
  `;
}

export function renderCodexList(state: BackendStatePayload, ui: UiLocalState): string {
  const q = ui.codexSearch.trim().toLowerCase();
  const r = state.rawRpg;
  const cx = state.rawCodex;
  const cm = state.rawComms;

  if (ui.codexTab === "inventory") {
    const items = r.inventory.filter(i => !q || i.name.toLowerCase().includes(q));
    const discs = r.discoveries.filter(d => !q || d.name.toLowerCase().includes(q));
    return `
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">Inventory</span>${r.cash ? `<span class="wc-mono" style="color:var(--wc-ok)">${esc(r.cash.raw)}</span>` : `<span class="wc-mono wc-mute">${items.length}</span>`}</div>
        ${items.length ? `<div class="wc-ledger">${items.map(i => `<div class="wc-ledger-row"><span class="wc-ledger-title">${esc(i.name)}${i.quantity && i.quantity > 1 ? ` <span class="wc-mono wc-mute">×${esc(i.quantity)}</span>` : ""}</span><span class="wc-tag ${rarityClass(i.rarity)}">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("")}</div>` : `<div class="wc-mute">No bag items tracked yet.</div>`}
      </div>
      <details class="wc-fold" data-section="cx_disc"${ui.openSections.has('cx_disc') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Discoveries</span><span class="wc-mono wc-mute">${discs.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        ${discs.length ? `<div class="wc-ledger">${discs.map(d => `<div class="wc-ledger-row wc-lazy"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(d.name)}</span>${d.description ? `<span class="wc-mute">${esc(d.description)}</span>` : ""}</div><span class="wc-tag">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>`).join("")}</div>` : `<div class="wc-mute">No item cards discovered yet.</div>`}</div></details>
    `;
  }

  if (ui.codexTab === "quests") {
    const quests = r.quests.filter(qu => !q || qu.title.toLowerCase().includes(q));
    return quests.length
      ? quests
          .map(
            qu => `<details class="wc-fold" data-section="quest_${esc(qu.title)}"${ui.openSections.has(`quest_${qu.title}`) ? " open" : ""}><summary><span class="wc-row"><span class="wc-title">${esc(qu.title)}</span><span class="wc-tag ${qu.status === "done" ? "ok" : qu.status === "failed" ? "danger" : "accent"}">${esc(qu.status ?? "active")}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
              <div class="wc-stack" style="gap:4px">
                ${qu.objectives.map(o => `<div class="wc-subtle" style="display:flex;gap:7px;align-items:flex-start"><span class="wc-mono" style="color:${o.completed ? "var(--wc-ok)" : "var(--wc-text-mute)"}">${o.completed ? "✓" : "○"}</span><span>${esc(o.text)}${o.deadline ? ` <span class="wc-tag warn">by ${esc(o.deadline)}</span>` : ""}</span></div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-mute"><strong style="color:var(--wc-ok)">Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-mute"><strong style="color:var(--wc-danger)">Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}</div></details>`,
          )
          .join("")
      : `<div class="wc-tile wc-empty">No quests tracked yet.</div>`;
  }

  if (ui.codexTab === "rpg") {
    return `
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">${esc(r.name ?? "Attributes")}</span><span class="wc-tag accent">Pts ${esc(r.points ?? 0)}</span></div>
        <div class="wc-grid-3">
          ${(["str", "dex", "int", "cha", "con", "wis"] as const)
            .map(k => {
              const v = r.stats[k];
              const mod = v !== null ? attributeModifier(v) : null;
              return `<div class="wc-stat-box"><div class="wc-stat-label">${k}</div><div class="wc-stat-val">${esc(v ?? "—")}</div><div class="wc-stat-sub">${mod !== null ? `${mod >= 0 ? "+" : ""}${mod}` : "—"}</div></div>`;
            })
            .join("")}
        </div>
        ${r.effects.length ? `<div class="wc-row">${r.effects.map(e => `<span class="wc-tag warn">${esc(e.name)}${e.durationMinutes !== null ? ` · ${esc(e.durationMinutes)}m` : ""}</span>`).join("")}</div>` : ""}
      </div>
      <details class="wc-fold" data-section="cx_gear"${ui.openSections.has('cx_gear') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Equipment &amp; Skills</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-ledger">
          <div class="wc-ledger-row"><span class="wc-mute">Weapons</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.weapons.map(w => w.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Armor</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.armor.map(a => a.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Accessories</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.accessories.map(a => a.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Skills</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.skills.join(", ") || "—")}</span></div>
        </div></div></details>
      <details class="wc-fold" data-section="cx_dice"${ui.openSections.has('cx_dice') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Dice History</span><span class="wc-mono wc-mute">${r.diceHistory.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        ${r.diceHistory.length ? `<div class="wc-ledger">${[...r.diceHistory].reverse().slice(0, 15).map(d => `<div class="wc-ledger-row wc-lazy"><div class="wc-ledger-main"><span class="wc-ledger-title">T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</span><span class="wc-mute">${esc(d.action ?? "")}${d.dc !== null ? ` vs DC ${esc(d.dc)}` : ""}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</span></div><span class="wc-tag ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : d.natural === "fumble" ? "danger" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? (d.modifier >= 0 ? `+${d.modifier}` : d.modifier) : ""} = ${esc(d.total ?? "?")}</span></div>`).join("")}</div>` : `<div class="wc-mute">No dice rolls recorded yet.</div>`}</div></details>
    `;
  }

  if (ui.codexTab === "lore") {
    const lore = cx.lore.filter(l => !q || l.key.includes(q) || (l.definition ?? "").toLowerCase().includes(q));
    const parsedCodex = (state.worldBookCatalog?.parsedCodex ?? []).filter(
      e =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        (e.summary ?? "").toLowerCase().includes(q) ||
        e.facts.some(f => f.value.toLowerCase().includes(q)),
    );
    const weftLoreHtml = lore.length
      ? `<div class="wc-tile">
          ${
            cx.lore.length >= 2 && state.capabilities.generation
              ? `<div class="wc-head"><span class="wc-eyebrow">Lore Glossary</span><button class="wc-btn ghost xs" data-action="tidy_memory" data-scope="lore" type="button">Tidy Duplicates</button></div>`
              : ""
          }
          <div class="wc-ledger">${lore
          .map(
            (l, i) => `<div class="wc-ledger-row${i >= 6 ? " wc-lazy" : ""}">
              <div class="wc-ledger-main">
                <span class="wc-ledger-title">${esc(l.term)}</span>
                <span class="wc-subtle">${esc(l.definition ?? "Mentioned without definition.")}</span>
                ${l.alternatives.length ? `<span class="wc-mute">Also: ${esc(l.alternatives.join(" | "))}</span>` : ""}
              </div>
              <span class="wc-mono wc-mute">${esc(l.mentions)}×</span>
            </div>`,
          )
          .join("")}</div></div>`
      : "";
    const lumiCodexHtml = parsedCodex.length
      ? `<details class="wc-fold" data-section="cx_lumi"${ui.openSections.has('cx_lumi') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">From LumiBooks Codex</span>
            <span class="wc-tag ok">${esc(parsedCodex.length)} read-only</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
          <div class="wc-ledger">${parsedCodex
            .map(entry => {
              const revealed = ui.revealedSpoilers.has(`wb_codex_${entry.id}`);
              const visibleFacts = entry.facts.filter(f => !f.spoiler || revealed);
              const hiddenCount = entry.facts.filter(f => f.spoiler).length;
              return `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px">
                <div class="wc-row-between">
                  <span class="wc-ledger-title">${esc(entry.title)}</span>
                  <span class="wc-tag">${esc(entry.category)}</span>
                </div>
                ${entry.summary ? `<span class="wc-subtle">${esc(entry.summary)}</span>` : ""}
                ${visibleFacts
                  .map(f => `<div class="wc-mono wc-mute"><strong style="color:var(--wc-text-dim)">${esc(f.label)}:</strong> ${esc(f.value)}</div>`)
                  .join("")}
                ${
                  hiddenCount > 0 && !revealed
                    ? `<button class="wc-link-btn" style="align-self:flex-start" data-action="toggle_spoiler" data-id="wb_codex_${esc(entry.id)}" type="button">Reveal ${hiddenCount} secret field${hiddenCount === 1 ? "" : "s"}</button>`
                    : ""
                }
              </div>`;
            })
            .join("")}</div></div></details>`
      : "";
    return weftLoreHtml || lumiCodexHtml
      ? `${weftLoreHtml}${lumiCodexHtml}`
      : `<div class="wc-tile wc-empty">No lore entries yet.</div>`;
  }

  if (ui.codexTab === "docs") {
    const docs = cx.documents.filter(d => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter(a => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    if (!docs.length && !arts.length) return `<div class="wc-tile wc-empty">No documents or artifacts archived yet.</div>`;
    return [
      ...docs.map(d => `<details class="wc-fold" data-section="doc_${esc(d.title ?? d.kind)}"${ui.openSections.has(`doc_${d.title ?? d.kind}`) ? " open" : ""}><summary><span class="wc-row"><span class="wc-title">${esc(d.title ?? d.kind)}</span><span class="wc-tag accent">${esc(d.kind)}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body"><pre class="wc-pre">${esc(d.content)}</pre></div></details>`),
      ...arts.map(a => `<details class="wc-fold" data-section="art_${esc(a.title ?? a.kind)}"${ui.openSections.has(`art_${a.title ?? a.kind}`) ? " open" : ""}><summary><span class="wc-row"><span class="wc-title">${esc(a.title ?? a.kind)}</span><span class="wc-tag">${esc(a.kind)}${a.containsMarkup ? " · inert" : ""}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">${a.sender ? `<div class="wc-mute">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div></details>`),
    ].join("");
  }

  return `
    <details class="wc-fold" data-section="cx_phone"${ui.openSections.has('cx_phone') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Phone Threads</span><span class="wc-mono wc-mute">${cm.phoneThreads.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
      ${cm.phoneThreads.length ? `<div class="wc-ledger">${cm.phoneThreads.map(t => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px"><div class="wc-row-between"><span class="wc-ledger-title">${esc(t.contact)}</span><span class="wc-mono wc-mute">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</span></div>${t.messages.slice(-4).map(m => `<div class="wc-subtle"><span class="wc-mono wc-mute">${esc(m.direction)} ${esc(m.time ?? "")}</span> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-mute">No phone messages archived.</div>`}</div></details>
    <details class="wc-fold" data-section="cx_discord"${ui.openSections.has('cx_discord') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Discord</span><span class="wc-mono wc-mute">${cm.discordChannels.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
      ${cm.discordChannels.length ? `<div class="wc-ledger">${cm.discordChannels.map(ch => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px"><div class="wc-row-between"><span class="wc-ledger-title">#${esc(ch.name)}</span><span class="wc-mono wc-mute">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} on` : ""}</span></div>${ch.messages.slice(-4).map(m => `<div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-mute">No Discord channels archived.</div>`}</div></details>
    <details class="wc-fold" data-section="cx_twitter"${ui.openSections.has('cx_twitter') ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Twitter</span><span class="wc-mono wc-mute">${cm.twitterPosts.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
      ${cm.twitterPosts.length ? `<div class="wc-ledger">${cm.twitterPosts.map(p => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:3px"><div class="wc-ledger-title">${esc(p.author ?? "")} <span class="wc-mono wc-mute">${esc(p.handle ?? "")}</span></div><div class="wc-subtle" style="color:var(--wc-text)">${esc(p.text)}</div><div class="wc-mono wc-mute">${esc(p.metrics ?? "")} · ${p.replies.length} replies</div></div>`).join("")}</div>` : `<div class="wc-mute">No Twitter posts archived.</div>`}</div></details>
  `;
}

export function renderCodex(state: BackendStatePayload, ui: UiLocalState): string {
  const counts: Record<CodexSubTab, number> = {
    inventory: state.rawRpg.inventory.length + state.rawRpg.discoveries.length,
    quests: state.rawRpg.quests.length,
    rpg: state.rawRpg.diceHistory.length,
    lore: state.rawCodex.lore.length,
    docs: state.rawCodex.documents.length + state.rawCodex.artifacts.length,
    comms:
      state.rawComms.phoneThreads.length +
      state.rawComms.discordChannels.length +
      state.rawComms.twitterPosts.length,
  };
  const subTabs: { id: CodexSubTab; label: string }[] = [
    { id: "inventory", label: "Bag" },
    { id: "quests", label: "Quests" },
    { id: "rpg", label: "RPG" },
    { id: "lore", label: "Lore" },
    { id: "docs", label: "Docs" },
    { id: "comms", label: "Comms" },
  ];

  return `
    <div class="wc-sticky-tools">
      <div class="wc-search-wrap">
        <span class="wc-search-ico">${ICONS.search}</span>
        <input class="wc-input" data-bind="codexSearch" type="search" placeholder="Search codex…" value="${esc(ui.codexSearch)}" aria-label="Search codex" />
      </div>
      <div class="wc-tabs" role="tablist" aria-label="Codex sections">
        ${subTabs
          .map(
            t => `<button class="wc-tab${ui.codexTab === t.id ? " active" : ""}" data-action="codex_tab" data-sub="${t.id}" type="button" aria-selected="${ui.codexTab === t.id ? "true" : "false"}">${t.label}${counts[t.id] > 0 ? ` <span class="wc-tab-n">${counts[t.id]}</span>` : ""}</button>`,
          )
          .join("")}
      </div>
    </div>
    <div class="wc-list-stack" data-list="codex">${renderCodexList(state, ui)}</div>
  `;
}

export function renderPresetVarList(state: BackendStatePayload, ui: UiLocalState): string {
  const pq = ui.presetSearch.trim().toLowerCase();
  const total = state.preset.variables.length;
  const presetVars = state.preset.variables.filter(
    v =>
      !pq ||
      v.name.toLowerCase().includes(pq) ||
      v.label.toLowerCase().includes(pq) ||
      v.blockName.toLowerCase().includes(pq),
  );
  if (!presetVars.length) {
    return `<div class="wc-group-row"><span class="wc-mute">${state.preset.presetId ? "No matching variables." : "Link a Weft preset in Lumiverse to edit variables live."}</span></div>`;
  }
  return `<div class="wc-group-row" style="min-height:30px;padding:7px 14px;background:var(--wc-surface-alt)"><span class="wc-mono wc-mute">Showing ${presetVars.length} of ${total}</span></div>${presetVars.map(v => renderPresetVarControl(v)).join("")}`;
}

export function renderMore(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config;
  const tab: SettingsSubTab = ui.settingsTab ?? "ai";
  const open = (id: string) => (ui.openSections.has(id) ? " open" : "");
  const busy = (id: string) => (ui.busyActions.has(id) ? ` disabled aria-busy="true"` : "");
  const isRealChat = state.chatId !== "__preview__";
  const hiddenSet = new Set(cfg.homeLayout.hidden);
  const conflictCount = state.conflicts.conflicts.filter(c => c.severity === "conflict").length;

  const navTabs: { id: SettingsSubTab; label: string; count?: number }[] = [
    { id: "ai", label: "AI" },
    { id: "preset", label: "Preset", count: conflictCount || undefined },
    { id: "look", label: "Look" },
    { id: "system", label: "System" },
    { id: "guide", label: "Guide" },
  ];

  const profileChoices = [
    ["deterministic", "Off"],
    ["fast", "Fast"],
    ["balanced", "Balanced"],
    ["thorough", "Deep"],
  ] as const;

  let content = "";

  if (tab === "ai") {
    const connBadge = state.lastError
      ? `<span class="wc-tag danger">err</span>`
      : cfg.decisionProfile === "deterministic"
        ? `<span class="wc-mono wc-mute">Off</span>`
        : `<span class="wc-tag ok">${esc(cfg.decisionProfile[0].toUpperCase() + cfg.decisionProfile.slice(1))}</span>`;
    const wbIds =
      cfg.worldBookContext?.mode === "manual"
        ? cfg.worldBookContext.bookIds.length
        : state.worldBookCatalog?.autoDetectedIds?.length ?? 0;
    const memSummary = cfg.worldBookContext?.enabled && wbIds > 0
      ? `${wbIds} book${wbIds === 1 ? "" : "s"}`
      : cfg.features.memoryRecall
        ? cfg.memoryRecallMode === "state_only"
          ? "state"
          : "full"
        : "off";
    const guardSummary = !cfg.features.slopTelemetry
      ? "off"
      : cfg.features.lengthGuardrail === false
        ? "no length"
        : "on";
    const connOpen =
      ui.openSections.has("more_intelligence") || Boolean(state.lastError)
        ? " open"
        : "";
    const deliveryShort =
      cfg.promptDelivery.delivery === "macros"
        ? "macro"
        : `${cfg.promptDelivery.placement.role === "assistant" ? "asst" : cfg.promptDelivery.placement.role === "user" ? "user" : "sys"} · ${
            cfg.promptDelivery.placement.position === "pre_history"
              ? "pre"
              : cfg.promptDelivery.placement.position === "prompt_end"
                ? "end"
                : cfg.promptDelivery.placement.position === "in_history"
                  ? `d${cfg.promptDelivery.placement.depth}`
                  : "post"
          }`;

    content = `
      <details class="wc-fold" data-section="more_intelligence"${connOpen}>
        <summary><span>Connection &amp; Mode</span><span class="wc-row" style="gap:6px">${connBadge}<span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:10px;gap:10px">
          <div class="wc-seg-pills" role="group" aria-label="Decision profile">
            ${profileChoices
              .map(
                ([id, label]) =>
                  `<button class="wc-seg-pill${cfg.decisionProfile === id ? " active" : ""}" data-action="set_decision_profile_btn" data-value="${id}" type="button" aria-pressed="${cfg.decisionProfile === id ? "true" : "false"}">${label}</button>`,
              )
              .join("")}
          </div>
          <div class="wc-group-row-sub">${
            cfg.decisionProfile === "deterministic"
              ? "Zero AI calls — pure deterministic tracking & recall."
              : cfg.decisionProfile === "fast"
                ? "Quick pre/post turns without semantic quality audits."
                : cfg.decisionProfile === "balanced"
                  ? "Recommended — routing, recall focus, meters & audits."
                  : "Highest timeout budgets for slower reasoning models."
          }</div>
          <div class="wc-group">
            ${renderDecisionSetup(state, ui)}
          </div>
        </div>
      </details>

      <details class="wc-fold" data-section="more_memory"${open("more_memory")}>
        <summary><span>Memory &amp; Context</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute">${esc(memSummary)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px;gap:8px">
          <div class="wc-group">
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Autopilot</span>
                <span class="wc-group-row-sub">Handles plans, growth, secrets and lagging threads, with Undo in the Ledger</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="autopilot"${cfg.features.autopilot ? " checked" : ""} aria-label="Toggle Autopilot" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Seasonal sky</span>
                <span class="wc-group-row-sub">Sunrise and sunset follow the story month (northern hemisphere)</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="seasonalSky"${cfg.features.seasonalSky ? " checked" : ""} aria-label="Toggle seasonal sky" />
            </div>
            <div class="wc-group-row col" style="gap:8px">
              <div class="wc-row-between">
                <div class="wc-group-row-main">
                  <span class="wc-group-row-title">Contextual Memory Recall</span>
                  <span class="wc-group-row-sub">Auto-deduped vs recent chat &amp; World Info</span>
                </div>
                <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="memoryRecall"${cfg.features.memoryRecall ? " checked" : ""} aria-label="Toggle Contextual Memory Recall" />
              </div>
              ${
                cfg.features.memoryRecall
                  ? `<div class="wc-seg-pills" role="group" aria-label="Memory recall mode">
                       <button class="wc-seg-pill${cfg.memoryRecallMode === "full" ? " active" : ""}" data-action="set_recall_mode_btn" data-value="full" type="button">Full (Codex off)</button>
                       <button class="wc-seg-pill${cfg.memoryRecallMode === "state_only" ? " active" : ""}" data-action="set_recall_mode_btn" data-value="state_only" type="button">State only (Codex on)</button>
                     </div>`
                  : ""
              }
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Private NPC Secrets</span>
                <span class="wc-group-row-sub">Keep unrevealed secrets consistent in recall</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_recall_secrets"${cfg.memoryRecallIncludeSecrets ? " checked" : ""}${cfg.features.memoryRecall ? "" : " disabled"} aria-label="Include unrevealed NPC secrets in recall" />
            </div>
          </div>

          ${renderWorldBookSettings(state, ui)}
          ${renderCortexSettings(state, ui)}

          <details class="wc-fold" data-section="more_recall_log"${open("more_recall_log")}>
            <summary><span>Recall Retrieval Log</span><span class="wc-row"><span class="wc-mono wc-mute">${state.recallLog.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
            <div class="wc-fold-body" style="padding-top:8px">
              ${
                state.recallLog.length
                  ? state.recallLog
                      .slice(0, 10)
                      .map(
                        entry => `<details class="wc-recall-run">
                          <summary>
                            <span class="wc-mono" style="color:var(--wc-text)">T${esc(entry.turn)} · ${esc(entry.mode)}</span>
                            <span class="wc-row" style="gap:4px"><span class="wc-tag ok">${esc(entry.includedCount)} in</span>${entry.skippedCount ? `<span class="wc-tag">${esc(entry.skippedCount)} skip</span>` : ""}<span class="wc-mono wc-mute">${esc(entry.totalChars)}ch</span></span>
                          </summary>
                          <div class="wc-ledger" style="margin-top:6px">
                            ${entry.entries.length
                              ? entry.entries
                                  .map(
                                    r => `<div class="wc-ledger-row">
                                      <div class="wc-ledger-main">
                                        <span class="wc-ledger-title">${esc(r.label)}</span>
                                        <span class="wc-mono wc-mute">${esc(r.kind)} · s${esc(r.score)} · ${esc(r.chars)}ch</span>
                                      </div>
                                      <span class="wc-tag ${r.status === "included" ? "ok" : ""}">${esc(r.reason.replace(/_/g, " "))}</span>
                                    </div>`,
                                  )
                                  .join("")
                              : `<div class="wc-mute">No recall candidates scored on this turn.</div>`}
                          </div>
                        </details>`,
                      )
                      .join("")
                  : `<div class="wc-mute">No recall retrievals recorded yet.</div>`
              }
            </div>
          </details>
        </div>
      </details>

      <details class="wc-fold" data-section="more_guardrails"${open("more_guardrails")}>
        <summary><span>Guardrails &amp; Pacing</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute">${esc(guardSummary)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px;gap:8px">
          <div class="wc-group">
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Quality Guardrails</span>
                <span class="wc-group-row-sub">Flag clich&eacute;s, repetition, echoes &amp; length</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="slopTelemetry"${cfg.features.slopTelemetry ? " checked" : ""} aria-label="Toggle Quality Guardrails" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Length Warnings</span>
                <span class="wc-group-row-sub">Alert when replies exceed reply_length cap</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="lengthGuardrail"${cfg.features.lengthGuardrail !== false ? " checked" : ""}${cfg.features.slopTelemetry ? "" : " disabled"} aria-label="Toggle Length Warnings" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Auto-Correct Replies</span>
                <span class="wc-group-row-sub">Send fixes for flagged mistakes with your next turn</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="autoCorrect"${cfg.features.autoCorrect ? " checked" : ""} aria-label="Toggle automatic reply correction" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Offscreen World Tick</span>
                <span class="wc-group-row-sub">Subtle ripples for due timers, seeds &amp; away cast</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="worldTick"${cfg.features.worldTick ? " checked" : ""} aria-label="Toggle Living Offscreen and World Tick" />
            </div>
          </div>

          <details class="wc-fold" data-section="more_surprise"${open("more_surprise")}>
            <summary><span>Surprise Beat Sources</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
            <div class="wc-fold-body" style="padding-top:10px">
              <div class="wc-row">
                ${SURPRISE_SOURCE_KEYS.map(k => `<button class="wc-chip${cfg.surpriseSources[k] ? " active" : ""}" data-action="toggle_surprise_source" data-key="${k}" type="button">${k}</button>`).join("")}
              </div>
            </div>
          </details>
        </div>
      </details>

      <details class="wc-fold" data-section="more_advanced"${open("more_advanced")}>
        <summary><span>Advanced</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute" style="white-space:nowrap">${esc(deliveryShort)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px;gap:8px">
          <details class="wc-fold" data-section="more_prompt_delivery"${open("more_prompt_delivery")}>
            <summary><span>Prompt Delivery</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute" style="white-space:nowrap">${esc(deliveryShort)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
            <div class="wc-fold-body" style="padding-top:10px;display:flex;flex-direction:column;gap:10px">
              <div class="wc-seg-pills" role="group" aria-label="Prompt delivery mode">
                <button class="wc-seg-pill${cfg.promptDelivery.delivery === "injection" ? " active" : ""}" data-action="set_prompt_delivery_mode" data-value="injection" type="button">Auto Inject</button>
                <button class="wc-seg-pill${cfg.promptDelivery.delivery === "macros" ? " active" : ""}" data-action="set_prompt_delivery_mode" data-value="macros" type="button">Macro Mode</button>
              </div>
              ${
                cfg.promptDelivery.delivery === "macros"
                  ? `<div class="wc-macro-box">
                       <div class="wc-row-between">
                         <span class="wc-mono" style="color:var(--wc-accent-text)">{{weft_director}}</span>
                         <button class="wc-btn xs" data-action="copy_director_macro" type="button">${ICONS.copy} Copy</button>
                       </div>
                       <div class="wc-group-row-sub">Place once in your preset (v1.4.3 already has it). The director block is written into that spot; without it, nothing is sent.</div>
                     </div>`
                  : `<div class="wc-stack-sm">
                       <div class="wc-row-between">
                         <span class="wc-group-row-sub">Role</span>
                         <div class="wc-seg-pills" style="width:auto" role="group" aria-label="Prompt injection role">
                           ${(["system", "user", "assistant"] as const)
                             .map(r => `<button class="wc-seg-pill${cfg.promptDelivery.placement.role === r ? " active" : ""}" style="padding:3px 9px" data-action="set_prompt_role" data-value="${r}" type="button">${r}</button>`)
                             .join("")}
                         </div>
                       </div>
                       <div class="wc-row-between" style="gap:8px">
                         <span class="wc-group-row-sub">Position</span>
                         <select class="wc-select" style="width:auto;min-width:150px;min-height:34px;padding:4px 8px" data-action="set_prompt_position" aria-label="Prompt injection position">
                           <option value="post_history"${cfg.promptDelivery.placement.position === "post_history" ? " selected" : ""}>After chat history</option>
                           <option value="pre_history"${cfg.promptDelivery.placement.position === "pre_history" ? " selected" : ""}>Before chat history</option>
                           <option value="in_history"${cfg.promptDelivery.placement.position === "in_history" ? " selected" : ""}>At history depth</option>
                           <option value="prompt_end"${cfg.promptDelivery.placement.position === "prompt_end" ? " selected" : ""}>After full prompt</option>
                         </select>
                       </div>
                       ${
                         cfg.promptDelivery.placement.position === "in_history"
                           ? `<div class="wc-row-between" style="gap:8px">
                                <span class="wc-group-row-sub">Depth (turns from end)</span>
                                <input class="wc-input" style="width:76px;min-height:34px;text-align:center" type="number" min="0" max="100" value="${esc(cfg.promptDelivery.placement.depth)}" data-action="set_prompt_depth" aria-label="History insertion depth" />
                              </div>`
                           : ""
                       }
                     </div>`
              }
              <button class="wc-btn sm" data-action="preview_prompt" type="button"${busy("preview_prompt")}>${ICONS.eye} Review Exact Block</button>
              ${
                ui.promptPreview
                  ? `<div class="wc-preview-box">
                       <div class="wc-row-between">
                         <span class="wc-mono wc-mute">${esc(ui.promptPreview.delivery === "macros" ? ui.promptPreview.macro : formatPromptPlacementLabel(ui.promptPreview.placement))}</span>
                         <span class="wc-tag">${esc(ui.promptPreview.chars)} ch · ~${esc(ui.promptPreview.approxTokens)} tok</span>
                       </div>
                       ${ui.promptPreview.sections.length ? `<div class="wc-row" style="gap:4px;flex-wrap:wrap">${ui.promptPreview.sections.map(s => `<span class="wc-tag${s.conditional ? " warn" : ""}">${esc(s.name)}</span>`).join("")}</div>` : ""}
                       <pre class="wc-pre">${esc(ui.promptPreview.text || "(Block is empty right now — no active scene state, queue, or recall items.)")}</pre>
                       ${ui.promptPreview.notes.length ? `<div class="wc-group-row-sub">${ui.promptPreview.notes.map(n => esc(n)).join(" · ")}</div>` : ""}
                     </div>`
                  : ""
              }
            </div>
          </details>

          <details class="wc-fold" data-section="more_dec_log"${open("more_dec_log")}>
            <summary><span>Recent Decision Log</span><span class="wc-row"><span class="wc-mono wc-mute">${state.decisionLog.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
            <div class="wc-fold-body">
              <div class="wc-ledger">
                ${state.decisionLog.slice(0, 8).map(d => `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-mono" style="color:${d.ok ? "var(--wc-text)" : "var(--wc-danger)"}">T${esc(d.turn)} · ${esc(d.phase)}${d.errorCode ? ` · ${esc(d.errorCode)}` : ""}</span><span class="${d.ok ? "wc-mute" : "wc-subtle"}" style="${d.ok ? "" : "color:var(--wc-danger)"}">${esc(d.summary)}</span></div><span class="wc-tag ${d.ok ? "ok" : "danger"}">${esc(d.durationMs)}ms</span></div>`).join("") || `<div class="wc-mute">No Decision calls logged yet.</div>`}
              </div>
            </div>
          </details>
        </div>
      </details>
    `;
  } else if (tab === "preset") {
    content = `
      <div class="wc-group">
        <div class="wc-group-row">
          <div class="wc-group-row-main">
            <span class="wc-group-row-title">${esc(state.preset.presetName ?? "No active preset detected")}</span>
            <span class="wc-mono wc-mute">${state.preset.presetId ? `${esc(state.preset.source)} · r${esc(state.preset.cacheRevision ?? 0)} · ${state.preset.variables.length} vars` : esc(presetErrorHint(state.preset.error))}</span>
          </div>
          <button class="wc-btn sm" data-action="refresh_state" type="button">${ICONS.refresh} Sync</button>
        </div>
      </div>

      ${
        state.conflicts.conflicts.length
          ? `<div class="wc-group-wrap">
               <span class="wc-group-label">Checks &amp; Conflicts</span>
               <div class="wc-group">
                 ${state.conflicts.conflicts
                   .map(
                     c => `<div class="wc-group-row col" style="gap:5px">
                       <div class="wc-row-between">
                         <strong style="font-size:0.8rem">${esc(c.title)}</strong>
                         <span class="wc-tag ${c.severity === "conflict" ? "danger" : c.severity === "warning" ? "warn" : ""}">${esc(c.severity)}</span>
                       </div>
                       <div class="wc-group-row-sub">${esc(c.detail)}</div>
                       ${
                         c.fix && state.preset.presetId
                           ? `<button class="wc-btn xs${c.severity === "conflict" ? " primary" : ""}" data-action="apply_preset_fix" data-block="${esc(c.fix.blockId)}" data-name="${esc(c.fix.name)}" data-value="${esc(c.fix.value)}" data-kind="${typeof c.fix.value === "number" ? "number" : "string"}" type="button"${busy("apply_preset_fix")}>Apply: ${esc(c.variableName ?? c.fix.name)} → ${esc(c.recommendedValue ?? c.fix.value)}</button>`
                           : ""
                       }
                     </div>`,
                   )
                   .join("")}
               </div>
               ${state.conflicts.proposedFixes.length ? `<button class="wc-btn primary sm" data-action="merge_conflicts" type="button"${busy("merge_conflicts")}>Merge &amp; Fix All (${state.conflicts.proposedFixes.length})</button>` : ""}
             </div>`
          : ""
      }

      <details class="wc-fold" data-section="set_preview"${open("set_preview")}><summary><span>Sample Paragraph Preview</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row col" style="gap:8px">
            <div class="wc-group-row-sub">Assembles only Weft&rsquo;s prose-shaping blocks with current dials (no history, card, or trackers).</div>
            <button class="wc-btn sm" data-action="generate_sample_preview" type="button"${busy("generate_sample_preview")}${state.capabilities.generation ? "" : " disabled"}>${state.capabilities.generation ? (ui.samplePreviewText ? `${ICONS.refresh} Regenerate Sample` : `${ICONS.bolt} Generate Sample`) : "Host generation unavailable"}</button>
            ${ui.samplePreviewError ? `<div class="wc-tag danger">${esc(ui.samplePreviewError)}</div>` : ""}
            ${ui.samplePreviewText ? `<div class="wc-preview-box"><div class="wc-subtle" style="color:var(--wc-text);line-height:1.55">${esc(ui.samplePreviewText)}</div></div>` : ""}
          </div>
        </div>
      </div></details>

      <div class="wc-group-wrap">
        <span class="wc-group-label">Live Preset Variables</span>
        <div class="wc-search-wrap">
          <span class="wc-search-ico">${ICONS.search}</span>
          <input class="wc-input" data-bind="presetSearch" type="search" placeholder="Filter Weft variables…" value="${esc(ui.presetSearch)}" aria-label="Filter preset variables" />
        </div>
        <div class="wc-group" style="max-height:420px;overflow-y:auto" data-list="preset">${renderPresetVarList(state, ui)}</div>
      </div>
    `;
  } else if (tab === "look") {
    content = `
      <div class="wc-group-wrap">
        <span class="wc-group-label">Dye lot</span>
        <div class="wc-theme-grid">
          ${THEME_ORDER.map(id => {
            const p = THEME_PALETTES[id];
            const tex = weaveTexture(p.weave, p.text);
            const active = cfg.theme === id;
            return `<button class="wc-theme-card${active ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button" aria-pressed="${active}">
              <span class="wc-theme-mock" style="background-color:${p.bg};background-image:${tex.image};background-size:${tex.size}">
                <span style="background:${p.bond}"></span><span style="background:${p.spark}"></span><span style="background:${p.heat}"></span><span style="background:${p.accent}"></span>
              </span>
              <span class="wc-theme-name">${p.label}</span>
              <span class="wc-theme-gloss">${p.gloss}</span>
            </button>`;
          }).join("")}
        </div>
      </div>

      <details class="wc-fold" data-section="set_access"${open("set_access")}><summary><span>Chat Access</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Floating Chat Button</span>
              <span class="wc-group-row-sub">Draggable icon in chat to open a floating tab</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_floating_btn"${cfg.floatingButton !== false ? " checked" : ""} aria-label="Toggle floating chat button" />
          </div>
          <div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Character Dialogue Colors</span>
              <span class="wc-group-row-sub">Colors [spk=Name] quotes (Weft v1.4.2 speaker tags)</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_dialogue_colors"${cfg.dialogueColors !== false ? " checked" : ""} aria-label="Toggle character dialogue colors" />
          </div>
          <div class="wc-group-row col" style="gap:7px">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Float Touch Scrolling</span>
              <span class="wc-group-row-sub">Native scroll defaults on for iPhone/iPod widgets</span>
            </div>
            <div class="wc-seg-pills" role="group" aria-label="Touch scroll mode">
              ${(["auto", "native", "guarded"] as const)
                .map(
                  m =>
                    `<button class="wc-seg-pill${(cfg.touchScrollMode ?? "auto") === m ? " active" : ""}" data-action="set_touch_scroll_mode" data-value="${m}" type="button">${m[0].toUpperCase() + m.slice(1)}</button>`,
                )
                .join("")}
            </div>
          </div>
          <div class="wc-group-row col" style="gap:6px">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Floating Window Tabs</span>
              <span class="wc-group-row-sub">Show, hide, or reorder tabs in pop-out mode</span>
            </div>
            <div class="wc-stack-sm" style="width:100%;gap:4px">
              ${[...(cfg.floatingTabs ?? FLOATING_TAB_IDS), ...FLOATING_TAB_IDS.filter(id => !(cfg.floatingTabs ?? FLOATING_TAB_IDS).includes(id))]
                .map((id, idx, _arr) => {
                  const activeTabs = cfg.floatingTabs ?? [...FLOATING_TAB_IDS];
                  const shown = activeTabs.includes(id);
                  const pos = activeTabs.indexOf(id);
                  return `<div class="wc-row-between" style="gap:6px">
                    <label class="wc-row" style="gap:7px;cursor:pointer;font-size:0.78rem">
                      <input type="checkbox" data-action="toggle_float_tab" data-tab="${id}"${shown ? " checked" : ""} />
                      <span>${NAV_TAB_LABELS[id]}</span>
                    </label>
                    ${
                      shown
                        ? `<span class="wc-row" style="gap:3px">
                             <button class="wc-btn ghost xs" style="min-height:24px;padding:0 6px" data-action="move_float_tab" data-tab="${id}" data-dir="-1" type="button"${pos <= 0 ? " disabled" : ""} aria-label="Move ${NAV_TAB_LABELS[id]} up">↑</button>
                             <button class="wc-btn ghost xs" style="min-height:24px;padding:0 6px" data-action="move_float_tab" data-tab="${id}" data-dir="1" type="button"${pos >= activeTabs.length - 1 ? " disabled" : ""} aria-label="Move ${NAV_TAB_LABELS[id]} down">↓</button>
                           </span>`
                        : `<span class="wc-mono wc-mute">hidden</span>`
                    }
                  </div>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      </div></details>

      <details class="wc-fold" data-section="set_layout"${open("set_layout")}><summary><span>Director Layout</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-seg-grid">
          ${HOME_PRESETS.map(p => `<button class="wc-btn sm${cfg.homeLayout.preset === p ? " active" : ""}" data-action="set_home_preset" data-preset="${p}" type="button">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}
        </div>
        <div class="wc-group">
          ${HOME_CARD_IDS.map(
            id => `<div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">${HOME_CARD_LABELS[id]}</span>
                ${id === "actions" ? `<span class="wc-group-row-sub">Off by default — chat already renders choices</span>` : ""}
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_home_card" data-card="${id}"${hiddenSet.has(id) ? "" : " checked"} aria-label="Toggle ${HOME_CARD_LABELS[id]}" />
            </div>`,
          ).join("")}
        </div>
      </div></details>

      <details class="wc-fold" data-section="set_composer"${open("set_composer")}><summary><span>Composer Action Mode</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row col">
            <div class="wc-seg-pills" role="group" aria-label="Composer action mode">
              ${(["insert", "send", "preview"] as const)
                .map(
                  m =>
                    `<button class="wc-seg-pill${cfg.composerSendMode === m ? " active" : ""}" data-action="set_composer_mode_btn" data-value="${m}" type="button">${m[0].toUpperCase() + m.slice(1)}</button>`,
                )
                .join("")}
            </div>
          </div>
        </div>
      </div></details>
    `;
  } else if (tab === "guide") {
    content = renderGuide(ui);
  } else {
    content = `
      <div class="wc-group-wrap">
        <span class="wc-group-label">Chat Recovery</span>
        <div class="wc-grid-2">
          <button class="wc-btn sm primary" data-action="recover_chat" data-mode="quick" type="button"${busy("recover_chat")}>Quick (4)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="recent" type="button"${busy("recover_chat")}>Recent (12)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="full" type="button"${busy("recover_chat")}>Full Rebuild</button>
          <button class="wc-btn sm" data-action="migrate_v3" type="button"${busy("migrate_v3")}>Migrate v3</button>
        </div>
      </div>

      <details class="wc-fold" data-section="more_ownership"${open("more_ownership")}>
        <summary><span>Mechanic Ownership</span><span class="wc-row"><span class="wc-mono wc-mute">3 live</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding:0">
          ${([
            ["relations", "Relations (Bond/Spark/Heat)", "Managed: Decision AI leads. Assisted: it only fills unspoken meters."],
            ["dice", "Choice Dice", "Managed rolls on choice taps instead of Weft dice_mode."],
            ["surprise", "Surprise Beats", "Managed injects grounded [Surprise Beat] nudges."],
          ] as const)
            .map(
              ([key, label, hint]) => `<div class="wc-group-row">
                <div class="wc-group-row-main">
                  <span class="wc-group-row-title">${label}</span>
                  <span class="wc-group-row-sub">${hint}</span>
                </div>
                <select class="wc-select" style="width:auto;min-width:118px;min-height:34px;padding:4px 8px" data-action="set_ownership" data-key="${key}" aria-label="${label} ownership">
                  ${(["native", "assisted", "managed", "disabled"] as const).map(m => `<option value="${m}"${cfg.ownership[key] === m ? " selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}
                </select>
              </div>`,
            )
            .join("")}
        </div>
      </details>

      <details class="wc-fold" data-section="more_modules"${open("more_modules")}>
        <summary><span>Dynamic Modules</span><span class="wc-row"><span class="wc-mono wc-mute">${state.modules.filter(m => m.enabled).length}/${state.modules.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:10px">
          ${state.modules
            .map(
              m => `<div class="wc-setting-group">
                <div class="wc-row-between">
                  <div>
                    <strong style="font-size:0.82rem">${esc(m.title)}</strong>
                    <div class="wc-mono wc-mute">${esc(m.trigger)} · p${esc(m.priority)} · cd ${esc(m.cooldownTurns)}t</div>
                  </div>
                  <input class="wc-switch" type="checkbox" data-action="toggle_module" data-id="${esc(m.id)}"${m.enabled ? " checked" : ""} aria-label="Toggle ${esc(m.title)}" />
                </div>
                <textarea class="wc-textarea" data-action="edit_module_content" data-id="${esc(m.id)}" aria-label="${esc(m.title)} prompt">${esc(m.content)}</textarea>
              </div>`,
            )
            .join("")}
        </div>
      </details>

      <details class="wc-fold" data-section="set_backups"${open("set_backups")}><summary><span>Backups</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-row">
          <button class="wc-btn sm wc-btn-grow" data-action="export_backup" type="button">Export JSON</button>
          <button class="wc-btn sm wc-btn-grow" data-action="copy_diagnostics" type="button">${ICONS.copy} Diagnostics</button>
        </div>
        ${
          state.backups.length
            ? `<div class="wc-group">${state.backups
                .slice(0, 5)
                .map(
                  b => `<div class="wc-group-row">
                    <div class="wc-group-row-main">
                      <span class="wc-group-row-title">${esc(b.reason)}</span>
                      <span class="wc-mono wc-mute">${esc(b.kind)} · ${esc(b.createdAt.slice(0, 16).replace("T", " "))}</span>
                    </div>
                    ${b.kind === "preset" || b.kind === "full" || (b.kind === "chat" && isRealChat) ? `<button class="wc-btn ghost xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>` : ""}
                  </div>`,
                )
                .join("")}</div>`
            : ""
        }
        <details class="wc-fold" data-section="more_import_backup"${open("more_import_backup")}>
          <summary><span>Import JSON Backup</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
          <div class="wc-fold-body" style="padding-top:10px">
            <textarea class="wc-textarea" id="wc-import-backup-json" placeholder="Paste weft-companion-backup-v4 JSON…" aria-label="Backup JSON to import"></textarea>
            <button class="wc-btn sm primary" data-action="import_backup" type="button"${busy("import_backup")}>Validate &amp; Import</button>
          </div>
        </details>
      </div></details>

      <details class="wc-fold" data-section="set_reset"${open("set_reset")}><summary><span>Reset Settings</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Keep AI connection &amp; model</span>
              <span class="wc-group-row-sub">Saves a backup first and keeps all chat memory safe.</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_reset_keep_conn"${ui.resetKeepConnection !== false ? " checked" : ""} aria-label="Keep AI connection and model when resetting" />
          </div>
          <div class="wc-group-row">
            <button class="wc-btn sm ${ui.confirmResetSettings ? "danger" : ""} wc-btn-grow" data-action="reset_settings" type="button"${busy("reset_settings")}>${
              ui.confirmResetSettings ? "Tap again to confirm reset" : "Reset to Defaults"
            }</button>
          </div>
        </div>
      </div></details>

      <details class="wc-fold" data-section="more_diag"${open("more_diag")}>
        <summary><span>Diagnostic Events</span><span class="wc-row"><span class="wc-mono wc-mute">${state.diagnostics.recent.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:10px">
          <pre class="wc-pre">${esc(
            state.diagnostics.recent.slice(-12).map(e => `[${e.area}] ${e.state}: ${e.code}`).join("\n") || "No diagnostic events.",
          )}</pre>
          <div class="wc-mono wc-mute" data-layout-diag></div>
        </div>
      </details>
    `;
  }

  return `
    <div class="wc-sticky-tools">
      <div class="wc-tabs" role="tablist" aria-label="Settings sections">
        ${navTabs
          .map(
            t =>
              `<button class="wc-tab${tab === t.id ? " active" : ""}" data-action="settings_tab" data-sub="${t.id}" type="button" aria-selected="${tab === t.id ? "true" : "false"}">${t.label}${t.count ? ` <span class="wc-tab-n" style="color:var(--wc-danger)">${t.count}</span>` : ""}</button>`,
          )
          .join("")}
      </div>
    </div>
    ${content}
  `;
}

function renderGuide(ui: UiLocalState): string {
  const open = (id: string) => (ui.openSections.has(id) ? " open" : "");
  return `
    <div class="wc-tile hero">
      <div class="wc-row-between" style="align-items:flex-start;gap:8px">
        <span class="wc-eyebrow">Beginner Guide</span>
        <span class="wc-tag">Plain English</span>
      </div>
      <div class="wc-title">What is Weft Companion?</div>
      <div class="wc-subtle">
        Think of the <strong>Weft Slow Burn</strong> preset as the writer and rulebook.
        <strong>Weft Companion</strong> is the behind-the-scenes assistant that helps the AI remember old details,
        pace the story, keep offscreen characters alive, and catch mistakes &mdash; without cluttering your chat.
      </div>
    </div>

    <details class="wc-fold" data-section="guide_setup"${open("guide_setup")}>
      <summary><span>Quick Setup</span><span class="wc-row"><span class="wc-mono wc-mute">4 steps</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <span class="wc-guide-num">1</span>
            <div class="wc-guide-copy">
              <strong>Select your Weft preset</strong>
              <span class="wc-mute">Works with v1.4.3 (Companion), v1.4.1, and v1.3.x.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <span class="wc-guide-num">2</span>
            <div class="wc-guide-copy">
              <strong>Set up the Decision AI</strong>
              <span class="wc-mute">Pick a Connection &amp; Model, then tap Test Decision Connection.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <span class="wc-guide-num">3</span>
            <div class="wc-guide-copy">
              <strong>Check preset conflicts</strong>
              <span class="wc-mute">Run Merge &amp; Fix Conflicts so the preset and extension don&rsquo;t overlap.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <span class="wc-guide-num">4</span>
            <div class="wc-guide-copy">
              <strong>Customize the look (optional)</strong>
              <span class="wc-mute">Toggle the floating chat button, themes, tab order, or dialogue colors.</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm primary" data-action="settings_tab" data-sub="ai" type="button">Open AI</button>
          <button class="wc-btn sm" data-action="settings_tab" data-sub="preset" type="button">Open Preset</button>
          <button class="wc-btn sm" data-action="settings_tab" data-sub="look" type="button">Open Look</button>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_tabs"${open("guide_tabs")}>
      <summary><span>What Each Tab Does</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Director</strong>
              <span class="wc-mute">Your control hub: current scene, secret Director&rsquo;s Queue nudges, last turn changes, Cast Chemistry, World Pulse alerts, guardrail warnings, and a spoiler-safe Previously On&hellip; recap.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Cast</strong>
              <span class="wc-mute">Every character, Bond/Spark/Heat meters, mood, forms of address, and a toggle to hide or show temporary background characters.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>World</strong>
              <span class="wc-mute">Timeline, plot threads (with Catch-Up for stale ones), timers &amp; seeds (with Tidy to remove clutter), and phone/social history.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Codex</strong>
              <span class="wc-mute">Saved lore, documents, RPG stats/inventory/quests, and Tidy Duplicates for messy lore entries.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Settings</strong>
              <span class="wc-mute">AI setup &amp; prompt delivery, live Preset sync, Look &amp; themes, System backups/recovery, and this Guide.</span>
            </div>
          </div>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_features"${open("guide_features")}>
      <summary><span>Key Features</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Smart Memory Recall</strong>
              <span class="wc-mute">Pulls relevant characters, promises, lore, timers, items, and old texts right before each reply &mdash; without repeating what&rsquo;s already in recent messages.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Director&rsquo;s Queue (secret nudges)</strong>
              <span class="wc-mute">Queue private instructions for the next turn, schedule one for a later turn (Turn), or keep it active for a few turns (TTL). Canceling a reply keeps your note safe.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Living Offscreen World</strong>
              <span class="wc-mute">Watches overdue timers, ripening seeds, and absent characters, with one-tap options to ping, escalate, or foreshadow them.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Mistake Guardrails &amp; Repair</strong>
              <span class="wc-mute">Catches clich&eacute;s, repeated phrasing, backward clock jumps, bad dice math, and characters knowing secrets. Gives one-tap Fix on Next Regen, optional Auto-Correct, and Repair when a reply misses its tracker block.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Slow-Burn Decision AI</strong>
              <span class="wc-mute">Just 1 batched check before the reply and 1 after: keeps romance earned, nudges unspoken meters, rolls grounded surprises, and loads heavy modules only when needed.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>No Silent Failures</strong>
              <span class="wc-mute">If the Decision AI errors, you&rsquo;ll see the real error (keys hidden), a red AI err pill, a red ! badge on the floating button, and a banner with Retest.</span>
            </div>
          </div>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_preset"${open("guide_preset")}>
      <summary><span>Using with Weft Preset</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-subtle">
          Works with <strong>Weft Slow Burn v1.4.1</strong> and <strong>v1.3.x</strong> out of the box.
          With the included <strong>v1.4.3 (Companion)</strong> preset, nothing was removed &mdash; it adds:
        </div>
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Companion Routing (token saver)</strong>
              <span class="wc-mute">With the v1.4.3 preset, <code>companion_route</code> sends the full Intimate Scenes and Social Media rules only when the scene needs them. If Companion is off, the preset still sends both.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Lower Tracker Strip Depth</strong>
              <span class="wc-mute">Older World State (5 &rarr; 2) and Relations (3 &rarr; 2) blocks get trimmed sooner to save tokens while keeping the latest example.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Macro Mode, Errata &amp; Dialogue Colors</strong>
              <span class="wc-mute">Adds the <code>{{weft_director}}</code> slot, optional per-model tweaks (<code>model_errata</code>), and optional display-only speaker colors (<code>speaker_tags</code>).</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm" data-action="settings_tab" data-sub="preset" type="button">Check Preset Bridge</button>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_ownership"${open("guide_ownership")}>
      <summary><span>Mechanic Ownership</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-subtle">These 3 switches decide whether <strong>Weft</strong> or <strong>Companion</strong> handles a job so they don&rsquo;t double up:</div>
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Relations (Bond/Spark/Heat)</strong>
              <span class="wc-mute">Managed: Decision AI sets each change after a turn. Assisted: it only fills meters the tracker left out. Both respect locks and fall_speed.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Choice Dice</strong>
              <span class="wc-mute">Managed rolls verified dice on choice taps instead of Weft writing rolls in prose.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Surprise Beats</strong>
              <span class="wc-mute">Managed injects grounded surprise cues instead of Weft&rsquo;s built-in surprise toggle.</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm" data-action="go_section" data-tab="more" data-section="more_ownership" type="button">Open Ownership</button>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_tips"${open("guide_tips")}>
      <summary><span>LumiBooks &amp; Troubleshooting</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Using LumiBooks?</strong>
              <span class="wc-mute">Auto-detects the active LumiBooks / chat-attached World Book for the current chat in <strong>AI &rarr; World Book Memory</strong> (read-only), with a collapsible Manual override if needed. Keep LumiBooks Codex <strong>off</strong> for Full recall mode, or switch Recall mode to <strong>State only</strong> if Codex is on.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Red &ldquo;AI err&rdquo; pill or &ldquo;!&rdquo; badge</strong>
              <span class="wc-mute">Your Decision model failed on the last call. Open Director to read the error, fix the connection/model in AI, and tap Retest.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Missing tracker or out-of-sync chat</strong>
              <span class="wc-mute">Tap <strong>Repair</strong> on Director to rebuild the latest missing state block, or use System &rarr; Chat Recovery (Quick / Recent / Full Rebuild).</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm" data-action="settings_tab" data-sub="system" type="button">Open System</button>
        </div>
      </div>
    </details>
  `;
}

export function renderWorldBookList(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config.worldBookContext ?? {
    enabled: true,
    mode: "auto" as const,
    bookIds: [],
    maxChars: 900,
    feedPreTurn: true,
    feedPostTurn: true,
    dedupeRecall: true,
  };
  const cat = state.worldBookCatalog ?? {
    supported: false,
    books: [],
    autoDetectedIds: [],
    detectedSources: {},
    detectedChatId: "",
    entryCount: 0,
    lastMatchedCount: 0,
    lastMatched: [],
    latestChapter: null,
    parsedCodex: [],
    lastError: null,
    loadedAt: null,
  };
  const manualSet = new Set(cfg.bookIds);
  const search = (ui.worldBookSearch ?? "").trim().toLowerCase();
  const filteredBooks = search
    ? cat.books.filter(
        b =>
          b.name.toLowerCase().includes(search) ||
          b.description.toLowerCase().includes(search) ||
          b.id.toLowerCase().includes(search),
      )
    : cat.books;
  const browseRows = filteredBooks.slice(0, 60);
  const moreCount = Math.max(0, filteredBooks.length - browseRows.length);
  return `${
    browseRows.length
      ? `<div class="wc-group">${browseRows
          .map(b => {
            const checked = manualSet.has(b.id);
            return `<label class="wc-group-row" style="cursor:pointer">
              <div class="wc-group-row-main">
                <span class="wc-row" style="gap:5px;flex-wrap:wrap">
                  <span class="wc-group-row-title">${esc(b.name)}</span>
                  ${b.isLumiBook ? `<span class="wc-tag ok">LumiBooks</span>` : b.likelyMemory ? `<span class="wc-tag">memory</span>` : ""}
                </span>
                <span class="wc-group-row-sub">${
                  b.entryCount !== null ? `${esc(b.entryCount)} entries` : esc(b.description || b.id)
                }</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_world_book" data-id="${esc(b.id)}"${checked ? " checked" : ""} aria-label="Link ${esc(b.name)}" />
            </label>`;
          })
          .join("")}</div>`
      : `<div class="wc-mute">${search ? "No books match your search." : "No World Books found."}</div>`
  }${moreCount > 0 ? `<div class="wc-mute">Showing first ${browseRows.length}. Type to filter ${moreCount} more.</div>` : ""}`;
}

function renderWorldBookSettings(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config.worldBookContext ?? {
    enabled: true,
    mode: "auto" as const,
    bookIds: [],
    maxChars: 900,
    feedPreTurn: true,
    feedPostTurn: true,
    dedupeRecall: true,
  };
  const mode = cfg.mode === "manual" ? "manual" : "auto";
  const cat = state.worldBookCatalog ?? {
    supported: false,
    books: [],
    autoDetectedIds: [],
    detectedSources: {},
    detectedChatId: "",
    entryCount: 0,
    lastMatchedCount: 0,
    lastMatched: [],
    latestChapter: null,
    parsedCodex: [],
    lastError: null,
    loadedAt: null,
  };
  const open = ui.openSections.has("more_world_books") ? " open" : "";
  const browseOpen = ui.openSections.has("more_world_books_browse") ? " open" : "";
  const matchedOpen = ui.openSections.has("more_world_books_matched") ? " open" : "";
  const busy = ui.busyActions.has("refresh_world_books") ? ` disabled aria-busy="true"` : "";
  const bookById = new Map(cat.books.map(b => [b.id, b]));
  const activeIds = mode === "auto" ? cat.autoDetectedIds : cfg.bookIds;
  const sourceLabel = (src?: string) =>
    src === "chat"
      ? "this chat"
      : src === "character"
        ? "character"
        : src === "persona"
          ? "persona"
          : src === "global"
            ? "global"
            : "active";

  const badge = cat.lastError
    ? `<span class="wc-tag danger">err</span>`
    : !cfg.enabled
      ? `<span class="wc-mono wc-mute">off</span>`
      : activeIds.length > 0
        ? `<span class="wc-tag ok">${mode === "auto" ? "auto · " : ""}${esc(activeIds.length)}</span>`
        : `<span class="wc-mono wc-mute">${mode === "auto" ? "auto · 0" : "0 on"}</span>`;

  const activeListHtml = activeIds.length
    ? `<div class="wc-group">${activeIds
        .map(id => {
          const b = bookById.get(id);
          const name = b?.name ?? id;
          const desc =
            b?.entryCount !== null && b?.entryCount !== undefined
              ? `${b.entryCount} entries`
              : b?.description || id;
          const src = mode === "auto" ? sourceLabel(cat.detectedSources[id]) : "manual";
          return `<div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-row" style="gap:5px;flex-wrap:wrap">
                <span class="wc-group-row-title">${esc(name)}</span>
                ${b?.isLumiBook ? `<span class="wc-tag ok">LumiBooks</span>` : ""}
                <span class="wc-tag">${esc(src)}</span>
              </span>
              <span class="wc-group-row-sub">${esc(desc)}</span>
            </div>
            ${
              mode === "manual"
                ? `<button class="wc-btn ghost xs" data-action="remove_world_book" data-id="${esc(id)}" type="button" aria-label="Unlink ${esc(name)}">Remove</button>`
                : ""
            }
          </div>`;
        })
        .join("")}</div>`
    : `<div class="wc-mute">${
        !cat.supported
          ? "Requires Lumiverse World Books permission."
          : mode === "auto"
            ? "No active LumiBooks or chat-attached book detected for this chat yet."
            : "No books selected yet. Open Browse All below to pick one."
      }</div>`;

  return `
      <details class="wc-fold" data-section="more_world_books"${open}>
        <summary><span>World Book Memory</span><span class="wc-row" style="gap:6px">${badge}<span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px">
          <div class="wc-subtle">
            Read-only link to this chat&rsquo;s <strong>LumiBooks</strong> or Codex World Book. Feeds relevant history to the Decision AI and skips duplicate recall &mdash; never edits your book or double-injects prose.
          </div>
          <div class="wc-group-row" style="padding:6px 0">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Use World Book Memory</span>
              <span class="wc-group-row-sub">${
                !cat.supported
                  ? "Host does not expose World Books API."
                  : activeIds.length > 0
                    ? `${esc(cat.entryCount)} active entr${cat.entryCount === 1 ? "y" : "ies"} loaded${cat.lastMatchedCount ? ` · ${esc(cat.lastMatchedCount)} matched last turn` : ""}`
                    : "Auto-detects books attached to this chat."
              }</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_world_book_enabled"${cfg.enabled ? " checked" : ""}${!cat.supported ? " disabled" : ""} aria-label="Use World Book Memory" />
          </div>
          <div class="wc-seg-pills" role="group" aria-label="World Book selection mode">
            <button class="wc-seg-pill${mode === "auto" ? " active" : ""}" data-action="set_world_book_mode" data-value="auto" type="button" aria-pressed="${mode === "auto" ? "true" : "false"}">Auto (this chat)</button>
            <button class="wc-seg-pill${mode === "manual" ? " active" : ""}" data-action="set_world_book_mode" data-value="manual" type="button" aria-pressed="${mode === "manual" ? "true" : "false"}">Manual override</button>
          </div>
          ${cat.lastError ? `<div class="wc-error-banner" style="margin:2px 0"><div class="wc-error-banner-msg">${esc(cat.lastError)}</div></div>` : ""}
          <div class="wc-row-between">
            <span class="wc-eyebrow">${mode === "auto" ? `Active for this chat (${esc(activeIds.length)})` : `Pinned books (${esc(activeIds.length)})`}</span>
            <button class="wc-btn ghost xs" data-action="refresh_world_books" type="button"${busy}${!cat.supported ? " disabled" : ""}>${ICONS.refresh} Refresh</button>
          </div>
          ${activeListHtml}
          ${
            (cat.lastMatched ?? []).length > 0
              ? `<details class="wc-recall-run" data-section="more_world_books_matched"${matchedOpen}>
                   <summary>
                     <span class="wc-mono" style="color:var(--wc-text-dim)">Last matched entries</span>
                     <span class="wc-tag ok">${esc(cat.lastMatched.length)}</span>
                   </summary>
                   <div class="wc-ledger" style="margin-top:6px">
                     ${cat.lastMatched
                       .map(
                         m => `<div class="wc-ledger-row">
                           <div class="wc-ledger-main">
                             <span class="wc-ledger-title">${esc(m.label)}</span>
                             <span class="wc-mute">${esc(m.excerpt)}</span>
                           </div>
                           <span class="wc-tag${m.constant ? " ok" : ""}">${m.constant ? "const" : `s${esc(m.score)}`}</span>
                         </div>`,
                       )
                       .join("")}
                   </div>
                 </details>`
              : ""
          }
          <details class="wc-recall-run" data-section="more_world_books_browse"${browseOpen}>
            <summary>
              <span class="wc-mono" style="color:var(--wc-text-dim)">Browse all books</span>
              <span class="wc-mono wc-mute">${esc(cat.books.length)}</span>
            </summary>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
              <input class="wc-input" type="search" data-bind="worldBookSearch" value="${esc(ui.worldBookSearch ?? "")}" placeholder="Search books…" aria-label="Search World Books" />
              <div data-list="worldBook">${renderWorldBookList(state, ui)}</div>
            </div>
          </details>
          <div class="wc-seg-pills" role="group" aria-label="World Book Context options" style="margin-top:4px">
            <button class="wc-seg-pill${cfg.feedPreTurn ? " active" : ""}" data-action="toggle_world_book_opt" data-key="feedPreTurn" type="button" aria-pressed="${cfg.feedPreTurn ? "true" : "false"}" title="Send relevant entries to pre-turn Decision AI">Pre-turn</button>
            <button class="wc-seg-pill${cfg.feedPostTurn ? " active" : ""}" data-action="toggle_world_book_opt" data-key="feedPostTurn" type="button" aria-pressed="${cfg.feedPostTurn ? "true" : "false"}" title="Send relevant entries to post-turn Decision audits">Post-turn</button>
            <button class="wc-seg-pill${cfg.dedupeRecall ? " active" : ""}" data-action="toggle_world_book_opt" data-key="dedupeRecall" type="button" aria-pressed="${cfg.dedupeRecall ? "true" : "false"}" title="Skip Weft recall items already in linked World Books">Dedupe</button>
          </div>
        </div>
      </details>
  `;
}

function renderCortexSettings(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config.cortexMemory ?? { enabled: false, topK: 6, maxChars: 600 };
  const status = state.cortexStatus ?? {
    supported: Boolean(state.capabilities?.cortex),
    lastMatchedCount: 0,
    lastError: null,
    lastQueriedAt: null,
  };
  const open = ui.openSections.has("more_cortex") ? " open" : "";
  const badge = status.lastError
    ? `<span class="wc-tag danger">err</span>`
    : cfg.enabled
      ? `<span class="wc-tag ok">on</span>`
      : `<span class="wc-mono wc-mute">off</span>`;

  return `
      <details class="wc-fold" data-section="more_cortex"${open}>
        <summary><span>Memory Cortex (Native)</span><span class="wc-row" style="gap:6px">${badge}<span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px">
          <div class="wc-subtle">
            Optional read-only link to Lumiverse&rsquo;s built-in <strong>Memory Cortex</strong> vector &amp; entity graph (separate from LumiBooks). Feeds top matches to the Decision AI only.
          </div>
          <div class="wc-group-row" style="padding:6px 0">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Use Memory Cortex</span>
              <span class="wc-group-row-sub">${
                !status.supported
                  ? "Host does not expose spindle.memories.cortex."
                  : cfg.enabled && status.lastQueriedAt
                    ? `${esc(status.lastMatchedCount)} memor${status.lastMatchedCount === 1 ? "y" : "ies"} matched last turn`
                    : "Off by default (zero extra latency when unused)."
              }</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_cortex_enabled"${cfg.enabled ? " checked" : ""}${!status.supported ? " disabled" : ""} aria-label="Use native Memory Cortex" />
          </div>
          ${status.lastError ? `<div class="wc-error-banner" style="margin:2px 0"><div class="wc-error-banner-msg">${esc(status.lastError)}</div></div>` : ""}
        </div>
      </details>
  `;
}

function renderPresetVarControl(v: BackendStatePayload["preset"]["variables"][number]): string {
  if (v.type === "switch") {
    const on = Number(v.value) === 1;
    return `<div class="wc-group-row wc-lazy"><div class="wc-group-row-main"><span class="wc-group-row-title">${esc(v.label || v.name)}</span><span class="wc-group-row-sub">${esc(v.blockName)}</span></div><input class="wc-switch" type="checkbox" data-action="set_preset_var_switch" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}"${on ? " checked" : ""} aria-label="${esc(v.label || v.name)}" /></div>`;
  }
  let control = "";
  if (v.type === "select") {
    control = `<select class="wc-select" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${v.options.map(o => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  } else if (v.type === "slider") {
    control = `<div class="wc-nowrap"><input type="range" style="flex:1;accent-color:var(--wc-accent)" min="${esc(v.min ?? 0)}" max="${esc(v.max ?? 100)}" step="${esc(v.step ?? 1)}" value="${esc(v.value)}" data-action="set_preset_var_number" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" /><span class="wc-tag">${esc(v.value)}</span></div>`;
  } else if (v.type === "textarea") {
    control = `<textarea class="wc-textarea" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${esc(v.value)}</textarea>`;
  } else {
    control = `<input class="wc-input" type="text" value="${esc(v.value)}" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" />`;
  }
  return `<div class="wc-group-row col wc-lazy" style="gap:6px"><div class="wc-row-between"><span class="wc-group-row-title">${esc(v.label || v.name)}</span><span class="wc-mono wc-mute">${esc(v.blockName)}</span></div>${control}</div>`;
}
