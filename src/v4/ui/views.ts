/**
 * Weft Companion v4.1 — Crimson Journal Views
 *
 * Pure, strictly escaped HTML renderers for Home, Cast, World, Codex and More.
 * List sections are exported separately so WeftJournalShell can perform
 * surgical DOM updates when searching without disturbing input focus.
 */

import type { BackendStatePayload } from "../backendApp";
import { attributeModifier } from "../parsers/mechanics";
import {
  COMPANION_THEMES,
  DECISION_PROFILES,
  HOME_CARD_IDS,
  HOME_PRESETS,
  SURPRISE_SOURCE_KEYS,
  type HomeCardId,
} from "../runtime/config";
import { THEME_PALETTES } from "./themes";
import { ICONS } from "./icons";

export type NavTab = "home" | "cast" | "world" | "codex" | "more";
export type CastFilter = "all" | "present" | "offscreen" | "pinned";
export type CodexSubTab = "inventory" | "quests" | "rpg" | "lore" | "docs" | "comms";

export interface UiLocalState {
  tab: NavTab;
  castFilter: CastFilter;
  castSearch: string;
  codexTab: CodexSubTab;
  codexSearch: string;
  presetSearch: string;
  revealedSpoilers: Set<string>;
  openSections: Set<string>;
  decisionTestMessage: string | null;
  decisionTestOk: boolean | null;
  timeskipSpan: string;
  timeskipActivity: string;
  pendingDeleteId: string | null;
  busyActions: Set<string>;
}

const ARC_ORDER = ["Setup", "Escalation", "Complication", "Crisis", "Resolution"] as const;
const ARC_SHORT: Record<string, string> = {
  Setup: "Setup",
  Escalation: "Rising",
  Complication: "Twist",
  Crisis: "Crisis",
  Resolution: "Resolve",
};
const PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"] as const;
const HOME_CARD_LABELS: Record<HomeCardId, string> = {
  scene: "Scene & Arc",
  turn_changes: "Turn Changes",
  actions: "Action Center",
  cast: "In Scene & Pinned",
  rpg: "RPG Vitals",
  quests: "Quest Deadlines",
  events: "Active Timers",
};

export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Formats CYOA prose safely: escapes ALL raw HTML first, then wraps *action*, **bold**, and "dialogue". */
export function formatActionText(raw: string): string {
  let safe = esc(raw);
  safe = safe.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*([^*\n]+)\*/g, `<em class="wc-act-em">$1</em>`);
  safe = safe.replace(/&quot;((?:(?!&quot;)[^\n]){1,360})&quot;/g, `<span class="wc-act-q">“$1”</span>`);
  return safe;
}

function initialChar(name: string): string {
  const ch = name.trim().charAt(0);
  return ch ? ch.toUpperCase() : "?";
}

function meterBar(
  label: string,
  value: number | null,
  max: number,
  cls: "bond" | "spark" | "heat" | "hp" | "sp" | "mp" | "xp",
  stage = "",
  ticks = false,
): string {
  const known = value !== null && value !== undefined;
  const pct = known && max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return `
    <div class="wc-bar-row wc-m-${cls}">
      <div class="wc-bar-meta">
        <span class="wc-bar-name">${esc(label)}${stage ? `<span class="wc-bar-stage">· ${esc(stage)}</span>` : ""}</span>
        <span class="wc-num">${known ? `${esc(value)}/${esc(max)}` : "—"}</span>
      </div>
      <div class="wc-bar${ticks ? " ticks" : ""}"><div class="wc-bar-fill" style="width:${pct}%"></div></div>
    </div>
  `;
}

function arcStepper(currentArc: string | null): string {
  const idx = Math.max(
    0,
    ARC_ORDER.findIndex(a => a.toLowerCase() === (currentArc ?? "Setup").toLowerCase()),
  );
  return `
    <div class="wc-stepper" role="group" aria-label="Story arc">
      ${ARC_ORDER.map((arc, i) => {
        const cls = i < idx ? "done" : i === idx ? "active" : "";
        return `<button class="wc-step ${cls}" data-action="set_world_arc_btn" data-arc="${arc}" type="button" aria-pressed="${i === idx ? "true" : "false"}">${ARC_SHORT[arc]}</button>`;
      }).join("")}
    </div>
  `;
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
    connHint = "Host Decisions API is unavailable — Companion runs in deterministic mode.";
  } else if (catalog.error) {
    connHint = `Connection listing error: ${catalog.error}`;
  } else if (selectedConn) {
    const parts = [selectedConn.provider];
    if (selectedConn.model) parts.push(selectedConn.model);
    if (selectedConn.hasApiKey === false) parts.push("no API key");
    else if (selectedConn.hasApiKey === true) parts.push("key set");
    connHint = `Using: ${parts.join(" · ")}`;
  } else if (savedConnMissing) {
    connHint = `Saved connection ID "${cfg.decisionConnectionId}" was not found in Lumiverse — pick another or keep override.`;
  } else if (defaultConn) {
    const parts = [defaultConn.provider];
    if (defaultConn.model) parts.push(defaultConn.model);
    if (defaultConn.hasApiKey === false) parts.push("no API key");
    connHint = `Lumiverse default: ${defaultConn.name} (${parts.join(" · ")})`;
  } else if (!catalog.supported) {
    connHint = "Host does not expose connection listing — blank uses Lumiverse default, or enter a Connection ID below.";
  } else if (catalog.connections.length === 0) {
    connHint = "No Decision connections found. Add one in Lumiverse Settings, then tap Refresh.";
  } else {
    connHint = `Using Lumiverse default (${effectiveConn?.name ?? "auto"}).`;
  }

  return `
    <div class="wc-var-item">
      <div class="wc-row-between">
        <strong style="font-size:0.82rem">Connection</strong>
        <button class="wc-btn xs" data-action="refresh_decision_connections" type="button"${busy("refresh_decision_connections")}>${ICONS.refresh} Refresh</button>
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
      <div class="wc-mute">${esc(connHint)}</div>
      ${
        showManualConn
          ? `<div class="wc-nowrap" style="margin-top:2px">
               <input class="wc-input" id="wc-decision-conn-input" type="text" placeholder="Manual Connection ID (blank = default)" value="${esc(cfg.decisionConnectionId)}" aria-label="Manual Decision Connection ID" />
               <button class="wc-btn sm" data-action="save_decision_conn_id" type="button">Save</button>
             </div>`
          : ""
      }
    </div>

    <div class="wc-var-item">
      <div class="wc-row-between">
        <strong style="font-size:0.82rem">Model</strong>
        ${
          catalog.modelsSupported && (effectiveConn || cfg.decisionConnectionId)
            ? `<button class="wc-btn xs" data-action="refresh_decision_models" type="button"${busy("refresh_decision_models")}>${ICONS.refresh} Models</button>`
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
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-decision-model-input" type="text" placeholder="${effectiveConn?.model ? `Default: ${esc(effectiveConn.model)}` : "Custom model ID (blank = default)"}" value="${esc(cfg.decisionModel)}" aria-label="Decision model override" />
        <button class="wc-btn sm" data-action="save_decision_model_id" type="button">Save</button>
        ${cfg.decisionModel ? `<button class="wc-btn sm" data-action="clear_decision_model_id" type="button">Clear</button>` : ""}
      </div>
      ${
        catalog.modelsError
          ? `<div class="wc-mute">Could not load models: ${esc(catalog.modelsError)}</div>`
          : modelsForActive.length === 0
            ? `<div class="wc-mute">${effectiveConn?.model ? `Default model: ${esc(effectiveConn.model)}. Leave blank to use it, or enter an override.` : "Leave blank to use the connection's default model, or enter a model ID."}</div>`
            : `<div class="wc-mute wc-num">${modelsForActive.length} model(s) loaded for ${esc(effectiveConn?.name ?? catalog.modelsConnectionId)}.</div>`
      }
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

/**
 * Single compact status bar (~46px). Lumiverse already renders
 * the drawer title ("Weft Companion   X") right above our root.
 */
export function renderHeader(state: BackendStatePayload | null): string {
  if (!state) {
    return `<div class="wc-health"><span class="wc-status-pill"><span class="wc-dot"></span>Connecting…</span></div>`;
  }
  const turn = state.publicView.turn;
  const presetLabel = state.preset.presetId
    ? state.preset.hasNpcLives
      ? `Weft ${esc(state.preset.versionHint ?? "1.4.1")}`
      : state.preset.isWeft
        ? `Weft ${esc(state.preset.versionHint ?? "")}`.trim()
        : "Non-Weft"
    : "No preset";
  const presetCls = state.preset.isWeft ? "ok" : "warn";
  const aiActive = state.config.decisionProfile !== "deterministic" && state.capabilities.decisions;
  const aiLabel = state.config.decisionProfile === "deterministic"
    ? "Det."
    : aiActive
      ? `${state.config.decisionProfile[0].toUpperCase()}${state.config.decisionProfile.slice(1)}`
      : "No AI";
  const aiCls = aiActive ? "accent" : state.config.decisionProfile === "deterministic" ? "" : "warn";
  const conflictCount = state.conflicts.conflicts.filter(c => c.severity === "conflict").length;

  return `
    <div class="wc-health" role="status" aria-live="polite">
      <span class="wc-status-pill wc-num"><span class="wc-dot" style="color:var(--wc-ok)"></span>T${esc(turn)}</span>
      <button class="wc-status-pill ${presetCls}" data-action="go_section" data-tab="more" data-section="more_bridge" type="button" title="Open Preset Bridge">${state.preset.isWeft ? ICONS.check : ICONS.alert}<span>${presetLabel}</span></button>
      <button class="wc-status-pill ${aiCls}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button" title="Open Decision Director">${aiActive ? ICONS.spark : ""}<span>${esc(aiLabel)}</span></button>
      ${conflictCount > 0 ? `<button class="wc-status-pill danger" data-action="go_section" data-tab="more" data-section="more_bridge" type="button">${ICONS.alert}<span>${conflictCount}</span></button>` : ""}
    </div>
    <button class="wc-icon-btn" data-action="refresh_state" type="button" aria-label="Refresh state and preset">${ICONS.refresh}</button>
  `;
}

export function renderNav(active: NavTab, state: BackendStatePayload | null): string {
  const actionCount = state?.publicView.latestActions.length ?? 0;
  const openFlags = state?.auditFlags.filter(f => !f.dismissed).length ?? 0;
  const conflictCount = state?.conflicts.conflicts.filter(c => c.severity === "conflict").length ?? 0;
  const items: { id: NavTab; label: string; icon: string; badge: number }[] = [
    { id: "home", label: "Home", icon: ICONS.home, badge: openFlags > 0 ? openFlags : actionCount > 0 && active !== "home" ? actionCount : 0 },
    { id: "cast", label: "Cast", icon: ICONS.cast, badge: 0 },
    { id: "world", label: "World", icon: ICONS.world, badge: 0 },
    { id: "codex", label: "Codex", icon: ICONS.codex, badge: 0 },
    { id: "more", label: "More", icon: ICONS.more, badge: conflictCount },
  ];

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

export function renderHome(state: BackendStatePayload): string {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const cards: Record<string, string> = {};

  // Hero Scene Card
  cards.scene = isEmpty
    ? `
      <div class="wc-card hero">
        <div class="wc-card-head">
          <span class="wc-eyebrow">Crimson Journal · v${esc(state.version)}</span>
          <span class="wc-pill accent">${esc(pv.world.arc ?? "Setup")} · ${esc(pv.world.phase ?? "Early Simmer")}</span>
        </div>
        <div class="wc-hero-place">Ready to track your story</div>
        <div class="wc-subtle">Send a reply in Lumiverse or recover messages from this chat. Tracking runs deterministically even without Decision AI.</div>
        ${arcStepper(pv.world.arc)}
        <div class="wc-ready-list">
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Chat Binding</span>
              <span class="wc-ready-sub">${state.chatId === "__preview__" ? "Waiting for active chat" : "Connected to current chat"}</span>
            </div>
            <span class="wc-pill ${state.chatId === "__preview__" ? "warn" : "ok"}">${state.chatId === "__preview__" ? "Pending" : "Live"}</span>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Preset Bridge</span>
              <span class="wc-ready-sub">${state.preset.presetId ? esc(state.preset.presetName ?? "Connected") : esc(presetErrorHint(state.preset.error))}</span>
            </div>
            <span class="wc-pill ${state.preset.isWeft ? "ok" : "warn"}">${state.preset.isWeft ? (state.preset.hasNpcLives ? "v1.4.1" : "Weft") : state.preset.presetId ? "Other" : "Unlinked"}</span>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Decision Director</span>
              <span class="wc-ready-sub">${(() => {
                if (!state.capabilities.decisions) return "Disconnected — deterministic mode";
                const info = resolveActiveDecisionInfo(state);
                const modelBit = state.config.decisionModel || info.effectiveConn?.model || "";
                const connBit = info.selectedConn?.name ?? (state.config.decisionConnectionId || info.defaultConn?.name || "default");
                return `Profile: ${esc(state.config.decisionProfile)} · ${esc(connBit)}${modelBit ? ` / ${esc(modelBit)}` : ""}`;
              })()}</span>
            </div>
            <button class="wc-pill ${state.capabilities.decisions && state.config.decisionProfile !== "deterministic" ? "accent" : ""}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">${state.capabilities.decisions ? "Setup" : "Off"}</button>
          </div>
        </div>
        <div class="wc-row">
          ${state.capabilities.chat && state.chatId !== "__preview__" ? `<button class="wc-btn primary wc-btn-grow" data-action="recover_chat" data-mode="full" type="button">Recover Chat</button>` : ""}
          <button class="wc-btn wc-btn-grow" data-action="go_section" data-tab="more" data-section="more_bridge" type="button">Open Bridge</button>
        </div>
        ${
          state.capabilities.chat && state.chatId !== "__preview__"
            ? `<div class="wc-row" style="justify-content:center">
                 <button class="wc-btn xs" data-action="recover_chat" data-mode="quick" type="button">Quick (4)</button>
                 <button class="wc-btn xs" data-action="recover_chat" data-mode="recent" type="button">Recent (12)</button>
                 <button class="wc-btn xs" data-action="migrate_v3" type="button">Migrate v3</button>
               </div>`
            : ""
        }
      </div>
    `
    : `
      <div class="wc-card hero">
        <div class="wc-card-head">
          <span class="wc-eyebrow">${esc(pv.world.phase ?? "Scene")}</span>
          <span class="wc-pill accent">${esc(pv.world.arc ?? "Setup")}</span>
        </div>
        <div class="wc-hero-place">${esc(pv.world.place ?? "Current Scene")}</div>
        <div class="wc-hero-meta">
          <span class="wc-meta-item wc-num">${ICONS.clock} ${esc(pv.world.clock ?? "No clock")}</span>
          ${
            pv.world.weather || pv.world.temperatureC !== null
              ? `<span class="wc-meta-item">${ICONS.mapPin} ${esc(
                  pv.world.weather
                    ? /\d\s*°?\s*c\b/i.test(pv.world.weather) || pv.world.temperatureC === null
                      ? pv.world.weather
                      : `${pv.world.weather} · ${pv.world.temperatureC}°C`
                    : `${pv.world.temperatureC}°C`,
                )}</span>`
              : ""
          }
        </div>
        ${arcStepper(pv.world.arc)}
      </div>
    `;

  // Quality Alerts
  const queue = state.directorQueue ?? [];
  const activeFlags = state.auditFlags.filter(f => !f.dismissed).slice(0, 4);
  const flagsHtml = activeFlags.length
    ? `<div class="wc-card warn-card">
         <div class="wc-card-head">
           <span class="wc-card-title" style="display:inline-flex;align-items:center;gap:6px">${ICONS.alert} Quality Alerts</span>
           <span class="wc-pill warn wc-num">${activeFlags.length}</span>
         </div>
         <div class="wc-stack">
           ${activeFlags
             .map(f => {
               const fixArmed = queue.some(n => n.sourceFlagId === f.id);
               return `<div class="wc-stack" style="gap:6px;padding:9px 10px;border-radius:10px;background:var(--wc-surface);border:1px solid var(--wc-border)">
                 <div style="min-width:0">
                   <div style="font-size:0.8rem;font-weight:650">${esc(f.message)}</div>
                   <div class="wc-mute wc-num">T${esc(f.turn)} · ${esc(f.kind)}${f.confidence !== null ? ` · ${(f.confidence * 100).toFixed(0)}%` : ""}</div>
                   ${f.excerpt ? `<div class="wc-mute" style="margin-top:4px;padding:4px 8px;border-left:2px solid var(--wc-warn);font-style:italic;word-break:break-word">&ldquo;${esc(f.excerpt)}&rdquo;</div>` : ""}
                 </div>
                 <div class="wc-row" style="justify-content:flex-end;gap:6px">
                   ${
                     fixArmed
                       ? `<span class="wc-pill ok">Fix armed</span>`
                       : `<button class="wc-btn xs primary" data-action="queue_audit_fix" data-id="${esc(f.id)}" type="button">Fix on Next Regen</button>`
                   }
                   <button class="wc-btn xs" data-action="dismiss_flag" data-id="${esc(f.id)}" type="button">Dismiss</button>
                 </div>
               </div>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  // Turn Changes
  const ch = pv.lastTurnChanges;
  cards.turn_changes = ch
    ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-eyebrow">Turn ${esc(ch.turn)} Deltas</span>
           ${ch.elapsedMinutes !== null ? `<span class="wc-pill accent wc-num">+${esc(ch.elapsedMinutes)}m</span>` : ""}
         </div>
         <div class="wc-row">
           ${ch.castAdded.length ? `<span class="wc-pill ok">+${ch.castAdded.length} cast</span>` : ""}
           ${ch.threadsAdded.length ? `<span class="wc-pill">+${ch.threadsAdded.length} thread</span>` : ""}
           ${ch.timersAdded.length ? `<span class="wc-pill warn">+${ch.timersAdded.length} timer</span>` : ""}
           ${ch.newLore.length ? `<span class="wc-pill">+${ch.newLore.length} lore</span>` : ""}
           ${ch.newDocuments ? `<span class="wc-pill">+${ch.newDocuments} doc</span>` : ""}
           ${ch.newArtifacts ? `<span class="wc-pill">+${ch.newArtifacts} prop</span>` : ""}
           ${ch.newDiceCount ? `<span class="wc-pill accent">${ch.newDiceCount} roll</span>` : ""}
           ${ch.expiredEffects.length ? `<span class="wc-pill warn">${ch.expiredEffects.length} expired</span>` : ""}
           ${ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded > 0 ? `<span class="wc-pill">+${ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded} msg</span>` : ""}
           ${!ch.castAdded.length && !ch.threadsAdded.length && !ch.timersAdded.length && !ch.newLore.length && !ch.newDocuments && !ch.newArtifacts && !ch.newDiceCount && !ch.expiredEffects.length && !(ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded) ? `<span class="wc-subtle">Story beat recorded — state unchanged.</span>` : ""}
         </div>
       </div>`
    : "";

  // Action Center (upgraded CYOA cards — strictly escaped before inline emphasis)
  const actions = pv.latestActions;
  cards.actions = actions.length
    ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-card-title">Action Center</span>
           <span class="wc-pill wc-num">${actions.length} · ${esc(state.config.composerSendMode)}</span>
         </div>
         <div class="wc-stack">
           ${actions
             .map(a => {
               const kindKey = a.source === "story" ? (a.kind ?? "careful").toLowerCase() : a.source;
               const modLabel = a.modifier !== null ? `${a.modifier >= 0 ? "+" : ""}${a.modifier}` : null;
               const heatDots =
                 a.heat && Number.isFinite(Number(a.heat)) && Number(a.heat) > 0
                   ? `<span class="wc-heat-dots" aria-hidden="true">${[1, 2, 3]
                       .map(i => `<span class="wc-heat-dot${i <= Number(a.heat) ? " on" : ""}"></span>`)
                       .join("")}</span>`
                   : "";
               return `<button class="wc-action-btn wc-k-${esc(kindKey)}" data-action="tap_choice" data-id="${esc(a.id)}" type="button">
                 <div class="wc-action-head">
                   <div class="wc-action-meta">
                     <span class="wc-action-kind">${esc(a.source === "story" ? (a.kind ?? "choice") : a.source)}</span>
                     ${a.context ? `<span class="wc-action-ctx">${esc(a.context)}</span>` : ""}
                     ${modLabel ? `<span class="wc-pill accent wc-num">${ICONS.dice} DC12 ${esc(modLabel)}</span>` : ""}
                     ${a.heat ? `<span class="wc-pill warn wc-num">${ICONS.flame} ${esc(a.heat)}${heatDots}</span>` : ""}
                   </div>
                   <span class="wc-action-go" aria-hidden="true">›</span>
                 </div>
                 <div class="wc-action-text">${formatActionText(a.text)}</div>
                 ${a.stakes || a.requirement ? `<div class="wc-action-foot">${a.stakes ? `<span>${esc(a.stakes)}</span>` : ""}${a.requirement ? `<span class="wc-pill">Req: ${esc(a.requirement)}</span>` : ""}</div>` : ""}
               </button>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  // Cast Highlights
  const highlightCast = [...pv.cast].filter(c => c.pinned || c.presence === "present").slice(0, 4);
  cards.cast = highlightCast.length
    ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-card-title">In Scene &amp; Pinned</span>
           <button class="wc-btn xs" data-action="go_tab" data-tab="cast" type="button">All (${pv.cast.length})</button>
         </div>
         <div class="wc-grid-auto wc-stack">
           ${highlightCast
             .map(
               c => `<div class="wc-var-item">
                 <div class="wc-nowrap">
                   <div class="wc-avatar sm ${c.presence === "present" ? "present" : ""}${c.pinned ? " pinned" : ""}">${esc(initialChar(c.name))}</div>
                   <div style="min-width:0;flex:1">
                     <div style="font-size:0.86rem;font-weight:700">${esc(c.name)}</div>
                     <div class="wc-mute">${esc(c.roles[0] || c.mood || c.presence)}</div>
                   </div>
                   <span class="wc-pill ${c.presence === "present" ? "ok" : ""}">${esc(c.presence)}</span>
                 </div>
                 <div class="wc-stack" style="gap:5px;margin-top:2px">
                   ${meterBar("Bond", c.meters.bond?.value ?? null, 100, "bond", c.meters.bond?.stage ?? "")}
                   ${meterBar("Spark", c.meters.spark?.value ?? null, 100, "spark", c.meters.spark?.stage ?? "")}
                   ${c.meters.heat ? meterBar("Heat", c.meters.heat.value, 100, "heat", c.meters.heat.stage) : ""}
                 </div>
               </div>`,
             )
             .join("")}
         </div>
       </div>`
    : "";

  // Compact RPG Vitals
  cards.rpg = pv.rpg.hasStatus
    ? `<div class="wc-card">
         <div class="wc-card-head">
           <div>
             <span class="wc-card-title">${esc(pv.rpg.name ?? "Player")}</span>
             <span class="wc-mute wc-num"> · Lv ${esc(pv.rpg.level ?? "?")}${pv.rpg.rank ? ` · Rank ${esc(pv.rpg.rank)}` : ""}</span>
           </div>
           ${pv.rpg.cash ? `<span class="wc-pill ok wc-num">${esc(pv.rpg.cash.raw)}</span>` : ""}
         </div>
         <div class="wc-grid-2">
           ${pv.rpg.hp ? meterBar("HP", pv.rpg.hp.current, pv.rpg.hp.maximum ?? pv.rpg.hp.current, "hp") : ""}
           ${pv.rpg.sp ? meterBar("SP", pv.rpg.sp.current, pv.rpg.sp.maximum ?? pv.rpg.sp.current, "sp") : ""}
           ${pv.rpg.mp ? meterBar("MP", pv.rpg.mp.current, pv.rpg.mp.maximum ?? pv.rpg.mp.current, "mp") : ""}
           ${pv.rpg.xp ? meterBar("XP", pv.rpg.xp.current, pv.rpg.xp.maximum ?? 100, "xp") : ""}
         </div>
       </div>`
    : "";

  // Deadlines
  cards.quests = state.deadlines.length
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Deadlines</span><span class="wc-pill warn wc-num">${state.deadlines.length}</span></div>
         <div class="wc-stack">
           ${state.deadlines
             .map(d => {
               const urgent = d.minutesRemaining !== null && d.minutesRemaining < 60;
               const rem = d.minutesRemaining === null
                 ? d.deadline
                 : d.minutesRemaining < 0
                   ? `Passed (${d.deadline})`
                   : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m`;
               return `<div class="wc-row-between"><div style="min-width:0;flex:1"><div style="font-size:0.82rem;font-weight:650">${esc(d.objectiveText)}</div><div class="wc-mute">${esc(d.questTitle)}</div></div><span class="wc-pill wc-num ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : urgent ? "warn" : ""}">${esc(rem)}</span></div>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  // Active Timers
  cards.events = pv.world.activeTimers.length
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Active Timers</span><button class="wc-btn xs" data-action="go_tab" data-tab="world" type="button">World</button></div>
         <div class="wc-stack">
           ${pv.world.activeTimers
             .map(t => `<div class="wc-row-between"><span style="font-size:0.82rem;min-width:0;flex:1">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-pill wc-num ${t.remainingTurns <= 1 ? "danger" : "warn"}">${esc(t.remainingTurns)}t</span>` : ""}</div>`)
             .join("")}
         </div>
       </div>`
    : "";

  // Director's Queue & Last Recall (live co-GM control)
  const offscreenNpc = state.publicView.cast.find(c => c.presence === "offscreen") ?? null;
  const topTimer = pv.world.activeTimers[0] ?? null;
  const lastRecall = state.lastRecall;
  const directorCardHtml =
    state.chatId !== "__preview__"
      ? `<div class="wc-card">
           <div class="wc-card-head">
             <span class="wc-card-title" style="display:inline-flex;align-items:center;gap:6px">${ICONS.spark} Director&rsquo;s Queue</span>
             <span class="wc-row" style="gap:4px">
               ${queue.length ? `<span class="wc-pill accent wc-num">${queue.length} armed</span><button class="wc-btn xs" data-action="clear_director_queue" type="button">Clear</button>` : `<span class="wc-pill">One-shot</span>`}
             </span>
           </div>
           ${
             queue.length
               ? `<div class="wc-stack">
                    ${queue
                      .map(
                        n => `<div class="wc-row-between" style="padding:7px 10px;border-radius:10px;background:${n.kind === "guardrail" ? "var(--wc-warn-soft)" : "var(--wc-accent-soft)"};border:1px solid color-mix(in oklab,${n.kind === "guardrail" ? "var(--wc-warn)" : "var(--wc-accent)"} 34%,transparent)">
                          <span style="font-size:0.8rem;min-width:0;flex:1">${n.kind === "guardrail" ? `<span class="wc-pill warn" style="margin-right:6px">Fix</span>` : ""}${esc(n.text)}</span>
                          <button class="wc-btn xs" data-action="remove_director_note" data-id="${esc(n.id)}" type="button" aria-label="Remove queued note">&times;</button>
                        </div>`,
                      )
                      .join("")}
                  </div>`
               : ""
           }
           <div class="wc-chip-row">
             <button class="wc-chip" data-action="quick_director_note" data-kind="pace" data-text="Slow down and linger on this moment without rushing or skipping ahead." type="button">Slow down</button>
             <button class="wc-chip" data-action="quick_director_note" data-kind="complication" data-text="Introduce one grounded, character-true complication or friction point." type="button">Complication</button>
             <button class="wc-chip" data-action="quick_director_note" data-kind="atmosphere" data-text="Shift the scene atmosphere subtly with weather, lighting, or ambient sound." type="button">Mood shift</button>
             ${offscreenNpc ? `<button class="wc-chip" data-action="quick_director_note" data-kind="comms" data-text="Have ${esc(offscreenNpc.name)} send a brief, natural in-character text message." type="button">Text: ${esc(offscreenNpc.name)}</button>` : ""}
             ${topTimer ? `<button class="wc-chip" data-action="quick_director_note" data-kind="timer" data-text="Naturally foreshadow or advance the active timer: ${esc(topTimer.label)}." type="button">Advance timer</button>` : ""}
           </div>
           <div class="wc-nowrap">
             <input class="wc-input" id="wc-director-note-input" data-bind="directorNote" type="text" maxlength="280" placeholder="Secret nudge for next turn…" aria-label="Director note for next turn" />
             <button class="wc-btn sm primary" data-action="queue_director_note" type="button">Queue</button>
           </div>
           ${
             lastRecall
               ? `<details class="wc-details" style="border-radius:12px" data-section="home_last_recall">
                    <summary style="min-height:36px;padding:7px 10px;font-size:0.78rem">
                      <span>Recalled ${lastRecall.items.length} memor${lastRecall.items.length === 1 ? "y" : "ies"} · T${esc(lastRecall.turn)}${lastRecall.dedupSkipped ? ` · ${esc(lastRecall.dedupSkipped)} deduped` : ""}</span>
                      <span class="wc-row"><span class="wc-pill">${esc(lastRecall.source)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span>
                    </summary>
                    <div class="wc-details-body" style="padding:8px 10px;gap:6px">
                      ${
                        lastRecall.items.length
                          ? lastRecall.items
                              .map(
                                item => `<div class="wc-var-item" style="padding:7px 9px;gap:3px">
                                  <div class="wc-row-between"><strong style="font-size:0.76rem">${esc(item.label)}</strong><span class="wc-pill wc-num">${esc(item.kind)} · T${esc(item.turn)}</span></div>
                                  <div class="wc-mute">${esc(item.text)}</div>
                                </div>`,
                              )
                              .join("")
                          : `<div class="wc-mute">No extra memories needed for that turn (${esc(lastRecall.dedupSkipped)} already in context).</div>`
                      }
                    </div>
                  </details>`
               : `<div class="wc-mute">${state.config.features.memoryRecall ? `Memory Recall active (${esc(state.config.memoryRecallMode === "full" ? "Full" : "State only")}) — will surface relevant facts automatically.` : "Memory Recall is turned off in More → Decision Director."}</div>`
           }
         </div>`
      : "";

  const ordered = state.config.homeLayout.order
    .filter(id => !hidden.has(id) && cards[id])
    .map(id => cards[id]);

  // Compact spoiler-safe "Previously On…" card when returning to an active story
  const recap = state.previouslyOn;
  const recapCardHtml =
    recap && state.chatId !== "__preview__"
      ? `<details class="wc-details" data-section="home_previously_on">
           <summary>
             <span style="display:inline-flex;align-items:center;gap:6px">${ICONS.codex} Previously On&hellip;</span>
             <span class="wc-row"><span class="wc-pill wc-num">T${esc(recap.turn)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span>
           </summary>
           <div class="wc-details-body" style="gap:7px">
             <div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(recap.headline)}</strong></div>
             <div class="wc-mute">${esc(recap.settingLine)}</div>
             ${recap.presentNames.length ? `<div class="wc-row">${recap.presentNames.map(n => `<span class="wc-pill ok">${esc(n)}</span>`).join("")}</div>` : ""}
             ${recap.meterShifts.length ? `<div class="wc-stack" style="gap:3px"><div class="wc-eyebrow">Relationship Shifts</div>${recap.meterShifts.map(s => `<div class="wc-mute wc-num">${esc(s)}</div>`).join("")}</div>` : ""}
             ${recap.openHooks.length ? `<div class="wc-stack" style="gap:3px"><div class="wc-eyebrow">Open Hooks</div>${recap.openHooks.map(h => `<div class="wc-mute">${esc(h)}</div>`).join("")}</div>` : ""}
             <div class="wc-row" style="justify-content:flex-end">
               <button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Copy Recap</button>
               <button class="wc-btn xs" data-action="go_tab" data-tab="world" type="button">Chronicle</button>
             </div>
           </div>
         </details>`
      : "";

  return `${flagsHtml}${ordered.join("")}${recapCardHtml}${directorCardHtml}`;
}

export function renderCastList(state: BackendStatePayload, ui: UiLocalState): string {
  const q = ui.castSearch.trim().toLowerCase();
  const list = state.rawCast.characters
    .filter(c => {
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
    return `<div class="wc-card wc-empty"><div>No characters match this filter yet.</div><div class="wc-mute">Needs Weft <code>tracker_mode="compact"</code> or <code>relations="hidden"</code>, Recover Chat, or add one manually above.</div></div>`;
  }

  return list
    .map((c, idx) => {
      const revealed = state.config.autoRevealSpoilers || ui.revealedSpoilers.has(c.id);
      const hasPrivate = Boolean(c.thought || c.secret);
      const lazyCls = idx >= 3 ? " wc-lazy" : "";
      return `<div class="wc-card${lazyCls}">
        <div class="wc-nowrap">
          <div class="wc-avatar ${c.presence === "present" ? "present" : ""}${c.pinned ? " pinned" : ""}">${esc(initialChar(c.name))}</div>
          <div style="min-width:0;flex:1">
            <div class="wc-card-title">${esc(c.name)}</div>
            <div class="wc-mute">${esc(c.roles.join(" · ") || "Character")}${c.aliases.length ? ` · aka ${esc(c.aliases.join(", "))}` : ""}</div>
          </div>
          <button class="wc-btn xs ${c.presence === "present" ? "active" : ""}" data-action="toggle_char_presence" data-id="${esc(c.id)}" data-presence="${esc(c.presence)}" type="button">${esc(c.presence)}</button>
          <button class="wc-icon-btn" style="width:32px;height:32px;min-width:32px;min-height:32px;${c.pinned ? "color:var(--wc-accent-text);border-color:var(--wc-accent);background:var(--wc-accent-soft);" : ""}" data-action="toggle_pin" data-id="${esc(c.id)}" data-pinned="${c.pinned ? "1" : "0"}" type="button" aria-label="${c.pinned ? "Unpin" : "Pin"} ${esc(c.name)}">${ICONS.pin}</button>
        </div>
        <div class="wc-stack" style="gap:7px">
          ${meterBar("Bond", c.meters.bond?.value ?? null, 100, "bond", c.meters.bond?.stage ?? "", true)}
          ${meterBar("Spark", c.meters.spark?.value ?? null, 100, "spark", c.meters.spark?.stage ?? "", true)}
          ${meterBar("Heat", c.meters.heat?.value ?? null, 100, "heat", c.meters.heat?.stage ?? "", true)}
        </div>
        <div class="wc-row">
          <button class="wc-btn xs wc-num" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="bond" data-delta="-2" type="button">Bond −2</button>
          <button class="wc-btn xs wc-num" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="bond" data-delta="2" type="button">Bond +2</button>
          <button class="wc-btn xs wc-num" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="spark" data-delta="-2" type="button">Spark −2</button>
          <button class="wc-btn xs wc-num" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="spark" data-delta="2" type="button">Spark +2</button>
          ${c.meters.heat ? `<button class="wc-btn xs wc-num" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="heat" data-delta="-5" type="button">Heat −5</button><button class="wc-btn xs wc-num" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="heat" data-delta="5" type="button">Heat +5</button>` : ""}
        </div>
        <div class="wc-row-between">
          <div class="wc-row">
            <button class="wc-btn xs${c.locks.bond ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="bond" data-locked="${c.locks.bond ? "1" : "0"}" type="button">${c.locks.bond ? ICONS.lock : ICONS.unlock} Bond</button>
            <button class="wc-btn xs${c.locks.spark ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="spark" data-locked="${c.locks.spark ? "1" : "0"}" type="button">${c.locks.spark ? ICONS.lock : ICONS.unlock} Spark</button>
            <button class="wc-btn xs${c.locks.heat ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="heat" data-locked="${c.locks.heat ? "1" : "0"}" type="button">${c.locks.heat ? ICONS.lock : ICONS.unlock} Heat</button>
          </div>
          <button class="wc-btn xs${ui.pendingDeleteId === c.id ? " danger" : ""}" data-action="delete_character" data-id="${esc(c.id)}" type="button">${ui.pendingDeleteId === c.id ? "Confirm?" : "Delete"}</button>
        </div>
        ${
          c.mood || c.outfit || c.activity || c.want
            ? `<div class="wc-row">
                 ${c.mood ? `<span class="wc-pill">Mood: ${esc(c.mood)}</span>` : ""}
                 ${c.outfit ? `<span class="wc-pill">${esc(c.outfit)}</span>` : ""}
                 ${c.activity ? `<span class="wc-pill">${esc(c.activity)}</span>` : ""}
                 ${c.want ? `<span class="wc-pill accent">Wants: ${esc(c.want)}</span>` : ""}
               </div>`
            : ""
        }
        ${
          c.addresses.length
            ? `<div class="wc-row">${c.addresses.map(a => `<span class="wc-pill">${esc(a.speaker)} → ${esc(a.term)}</span>`).join("")}</div>`
            : ""
        }
        ${
          hasPrivate
            ? `<div class="wc-spoiler">
                 <div class="wc-row-between">
                   <span class="wc-eyebrow">Private Notes · Spoiler-Safe</span>
                   <button class="wc-btn xs" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                 </div>
                 ${
                   revealed
                     ? `<div class="wc-stack" style="gap:4px">
                          ${c.thought ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Thought:</strong> ${esc(c.thought)}</div>` : ""}
                          ${c.secret ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Secret:</strong> ${esc(c.secret)}</div>` : ""}
                        </div>`
                     : ""
                 }
               </div>`
            : ""
        }
        <div class="wc-mute wc-num">Last seen T${esc(c.lastUpdatedTurn)}${c.lastPresentTurn !== null ? ` · Last present T${esc(c.lastPresentTurn)}` : ""}</div>
      </div>`;
    })
    .join("");
}

export function renderCast(state: BackendStatePayload, ui: UiLocalState): string {
  const all = state.rawCast.characters;
  const presentCount = all.filter(c => c.presence === "present").length;
  const offCount = all.filter(c => c.presence === "offscreen").length;
  const pinCount = all.filter(c => c.pinned).length;
  const addOpen = ui.openSections.has("cast_add") ? " open" : "";

  return `
    <div class="wc-sticky-tools">
      <div class="wc-search-wrap">
        <span class="wc-search-ico">${ICONS.search}</span>
        <input class="wc-input" data-bind="castSearch" type="search" placeholder="Search cast, alias or role…" value="${esc(ui.castSearch)}" aria-label="Search cast" />
      </div>
      <div class="wc-seg" role="group" aria-label="Filter cast">
        ${([
          ["all", `All (${all.length})`],
          ["present", `Here (${presentCount})`],
          ["offscreen", `Away (${offCount})`],
          ["pinned", `Pin (${pinCount})`],
        ] as [CastFilter, string][])
          .map(
            ([id, label]) =>
              `<button class="wc-seg-btn${ui.castFilter === id ? " active" : ""}" data-action="cast_filter" data-filter="${id}" type="button" aria-pressed="${ui.castFilter === id ? "true" : "false"}">${label}</button>`,
          )
          .join("")}
      </div>
    </div>
    <details class="wc-details" data-section="cast_add"${addOpen}>
      <summary><span style="display:inline-flex;align-items:center;gap:6px">${ICONS.plus} Add Character</span><span class="wc-details-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-details-body">
        <input class="wc-input" id="wc-add-npc-name" placeholder="Name" aria-label="Character name" />
        <input class="wc-input" id="wc-add-npc-role" placeholder="Role (optional)" aria-label="Character role" />
        <button class="wc-btn primary" data-action="add_character" type="button">Add to Cast</button>
      </div>
    </details>
    <div class="wc-list-stack" data-list="cast">${renderCastList(state, ui)}</div>
  `;
}

export function renderWorld(state: BackendStatePayload, ui: UiLocalState): string {
  const w = state.rawWorld;
  return `
    <div class="wc-card hero">
      <div class="wc-card-head">
        <span class="wc-eyebrow">Story Pace &amp; Arc</span>
        <span class="wc-pill accent">${esc(w.phase ?? "Early Simmer")}</span>
      </div>
      <div class="wc-hero-place">${esc(w.place?.raw ?? "No location tracked")}</div>
      <div class="wc-hero-meta wc-num">
        <span class="wc-meta-item">${ICONS.clock} ${esc(w.clock?.raw ?? "No clock")}</span>
        ${w.weather ? `<span>${esc(w.weather)}</span>` : ""}
      </div>
      ${arcStepper(w.arc)}
      <div class="wc-chip-row">
        ${PHASES.map(p => `<button class="wc-chip${w.phase === p ? " active" : ""}" data-action="set_world_phase_btn" data-phase="${p}" type="button">${p}</button>`).join("")}
      </div>
    </div>

    <details class="wc-details" data-section="world_edit_scene"${ui.openSections.has("world_edit_scene") ? " open" : ""}>
      <summary><span>Edit Scene Clock, Place &amp; Weather</span><span class="wc-details-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-details-body">
        <input class="wc-input" id="wc-edit-clock" placeholder="Clock, e.g. Monday, 14 Oct, 19:30" value="${esc(w.clock?.raw ?? "")}" aria-label="Scene clock" />
        <input class="wc-input" id="wc-edit-place" placeholder="Location, e.g. Marine Drive | Rainy pier" value="${esc(w.place?.raw ?? "")}" aria-label="Scene location" />
        <input class="wc-input" id="wc-edit-weather" placeholder="Weather, e.g. Light mist, 24°C" value="${esc(w.weather ?? "")}" aria-label="Scene weather" />
        <button class="wc-btn sm primary" data-action="save_world_scene" type="button">Save Scene &amp; Lock</button>
      </div>
    </details>

    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Timeskip Builder</span><span class="wc-mute">Insert only</span></div>
      <div class="wc-chip-row">
        ${["15 minutes", "1 hour", "3 hours", "next morning", "next day"]
          .map(span => `<button class="wc-chip" data-action="preset_timeskip" data-span="${span}" type="button">+ ${span}</button>`)
          .join("")}
      </div>
      <div class="wc-grid-2-resp">
        <input class="wc-input" data-bind="timeskipSpan" placeholder="Span, e.g. 2 hours" value="${esc(ui.timeskipSpan)}" aria-label="Timeskip duration" />
        <input class="wc-input" data-bind="timeskipActivity" placeholder="Activity (optional)" value="${esc(ui.timeskipActivity)}" aria-label="Timeskip activity" />
      </div>
      <button class="wc-btn primary" data-action="insert_timeskip" type="button">Insert [Skip: …] in Composer</button>
    </div>

    ${
      (state.worldPulse?.length ?? 0) > 0 || state.lastWorldTick
        ? `<div class="wc-card">
             <div class="wc-card-head">
               <span class="wc-card-title" style="display:inline-flex;align-items:center;gap:6px">${ICONS.world} World Pulse &middot; Offscreen Lives</span>
               <span class="wc-pill ${state.config.features.worldTick ? "ok" : ""}">${state.config.features.worldTick ? (state.lastWorldTick ? `T${esc(state.lastWorldTick.turn)}` : "Live") : "Off"}</span>
             </div>
             ${
               state.worldPulse && state.worldPulse.length
                 ? `<div class="wc-stack">
                      ${state.worldPulse
                        .slice(0, 5)
                        .map(
                          item => `<div class="wc-var-item">
                            <div class="wc-row-between">
                              <strong style="font-size:0.82rem;min-width:0;flex:1">${esc(item.label)}</strong>
                              <span class="wc-pill wc-num ${item.urgent ? "warn" : ""}">${esc(item.kind === "timer_due" ? "Timer" : item.kind === "seed_ripe" ? `Seed ${item.staleTurns}t` : `Away ${item.staleTurns}t`)}</span>
                            </div>
                            <div class="wc-mute">${esc(item.summary)}</div>
                            <div class="wc-row" style="justify-content:flex-end">
                              <button class="wc-btn xs primary" data-action="quick_director_note" data-kind="${esc(item.actionKind)}" data-text="${esc(item.actionNote)}" type="button">${esc(item.actionLabel)}</button>
                            </div>
                          </div>`,
                        )
                        .join("")}
                    </div>`
                 : `<div class="wc-subtle">No stale offscreen cast, due timers, or ripening seeds right now.</div>`
             }
             ${
               state.lastWorldTick
                 ? `<div class="wc-mute wc-num">Last auto-tick T${esc(state.lastWorldTick.turn)}${state.lastWorldTick.npcLivesActive ? " · npc_lives anchor" : ""}${state.lastWorldTick.timeskipTriggered ? " · post-timeskip" : ""}: ${esc(state.lastWorldTick.items.map(i => i.label).join(", "))}</div>`
                 : ""
             }
           </div>`
        : ""
    }

    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Plot Threads</span><span class="wc-pill wc-num">${w.threads.length}</span></div>
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-add-thread-text" placeholder="Add plot thread…" style="flex:1" aria-label="New thread" />
        <button class="wc-btn sm primary" data-action="add_thread" type="button">Add</button>
      </div>
      <div class="wc-stack">
        ${
          w.threads.length
            ? w.threads
                .map(
                  t => `<div class="wc-var-item">
                    <div class="wc-row-between">
                      <span style="font-size:0.84rem;min-width:0;flex:1">${esc(t.text)}</span>
                      <span class="wc-pill ${t.status === "active" ? (t.activeInLatest ? "ok" : "warn") : ""}">${esc(t.status === "active" && !t.activeInLatest ? "held" : t.status)}</span>
                    </div>
                    <div class="wc-row-between">
                      <span class="wc-mute wc-num">T${esc(t.firstSeenTurn)}–T${esc(t.lastSeenTurn)}</span>
                      <button class="wc-btn xs" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                    </div>
                  </div>`,
                )
                .join("")
            : `<div class="wc-subtle">No threads tracked yet.</div>`
        }
      </div>
    </div>

    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Timers &amp; Seeds</span><span class="wc-pill wc-num">${w.timers.length + w.seeds.length}</span></div>
      <div class="wc-grid-2">
        <input class="wc-input" id="wc-add-timer-label" placeholder="Timer label…" aria-label="Timer label" />
        <input class="wc-input" id="wc-add-timer-turns" type="number" min="0" placeholder="Turns" aria-label="Turns remaining" />
      </div>
      <button class="wc-btn sm primary" data-action="add_timer" type="button">Add Timer</button>
      <div class="wc-stack">
        ${w.timers
          .map(
            t => `<div class="wc-var-item">
              <div class="wc-row-between">
                <div style="min-width:0;flex:1"><div style="font-size:0.83rem;font-weight:650">${esc(t.label)}</div>${t.detail ? `<div class="wc-mute">${esc(t.detail)}</div>` : ""}</div>
                <span class="wc-pill wc-num ${t.status === "active" ? (t.remainingTurns !== null && t.remainingTurns <= 1 ? "danger" : "warn") : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)}t` : esc(t.status)}</span>
              </div>
              <div class="wc-row-between">
                <span class="wc-mute wc-num">${t.activeInLatest ? "In latest snapshot" : "Earlier turn"}</span>
                <button class="wc-btn xs" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Mark Resolved" : "Reopen"}</button>
              </div>
            </div>`,
          )
          .join("")}
        ${w.seeds
          .map(s => `<div class="wc-var-item"><div class="wc-row-between"><span style="font-size:0.83rem">${esc(s.label)}</span><span class="wc-pill wc-num">${s.ageTurns !== null ? `age ${esc(s.ageTurns)}` : "seed"}</span></div>${s.detail ? `<div class="wc-mute">${esc(s.detail)}</div>` : ""}</div>`)
          .join("")}
      </div>
    </div>

    ${
      state.meterHistory && state.meterHistory.length
        ? `<div class="wc-card">
             <div class="wc-card-head">
               <span class="wc-card-title">Relationship Chronicle</span>
               <span class="wc-row">
                 <span class="wc-pill wc-num">${state.meterHistory.length}</span>
                 ${state.previouslyOn ? `<button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Recap</button>` : ""}
               </span>
             </div>
             <div class="wc-stack">
               ${state.meterHistory
                 .slice(0, 14)
                 .map(entry => {
                   const positive = entry.delta !== null && entry.delta > 0;
                   const negative = entry.delta !== null && entry.delta < 0;
                   const pillCls = positive ? "ok" : negative ? "danger" : "";
                   const deltaLabel =
                     entry.delta === null
                       ? `= ${entry.after}`
                       : `${entry.delta > 0 ? "+" : ""}${entry.delta} → ${entry.after}`;
                   return `<div class="wc-row-between" style="padding:6px 9px;border-radius:10px;background:var(--wc-surface-alt);border:1px solid var(--wc-border)">
                     <div style="min-width:0;flex:1">
                       <div style="font-size:0.8rem;font-weight:650">${esc(entry.characterName)} · <span style="text-transform:capitalize">${esc(entry.meter)}</span>${entry.milestone ? ` <span class="wc-pill accent">Milestone</span>` : ""}</div>
                       <div class="wc-mute wc-num">T${esc(entry.turn)} · ${esc(entry.source)}${entry.stageChanged ? ` · Stage: ${esc(entry.stage)}` : ""}</div>
                     </div>
                     <span class="wc-pill wc-num ${pillCls}">${esc(deltaLabel)}</span>
                   </div>`;
                 })
                 .join("")}
             </div>
           </div>`
        : ""
    }

    ${
      w.timeline.length
        ? `<div class="wc-card">
             <div class="wc-card-head"><span class="wc-card-title">Timeline</span><span class="wc-pill wc-num">${w.timeline.length}</span></div>
             <div class="wc-timeline">
               ${[...w.timeline].reverse().slice(0, 15).map(e => `<div class="wc-tl-item ${e.kind === "timeskip" ? "timeskip" : ""}">
                 <div class="wc-row-between"><strong style="font-size:0.8rem" class="wc-num">T${esc(e.turn)} · ${esc(e.kind)}</strong><span class="wc-mute wc-num">${esc(e.clockText ?? "")}</span></div>
                 <div class="wc-subtle">${esc(e.place ?? "")}${e.elapsedMinutes !== null ? ` (+${esc(e.elapsedMinutes)}m)` : ""}${e.summary ? ` — ${esc(e.summary)}` : ""}</div>
               </div>`).join("")}
             </div>
           </div>`
        : ""
    }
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
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Inventory</span>${r.cash ? `<span class="wc-pill ok wc-num">${esc(r.cash.raw)}</span>` : `<span class="wc-pill wc-num">${items.length}</span>`}</div>
        ${items.length ? `<div class="wc-stack">${items.map(i => `<div class="wc-row-between"><span style="font-size:0.85rem">${esc(i.name)}${i.quantity && i.quantity > 1 ? ` <span class="wc-mute wc-num">×${esc(i.quantity)}</span>` : ""}</span><span class="wc-pill ${rarityClass(i.rarity)}">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("")}</div>` : `<div class="wc-subtle">No bag items tracked yet.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Discoveries</span><span class="wc-pill wc-num">${discs.length}</span></div>
        ${discs.length ? `<div class="wc-stack">${discs.map(d => `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><strong>${esc(d.name)}</strong><span class="wc-pill">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>${d.description ? `<div class="wc-subtle">${esc(d.description)}</div>` : ""}</div>`).join("")}</div>` : `<div class="wc-subtle">No item cards discovered yet.</div>`}
      </div>
    `;
  }

  if (ui.codexTab === "quests") {
    const quests = r.quests.filter(qu => !q || qu.title.toLowerCase().includes(q));
    return quests.length
      ? quests
          .map(
            qu => `<div class="wc-card">
              <div class="wc-card-head"><span class="wc-card-title">${esc(qu.title)}</span><span class="wc-pill ${qu.status === "done" ? "ok" : qu.status === "failed" ? "danger" : "accent"}">${esc(qu.status ?? "active")}</span></div>
              <div class="wc-stack" style="gap:5px">
                ${qu.objectives.map(o => `<div class="wc-subtle" style="display:flex;gap:6px;align-items:flex-start"><span style="color:${o.completed ? "var(--wc-ok)" : "var(--wc-text-mute)"}">${o.completed ? "✓" : "○"}</span><span>${esc(o.text)}${o.deadline ? ` <span class="wc-pill warn wc-num">by ${esc(o.deadline)}</span>` : ""}</span></div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-subtle"><strong style="color:var(--wc-ok)">Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-subtle"><strong style="color:var(--wc-danger)">Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}
            </div>`,
          )
          .join("")
      : `<div class="wc-card wc-empty">No quests tracked yet.</div>`;
  }

  if (ui.codexTab === "rpg") {
    return `
      <div class="wc-card">
        <div class="wc-card-head">
          <span class="wc-card-title">${esc(r.name ?? "Attributes")}</span>
          <span class="wc-pill accent wc-num">Pts ${esc(r.points ?? 0)}</span>
        </div>
        <div class="wc-grid-3">
          ${(["str", "dex", "int", "cha", "con", "wis"] as const)
            .map(k => {
              const v = r.stats[k];
              const mod = v !== null ? attributeModifier(v) : null;
              return `<div class="wc-stat-box"><div class="wc-stat-label">${k}</div><div class="wc-stat-val">${esc(v ?? "—")}</div><div class="wc-stat-sub">${mod !== null ? `${mod >= 0 ? "+" : ""}${mod}` : "—"}</div></div>`;
            })
            .join("")}
        </div>
        ${r.effects.length ? `<div class="wc-row">${r.effects.map(e => `<span class="wc-pill warn">${esc(e.name)}${e.durationMinutes !== null ? ` · ${esc(e.durationMinutes)}m` : ""}</span>`).join("")}</div>` : ""}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Equipment &amp; Skills</div>
        <div class="wc-stack" style="gap:6px">
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Weapons:</strong> ${esc(r.weapons.map(w => w.raw).join(", ") || "—")}</div>
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Armor:</strong> ${esc(r.armor.map(a => a.raw).join(", ") || "—")}</div>
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Accessories:</strong> ${esc(r.accessories.map(a => a.raw).join(", ") || "—")}</div>
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Skills:</strong> ${esc(r.skills.join(", ") || "—")}</div>
        </div>
      </div>
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Dice History</span><span class="wc-pill wc-num">${r.diceHistory.length}</span></div>
        ${r.diceHistory.length ? `<div class="wc-stack">${[...r.diceHistory].reverse().slice(0, 15).map(d => `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><strong>T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</strong><span class="wc-pill wc-num ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : d.natural === "fumble" ? "danger" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? (d.modifier >= 0 ? `+${d.modifier}` : d.modifier) : ""} = ${esc(d.total ?? "?")}</span></div><div class="wc-subtle">${esc(d.action ?? "")}${d.dc !== null ? ` vs DC ${esc(d.dc)}` : ""}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</div></div>`).join("")}</div>` : `<div class="wc-subtle">No dice rolls recorded yet.</div>`}
      </div>
    `;
  }

  if (ui.codexTab === "lore") {
    const lore = cx.lore.filter(l => !q || l.key.includes(q) || (l.definition ?? "").toLowerCase().includes(q));
    return lore.length
      ? lore
          .map(
            (l, i) => `<div class="wc-card${i >= 4 ? " wc-lazy" : ""}">
              <div class="wc-card-head"><span class="wc-card-title">${esc(l.term)}</span><span class="wc-pill wc-num">${esc(l.mentions)}×</span></div>
              <div class="wc-subtle" style="color:var(--wc-text)">${esc(l.definition ?? "Mentioned without definition.")}</div>
              ${l.alternatives.length ? `<div class="wc-mute">Alt: ${esc(l.alternatives.join(" | "))}</div>` : ""}
            </div>`,
          )
          .join("")
      : `<div class="wc-card wc-empty">No lore entries yet.</div>`;
  }

  if (ui.codexTab === "docs") {
    const docs = cx.documents.filter(d => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter(a => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    if (!docs.length && !arts.length) return `<div class="wc-card wc-empty">No documents or artifacts archived yet.</div>`;
    return [
      ...docs.map(d => `<div class="wc-card wc-lazy"><div class="wc-card-head"><span class="wc-card-title">${esc(d.title ?? d.kind)}</span><span class="wc-pill accent">${esc(d.kind)}</span></div><pre class="wc-pre">${esc(d.content)}</pre></div>`),
      ...arts.map(a => `<div class="wc-card wc-lazy"><div class="wc-card-head"><span class="wc-card-title">${esc(a.title ?? a.kind)}</span><span class="wc-pill">${esc(a.kind)}${a.containsMarkup ? " · inert data" : ""}</span></div>${a.sender ? `<div class="wc-mute">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div>`),
    ].join("");
  }

  return `
    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Phone Threads</span><span class="wc-pill wc-num">${cm.phoneThreads.length}</span></div>
      ${cm.phoneThreads.length ? `<div class="wc-stack">${cm.phoneThreads.map(t => `<div class="wc-var-item"><div class="wc-row-between"><strong>${esc(t.contact)}</strong><span class="wc-mute wc-num">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</span></div>${t.messages.slice(-4).map(m => `<div class="wc-subtle"><strong style="color:var(--wc-text-mute)">${esc(m.direction)} ${esc(m.time ?? "")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-subtle">No phone messages archived.</div>`}
    </div>
    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Discord</span><span class="wc-pill wc-num">${cm.discordChannels.length}</span></div>
      ${cm.discordChannels.length ? `<div class="wc-stack">${cm.discordChannels.map(ch => `<div class="wc-var-item"><div class="wc-row-between"><strong>#${esc(ch.name)}</strong><span class="wc-mute wc-num">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} online` : ""}</span></div>${ch.messages.slice(-4).map(m => `<div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-subtle">No Discord channels archived.</div>`}
    </div>
    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Twitter</span><span class="wc-pill wc-num">${cm.twitterPosts.length}</span></div>
      ${cm.twitterPosts.length ? `<div class="wc-stack">${cm.twitterPosts.map(p => `<div class="wc-var-item"><strong>${esc(p.author ?? "")} <span class="wc-mute">${esc(p.handle ?? "")}</span></strong><div class="wc-subtle" style="color:var(--wc-text)">${esc(p.text)}</div><div class="wc-mute wc-num">${esc(p.metrics ?? "")} · ${p.replies.length} shown replies</div></div>`).join("")}</div>` : `<div class="wc-subtle">No Twitter posts archived.</div>`}
    </div>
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
      <div class="wc-chip-row" role="tablist" aria-label="Codex sections">
        ${subTabs
          .map(
            t =>
              `<button class="wc-chip${ui.codexTab === t.id ? " active" : ""}" data-action="codex_tab" data-sub="${t.id}" type="button" role="tab" aria-selected="${ui.codexTab === t.id ? "true" : "false"}">${t.label}${counts[t.id] > 0 ? `<span class="wc-chip-count">${counts[t.id]}</span>` : ""}</button>`,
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
    return `<div class="wc-subtle">${state.preset.presetId ? "No matching variables." : "Link a Weft preset in Lumiverse to edit variables live."}</div>`;
  }
  const countHint = `<div class="wc-mute wc-num">Showing ${presetVars.length} of ${total} variable${total === 1 ? "" : "s"}</div>`;
  return `${countHint}${presetVars.map(v => renderPresetVarControl(v)).join("")}`;
}

export function renderMore(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config;
  const open = (id: string) => (ui.openSections.has(id) ? " open" : "");
  const busy = (id: string) => (ui.busyActions.has(id) ? ` disabled aria-busy="true"` : "");
  const isRealChat = state.chatId !== "__preview__";
  const hiddenSet = new Set(cfg.homeLayout.hidden);

  return `
    <details class="wc-details" data-section="more_appearance"${open("more_appearance")}>
      <summary><span>Appearance &amp; Home</span><span class="wc-row"><span class="wc-pill">${esc(THEME_PALETTES[cfg.theme].label)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        <div class="wc-eyebrow">Companion Theme</div>
        <div class="wc-swatch-grid">
          ${COMPANION_THEMES.map(id => {
            const p = THEME_PALETTES[id];
            return `<button class="wc-swatch${cfg.theme === id ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button" aria-pressed="${cfg.theme === id ? "true" : "false"}">
              <span class="wc-swatch-chip" style="background:${p.bg}"><span class="wc-swatch-dot" style="background:${p.accent}"></span></span>
              <span>${p.label}</span>
            </button>`;
          }).join("")}
        </div>
        <div class="wc-eyebrow">Home Layout Preset</div>
        <div class="wc-seg-grid">
          ${HOME_PRESETS.map(p => `<button class="wc-btn sm${cfg.homeLayout.preset === p ? " active" : ""}" data-action="set_home_preset" data-preset="${p}" type="button">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}
        </div>
        <div class="wc-eyebrow">Visible Home Cards</div>
        <div class="wc-row">
          ${HOME_CARD_IDS.map(id => `<button class="wc-chip${hiddenSet.has(id) ? "" : " active"}" data-action="toggle_home_card" data-card="${id}" type="button">${HOME_CARD_LABELS[id]}</button>`).join("")}
        </div>
        <div class="wc-toggle-row">
          <span>Composer Action Mode</span>
          <select class="wc-select" style="width:auto;min-width:128px" data-action="set_composer_mode" aria-label="Composer action mode">
            ${(["insert", "send", "preview"] as const).map(m => `<option value="${m}"${cfg.composerSendMode === m ? " selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}
          </select>
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_intelligence"${open("more_intelligence")}>
      <summary><span>Decision Director</span><span class="wc-row"><span class="wc-pill accent">${esc(cfg.decisionProfile)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        <div class="wc-toggle-row">
          <span>Profile</span>
          <select class="wc-select" style="width:auto;min-width:150px" data-action="set_decision_profile" aria-label="Decision profile">
            ${DECISION_PROFILES.map(p => `<option value="${p}"${cfg.decisionProfile === p ? " selected" : ""}>${p[0].toUpperCase() + p.slice(1)}</option>`).join("")}
          </select>
        </div>
        ${renderDecisionSetup(state, ui)}
        <div class="wc-var-item">
          <div class="wc-row-between">
            <div>
              <strong style="font-size:0.82rem">Contextual Memory Recall</strong>
              <div class="wc-mute">Auto-deduped vs recent chat &amp; World Info</div>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="memoryRecall"${cfg.features.memoryRecall ? " checked" : ""} aria-label="Toggle Contextual Memory Recall" />
          </div>
          <div class="wc-toggle-row" style="min-height:36px">
            <span style="font-size:0.8rem">Recall Mode</span>
            <select class="wc-select" style="width:auto;min-width:168px" data-action="set_recall_mode" aria-label="Memory recall mode"${cfg.features.memoryRecall ? "" : " disabled"}>
              <option value="full"${cfg.memoryRecallMode === "full" ? " selected" : ""}>Full (LumiBooks Codex off)</option>
              <option value="state_only"${cfg.memoryRecallMode === "state_only" ? " selected" : ""}>State only (Codex on)</option>
            </select>
          </div>
          <div class="wc-toggle-row" style="min-height:36px">
            <span style="font-size:0.8rem">Include private NPC secrets</span>
            <input class="wc-switch" type="checkbox" data-action="toggle_recall_secrets"${cfg.memoryRecallIncludeSecrets ? " checked" : ""}${cfg.features.memoryRecall ? "" : " disabled"} aria-label="Include unrevealed NPC secrets in recall" />
          </div>
        </div>
        <div class="wc-var-item">
          <div class="wc-row-between">
            <div>
              <strong style="font-size:0.82rem">Living Offscreen &amp; World Tick</strong>
              <div class="wc-mute">Subtle ripples for due timers, ripe seeds &amp; away NPCs</div>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="worldTick"${cfg.features.worldTick ? " checked" : ""} aria-label="Toggle Living Offscreen and World Tick" />
          </div>
        </div>
        <button class="wc-btn primary" data-action="test_decision" type="button"${busy("test_decision")}>${ICONS.bolt} Test Decision Connection</button>
        ${ui.decisionTestMessage ? `<div class="wc-pill ${ui.decisionTestOk === true ? "ok" : ui.decisionTestOk === false ? "danger" : ""}" style="padding:8px 10px;border-radius:10px;white-space:normal">${esc(ui.decisionTestMessage)}</div>` : ""}
        <div class="wc-eyebrow">Surprise Sources</div>
        <div class="wc-row">
          ${SURPRISE_SOURCE_KEYS.map(k => `<button class="wc-chip${cfg.surpriseSources[k] ? " active" : ""}" data-action="toggle_surprise_source" data-key="${k}" type="button">${k}</button>`).join("")}
        </div>
        <div class="wc-eyebrow">Recent Decision Log (${state.decisionLog.length})</div>
        <div class="wc-stack">
          ${state.decisionLog.slice(0, 6).map(d => `<div class="wc-var-item"><div class="wc-row-between"><strong class="wc-num">T${esc(d.turn)} · ${esc(d.phase)}</strong><span class="wc-pill wc-num ${d.ok ? "ok" : "danger"}">${esc(d.durationMs)}ms</span></div><div class="wc-subtle">${esc(d.summary)}${d.errorCode ? ` (${esc(d.errorCode)})` : ""}</div></div>`).join("") || `<div class="wc-subtle">No Decision calls logged yet.</div>`}
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_bridge"${open("more_bridge")}>
      <summary><span>Preset Bridge &amp; Conflicts</span><span class="wc-row"><span class="wc-pill ${state.preset.isWeft ? "ok" : "warn"}">${state.preset.isWeft ? (state.preset.hasNpcLives ? "v1.4.1" : "Weft") : state.preset.presetId ? "Other" : "Unlinked"}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        <div class="wc-var-item">
          <div class="wc-row-between">
            <strong style="font-size:0.84rem">${esc(state.preset.presetName ?? "No active preset detected")}</strong>
            <button class="wc-btn xs" data-action="refresh_state" type="button">${ICONS.refresh} Sync</button>
          </div>
          <div class="wc-mute">${state.preset.presetId ? `Source: ${esc(state.preset.source)} · rev ${esc(state.preset.cacheRevision ?? 0)} · ${state.preset.variables.length} vars` : esc(presetErrorHint(state.preset.error))}</div>
        </div>
        ${state.conflicts.conflicts
          .map(
            c => `<div class="wc-var-item">
              <div class="wc-row-between">
                <strong style="font-size:0.82rem">${esc(c.title)}</strong>
                <span class="wc-pill ${c.severity === "conflict" ? "danger" : c.severity === "warning" ? "warn" : ""}">${esc(c.severity)}</span>
              </div>
              <div class="wc-subtle">${esc(c.detail)}</div>
              ${
                c.fix && state.preset.presetId
                  ? `<div class="wc-row"><button class="wc-btn xs${c.severity === "conflict" ? " primary" : ""}" data-action="apply_preset_fix" data-block="${esc(c.fix.blockId)}" data-name="${esc(c.fix.name)}" data-value="${esc(c.fix.value)}" data-kind="${typeof c.fix.value === "number" ? "number" : "string"}" type="button"${busy("apply_preset_fix")}>Apply: ${esc(c.variableName ?? c.fix.name)} → ${esc(c.recommendedValue ?? c.fix.value)}</button></div>`
                  : ""
              }
            </div>`,
          )
          .join("")}
        ${state.conflicts.proposedFixes.length ? `<button class="wc-btn primary" data-action="merge_conflicts" type="button"${busy("merge_conflicts")}>Merge &amp; Fix Conflicts (${state.conflicts.proposedFixes.length})</button>` : ""}
        <div class="wc-search-wrap">
          <span class="wc-search-ico">${ICONS.search}</span>
          <input class="wc-input" data-bind="presetSearch" type="search" placeholder="Filter Weft variables…" value="${esc(ui.presetSearch)}" aria-label="Filter preset variables" />
        </div>
        <div class="wc-stack" style="max-height:360px;overflow-y:auto" data-list="preset">${renderPresetVarList(state, ui)}</div>
      </div>
    </details>

    <details class="wc-details" data-section="more_ownership"${open("more_ownership")}>
      <summary><span>Mechanic Ownership</span><span class="wc-details-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-details-body">
        ${(Object.keys(cfg.ownership) as (keyof typeof cfg.ownership)[])
          .map(
            key => `<div class="wc-toggle-row">
              <span style="text-transform:capitalize">${esc(key.replace(/([A-Z])/g, " $1"))}</span>
              <select class="wc-select" style="width:auto;min-width:132px" data-action="set_ownership" data-key="${key}" aria-label="${esc(key)} ownership">
                ${(["native", "assisted", "managed", "disabled"] as const).map(m => `<option value="${m}"${cfg.ownership[key] === m ? " selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}
              </select>
            </div>`,
          )
          .join("")}
      </div>
    </details>

    <details class="wc-details" data-section="more_modules"${open("more_modules")}>
      <summary><span>Dynamic Modules</span><span class="wc-row"><span class="wc-pill wc-num">${state.modules.filter(m => m.enabled).length}/${state.modules.length}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        ${state.modules
          .map(
            m => `<div class="wc-var-item">
              <div class="wc-row-between">
                <div>
                  <strong style="font-size:0.84rem">${esc(m.title)}</strong>
                  <div class="wc-mute wc-num">${esc(m.trigger)} · p${esc(m.priority)} · cd ${esc(m.cooldownTurns)}t</div>
                </div>
                <input class="wc-switch" type="checkbox" data-action="toggle_module" data-id="${esc(m.id)}"${m.enabled ? " checked" : ""} aria-label="Toggle ${esc(m.title)}" />
              </div>
              <textarea class="wc-textarea" data-action="edit_module_content" data-id="${esc(m.id)}" aria-label="${esc(m.title)} prompt">${esc(m.content)}</textarea>
            </div>`,
          )
          .join("")}
      </div>
    </details>

    <details class="wc-details" data-section="more_maintenance"${open("more_maintenance")}>
      <summary><span>Recovery, Backups &amp; Diagnostics</span><span class="wc-row"><span class="wc-pill wc-num">${state.backups.length} bk</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        <div class="wc-grid-2">
          <button class="wc-btn sm primary" data-action="recover_chat" data-mode="quick" type="button"${busy("recover_chat")}>Quick Recover (4)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="recent" type="button"${busy("recover_chat")}>Recent (12)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="full" type="button"${busy("recover_chat")}>Full Chat Rebuild</button>
          <button class="wc-btn sm" data-action="migrate_v3" type="button"${busy("migrate_v3")}>Migrate v3 State</button>
        </div>
        <div class="wc-row">
          <button class="wc-btn sm wc-btn-grow" data-action="export_backup" type="button">Export JSON Backup</button>
          <button class="wc-btn sm wc-btn-grow" data-action="copy_diagnostics" type="button">${ICONS.copy} Copy Report</button>
        </div>
        <details class="wc-details" data-section="more_import_backup"${open("more_import_backup")}>
          <summary><span>Import JSON Backup</span><span class="wc-details-chev">${ICONS.chevDown}</span></summary>
          <div class="wc-details-body">
            <textarea class="wc-textarea" id="wc-import-backup-json" placeholder="Paste exported weft-companion-backup-v4 JSON…" aria-label="Backup JSON to import"></textarea>
            <button class="wc-btn sm primary" data-action="import_backup" type="button"${busy("import_backup")}>Validate &amp; Import Backup</button>
          </div>
        </details>
        ${state.backups.length ? `<div class="wc-stack">${state.backups.slice(0, 6).map(b => `<div class="wc-row-between"><div style="min-width:0;flex:1"><div style="font-size:0.8rem;font-weight:600">${esc(b.reason)}</div><div class="wc-mute wc-num">${esc(b.kind)} · ${esc(b.createdAt.slice(0, 16).replace("T", " "))}</div></div>${b.kind === "preset" || (b.kind === "chat" && isRealChat) ? `<button class="wc-btn xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>` : ""}</div>`).join("")}</div>` : ""}
        <div class="wc-pre">${esc(
          state.diagnostics.recent.slice(-10).map(e => `[${e.area}] ${e.state}: ${e.code}`).join("\n") || "No diagnostic events.",
        )}</div>
        <div class="wc-mute wc-num" data-layout-diag></div>
      </div>
    </details>
  `;
}

function renderPresetVarControl(v: BackendStatePayload["preset"]["variables"][number]): string {
  let control = "";
  if (v.type === "switch") {
    const on = Number(v.value) === 1;
    control = `<input class="wc-switch" type="checkbox" data-action="set_preset_var_switch" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}"${on ? " checked" : ""} aria-label="${esc(v.label || v.name)}" />`;
    return `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><div style="min-width:0;flex:1"><strong style="font-size:0.82rem">${esc(v.label || v.name)}</strong><div class="wc-mute">${esc(v.blockName)}</div></div>${control}</div></div>`;
  }
  if (v.type === "select") {
    control = `<select class="wc-select" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${v.options.map(o => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  } else if (v.type === "slider") {
    control = `<div class="wc-nowrap"><input type="range" style="flex:1;accent-color:var(--wc-accent)" min="${esc(v.min ?? 0)}" max="${esc(v.max ?? 100)}" step="${esc(v.step ?? 1)}" value="${esc(v.value)}" data-action="set_preset_var_number" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" /><span class="wc-pill wc-num">${esc(v.value)}</span></div>`;
  } else if (v.type === "textarea") {
    control = `<textarea class="wc-textarea" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${esc(v.value)}</textarea>`;
  } else {
    control = `<input class="wc-input" type="text" value="${esc(v.value)}" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" />`;
  }
  return `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><strong style="font-size:0.82rem">${esc(v.label || v.name)}</strong><span class="wc-mute">${esc(v.blockName)}</span></div>${control}</div>`;
}
