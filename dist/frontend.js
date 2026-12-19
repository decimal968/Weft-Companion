// src/shared/constants.ts
var CARD_THEME_PALETTES = {
  crimson: { accent: "#c93b52", accentSoft: "rgba(201, 59, 82, 0.16)", bg: "#161114", border: "rgba(201, 59, 82, 0.35)", text: "#f4e9ec" },
  obsidian: { accent: "#9aa4b2", accentSoft: "rgba(154, 164, 178, 0.14)", bg: "#111317", border: "rgba(154, 164, 178, 0.3)", text: "#ebeff5" },
  amber: { accent: "#d99038", accentSoft: "rgba(217, 144, 56, 0.16)", bg: "#171410", border: "rgba(217, 144, 56, 0.35)", text: "#f7efe3" },
  emerald: { accent: "#3ba578", accentSoft: "rgba(59, 165, 120, 0.16)", bg: "#101714", border: "rgba(59, 165, 120, 0.35)", text: "#e8f5ef" },
  cobalt: { accent: "#4d82d6", accentSoft: "rgba(77, 130, 214, 0.16)", bg: "#10141c", border: "rgba(77, 130, 214, 0.35)", text: "#e8effa" },
  violet: { accent: "#9966d6", accentSoft: "rgba(153, 102, 214, 0.16)", bg: "#15111c", border: "rgba(153, 102, 214, 0.35)", text: "#f0e9fa" },
  rose: { accent: "#d66b8c", accentSoft: "rgba(214, 107, 140, 0.16)", bg: "#181215", border: "rgba(214, 107, 140, 0.35)", text: "#f9ebf0" },
  slate: { accent: "#7591a8", accentSoft: "rgba(117, 145, 168, 0.16)", bg: "#121619", border: "rgba(117, 145, 168, 0.32)", text: "#ebf1f5" },
  ivory: { accent: "#8c6d46", accentSoft: "rgba(140, 109, 70, 0.14)", bg: "#1a1815", border: "rgba(140, 109, 70, 0.35)", text: "#f5f0e6" }
};
var DEFAULT_WEFT_VARS = {
  content_mode: "explicit",
  card_theme: "crimson",
  bubble_style: "card",
  pace: "slow",
  reply_length: "short",
  paragraph_cap: 3,
  fall_speed: "slow",
  intimacy_gate: "earned",
  sex_pace: "linger",
  surprise_chance: 0.35,
  dice_mode: "off",
  interrupt_rate: "normal",
  backbone: "strong",
  address_culture: "auto",
  language: "english",
  system_mode: "off",
  anti_slop: "strict"
};
var DEFAULT_CONFIG = {
  enabled: true,
  decisionConnectionId: "",
  decisionModel: "",
  defaultsSaved: false,
  features: {
    preTurnDirector: true,
    dynamicModuleRouter: true,
    slowBurnGatekeeper: true,
    surpriseRoller: true,
    diceArbiter: true,
    postTurnStateEngine: true,
    semanticAuditor: true,
    clockValidator: true,
    xmlAutoHealer: true,
    slopTelemetry: true
  },
  surpriseSources: {
    anatomy: true,
    powers: true,
    personality: true,
    initiative: true,
    setting: true,
    mishap: true
  },
  thresholds: {
    ooc: 0.75,
    moduleRoute: 0.65,
    intimacyGate: 0.7,
    diceTrigger: 0.7,
    timerTrigger: 0.72,
    interruptTrigger: 0.72,
    milestone: 0.78,
    auditFlag: 0.8
  },
  intimacyThresholds: {
    minBond: 45,
    minSpark: 40
  },
  defaultWeftVars: { ...DEFAULT_WEFT_VARS }
};

// src/frontend/styles.ts
function buildWeftStyles(themeName) {
  const palette = CARD_THEME_PALETTES[themeName] ?? CARD_THEME_PALETTES.crimson;
  return `
.wc-hud, .wc-hud * {
  box-sizing: border-box;
  min-width: 0;
}
.wc-hud {
  --wc-accent: ${palette.accent};
  --wc-accent-soft: ${palette.accentSoft};
  --wc-border: ${palette.border};
  --wc-text: ${palette.text};
  --wc-bg-tile: rgba(15, 13, 16, 0.84);
  --wc-bg-tile-2: rgba(255, 255, 255, 0.04);
  --wc-line: rgba(255, 255, 255, 0.09);
  font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: var(--wc-text);
  height: 100%;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  font-size: 13px;
  line-height: 1.4;
  color-scheme: dark;
}

/* Top Slim Telemetry Strip */
.wc-strip {
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 1px solid var(--wc-line);
  background: rgba(0, 0, 0, 0.34);
  flex-shrink: 0;
}
.wc-strip-left {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wc-strip-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.wc-led {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 7px rgba(52, 211, 153, 0.85);
  flex-shrink: 0;
}
.wc-led.amber {
  background: #fbbf24;
  box-shadow: 0 0 7px rgba(251, 191, 36, 0.85);
}
.wc-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--wc-line);
  white-space: nowrap;
}
.wc-chip.accent {
  background: var(--wc-accent-soft);
  border-color: var(--wc-border);
}
.wc-chip.ok {
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(16, 185, 129, 0.4);
  color: #a7f3d0;
}
.wc-chip.warn {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(245, 158, 11, 0.45);
  color: #fde68a;
  cursor: pointer;
}

/* Main Scrollable Viewport */
.wc-viewport {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Slide-in Sub-View Header */
.wc-subhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--wc-line);
  background: rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
}
.wc-back {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid var(--wc-line);
  color: var(--wc-text);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.wc-back:active { transform: scale(0.97); }
.wc-subtitle {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Bento HUD Tiles */
.wc-bento {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.wc-tile {
  appearance: none;
  text-align: left;
  width: 100%;
  background: var(--wc-bg-tile);
  border: 1px solid var(--wc-line);
  border-radius: 14px;
  padding: 12px;
  color: var(--wc-text);
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
}
.wc-tile.interactive {
  cursor: pointer;
  transition: border-color 140ms ease, transform 90ms ease, background 140ms ease;
}
.wc-tile.interactive:hover {
  border-color: var(--wc-border);
  background: rgba(24, 19, 23, 0.92);
}
.wc-tile.interactive:active {
  transform: scale(0.98);
}
.wc-tile.accent-frame {
  border-color: var(--wc-border);
}
.wc-tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.wc-tile-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--wc-accent-soft);
  border: 1px solid var(--wc-border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--wc-text);
  flex-shrink: 0;
}
.wc-tile-icon svg {
  width: 15px;
  height: 15px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wc-kicker {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.65;
}
.wc-kpi {
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.15;
}
.wc-meta {
  font-size: 11.5px;
  opacity: 0.68;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Circular SVG Radial Gauges */
.wc-rings {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding-top: 2px;
}
.wc-ring-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.wc-ring-svg {
  width: 54px;
  height: 54px;
  display: block;
}
.wc-ring-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.72;
}

/* 5-Stage Arc Progress Pips */
.wc-arc-track {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
}
.wc-arc-pip {
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
}
.wc-arc-pip.done {
  background: var(--wc-accent);
}
.wc-arc-pip.now {
  background: #ffffff;
  box-shadow: 0 0 8px var(--wc-accent);
}

/* Sub-View Switcher Pills (max 3 items, never overflows) */
.wc-subtabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.42);
  border: 1px solid var(--wc-line);
}
.wc-subtab {
  appearance: none;
  border: none;
  border-radius: 7px;
  padding: 7px 6px;
  background: transparent;
  color: var(--wc-text);
  opacity: 0.65;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}
.wc-subtab.active {
  opacity: 1;
  background: var(--wc-accent);
  color: #fff;
}

/* Compact Setting Tiles (Tap-to-Cycle — Zero Dropdown Walls!) */
.wc-set-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.wc-cycle-tile {
  appearance: none;
  text-align: left;
  background: var(--wc-bg-tile);
  border: 1px solid var(--wc-line);
  border-radius: 11px;
  padding: 9px 10px;
  color: var(--wc-text);
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
}
.wc-cycle-tile:active { transform: scale(0.97); }
.wc-cycle-val {
  font-size: 13px;
  font-weight: 700;
  text-transform: capitalize;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.wc-cycle-dots {
  display: flex;
  gap: 3px;
}
.wc-cycle-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
}
.wc-cycle-dot.on {
  background: var(--wc-accent);
}

/* Theme Swatch Row */
.wc-swatches {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.wc-swatch {
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  flex-shrink: 0;
}
.wc-swatch.active {
  border-color: #fff;
  transform: scale(1.15);
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.45);
}

/* Cast Dossier Rows */
.wc-npc {
  background: var(--wc-bg-tile);
  border: 1px solid var(--wc-line);
  border-left: 3px solid var(--npc-color, var(--wc-accent));
  border-radius: 13px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.wc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 13px;
  color: #111;
  flex-shrink: 0;
}
.wc-meter-line {
  display: grid;
  grid-template-columns: 40px 1fr 24px auto;
  align-items: center;
  gap: 7px;
  font-size: 11px;
}
.wc-bar {
  position: relative;
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
}
.wc-bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
}
.wc-bar-bond .wc-bar-fill { background: #34d399; }
.wc-bar-spark .wc-bar-fill { background: #f472b6; }
.wc-bar-heat .wc-bar-fill { background: #fb7185; }
.wc-gate-tick {
  position: absolute;
  top: -2px;
  bottom: -2px;
  width: 2px;
  background: #fff;
  border-radius: 2px;
}

/* Inputs, Buttons, Switches */
.wc-input, .wc-select, .wc-textarea {
  width: 100%;
  min-height: 36px;
  background: rgba(0, 0, 0, 0.45);
  color: var(--wc-text);
  border: 1px solid var(--wc-line);
  border-radius: 9px;
  padding: 7px 10px;
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
}
.wc-input:focus, .wc-select:focus, .wc-textarea:focus {
  border-color: var(--wc-accent);
}
.wc-textarea { min-height: 64px; resize: vertical; }
.wc-btn {
  appearance: none;
  min-height: 36px;
  width: 100%;
  border: none;
  border-radius: 9px;
  background: var(--wc-accent);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 8px 12px;
  cursor: pointer;
}
.wc-btn-ghost {
  appearance: none;
  min-height: 30px;
  border: 1px solid var(--wc-line);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 9px;
  cursor: pointer;
  white-space: nowrap;
}
.wc-btn-danger { border-color: rgba(239, 68, 68, 0.4); color: #fca5a5; }
.wc-mini {
  appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid var(--wc-line);
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  font-weight: 700;
  cursor: pointer;
  line-height: 1;
}
.wc-btn-row { display: flex; gap: 6px; align-items: center; }
.wc-btn-row .wc-btn { width: auto; flex: 1; }
.wc-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 12.5px;
}
.wc-toggle:last-child { border-bottom: none; padding-bottom: 0; }
.wc-switch {
  appearance: none;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}
.wc-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 150ms ease;
}
.wc-switch:checked { background: var(--wc-accent); }
.wc-switch:checked::after { transform: translateX(16px); }
.wc-range { width: 100%; accent-color: var(--wc-accent); }
.wc-alert {
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(239, 68, 68, 0.42);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.wc-warn-box {
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.38);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.wc-item-row {
  background: var(--wc-bg-tile-2);
  border: 1px solid var(--wc-line);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.wc-pre {
  margin: 6px 0 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  opacity: 0.85;
}

/* Bottom Thumb Quick-Dock */
.wc-dock {
  flex-shrink: 0;
  padding: 8px 12px;
  border-top: 1px solid var(--wc-line);
  background: rgba(0, 0, 0, 0.46);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.wc-dock-btn {
  appearance: none;
  min-height: 36px;
  border-radius: 10px;
  border: 1px solid var(--wc-line);
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
.wc-dock-btn.primary {
  background: var(--wc-accent);
  border-color: transparent;
  color: #fff;
}
.wc-dock-btn:active { transform: scale(0.97); }
`;
}

// src/frontend/drawer.ts
var ARC_ORDER = ["setup", "escalation", "complication", "crisis", "resolution"];
var CYCLE_OPTIONS = {
  content_mode: ["explicit", "fade", "clean"],
  pace: ["slow", "steady", "brisk"],
  reply_length: ["brief", "short", "medium", "long"],
  fall_speed: ["realistic", "slow", "moderate", "fast"],
  intimacy_gate: ["earned", "open", "override"],
  sex_pace: ["quick", "normal", "linger", "drawn"],
  backbone: ["standard", "strong", "unyielding"],
  dice_mode: ["off", "choices", "player", "everyone"],
  bubble_style: ["off", "card", "rail", "novel", "letter"],
  language: ["english", "hinglish", "hindi"],
  address_culture: ["auto", "indian", "western"],
  anti_slop: ["off", "standard", "strict"],
  system_mode: ["off", "on"]
};
var FEATURE_LABELS = {
  preTurnDirector: "Pre-Turn Decision Director",
  dynamicModuleRouter: "Cache-Safe Module Router",
  slowBurnGatekeeper: "Slow-Burn & Intimacy Gate",
  surpriseRoller: "Intimate Surprise Roller",
  diceArbiter: "Dice on Tapped Choices (1d20)",
  postTurnStateEngine: "Post-Turn Meter Engine",
  semanticAuditor: "Semantic Guardrail Auditor",
  clockValidator: "24h Clock Rollover Fixer",
  xmlAutoHealer: "XML Tag Auto-Healer",
  slopTelemetry: "Length & Anti-Slop Linter"
};
var THRESHOLD_LABELS = {
  ooc: "OOC Bypass",
  moduleRoute: "Module Routing",
  intimacyGate: "Intimacy Gate",
  diceTrigger: "Dice Trigger",
  timerTrigger: "World Moves Timer",
  interruptTrigger: "NPC Interrupt",
  milestone: "3x Milestone",
  auditFlag: "Audit Flag Floor"
};
var SVG = {
  cast: `<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>`,
  world: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  codex: `<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  sync: `<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>`
};
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function renderSvgRing(label, value, color) {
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

class WeftDrawerController {
  ctx;
  root;
  view = "home";
  syncSubTab = "preset";
  codexQuery = "";
  cyoaIncludeRoll = true;
  statAllocDraft = {};
  state = null;
  config = null;
  modules = {};
  decisionsSupported = false;
  removeStyleFn = null;
  currentTheme = "";
  lastRendered = "";
  constructor(ctx, root) {
    this.ctx = ctx;
    this.root = root;
    this.root.addEventListener("click", (ev) => this.handleClick(ev));
    this.root.addEventListener("change", (ev) => this.handleChange(ev));
    this.root.addEventListener("input", (ev) => this.handleInput(ev));
    this.applyTheme("crimson");
    this.render();
  }
  applyTheme(themeName) {
    if (this.currentTheme === themeName && this.removeStyleFn)
      return;
    this.currentTheme = themeName;
    try {
      this.removeStyleFn?.();
    } catch {}
    const css = buildWeftStyles(themeName);
    if (typeof this.ctx.dom?.addStyle === "function") {
      this.removeStyleFn = this.ctx.dom.addStyle(css) ?? null;
    } else {
      const styleEl = document.createElement("style");
      styleEl.setAttribute("data-weft-companion-style", "1");
      styleEl.textContent = css;
      document.head.appendChild(styleEl);
      this.removeStyleFn = () => styleEl.remove();
    }
  }
  destroy() {
    try {
      this.removeStyleFn?.();
    } catch {}
    this.removeStyleFn = null;
  }
  update(state, config, decisionsSupported, modules) {
    this.state = state;
    if (config)
      this.config = config;
    if (modules)
      this.modules = modules;
    if (typeof decisionsSupported === "boolean")
      this.decisionsSupported = decisionsSupported;
    this.applyTheme(state.weftVars.card_theme || "crimson");
    this.render();
  }
  updateConfig(config) {
    this.config = config;
    this.render();
  }
  updateModules(modules) {
    this.modules = modules;
    this.render();
  }
  writeComposer(text, sendNow = false) {
    const composer = this.ctx.composer;
    if (!composer || (this.ctx.host?.capabilities?.["composer-v1"] ?? 1) < 1)
      return;
    const st = composer.getState();
    if (!st.mounted)
      return;
    composer.setText(text);
    composer.focus();
    if (sendNow && typeof composer.send === "function") {
      composer.send().catch(() => {});
    }
  }
  handleClick(ev) {
    const target = ev.target?.closest("[data-action]");
    if (!target || !this.state)
      return;
    const action = target.dataset.action;
    if (action === "nav" && target.dataset.view) {
      this.view = target.dataset.view;
      this.render();
      return;
    }
    if (action === "sync-subtab" && target.dataset.sub) {
      this.syncSubTab = target.dataset.sub;
      this.render();
      return;
    }
    if (action === "cycle-var" && target.dataset.key) {
      const key = target.dataset.key;
      const opts = CYCLE_OPTIONS[key];
      if (!opts)
        return;
      const cur = String(this.state.weftVars[key]).toLowerCase();
      const next = opts[(opts.indexOf(cur) + 1) % opts.length];
      this.ctx.sendToBackend({ type: "set_weft_vars", chatId: this.state.chatId, vars: { [key]: next } });
      return;
    }
    if (action === "set-var" && target.dataset.key && target.dataset.val !== undefined) {
      this.ctx.sendToBackend({
        type: "set_weft_vars",
        chatId: this.state.chatId,
        vars: { [target.dataset.key]: target.dataset.val }
      });
      return;
    }
    if (action === "sync-preset") {
      this.ctx.sendToBackend({ type: "sync_preset", chatId: this.state.chatId });
      return;
    }
    if (action === "cyoa-pick" && target.dataset.index) {
      const choice = this.state.lastChoices.find((c) => String(c.index) === target.dataset.index);
      if (!choice)
        return;
      const suffix = ` [roll:${this.cyoaIncludeRoll ? choice.kind : "none"}]`;
      this.writeComposer(`${choice.text}${suffix}`, target.dataset.send === "1");
      return;
    }
    if (action === "nudge-meter" && target.dataset.npc && target.dataset.field && target.dataset.delta) {
      this.ctx.sendToBackend({
        type: "nudge_npc_meter",
        chatId: this.state.chatId,
        name: target.dataset.npc,
        field: target.dataset.field,
        delta: Number(target.dataset.delta)
      });
      return;
    }
    if (action === "toggle-present" && target.dataset.npc) {
      const npc = this.state.npcs[target.dataset.npc];
      if (!npc)
        return;
      this.ctx.sendToBackend({
        type: "upsert_npc",
        chatId: this.state.chatId,
        name: npc.name,
        present: !npc.present
      });
      return;
    }
    if (action === "delete-npc" && target.dataset.npc) {
      this.ctx.sendToBackend({ type: "delete_npc", chatId: this.state.chatId, name: target.dataset.npc });
      return;
    }
    if (action === "add-npc") {
      const nameEl = this.root.querySelector("#wc-npc-name");
      const roleEl = this.root.querySelector("#wc-npc-role");
      const addrEl = this.root.querySelector("#wc-npc-address");
      const name = nameEl?.value.trim();
      if (name) {
        this.ctx.sendToBackend({
          type: "upsert_npc",
          chatId: this.state.chatId,
          name,
          role: roleEl?.value.trim() || "Cast",
          address: addrEl?.value.trim() || name
        });
        this.view = "cast";
        this.render();
      }
      return;
    }
    if (action === "insert-skip") {
      const spanEl = this.root.querySelector("#wc-skip-span");
      const actEl = this.root.querySelector("#wc-skip-activity");
      const span = (target.dataset.preset || spanEl?.value || "Next morning").trim();
      const act = (actEl?.value || "").trim();
      this.writeComposer(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, target.dataset.send === "1");
      this.view = "home";
      this.render();
      return;
    }
    if (action === "add-timer") {
      const input = this.root.querySelector("#wc-new-timer");
      const kind = this.root.querySelector("#wc-new-timer-kind")?.value || "timer";
      const label = input?.value.trim();
      if (label) {
        this.ctx.sendToBackend({ type: "add_timer", chatId: this.state.chatId, label, kind });
        if (input)
          input.value = "";
      }
      return;
    }
    if (action === "toggle-timer" && target.dataset.id) {
      this.ctx.sendToBackend({ type: "toggle_timer", chatId: this.state.chatId, id: target.dataset.id });
      return;
    }
    if (action === "delete-codex" && target.dataset.collection && target.dataset.id) {
      this.ctx.sendToBackend({
        type: "delete_codex_entry",
        chatId: this.state.chatId,
        collection: target.dataset.collection,
        id: target.dataset.id
      });
      return;
    }
    if (action === "alloc-stat" && target.dataset.stat && target.dataset.delta) {
      const stat = target.dataset.stat;
      const delta = Number(target.dataset.delta);
      const maxPts = this.state.statusWindow?.points ?? 0;
      const spent = Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0);
      const cur = this.statAllocDraft[stat] ?? 0;
      if (delta > 0 && spent >= maxPts)
        return;
      if (delta < 0 && cur <= 0)
        return;
      this.statAllocDraft[stat] = cur + delta;
      this.render();
      return;
    }
    if (action === "insert-allocate") {
      const entries = Object.entries(this.statAllocDraft).filter(([, v]) => v > 0).map(([k, v]) => `${k} +${v}`);
      if (entries.length === 0)
        return;
      this.writeComposer(`[Allocate: ${entries.join(", ")}]`, target.dataset.send === "1");
      this.statAllocDraft = {};
      this.render();
      return;
    }
    if (action === "insert-fix" && target.dataset.detail) {
      this.writeComposer(`((OOC: Please revise the previous reply to fix this Weft rule slip: ${target.dataset.detail}))`);
      return;
    }
    if (action === "dismiss-flag" && target.dataset.code) {
      this.ctx.sendToBackend({ type: "dismiss_flag", chatId: this.state.chatId, code: target.dataset.code });
      return;
    }
    if (action === "save-vars-default") {
      this.ctx.sendToBackend({ type: "save_vars_as_default", chatId: this.state.chatId });
      return;
    }
    if (action === "reset-chat-vars") {
      this.ctx.sendToBackend({ type: "reset_chat_vars", chatId: this.state.chatId });
      return;
    }
    if (action === "save-modules") {
      const next = { ...this.modules };
      this.root.querySelectorAll("[data-module-key]").forEach((ta) => {
        if (ta.dataset.moduleKey)
          next[ta.dataset.moduleKey] = ta.value;
      });
      this.ctx.sendToBackend({ type: "save_modules", modules: next });
    }
  }
  handleChange(ev) {
    const el = ev.target;
    if (!el || !this.state)
      return;
    if (el.id === "wc-cyoa-roll-toggle") {
      this.cyoaIncludeRoll = el.checked;
      return;
    }
    if (el.dataset.weftVar) {
      const key = el.dataset.weftVar;
      const val = el.type === "number" || el.type === "range" ? Number(el.value) : el.value;
      this.ctx.sendToBackend({ type: "set_weft_vars", chatId: this.state.chatId, vars: { [key]: val } });
      return;
    }
    if (el.dataset.arcPhase) {
      this.ctx.sendToBackend({ type: "set_arc_phase", chatId: this.state.chatId, [el.dataset.arcPhase]: el.value });
      return;
    }
    if (el.dataset.npcColor && el.dataset.npcName) {
      this.ctx.sendToBackend({
        type: "upsert_npc",
        chatId: this.state.chatId,
        name: el.dataset.npcName,
        color: el.value
      });
      return;
    }
    if (el.dataset.featureToggle && this.config) {
      const feat = el.dataset.featureToggle;
      this.ctx.sendToBackend({
        type: "update_config",
        config: { ...this.config, features: { ...this.config.features, [feat]: el.checked } }
      });
      return;
    }
    if (el.dataset.surpriseSource && this.config) {
      const src = el.dataset.surpriseSource;
      this.ctx.sendToBackend({
        type: "update_config",
        config: {
          ...this.config,
          surpriseSources: { ...this.config.surpriseSources, [src]: el.checked }
        }
      });
      return;
    }
    if (el.dataset.thresholdKey && this.config) {
      const key = el.dataset.thresholdKey;
      this.ctx.sendToBackend({
        type: "update_config",
        config: { ...this.config, thresholds: { ...this.config.thresholds, [key]: Number(el.value) } }
      });
      return;
    }
    if (el.dataset.intimacyKey && this.config) {
      const key = el.dataset.intimacyKey;
      this.ctx.sendToBackend({
        type: "update_config",
        config: {
          ...this.config,
          intimacyThresholds: { ...this.config.intimacyThresholds, [key]: Number(el.value) }
        }
      });
      return;
    }
    if ((el.id === "wc-decision-conn" || el.id === "wc-decision-model") && this.config) {
      this.ctx.sendToBackend({
        type: "update_config",
        config: {
          ...this.config,
          decisionConnectionId: this.root.querySelector("#wc-decision-conn")?.value.trim() ?? "",
          decisionModel: this.root.querySelector("#wc-decision-model")?.value.trim() ?? ""
        }
      });
    }
  }
  handleInput(ev) {
    const el = ev.target;
    if (el?.id === "wc-codex-search") {
      this.codexQuery = el.value.trim().toLowerCase();
      this.render();
    }
  }
  render() {
    if (!this.state) {
      this.root.innerHTML = `<div class="wc-hud"><div class="wc-viewport"><div class="wc-tile"><div class="wc-meta">Connecting to Weft Companion…</div></div></div></div>`;
      return;
    }
    const st = this.state;
    const sync = st.presetSync;
    const topBar = this.view === "home" ? `
      <div class="wc-strip">
        <div class="wc-strip-left">
          <span class="wc-led ${this.decisionsSupported ? "" : "amber"}"></span>
          <span>${esc(st.clock?.raw || `Turn ${st.turnCount} · Ready`)}</span>
        </div>
        <div class="wc-strip-right">
          ${sync?.connected ? `<span class="wc-chip ok">Synced</span>` : `<span class="wc-chip">Local</span>`}
          <span class="wc-chip accent">${this.decisionsSupported ? "AI Dir" : "Det"}</span>
        </div>
      </div>` : `
      <div class="wc-subhead">
        <button class="wc-back" data-action="nav" data-view="home">← HUD</button>
        <div class="wc-subtitle">${esc(this.getViewTitle())}</div>
        <span class="wc-chip">T${st.turnCount}</span>
      </div>`;
    let body = "";
    if (this.view === "home")
      body = this.renderHomeHud(st);
    else if (this.view === "cast")
      body = this.renderCastView(st);
    else if (this.view === "world")
      body = this.renderWorldView(st);
    else if (this.view === "codex")
      body = this.renderCodexView(st);
    else if (this.view === "sync")
      body = this.renderSyncView(st);
    else if (this.view === "skip")
      body = this.renderQuickSkipView(st);
    else if (this.view === "add_cast")
      body = this.renderAddCastView();
    const key = `${this.view}:${this.syncSubTab}`;
    const keepScroll = key === this.lastRendered;
    const scrollTop = keepScroll ? this.root.querySelector(".wc-viewport")?.scrollTop ?? 0 : 0;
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
    const vp = this.root.querySelector(".wc-viewport");
    if (vp && scrollTop)
      vp.scrollTop = scrollTop;
    this.restoreForm(form);
  }
  captureForm() {
    const values = new Map;
    let focus = null;
    let selStart = null;
    let selEnd = null;
    const rootNode = this.root.getRootNode();
    const active = rootNode.activeElement ?? document.activeElement;
    this.root.querySelectorAll("input[id], textarea[id], select[id], textarea[data-module-key]").forEach((el) => {
      if (el instanceof HTMLInputElement && ["checkbox", "radio", "range", "color"].includes(el.type))
        return;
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
  restoreForm(form) {
    const find = (k) => k.startsWith("module:") ? this.root.querySelector(`textarea[data-module-key="${CSS.escape(k.slice(7))}"]`) : this.root.querySelector(`#${CSS.escape(k)}`);
    for (const [k, v] of form.values) {
      const el = find(k);
      if (el && el.value !== v)
        el.value = v;
    }
    if (form.focus) {
      const el = find(form.focus);
      if (el) {
        el.focus();
        if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && form.selStart !== null) {
          try {
            el.setSelectionRange(form.selStart, form.selEnd ?? form.selStart);
          } catch {}
        }
      }
    }
  }
  getViewTitle() {
    const map = {
      home: "Weft HUD",
      cast: "Cast & Relations",
      world: "Clock & World",
      codex: "Codex & Status",
      sync: "Weft Sync & Tuning",
      skip: "Timeskip Builder",
      add_cast: "Add Cast Member"
    };
    return map[this.view];
  }
  renderHomeHud(st) {
    const npcs = Object.values(st.npcs);
    const inScene = npcs.filter((n) => n.present);
    const leadNpc = inScene[0] ?? npcs[0] ?? null;
    const openTimers = st.timers.filter((t) => !t.resolved).length;
    const codexTotal = st.items.length + st.lore.length + st.props.length;
    const sync = st.presetSync;
    const arcIdx = Math.max(0, ARC_ORDER.indexOf(st.arc));
    const activeFlags = (st.lastTelemetry?.auditFlags ?? []).filter((f) => !f.dismissed);
    const flagsHtml = activeFlags.map((f) => `
      <div class="wc-alert">
        <div class="wc-row">
          <strong>${esc(f.label)}</strong>
          <div class="wc-btn-row">
            <button class="wc-btn-ghost" data-action="insert-fix" data-detail="${esc(f.detail)}">Fix</button>
            <button class="wc-mini" data-action="dismiss-flag" data-code="${esc(f.code)}">×</button>
          </div>
        </div>
        <div class="wc-meta" style="white-space:normal;">${esc(f.detail)}</div>
      </div>`).join("");
    const leadCard = leadNpc ? `
      <button class="wc-tile interactive accent-frame" data-action="nav" data-view="cast">
        <div class="wc-tile-top">
          <div>
            <div class="wc-kicker">Active Lead · ${esc(leadNpc.role)}</div>
            <div class="wc-kpi" style="margin-top:2px;">${esc(leadNpc.name)} <span class="wc-meta">"${esc(leadNpc.address)}"</span></div>
          </div>
          <span class="wc-chip">${inScene.length} in scene ›</span>
        </div>
        <div class="wc-rings">
          ${renderSvgRing("Bond", leadNpc.bond, "#34d399")}
          ${renderSvgRing("Spark", leadNpc.spark, "#f472b6")}
          ${renderSvgRing("Heat", leadNpc.heat, "#fb7185")}
        </div>
      </button>` : `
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
          ${ARC_ORDER.map((_, i) => `<span class="wc-arc-pip ${i < arcIdx ? "done" : i === arcIdx ? "now" : ""}"></span>`).join("")}
        </div>
        <div class="wc-row">
          <span class="wc-meta">${esc(st.place || "Scene location syncing…")}</span>
          ${st.lastTelemetry ? `<span class="wc-meta">${st.lastTelemetry.words}/${st.lastTelemetry.wordCap}w · ${st.lastTelemetry.slopHits.length} slop</span>` : ""}
        </div>
      </button>`;
    const cyoaStrip = st.lastChoices.length > 0 ? `
      <div class="wc-tile accent-frame">
        <div class="wc-tile-top">
          <div class="wc-kicker">CYOA Choices (${st.lastChoices.length})</div>
          <label class="wc-meta" style="display:flex;align-items:center;gap:4px;cursor:pointer;">
            <input id="wc-cyoa-roll-toggle" type="checkbox" ${this.cyoaIncludeRoll ? "checked" : ""} /> [roll]
          </label>
        </div>
        ${st.lastChoices.slice(0, 4).map((c) => `
          <div class="wc-item-row">
            <div class="wc-row">
              <span class="wc-chip accent">${esc(c.kind)}</span>
              <div class="wc-btn-row">
                <button class="wc-btn-ghost" data-action="cyoa-pick" data-index="${c.index}" data-send="0">Edit</button>
                <button class="wc-btn-ghost" style="background:var(--wc-accent);color:#fff;border-color:transparent;" data-action="cyoa-pick" data-index="${c.index}" data-send="1">Send</button>
              </div>
            </div>
            <div style="font-size:12px;">${esc(c.text)}</div>
          </div>`).join("")}
      </div>` : "";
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
          <div class="wc-kpi">${sync?.connected ? "Linked" : "Local"}</div>
          <div class="wc-meta">${esc(st.weftVars.pace)} · ${esc(st.weftVars.intimacy_gate)}</div>
        </button>
      </div>
    `;
  }
  renderCastView(st) {
    const npcs = Object.values(st.npcs);
    const minBond = this.config?.intimacyThresholds.minBond ?? 45;
    const minSpark = this.config?.intimacyThresholds.minSpark ?? 40;
    const meter = (npcName, label, field, value, tickAt) => `
      <div class="wc-meter-line">
        <span>${label}</span>
        <div class="wc-bar wc-bar-${field}">
          <span class="wc-bar-fill" style="width:${value}%"></span>
          ${typeof tickAt === "number" ? `<span class="wc-gate-tick" style="left:${tickAt}%"></span>` : ""}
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
    return npcs.map((n) => `
      <div class="wc-npc" style="--npc-color:${esc(n.color)};${n.present ? "" : "opacity:0.72;"}">
        <div class="wc-row">
          <div style="display:flex;align-items:center;gap:9px;min-width:0;">
            <span class="wc-avatar" style="background:${esc(n.color)}">${esc(n.name.slice(0, 1).toUpperCase())}</span>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:13.5px;">${esc(n.name)}</div>
              <div class="wc-meta">${esc(n.role)} · "${esc(n.address)}"</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:5px;">
            <button class="wc-btn-ghost" data-action="toggle-present" data-npc="${esc(n.name)}">${n.present ? "In Scene" : "Off"}</button>
            <input type="color" value="${esc(n.color)}" data-npc-color="1" data-npc-name="${esc(n.name)}" style="width:24px;height:24px;border:none;background:none;cursor:pointer;" />
          </div>
        </div>
        ${meter(n.name, "Bond", "bond", n.bond, minBond)}
        ${meter(n.name, "Spark", "spark", n.spark, minSpark)}
        ${meter(n.name, "Heat", "heat", n.heat)}
        <div class="wc-row">
          <span class="wc-meta">Gate tick: ${minBond}B / ${minSpark}S</span>
          <button class="wc-btn-ghost wc-btn-danger" data-action="delete-npc" data-npc="${esc(n.name)}">Remove</button>
        </div>
      </div>`).join("");
  }
  renderAddCastView() {
    return `
      <div class="wc-tile accent-frame">
        <div class="wc-kicker">New / Update Character</div>
        <input id="wc-npc-name" class="wc-input" placeholder="Character Name (e.g. Aarav)" />
        <input id="wc-npc-role" class="wc-input" placeholder="Role (e.g. Rival, Childhood Friend)" />
        <input id="wc-npc-address" class="wc-input" placeholder="Exact Form of Address (e.g. yaar, didi, sir)" />
        <button class="wc-btn" data-action="add-npc">Save to Cast</button>
      </div>`;
  }
  renderQuickSkipView(st) {
    return `
      <div class="wc-tile accent-frame">
        <div class="wc-kicker">Current Scene Clock</div>
        <div class="wc-kpi">${esc(st.clock?.raw || "No clock parsed yet")}</div>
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
  renderWorldView(st) {
    return `
      <div class="wc-tile accent-frame">
        <div class="wc-kicker">Arc &amp; Phase</div>
        <div class="wc-bento">
          <select class="wc-select" data-arc-phase="arc">
            ${ARC_ORDER.map((a) => `<option value="${a}" ${st.arc === a ? "selected" : ""}>${a}</option>`).join("")}
          </select>
          <select class="wc-select" data-arc-phase="phase">
            ${["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"].map((p) => `<option value="${p}" ${st.phase === p ? "selected" : ""}>${p}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="wc-tile">
        <div class="wc-kicker">Threads, Seeds &amp; Timers (${st.timers.length})</div>
        ${st.timers.length === 0 ? '<div class="wc-meta">No active timers yet.</div>' : st.timers.map((t) => `
              <div class="wc-item-row">
                <div class="wc-row">
                  <span style="${t.resolved ? "text-decoration:line-through;opacity:0.5;" : ""}"><span class="wc-chip" style="margin-right:6px;">${esc(t.kind)}</span>${esc(t.label)}</span>
                  <button class="wc-btn-ghost" data-action="toggle-timer" data-id="${esc(t.id)}">${t.resolved ? "Reopen" : "Done"}</button>
                </div>
              </div>`).join("")}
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
        ${st.decisionLog.length === 0 ? '<div class="wc-meta">Play a turn to inspect live Decision evaluations.</div>' : st.decisionLog.slice(0, 6).map((e) => `
              <div class="wc-item-row">
                <div class="wc-row"><span class="wc-chip accent">${e.phase} · T${e.turn}</span><span class="wc-meta">${esc(e.model || "default")}</span></div>
                <div style="font-size:12px;">${esc(e.summary)}</div>
                ${e.injectedModules?.length ? `<div class="wc-meta">Modules: ${esc(e.injectedModules.join(", "))}</div>` : ""}
                ${e.diceRoll ? `<div class="wc-meta">Dice: ${esc(e.diceRoll)}</div>` : ""}
                ${e.meterDeltas ? `<div class="wc-meta">Δ B${e.meterDeltas.bond >= 0 ? "+" : ""}${e.meterDeltas.bond} · S${e.meterDeltas.spark >= 0 ? "+" : ""}${e.meterDeltas.spark} · H${e.meterDeltas.heat >= 0 ? "+" : ""}${e.meterDeltas.heat}</div>` : ""}
              </div>`).join("")}
      </div>`;
  }
  renderCodexView(st) {
    const q = this.codexQuery;
    const items = st.items.filter((i) => !q || i.text.toLowerCase().includes(q));
    const lore = st.lore.filter((l) => !q || l.term.toLowerCase().includes(q) || l.definition.toLowerCase().includes(q));
    const props = st.props.filter((p) => !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
    const sw = st.statusWindow;
    const statusHtml = sw ? `
      <div class="wc-tile accent-frame">
        <div class="wc-row"><div class="wc-kicker">RPG Status Window</div>${sw.points > 0 ? `<span class="wc-chip accent">${Math.max(0, sw.points - Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0))} pts</span>` : ""}</div>
        <div class="wc-bento">
          ${Object.entries(sw.stats).map(([k, v]) => {
      const add = this.statAllocDraft[k] ?? 0;
      return `<div class="wc-item-row"><div class="wc-row"><strong>${esc(k)} ${v}${add ? `+${add}` : ""}</strong>${sw.points > 0 ? `<span style="display:inline-flex;gap:3px;"><button class="wc-mini" data-action="alloc-stat" data-stat="${esc(k)}" data-delta="-1">−</button><button class="wc-mini" data-action="alloc-stat" data-stat="${esc(k)}" data-delta="1">+</button></span>` : ""}</div></div>`;
    }).join("")}
        </div>
        ${Object.values(this.statAllocDraft).some((x) => x > 0) ? `<button class="wc-btn" data-action="insert-allocate" data-send="1">Send [Allocate]</button>` : ""}
      </div>` : "";
    return `
      <input id="wc-codex-search" class="wc-input" value="${esc(this.codexQuery)}" placeholder="Search items, clues, lore, documents…" />
      ${statusHtml}
      <div class="wc-tile">
        <div class="wc-kicker">Items &amp; Clues (${items.length})</div>
        ${items.length === 0 ? '<div class="wc-meta">Captured from &lt;item&gt; tags.</div>' : items.map((i) => `<div class="wc-item-row"><div class="wc-row"><span><span class="wc-chip accent" style="margin-right:6px;">${esc(i.kind)}</span>${esc(i.text)}</span><button class="wc-mini" data-action="delete-codex" data-collection="items" data-id="${esc(i.id)}">×</button></div></div>`).join("")}
      </div>
      <div class="wc-tile">
        <div class="wc-kicker">Lore Glossary (${lore.length})</div>
        ${lore.length === 0 ? '<div class="wc-meta">Captured from &lt;lore&gt; tags.</div>' : lore.map((l) => `<div class="wc-item-row"><div class="wc-row"><strong>${esc(l.term)}</strong><button class="wc-mini" data-action="delete-codex" data-collection="lore" data-id="${esc(l.term)}">×</button></div><div class="wc-meta" style="white-space:normal;">${esc(l.definition)}</div></div>`).join("")}
      </div>
      <div class="wc-tile">
        <div class="wc-kicker">Archived Documents (${props.length})</div>
        ${props.length === 0 ? '<div class="wc-meta">Captured from [DOCUMENT] / [LETTER] blocks.</div>' : props.map((p) => `<div class="wc-item-row"><div class="wc-row"><strong><span class="wc-chip" style="margin-right:6px;">${esc(p.tag)}</span>${esc(p.title)}</strong><button class="wc-mini" data-action="delete-codex" data-collection="props" data-id="${esc(p.id)}">×</button></div><pre class="wc-pre">${esc(p.content)}</pre></div>`).join("")}
      </div>`;
  }
  renderCycleTile(label, key, current) {
    const opts = CYCLE_OPTIONS[key] ?? [];
    const idx = Math.max(0, opts.indexOf(String(current).toLowerCase()));
    return `
      <button class="wc-cycle-tile" data-action="cycle-var" data-key="${key}">
        <span class="wc-kicker">${label}</span>
        <span class="wc-cycle-val">
          <span>${esc(String(current))}</span>
          <span class="wc-cycle-dots">${opts.map((_, i) => `<span class="wc-cycle-dot ${i === idx ? "on" : ""}"></span>`).join("")}</span>
        </span>
      </button>`;
  }
  renderSyncView(st) {
    const v = st.weftVars;
    const sync = st.presetSync;
    const notes = sync?.notes ?? [];
    const canReset = Boolean(this.config?.defaultsSaved);
    const subBar = `
      <div class="wc-subtabs">
        <button class="wc-subtab ${this.syncSubTab === "preset" ? "active" : ""}" data-action="sync-subtab" data-sub="preset">Preset</button>
        <button class="wc-subtab ${this.syncSubTab === "director" ? "active" : ""}" data-action="sync-subtab" data-sub="director">Director</button>
        <button class="wc-subtab ${this.syncSubTab === "modules" ? "active" : ""}" data-action="sync-subtab" data-sub="modules">Modules</button>
      </div>`;
    if (this.syncSubTab === "preset") {
      return `
        ${subBar}
        <div class="wc-tile accent-frame">
          <div class="wc-row">
            <div>
              <div class="wc-kicker">Two-Way Preset Sync</div>
              <div style="font-weight:700;margin-top:2px;">${esc(sync?.presetName || "No active preset")}</div>
            </div>
            <button class="wc-btn-ghost" data-action="sync-preset">↻</button>
          </div>
          ${sync?.connected && !sync.isWeftPreset ? `<div class="wc-warn-box"><div class="wc-meta" style="white-space:normal;">This preset doesn't look like Weft, so tiles are read-only here (nothing is written to it).</div></div>` : ""}
          ${notes.map((n) => `<div class="wc-meta" style="white-space:normal;">• ${esc(n)}</div>`).join("")}
        </div>

        <div class="wc-tile">
          <div class="wc-row"><span class="wc-kicker">Card Theme</span><span class="wc-meta" style="text-transform:capitalize;">${esc(v.card_theme)}</span></div>
          <div class="wc-swatches">
            ${Object.entries(CARD_THEME_PALETTES).map(([name, pal]) => `<button class="wc-swatch ${v.card_theme === name ? "active" : ""}" style="background:${pal.accent};" title="${name}" data-action="set-var" data-key="card_theme" data-val="${name}"></button>`).join("")}
          </div>
        </div>

        <div class="wc-kicker" style="padding:0 2px;">Tap Any Tile to Cycle (Syncs Directly to Preset)</div>
        <div class="wc-set-grid">
          ${this.renderCycleTile("Pace", "pace", v.pace)}
          ${this.renderCycleTile("Length", "reply_length", v.reply_length)}
          ${this.renderCycleTile("Fall Speed", "fall_speed", v.fall_speed)}
          ${this.renderCycleTile("Intimacy Gate", "intimacy_gate", v.intimacy_gate)}
          ${this.renderCycleTile("Sex Pace", "sex_pace", v.sex_pace)}
          ${this.renderCycleTile("Content", "content_mode", v.content_mode)}
          ${this.renderCycleTile("Backbone", "backbone", v.backbone)}
          ${this.renderCycleTile("Dice Mode", "dice_mode", v.dice_mode)}
          ${this.renderCycleTile("Bubble", "bubble_style", v.bubble_style)}
          ${this.renderCycleTile("Language", "language", v.language)}
          ${this.renderCycleTile("Address", "address_culture", v.address_culture)}
          ${this.renderCycleTile("Anti-Slop", "anti_slop", v.anti_slop)}
        </div>
        <div class="wc-btn-row">
          <button class="wc-btn-ghost" style="flex:1;" data-action="save-vars-default">Save Default</button>
          <button class="wc-btn-ghost" style="flex:1;${canReset ? "" : "opacity:0.45;"}" data-action="reset-chat-vars" title="${canReset ? "Restore your saved defaults" : "Press Save Default first"}">Reset</button>
        </div>`;
    }
    if (this.syncSubTab === "director" && this.config) {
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
          ${Object.keys(this.config.features).map((k) => `<label class="wc-toggle"><span>${esc(FEATURE_LABELS[k] ?? k)}</span><input class="wc-switch" type="checkbox" data-feature-toggle="${esc(k)}" ${this.config.features[k] ? "checked" : ""} /></label>`).join("")}
        </div>
        <div class="wc-tile">
          <div class="wc-kicker">Confidence Floors</div>
          ${Object.keys(this.config.thresholds).map((k) => `<div style="margin-top:4px;"><div class="wc-row"><span class="wc-meta">${esc(THRESHOLD_LABELS[k] ?? k)}</span><span class="wc-meta">${Math.round(this.config.thresholds[k] * 100)}%</span></div><input class="wc-range" type="range" min="0.4" max="0.95" step="0.05" value="${this.config.thresholds[k]}" data-threshold-key="${esc(k)}" /></div>`).join("")}
        </div>
        <div class="wc-tile">
          <div class="wc-kicker">Surprise Sources (${Math.round((v.surprise_chance ?? 0.35) * 100)}%)</div>
          <input class="wc-range" type="range" min="0" max="1" step="0.05" value="${v.surprise_chance ?? 0.35}" data-weft-var="surprise_chance" />
          ${Object.keys(this.config.surpriseSources).map((k) => `<label class="wc-toggle"><span style="text-transform:capitalize;">${esc(k)}</span><input class="wc-switch" type="checkbox" data-surprise-source="${esc(k)}" ${this.config.surpriseSources[k] ? "checked" : ""} /></label>`).join("")}
        </div>`;
    }
    return `
      ${subBar}
      <div class="wc-tile">
        <div class="wc-kicker">On-Demand Modules (modules.json)</div>
        ${Object.entries(this.modules).map(([k, val]) => `<div><div class="wc-kicker" style="margin-bottom:4px;">${esc(k)}</div><textarea class="wc-textarea" data-module-key="${esc(k)}">${esc(val)}</textarea></div>`).join("")}
        <button class="wc-btn" data-action="save-modules">Save Dynamic Modules</button>
      </div>`;
  }
}

// src/frontend.ts
var cleanupFns = [];
function setup(ctx) {
  ctx.deferReady?.();
  cleanupFns = [];
  let activeChatId = ctx.composer?.getState?.().chatId ?? null;
  let controller = null;
  const tab = ctx.ui?.registerDrawerTab?.({
    id: "weft_companion",
    title: "Weft Companion",
    shortName: "Weft",
    description: "Slow-burn director, live cast/relations, CYOA, codex, and Weft control deck.",
    keywords: ["weft", "slowburn", "codex", "relations", "timeskip", "decisions", "cyoa"]
  });
  const mountRoot = tab?.root ?? tab?.element ?? null;
  if (mountRoot) {
    controller = new WeftDrawerController(ctx, mountRoot);
    cleanupFns.push(() => controller?.destroy());
    if (tab?.destroy)
      cleanupFns.push(() => tab.destroy?.());
  }
  const unsubBackend = ctx.onBackendMessage((payload) => {
    if (!payload || typeof payload !== "object")
      return;
    if (payload.type === "init_state" && payload.state) {
      if (payload.chatId && activeChatId && payload.chatId !== "default" && payload.chatId !== activeChatId)
        return;
      controller?.update(payload.state, payload.config, Boolean(payload.decisionsSupported), payload.modules);
    } else if (payload.type === "state_updated" && payload.state) {
      if (!activeChatId && payload.chatId) {
        activeChatId = payload.chatId;
        ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
      }
      if (!payload.chatId || payload.chatId === activeChatId) {
        controller?.update(payload.state);
      }
    } else if (payload.type === "config_updated" && payload.config) {
      controller?.updateConfig(payload.config);
    } else if (payload.type === "modules_updated" && payload.modules) {
      controller?.updateModules(payload.modules);
    }
  });
  cleanupFns.push(unsubBackend);
  if (ctx.composer?.onChange && (ctx.host?.capabilities?.["composer-v1"] ?? 1) >= 1) {
    const unsubComposer = ctx.composer.onChange((st) => {
      if (st.chatId && st.chatId !== activeChatId) {
        activeChatId = st.chatId;
        ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
      }
    });
    cleanupFns.push(unsubComposer);
  }
  ctx.ready?.();
  ctx.sendToBackend({ type: "get_state", chatId: activeChatId ?? undefined });
  if (!activeChatId && ctx.composer?.getState) {
    let tries = 0;
    const timer = setInterval(() => {
      const id = ctx.composer?.getState?.().chatId ?? null;
      if (id) {
        activeChatId = id;
        ctx.sendToBackend({ type: "get_state", chatId: id });
      }
      if (id || ++tries >= 40)
        clearInterval(timer);
    }, 1500);
    cleanupFns.push(() => clearInterval(timer));
  }
  return () => {
    teardown(ctx);
  };
}
function teardown(ctx) {
  for (const fn of cleanupFns) {
    try {
      fn();
    } catch {}
  }
  cleanupFns = [];
  ctx?.dom?.cleanup?.();
}
export {
  setup,
  teardown
};
