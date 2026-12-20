// src/shared/constants.ts
var SCHEMA_VERSION = 4;
var RPC_METHODS = {
  GET_STATE: "weft.getState",
  GET_CONFIG: "weft.getConfig",
  SAVE_CONFIG: "weft.saveConfig",
  GET_MODULES: "weft.getModules",
  SAVE_MODULES: "weft.saveModules",
  REBUILD_CHAT: "weft.rebuildChat",
  QUEUE_ROLL: "weft.queueRoll",
  QUEUE_TIMESKIP: "weft.queueTimeskip",
  CLEAR_PENDING: "weft.clearPending",
  GET_PRESET_SNAPSHOT: "weft.getPresetSnapshot",
  SET_PRESET_VARIABLE: "weft.setPresetVariable",
  LIST_DECISION_CONNECTIONS: "weft.listDecisionConnections",
  LIST_DECISION_MODELS: "weft.listDecisionModels",
  TEST_DECISION_MODEL: "weft.testDecisionModel"
};
var RPC_EVENTS = {
  STATE_UPDATED: "weft.stateUpdated",
  CONFIG_UPDATED: "weft.configUpdated",
  PRESET_UPDATED: "weft.presetUpdated"
};
var DEFAULT_CONFIG = {
  schemaVersion: 4,
  ownership: {
    sceneClock: "assisted",
    worldState: "assisted",
    relations: "assisted",
    status: "assisted",
    choices: "assisted",
    dice: "assisted",
    timeskip: "assisted"
  },
  decisionDirector: {
    enabled: true,
    preTurnEnabled: true,
    postTurnEnabled: false,
    connectionId: "",
    model: "",
    timeoutMs: 12e3,
    confidenceThreshold: 0.55,
    maxInjectedModules: 2
  },
  guardrails: {
    healUnclosedTags: true,
    enforceClockContinuity: true,
    preserveLoreDefinitions: true,
    stripRollTagsFromHistory: true,
    cacheSafeInjection: true
  },
  ui: {
    theme: "crimson",
    compactCards: true,
    showDiagnostics: false,
    showSecretsByDefault: false
  }
};
var DEFAULT_MODULES = [
  {
    id: "slow_burn_tension",
    name: "Slow-Burn Tension",
    category: "pacing",
    enabled: true,
    threshold: 0.6,
    question: "Is there unresolved interpersonal tension, subtext, or emotional restraint in this scene?",
    directive: "Hold the tension rather than resolving it early; favor physical subtext, pauses, and unfinished thoughts over overt declarations."
  },
  {
    id: "offscreen_ripple",
    name: "Offscreen World Ripple",
    category: "world",
    enabled: true,
    threshold: 0.65,
    question: "Has enough narrative time passed or a faction/NPC agenda escalated enough to warrant an offscreen development?",
    directive: "Advance one offscreen thread or NPC agenda subtly through an environmental cue, message, or rumor rather than an info-dump."
  },
  {
    id: "investigation_clue",
    name: "Clue & Evidence Discipline",
    category: "mystery",
    enabled: true,
    threshold: 0.6,
    question: "Is the player actively investigating, inspecting, or questioning something that could yield concrete evidence?",
    directive: "Reward concrete observation with specific, grounded physical details or an <item> clue; keep red herrings plausible and avoid handing out full answers."
  },
  {
    id: "friction_and_cost",
    name: "Friction & Consequence",
    category: "realism",
    enabled: true,
    threshold: 0.62,
    question: "Is the player attempting a risky, socially delicate, or resource-constrained action?",
    directive: "Introduce natural friction, partial success, or a tangible cost; NPCs protect their own interests and remember slights."
  },
  {
    id: "sensory_grounding",
    name: "Sensory Grounding",
    category: "craft",
    enabled: true,
    threshold: 0.58,
    question: "Has the scene shifted location, time of day, or emotional register?",
    directive: "Anchor the transition in two crisp sensory details (sound, humidity, light, or posture) without stalling momentum."
  }
];
var WEFT_KEY_VARIABLES = [
  "card_theme",
  "content_mode",
  "reply_length",
  "pace",
  "difficulty",
  "dice_mode",
  "timeskip",
  "relations",
  "tracker_mode",
  "system_mode",
  "chatter_mode",
  "cyoa",
  "cyoa_count",
  "scene_header_mode",
  "paragraph_cap",
  "surprise",
  "surprise_chance"
];
var WEFT_THEME_ACCENTS = {
  crimson: { accent: "#c0394d", soft: "rgba(192, 57, 77, 0.14)", label: "Crimson Journal" },
  sakura: { accent: "#d96b8a", soft: "rgba(217, 107, 138, 0.14)", label: "Sakura" },
  ocean: { accent: "#2f7fb8", soft: "rgba(47, 127, 184, 0.14)", label: "Ocean" },
  ember: { accent: "#d96b27", soft: "rgba(217, 107, 39, 0.14)", label: "Ember" },
  forest: { accent: "#2e8b57", soft: "rgba(46, 139, 87, 0.14)", label: "Forest" },
  violet: { accent: "#8358c7", soft: "rgba(131, 88, 199, 0.14)", label: "Violet" },
  gold: { accent: "#c4962c", soft: "rgba(196, 150, 44, 0.14)", label: "Gold" },
  teal: { accent: "#1f8a8a", soft: "rgba(31, 138, 138, 0.14)", label: "Teal" },
  mono: { accent: "#8e95a2", soft: "rgba(142, 149, 162, 0.14)", label: "Mono" }
};
function createEmptyChatState(chatId) {
  return {
    schemaVersion: SCHEMA_VERSION,
    chatId,
    turnCount: 0,
    scene: {
      location: "",
      mood: "",
      style: "slim",
      theme: "crimson",
      raw: "",
      clock: {
        weekday: "",
        day: null,
        month: "",
        time24: "",
        minutesOfDay: null,
        rawDateLabel: "",
        dayIndex: 0
      },
      updatedAtTurn: 0
    },
    player: {
      name: "",
      level: null,
      hp: "",
      mp: "",
      sp: "",
      xp: "",
      stats: {},
      points: null,
      cash: "",
      weapons: [],
      bag: [],
      effects: [],
      quests: [],
      location: "",
      appearance: "",
      extraFields: {}
    },
    cast: {},
    world: {
      arc: "",
      phase: "",
      threads: [],
      seeds: [],
      timers: [],
      timeskips: []
    },
    codex: {
      lore: {},
      items: [],
      notices: [],
      artifacts: [],
      comms: [],
      diceLog: [],
      chatter: []
    },
    choices: [],
    processedMessages: {},
    pendingRoll: null,
    pendingTimeskip: null,
    diagnostics: {
      lastPreTurnAt: null,
      lastPostTurnAt: null,
      lastGenerationType: "",
      decisionCapabilityAvailable: false,
      lastDecisionLatencyMs: null,
      lastDecisionMode: "skipped",
      lastDecisionError: null,
      lastInjectedModules: [],
      lastPresetId: null,
      lastPresetSyncError: null,
      healedTagCount: 0,
      clockRolloverWarnings: []
    },
    updatedAt: Date.now()
  };
}

// src/frontend/mountManager.ts
var MountManager = class {
  handles = [];
  track(handle) {
    if (handle && typeof handle.destroy === "function") {
      this.handles.push(handle);
    }
  }
  destroyAll() {
    while (this.handles.length > 0) {
      const h = this.handles.pop();
      try {
        h?.destroy();
      } catch {
      }
    }
  }
};
function clearContainerSafely(container, mounts) {
  mounts?.destroyAll();
  container.replaceChildren();
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== void 0) node.textContent = text;
  return node;
}

// src/frontend/styles.ts
var CRIMSON_JOURNAL_CSS = `
.weft-v4-shell {
  --wf-accent: #c0394d;
  --wf-accent-soft: rgba(192, 57, 77, 0.14);
  --wf-bond: #d65772;
  --wf-spark: #e0a63b;
  --wf-heat: #e0533c;
  --wf-hp: #d94a5b;
  --wf-mp: #4e89d9;
  --wf-sp: #47b881;
  --wf-xp: #a678de;
  --wf-text: var(--lumiverse-text, #f1ede8);
  --wf-dim: var(--lumiverse-text-dim, #a79e99);
  --wf-surface: var(--lumiverse-fill-subtle, rgba(255, 255, 255, 0.04));
  --wf-border: var(--lumiverse-border, rgba(255, 255, 255, 0.1));
  --wf-radius: var(--lumiverse-radius, 12px);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  color: var(--wf-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.45;
  box-sizing: border-box;
}
.weft-v4-shell * { box-sizing: border-box; }

.weft-v4-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--wf-border);
  background: linear-gradient(135deg, var(--wf-accent-soft), transparent 72%);
  flex-shrink: 0;
}
.weft-v4-title-wrap { min-width: 0; }
.weft-v4-title {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.015em;
  display: flex;
  align-items: center;
  gap: 6px;
}
.weft-v4-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--wf-accent);
  box-shadow: 0 0 8px var(--wf-accent);
  flex-shrink: 0;
}
.weft-v4-sub {
  font-size: 12px;
  color: var(--wf-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.weft-v4-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  -webkit-overflow-scrolling: touch;
}

.weft-v4-panel { display: none; flex-direction: column; gap: 12px; }
.weft-v4-panel.is-active { display: flex; }

.weft-v4-card {
  background: var(--wf-surface);
  border: 1px solid var(--wf-border);
  border-radius: var(--wf-radius);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.weft-v4-card-accent {
  border-left: 3px solid var(--wf-accent);
}
.weft-v4-card-title {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--wf-dim);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.weft-v4-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.weft-v4-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  background: var(--wf-accent-soft);
  color: var(--wf-text);
  border: 1px solid var(--wf-border);
}
.weft-v4-pill-dim {
  background: transparent;
  color: var(--wf-dim);
}

.weft-v4-btn {
  appearance: none;
  border: 1px solid var(--wf-border);
  background: var(--wf-surface);
  color: var(--wf-text);
  border-radius: 10px;
  min-height: 44px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 120ms ease, border-color 120ms ease, transform 80ms ease;
}
.weft-v4-btn:hover, .weft-v4-btn:active {
  border-color: var(--wf-accent);
  background: var(--wf-accent-soft);
}
.weft-v4-btn-primary {
  background: var(--wf-accent);
  border-color: var(--wf-accent);
  color: #fff;
}
.weft-v4-btn-danger {
  border-color: rgba(224, 83, 60, 0.5);
  color: #f39b8e;
}
.weft-v4-btn-sm {
  min-height: 36px;
  padding: 6px 10px;
  font-size: 12px;
}

/* Dual-action choice row */
.weft-v4-choice-wrap {
  display: flex;
  gap: 6px;
  align-items: stretch;
}
.weft-v4-choice {
  flex: 1 1 auto;
  text-align: left;
  justify-content: flex-start;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 10px 12px;
}
.weft-v4-choice-roll {
  flex: 0 0 46px;
  padding: 0;
  font-size: 16px;
}
.weft-v4-choice-meta {
  font-size: 11px;
  color: var(--wf-dim);
}

/* Visual fill bars (Vitals & Bond/Spark/Heat) */
.weft-v4-bars {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.weft-v4-bar-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.weft-v4-bar-head {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--wf-dim);
}
.weft-v4-bar-head strong { color: var(--wf-text); }
.weft-v4-bar-track {
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}
.weft-v4-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--wf-accent);
  transition: width 220ms ease;
}

.weft-v4-meter-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.weft-v4-meter {
  background: rgba(0, 0, 0, 0.16);
  border: 1px solid var(--wf-border);
  border-radius: 9px;
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11.5px;
}
.weft-v4-meter-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.weft-v4-meter-head strong {
  font-size: 13.5px;
  color: var(--wf-text);
}

/* Search & Sub-tabs */
.weft-v4-search {
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--wf-border);
  background: rgba(0, 0, 0, 0.2);
  color: var(--wf-text);
  font-size: 13px;
}
.weft-v4-subtabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.weft-v4-subtab {
  min-height: 36px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--wf-border);
  background: transparent;
  color: var(--wf-dim);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.weft-v4-subtab.is-active {
  background: var(--wf-accent);
  border-color: var(--wf-accent);
  color: #fff;
}

/* Styled Comms & Docs */
.weft-v4-chat-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.weft-v4-bubble {
  max-width: 86%;
  padding: 8px 11px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid var(--wf-border);
  align-self: flex-start;
  font-size: 13px;
}
.weft-v4-bubble.is-self {
  align-self: flex-end;
  background: var(--wf-accent-soft);
  border-color: var(--wf-accent);
}
.weft-v4-bubble-meta {
  font-size: 10.5px;
  color: var(--wf-dim);
  margin-bottom: 2px;
}
.weft-v4-doc-screen {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.32);
  border: 1px solid var(--wf-border);
  border-radius: 8px;
  padding: 10px;
  white-space: pre-wrap;
}
.weft-v4-doc-sign {
  text-align: center;
  font-weight: 700;
  letter-spacing: 0.04em;
  border: 1px dashed var(--wf-border);
  border-radius: 8px;
  padding: 10px;
}
.weft-v4-doc-note {
  font-style: italic;
  border-left: 2px solid var(--wf-accent);
  padding-left: 10px;
  white-space: pre-wrap;
}

.weft-v4-nav {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  border-top: 1px solid var(--wf-border);
  background: var(--wf-surface);
  flex-shrink: 0;
}
.weft-v4-nav-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--wf-dim);
  min-height: 52px;
  padding: 6px 4px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  border-top: 2px solid transparent;
}
.weft-v4-nav-btn.is-active {
  color: var(--wf-text);
  border-top-color: var(--wf-accent);
  background: var(--wf-accent-soft);
}

.weft-v4-empty {
  color: var(--wf-dim);
  font-size: 13px;
  padding: 16px 8px;
  text-align: center;
}

.weft-v4-control-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 0;
  border-bottom: 1px solid var(--wf-border);
}
.weft-v4-control-row:last-child { border-bottom: none; }
.weft-v4-control-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--wf-text);
}
.weft-v4-input, .weft-v4-select, .weft-v4-textarea {
  width: 100%;
  min-height: 40px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--wf-border);
  background: rgba(0, 0, 0, 0.22);
  color: var(--wf-text);
  font-size: 13px;
}
.weft-v4-textarea { min-height: 64px; resize: vertical; }

@media (min-width: 720px) {
  .weft-v4-body { padding: 16px; }
  .weft-v4-bars { grid-template-columns: repeat(4, 1fr); }
}
`;
function injectWeftStyles(rootDoc = document) {
  const id = "weft-companion-v4-styles";
  const existing = rootDoc.getElementById(id);
  if (existing) {
    existing.textContent = CRIMSON_JOURNAL_CSS;
    return;
  }
  const style = rootDoc.createElement("style");
  style.id = id;
  style.textContent = CRIMSON_JOURNAL_CSS;
  rootDoc.head.appendChild(style);
}

// src/frontend/views/castView.ts
function createMeterBar(label, val, colorVar) {
  const box = el("div", "weft-v4-meter");
  const head = el("div", "weft-v4-meter-head");
  head.append(el("span", "", label), el("strong", "", val !== null ? String(val) : "\u2014"));
  const track = el("div", "weft-v4-bar-track");
  const fill = el("div", "weft-v4-bar-fill");
  const clamped = val !== null ? Math.max(0, Math.min(100, val)) : 0;
  fill.style.width = `${clamped}%`;
  fill.style.background = `var(${colorVar})`;
  track.append(fill);
  box.append(head, track);
  return box;
}
function renderCastView(container, state, config, searchQuery, onSearchChange) {
  container.replaceChildren();
  const allMembers = Object.values(state.cast).sort((a, b) => b.lastSeenTurn - a.lastSeenTurn);
  if (allMembers.length === 0) {
    container.append(
      el("div", "weft-v4-empty", "No cast members tracked yet. Send a turn with World State or Relations enabled.")
    );
    return;
  }
  if (allMembers.length >= 2) {
    const search = document.createElement("input");
    search.className = "weft-v4-search";
    search.placeholder = "Filter cast by name, location, or mood...";
    search.value = searchQuery;
    search.oninput = () => onSearchChange(search.value);
    container.append(search);
  }
  const q = searchQuery.trim().toLowerCase();
  const members = q ? allMembers.filter(
    (m) => `${m.name} ${m.location} ${m.mood} ${m.offscreen}`.toLowerCase().includes(q)
  ) : allMembers;
  if (members.length === 0) {
    container.append(el("div", "weft-v4-empty", `No cast members matching "${searchQuery}".`));
    return;
  }
  for (const m of members) {
    const card = el("div", "weft-v4-card weft-v4-card-accent");
    const titleRow = el("div", "weft-v4-card-title");
    titleRow.append(
      el("span", "", `${m.name}${m.isPc ? " (PC)" : ""}`),
      el("span", "weft-v4-pill weft-v4-pill-dim", `T${m.lastSeenTurn}`)
    );
    card.append(titleRow);
    const pills = el("div", "weft-v4-row");
    if (m.location) pills.append(el("span", "weft-v4-pill", m.location));
    if (m.mood) pills.append(el("span", "weft-v4-pill weft-v4-pill-dim", m.mood));
    if (pills.childNodes.length > 0) card.append(pills);
    if (m.bond !== null || m.spark !== null || m.heat !== null) {
      const meters = el("div", "weft-v4-meter-row");
      meters.append(
        createMeterBar("Bond", m.bond, "--wf-bond"),
        createMeterBar("Spark", m.spark, "--wf-spark"),
        createMeterBar("Heat", m.heat, "--wf-heat")
      );
      card.append(meters);
    }
    if (m.thinking) card.append(el("div", "", `Thinking: ${m.thinking}`));
    if (m.want) card.append(el("div", "", `Wants: ${m.want}`));
    if (m.offscreen) card.append(el("div", "weft-v4-sub", `Offscreen: ${m.offscreen}`));
    if (m.secret) {
      const details = document.createElement("details");
      details.open = config.ui.showSecretsByDefault;
      const summary = document.createElement("summary");
      summary.textContent = "Secret";
      summary.style.cursor = "pointer";
      summary.style.fontSize = "12px";
      summary.style.color = "var(--wf-dim)";
      details.append(summary, el("div", "", m.secret));
      card.append(details);
    }
    if (m.relations.length > 0) {
      const relWrap = el("div", "weft-v4-row");
      for (const r of m.relations) {
        const text = [r.target, r.label, r.attitude].filter(Boolean).join(" \xB7 ");
        relWrap.append(el("span", "weft-v4-pill weft-v4-pill-dim", text));
      }
      card.append(relWrap);
    }
    container.append(card);
  }
}

// src/frontend/views/codexView.ts
function renderCodexView(container, state, ctx, activeSubTab, searchQuery, onSelectSubTab, onSearchChange) {
  container.replaceChildren();
  const subTabs = [
    { id: "lore", label: "Lore", count: Object.keys(state.codex.lore).length },
    { id: "items", label: "Items", count: state.codex.items.length + state.player.bag.length },
    { id: "comms", label: "Comms", count: state.codex.comms.length },
    { id: "docs", label: "Docs", count: state.codex.artifacts.length },
    { id: "notices", label: "Notices", count: state.codex.notices.length },
    { id: "chatter", label: "Chatter", count: state.codex.chatter.length },
    { id: "dice", label: "Dice", count: state.codex.diceLog.length }
  ];
  const bar = el("div", "weft-v4-subtabs");
  for (const st of subTabs) {
    const btn = el(
      "button",
      `weft-v4-subtab${st.id === activeSubTab ? " is-active" : ""}`,
      `${st.label} (${st.count})`
    );
    btn.onclick = () => onSelectSubTab(st.id);
    bar.append(btn);
  }
  container.append(bar);
  const search = document.createElement("input");
  search.className = "weft-v4-search";
  search.placeholder = `Search ${activeSubTab}...`;
  search.value = searchQuery;
  search.oninput = () => onSearchChange(search.value);
  container.append(search);
  const q = searchQuery.trim().toLowerCase();
  const matches = (haystack) => !q || haystack.toLowerCase().includes(q);
  if (activeSubTab === "lore") {
    const entries = Object.values(state.codex.lore).filter((e) => matches(`${e.term} ${e.definition}`)).sort((a, b) => b.lastSeenTurn - a.lastSeenTurn);
    if (entries.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching lore terms."));
      return;
    }
    for (const entry of entries) {
      const card = el("div", "weft-v4-card");
      const head = el("div", "weft-v4-card-title");
      head.append(el("span", "", entry.term), el("span", "weft-v4-pill weft-v4-pill-dim", `T${entry.firstSeenTurn}`));
      card.append(head, el("div", "", entry.definition || "Referenced in prose (no tooltip definition yet)."));
      container.append(card);
    }
  } else if (activeSubTab === "items") {
    if ((state.player.weapons.length > 0 || state.player.bag.length > 0) && !q) {
      const invCard = el("div", "weft-v4-card");
      invCard.append(el("div", "weft-v4-card-title", "Equipped & Bag"));
      if (state.player.weapons.length > 0) {
        invCard.append(el("div", "", `Gear: ${state.player.weapons.join(", ")}`));
      }
      if (state.player.bag.length > 0) {
        invCard.append(el("div", "", `Bag: ${state.player.bag.join(", ")}`));
      }
      container.append(invCard);
    }
    const items = [...state.codex.items].reverse().filter((i) => matches(`${i.title} ${i.kind} ${i.description} ${i.detail}`));
    if (items.length === 0 && state.player.bag.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching items or clues."));
      return;
    }
    for (const item of items) {
      const card = el("div", "weft-v4-card weft-v4-card-accent");
      const head = el("div", "weft-v4-card-title");
      head.append(el("span", "", item.title), el("span", "weft-v4-pill", item.kind));
      card.append(head);
      if (item.description) card.append(el("div", "", item.description));
      if (item.detail) card.append(el("div", "weft-v4-sub", item.detail));
      container.append(card);
    }
  } else if (activeSubTab === "comms") {
    const threads = [...state.codex.comms].reverse().filter(
      (t) => matches(`${t.title} ${t.platform} ${t.messages.map((m) => `${m.sender} ${m.text}`).join(" ")}`)
    );
    if (threads.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching phone, Discord, or social threads."));
      return;
    }
    for (const thread of threads) {
      const card = el("div", "weft-v4-card");
      const head = el("div", "weft-v4-card-title");
      head.append(el("span", "", thread.title), el("span", "weft-v4-pill", thread.platform));
      card.append(head);
      const list = el("div", "weft-v4-chat-list");
      for (const msg of thread.messages) {
        const bubble = el("div", `weft-v4-bubble${msg.isSelf ? " is-self" : ""}`);
        const meta = el(
          "div",
          "weft-v4-bubble-meta",
          `${msg.sender}${msg.timestamp ? ` \xB7 ${msg.timestamp}` : ""}`
        );
        bubble.append(meta, el("div", "", msg.text));
        list.append(bubble);
      }
      card.append(list);
      if (thread.replies.length > 0) {
        const repRow = el("div", "weft-v4-row");
        for (const r of thread.replies) {
          const rBtn = el("button", "weft-v4-btn weft-v4-btn-sm", r);
          rBtn.onclick = () => {
            if (ctx.composer?.insertText) {
              ctx.composer.insertText(r, { at: "end" });
              ctx.composer.focus?.();
              ctx.ui.toast?.("Inserted quick reply", "info");
            }
          };
          repRow.append(rBtn);
        }
        card.append(repRow);
      }
      container.append(card);
    }
  } else if (activeSubTab === "docs") {
    const docs = [...state.codex.artifacts].reverse().filter((a) => matches(`${a.title} ${a.kind} ${a.from ?? ""} ${a.body}`));
    if (docs.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching notes, signs, screens, or records."));
      return;
    }
    for (const art of docs) {
      const card = el("div", "weft-v4-card weft-v4-card-accent");
      const head = el("div", "weft-v4-card-title");
      head.append(el("span", "", art.title), el("span", "weft-v4-pill", art.kind));
      card.append(head);
      const bodyClass = art.kind === "screen" ? "weft-v4-doc-screen" : art.kind === "sign" ? "weft-v4-doc-sign" : art.kind === "note" ? "weft-v4-doc-note" : "";
      card.append(el("div", bodyClass, art.body));
      container.append(card);
    }
  } else if (activeSubTab === "notices") {
    const notices = [...state.codex.notices].reverse().filter((n) => matches(`${n.kind} ${n.text}`));
    if (notices.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching notices."));
      return;
    }
    for (const n of notices) {
      const card = el("div", "weft-v4-card");
      const head = el("div", "weft-v4-card-title");
      head.append(el("span", "", n.kind), el("span", "weft-v4-pill weft-v4-pill-dim", `T${n.turn}`));
      card.append(head, el("div", "", n.text));
      container.append(card);
    }
  } else if (activeSubTab === "chatter") {
    const chatter = [...state.codex.chatter].reverse().filter((c) => matches(`${c.speaker} ${c.text}`));
    if (chatter.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching inner chatter."));
      return;
    }
    for (const ch of chatter) {
      const card = el("div", "weft-v4-card");
      card.append(el("div", "weft-v4-card-title", `${ch.speaker} \xB7 T${ch.turn}`), el("div", "", ch.text));
      container.append(card);
    }
  } else if (activeSubTab === "dice") {
    const dice = [...state.codex.diceLog].reverse().filter((d) => matches(`${d.kind} ${d.source} ${d.raw}`));
    if (dice.length === 0) {
      container.append(el("div", "weft-v4-empty", "No matching dice rolls."));
      return;
    }
    for (const d of dice) {
      const card = el("div", "weft-v4-card");
      const head = el("div", "weft-v4-card-title");
      head.append(el("span", "", `${d.kind} (${d.source})`), el("span", "weft-v4-pill", `T${d.turn}`));
      card.append(head, el("div", "", d.raw));
      container.append(card);
    }
  }
}

// src/frontend/views/homeView.ts
function formatChoiceText(choice, withRoll) {
  const parts = [];
  if (choice.action) parts.push(`*${choice.action}*`);
  if (choice.speech) parts.push(`"${choice.speech}"`);
  const base = parts.join(" ").trim() || choice.raw;
  return withRoll ? `${base} [roll:${choice.kind || "check"}]` : base;
}
function parseFractionPercent(raw) {
  const m = raw.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const cur = Number.parseFloat(m[1]);
  const max = Number.parseFloat(m[2]);
  if (!Number.isFinite(cur) || !Number.isFinite(max) || max <= 0) return null;
  return Math.max(0, Math.min(100, Math.round(cur / max * 100)));
}
function createVitalBar(label, raw, colorVar) {
  const wrap = el("div", "weft-v4-bar-item");
  const head = el("div", "weft-v4-bar-head");
  head.append(el("span", "", label), el("strong", "", raw));
  const track = el("div", "weft-v4-bar-track");
  const fill = el("div", "weft-v4-bar-fill");
  const pct = parseFractionPercent(raw);
  fill.style.width = `${pct ?? 100}%`;
  fill.style.background = `var(${colorVar})`;
  track.append(fill);
  wrap.append(head, track);
  return wrap;
}
function renderHomeView(container, state, ctx, callbacks) {
  container.replaceChildren();
  const sceneCard = el("div", "weft-v4-card weft-v4-card-accent");
  const sceneHeader = el("div", "weft-v4-card-title");
  sceneHeader.append(
    el("span", "", "Current Scene"),
    el("span", "weft-v4-pill", `Turn ${state.turnCount}`)
  );
  sceneCard.append(sceneHeader);
  const loc = el("div", "", state.scene.location || "Awaiting first scene header...");
  loc.style.fontWeight = "700";
  loc.style.fontSize = "15px";
  sceneCard.append(loc);
  const metaRow = el("div", "weft-v4-row");
  if (state.scene.clock.rawDateLabel) {
    metaRow.append(el("span", "weft-v4-pill", state.scene.clock.rawDateLabel));
  }
  if (state.scene.mood) {
    metaRow.append(el("span", "weft-v4-pill weft-v4-pill-dim", state.scene.mood));
  }
  if (state.world.arc) {
    metaRow.append(el("span", "weft-v4-pill weft-v4-pill-dim", `Arc: ${state.world.arc}`));
  }
  if (metaRow.childNodes.length > 0) sceneCard.append(metaRow);
  container.append(sceneCard);
  if (state.pendingRoll || state.pendingTimeskip) {
    const pendingCard = el("div", "weft-v4-card weft-v4-card-accent");
    pendingCard.append(el("div", "weft-v4-card-title", "Queued for Next Turn"));
    if (state.pendingRoll) {
      pendingCard.append(el("div", "", `Dice: ${state.pendingRoll.raw}`));
    }
    if (state.pendingTimeskip) {
      pendingCard.append(el("div", "", `Timeskip: ${state.pendingTimeskip}`));
    }
    const clearBtn = el("button", "weft-v4-btn weft-v4-btn-sm", "Clear Queued");
    clearBtn.onclick = () => callbacks.onClearPending();
    pendingCard.append(clearBtn);
    container.append(pendingCard);
  }
  if (state.player.name || state.player.hp || Object.keys(state.player.stats).length > 0) {
    const pcCard = el("div", "weft-v4-card");
    const title = el("div", "weft-v4-card-title");
    title.append(
      el("span", "", state.player.name || "Protagonist"),
      state.player.level !== null ? el("span", "weft-v4-pill", `Lv ${state.player.level}`) : el("span")
    );
    pcCard.append(title);
    const bars = el("div", "weft-v4-bars");
    if (state.player.hp) bars.append(createVitalBar("HP", state.player.hp, "--wf-hp"));
    if (state.player.mp) bars.append(createVitalBar("MP", state.player.mp, "--wf-mp"));
    if (state.player.sp) bars.append(createVitalBar("SP", state.player.sp, "--wf-sp"));
    if (state.player.xp) bars.append(createVitalBar("XP", state.player.xp, "--wf-xp"));
    if (bars.childNodes.length > 0) pcCard.append(bars);
    const statEntries = Object.entries(state.player.stats);
    if (statEntries.length > 0 || state.player.cash) {
      const statRow = el("div", "weft-v4-row");
      if (state.player.cash) statRow.append(el("span", "weft-v4-pill", state.player.cash));
      for (const [k, v] of statEntries) {
        statRow.append(el("span", "weft-v4-pill weft-v4-pill-dim", `${k} ${v}`));
      }
      pcCard.append(statRow);
    }
    if (state.player.effects.length > 0) {
      const fxRow = el("div", "weft-v4-row");
      for (const fx of state.player.effects) {
        fxRow.append(
          el(
            "span",
            "weft-v4-pill",
            fx.remainingTurns !== null ? `${fx.name} (${fx.remainingTurns}t)` : fx.name
          )
        );
      }
      pcCard.append(fxRow);
    }
    container.append(pcCard);
  }
  const choicesCard = el("div", "weft-v4-card");
  choicesCard.append(el("div", "weft-v4-card-title", "Choices"));
  if (state.choices.length === 0) {
    choicesCard.append(el("div", "weft-v4-empty", "No active choices parsed yet."));
  } else {
    const insertToComposer = (text, label) => {
      if (ctx.composer?.setText) {
        ctx.composer.setText(text);
        ctx.composer.focus?.();
        ctx.ui.toast?.(label, "info");
      } else if (ctx.composer?.insertText) {
        ctx.composer.insertText(text, { at: "end" });
        ctx.composer.focus?.();
        ctx.ui.toast?.(label, "info");
      }
    };
    for (const ch of state.choices) {
      const wrap = el("div", "weft-v4-choice-wrap");
      const btn = el("button", "weft-v4-btn weft-v4-choice");
      btn.append(el("div", "", formatChoiceText(ch, false)));
      const metaParts = [ch.kind.toUpperCase()];
      if (ch.stakes) metaParts.push(`Stakes: ${ch.stakes}`);
      if (ch.requirement) metaParts.push(`Req: ${ch.requirement}`);
      btn.append(el("div", "weft-v4-choice-meta", metaParts.join(" \xB7 ")));
      btn.onclick = () => insertToComposer(formatChoiceText(ch, false), "Inserted choice");
      const rollBtn = el("button", "weft-v4-btn weft-v4-choice-roll", "\u{1F3B2}");
      rollBtn.title = `Insert choice with [roll:${ch.kind}]`;
      rollBtn.onclick = () => insertToComposer(formatChoiceText(ch, true), `Inserted choice + [roll:${ch.kind}]`);
      wrap.append(btn, rollBtn);
      choicesCard.append(wrap);
    }
  }
  const actionRow = el("div", "weft-v4-row");
  for (const kind of ["bold", "subtle", "social", "observe"]) {
    const b = el("button", "weft-v4-btn weft-v4-btn-sm", `\u{1F3B2} ${kind}`);
    b.onclick = () => callbacks.onQuickRoll(kind);
    actionRow.append(b);
  }
  const skipBtn = el("button", "weft-v4-btn weft-v4-btn-sm", "\u23E9 Skip 1h");
  skipBtn.onclick = () => callbacks.onQuickTimeskip("1 hour");
  actionRow.append(skipBtn);
  choicesCard.append(actionRow);
  container.append(choicesCard);
}

// src/frontend/views/moreView.ts
function mountSwitchControl(ctx, mounts, label, checked, onChange) {
  const row = el("div", "weft-v4-control-row");
  if (ctx.components?.mountSwitch) {
    const host = el("div");
    mounts.track(
      ctx.components.mountSwitch(host, {
        label,
        checked,
        onChange: (val) => onChange(Boolean(val))
      })
    );
    row.append(host);
  } else {
    const lbl = document.createElement("label");
    lbl.className = "weft-v4-row";
    lbl.style.justifyContent = "space-between";
    const inp = document.createElement("input");
    inp.type = "checkbox";
    inp.checked = checked;
    inp.onchange = () => onChange(inp.checked);
    lbl.append(el("span", "weft-v4-control-label", label), inp);
    row.append(lbl);
  }
  return row;
}
function mountSelectControl(ctx, mounts, label, value, options, onChange) {
  const row = el("div", "weft-v4-control-row");
  row.append(el("div", "weft-v4-control-label", label));
  if (ctx.components?.mountSelect) {
    const host = el("div");
    mounts.track(
      ctx.components.mountSelect(host, {
        value,
        options,
        onChange: (val) => onChange(String(val))
      })
    );
    row.append(host);
  } else {
    const select = document.createElement("select");
    select.className = "weft-v4-select";
    for (const o of options) {
      const opt = document.createElement("option");
      opt.value = o.value;
      opt.textContent = o.label;
      if (o.value === value) opt.selected = true;
      select.append(opt);
    }
    select.onchange = () => onChange(select.value);
    row.append(select);
  }
  return row;
}
async function renderMoreView(container, mounts, state, config, modules, presetSnapshot, ctx, callbacks) {
  clearContainerSafely(container, mounts);
  const recCard = el("div", "weft-v4-card weft-v4-card-accent");
  recCard.append(el("div", "weft-v4-card-title", "State & Recovery"));
  const rebuildBtn = el("button", "weft-v4-btn weft-v4-btn-primary", "Rebuild State from Chat");
  rebuildBtn.onclick = async () => {
    const confirmed = ctx.ui.showConfirm ? await ctx.ui.showConfirm({
      title: "Rebuild Weft State?",
      message: "Replays all visible assistant messages in this chat through the v4 deterministic parsers to reconstruct Scene, Cast, World, and Codex cleanly.",
      confirmLabel: "Rebuild",
      cancelLabel: "Cancel"
    }) : true;
    if (confirmed) {
      await callbacks.onRebuildChat();
      ctx.ui.toast?.("Weft state rebuilt from chat history", "success");
    }
  };
  recCard.append(rebuildBtn);
  container.append(recCard);
  const ownCard = el("div", "weft-v4-card");
  ownCard.append(el("div", "weft-v4-card-title", "Mechanic Ownership"));
  const ownershipOptions = [
    { value: "assisted", label: "Assisted (Default)" },
    { value: "preset", label: "Preset Only (Read-only)" },
    { value: "extension", label: "Extension Primary" }
  ];
  const mechanics = [
    ["sceneClock", "Scene & Clock"],
    ["worldState", "World Ledger (Threads / Seeds / Timers)"],
    ["relations", "Relations"],
    ["status", "Status & Quests"],
    ["choices", "CYOA Choices"],
    ["dice", "Dice Rolls"],
    ["timeskip", "Timeskips"]
  ];
  for (const [key, label] of mechanics) {
    ownCard.append(
      mountSelectControl(ctx, mounts, label, config.ownership[key], ownershipOptions, (v) => {
        void callbacks.onSaveConfig({
          ownership: { ...config.ownership, [key]: v }
        });
      })
    );
  }
  container.append(ownCard);
  const ddCard = el("div", "weft-v4-card");
  ddCard.append(el("div", "weft-v4-card-title", "Decision Model Director"));
  ddCard.append(
    mountSwitchControl(
      ctx,
      mounts,
      "Enable Adaptive Decision Director",
      config.decisionDirector.enabled,
      (checked) => void callbacks.onSaveConfig({
        decisionDirector: { ...config.decisionDirector, enabled: checked }
      })
    ),
    mountSwitchControl(
      ctx,
      mounts,
      "Pre-Turn Batched Decision Pass",
      config.decisionDirector.preTurnEnabled,
      (checked) => void callbacks.onSaveConfig({
        decisionDirector: { ...config.decisionDirector, preTurnEnabled: checked }
      })
    ),
    mountSwitchControl(
      ctx,
      mounts,
      "Async Post-Turn Salience Pass",
      config.decisionDirector.postTurnEnabled,
      (checked) => void callbacks.onSaveConfig({
        decisionDirector: { ...config.decisionDirector, postTurnEnabled: checked }
      })
    )
  );
  let connections = [];
  try {
    if (ctx.connections?.list) {
      connections = await ctx.connections.list({ kind: "decision" });
    } else {
      connections = await ctx.rpc.call(RPC_METHODS.LIST_DECISION_CONNECTIONS);
    }
  } catch {
    connections = [];
  }
  ddCard.append(
    mountSelectControl(
      ctx,
      mounts,
      "Decision Connection",
      config.decisionDirector.connectionId,
      [
        { value: "", label: "Active Host Default" },
        ...connections.map((c) => ({ value: c.id, label: c.name || c.id }))
      ],
      (connId) => void callbacks.onSaveConfig({
        decisionDirector: { ...config.decisionDirector, connectionId: connId }
      })
    )
  );
  if (config.decisionDirector.connectionId) {
    try {
      const models = await ctx.rpc.call(RPC_METHODS.LIST_DECISION_MODELS, {
        connectionId: config.decisionDirector.connectionId
      });
      if (Array.isArray(models) && models.length > 0) {
        ddCard.append(
          mountSelectControl(
            ctx,
            mounts,
            "Discovered Models",
            config.decisionDirector.model,
            [
              { value: "", label: "Connection Default" },
              ...models.map((m) => ({
                value: m.id,
                label: `${m.label || m.id}${m.protocol ? ` [${m.protocol}]` : ""}`
              }))
            ],
            (modelId) => void callbacks.onSaveConfig({
              decisionDirector: { ...config.decisionDirector, model: modelId }
            })
          )
        );
      }
    } catch {
    }
  }
  const modelRow = el("div", "weft-v4-control-row");
  modelRow.append(el("div", "weft-v4-control-label", "Exact Decision Model ID"));
  const modelInp = document.createElement("input");
  modelInp.className = "weft-v4-input";
  modelInp.placeholder = "e.g. ~typesafe/jev-latest (leave blank for default)";
  modelInp.value = config.decisionDirector.model;
  modelInp.onchange = () => void callbacks.onSaveConfig({
    decisionDirector: { ...config.decisionDirector, model: modelInp.value.trim() }
  });
  modelRow.append(modelInp);
  ddCard.append(modelRow);
  const testRow = el("div", "weft-v4-row");
  const testBtn = el("button", "weft-v4-btn weft-v4-btn-sm", "Test Decision Model");
  const testStatus = el("span", "weft-v4-sub", "");
  testBtn.onclick = async () => {
    testStatus.textContent = "Testing...";
    const res = await ctx.rpc.call(RPC_METHODS.TEST_DECISION_MODEL);
    testStatus.textContent = res?.message || (res?.ok ? "Connected" : "Failed");
    ctx.ui.toast?.(testStatus.textContent, res?.ok ? "success" : "warning");
  };
  testRow.append(testBtn, testStatus);
  ddCard.append(testRow);
  container.append(ddCard);
  const modCard = el("div", "weft-v4-card");
  modCard.append(el("div", "weft-v4-card-title", "Dynamic Director Modules"));
  for (const mod of modules) {
    const wrap = el("div", "weft-v4-control-row");
    wrap.append(
      mountSwitchControl(ctx, mounts, `${mod.name} (${mod.category})`, mod.enabled, (checked) => {
        const next = modules.map((m) => m.id === mod.id ? { ...m, enabled: checked } : m);
        void callbacks.onSaveModules(next);
      })
    );
    const metaRow = el("div", "weft-v4-row");
    metaRow.style.justifyContent = "space-between";
    metaRow.append(el("span", "weft-v4-sub", `Threshold ${mod.threshold.toFixed(2)}`));
    const delBtn = el("button", "weft-v4-btn weft-v4-btn-sm weft-v4-btn-danger", "Delete");
    delBtn.onclick = () => {
      const next = modules.filter((m) => m.id !== mod.id);
      void callbacks.onSaveModules(next);
    };
    metaRow.append(delBtn);
    wrap.append(metaRow);
    modCard.append(wrap);
  }
  const addDetails = document.createElement("details");
  const addSum = document.createElement("summary");
  addSum.textContent = "+ Add Custom Module";
  addSum.style.cursor = "pointer";
  addSum.style.fontWeight = "600";
  addSum.style.padding = "6px 0";
  addDetails.append(addSum);
  const nameInp = document.createElement("input");
  nameInp.className = "weft-v4-input";
  nameInp.placeholder = "Module name (e.g. Noir Subtext)";
  const qInp = document.createElement("input");
  qInp.className = "weft-v4-input";
  qInp.placeholder = "Decision question (yes/no)";
  const dirInp = document.createElement("textarea");
  dirInp.className = "weft-v4-textarea";
  dirInp.placeholder = "Directive injected when triggered...";
  const addBtn = el("button", "weft-v4-btn weft-v4-btn-sm weft-v4-btn-primary", "Save Module");
  addBtn.onclick = async () => {
    const name = nameInp.value.trim();
    const question = qInp.value.trim();
    const directive = dirInp.value.trim();
    if (!name || !question || !directive) {
      ctx.ui.toast?.("Fill in name, question, and directive", "warning");
      return;
    }
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const next = [
      ...modules,
      { id, name, category: "custom", enabled: true, threshold: 0.6, question, directive }
    ];
    await callbacks.onSaveModules(next);
    ctx.ui.toast?.(`Added module "${name}"`, "success");
  };
  const formWrap = el("div", "weft-v4-card");
  formWrap.append(nameInp, qInp, dirInp, addBtn);
  addDetails.append(formWrap);
  modCard.append(addDetails);
  container.append(modCard);
  const guardCard = el("div", "weft-v4-card");
  guardCard.append(el("div", "weft-v4-card-title", "Guardrails & Journal"));
  guardCard.append(
    mountSwitchControl(
      ctx,
      mounts,
      "Heal Unclosed Weft XML Tags",
      config.guardrails.healUnclosedTags,
      (v) => void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, healUnclosedTags: v } })
    ),
    mountSwitchControl(
      ctx,
      mounts,
      "Enforce Midnight Clock Continuity",
      config.guardrails.enforceClockContinuity,
      (v) => void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, enforceClockContinuity: v } })
    ),
    mountSwitchControl(
      ctx,
      mounts,
      "Protect Lore Definitions from Stubs",
      config.guardrails.preserveLoreDefinitions,
      (v) => void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, preserveLoreDefinitions: v } })
    ),
    mountSwitchControl(
      ctx,
      mounts,
      "Strip [roll:*] Tags from History",
      config.guardrails.stripRollTagsFromHistory,
      (v) => void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, stripRollTagsFromHistory: v } })
    ),
    mountSwitchControl(
      ctx,
      mounts,
      "Expand Cast Secrets by Default",
      config.ui.showSecretsByDefault,
      (v) => void callbacks.onSaveConfig({ ui: { ...config.ui, showSecretsByDefault: v } })
    )
  );
  container.append(guardCard);
  if (presetSnapshot && presetSnapshot.presetId) {
    const pCard = el("div", "weft-v4-card");
    const pHead = el("div", "weft-v4-card-title");
    pHead.append(
      el("span", "", `Preset Sync: ${presetSnapshot.presetName}`),
      el("span", "weft-v4-pill weft-v4-pill-dim", `rev ${presetSnapshot.cacheRevision ?? "?"}`)
    );
    pCard.append(pHead);
    const keySet = new Set(WEFT_KEY_VARIABLES);
    const keyVars = presetSnapshot.variables.filter((v) => keySet.has(v.name));
    for (const v of keyVars) {
      if (v.type === "switch") {
        pCard.append(
          mountSwitchControl(ctx, mounts, v.label, Number(v.value) === 1, (checked) => {
            void callbacks.onUpdatePresetVar(
              presetSnapshot.presetId,
              v.blockId,
              v.name,
              checked ? 1 : 0
            );
          })
        );
      } else if (v.type === "select" && v.options) {
        pCard.append(
          mountSelectControl(
            ctx,
            mounts,
            v.label,
            String(v.value ?? ""),
            v.options.map((o) => ({ value: o.id, label: o.label || o.id })),
            (val) => {
              void callbacks.onUpdatePresetVar(presetSnapshot.presetId, v.blockId, v.name, val);
            }
          )
        );
      } else if (v.type === "slider") {
        const sRow = el("div", "weft-v4-control-row");
        const lbl = el("div", "weft-v4-control-label", `${v.label}: ${v.value}`);
        const rng = document.createElement("input");
        rng.type = "range";
        rng.min = String(v.min ?? 0);
        rng.max = String(v.max ?? 100);
        rng.step = String(v.step ?? 1);
        rng.value = String(v.value ?? 0);
        rng.oninput = () => {
          lbl.textContent = `${v.label}: ${rng.value}`;
        };
        rng.onchange = () => {
          void callbacks.onUpdatePresetVar(
            presetSnapshot.presetId,
            v.blockId,
            v.name,
            Number(rng.value)
          );
        };
        sRow.append(lbl, rng);
        pCard.append(sRow);
      }
    }
    container.append(pCard);
  }
  const diagCard = el("div", "weft-v4-card");
  diagCard.append(el("div", "weft-v4-card-title", "Runtime Diagnostics"));
  const d = state.diagnostics;
  const lines = [
    `Decision Capability: ${d.decisionCapabilityAvailable ? "Available" : "Fallback only"}`,
    `Last Decision Mode: ${d.lastDecisionMode}${d.lastDecisionLatencyMs !== null ? ` (${d.lastDecisionLatencyMs}ms)` : ""}`,
    `Injected Modules: ${d.lastInjectedModules.join(", ") || "None"}`,
    `Healed XML Tags: ${d.healedTagCount}`,
    `Last Preset ID: ${d.lastPresetId || "None"}`
  ];
  if (d.lastDecisionError) lines.push(`Last Decision Note: ${d.lastDecisionError}`);
  for (const line of lines) {
    diagCard.append(el("div", "weft-v4-sub", line));
  }
  container.append(diagCard);
}

// src/frontend/views/worldView.ts
function renderWorldView(container, state) {
  container.replaceChildren();
  if (state.world.arc || state.world.phase) {
    const arcCard = el("div", "weft-v4-card weft-v4-card-accent");
    arcCard.append(el("div", "weft-v4-card-title", "Story Arc"));
    if (state.world.arc) arcCard.append(el("div", "", `Arc: ${state.world.arc}`));
    if (state.world.phase) arcCard.append(el("div", "weft-v4-sub", `Phase: ${state.world.phase}`));
    container.append(arcCard);
  }
  const timersCard = el("div", "weft-v4-card");
  timersCard.append(el("div", "weft-v4-card-title", "Timers (Count Down)"));
  if (state.world.timers.length === 0) {
    timersCard.append(el("div", "weft-v4-empty", "No active timers."));
  } else {
    for (const tm of state.world.timers) {
      const row = el("div", "weft-v4-row");
      row.style.justifyContent = "space-between";
      row.append(
        el("span", "", tm.label),
        el(
          "span",
          "weft-v4-pill",
          tm.expired ? "Expired" : `${tm.remaining} ${tm.unit}`
        )
      );
      timersCard.append(row);
    }
  }
  container.append(timersCard);
  const seedsCard = el("div", "weft-v4-card");
  seedsCard.append(el("div", "weft-v4-card-title", "Seeds (Count Up)"));
  if (state.world.seeds.length === 0) {
    seedsCard.append(el("div", "weft-v4-empty", "No seeds planted yet."));
  } else {
    for (const s of state.world.seeds) {
      const row = el("div", "weft-v4-row");
      row.style.justifyContent = "space-between";
      row.append(
        el("span", "", s.label),
        el("span", "weft-v4-pill", s.max ? `${s.count}/${s.max}` : `${s.count}`)
      );
      seedsCard.append(row);
    }
  }
  container.append(seedsCard);
  const threadsCard = el("div", "weft-v4-card");
  threadsCard.append(el("div", "weft-v4-card-title", "Active Threads"));
  if (state.world.threads.length === 0) {
    threadsCard.append(el("div", "weft-v4-empty", "No active threads tracked."));
  } else {
    for (const t of state.world.threads) {
      threadsCard.append(el("div", "", `\u2022 ${t.text}`));
    }
  }
  container.append(threadsCard);
  if (state.player.quests.length > 0) {
    const qCard = el("div", "weft-v4-card");
    qCard.append(el("div", "weft-v4-card-title", "Quests"));
    for (const q of state.player.quests) {
      const qTitle = el("div", "", `${q.title} [${q.status}]`);
      qTitle.style.fontWeight = "700";
      qCard.append(qTitle);
      for (const ob of q.objectives) {
        qCard.append(el("div", "weft-v4-sub", `${ob.done ? "\u2611" : "\u2610"} ${ob.text}`));
      }
      if (q.reward) qCard.append(el("div", "weft-v4-sub", `Reward: ${q.reward}`));
    }
    container.append(qCard);
  }
  if (state.world.timeskips.length > 0) {
    const tsCard = el("div", "weft-v4-card");
    tsCard.append(el("div", "weft-v4-card-title", "Timeskips"));
    for (const ts of [...state.world.timeskips].reverse()) {
      tsCard.append(el("div", "", `T${ts.turn} \xB7 ${ts.duration}: ${ts.summary}`));
    }
    container.append(tsCard);
  }
}

// src/frontend/drawer.ts
var WeftDrawerApp = class {
  ctx;
  tabHandle;
  moreMounts = new MountManager();
  unsubs = [];
  activeTab = "home";
  activeCodexSubTab = "lore";
  castSearch = "";
  codexSearch = "";
  state = createEmptyChatState("default_chat");
  config = structuredClone(DEFAULT_CONFIG);
  modules = structuredClone(DEFAULT_MODULES);
  presetSnapshot = null;
  shell;
  headerSub;
  panels;
  navButtons;
  constructor(ctx, tabHandle) {
    this.ctx = ctx;
    this.tabHandle = tabHandle;
    injectWeftStyles();
    this.buildPersistentShell();
    this.bindSubscriptions();
    void this.refreshAll();
  }
  buildPersistentShell() {
    const root = this.tabHandle.root;
    root.replaceChildren();
    this.shell = el("div", "weft-v4-shell");
    const header = el("div", "weft-v4-header");
    const titleWrap = el("div", "weft-v4-title-wrap");
    const title = el("div", "weft-v4-title");
    title.append(el("span", "weft-v4-dot"), el("span", "", "Weft Companion"));
    this.headerSub = el("div", "weft-v4-sub", "Crimson Journal \xB7 v4.0.0");
    titleWrap.append(title, this.headerSub);
    const refreshBtn = el("button", "weft-v4-btn weft-v4-btn-sm", "Sync");
    refreshBtn.onclick = () => void this.refreshAll();
    header.append(titleWrap, refreshBtn);
    const body = el("div", "weft-v4-body");
    this.panels = {
      home: el("div", "weft-v4-panel is-active"),
      cast: el("div", "weft-v4-panel"),
      world: el("div", "weft-v4-panel"),
      codex: el("div", "weft-v4-panel"),
      more: el("div", "weft-v4-panel")
    };
    body.append(
      this.panels.home,
      this.panels.cast,
      this.panels.world,
      this.panels.codex,
      this.panels.more
    );
    const nav = el("nav", "weft-v4-nav");
    const tabs = [
      { id: "home", label: "Home" },
      { id: "cast", label: "Cast" },
      { id: "world", label: "World" },
      { id: "codex", label: "Codex" },
      { id: "more", label: "More" }
    ];
    this.navButtons = {};
    for (const t of tabs) {
      const btn = el(
        "button",
        `weft-v4-nav-btn${t.id === this.activeTab ? " is-active" : ""}`,
        t.label
      );
      btn.onclick = () => this.switchTab(t.id);
      this.navButtons[t.id] = btn;
      nav.append(btn);
    }
    this.shell.append(header, body, nav);
    root.append(this.shell);
  }
  bindSubscriptions() {
    const onState = this.ctx.rpc.on?.(RPC_EVENTS.STATE_UPDATED, (next) => {
      if (!next) return;
      this.state = next;
      this.applyTheme();
      this.renderActivePanel();
    });
    if (onState) this.unsubs.push(onState);
    const onConfig = this.ctx.rpc.on?.(RPC_EVENTS.CONFIG_UPDATED, (next) => {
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
      })
    );
  }
  switchTab(tab) {
    if (this.activeTab === tab) return;
    if (this.activeTab === "more") {
      this.moreMounts.destroyAll();
    }
    this.activeTab = tab;
    for (const key of Object.keys(this.panels)) {
      this.panels[key].classList.toggle("is-active", key === tab);
      this.navButtons[key].classList.toggle("is-active", key === tab);
    }
    this.renderActivePanel();
  }
  applyTheme() {
    const themeKey = this.state.scene.theme || this.config.ui.theme || "crimson";
    const palette = WEFT_THEME_ACCENTS[themeKey] ?? WEFT_THEME_ACCENTS.crimson;
    this.shell.style.setProperty("--wf-accent", palette.accent);
    this.shell.style.setProperty("--wf-accent-soft", palette.soft);
    const loc = this.state.scene.location || "Ready";
    const clk = this.state.scene.clock.time24 ? ` \xB7 ${this.state.scene.clock.time24}` : "";
    this.headerSub.textContent = `${loc}${clk}`;
    const activeTimers = this.state.world.timers.filter((t) => !t.expired && t.remaining > 0).length;
    this.tabHandle.setBadge(activeTimers > 0 ? activeTimers : null);
  }
  async refreshAll() {
    try {
      const [state, config, modules] = await Promise.all([
        this.ctx.rpc.call(RPC_METHODS.GET_STATE),
        this.ctx.rpc.call(RPC_METHODS.GET_CONFIG),
        this.ctx.rpc.call(RPC_METHODS.GET_MODULES)
      ]);
      if (state) this.state = state;
      if (config) this.config = config;
      if (modules) this.modules = modules;
      await this.refreshPresetSnapshot();
      this.applyTheme();
      this.renderActivePanel();
    } catch {
    }
  }
  async refreshPresetSnapshot() {
    try {
      this.presetSnapshot = await this.ctx.rpc.call(
        RPC_METHODS.GET_PRESET_SNAPSHOT
      );
      if (this.activeTab === "more") {
        this.renderActivePanel();
      }
    } catch {
    }
  }
  renderActivePanel() {
    if (this.activeTab === "home") {
      renderHomeView(this.panels.home, this.state, this.ctx, {
        onQuickRoll: async (kind) => {
          const roll = await this.ctx.rpc.call(RPC_METHODS.QUEUE_ROLL, { kind });
          this.ctx.ui.toast?.(`Rolled ${roll?.raw ?? kind}`, "info");
          await this.refreshAll();
        },
        onQuickTimeskip: async (duration) => {
          await this.ctx.rpc.call(RPC_METHODS.QUEUE_TIMESKIP, { duration });
          this.ctx.composer?.insertText?.(`[Skip: ${duration}] `, { at: "start" });
          this.ctx.ui.toast?.(`Queued timeskip: ${duration}`, "info");
          await this.refreshAll();
        },
        onClearPending: async () => {
          await this.ctx.rpc.call(RPC_METHODS.CLEAR_PENDING);
          await this.refreshAll();
        }
      });
    } else if (this.activeTab === "cast") {
      renderCastView(this.panels.cast, this.state, this.config, this.castSearch, (q) => {
        this.castSearch = q;
        this.renderActivePanel();
      });
    } else if (this.activeTab === "world") {
      renderWorldView(this.panels.world, this.state);
    } else if (this.activeTab === "codex") {
      renderCodexView(
        this.panels.codex,
        this.state,
        this.ctx,
        this.activeCodexSubTab,
        this.codexSearch,
        (sub) => {
          this.activeCodexSubTab = sub;
          this.codexSearch = "";
          this.renderActivePanel();
        },
        (q) => {
          this.codexSearch = q;
          this.renderActivePanel();
        }
      );
    } else if (this.activeTab === "more") {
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
            this.config = await this.ctx.rpc.call(RPC_METHODS.SAVE_CONFIG, patch);
            this.applyTheme();
            this.renderActivePanel();
          },
          onSaveModules: async (mods) => {
            this.modules = await this.ctx.rpc.call(RPC_METHODS.SAVE_MODULES, mods);
            this.renderActivePanel();
          },
          onRebuildChat: async () => {
            this.state = await this.ctx.rpc.call(RPC_METHODS.REBUILD_CHAT);
            this.applyTheme();
            this.renderActivePanel();
          },
          onUpdatePresetVar: async (presetId, blockId, varName, value) => {
            const res = await this.ctx.rpc.call(RPC_METHODS.SET_PRESET_VARIABLE, {
              presetId,
              blockId,
              varName,
              value
            });
            if (res?.ok) {
              this.ctx.ui.toast?.(`Synced ${varName}`, "success");
              await this.refreshPresetSnapshot();
            } else {
              this.ctx.ui.toast?.(res?.error || "Preset sync failed", "error");
            }
          }
        }
      );
    }
  }
  destroy() {
    this.moreMounts.destroyAll();
    for (const u of this.unsubs) {
      try {
        u();
      } catch {
      }
    }
    this.tabHandle.destroy();
  }
};

// src/backend/preset/schema.ts
function coercePresetVariableValue(def, rawValue) {
  switch (def.type) {
    case "switch": {
      if (typeof rawValue === "boolean") return rawValue ? 1 : 0;
      if (typeof rawValue === "number") return rawValue > 0 ? 1 : 0;
      if (typeof rawValue === "string") {
        const lower = rawValue.trim().toLowerCase();
        return lower === "1" || lower === "true" || lower === "on" ? 1 : 0;
      }
      return 0;
    }
    case "slider": {
      let num = typeof rawValue === "number" ? rawValue : Number(rawValue);
      if (!Number.isFinite(num)) {
        num = typeof def.default === "number" ? def.default : def.min ?? 0;
      }
      if (typeof def.min === "number") num = Math.max(def.min, num);
      if (typeof def.max === "number") num = Math.min(def.max, num);
      if (typeof def.step === "number" && def.step > 0) {
        const base = typeof def.min === "number" ? def.min : 0;
        num = base + Math.round((num - base) / def.step) * def.step;
      }
      return num;
    }
    case "select": {
      const str = String(rawValue ?? "");
      if (Array.isArray(def.options) && def.options.length > 0) {
        const exact = def.options.find((o) => o.id === str);
        if (exact) return exact.id;
        return def.options[0].id;
      }
      return str;
    }
    case "text":
    case "textarea":
    default:
      return rawValue === null || rawValue === void 0 ? "" : String(rawValue);
  }
}
function extractPresetVariables(preset) {
  const out = [];
  const pv = preset.metadata?.promptVariables ?? {};
  const blocks = Array.isArray(preset.prompt_order) ? preset.prompt_order : [];
  for (const block of blocks) {
    if (!Array.isArray(block.variables) || block.variables.length === 0) continue;
    const blockVals = pv[block.id] ?? {};
    for (const def of block.variables) {
      const rawVal = def.name in blockVals ? blockVals[def.name] : def.default ?? (def.type === "switch" ? 0 : def.type === "slider" ? def.min ?? 0 : "");
      out.push({
        blockId: block.id,
        blockName: block.name,
        name: def.name,
        label: def.label || def.name.replace(/_/g, " "),
        type: def.type,
        value: coercePresetVariableValue(def, rawVal),
        options: def.options,
        min: def.min,
        max: def.max,
        step: def.step
      });
    }
  }
  return out;
}

// src/frontend/presetEditorTab.ts
function registerWeftPresetEditorTab(ctx) {
  if (!ctx.ui.registerPresetEditorTab || !ctx.ui.presetEditor) return null;
  const editor = ctx.ui.presetEditor;
  const reg = ctx.ui.registerPresetEditorTab({
    id: "weft_companion_preset_tab",
    title: "Weft Companion",
    icon: "book-open",
    render: (container) => {
      const mounts = new MountManager();
      const draw = (preset) => {
        clearContainerSafely(container, mounts);
        container.className = "weft-v4-shell";
        const body = el("div", "weft-v4-body");
        if (!preset) {
          body.append(el("div", "weft-v4-empty", "Open a preset to edit Weft variables."));
          container.append(body);
          return;
        }
        const vars = extractPresetVariables(preset);
        if (vars.length === 0) {
          body.append(el("div", "weft-v4-empty", "No prompt variables defined on this preset."));
          container.append(body);
          return;
        }
        const byBlock = /* @__PURE__ */ new Map();
        for (const v of vars) {
          const list = byBlock.get(v.blockId) ?? [];
          list.push(v);
          byBlock.set(v.blockId, list);
        }
        const applyUpdate = (blockId, varName, rawVal) => {
          editor.updatePreset((current) => {
            const block = current.prompt_order?.find((b) => b.id === blockId);
            const def = block?.variables?.find((d) => d.name === varName);
            const coerced = def ? coercePresetVariableValue(def, rawVal) : rawVal;
            const prevPv = current.metadata?.promptVariables ?? {};
            return {
              ...current,
              metadata: {
                ...current.metadata ?? {},
                promptVariables: {
                  ...prevPv,
                  [blockId]: {
                    ...prevPv[blockId] ?? {},
                    [varName]: coerced
                  }
                }
              }
            };
          });
        };
        for (const [blockId, group] of byBlock.entries()) {
          const card = el("div", "weft-v4-card");
          card.append(el("div", "weft-v4-card-title", group[0].blockName));
          for (const v of group) {
            const row = el("div", "weft-v4-control-row");
            if (v.type === "switch") {
              if (ctx.components?.mountSwitch) {
                const host = el("div");
                mounts.track(
                  ctx.components.mountSwitch(host, {
                    label: v.label,
                    checked: Number(v.value) === 1,
                    onChange: (checked) => applyUpdate(blockId, v.name, checked ? 1 : 0)
                  })
                );
                row.append(host);
              } else {
                const lbl = document.createElement("label");
                lbl.className = "weft-v4-row";
                lbl.style.justifyContent = "space-between";
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.checked = Number(v.value) === 1;
                cb.onchange = () => applyUpdate(blockId, v.name, cb.checked ? 1 : 0);
                lbl.append(el("span", "weft-v4-control-label", v.label), cb);
                row.append(lbl);
              }
            } else if (v.type === "select" && v.options) {
              row.append(el("div", "weft-v4-control-label", v.label));
              if (ctx.components?.mountSelect) {
                const host = el("div");
                mounts.track(
                  ctx.components.mountSelect(host, {
                    value: String(v.value ?? ""),
                    options: v.options.map((o) => ({ value: o.id, label: o.label || o.id })),
                    onChange: (val) => applyUpdate(blockId, v.name, val)
                  })
                );
                row.append(host);
              } else {
                const sel = document.createElement("select");
                sel.className = "weft-v4-select";
                for (const o of v.options) {
                  const opt = document.createElement("option");
                  opt.value = o.id;
                  opt.textContent = o.label || o.id;
                  if (o.id === String(v.value ?? "")) opt.selected = true;
                  sel.append(opt);
                }
                sel.onchange = () => applyUpdate(blockId, v.name, sel.value);
                row.append(sel);
              }
            } else if (v.type === "slider") {
              row.append(el("div", "weft-v4-control-label", `${v.label}: ${v.value}`));
              const rng = document.createElement("input");
              rng.type = "range";
              rng.min = String(v.min ?? 0);
              rng.max = String(v.max ?? 100);
              rng.step = String(v.step ?? 1);
              rng.value = String(v.value ?? 0);
              rng.onchange = () => applyUpdate(blockId, v.name, Number(rng.value));
              row.append(rng);
            } else {
              row.append(el("div", "weft-v4-control-label", v.label));
              const inp = document.createElement(v.type === "textarea" ? "textarea" : "input");
              inp.className = "weft-v4-input";
              inp.value = String(v.value ?? "");
              inp.onchange = () => applyUpdate(blockId, v.name, inp.value);
              row.append(inp);
            }
            card.append(row);
          }
          body.append(card);
        }
        container.append(body);
      };
      draw(editor.getState()?.preset ?? null);
      const unsub = editor.onChange((st) => draw(st?.preset ?? null));
      return () => {
        unsub();
        mounts.destroyAll();
      };
    }
  });
  return () => reg.destroy();
}

// src/frontend/quickActionsModal.ts
function openWeftQuickActionsModal(ctx) {
  if (!ctx.ui.showModal) return;
  ctx.ui.showModal({
    title: "Weft Quick Actions",
    size: "sm",
    render: (container, close) => {
      container.className = "weft-v4-shell";
      const wrap = el("div", "weft-v4-body");
      const diceCard = el("div", "weft-v4-card weft-v4-card-accent");
      diceCard.append(el("div", "weft-v4-card-title", "Roll Dice for Next Turn"));
      const diceRow = el("div", "weft-v4-row");
      for (const kind of ["bold", "subtle", "social", "observe", "combat", "luck"]) {
        const btn = el("button", "weft-v4-btn weft-v4-btn-sm", kind);
        btn.onclick = async () => {
          const roll = await ctx.rpc.call(RPC_METHODS.QUEUE_ROLL, { kind });
          ctx.ui.toast?.(`Rolled ${roll?.raw ?? kind}`, "info");
          close();
        };
        diceRow.append(btn);
      }
      diceCard.append(diceRow);
      wrap.append(diceCard);
      const tsCard = el("div", "weft-v4-card");
      tsCard.append(el("div", "weft-v4-card-title", "Timeskip"));
      const tsRow = el("div", "weft-v4-row");
      for (const dur of ["30 minutes", "2 hours", "Next morning", "Next day"]) {
        const btn = el("button", "weft-v4-btn weft-v4-btn-sm", dur);
        btn.onclick = async () => {
          await ctx.rpc.call(RPC_METHODS.QUEUE_TIMESKIP, { duration: dur });
          if (ctx.composer?.insertText) {
            ctx.composer.insertText(`[Skip: ${dur}] `, { at: "start" });
            ctx.composer.focus?.();
          }
          ctx.ui.toast?.(`Queued timeskip: ${dur}`, "info");
          close();
        };
        tsRow.append(btn);
      }
      tsCard.append(tsRow);
      wrap.append(tsCard);
      const rbBtn = el("button", "weft-v4-btn", "Rebuild State from Chat");
      rbBtn.onclick = async () => {
        await ctx.rpc.call(RPC_METHODS.REBUILD_CHAT);
        ctx.ui.toast?.("Weft state rebuilt from chat history", "success");
        close();
      };
      wrap.append(rbBtn);
      container.append(wrap);
    }
  });
}

// src/frontend.ts
function activateFrontend(ctx) {
  const tabHandle = ctx.ui.registerDrawerTab({
    id: "weft_companion_drawer",
    title: "Weft Companion",
    shortName: "Weft",
    icon: "book-open"
  });
  const drawer = new WeftDrawerApp(ctx, tabHandle);
  const inputAction = ctx.ui.registerInputBarAction?.({
    id: "weft_quick_actions",
    label: "Weft Quick Actions",
    icon: "sparkles",
    onClick: () => openWeftQuickActionsModal(ctx)
  });
  const destroyPresetTab = registerWeftPresetEditorTab(ctx);
  return {
    destroy() {
      drawer.destroy();
      inputAction?.destroy();
      destroyPresetTab?.();
    }
  };
}
export {
  activateFrontend as default
};
