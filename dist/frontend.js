// src/v4/ui/icons.ts
var ICONS = {
  home: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
  cast: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11a3 3 0 1 0 0-6"/><path d="M17.5 14a5.5 5.5 0 0 1 4 5.5"/></svg>`,
  world: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18"/></svg>`,
  codex: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M9 8h7M9 12h5"/></svg>`,
  more: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8H20l-4.9 3.6 1.9 5.8L12 14.6 7 18.2l1.9-5.8L4 8.8h6.1z"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a1 1 0 0 0 0-2H8a1 1 0 0 0 0 2h1z"/></svg>`,
  dice: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8.5" cy="15.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/></svg>`,
  inputAction: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14l-8-4-8 4z"/></svg>`
};

// src/v4/runtime/config.ts
var COMPANION_THEMES = [
  "crimson",
  "obsidian",
  "amber",
  "emerald",
  "cobalt",
  "violet",
  "rose",
  "slate",
  "ivory"
];
var DECISION_PROFILES = [
  "deterministic",
  "fast",
  "balanced",
  "thorough",
  "custom"
];
var HOME_PRESETS = [
  "adaptive",
  "relationship",
  "adventure",
  "minimal"
];
var SURPRISE_SOURCE_KEYS = [
  "anatomy",
  "powers",
  "personality",
  "initiative",
  "setting",
  "mishap"
];
var HOME_LAYOUT_PRESETS = {
  adaptive: {
    preset: "adaptive",
    order: ["scene", "actions", "turn_changes", "cast", "rpg", "quests", "events"],
    hidden: []
  },
  relationship: {
    preset: "relationship",
    order: ["scene", "cast", "actions", "turn_changes", "events", "quests", "rpg"],
    hidden: ["rpg"]
  },
  adventure: {
    preset: "adventure",
    order: ["scene", "rpg", "quests", "actions", "events", "turn_changes", "cast"],
    hidden: []
  },
  minimal: {
    preset: "minimal",
    order: ["scene", "actions", "cast", "turn_changes", "rpg", "quests", "events"],
    hidden: ["events", "quests", "turn_changes"]
  }
};
var VALID_OWNERSHIP = new Set([
  "native",
  "assisted",
  "managed",
  "disabled"
]);

// src/v4/director/dice.ts
function formatDiceTag(kind) {
  return `[roll:${kind.trim().toLowerCase()}]`;
}

// src/v4/ui/styles.ts
function buildV4Styles() {
  return `
.wc-shell{
  display:flex;
  flex-direction:column;
  height:100%;
  min-height:420px;
  max-height:100%;
  background:var(--wc-bg);
  color:var(--wc-text);
  font-family:inherit;
  font-size:14px;
  line-height:1.45;
  overflow:hidden;
  box-sizing:border-box;
}
.wc-shell *,.wc-shell *::before,.wc-shell *::after{box-sizing:border-box;}
.wc-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:10px 14px;
  border-bottom:1px solid var(--wc-border);
  background:var(--wc-surface);
  flex-shrink:0;
}
.wc-brand{display:flex;flex-direction:column;gap:2px;min-width:0;}
.wc-title{font-size:15px;font-weight:700;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wc-health{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:var(--wc-text-dim);}
.wc-pill{
  display:inline-flex;align-items:center;gap:5px;
  padding:2px 8px;border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:11px;font-weight:600;
  white-space:nowrap;
}
.wc-pill.ok{color:var(--wc-ok);border-color:color-mix(in srgb,var(--wc-ok) 40%,transparent);}
.wc-pill.warn{color:var(--wc-warn);border-color:color-mix(in srgb,var(--wc-warn) 40%,transparent);}
.wc-pill.danger{color:var(--wc-danger);border-color:color-mix(in srgb,var(--wc-danger) 40%,transparent);}
.wc-pill.accent{color:var(--wc-accent-text);background:var(--wc-accent-soft);border-color:color-mix(in srgb,var(--wc-accent) 45%,transparent);}
.wc-dot{width:6px;height:6px;border-radius:50%;background:currentColor;}

.wc-toast{
  margin:8px 14px 0;
  padding:10px 12px;
  border-radius:12px;
  font-size:13px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  flex-shrink:0;
}
.wc-toast.ok{border-color:var(--wc-ok);color:var(--wc-ok);}
.wc-toast.error{border-color:var(--wc-danger);color:var(--wc-danger);}
.wc-toast[hidden]{display:none;}

.wc-body{
  flex:1 1 auto;
  overflow-y:auto;
  overflow-x:hidden;
  padding:14px;
  display:flex;
  flex-direction:column;
  gap:12px;
  -webkit-overflow-scrolling:touch;
}

.wc-card{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  border-radius:16px;
  padding:14px;
  display:flex;
  flex-direction:column;
  gap:10px;
}
.wc-card-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.wc-card-title{font-size:14px;font-weight:700;color:var(--wc-text);}
.wc-subtle{font-size:12px;color:var(--wc-text-dim);}
.wc-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;}

.wc-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.wc-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
@media(min-width:640px){
  .wc-body{padding:18px;max-width:780px;width:100%;margin:0 auto;}
}

.wc-stat-box{
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:12px;
  padding:8px 10px;
}
.wc-stat-label{font-size:11px;color:var(--wc-text-dim);text-transform:uppercase;letter-spacing:.04em;}
.wc-stat-val{font-size:15px;font-weight:700;margin-top:2px;}

.wc-bar{height:7px;border-radius:999px;background:var(--wc-surface-alt);overflow:hidden;border:1px solid var(--wc-border);}
.wc-bar-fill{height:100%;border-radius:999px;background:var(--wc-accent);transition:width .2s ease;}
.wc-bar-row{display:flex;flex-direction:column;gap:4px;}
.wc-bar-meta{display:flex;justify-content:space-between;font-size:12px;color:var(--wc-text-dim);}

.wc-btn{
  appearance:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:44px;
  padding:0 14px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:14px;
  font-weight:600;
  cursor:pointer;
  transition:background .15s ease,border-color .15s ease;
}
.wc-btn:active{transform:scale(.99);}
.wc-btn.primary{background:var(--wc-accent);border-color:var(--wc-accent);color:#fff;}
.wc-btn.accent-soft{background:var(--wc-accent-soft);border-color:var(--wc-accent);color:var(--wc-accent-text);}
.wc-btn.sm{min-height:36px;padding:0 10px;font-size:12px;border-radius:10px;}
.wc-btn.danger{color:var(--wc-danger);border-color:color-mix(in srgb,var(--wc-danger) 45%,transparent);}
.wc-btn.active{background:var(--wc-accent-soft);border-color:var(--wc-accent);color:var(--wc-accent-text);}

.wc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
.wc-row-between{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;}
.wc-stack{display:flex;flex-direction:column;gap:8px;}

.wc-input,.wc-select,.wc-textarea{
  width:100%;
  min-height:44px;
  padding:10px 12px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:16px;
  font-family:inherit;
}
.wc-textarea{min-height:84px;resize:vertical;line-height:1.4;}
.wc-input:focus,.wc-select:focus,.wc-textarea:focus{
  outline:2px solid var(--wc-accent);
  outline-offset:1px;
}

.wc-chip-row{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;}
.wc-chip{
  flex:0 0 auto;
  min-height:36px;
  padding:0 12px;
  border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:13px;
  font-weight:600;
  cursor:pointer;
}
.wc-chip.active{background:var(--wc-accent-soft);color:var(--wc-accent-text);border-color:var(--wc-accent);}

.wc-action-btn{
  width:100%;
  text-align:left;
  padding:12px;
  min-height:48px;
  border-radius:14px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  cursor:pointer;
  display:flex;
  flex-direction:column;
  gap:4px;
}
.wc-action-btn:active{border-color:var(--wc-accent);}
.wc-action-meta{display:flex;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--wc-text-dim);align-items:center;}

.wc-spoiler{
  padding:10px;
  border-radius:12px;
  background:var(--wc-surface-alt);
  border:1px dashed var(--wc-border);
  font-size:13px;
}
.wc-pre{
  white-space:pre-wrap;
  word-break:break-word;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:12px;
  padding:10px;
  font-size:12px;
  margin:0;
}

.wc-details{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  border-radius:16px;
  overflow:hidden;
}
.wc-details > summary{
  list-style:none;
  padding:14px;
  min-height:48px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  font-weight:700;
  font-size:14px;
  cursor:pointer;
}
.wc-details > summary::-webkit-details-marker{display:none;}
.wc-details-body{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px;border-top:1px solid var(--wc-border);padding-top:12px;}

.wc-swatch-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
.wc-swatch{
  min-height:44px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:13px;
  font-weight:600;
  display:flex;
  align-items:center;
  gap:8px;
  padding:0 10px;
  cursor:pointer;
}
.wc-swatch.active{border-color:var(--wc-accent);background:var(--wc-accent-soft);}
.wc-swatch-dot{width:14px;height:14px;border-radius:50%;flex-shrink:0;}

.wc-nav{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  border-top:1px solid var(--wc-border);
  background:var(--wc-surface);
  flex-shrink:0;
  padding-bottom:env(safe-area-inset-bottom,0);
}
.wc-nav-btn{
  appearance:none;
  background:transparent;
  border:0;
  color:var(--wc-text-dim);
  min-height:56px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:3px;
  font-size:11px;
  font-weight:600;
  cursor:pointer;
  position:relative;
}
.wc-nav-btn.active{color:var(--wc-accent-text);}
.wc-nav-btn.active::before{
  content:"";
  position:absolute;
  top:0;
  width:28px;
  height:3px;
  border-radius:0 0 4px 4px;
  background:var(--wc-accent);
}
.wc-badge{
  position:absolute;
  top:6px;
  right:calc(50% - 20px);
  min-width:16px;
  height:16px;
  padding:0 4px;
  border-radius:999px;
  background:var(--wc-accent);
  color:#fff;
  font-size:10px;
  line-height:16px;
  text-align:center;
}
.wc-empty{
  padding:20px 14px;
  text-align:center;
  display:flex;
  flex-direction:column;
  gap:10px;
  align-items:center;
  color:var(--wc-text-dim);
}
.wc-var-item{
  padding:10px;
  border-radius:12px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  display:flex;
  flex-direction:column;
  gap:6px;
}
.wc-toggle-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  min-height:44px;
}
`;
}

// src/v4/ui/themes.ts
var THEME_PALETTES = {
  crimson: {
    id: "crimson",
    label: "Crimson",
    bg: "#160d10",
    surface: "#211318",
    surfaceAlt: "#2b1920",
    border: "rgba(232, 134, 152, 0.2)",
    text: "#f8edf0",
    textDim: "#bfa3aa",
    accent: "#d6526d",
    accentSoft: "rgba(214, 82, 109, 0.18)",
    accentText: "#ffccd6",
    ok: "#57c28a",
    warn: "#e2a94b",
    danger: "#ef6461"
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    bg: "#0e0f12",
    surface: "#17191f",
    surfaceAlt: "#20232b",
    border: "rgba(255, 255, 255, 0.12)",
    text: "#f1f3f5",
    textDim: "#a4acb8",
    accent: "#9aa5b8",
    accentSoft: "rgba(154, 165, 184, 0.18)",
    accentText: "#e5e9f0",
    ok: "#57c28a",
    warn: "#e2a94b",
    danger: "#ef6461"
  },
  amber: {
    id: "amber",
    label: "Amber",
    bg: "#14100b",
    surface: "#1f1810",
    surfaceAlt: "#292015",
    border: "rgba(229, 173, 84, 0.22)",
    text: "#f9f2e6",
    textDim: "#c6b193",
    accent: "#d99335",
    accentSoft: "rgba(217, 147, 53, 0.18)",
    accentText: "#ffe0b2",
    ok: "#65c18c",
    warn: "#f0b955",
    danger: "#eb6a5f"
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    bg: "#0c1411",
    surface: "#13201b",
    surfaceAlt: "#1a2b24",
    border: "rgba(86, 194, 139, 0.22)",
    text: "#ebf7f1",
    textDim: "#9ec2b0",
    accent: "#3fa876",
    accentSoft: "rgba(63, 168, 118, 0.18)",
    accentText: "#c1f0d8",
    ok: "#5bd095",
    warn: "#e2b04d",
    danger: "#ee6969"
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt",
    bg: "#0c111a",
    surface: "#131c2b",
    surfaceAlt: "#1b273b",
    border: "rgba(107, 163, 240, 0.22)",
    text: "#eef3fb",
    textDim: "#9eb3cf",
    accent: "#4e8be6",
    accentSoft: "rgba(78, 139, 230, 0.18)",
    accentText: "#c7ddff",
    ok: "#57c28a",
    warn: "#e4ad4f",
    danger: "#f06a6a"
  },
  violet: {
    id: "violet",
    label: "Violet",
    bg: "#120e19",
    surface: "#1c1528",
    surfaceAlt: "#251c35",
    border: "rgba(176, 134, 242, 0.22)",
    text: "#f3eefb",
    textDim: "#b8a6d1",
    accent: "#9a6ee3",
    accentSoft: "rgba(154, 110, 227, 0.18)",
    accentText: "#e1d1ff",
    ok: "#57c28a",
    warn: "#e4ad4f",
    danger: "#f06a7c"
  },
  rose: {
    id: "rose",
    label: "Rose",
    bg: "#170e14",
    surface: "#23151e",
    surfaceAlt: "#2e1c28",
    border: "rgba(235, 139, 178, 0.22)",
    text: "#faeff4",
    textDim: "#c7a3b3",
    accent: "#df6f9e",
    accentSoft: "rgba(223, 111, 158, 0.18)",
    accentText: "#ffd1e4",
    ok: "#5bc48d",
    warn: "#e5ae53",
    danger: "#ef6666"
  },
  slate: {
    id: "slate",
    label: "Slate",
    bg: "#0f1419",
    surface: "#182028",
    surfaceAlt: "#212c36",
    border: "rgba(148, 173, 194, 0.2)",
    text: "#eef3f7",
    textDim: "#9cb0c2",
    accent: "#6f96b8",
    accentSoft: "rgba(111, 150, 184, 0.2)",
    accentText: "#d2e6f7",
    ok: "#59c18a",
    warn: "#e3ab4e",
    danger: "#ed6b67"
  },
  ivory: {
    id: "ivory",
    label: "Ivory",
    bg: "#f7f3ee",
    surface: "#ffffff",
    surfaceAlt: "#eee8df",
    border: "rgba(86, 61, 56, 0.16)",
    text: "#24191b",
    textDim: "#6a5559",
    accent: "#a63a52",
    accentSoft: "rgba(166, 58, 82, 0.12)",
    accentText: "#7a2237",
    ok: "#1e7e4c",
    warn: "#a36b11",
    danger: "#b83232"
  }
};
function themeStyleVars(theme) {
  const p = THEME_PALETTES[theme] ?? THEME_PALETTES.crimson;
  return [
    `--wc-bg:${p.bg}`,
    `--wc-surface:${p.surface}`,
    `--wc-surface-alt:${p.surfaceAlt}`,
    `--wc-border:${p.border}`,
    `--wc-text:${p.text}`,
    `--wc-text-dim:${p.textDim}`,
    `--wc-accent:${p.accent}`,
    `--wc-accent-soft:${p.accentSoft}`,
    `--wc-accent-text:${p.accentText}`,
    `--wc-ok:${p.ok}`,
    `--wc-warn:${p.warn}`,
    `--wc-danger:${p.danger}`
  ].join(";");
}

// src/v4/ui/views.ts
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function bar(label, value, max = 100, sub = "") {
  if (value === null || value === undefined) {
    return `<div class="wc-bar-row"><div class="wc-bar-meta"><span>${esc(label)}</span><span>Unknown</span></div><div class="wc-bar"><div class="wc-bar-fill" style="width:0%"></div></div></div>`;
  }
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round(value / max * 100))) : 0;
  return `<div class="wc-bar-row"><div class="wc-bar-meta"><span>${esc(label)}${sub ? ` · ${esc(sub)}` : ""}</span><span>${esc(value)}/${esc(max)}</span></div><div class="wc-bar"><div class="wc-bar-fill" style="width:${pct}%"></div></div></div>`;
}
function renderHeader(state) {
  if (!state) {
    return `<div class="wc-brand"><div class="wc-title">Weft Companion</div><div class="wc-health"><span class="wc-pill"><span class="wc-dot"></span>Connecting…</span></div></div>`;
  }
  const turn = state.publicView.turn;
  const presetLabel = state.preset.presetId ? state.preset.hasNpcLives ? `Weft ${esc(state.preset.versionHint ?? "1.4.1")}` : state.preset.isWeft ? `Weft ${esc(state.preset.versionHint ?? "")}`.trim() : "Non-Weft" : "No preset";
  const presetCls = state.preset.isWeft ? "ok" : state.preset.presetId ? "warn" : "";
  const aiActive = state.config.decisionProfile !== "deterministic" && state.capabilities.decisions;
  const aiLabel = state.config.decisionProfile === "deterministic" ? "Det." : aiActive ? "AI" : "AI Off";
  const aiCls = aiActive ? "accent" : state.config.decisionProfile === "deterministic" ? "" : "warn";
  const conflictCount = state.conflicts.conflicts.filter((c) => c.severity === "conflict").length;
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
function renderNav(active, state) {
  const actionCount = state?.publicView.latestActions.length ?? 0;
  const openFlags = state?.auditFlags.filter((f) => !f.dismissed).length ?? 0;
  const conflictCount = state?.conflicts.conflicts.filter((c) => c.severity === "conflict").length ?? 0;
  const items = [
    { id: "home", label: "Home", icon: ICONS.home, badge: openFlags > 0 ? openFlags : actionCount > 0 && active !== "home" ? actionCount : 0 },
    { id: "cast", label: "Cast", icon: ICONS.cast, badge: 0 },
    { id: "world", label: "World", icon: ICONS.world, badge: 0 },
    { id: "codex", label: "Codex", icon: ICONS.codex, badge: 0 },
    { id: "more", label: "More", icon: ICONS.more, badge: conflictCount }
  ];
  return items.map((item) => `
        <button class="wc-nav-btn${active === item.id ? " active" : ""}" data-nav="${item.id}" type="button" aria-label="${item.label}">
          ${item.icon}
          <span>${item.label}</span>
          ${item.badge > 0 ? `<span class="wc-badge">${item.badge > 99 ? "99+" : item.badge}</span>` : ""}
        </button>
      `).join("");
}
function renderHome(state, ui) {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const cards = {};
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
      ${isEmpty ? `<div class="wc-empty" style="padding:10px 0 2px">
               <div class="wc-subtle">${state.chatId === "__preview__" ? "Open a chat in Lumiverse to bind live story tracking." : "No tracked turns yet in this chat."}</div>
               <div class="wc-row" style="justify-content:center">
                 ${state.capabilities.chat && state.chatId !== "__preview__" ? `<button class="wc-btn primary sm" data-action="recover_chat" data-mode="full" type="button">Recover Existing Chat</button>` : ""}
                 <button class="wc-btn sm" data-action="go_tab" data-tab="more" type="button">Setup &amp; Bridge</button>
               </div>
             </div>` : ""}
    </div>
  `;
  const activeFlags = state.auditFlags.filter((f) => !f.dismissed).slice(0, 4);
  const flagsHtml = activeFlags.length ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Quality Alerts</span><span class="wc-pill warn">${activeFlags.length}</span></div>
         <div class="wc-stack">
           ${activeFlags.map((f) => `<div class="wc-row-between" style="gap:8px;padding:8px 10px;border-radius:10px;background:var(--wc-surface-alt);border:1px solid var(--wc-border)">
                 <div><div style="font-size:13px;font-weight:600">${esc(f.message)}</div><div class="wc-subtle">Turn ${esc(f.turn)} · ${esc(f.kind)}${f.confidence !== null ? ` · ${(f.confidence * 100).toFixed(0)}%` : ""}</div></div>
                 <button class="wc-btn sm" data-action="dismiss_flag" data-id="${esc(f.id)}" type="button">Dismiss</button>
               </div>`).join("")}
         </div>
       </div>` : "";
  const ch = pv.lastTurnChanges;
  cards.turn_changes = ch ? `<div class="wc-card">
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
       </div>` : "";
  const actions = pv.latestActions;
  cards.actions = actions.length ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-card-title">Action Center</span>
           <span class="wc-pill">${esc(state.config.composerSendMode)} mode</span>
         </div>
         <div class="wc-stack">
           ${actions.map((a) => {
    const sourceLabel = a.source === "story" ? a.kind ?? "choice" : a.source;
    const modLabel = a.modifier !== null ? `${a.modifier >= 0 ? "+" : ""}${a.modifier}` : null;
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
  }).join("")}
         </div>
       </div>` : "";
  const highlightCast = [...pv.cast].filter((c) => c.pinned || c.presence === "present").slice(0, 4);
  cards.cast = highlightCast.length ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">In Scene &amp; Pinned</span><button class="wc-btn sm" data-action="go_tab" data-tab="cast" type="button">All (${pv.cast.length})</button></div>
         <div class="wc-stack">
           ${highlightCast.map((c) => `<div class="wc-var-item">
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
               </div>`).join("")}
         </div>
       </div>` : "";
  cards.rpg = pv.rpg.hasStatus ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">${esc(pv.rpg.name ?? "Player")} · Lv ${esc(pv.rpg.level ?? "?")}</span>${pv.rpg.cash ? `<span class="wc-pill ok">${esc(pv.rpg.cash.raw)}</span>` : ""}</div>
         <div class="wc-stack">
           ${pv.rpg.hp ? bar("HP", pv.rpg.hp.current, pv.rpg.hp.maximum ?? pv.rpg.hp.current) : ""}
           ${pv.rpg.sp ? bar("SP", pv.rpg.sp.current, pv.rpg.sp.maximum ?? pv.rpg.sp.current) : ""}
           ${pv.rpg.mp ? bar("MP", pv.rpg.mp.current, pv.rpg.mp.maximum ?? pv.rpg.mp.current) : ""}
           ${pv.rpg.xp ? bar("XP", pv.rpg.xp.current, pv.rpg.xp.maximum ?? 100) : ""}
         </div>
       </div>` : "";
  cards.quests = state.deadlines.length ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Deadlines</span><span class="wc-pill warn">${state.deadlines.length}</span></div>
         <div class="wc-stack">
           ${state.deadlines.map((d) => {
    const rem = d.minutesRemaining === null ? d.deadline : d.minutesRemaining < 0 ? `Passed (${d.deadline})` : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m left`;
    return `<div class="wc-row-between"><div><div style="font-size:13px;font-weight:600">${esc(d.objectiveText)}</div><div class="wc-subtle">${esc(d.questTitle)}</div></div><span class="wc-pill ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : "warn"}">${esc(rem)}</span></div>`;
  }).join("")}
         </div>
       </div>` : "";
  cards.events = pv.world.activeTimers.length ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Active Timers</span><button class="wc-btn sm" data-action="go_tab" data-tab="world" type="button">World</button></div>
         <div class="wc-stack">
           ${pv.world.activeTimers.map((t) => `<div class="wc-row-between"><span style="font-size:13px">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-pill warn">${esc(t.remainingTurns)}t</span>` : ""}</div>`).join("")}
         </div>
       </div>` : "";
  const ordered = state.config.homeLayout.order.filter((id) => !hidden.has(id) && cards[id]).map((id) => cards[id]);
  const setupNote = !state.capabilities.decisions && ui.tab === "home" ? `<div class="wc-card"><div class="wc-subtle">Lumiverse Decisions API not connected — deterministic parsing and tracking are running normally.</div></div>` : "";
  return `${flagsHtml}${ordered.join("")}${setupNote}`;
}
function renderCast(state, ui) {
  const q = ui.castSearch.trim().toLowerCase();
  const list = state.rawCast.characters.filter((c) => {
    if (ui.castFilter === "present" && c.presence !== "present")
      return false;
    if (ui.castFilter === "offscreen" && c.presence !== "offscreen")
      return false;
    if (ui.castFilter === "pinned" && !c.pinned)
      return false;
    if (!q)
      return true;
    return c.name.toLowerCase().includes(q) || c.aliases.some((a) => a.toLowerCase().includes(q)) || c.roles.some((r) => r.toLowerCase().includes(q));
  }).sort((a, b) => Number(b.pinned) - Number(a.pinned) || (a.presence === "present" ? -1 : 1) - (b.presence === "present" ? -1 : 1));
  const addOpen = ui.openSections.has("cast_add") ? " open" : "";
  return `
    <input class="wc-input" data-bind="castSearch" type="search" placeholder="Search cast, alias or role…" value="${esc(ui.castSearch)}" />
    <div class="wc-chip-row">
      ${["all", "present", "offscreen", "pinned"].map((f) => `<button class="wc-chip${ui.castFilter === f ? " active" : ""}" data-action="cast_filter" data-filter="${f}" type="button">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}
    </div>
    <details class="wc-details" data-section="cast_add"${addOpen}>
      <summary><span>+ Add Character</span><span class="wc-subtle">Manual</span></summary>
      <div class="wc-details-body">
        <input class="wc-input" id="wc-add-npc-name" placeholder="Name" />
        <input class="wc-input" id="wc-add-npc-role" placeholder="Role (optional)" />
        <button class="wc-btn primary" data-action="add_character" type="button">Add to Cast</button>
      </div>
    </details>
    ${list.length === 0 ? `<div class="wc-card wc-empty"><div>No characters match this filter yet.</div></div>` : list.map((c) => {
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
                ${c.addresses.length ? `<div class="wc-row">${c.addresses.map((a) => `<span class="wc-pill">${esc(a.speaker)} → ${esc(a.term)}</span>`).join("")}</div>` : ""}
                ${hasPrivate ? `<div class="wc-spoiler">
                         <div class="wc-row-between">
                           <span class="wc-subtle">Private notes</span>
                           <button class="wc-btn sm" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                         </div>
                         ${revealed ? `<div class="wc-stack" style="margin-top:6px">
                                  ${c.thought ? `<div><strong>Thought:</strong> ${esc(c.thought)}</div>` : ""}
                                  ${c.secret ? `<div><strong>Secret:</strong> ${esc(c.secret)}</div>` : ""}
                                </div>` : ""}
                       </div>` : ""}
              </div>`;
  }).join("")}
  `;
}
function renderWorld(state, ui) {
  const w = state.rawWorld;
  return `
    <div class="wc-card">
      <div class="wc-card-head">
        <span class="wc-card-title">Scene &amp; Arc</span>
        <span class="wc-pill accent">${esc(w.arc ?? "Setup")} / ${esc(w.phase ?? "Early Simmer")}</span>
      </div>
      <div class="wc-grid-2">
        <select class="wc-select" data-action="set_world_arc" aria-label="Story arc">
          ${["Setup", "Escalation", "Complication", "Crisis", "Resolution"].map((a) => `<option value="${a}"${w.arc === a ? " selected" : ""}>${a}</option>`).join("")}
        </select>
        <select class="wc-select" data-action="set_world_phase" aria-label="Scene phase">
          ${["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"].map((p) => `<option value="${p}"${w.phase === p ? " selected" : ""}>${p}</option>`).join("")}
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
        ${w.threads.length ? w.threads.map((t) => `<div class="wc-var-item">
                    <div class="wc-row-between">
                      <span style="font-size:13px">${esc(t.text)}</span>
                      <span class="wc-pill ${t.status === "active" ? t.activeInLatest ? "ok" : "warn" : ""}">${esc(t.status)}</span>
                    </div>
                    <div class="wc-row">
                      <button class="wc-btn sm" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                      <span class="wc-subtle">T${esc(t.firstSeenTurn)}–T${esc(t.lastSeenTurn)}</span>
                    </div>
                  </div>`).join("") : `<div class="wc-subtle">No threads tracked yet.</div>`}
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
        ${w.timers.map((t) => `<div class="wc-var-item">
              <div class="wc-row-between">
                <div><div style="font-size:13px;font-weight:600">${esc(t.label)}</div>${t.detail ? `<div class="wc-subtle">${esc(t.detail)}</div>` : ""}</div>
                <span class="wc-pill ${t.status === "active" ? "warn" : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)}t` : esc(t.status)}</span>
              </div>
              <div class="wc-row">
                <button class="wc-btn sm" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Mark Resolved" : "Reopen"}</button>
              </div>
            </div>`).join("")}
        ${w.seeds.map((s) => `<div class="wc-var-item"><div class="wc-row-between"><span style="font-size:13px">${esc(s.label)}</span><span class="wc-pill">${s.ageTurns !== null ? `age ${esc(s.ageTurns)}` : "seed"}</span></div></div>`).join("")}
      </div>
    </div>

    ${w.timeline.length ? `<div class="wc-card">
             <div class="wc-card-title">Timeline (${w.timeline.length})</div>
             <div class="wc-stack">
               ${[...w.timeline].reverse().slice(0, 15).map((e) => `<div class="wc-var-item"><div class="wc-row-between"><strong>T${esc(e.turn)} · ${esc(e.kind)}</strong><span class="wc-subtle">${esc(e.clockText ?? "")}</span></div><div class="wc-subtle">${esc(e.place ?? "")}${e.summary ? ` — ${esc(e.summary)}` : ""}</div></div>`).join("")}
             </div>
           </div>` : ""}
  `;
}
function renderCodex(state, ui) {
  const q = ui.codexSearch.trim().toLowerCase();
  const r = state.rawRpg;
  const cx = state.rawCodex;
  const cm = state.rawComms;
  const subTabs = [
    { id: "inventory", label: "Inventory" },
    { id: "quests", label: "Quests" },
    { id: "rpg", label: "RPG" },
    { id: "lore", label: "Lore" },
    { id: "docs", label: "Docs & Props" },
    { id: "comms", label: "Comms" }
  ];
  let body = "";
  if (ui.codexTab === "inventory") {
    const items = r.inventory.filter((i) => !q || i.name.toLowerCase().includes(q));
    const discs = r.discoveries.filter((d) => !q || d.name.toLowerCase().includes(q));
    body = `
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Bag (${items.length})</span>${r.cash ? `<span class="wc-pill ok">${esc(r.cash.raw)}</span>` : ""}</div>
        ${items.length ? items.map((i) => `<div class="wc-row-between"><span>${esc(i.name)}${i.quantity && i.quantity > 1 ? ` ×${esc(i.quantity)}` : ""}</span><span class="wc-pill">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("") : `<div class="wc-subtle">No bag items tracked.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Discoveries (${discs.length})</div>
        ${discs.length ? discs.map((d) => `<div class="wc-var-item"><div class="wc-row-between"><strong>${esc(d.name)}</strong><span class="wc-pill">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>${d.description ? `<div class="wc-subtle">${esc(d.description)}</div>` : ""}</div>`).join("") : `<div class="wc-subtle">No item cards discovered yet.</div>`}
      </div>
    `;
  } else if (ui.codexTab === "quests") {
    const quests = r.quests.filter((qu) => !q || qu.title.toLowerCase().includes(q));
    body = quests.length ? quests.map((qu) => `<div class="wc-card">
              <div class="wc-card-head"><span class="wc-card-title">${esc(qu.title)}</span><span class="wc-pill accent">${esc(qu.status ?? "active")}</span></div>
              <div class="wc-stack">
                ${qu.objectives.map((o) => `<div class="wc-subtle">${o.completed ? "✓" : "○"} ${esc(o.text)}${o.deadline ? ` (by ${esc(o.deadline)})` : ""}</div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-subtle"><strong>Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-subtle"><strong>Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}
            </div>`).join("") : `<div class="wc-card wc-empty">No quests tracked yet.</div>`;
  } else if (ui.codexTab === "rpg") {
    body = `
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">${esc(r.name ?? "Stats")}</span><span class="wc-pill">Pts ${esc(r.points ?? 0)}</span></div>
        <div class="wc-grid-3">
          ${["str", "dex", "int", "cha", "con", "wis"].map((k) => `<div class="wc-stat-box"><div class="wc-stat-label">${k.toUpperCase()}</div><div class="wc-stat-val">${esc(r.stats[k] ?? "—")}</div></div>`).join("")}
        </div>
        ${r.effects.length ? `<div class="wc-row">${r.effects.map((e) => `<span class="wc-pill warn">${esc(e.name)}${e.durationMinutes !== null ? ` (${esc(e.durationMinutes)}m)` : ""}</span>`).join("")}</div>` : ""}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Equipment &amp; Skills</div>
        <div class="wc-subtle">Weapons: ${esc(r.weapons.map((w) => w.raw).join(", ") || "—")}</div>
        <div class="wc-subtle">Armor: ${esc(r.armor.map((a) => a.raw).join(", ") || "—")}</div>
        <div class="wc-subtle">Accessories: ${esc(r.accessories.map((a) => a.raw).join(", ") || "—")}</div>
        <div class="wc-subtle">Skills: ${esc(r.skills.join(", ") || "—")}</div>
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Dice History (${r.diceHistory.length})</div>
        ${r.diceHistory.length ? [...r.diceHistory].reverse().slice(0, 15).map((d) => `<div class="wc-var-item"><div class="wc-row-between"><strong>T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</strong><span class="wc-pill ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? d.modifier >= 0 ? `+${d.modifier}` : d.modifier : ""} = ${esc(d.total ?? "?")}</span></div><div class="wc-subtle">${esc(d.action ?? "")}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</div></div>`).join("") : `<div class="wc-subtle">No dice rolls recorded yet.</div>`}
      </div>
    `;
  } else if (ui.codexTab === "lore") {
    const lore = cx.lore.filter((l) => !q || l.key.includes(q) || (l.definition ?? "").toLowerCase().includes(q));
    body = lore.length ? lore.map((l) => `<div class="wc-card">
              <div class="wc-card-head"><span class="wc-card-title">${esc(l.term)}</span><span class="wc-pill">${esc(l.mentions)}×</span></div>
              <div>${esc(l.definition ?? "Mentioned without definition.")}</div>
              ${l.alternatives.length ? `<div class="wc-subtle">Alt: ${esc(l.alternatives.join(" | "))}</div>` : ""}
            </div>`).join("") : `<div class="wc-card wc-empty">No lore entries yet.</div>`;
  } else if (ui.codexTab === "docs") {
    const docs = cx.documents.filter((d) => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter((a) => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    body = `
      ${docs.map((d) => `<div class="wc-card"><div class="wc-card-head"><span class="wc-card-title">${esc(d.title ?? d.kind)}</span><span class="wc-pill">${esc(d.kind)}</span></div><pre class="wc-pre">${esc(d.content)}</pre></div>`).join("")}
      ${arts.map((a) => `<div class="wc-card"><div class="wc-card-head"><span class="wc-card-title">${esc(a.title ?? a.kind)}</span><span class="wc-pill">${esc(a.kind)}${a.containsMarkup ? " · inert data" : ""}</span></div>${a.sender ? `<div class="wc-subtle">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div>`).join("")}
      ${!docs.length && !arts.length ? `<div class="wc-card wc-empty">No documents or artifacts archived yet.</div>` : ""}
    `;
  } else {
    body = `
      <div class="wc-card">
        <div class="wc-card-title">Phone Threads (${cm.phoneThreads.length})</div>
        ${cm.phoneThreads.length ? cm.phoneThreads.map((t) => `<div class="wc-var-item"><strong>${esc(t.contact)}</strong><div class="wc-subtle">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</div>${t.messages.slice(-4).map((m) => `<div style="font-size:13px"><span class="wc-subtle">${esc(m.direction)} ${esc(m.time ?? "")}:</span> ${esc(m.text)}</div>`).join("")}</div>`).join("") : `<div class="wc-subtle">No phone messages archived.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Discord (${cm.discordChannels.length})</div>
        ${cm.discordChannels.length ? cm.discordChannels.map((ch) => `<div class="wc-var-item"><strong>#${esc(ch.name)}</strong><div class="wc-subtle">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} online` : ""}</div>${ch.messages.slice(-4).map((m) => `<div style="font-size:13px"><strong>${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("") : `<div class="wc-subtle">No Discord channels archived.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Twitter (${cm.twitterPosts.length})</div>
        ${cm.twitterPosts.length ? cm.twitterPosts.map((p) => `<div class="wc-var-item"><strong>${esc(p.author ?? "")} ${esc(p.handle ?? "")}</strong><div style="font-size:13px">${esc(p.text)}</div><div class="wc-subtle">${esc(p.metrics ?? "")} · ${p.replies.length} shown replies</div></div>`).join("") : `<div class="wc-subtle">No Twitter posts archived.</div>`}
      </div>
    `;
  }
  return `
    <input class="wc-input" data-bind="codexSearch" type="search" placeholder="Search codex…" value="${esc(ui.codexSearch)}" />
    <div class="wc-chip-row">
      ${subTabs.map((t) => `<button class="wc-chip${ui.codexTab === t.id ? " active" : ""}" data-action="codex_tab" data-sub="${t.id}" type="button">${t.label}</button>`).join("")}
    </div>
    ${body}
  `;
}
function renderMore(state, ui) {
  const cfg = state.config;
  const open = (id) => ui.openSections.has(id) ? " open" : "";
  const pq = ui.presetSearch.trim().toLowerCase();
  const presetVars = state.preset.variables.filter((v) => !pq || v.name.toLowerCase().includes(qOrEmpty(pq)) || v.label.toLowerCase().includes(pq) || v.blockName.toLowerCase().includes(pq));
  return `
    <details class="wc-details" data-section="more_appearance"${open("more_appearance") || " open"}>
      <summary><span>Appearance &amp; Layout</span><span class="wc-subtle">${esc(cfg.theme)}</span></summary>
      <div class="wc-details-body">
        <div class="wc-swatch-grid">
          ${COMPANION_THEMES.map((id) => `<button class="wc-swatch${cfg.theme === id ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button"><span class="wc-swatch-dot" style="background:${THEME_PALETTES[id].accent}"></span>${THEME_PALETTES[id].label}</button>`).join("")}
        </div>
        <div class="wc-subtle">Home Layout Preset</div>
        <div class="wc-chip-row">
          ${HOME_PRESETS.map((p) => `<button class="wc-chip${cfg.homeLayout.preset === p ? " active" : ""}" data-action="set_home_preset" data-preset="${p}" type="button">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}
        </div>
        <div class="wc-toggle-row">
          <span>Composer Action Mode</span>
          <select class="wc-select" style="width:auto;min-width:120px" data-action="set_composer_mode">
            ${["insert", "send", "preview"].map((m) => `<option value="${m}"${cfg.composerSendMode === m ? " selected" : ""}>${m}</option>`).join("")}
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
            ${DECISION_PROFILES.map((p) => `<option value="${p}"${cfg.decisionProfile === p ? " selected" : ""}>${p[0].toUpperCase() + p.slice(1)}</option>`).join("")}
          </select>
        </div>
        <button class="wc-btn primary" data-action="test_decision" type="button">Test Decision Connection</button>
        ${ui.decisionTestMessage ? `<div class="wc-pill ${ui.decisionTestOk ? "ok" : "danger"}" style="padding:8px 10px;border-radius:10px">${esc(ui.decisionTestMessage)}</div>` : ""}
        <div class="wc-subtle">Surprise Sources</div>
        <div class="wc-row">
          ${SURPRISE_SOURCE_KEYS.map((k) => `<button class="wc-chip${cfg.surpriseSources[k] ? " active" : ""}" data-action="toggle_surprise_source" data-key="${k}" type="button">${k}</button>`).join("")}
        </div>
        <div class="wc-subtle">Recent Decision Log (${state.decisionLog.length})</div>
        <div class="wc-stack">
          ${state.decisionLog.slice(0, 6).map((d) => `<div class="wc-var-item"><div class="wc-row-between"><strong>T${esc(d.turn)} · ${esc(d.phase)}</strong><span class="wc-pill ${d.ok ? "ok" : "danger"}">${esc(d.durationMs)}ms</span></div><div class="wc-subtle">${esc(d.summary)}${d.errorCode ? ` (${esc(d.errorCode)})` : ""}</div></div>`).join("") || `<div class="wc-subtle">No Decision calls logged yet.</div>`}
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_bridge"${open("more_bridge")}>
      <summary><span>Preset Bridge &amp; Conflicts</span><span class="wc-subtle">${state.preset.isWeft ? state.preset.hasNpcLives ? "v1.4.1" : "Weft" : "Read-only"}</span></summary>
      <div class="wc-details-body">
        <div class="wc-subtle">${esc(state.preset.presetName ?? "No active preset")}${state.preset.cacheRevision !== null ? ` · rev ${esc(state.preset.cacheRevision)}` : ""}</div>
        ${state.conflicts.conflicts.map((c) => `<div class="wc-var-item"><div class="wc-row-between"><strong>${esc(c.title)}</strong><span class="wc-pill ${c.severity === "conflict" ? "danger" : c.severity === "warning" ? "warn" : ""}">${esc(c.severity)}</span></div><div class="wc-subtle">${esc(c.detail)}</div></div>`).join("")}
        ${state.conflicts.proposedFixes.length ? `<button class="wc-btn primary" data-action="merge_conflicts" type="button">Merge &amp; Fix Conflicts (${state.conflicts.proposedFixes.length})</button>` : ""}
        <input class="wc-input" data-bind="presetSearch" type="search" placeholder="Filter Weft variables…" value="${esc(ui.presetSearch)}" />
        <div class="wc-stack" style="max-height:360px;overflow-y:auto">
          ${presetVars.slice(0, 60).map((v) => renderPresetVarControl(v)).join("") || `<div class="wc-subtle">No matching preset variables.</div>`}
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_ownership"${open("more_ownership")}>
      <summary><span>Mechanic Ownership</span><span class="wc-subtle">Native / Assisted</span></summary>
      <div class="wc-details-body">
        ${Object.keys(cfg.ownership).map((key) => `<div class="wc-toggle-row">
              <span>${esc(key)}</span>
              <select class="wc-select" style="width:auto;min-width:130px" data-action="set_ownership" data-key="${key}">
                ${["native", "assisted", "managed", "disabled"].map((m) => `<option value="${m}"${cfg.ownership[key] === m ? " selected" : ""}>${m}</option>`).join("")}
              </select>
            </div>`).join("")}
      </div>
    </details>

    <details class="wc-details" data-section="more_modules"${open("more_modules")}>
      <summary><span>Dynamic Modules (${state.modules.length})</span><span class="wc-subtle">Edit</span></summary>
      <div class="wc-details-body">
        ${state.modules.map((m) => `<div class="wc-var-item">
              <div class="wc-row-between">
                <strong>${esc(m.title)}</strong>
                <button class="wc-btn sm${m.enabled ? " active" : ""}" data-action="toggle_module" data-id="${esc(m.id)}" type="button">${m.enabled ? "On" : "Off"}</button>
              </div>
              <div class="wc-subtle">trigger: ${esc(m.trigger)} · priority ${esc(m.priority)} · cooldown ${esc(m.cooldownTurns)}t</div>
            </div>`).join("")}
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
        ${state.backups.length ? `<div class="wc-stack">${state.backups.slice(0, 6).map((b) => `<div class="wc-row-between"><div><div style="font-size:13px">${esc(b.reason)}</div><div class="wc-subtle">${esc(b.kind)} · ${esc(b.createdAt.slice(0, 16).replace("T", " "))}</div></div>${b.kind === "preset" ? `<button class="wc-btn sm" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>` : ""}</div>`).join("")}</div>` : ""}
        <div class="wc-pre wc-mono">${esc(state.diagnostics.recent.slice(-10).map((e) => `[${e.area}] ${e.state}: ${e.code}`).join(`
`) || "No diagnostic events.")}</div>
      </div>
    </details>
  `;
}
function qOrEmpty(s) {
  return s;
}
function renderPresetVarControl(v) {
  let control = "";
  if (v.type === "switch") {
    const on = Number(v.value) === 1;
    control = `<button class="wc-btn sm${on ? " active" : ""}" data-action="set_preset_var" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" data-value="${on ? "0" : "1"}" type="button">${on ? "ON (1)" : "OFF (0)"}</button>`;
  } else if (v.type === "select") {
    control = `<select class="wc-select" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}">${v.options.map((o) => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  } else if (v.type === "slider") {
    control = `<input class="wc-input" type="number" min="${esc(v.min ?? 0)}" max="${esc(v.max ?? 100)}" step="${esc(v.step ?? 1)}" value="${esc(v.value)}" data-action="set_preset_var_number" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" />`;
  } else if (v.type === "textarea") {
    control = `<textarea class="wc-textarea" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}">${esc(v.value)}</textarea>`;
  } else {
    control = `<input class="wc-input" type="text" value="${esc(v.value)}" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" />`;
  }
  return `<div class="wc-var-item"><div class="wc-row-between"><strong style="font-size:13px">${esc(v.label || v.name)}</strong><span class="wc-subtle">${esc(v.blockName)}</span></div>${control}</div>`;
}

// src/v4/ui/shell.ts
var STYLE_ID = "weft-companion-v4-styles";

class WeftJournalShell {
  host;
  root;
  shellEl;
  headerEl;
  toastEl;
  bodyEl;
  navEl;
  state = null;
  toastTimer = null;
  scrollByTab = new Map;
  ui = {
    tab: "home",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    presetSearch: "",
    revealedSpoilers: new Set,
    openSections: new Set(["more_appearance"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    timeskipSpan: "",
    timeskipActivity: ""
  };
  constructor(host, root) {
    this.host = host;
    this.root = root;
    this.ensureStyles();
    this.shellEl = document.createElement("div");
    this.shellEl.className = "wc-shell";
    this.shellEl.setAttribute("style", themeStyleVars("crimson"));
    this.headerEl = document.createElement("div");
    this.headerEl.className = "wc-top";
    this.toastEl = document.createElement("div");
    this.toastEl.className = "wc-toast";
    this.toastEl.hidden = true;
    this.bodyEl = document.createElement("div");
    this.bodyEl.className = "wc-body";
    this.navEl = document.createElement("nav");
    this.navEl.className = "wc-nav";
    this.navEl.setAttribute("aria-label", "Weft Companion navigation");
    this.shellEl.append(this.headerEl, this.toastEl, this.bodyEl, this.navEl);
    this.root.innerHTML = "";
    this.root.appendChild(this.shellEl);
    this.shellEl.addEventListener("click", this.handleClick);
    this.shellEl.addEventListener("change", this.handleChange);
    this.shellEl.addEventListener("input", this.handleInput);
    this.shellEl.addEventListener("toggle", this.handleToggle, true);
    this.render();
  }
  ensureStyles() {
    if (typeof document === "undefined")
      return;
    if (document.getElementById(STYLE_ID))
      return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = buildV4Styles();
    document.head.appendChild(style);
  }
  update(payload) {
    this.state = payload;
    this.shellEl.setAttribute("style", themeStyleVars(payload.config.theme));
    this.render();
  }
  setDecisionTest(ok, message) {
    this.ui.decisionTestOk = ok;
    this.ui.decisionTestMessage = message;
    this.renderBody();
  }
  showToast(level, text) {
    this.toastEl.className = `wc-toast ${level === "ok" ? "ok" : level === "error" ? "error" : ""}`;
    this.toastEl.textContent = text;
    this.toastEl.hidden = false;
    if (this.toastTimer)
      clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.hidden = true;
    }, 3600);
  }
  exportBackupJson(json) {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json).then(() => this.showToast("ok", "Backup JSON copied to clipboard."), () => this.showToast("info", "Backup generated (clipboard blocked)."));
    } else {
      this.showToast("info", "Backup ready in console log.");
      console.log("[Weft Backup]", json);
    }
  }
  destroy() {
    if (this.toastTimer)
      clearTimeout(this.toastTimer);
    this.shellEl.removeEventListener("click", this.handleClick);
    this.shellEl.removeEventListener("change", this.handleChange);
    this.shellEl.removeEventListener("input", this.handleInput);
    this.shellEl.removeEventListener("toggle", this.handleToggle, true);
    this.shellEl.remove();
  }
  render() {
    this.headerEl.innerHTML = renderHeader(this.state);
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state);
    this.renderBody();
  }
  renderBody() {
    const prevScroll = this.bodyEl.scrollTop;
    const activeEl = document.activeElement;
    const activeBind = activeEl?.dataset?.bind ?? null;
    const selStart = activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement ? activeEl.selectionStart : null;
    if (!this.state) {
      this.bodyEl.innerHTML = `<div class="wc-card wc-empty"><strong>Loading Weft Companion…</strong><div class="wc-subtle">Connecting to Lumiverse backend.</div></div>`;
      return;
    }
    switch (this.ui.tab) {
      case "home":
        this.bodyEl.innerHTML = renderHome(this.state, this.ui);
        break;
      case "cast":
        this.bodyEl.innerHTML = renderCast(this.state, this.ui);
        break;
      case "world":
        this.bodyEl.innerHTML = renderWorld(this.state, this.ui);
        break;
      case "codex":
        this.bodyEl.innerHTML = renderCodex(this.state, this.ui);
        break;
      case "more":
        this.bodyEl.innerHTML = renderMore(this.state, this.ui);
        break;
    }
    this.bodyEl.scrollTop = this.scrollByTab.get(this.ui.tab) ?? prevScroll;
    if (activeBind) {
      const restored = this.bodyEl.querySelector(`[data-bind="${activeBind}"]`);
      if (restored) {
        restored.focus();
        if (selStart !== null && restored.setSelectionRange) {
          try {
            restored.setSelectionRange(selStart, selStart);
          } catch {}
        }
      }
    }
  }
  switchTab(tab) {
    if (this.ui.tab === tab)
      return;
    this.scrollByTab.set(this.ui.tab, this.bodyEl.scrollTop);
    this.ui.tab = tab;
    this.navEl.innerHTML = renderNav(tab, this.state);
    this.renderBody();
  }
  send(payload) {
    this.host.sendToBackend({
      ...payload,
      chatId: this.state?.chatId && this.state.chatId !== "__preview__" ? this.state.chatId : undefined
    });
  }
  composeText(text, autoSendAllowed) {
    const composer = this.host.composer;
    if (!composer) {
      this.showToast("info", "Composer API unavailable — text copied.");
      navigator.clipboard?.writeText(text).catch(() => {
        return;
      });
      return;
    }
    const mode = this.state?.config.composerSendMode ?? "insert";
    const current = composer.getState?.().text ?? "";
    if (mode === "preview" || current.trim().length > 0 && mode === "send") {
      composer.insertText?.(current.trim() ? `
${text}` : text, { at: "end" });
      this.showToast("info", "Inserted into composer for review (draft protected).");
      return;
    }
    composer.setText?.(text);
    if (mode === "send" && autoSendAllowed && composer.send) {
      composer.send().catch(() => {
        this.showToast("info", "Ready in composer — tap Send.");
      });
    } else {
      composer.focus?.();
      this.showToast("ok", "Ready in composer.");
    }
  }
  handleClick = (event) => {
    const target = event.target?.closest("[data-nav],[data-action]");
    if (!target)
      return;
    const nav = target.dataset.nav;
    if (nav) {
      this.switchTab(nav);
      return;
    }
    const action = target.dataset.action;
    if (!action || !this.state)
      return;
    switch (action) {
      case "go_tab":
        this.switchTab(target.dataset.tab ?? "home");
        return;
      case "cast_filter":
        this.ui.castFilter = target.dataset.filter ?? "all";
        this.renderBody();
        return;
      case "codex_tab":
        this.ui.codexTab = target.dataset.sub ?? "inventory";
        this.renderBody();
        return;
      case "toggle_spoiler": {
        const id = target.dataset.id;
        if (!id)
          return;
        if (this.ui.revealedSpoilers.has(id))
          this.ui.revealedSpoilers.delete(id);
        else
          this.ui.revealedSpoilers.add(id);
        this.renderBody();
        return;
      }
      case "tap_choice": {
        const id = target.dataset.id;
        const choice = this.state.publicView.latestActions.find((a) => a.id === id);
        if (!choice)
          return;
        const isDice = choice.source === "story" && choice.supportsChoiceDice && choice.kind && choice.modifier !== null;
        if (isDice && choice.kind && choice.modifier !== null) {
          this.send({
            type: "register_choice_tap",
            actionId: choice.id,
            text: choice.text,
            kind: choice.kind,
            modifier: choice.modifier
          });
          this.composeText(`${choice.text} ${formatDiceTag(choice.kind)}`, true);
        } else {
          this.composeText(choice.text, true);
        }
        return;
      }
      case "insert_timeskip": {
        const span = this.ui.timeskipSpan.trim() || "1 hour";
        const act = this.ui.timeskipActivity.trim();
        this.composeText(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, false);
        return;
      }
      case "add_character": {
        const nameEl = this.bodyEl.querySelector("#wc-add-npc-name");
        const roleEl = this.bodyEl.querySelector("#wc-add-npc-role");
        const name = nameEl?.value.trim() ?? "";
        if (!name)
          return;
        this.send({ type: "add_character", name, patch: roleEl?.value.trim() ? { roles: [roleEl.value.trim()] } : {} });
        return;
      }
      case "toggle_pin":
        this.send({ type: "edit_character", id: target.dataset.id, patch: { pinned: target.dataset.pinned !== "1" } });
        return;
      case "toggle_char_lock": {
        const field2 = target.dataset.field;
        if (!field2)
          return;
        this.send({ type: "edit_character", id: target.dataset.id, patch: { locks: { [field2]: target.dataset.locked !== "1" } } });
        return;
      }
      case "nudge_meter": {
        const id = target.dataset.id;
        const meter = target.dataset.meter;
        const delta = Number(target.dataset.delta ?? "0");
        const npc = this.state.rawCast.characters.find((c) => c.id === id);
        if (!npc || !meter)
          return;
        const next = Math.max(0, Math.min(100, (npc.meters[meter]?.value ?? 0) + delta));
        this.send({ type: "edit_character", id, patch: { meters: { [meter]: next } } });
        return;
      }
      case "add_thread": {
        const input = this.bodyEl.querySelector("#wc-add-thread-text");
        const text = input?.value.trim() ?? "";
        if (!text)
          return;
        this.send({ type: "add_thread", text });
        return;
      }
      case "set_thread_status":
        this.send({ type: "set_thread_status", id: target.dataset.id, status: target.dataset.status });
        return;
      case "add_timer": {
        const label = this.bodyEl.querySelector("#wc-add-timer-label")?.value.trim() ?? "";
        const rawTurns = this.bodyEl.querySelector("#wc-add-timer-turns")?.value.trim() ?? "";
        if (!label)
          return;
        const remainingTurns = rawTurns !== "" && Number.isFinite(Number(rawTurns)) ? Number(rawTurns) : null;
        this.send({ type: "add_timer", label, remainingTurns });
        return;
      }
      case "set_timer_status":
        this.send({ type: "set_timer_status", id: target.dataset.id, status: target.dataset.status });
        return;
      case "dismiss_flag":
        this.send({ type: "dismiss_flag", id: target.dataset.id });
        return;
      case "set_theme": {
        const theme = target.dataset.theme;
        this.send({ type: "update_config", config: { ...this.state.config, theme } });
        return;
      }
      case "set_home_preset": {
        const preset = target.dataset.preset ?? "adaptive";
        this.send({
          type: "update_config",
          config: { ...this.state.config, homeLayout: { ...HOME_LAYOUT_PRESETS[preset] } }
        });
        return;
      }
      case "toggle_surprise_source": {
        const key = target.dataset.key;
        if (!key)
          return;
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            surpriseSources: {
              ...this.state.config.surpriseSources,
              [key]: !this.state.config.surpriseSources[key]
            }
          }
        });
        return;
      }
      case "toggle_module": {
        const id = target.dataset.id;
        const modules = this.state.modules.map((m) => m.id === id ? { ...m, enabled: !m.enabled } : m);
        this.send({ type: "save_modules", modules });
        return;
      }
      case "set_preset_var":
        this.send({
          type: "set_preset_vars",
          changes: [{ blockId: target.dataset.block, name: target.dataset.name, value: Number(target.dataset.value) }]
        });
        return;
      case "merge_conflicts":
        this.send({ type: "merge_conflicts" });
        return;
      case "restore_backup":
        this.send({ type: "restore_backup", backupId: target.dataset.id });
        return;
      case "test_decision":
        this.ui.decisionTestMessage = "Testing…";
        this.ui.decisionTestOk = null;
        this.renderBody();
        this.send({ type: "test_decision" });
        return;
      case "recover_chat":
        this.send({ type: "recover_chat", mode: target.dataset.mode ?? "full" });
        return;
      case "migrate_v3":
        this.send({ type: "migrate_v3" });
        return;
      case "export_backup":
        this.send({ type: "export_backup" });
        return;
      case "copy_diagnostics": {
        const report = [
          `Weft Companion v${this.state.version}`,
          `Turn: ${this.state.publicView.turn}`,
          `Preset: ${this.state.preset.isWeft ? this.state.preset.hasNpcLives ? "Weft v1.4.1" : "Weft" : this.state.preset.presetId ? "non-weft" : "none"}`,
          `Decisions API: ${this.state.capabilities.decisions ? "present" : "missing"}`,
          `Profile: ${this.state.config.decisionProfile}`,
          `Events: ${this.state.diagnostics.recent.slice(-12).map((e) => `${e.area}:${e.state}:${e.code}`).join(", ")}`
        ].join(`
`);
        navigator.clipboard?.writeText(report).then(() => this.showToast("ok", "Privacy-safe diagnostic report copied."), () => this.showToast("info", "Diagnostics printed to console."));
        return;
      }
    }
  };
  handleChange = (event) => {
    const el = event.target;
    if (!el || !this.state)
      return;
    const action = el.dataset.action;
    if (!action)
      return;
    if (action === "set_world_arc" && el instanceof HTMLSelectElement) {
      this.send({ type: "edit_world", patch: { arc: el.value, locks: { arc: true } } });
    } else if (action === "set_world_phase" && el instanceof HTMLSelectElement) {
      this.send({ type: "edit_world", patch: { phase: el.value, locks: { phase: true } } });
    } else if (action === "set_composer_mode" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, composerSendMode: el.value } });
    } else if (action === "set_decision_profile" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, decisionProfile: el.value } });
    } else if (action === "set_ownership" && el instanceof HTMLSelectElement) {
      const key = el.dataset.key;
      if (!key)
        return;
      this.send({
        type: "update_config",
        config: { ...this.state.config, ownership: { ...this.state.config.ownership, [key]: el.value } }
      });
    } else if (action === "set_preset_var_select" && el instanceof HTMLSelectElement) {
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    } else if (action === "set_preset_var_number" && el instanceof HTMLInputElement) {
      const num = Number(el.value);
      if (Number.isFinite(num)) {
        this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: num }] });
      }
    } else if (action === "set_preset_var_text" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    }
  };
  handleInput = (event) => {
    const el = event.target;
    const bind = el?.dataset?.bind;
    if (!bind || !el)
      return;
    if (bind === "castSearch") {
      this.ui.castSearch = el.value;
      this.renderBody();
    } else if (bind === "codexSearch") {
      this.ui.codexSearch = el.value;
      this.renderBody();
    } else if (bind === "presetSearch") {
      this.ui.presetSearch = el.value;
      this.renderBody();
    } else if (bind === "timeskipSpan") {
      this.ui.timeskipSpan = el.value;
    } else if (bind === "timeskipActivity") {
      this.ui.timeskipActivity = el.value;
    }
  };
  handleToggle = (event) => {
    const details = event.target;
    const key = details?.dataset?.section;
    if (!details || !key)
      return;
    if (details.open)
      this.ui.openSections.add(key);
    else
      this.ui.openSections.delete(key);
  };
}

// src/frontend.ts
var cleanupFns = [];
function setup(ctx) {
  ctx.deferReady?.();
  cleanupFns = [];
  let activeChatId = ctx.composer?.getState?.().chatId ?? null;
  let shell = null;
  let presetTabRoot = null;
  const drawerTab = ctx.ui?.registerDrawerTab?.({
    id: "weft_companion",
    title: "Weft Companion",
    shortName: "Weft",
    description: "Crimson Journal: live cast, world clock, codex, actions, preset bridge and Decision Director.",
    keywords: ["weft", "slowburn", "journal", "codex", "relations", "timeskip", "cyoa"],
    iconSvg: ICONS.inputAction
  });
  const mountRoot = drawerTab?.root ?? drawerTab?.element ?? null;
  if (mountRoot) {
    shell = new WeftJournalShell(ctx, mountRoot);
    cleanupFns.push(() => shell?.destroy());
    if (drawerTab?.destroy)
      cleanupFns.push(() => drawerTab.destroy?.());
  }
  const inputAction = ctx.ui?.registerInputBarAction?.({
    id: "weft_open",
    label: "Weft Journal",
    iconSvg: ICONS.inputAction,
    enabled: true
  });
  if (inputAction) {
    const unsubClick = inputAction.onClick?.(() => {
      drawerTab?.activate?.();
    });
    if (unsubClick)
      cleanupFns.push(unsubClick);
    if (inputAction.destroy)
      cleanupFns.push(() => inputAction.destroy?.());
  }
  const presetTab = ctx.ui?.registerPresetEditorTab?.({
    id: "weft_bridge",
    title: "Weft Bridge",
    guide: "Live compatibility summary and conflict status for Weft Companion."
  });
  if (presetTab?.root) {
    presetTabRoot = presetTab.root;
    presetTabRoot.textContent = "Weft Companion Bridge ready — open the Weft drawer to inspect or merge conflicts.";
    if (presetTab.destroy)
      cleanupFns.push(() => presetTab.destroy?.());
  }
  const updatePresetTabSummary = (payload) => {
    if (!presetTabRoot)
      return;
    const conflicts = payload.conflicts.conflicts.filter((c) => c.severity === "conflict").length;
    const version = payload.preset.hasNpcLives ? "v1.4.1" : payload.preset.versionHint ?? (payload.preset.isWeft ? "Weft" : "non-Weft");
    presetTabRoot.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.style.cssText = "padding:14px;display:flex;flex-direction:column;gap:8px;font-size:14px;";
    const title = document.createElement("strong");
    title.textContent = `Weft Companion Bridge · ${version}`;
    const info = document.createElement("div");
    info.textContent = payload.preset.isWeft ? `${payload.preset.variables.length} schema variables synced · ${conflicts} conflict(s).` : "Active preset is not Weft Slow Burn (read-only mode).";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Open Weft Companion";
    btn.style.cssText = "min-height:44px;padding:0 14px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;font-weight:600;cursor:pointer;align-self:flex-start;";
    btn.addEventListener("click", () => drawerTab?.activate?.());
    wrap.append(title, info, btn);
    presetTabRoot.appendChild(wrap);
  };
  const unsubBackend = ctx.onBackendMessage((raw) => {
    if (!raw || typeof raw !== "object")
      return;
    const payload = raw;
    const type = payload.type;
    if ((type === "init_state" || type === "state_updated") && payload.publicView) {
      const statePayload = payload;
      if (type === "init_state" && statePayload.chatId && activeChatId && statePayload.chatId !== "__preview__" && statePayload.chatId !== activeChatId) {
        return;
      }
      if (!activeChatId && statePayload.chatId && statePayload.chatId !== "__preview__") {
        activeChatId = statePayload.chatId;
      }
      shell?.update(statePayload);
      updatePresetTabSummary(statePayload);
      const flagCount = statePayload.auditFlags.filter((f) => !f.dismissed).length;
      drawerTab?.setBadge?.(flagCount > 0 ? String(flagCount) : null);
    } else if (type === "toast") {
      const level = payload.level === "ok" || payload.level === "error" ? payload.level : "info";
      shell?.showToast(level, String(payload.text ?? ""));
    } else if (type === "decision_test") {
      shell?.setDecisionTest(Boolean(payload.ok), String(payload.message ?? ""));
    } else if (type === "backup_export" && typeof payload.json === "string") {
      shell?.exportBackupJson(payload.json);
    }
  });
  cleanupFns.push(unsubBackend);
  if (ctx.composer?.onChange && Number(ctx.host?.capabilities?.["composer-v1"] ?? 1) >= 1) {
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
  return () => teardown(ctx);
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
  teardown,
  setup
};
