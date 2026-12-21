/**
 * Weft Companion v4
 * Pure HTML renderers for Home, Cast, World, Codex and More.
 *
 * All dynamic story, contact, document and prop strings are strictly escaped.
 * Generated <prop> HTML is rendered as inert text ONLY.
 */

import type { BackendStatePayload } from "../backendApp";
import {
  COMPANION_THEMES,
  DECISION_PROFILES,
  HOME_PRESETS,
  SURPRISE_SOURCE_KEYS,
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
}

export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function bar(label: string, value: number | null, max = 100, sub = ""): string {
  if (value === null || value === undefined) {
    return `<div class="wc-bar-row"><div class="wc-bar-meta"><span>${esc(label)}</span><span>Unknown</span></div><div class="wc-bar"><div class="wc-bar-fill" style="width:0%"></div></div></div>`;
  }
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return `<div class="wc-bar-row"><div class="wc-bar-meta"><span>${esc(label)}${sub ? ` · ${esc(sub)}` : ""}</span><span>${esc(value)}/${esc(max)}</span></div><div class="wc-bar"><div class="wc-bar-fill" style="width:${pct}%"></div></div></div>`;
}

export function renderHeader(state: BackendStatePayload | null): string {
  if (!state) {
    return `<div class="wc-brand"><div class="wc-title">Weft Companion</div><div class="wc-health"><span class="wc-pill"><span class="wc-dot"></span>Connecting…</span></div></div>`;
  }
  const turn = state.publicView.turn;
  const presetLabel = state.preset.presetId
    ? state.preset.hasNpcLives
      ? `Weft ${esc(state.preset.versionHint ?? "1.4.1")}`
      : state.preset.isWeft
        ? `Weft ${esc(state.preset.versionHint ?? "")}`.trim()
        : "Non-Weft"
    : "No preset";
  const presetCls = state.preset.isWeft ? "ok" : state.preset.presetId ? "warn" : "";
  const aiActive = state.config.decisionProfile !== "deterministic" && state.capabilities.decisions;
  const aiLabel = state.config.decisionProfile === "deterministic" ? "Det." : aiActive ? "AI" : "AI Off";
  const aiCls = aiActive ? "accent" : state.config.decisionProfile === "deterministic" ? "" : "warn";
  const conflictCount = state.conflicts.conflicts.filter(c => c.severity === "conflict").length;

  return `
    <div class="wc-brand">
      <div class="wc-title">Weft Companion <span class="wc-subtle">v${esc(state.version)}</span></div>
      <div class="wc-health">
        <span class="wc-pill"><span class="wc-dot"></span>Turn ${esc(turn)}</span>
        <span class="wc-pill ${presetCls}">${presetLabel}</span>
        <span class="wc-pill ${aiCls}">${esc(aiLabel)}</span>
        ${conflictCount > 0 ? `<span class="wc-pill danger">${conflictCount} conflict${conflictCount > 1 ? "s" : ""}</span>` : ""}
      </div>
    </div>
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
        <button class="wc-nav-btn${active === item.id ? " active" : ""}" data-nav="${item.id}" type="button" aria-label="${item.label}">
          ${item.icon}
          <span>${item.label}</span>
          ${item.badge > 0 ? `<span class="wc-badge">${item.badge > 99 ? "99+" : item.badge}</span>` : ""}
        </button>
      `,
    )
    .join("");
}

export function renderHome(state: BackendStatePayload, ui: UiLocalState): string {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const cards: Record<string, string> = {};

  // Scene card
  cards.scene = `
    <div class="wc-card">
      <div class="wc-card-head">
        <span class="wc-card-title">Current Scene</span>
        <span class="wc-pill accent">${esc(pv.world.arc ?? "Setup")} · ${esc(pv.world.phase ?? "Early Simmer")}</span>
      </div>
      <div>
        <div style="font-size:15px;font-weight:700">${esc(pv.world.place ?? "Waiting for scene header…")}</div>
        <div class="wc-subtle">${esc(pv.world.clock ?? "No clock tracked yet")}${pv.world.weather ? ` · ${esc(pv.world.weather)}` : ""}${pv.world.temperatureC !== null ? ` · ${esc(pv.world.temperatureC)}°C` : ""}</div>
      </div>
      ${
        isEmpty
          ? `<div class="wc-empty" style="padding:10px 0 2px">
               <div class="wc-subtle">${state.chatId === "__preview__" ? "Open a chat in Lumiverse to bind live story tracking." : "No tracked turns yet in this chat."}</div>
               <div class="wc-row" style="justify-content:center">
                 ${state.capabilities.chat && state.chatId !== "__preview__" ? `<button class="wc-btn primary sm" data-action="recover_chat" data-mode="full" type="button">Recover Existing Chat</button>` : ""}
                 <button class="wc-btn sm" data-action="go_tab" data-tab="more" type="button">Setup &amp; Bridge</button>
               </div>
             </div>`
          : ""
      }
    </div>
  `;

  // Audit warnings if any
  const activeFlags = state.auditFlags.filter(f => !f.dismissed).slice(0, 4);
  const flagsHtml = activeFlags.length
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Quality Alerts</span><span class="wc-pill warn">${activeFlags.length}</span></div>
         <div class="wc-stack">
           ${activeFlags
             .map(
               f => `<div class="wc-row-between" style="gap:8px;padding:8px 10px;border-radius:10px;background:var(--wc-surface-alt);border:1px solid var(--wc-border)">
                 <div><div style="font-size:13px;font-weight:600">${esc(f.message)}</div><div class="wc-subtle">Turn ${esc(f.turn)} · ${esc(f.kind)}${f.confidence !== null ? ` · ${(f.confidence * 100).toFixed(0)}%` : ""}</div></div>
                 <button class="wc-btn sm" data-action="dismiss_flag" data-id="${esc(f.id)}" type="button">Dismiss</button>
               </div>`,
             )
             .join("")}
         </div>
       </div>`
    : "";

  // Turn changes summary
  const ch = pv.lastTurnChanges;
  cards.turn_changes = ch
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Turn ${esc(ch.turn)} Changes</span>${ch.elapsedMinutes !== null ? `<span class="wc-pill">+${esc(ch.elapsedMinutes)}m</span>` : ""}</div>
         <div class="wc-row">
           ${ch.castAdded.length ? `<span class="wc-pill ok">+${ch.castAdded.length} cast</span>` : ""}
           ${ch.threadsAdded.length ? `<span class="wc-pill">+${ch.threadsAdded.length} thread</span>` : ""}
           ${ch.newLore.length ? `<span class="wc-pill">+${ch.newLore.length} lore</span>` : ""}
           ${ch.newDocuments ? `<span class="wc-pill">+${ch.newDocuments} doc</span>` : ""}
           ${ch.newArtifacts ? `<span class="wc-pill">+${ch.newArtifacts} prop</span>` : ""}
           ${ch.newDiceCount ? `<span class="wc-pill accent">${ch.newDiceCount} roll</span>` : ""}
           ${ch.expiredEffects.length ? `<span class="wc-pill warn">${ch.expiredEffects.length} expired</span>` : ""}
           ${!ch.castAdded.length && !ch.threadsAdded.length && !ch.newLore.length && !ch.newDocuments && !ch.newArtifacts && !ch.newDiceCount && !ch.expiredEffects.length ? `<span class="wc-subtle">Story beat recorded — no major state deltas.</span>` : ""}
         </div>
       </div>`
    : "";

  // Action Center (Story + Phone/Discord/Twitter)
  const actions = pv.latestActions;
  cards.actions = actions.length
    ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-card-title">Action Center</span>
           <span class="wc-pill">${esc(state.config.composerSendMode)} mode</span>
         </div>
         <div class="wc-stack">
           ${actions
             .map(a => {
               const sourceLabel = a.source === "story" ? (a.kind ?? "choice") : a.source;
               const modLabel =
                 a.modifier !== null
                   ? `${a.modifier >= 0 ? "+" : ""}${a.modifier}`
                   : null;
               return `<button class="wc-action-btn" data-action="tap_choice" data-id="${esc(a.id)}" type="button">
                 <div class="wc-action-meta">
                   <span class="wc-pill ${a.source === "story" ? "accent" : ""}">${esc(sourceLabel)}</span>
                   ${a.context ? `<span>${esc(a.context)}</span>` : ""}
                   ${modLabel ? `<span class="wc-pill">${ICONS.dice} DC12 ${esc(modLabel)}</span>` : ""}
                   ${a.heat ? `<span class="wc-pill warn">H${esc(a.heat)}</span>` : ""}
                   ${a.stakes ? `<span>${esc(a.stakes)}</span>` : ""}
                 </div>
                 <div style="font-size:14px">${esc(a.text)}</div>
                 ${a.requirement ? `<div class="wc-subtle">Requires: ${esc(a.requirement)}</div>` : ""}
               </button>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  // Pinned & Present Cast
  const highlightCast = [...pv.cast]
    .filter(c => c.pinned || c.presence === "present")
    .slice(0, 4);
  cards.cast = highlightCast.length
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">In Scene &amp; Pinned</span><button class="wc-btn sm" data-action="go_tab" data-tab="cast" type="button">All (${pv.cast.length})</button></div>
         <div class="wc-stack">
           ${highlightCast
             .map(
               c => `<div class="wc-var-item">
                 <div class="wc-row-between">
                   <strong>${esc(c.name)}</strong>
                   <span class="wc-pill ${c.presence === "present" ? "ok" : ""}">${esc(c.presence)}</span>
                 </div>
                 <div class="wc-subtle">${esc(c.roles.join(" · ") || c.mood || "Tracked character")}</div>
                 <div class="wc-grid-3">
                   <div class="wc-stat-box"><div class="wc-stat-label">Bond</div><div class="wc-stat-val">${esc(c.meters.bond?.value ?? "—")}</div></div>
                   <div class="wc-stat-box"><div class="wc-stat-label">Spark</div><div class="wc-stat-val">${esc(c.meters.spark?.value ?? "—")}</div></div>
                   <div class="wc-stat-box"><div class="wc-stat-label">Heat</div><div class="wc-stat-val">${esc(c.meters.heat?.value ?? "—")}</div></div>
                 </div>
               </div>`,
             )
             .join("")}
         </div>
       </div>`
    : "";

  // Compact RPG
  cards.rpg = pv.rpg.hasStatus
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">${esc(pv.rpg.name ?? "Player")} · Lv ${esc(pv.rpg.level ?? "?")}</span>${pv.rpg.cash ? `<span class="wc-pill ok">${esc(pv.rpg.cash.raw)}</span>` : ""}</div>
         <div class="wc-stack">
           ${pv.rpg.hp ? bar("HP", pv.rpg.hp.current, pv.rpg.hp.maximum ?? pv.rpg.hp.current) : ""}
           ${pv.rpg.sp ? bar("SP", pv.rpg.sp.current, pv.rpg.sp.maximum ?? pv.rpg.sp.current) : ""}
           ${pv.rpg.mp ? bar("MP", pv.rpg.mp.current, pv.rpg.mp.maximum ?? pv.rpg.mp.current) : ""}
           ${pv.rpg.xp ? bar("XP", pv.rpg.xp.current, pv.rpg.xp.maximum ?? 100) : ""}
         </div>
       </div>`
    : "";

  // Quest deadlines
  cards.quests = state.deadlines.length
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Deadlines</span><span class="wc-pill warn">${state.deadlines.length}</span></div>
         <div class="wc-stack">
           ${state.deadlines
             .map(d => {
               const rem = d.minutesRemaining === null
                 ? d.deadline
                 : d.minutesRemaining < 0
                   ? `Passed (${d.deadline})`
                   : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m left`;
               return `<div class="wc-row-between"><div><div style="font-size:13px;font-weight:600">${esc(d.objectiveText)}</div><div class="wc-subtle">${esc(d.questTitle)}</div></div><span class="wc-pill ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : "warn"}">${esc(rem)}</span></div>`;
             })
             .join("")}
         </div>
       </div>`
    : "";

  // Active timers & events
  cards.events = pv.world.activeTimers.length
    ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Active Timers</span><button class="wc-btn sm" data-action="go_tab" data-tab="world" type="button">World</button></div>
         <div class="wc-stack">
           ${pv.world.activeTimers
             .map(t => `<div class="wc-row-between"><span style="font-size:13px">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-pill warn">${esc(t.remainingTurns)}t</span>` : ""}</div>`)
             .join("")}
         </div>
       </div>`
    : "";

  const ordered = state.config.homeLayout.order
    .filter(id => !hidden.has(id) && cards[id])
    .map(id => cards[id]);

  // Preset/Decisions quick nudge if disconnected
  const setupNote = !state.capabilities.decisions && ui.tab === "home"
    ? `<div class="wc-card"><div class="wc-subtle">Lumiverse Decisions API not connected — deterministic parsing and tracking are running normally.</div></div>`
    : "";

  return `${flagsHtml}${ordered.join("")}${setupNote}`;
}

export function renderCast(state: BackendStatePayload, ui: UiLocalState): string {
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

  const addOpen = ui.openSections.has("cast_add") ? " open" : "";

  return `
    <input class="wc-input" data-bind="castSearch" type="search" placeholder="Search cast, alias or role…" value="${esc(ui.castSearch)}" />
    <div class="wc-chip-row">
      ${(["all", "present", "offscreen", "pinned"] as CastFilter[])
        .map(f => `<button class="wc-chip${ui.castFilter === f ? " active" : ""}" data-action="cast_filter" data-filter="${f}" type="button">${f[0].toUpperCase() + f.slice(1)}</button>`)
        .join("")}
    </div>
    <details class="wc-details" data-section="cast_add"${addOpen}>
      <summary><span>+ Add Character</span><span class="wc-subtle">Manual</span></summary>
      <div class="wc-details-body">
        <input class="wc-input" id="wc-add-npc-name" placeholder="Name" />
        <input class="wc-input" id="wc-add-npc-role" placeholder="Role (optional)" />
        <button class="wc-btn primary" data-action="add_character" type="button">Add to Cast</button>
      </div>
    </details>
    ${
      list.length === 0
        ? `<div class="wc-card wc-empty"><div>No characters match this filter yet.</div></div>`
        : list
            .map(c => {
              const revealed = state.config.autoRevealSpoilers || ui.revealedSpoilers.has(c.id);
              const hasPrivate = Boolean(c.thought || c.secret);
              return `<div class="wc-card">
                <div class="wc-card-head">
                  <div>
                    <div class="wc-card-title">${esc(c.name)} ${c.pinned ? ICONS.pin : ""}</div>
                    <div class="wc-subtle">${esc(c.roles.join(" · ") || "Character")}${c.aliases.length ? ` · aka ${esc(c.aliases.join(", "))}` : ""}</div>
                  </div>
                  <div class="wc-row">
                    <span class="wc-pill ${c.presence === "present" ? "ok" : ""}">${esc(c.presence)}</span>
                    <button class="wc-btn sm${c.pinned ? " active" : ""}" data-action="toggle_pin" data-id="${esc(c.id)}" data-pinned="${c.pinned ? "1" : "0"}" type="button" aria-label="Pin">${ICONS.pin}</button>
                  </div>
                </div>
                <div class="wc-stack">
                  ${bar("Bond", c.meters.bond?.value ?? null, 100, c.meters.bond?.stage ?? "")}
                  <div class="wc-row">
                    <button class="wc-btn sm" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="bond" data-delta="-2" type="button">Bond -2</button>
                    <button class="wc-btn sm" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="bond" data-delta="2" type="button">Bond +2</button>
                    <button class="wc-btn sm${c.locks.bond ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="bond" data-locked="${c.locks.bond ? "1" : "0"}" type="button">${ICONS.lock} Bond</button>
                  </div>
                  ${bar("Spark", c.meters.spark?.value ?? null, 100, c.meters.spark?.stage ?? "")}
                  ${bar("Heat", c.meters.heat?.value ?? null, 100, c.meters.heat?.stage ?? "")}
                </div>
                <div class="wc-subtle">
                  ${c.mood ? `Mood: ${esc(c.mood)} · ` : ""}
                  ${c.outfit ? `Outfit: ${esc(c.outfit)} · ` : ""}
                  ${c.activity ? `Activity: ${esc(c.activity)} · ` : ""}
                  Last seen T${esc(c.lastUpdatedTurn)}
                </div>
                ${
                  c.addresses.length
                    ? `<div class="wc-row">${c.addresses.map(a => `<span class="wc-pill">${esc(a.speaker)} → ${esc(a.term)}</span>`).join("")}</div>`
                    : ""
                }
                ${
                  hasPrivate
                    ? `<div class="wc-spoiler">
                         <div class="wc-row-between">
                           <span class="wc-subtle">Private notes</span>
                           <button class="wc-btn sm" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                         </div>
                         ${
                           revealed
                             ? `<div class="wc-stack" style="margin-top:6px">
                                  ${c.thought ? `<div><strong>Thought:</strong> ${esc(c.thought)}</div>` : ""}
                                  ${c.secret ? `<div><strong>Secret:</strong> ${esc(c.secret)}</div>` : ""}
                                </div>`
                             : ""
                         }
                       </div>`
                    : ""
                }
              </div>`;
            })
            .join("")
    }
  `;
}

export function renderWorld(state: BackendStatePayload, ui: UiLocalState): string {
  const w = state.rawWorld;
  return `
    <div class="wc-card">
      <div class="wc-card-head">
        <span class="wc-card-title">Scene &amp; Arc</span>
        <span class="wc-pill accent">${esc(w.arc ?? "Setup")} / ${esc(w.phase ?? "Early Simmer")}</span>
      </div>
      <div class="wc-grid-2">
        <select class="wc-select" data-action="set_world_arc" aria-label="Story arc">
          ${["Setup", "Escalation", "Complication", "Crisis", "Resolution"]
            .map(a => `<option value="${a}"${w.arc === a ? " selected" : ""}>${a}</option>`)
            .join("")}
        </select>
        <select class="wc-select" data-action="set_world_phase" aria-label="Scene phase">
          ${["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"]
            .map(p => `<option value="${p}"${w.phase === p ? " selected" : ""}>${p}</option>`)
            .join("")}
        </select>
      </div>
      <div class="wc-subtle">${esc(w.place?.raw ?? "No location")} · ${esc(w.clock?.raw ?? "No clock")}${w.weather ? ` · ${esc(w.weather)}` : ""}</div>
    </div>

    <div class="wc-card">
      <div class="wc-card-title">Timeskip Builder</div>
      <div class="wc-grid-2">
        <input class="wc-input" data-bind="timeskipSpan" placeholder="Span (e.g. 2 hours)" value="${esc(ui.timeskipSpan)}" />
        <input class="wc-input" data-bind="timeskipActivity" placeholder="Activity (optional)" value="${esc(ui.timeskipActivity)}" />
      </div>
      <div class="wc-row">
        <button class="wc-btn primary sm" data-action="insert_timeskip" type="button">Insert [Skip: …]</button>
      </div>
    </div>

    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Threads (${w.threads.length})</span></div>
      <div class="wc-row">
        <input class="wc-input" id="wc-add-thread-text" placeholder="Add plot thread…" style="flex:1;min-width:160px" />
        <button class="wc-btn sm primary" data-action="add_thread" type="button">Add</button>
      </div>
      <div class="wc-stack">
        ${
          w.threads.length
            ? w.threads
                .map(
                  t => `<div class="wc-var-item">
                    <div class="wc-row-between">
                      <span style="font-size:13px">${esc(t.text)}</span>
                      <span class="wc-pill ${t.status === "active" ? (t.activeInLatest ? "ok" : "warn") : ""}">${esc(t.status)}</span>
                    </div>
                    <div class="wc-row">
                      <button class="wc-btn sm" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                      <span class="wc-subtle">T${esc(t.firstSeenTurn)}–T${esc(t.lastSeenTurn)}</span>
                    </div>
                  </div>`,
                )
                .join("")
            : `<div class="wc-subtle">No threads tracked yet.</div>`
        }
      </div>
    </div>

    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Timers &amp; Seeds</span></div>
      <div class="wc-grid-2">
        <input class="wc-input" id="wc-add-timer-label" placeholder="Timer label…" />
        <input class="wc-input" id="wc-add-timer-turns" type="number" min="0" placeholder="Turns" />
      </div>
      <button class="wc-btn sm primary" data-action="add_timer" type="button">Add Timer</button>
      <div class="wc-stack">
        ${w.timers
          .map(
            t => `<div class="wc-var-item">
              <div class="wc-row-between">
                <div><div style="font-size:13px;font-weight:600">${esc(t.label)}</div>${t.detail ? `<div class="wc-subtle">${esc(t.detail)}</div>` : ""}</div>
                <span class="wc-pill ${t.status === "active" ? "warn" : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)}t` : esc(t.status)}</span>
              </div>
              <div class="wc-row">
                <button class="wc-btn sm" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Mark Resolved" : "Reopen"}</button>
              </div>
            </div>`,
          )
          .join("")}
        ${w.seeds
          .map(s => `<div class="wc-var-item"><div class="wc-row-between"><span style="font-size:13px">${esc(s.label)}</span><span class="wc-pill">${s.ageTurns !== null ? `age ${esc(s.ageTurns)}` : "seed"}</span></div></div>`)
          .join("")}
      </div>
    </div>

    ${
      w.timeline.length
        ? `<div class="wc-card">
             <div class="wc-card-title">Timeline (${w.timeline.length})</div>
             <div class="wc-stack">
               ${[...w.timeline].reverse().slice(0, 15).map(e => `<div class="wc-var-item"><div class="wc-row-between"><strong>T${esc(e.turn)} · ${esc(e.kind)}</strong><span class="wc-subtle">${esc(e.clockText ?? "")}</span></div><div class="wc-subtle">${esc(e.place ?? "")}${e.summary ? ` — ${esc(e.summary)}` : ""}</div></div>`).join("")}
             </div>
           </div>`
        : ""
    }
  `;
}

export function renderCodex(state: BackendStatePayload, ui: UiLocalState): string {
  const q = ui.codexSearch.trim().toLowerCase();
  const r = state.rawRpg;
  const cx = state.rawCodex;
  const cm = state.rawComms;

  const subTabs: { id: CodexSubTab; label: string }[] = [
    { id: "inventory", label: "Inventory" },
    { id: "quests", label: "Quests" },
    { id: "rpg", label: "RPG" },
    { id: "lore", label: "Lore" },
    { id: "docs", label: "Docs & Props" },
    { id: "comms", label: "Comms" },
  ];

  let body = "";
  if (ui.codexTab === "inventory") {
    const items = r.inventory.filter(i => !q || i.name.toLowerCase().includes(q));
    const discs = r.discoveries.filter(d => !q || d.name.toLowerCase().includes(q));
    body = `
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Bag (${items.length})</span>${r.cash ? `<span class="wc-pill ok">${esc(r.cash.raw)}</span>` : ""}</div>
        ${items.length ? items.map(i => `<div class="wc-row-between"><span>${esc(i.name)}${i.quantity && i.quantity > 1 ? ` ×${esc(i.quantity)}` : ""}</span><span class="wc-pill">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("") : `<div class="wc-subtle">No bag items tracked.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Discoveries (${discs.length})</div>
        ${discs.length ? discs.map(d => `<div class="wc-var-item"><div class="wc-row-between"><strong>${esc(d.name)}</strong><span class="wc-pill">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>${d.description ? `<div class="wc-subtle">${esc(d.description)}</div>` : ""}</div>`).join("") : `<div class="wc-subtle">No item cards discovered yet.</div>`}
      </div>
    `;
  } else if (ui.codexTab === "quests") {
    const quests = r.quests.filter(qu => !q || qu.title.toLowerCase().includes(q));
    body = quests.length
      ? quests
          .map(
            qu => `<div class="wc-card">
              <div class="wc-card-head"><span class="wc-card-title">${esc(qu.title)}</span><span class="wc-pill accent">${esc(qu.status ?? "active")}</span></div>
              <div class="wc-stack">
                ${qu.objectives.map(o => `<div class="wc-subtle">${o.completed ? "✓" : "○"} ${esc(o.text)}${o.deadline ? ` (by ${esc(o.deadline)})` : ""}</div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-subtle"><strong>Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-subtle"><strong>Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}
            </div>`,
          )
          .join("")
      : `<div class="wc-card wc-empty">No quests tracked yet.</div>`;
  } else if (ui.codexTab === "rpg") {
    body = `
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">${esc(r.name ?? "Stats")}</span><span class="wc-pill">Pts ${esc(r.points ?? 0)}</span></div>
        <div class="wc-grid-3">
          ${(["str", "dex", "int", "cha", "con", "wis"] as const)
            .map(k => `<div class="wc-stat-box"><div class="wc-stat-label">${k.toUpperCase()}</div><div class="wc-stat-val">${esc(r.stats[k] ?? "—")}</div></div>`)
            .join("")}
        </div>
        ${r.effects.length ? `<div class="wc-row">${r.effects.map(e => `<span class="wc-pill warn">${esc(e.name)}${e.durationMinutes !== null ? ` (${esc(e.durationMinutes)}m)` : ""}</span>`).join("")}</div>` : ""}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Equipment &amp; Skills</div>
        <div class="wc-subtle">Weapons: ${esc(r.weapons.map(w => w.raw).join(", ") || "—")}</div>
        <div class="wc-subtle">Armor: ${esc(r.armor.map(a => a.raw).join(", ") || "—")}</div>
        <div class="wc-subtle">Accessories: ${esc(r.accessories.map(a => a.raw).join(", ") || "—")}</div>
        <div class="wc-subtle">Skills: ${esc(r.skills.join(", ") || "—")}</div>
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Dice History (${r.diceHistory.length})</div>
        ${r.diceHistory.length ? [...r.diceHistory].reverse().slice(0, 15).map(d => `<div class="wc-var-item"><div class="wc-row-between"><strong>T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</strong><span class="wc-pill ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? (d.modifier >= 0 ? `+${d.modifier}` : d.modifier) : ""} = ${esc(d.total ?? "?")}</span></div><div class="wc-subtle">${esc(d.action ?? "")}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</div></div>`).join("") : `<div class="wc-subtle">No dice rolls recorded yet.</div>`}
      </div>
    `;
  } else if (ui.codexTab === "lore") {
    const lore = cx.lore.filter(l => !q || l.key.includes(q) || (l.definition ?? "").toLowerCase().includes(q));
    body = lore.length
      ? lore
          .map(
            l => `<div class="wc-card">
              <div class="wc-card-head"><span class="wc-card-title">${esc(l.term)}</span><span class="wc-pill">${esc(l.mentions)}×</span></div>
              <div>${esc(l.definition ?? "Mentioned without definition.")}</div>
              ${l.alternatives.length ? `<div class="wc-subtle">Alt: ${esc(l.alternatives.join(" | "))}</div>` : ""}
            </div>`,
          )
          .join("")
      : `<div class="wc-card wc-empty">No lore entries yet.</div>`;
  } else if (ui.codexTab === "docs") {
    const docs = cx.documents.filter(d => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter(a => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    body = `
      ${docs.map(d => `<div class="wc-card"><div class="wc-card-head"><span class="wc-card-title">${esc(d.title ?? d.kind)}</span><span class="wc-pill">${esc(d.kind)}</span></div><pre class="wc-pre">${esc(d.content)}</pre></div>`).join("")}
      ${arts.map(a => `<div class="wc-card"><div class="wc-card-head"><span class="wc-card-title">${esc(a.title ?? a.kind)}</span><span class="wc-pill">${esc(a.kind)}${a.containsMarkup ? " · inert data" : ""}</span></div>${a.sender ? `<div class="wc-subtle">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div>`).join("")}
      ${!docs.length && !arts.length ? `<div class="wc-card wc-empty">No documents or artifacts archived yet.</div>` : ""}
    `;
  } else {
    body = `
      <div class="wc-card">
        <div class="wc-card-title">Phone Threads (${cm.phoneThreads.length})</div>
        ${cm.phoneThreads.length ? cm.phoneThreads.map(t => `<div class="wc-var-item"><strong>${esc(t.contact)}</strong><div class="wc-subtle">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</div>${t.messages.slice(-4).map(m => `<div style="font-size:13px"><span class="wc-subtle">${esc(m.direction)} ${esc(m.time ?? "")}:</span> ${esc(m.text)}</div>`).join("")}</div>`).join("") : `<div class="wc-subtle">No phone messages archived.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Discord (${cm.discordChannels.length})</div>
        ${cm.discordChannels.length ? cm.discordChannels.map(ch => `<div class="wc-var-item"><strong>#${esc(ch.name)}</strong><div class="wc-subtle">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} online` : ""}</div>${ch.messages.slice(-4).map(m => `<div style="font-size:13px"><strong>${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("") : `<div class="wc-subtle">No Discord channels archived.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Twitter (${cm.twitterPosts.length})</div>
        ${cm.twitterPosts.length ? cm.twitterPosts.map(p => `<div class="wc-var-item"><strong>${esc(p.author ?? "")} ${esc(p.handle ?? "")}</strong><div style="font-size:13px">${esc(p.text)}</div><div class="wc-subtle">${esc(p.metrics ?? "")} · ${p.replies.length} shown replies</div></div>`).join("") : `<div class="wc-subtle">No Twitter posts archived.</div>`}
      </div>
    `;
  }

  return `
    <input class="wc-input" data-bind="codexSearch" type="search" placeholder="Search codex…" value="${esc(ui.codexSearch)}" />
    <div class="wc-chip-row">
      ${subTabs.map(t => `<button class="wc-chip${ui.codexTab === t.id ? " active" : ""}" data-action="codex_tab" data-sub="${t.id}" type="button">${t.label}</button>`).join("")}
    </div>
    ${body}
  `;
}

export function renderMore(state: BackendStatePayload, ui: UiLocalState): string {
  const cfg = state.config;
  const open = (id: string) => (ui.openSections.has(id) ? " open" : "");
  const pq = ui.presetSearch.trim().toLowerCase();
  const presetVars = state.preset.variables.filter(
    v => !pq || v.name.toLowerCase().includes(qOrEmpty(pq)) || v.label.toLowerCase().includes(pq) || v.blockName.toLowerCase().includes(pq),
  );

  return `
    <details class="wc-details" data-section="more_appearance"${open("more_appearance") || " open"}>
      <summary><span>Appearance &amp; Layout</span><span class="wc-subtle">${esc(cfg.theme)}</span></summary>
      <div class="wc-details-body">
        <div class="wc-swatch-grid">
          ${COMPANION_THEMES.map(
            id => `<button class="wc-swatch${cfg.theme === id ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button"><span class="wc-swatch-dot" style="background:${THEME_PALETTES[id].accent}"></span>${THEME_PALETTES[id].label}</button>`,
          ).join("")}
        </div>
        <div class="wc-subtle">Home Layout Preset</div>
        <div class="wc-chip-row">
          ${HOME_PRESETS.map(p => `<button class="wc-chip${cfg.homeLayout.preset === p ? " active" : ""}" data-action="set_home_preset" data-preset="${p}" type="button">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}
        </div>
        <div class="wc-toggle-row">
          <span>Composer Action Mode</span>
          <select class="wc-select" style="width:auto;min-width:120px" data-action="set_composer_mode">
            ${(["insert", "send", "preview"] as const).map(m => `<option value="${m}"${cfg.composerSendMode === m ? " selected" : ""}>${m}</option>`).join("")}
          </select>
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_intelligence"${open("more_intelligence")}>
      <summary><span>Intelligence (Director)</span><span class="wc-subtle">${esc(cfg.decisionProfile)}</span></summary>
      <div class="wc-details-body">
        <div class="wc-toggle-row">
          <span>Profile</span>
          <select class="wc-select" style="width:auto;min-width:150px" data-action="set_decision_profile">
            ${DECISION_PROFILES.map(p => `<option value="${p}"${cfg.decisionProfile === p ? " selected" : ""}>${p[0].toUpperCase() + p.slice(1)}</option>`).join("")}
          </select>
        </div>
        <button class="wc-btn primary" data-action="test_decision" type="button">Test Decision Connection</button>
        ${ui.decisionTestMessage ? `<div class="wc-pill ${ui.decisionTestOk ? "ok" : "danger"}" style="padding:8px 10px;border-radius:10px">${esc(ui.decisionTestMessage)}</div>` : ""}
        <div class="wc-subtle">Surprise Sources</div>
        <div class="wc-row">
          ${SURPRISE_SOURCE_KEYS.map(k => `<button class="wc-chip${cfg.surpriseSources[k] ? " active" : ""}" data-action="toggle_surprise_source" data-key="${k}" type="button">${k}</button>`).join("")}
        </div>
        <div class="wc-subtle">Recent Decision Log (${state.decisionLog.length})</div>
        <div class="wc-stack">
          ${state.decisionLog.slice(0, 6).map(d => `<div class="wc-var-item"><div class="wc-row-between"><strong>T${esc(d.turn)} · ${esc(d.phase)}</strong><span class="wc-pill ${d.ok ? "ok" : "danger"}">${esc(d.durationMs)}ms</span></div><div class="wc-subtle">${esc(d.summary)}${d.errorCode ? ` (${esc(d.errorCode)})` : ""}</div></div>`).join("") || `<div class="wc-subtle">No Decision calls logged yet.</div>`}
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_bridge"${open("more_bridge")}>
      <summary><span>Preset Bridge &amp; Conflicts</span><span class="wc-subtle">${state.preset.isWeft ? (state.preset.hasNpcLives ? "v1.4.1" : "Weft") : "Read-only"}</span></summary>
      <div class="wc-details-body">
        <div class="wc-subtle">${esc(state.preset.presetName ?? "No active preset")}${state.preset.cacheRevision !== null ? ` · rev ${esc(state.preset.cacheRevision)}` : ""}</div>
        ${state.conflicts.conflicts.map(c => `<div class="wc-var-item"><div class="wc-row-between"><strong>${esc(c.title)}</strong><span class="wc-pill ${c.severity === "conflict" ? "danger" : c.severity === "warning" ? "warn" : ""}">${esc(c.severity)}</span></div><div class="wc-subtle">${esc(c.detail)}</div></div>`).join("")}
        ${state.conflicts.proposedFixes.length ? `<button class="wc-btn primary" data-action="merge_conflicts" type="button">Merge &amp; Fix Conflicts (${state.conflicts.proposedFixes.length})</button>` : ""}
        <input class="wc-input" data-bind="presetSearch" type="search" placeholder="Filter Weft variables…" value="${esc(ui.presetSearch)}" />
        <div class="wc-stack" style="max-height:360px;overflow-y:auto">
          ${presetVars.slice(0, 60).map(v => renderPresetVarControl(v)).join("") || `<div class="wc-subtle">No matching preset variables.</div>`}
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_ownership"${open("more_ownership")}>
      <summary><span>Mechanic Ownership</span><span class="wc-subtle">Native / Assisted</span></summary>
      <div class="wc-details-body">
        ${(Object.keys(cfg.ownership) as (keyof typeof cfg.ownership)[])
          .map(
            key => `<div class="wc-toggle-row">
              <span>${esc(key)}</span>
              <select class="wc-select" style="width:auto;min-width:130px" data-action="set_ownership" data-key="${key}">
                ${(["native", "assisted", "managed", "disabled"] as const).map(m => `<option value="${m}"${cfg.ownership[key] === m ? " selected" : ""}>${m}</option>`).join("")}
              </select>
            </div>`,
          )
          .join("")}
      </div>
    </details>

    <details class="wc-details" data-section="more_modules"${open("more_modules")}>
      <summary><span>Dynamic Modules (${state.modules.length})</span><span class="wc-subtle">Edit</span></summary>
      <div class="wc-details-body">
        ${state.modules
          .map(
            m => `<div class="wc-var-item">
              <div class="wc-row-between">
                <strong>${esc(m.title)}</strong>
                <button class="wc-btn sm${m.enabled ? " active" : ""}" data-action="toggle_module" data-id="${esc(m.id)}" type="button">${m.enabled ? "On" : "Off"}</button>
              </div>
              <div class="wc-subtle">trigger: ${esc(m.trigger)} · priority ${esc(m.priority)} · cooldown ${esc(m.cooldownTurns)}t</div>
            </div>`,
          )
          .join("")}
      </div>
    </details>

    <details class="wc-details" data-section="more_maintenance"${open("more_maintenance")}>
      <summary><span>Recovery, Backups &amp; Diagnostics</span><span class="wc-subtle">${state.backups.length} bk</span></summary>
      <div class="wc-details-body">
        <div class="wc-row">
          <button class="wc-btn sm primary" data-action="recover_chat" data-mode="quick" type="button">Quick (4)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="recent" type="button">Recent (12)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="full" type="button">Full Chat</button>
          <button class="wc-btn sm" data-action="migrate_v3" type="button">Migrate v3</button>
        </div>
        <div class="wc-row">
          <button class="wc-btn sm" data-action="export_backup" type="button">Export JSON Backup</button>
          <button class="wc-btn sm" data-action="copy_diagnostics" type="button">Copy Diagnostics</button>
        </div>
        ${state.backups.length ? `<div class="wc-stack">${state.backups.slice(0, 6).map(b => `<div class="wc-row-between"><div><div style="font-size:13px">${esc(b.reason)}</div><div class="wc-subtle">${esc(b.kind)} · ${esc(b.createdAt.slice(0, 16).replace("T", " "))}</div></div>${b.kind === "preset" ? `<button class="wc-btn sm" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>` : ""}</div>`).join("")}</div>` : ""}
        <div class="wc-pre wc-mono">${esc(
          state.diagnostics.recent.slice(-10).map(e => `[${e.area}] ${e.state}: ${e.code}`).join("\n") || "No diagnostic events.",
        )}</div>
      </div>
    </details>
  `;
}

function qOrEmpty(s: string): string {
  return s;
}

function renderPresetVarControl(v: BackendStatePayload["preset"]["variables"][number]): string {
  let control = "";
  if (v.type === "switch") {
    const on = Number(v.value) === 1;
    control = `<button class="wc-btn sm${on ? " active" : ""}" data-action="set_preset_var" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" data-value="${on ? "0" : "1"}" type="button">${on ? "ON (1)" : "OFF (0)"}</button>`;
  } else if (v.type === "select") {
    control = `<select class="wc-select" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}">${v.options.map(o => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  } else if (v.type === "slider") {
    control = `<input class="wc-input" type="number" min="${esc(v.min ?? 0)}" max="${esc(v.max ?? 100)}" step="${esc(v.step ?? 1)}" value="${esc(v.value)}" data-action="set_preset_var_number" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" />`;
  } else if (v.type === "textarea") {
    control = `<textarea class="wc-textarea" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}">${esc(v.value)}</textarea>`;
  } else {
    control = `<input class="wc-input" type="text" value="${esc(v.value)}" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" />`;
  }
  return `<div class="wc-var-item"><div class="wc-row-between"><strong style="font-size:13px">${esc(v.label || v.name)}</strong><span class="wc-subtle">${esc(v.blockName)}</span></div>${control}</div>`;
}
