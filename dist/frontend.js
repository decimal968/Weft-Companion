// src/v4/ui/icons.ts
var ICONS = {
  home: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
  cast: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16.2 10.8a3 3 0 1 0 0-5.6"/><path d="M18 14.5a5.5 5.5 0 0 1 3.5 5.2"/></svg>`,
  world: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18"/></svg>`,
  codex: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M9 8h7M9 12h5"/></svg>`,
  more: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  mapPin: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8H20l-4.9 3.6 1.9 5.8L12 14.6 7 18.2l1.9-5.8L4 8.8h6.1z"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c1.5 3.5 5 5.6 5 10a5 5 0 1 1-10 0c0-2.5 1.3-4.6 2.5-6c.2 1.6 1.4 2.5 2.5 2.5c-.5-2.2-.8-4.1 0-6.5z"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  unlock: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a1 1 0 0 0 0-2H8a1 1 0 0 0 0 2h1z"/></svg>`,
  dice: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/></svg>`,
  chevDown: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  inputAction: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14l-8-4-8 4z"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`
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
var HOME_CARD_IDS = [
  "scene",
  "turn_changes",
  "actions",
  "cast",
  "rpg",
  "quests",
  "events"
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
/* === Weft Companion v4.1 — Crimson Journal (Mobile-First, Zero-Lag) === */
.wc-shell{
  --wc-shell-h: calc(var(--app-scaled-viewport-height, 100dvh) - 124px);
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  height:var(--wc-shell-h);
  min-height:360px;
  max-height:var(--app-scaled-viewport-height, 100dvh);
  background:
    radial-gradient(120% 42% at 50% 0%, var(--wc-bg-glow), transparent 72%),
    var(--wc-bg);
  color:var(--wc-text);
  font:400 0.875rem/1.45 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;
  overflow:hidden;
  contain:layout style paint;
  container:wc-shell / inline-size;
  box-sizing:border-box;
  -webkit-font-smoothing:antialiased;
}
.wc-shell *,.wc-shell *::before,.wc-shell *::after{box-sizing:border-box;}
.wc-shell button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
.wc-shell input,.wc-shell select,.wc-shell textarea{font-family:inherit;}
.wc-num{font-variant-numeric:tabular-nums;}

/* Compact single-row status strip (host already renders "Weft Companion X" above) */
.wc-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:8px 12px;
  min-height:46px;
  border-bottom:1px solid var(--wc-border);
  background:var(--wc-surface);
  flex-shrink:0;
}
.wc-health{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  overflow-x:auto;
  scrollbar-width:none;
  flex:1;
}
.wc-health::-webkit-scrollbar{display:none;}
.wc-status-pill{
  flex:0 0 auto;
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:28px;
  padding:0 9px;
  border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:0.74rem;
  font-weight:650;
  white-space:nowrap;
  letter-spacing:0.01em;
}
button.wc-status-pill{cursor:pointer;}
.wc-status-pill.ok{color:var(--wc-ok);background:var(--wc-ok-soft);border-color:color-mix(in oklab,var(--wc-ok) 35%,transparent);}
.wc-status-pill.warn{color:var(--wc-warn);background:var(--wc-warn-soft);border-color:color-mix(in oklab,var(--wc-warn) 38%,transparent);}
.wc-status-pill.danger{color:var(--wc-danger);background:var(--wc-danger-soft);border-color:color-mix(in oklab,var(--wc-danger) 42%,transparent);}
.wc-status-pill.accent{color:var(--wc-accent-text);background:var(--wc-accent-soft);border-color:color-mix(in oklab,var(--wc-accent) 42%,transparent);}
.wc-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex-shrink:0;}
@container wc-shell (inline-size <= 350px){
  .wc-health{gap:4px;}
  .wc-status-pill{padding:0 7px;gap:4px;font-size:0.68rem;min-height:26px;}
  .wc-top .wc-icon-btn{width:32px;height:32px;min-width:32px;min-height:32px;}
}

.wc-icon-btn{
  flex:0 0 auto;
  width:36px;
  height:36px;
  min-width:36px;
  min-height:36px;
  border-radius:10px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
}
.wc-icon-btn:active{background:var(--wc-surface-lift);color:var(--wc-text);}

/* Toast bar */
.wc-toast{
  margin:8px 12px 0;
  padding:9px 12px;
  border-radius:12px;
  font-size:0.8rem;
  font-weight:550;
  border:1px solid var(--wc-border-strong);
  background:var(--wc-surface-lift);
  color:var(--wc-text);
  flex-shrink:0;
}
.wc-toast.ok{border-color:var(--wc-ok);background:var(--wc-ok-soft);color:var(--wc-ok);}
.wc-toast.error{border-color:var(--wc-danger);background:var(--wc-danger-soft);color:var(--wc-danger);}
.wc-toast[hidden]{display:none;}

/* Main scroll container */
.wc-body{
  flex:1 1 auto;
  overflow-y:auto;
  overflow-x:hidden;
  overscroll-behavior-y:contain;
  -webkit-overflow-scrolling:touch;
  scroll-padding-bottom:18px;
  padding:12px 12px 22px;
  display:flex;
  flex-direction:column;
  gap:10px;
  scrollbar-width:thin;
  scrollbar-color:var(--wc-border-strong) transparent;
}
.wc-body > *{width:100%;max-width:740px;margin-inline:auto;flex-shrink:0;}
.wc-list-stack{display:flex;flex-direction:column;gap:10px;flex-shrink:0;}

/* Cards — crisp hairline elevation, zero expensive blur/box-shadow */
.wc-card{
  background:linear-gradient(180deg,color-mix(in oklab,var(--wc-surface-lift) 30%,var(--wc-surface)) 0%,var(--wc-surface) 100%);
  border:1px solid var(--wc-border);
  border-radius:16px;
  padding:13px 14px;
  display:flex;
  flex-direction:column;
  gap:10px;
  flex-shrink:0;
  contain:layout style paint;
}
.wc-card.hero{
  background:
    radial-gradient(130% 100% at 100% 0%, var(--wc-accent-soft), transparent 62%),
    var(--wc-surface);
  border-color:var(--wc-border-strong);
  padding:15px 15px 14px;
}
.wc-card.warn-card{
  background:var(--wc-warn-soft);
  border-color:color-mix(in oklab,var(--wc-warn) 38%,transparent);
}
.wc-lazy{
  content-visibility:auto;
  contain-intrinsic-size:auto 132px;
}
.wc-card-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.wc-eyebrow{
  font-size:0.68rem;
  font-weight:700;
  letter-spacing:0.08em;
  text-transform:uppercase;
  color:var(--wc-text-mute);
}
.wc-card-title{
  font-size:0.9rem;
  font-weight:700;
  color:var(--wc-text);
  letter-spacing:-0.005em;
  text-wrap:balance;
}
.wc-hero-place{
  font-size:1.12rem;
  font-weight:750;
  line-height:1.25;
  letter-spacing:-0.015em;
  color:var(--wc-text);
  text-wrap:balance;
}
.wc-hero-meta{
  display:flex;
  flex-wrap:wrap;
  gap:6px 12px;
  align-items:center;
  font-size:0.79rem;
  color:var(--wc-text-dim);
}
.wc-meta-item{display:inline-flex;align-items:center;gap:4px;}
.wc-subtle{font-size:0.78rem;color:var(--wc-text-dim);text-wrap:pretty;overflow-wrap:break-word;}
.wc-mute{font-size:0.74rem;color:var(--wc-text-mute);}
.wc-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.75rem;}

/* Pills */
.wc-pill{
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:2px 8px;
  min-height:22px;
  border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:0.7rem;
  font-weight:650;
  white-space:nowrap;
  letter-spacing:0.01em;
}
button.wc-pill{cursor:pointer;}
.wc-pill.ok{color:var(--wc-ok);background:var(--wc-ok-soft);border-color:color-mix(in oklab,var(--wc-ok) 34%,transparent);}
.wc-pill.warn{color:var(--wc-warn);background:var(--wc-warn-soft);border-color:color-mix(in oklab,var(--wc-warn) 36%,transparent);}
.wc-pill.danger{color:var(--wc-danger);background:var(--wc-danger-soft);border-color:color-mix(in oklab,var(--wc-danger) 40%,transparent);}
.wc-pill.accent{color:var(--wc-accent-text);background:var(--wc-accent-soft);border-color:color-mix(in oklab,var(--wc-accent) 42%,transparent);}
.wc-pill.rar-rare{color:#7cc0ff;border-color:rgba(124,192,255,.35);background:rgba(124,192,255,.12);}
.wc-pill.rar-uncommon{color:var(--wc-ok);border-color:color-mix(in oklab,var(--wc-ok) 35%,transparent);background:var(--wc-ok-soft);}
.wc-pill.rar-epic{color:#c9a2ff;border-color:rgba(201,162,255,.35);background:rgba(201,162,255,.12);}
.wc-pill.rar-legendary,.wc-pill.rar-mythic,.wc-pill.rar-artifact{color:var(--wc-warn);border-color:color-mix(in oklab,var(--wc-warn) 42%,transparent);background:var(--wc-warn-soft);}

/* 5-step Arc Progress Stepper */
.wc-stepper{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:5px;
  padding-top:2px;
}
.wc-step{
  appearance:none;
  border:0;
  background:transparent;
  padding:6px 1px 2px;
  min-width:0;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:4px;
  cursor:pointer;
  color:var(--wc-text-mute);
  font-size:0.64rem;
  font-weight:650;
  letter-spacing:0;
  white-space:nowrap;
  position:relative;
}
.wc-step::before{
  content:"";
  width:100%;
  height:3px;
  border-radius:999px;
  background:var(--wc-border-strong);
}
.wc-step.done{color:var(--wc-text-dim);}
.wc-step.done::before{background:color-mix(in oklab,var(--wc-accent) 55%,transparent);}
.wc-step.active{color:var(--wc-accent-text);}
.wc-step.active::before{background:var(--wc-accent);}

/* Turn-0 System Readiness Rows */
.wc-ready-list{
  display:flex;
  flex-direction:column;
  border:1px solid var(--wc-border);
  border-radius:12px;
  overflow:hidden;
  background:var(--wc-surface-alt);
}
.wc-ready-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  padding:10px 12px;
  border-bottom:1px solid var(--wc-border);
}
.wc-ready-row:last-child{border-bottom:0;}
.wc-ready-left{display:flex;flex-direction:column;gap:1px;min-width:0;}
.wc-ready-label{font-size:0.82rem;font-weight:650;color:var(--wc-text);}
.wc-ready-sub{font-size:0.73rem;color:var(--wc-text-dim);}

/* Grids — container-query adaptive */
.wc-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.wc-grid-2-resp{display:grid;grid-template-columns:1fr;gap:8px;}
.wc-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
@container wc-shell (inline-size >= 400px){
  .wc-grid-2-resp{grid-template-columns:repeat(2,minmax(0,1fr));}
}
@container wc-shell (inline-size > 520px){
  .wc-grid-auto{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
}

.wc-stat-box{
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:12px;
  padding:8px 10px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.wc-stat-label{font-size:0.66rem;color:var(--wc-text-mute);text-transform:uppercase;letter-spacing:0.06em;font-weight:700;}
.wc-stat-val{font-size:0.96rem;font-weight:750;font-variant-numeric:tabular-nums;color:var(--wc-text);}
.wc-stat-sub{font-size:0.7rem;color:var(--wc-text-dim);font-variant-numeric:tabular-nums;}

/* Semantic Meter Bars with Stage Tick Marks */
.wc-bar-row{display:flex;flex-direction:column;gap:4px;}
.wc-bar-meta{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:0.76rem;color:var(--wc-text-dim);}
.wc-bar-name{font-weight:650;color:var(--wc-text);display:inline-flex;align-items:center;gap:6px;}
.wc-bar-stage{font-size:0.7rem;color:var(--wc-text-mute);font-weight:500;}
.wc-bar{
  position:relative;
  height:7px;
  border-radius:999px;
  background:var(--wc-surface-lift);
  overflow:hidden;
}
.wc-bar.ticks::after{
  content:"";
  position:absolute;
  inset:0;
  background:repeating-linear-gradient(90deg,transparent 0 calc(25% - 1px),rgba(0,0,0,.35) calc(25% - 1px) 25%);
  pointer-events:none;
}
.wc-bar-fill{
  height:100%;
  border-radius:999px;
  background:var(--wc-meter,var(--wc-accent));
}
.wc-m-bond{--wc-meter:var(--wc-bond);}
.wc-m-spark{--wc-meter:var(--wc-spark);}
.wc-m-heat{--wc-meter:var(--wc-heat);}
.wc-m-hp{--wc-meter:var(--wc-hp);}
.wc-m-sp{--wc-meter:var(--wc-sp);}
.wc-m-mp{--wc-meter:var(--wc-mp);}
.wc-m-xp{--wc-meter:var(--wc-xp);}

/* Avatars */
.wc-avatar{
  width:38px;
  height:38px;
  border-radius:12px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:800;
  font-size:0.95rem;
  color:var(--wc-text);
  background:var(--wc-surface-lift);
  border:1.5px solid var(--wc-border-strong);
  flex-shrink:0;
  position:relative;
}
.wc-avatar.present{border-color:var(--wc-ok);background:var(--wc-ok-soft);color:var(--wc-ok);}
.wc-avatar.pinned{box-shadow:inset 0 0 0 1px var(--wc-accent);}
.wc-avatar.sm{width:32px;height:32px;font-size:0.82rem;border-radius:10px;}

/* Buttons */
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
  font-size:0.84rem;
  font-weight:650;
  cursor:pointer;
}
.wc-btn:active{transform:scale(0.985);}
.wc-btn.primary{
  background:linear-gradient(180deg,var(--wc-accent) 0%,var(--wc-accent-2) 100%);
  border-color:color-mix(in oklab,var(--wc-accent) 85%,white);
  color:var(--wc-accent-ink);
}
.wc-btn.block{width:100%;}
.wc-btn.sm{min-height:36px;padding:0 10px;font-size:0.76rem;border-radius:10px;}
.wc-btn.xs{min-height:30px;padding:0 9px;font-size:0.72rem;border-radius:8px;}
.wc-btn.active{background:var(--wc-accent-soft);border-color:var(--wc-accent);color:var(--wc-accent-text);}
.wc-btn.danger{color:var(--wc-danger);border-color:color-mix(in oklab,var(--wc-danger) 40%,transparent);background:var(--wc-danger-soft);}
.wc-btn:disabled,.wc-btn[aria-busy="true"]{opacity:0.58;cursor:wait;pointer-events:none;}
.wc-btn-grow{flex:1 1 0;min-width:120px;}

.wc-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
.wc-row-between{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;}
.wc-stack{display:flex;flex-direction:column;gap:8px;}
.wc-nowrap{display:flex;gap:8px;align-items:center;}
.wc-nowrap > .wc-input{flex:1 1 auto;min-width:0;}
.wc-nowrap > .wc-btn{flex-shrink:0;}

/* Inputs (16px minimum prevents iOS/Android auto-zoom) */
.wc-search-wrap{position:relative;display:flex;align-items:center;}
.wc-search-ico{position:absolute;left:12px;color:var(--wc-text-mute);pointer-events:none;display:flex;}
.wc-input,.wc-select,.wc-textarea{
  width:100%;
  min-height:44px;
  padding:9px 12px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:1rem;
  line-height:1.35;
}
.wc-search-wrap .wc-input{padding-left:36px;}
.wc-textarea{min-height:84px;resize:vertical;font-size:0.9rem;}
.wc-input::placeholder,.wc-textarea::placeholder{color:var(--wc-text-mute);}
.wc-input:focus-visible,.wc-select:focus-visible,.wc-textarea:focus-visible,.wc-btn:focus-visible,.wc-nav-btn:focus-visible,.wc-chip:focus-visible,.wc-action-btn:focus-visible,.wc-step:focus-visible{
  outline:2px solid var(--wc-accent);
  outline-offset:2px;
}

/* Segmented controls & scrollable chips */
.wc-seg{
  display:grid;
  grid-auto-flow:column;
  grid-auto-columns:1fr;
  gap:2px;
  padding:3px;
  border-radius:12px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
}
.wc-seg-btn{
  appearance:none;
  border:0;
  background:transparent;
  color:var(--wc-text-dim);
  min-height:36px;
  padding:0 6px;
  border-radius:9px;
  font-size:0.76rem;
  font-weight:650;
  cursor:pointer;
  white-space:nowrap;
}
.wc-seg-btn.active{
  background:var(--wc-surface-lift);
  color:var(--wc-accent-text);
  border:1px solid var(--wc-border-strong);
}

.wc-chip-row{
  display:flex;
  gap:6px;
  overflow-x:auto;
  scrollbar-width:none;
  scroll-snap-type:inline proximity;
  padding-bottom:2px;
}
.wc-chip-row::-webkit-scrollbar{display:none;}
.wc-chip{
  flex:0 0 auto;
  scroll-snap-align:start;
  min-height:36px;
  padding:0 12px;
  border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:0.78rem;
  font-weight:650;
  display:inline-flex;
  align-items:center;
  gap:5px;
  cursor:pointer;
  white-space:nowrap;
}
.wc-chip.active{
  background:var(--wc-accent-soft);
  color:var(--wc-accent-text);
  border-color:var(--wc-accent);
}
.wc-chip-count{
  font-size:0.68rem;
  color:var(--wc-text-mute);
  font-variant-numeric:tabular-nums;
}
.wc-chip.active .wc-chip-count{color:var(--wc-accent-text);}

/* Action Choice Cards (upgraded narrative CYOA tiles) */
.wc-action-btn{
  width:100%;
  text-align:left;
  padding:11px 12px 11px 14px;
  min-height:48px;
  border-radius:14px;
  border:1px solid color-mix(in oklab,var(--wc-k,var(--wc-accent)) 22%,var(--wc-border));
  border-left:3.5px solid var(--wc-k,var(--wc-accent));
  background:linear-gradient(110deg,color-mix(in oklab,var(--wc-k,var(--wc-accent)) 8%,var(--wc-surface-alt)) 0%,var(--wc-surface-alt) 58%);
  color:var(--wc-text);
  cursor:pointer;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.wc-action-btn:active{background:var(--wc-surface-lift);transform:scale(0.988);}
.wc-action-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}
.wc-action-meta{display:flex;flex-wrap:wrap;gap:5px;align-items:center;font-size:0.72rem;color:var(--wc-text-dim);min-width:0;}
.wc-action-kind{
  display:inline-flex;
  align-items:center;
  padding:2px 8px;
  border-radius:999px;
  font-size:0.68rem;
  font-weight:750;
  text-transform:uppercase;
  letter-spacing:0.05em;
  color:var(--wc-k,var(--wc-accent-text));
  background:color-mix(in oklab,var(--wc-k,var(--wc-accent)) 16%,transparent);
  border:1px solid color-mix(in oklab,var(--wc-k,var(--wc-accent)) 36%,transparent);
}
.wc-action-ctx{font-size:0.72rem;color:var(--wc-text-mute);font-weight:500;}
.wc-action-go{font-size:1.1rem;line-height:1;color:var(--wc-text-mute);flex-shrink:0;}
.wc-action-text{font-size:0.87rem;line-height:1.42;color:var(--wc-text);text-wrap:pretty;}
.wc-act-em{font-style:italic;color:var(--wc-text-dim);}
.wc-act-q{color:var(--wc-text);font-weight:550;}
.wc-heat-dots{display:inline-flex;gap:2px;margin-left:3px;align-items:center;}
.wc-heat-dot{width:5px;height:5px;border-radius:50%;background:color-mix(in oklab,var(--wc-warn) 28%,transparent);}
.wc-heat-dot.on{background:var(--wc-warn);}
.wc-action-foot{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding-top:6px;
  border-top:1px dashed color-mix(in oklab,var(--wc-border-strong) 75%,transparent);
  font-size:0.74rem;
  color:var(--wc-text-dim);
}
.wc-k-careful{--wc-k:#45d093;}
.wc-k-investigate{--wc-k:#69a9f5;}
.wc-k-social{--wc-k:#e8a34c;}
.wc-k-action{--wc-k:#f07167;}
.wc-k-intimate{--wc-k:#f179ab;}
.wc-k-wild{--wc-k:#a88af5;}
.wc-k-phone{--wc-k:#34b89a;}
.wc-k-discord{--wc-k:#7289da;}
.wc-k-twitter{--wc-k:#55acee;}

/* Spoiler box */
.wc-spoiler{
  padding:9px 11px;
  border-radius:12px;
  background:var(--wc-surface-alt);
  border:1px dashed var(--wc-border-strong);
  font-size:0.8rem;
  display:flex;
  flex-direction:column;
  gap:6px;
}

/* Preformatted doc/prop box (strictly escaped inert text) */
.wc-pre{
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:12px;
  padding:10px 12px;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:0.75rem;
  line-height:1.45;
  margin:0;
  color:var(--wc-text-dim);
}

/* Timeline vertical rail */
.wc-timeline{
  display:flex;
  flex-direction:column;
  position:relative;
  padding-left:18px;
}
.wc-timeline::before{
  content:"";
  position:absolute;
  left:5px;
  top:8px;
  bottom:8px;
  width:2px;
  background:var(--wc-border-strong);
  border-radius:2px;
}
.wc-tl-item{position:relative;padding:0 0 12px;}
.wc-tl-item:last-child{padding-bottom:0;}
.wc-tl-item::before{
  content:"";
  position:absolute;
  left:-17px;
  top:5px;
  width:10px;
  height:10px;
  border-radius:50%;
  background:var(--wc-surface-lift);
  border:2px solid var(--wc-accent);
}
.wc-tl-item.timeskip::before{background:var(--wc-warn);border-color:var(--wc-warn);}

/* Accordion / Details */
.wc-details{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  border-radius:16px;
  flex-shrink:0;
  overflow:visible;
}
.wc-details > summary{
  list-style:none;
  padding:13px 14px;
  min-height:48px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  font-weight:700;
  font-size:0.88rem;
  cursor:pointer;
  color:var(--wc-text);
  border-radius:16px;
}
.wc-details[open] > summary{border-radius:16px 16px 0 0;}
.wc-details > summary::-webkit-details-marker{display:none;}
.wc-details > summary > span:first-child{min-width:0;flex:1 1 auto;}
.wc-details > summary > span.wc-row{flex-wrap:nowrap;flex-shrink:0;gap:6px;}
.wc-details-chev{display:flex;color:var(--wc-text-mute);transform:rotate(0deg);flex-shrink:0;}
.wc-details[open] > summary .wc-details-chev{transform:rotate(180deg);}
.wc-details-body{
  padding:12px 14px 14px;
  border-top:1px solid var(--wc-border);
  display:flex;
  flex-direction:column;
  gap:10px;
}

/* Tactile iOS-style switch */
.wc-switch{
  appearance:none;
  -webkit-appearance:none;
  width:44px;
  height:26px;
  min-width:44px;
  border-radius:999px;
  background:var(--wc-surface-lift);
  border:1px solid var(--wc-border-strong);
  position:relative;
  cursor:pointer;
  margin:0;
  flex-shrink:0;
}
.wc-switch::after{
  content:"";
  position:absolute;
  top:2px;
  left:2px;
  width:20px;
  height:20px;
  border-radius:50%;
  background:var(--wc-text-dim);
}
.wc-switch:checked{background:var(--wc-accent);border-color:var(--wc-accent);}
.wc-switch:checked::after{left:20px;background:var(--wc-accent-ink);}

/* Visual 3x3 Theme Swatches (never clip text at 320-360px) */
.wc-swatch-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}
@container wc-shell (inline-size < 330px){
  .wc-swatch-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
}
.wc-swatch{
  min-height:44px;
  min-width:0;
  border-radius:11px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:0.74rem;
  font-weight:650;
  display:flex;
  align-items:center;
  gap:6px;
  padding:0 7px;
  cursor:pointer;
  white-space:nowrap;
  overflow:hidden;
}
.wc-swatch.active{border-color:var(--wc-accent);background:var(--wc-accent-soft);color:var(--wc-accent-text);}
.wc-swatch-chip{
  width:16px;
  height:16px;
  border-radius:5px;
  display:flex;
  align-items:flex-end;
  justify-content:flex-end;
  padding:2px;
  border:1px solid rgba(128,128,128,.35);
  flex-shrink:0;
}
.wc-swatch-dot{width:6px;height:6px;border-radius:50%;}

/* 2x2 Home Layout preset picker so long names never overflow */
.wc-seg-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:6px;
}

/* Item row inside cards */
.wc-var-item{
  padding:10px 11px;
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
  min-height:42px;
  font-size:0.84rem;
}

/* Sticky sub-header inside Cast/Codex */
.wc-sticky-tools{
  position:sticky;
  top:-12px;
  z-index:2;
  padding:12px 0 8px;
  margin-top:-12px;
  background:var(--wc-bg);
  display:flex;
  flex-direction:column;
  gap:8px;
  border-bottom:1px solid var(--wc-border);
}

/* Empty state */
.wc-empty{
  padding:18px 12px;
  text-align:center;
  display:flex;
  flex-direction:column;
  gap:8px;
  align-items:center;
  color:var(--wc-text-dim);
}

/* Bottom Navigation Bar (fixed to shell bottom, safe-area aware) */
.wc-nav{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  border-top:1px solid var(--wc-border);
  background:var(--wc-surface);
  flex-shrink:0;
  padding:4px 4px max(6px, env(safe-area-inset-bottom, 0px));
  gap:2px;
}
.wc-nav-btn{
  appearance:none;
  background:transparent;
  border:0;
  color:var(--wc-text-mute);
  min-height:52px;
  border-radius:12px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:3px;
  font-size:0.68rem;
  font-weight:650;
  cursor:pointer;
  position:relative;
}
.wc-nav-btn[aria-selected="true"],.wc-nav-btn.active{
  color:var(--wc-accent-text);
  background:var(--wc-accent-soft);
}
.wc-nav-btn[aria-selected="true"]::before,.wc-nav-btn.active::before{
  content:"";
  position:absolute;
  top:0;
  left:50%;
  transform:translateX(-50%);
  width:28px;
  height:3px;
  background:var(--wc-accent);
  border-radius:0 0 3px 3px;
}
.wc-badge{
  position:absolute;
  top:4px;
  left:calc(50% + 4px);
  min-width:16px;
  height:16px;
  padding:0 4px;
  border-radius:999px;
  background:var(--wc-accent);
  color:var(--wc-accent-ink);
  font-size:0.6rem;
  font-weight:750;
  line-height:16px;
  text-align:center;
  font-variant-numeric:tabular-nums;
}

/* Smooth lightweight transitions only when user allows motion */
@media (prefers-reduced-motion: no-preference){
  .wc-btn,.wc-chip,.wc-nav-btn,.wc-action-btn,.wc-swatch,.wc-details-chev,.wc-switch::after,.wc-switch{
    transition:background .15s ease,border-color .15s ease,color .15s ease,transform .12s ease,left .14s ease;
  }
  .wc-bar-fill{transition:width .24s ease;}
}

/* Forced colors (Windows High Contrast) */
@media (forced-colors: active){
  .wc-card,.wc-btn,.wc-chip,.wc-status-pill,.wc-nav-btn.active{border:1px solid CanvasText;}
  .wc-nav-btn.active::before{border-block-start-color:Highlight;}
}
`;
}

// src/v4/ui/themes.ts
var DARK_METERS = {
  bond: "#45d093",
  spark: "#f179ab",
  heat: "#f59256",
  hp: "#ef6468",
  sp: "#eab54c",
  mp: "#69a9f5",
  xp: "#a88af5"
};
var LIGHT_METERS = {
  bond: "#167a50",
  spark: "#b0326a",
  heat: "#b85116",
  hp: "#b42b38",
  sp: "#9a6608",
  mp: "#1f5fb4",
  xp: "#5a3ca8"
};
var THEME_PALETTES = {
  crimson: {
    id: "crimson",
    label: "Crimson",
    scheme: "dark",
    bg: "#120a0d",
    bgGlow: "rgba(196, 62, 92, 0.14)",
    surface: "#1a1014",
    surfaceAlt: "#23151b",
    surfaceLift: "#2c1b22",
    border: "rgba(244, 166, 184, 0.13)",
    borderStrong: "rgba(244, 166, 184, 0.28)",
    text: "#f9eff2",
    textDim: "#c9adb5",
    textMute: "#9b7e87",
    accent: "#d94f6e",
    accent2: "#b63a57",
    accentSoft: "rgba(217, 79, 110, 0.16)",
    accentText: "#ffd1dc",
    accentInk: "#ffffff",
    ok: "#4cd495",
    okSoft: "rgba(76, 212, 149, 0.14)",
    warn: "#f0b454",
    warnSoft: "rgba(240, 180, 84, 0.14)",
    danger: "#f26b6e",
    dangerSoft: "rgba(242, 107, 110, 0.15)",
    ...DARK_METERS
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    scheme: "dark",
    bg: "#0b0c0f",
    bgGlow: "rgba(160, 174, 198, 0.1)",
    surface: "#13151a",
    surfaceAlt: "#1b1e25",
    surfaceLift: "#232730",
    border: "rgba(255, 255, 255, 0.1)",
    borderStrong: "rgba(255, 255, 255, 0.24)",
    text: "#f2f4f8",
    textDim: "#b3bac7",
    textMute: "#858d9d",
    accent: "#a5b1c6",
    accent2: "#7c889e",
    accentSoft: "rgba(165, 177, 198, 0.15)",
    accentText: "#e6ebf4",
    accentInk: "#0e1014",
    ok: "#4cd495",
    okSoft: "rgba(76, 212, 149, 0.14)",
    warn: "#f0b454",
    warnSoft: "rgba(240, 180, 84, 0.14)",
    danger: "#f26b6e",
    dangerSoft: "rgba(242, 107, 110, 0.15)",
    ...DARK_METERS
  },
  amber: {
    id: "amber",
    label: "Amber",
    scheme: "dark",
    bg: "#120e08",
    bgGlow: "rgba(217, 147, 53, 0.14)",
    surface: "#1a140d",
    surfaceAlt: "#241c12",
    surfaceLift: "#2e2417",
    border: "rgba(240, 192, 112, 0.14)",
    borderStrong: "rgba(240, 192, 112, 0.3)",
    text: "#faf3e8",
    textDim: "#ceb99b",
    textMute: "#9f8a6e",
    accent: "#dc9536",
    accent2: "#b67420",
    accentSoft: "rgba(220, 149, 54, 0.16)",
    accentText: "#ffe3b8",
    accentInk: "#171005",
    ok: "#55d194",
    okSoft: "rgba(85, 209, 148, 0.14)",
    warn: "#f2bf57",
    warnSoft: "rgba(242, 191, 87, 0.15)",
    danger: "#f07167",
    dangerSoft: "rgba(240, 113, 103, 0.15)",
    ...DARK_METERS
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    scheme: "dark",
    bg: "#09110e",
    bgGlow: "rgba(56, 178, 122, 0.13)",
    surface: "#101b16",
    surfaceAlt: "#16251f",
    surfaceLift: "#1d3028",
    border: "rgba(116, 218, 170, 0.13)",
    borderStrong: "rgba(116, 218, 170, 0.28)",
    text: "#eef8f3",
    textDim: "#a8c9b8",
    textMute: "#7a9b8b",
    accent: "#3cb37c",
    accent2: "#288b5e",
    accentSoft: "rgba(60, 179, 124, 0.16)",
    accentText: "#c2f2db",
    accentInk: "#07140e",
    ok: "#55d89a",
    okSoft: "rgba(85, 216, 154, 0.15)",
    warn: "#ebb553",
    warnSoft: "rgba(235, 181, 83, 0.14)",
    danger: "#f06f70",
    dangerSoft: "rgba(240, 111, 112, 0.15)",
    ...DARK_METERS
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt",
    scheme: "dark",
    bg: "#090e16",
    bgGlow: "rgba(78, 139, 230, 0.14)",
    surface: "#101825",
    surfaceAlt: "#162133",
    surfaceLift: "#1e2c42",
    border: "rgba(140, 184, 248, 0.14)",
    borderStrong: "rgba(140, 184, 248, 0.28)",
    text: "#eff4fc",
    textDim: "#a9bddb",
    textMute: "#7d92b1",
    accent: "#5291ed",
    accent2: "#336cc4",
    accentSoft: "rgba(82, 145, 237, 0.16)",
    accentText: "#cce0ff",
    accentInk: "#071122",
    ok: "#4cd495",
    okSoft: "rgba(76, 212, 149, 0.14)",
    warn: "#efb553",
    warnSoft: "rgba(239, 181, 83, 0.14)",
    danger: "#f27070",
    dangerSoft: "rgba(242, 112, 112, 0.15)",
    ...DARK_METERS
  },
  violet: {
    id: "violet",
    label: "Violet",
    scheme: "dark",
    bg: "#0e0a14",
    bgGlow: "rgba(154, 110, 227, 0.14)",
    surface: "#161121",
    surfaceAlt: "#1f182e",
    surfaceLift: "#29203b",
    border: "rgba(196, 166, 250, 0.14)",
    borderStrong: "rgba(196, 166, 250, 0.28)",
    text: "#f4f0fc",
    textDim: "#c1b0db",
    textMute: "#9180ad",
    accent: "#9f74e8",
    accent2: "#7d51c9",
    accentSoft: "rgba(159, 116, 232, 0.16)",
    accentText: "#e3d4ff",
    accentInk: "#ffffff",
    ok: "#4cd495",
    okSoft: "rgba(76, 212, 149, 0.14)",
    warn: "#efb553",
    warnSoft: "rgba(239, 181, 83, 0.14)",
    danger: "#f26e80",
    dangerSoft: "rgba(242, 110, 128, 0.15)",
    ...DARK_METERS
  },
  rose: {
    id: "rose",
    label: "Rose",
    scheme: "dark",
    bg: "#140a10",
    bgGlow: "rgba(223, 111, 158, 0.14)",
    surface: "#1d1018",
    surfaceAlt: "#271620",
    surfaceLift: "#321d2a",
    border: "rgba(248, 174, 206, 0.14)",
    borderStrong: "rgba(248, 174, 206, 0.28)",
    text: "#fbf0f5",
    textDim: "#d0adb9",
    textMute: "#9f7c8a",
    accent: "#e36d9e",
    accent2: "#bd4a7b",
    accentSoft: "rgba(227, 109, 158, 0.16)",
    accentText: "#ffd4e7",
    accentInk: "#1d0610",
    ok: "#50d295",
    okSoft: "rgba(80, 210, 149, 0.14)",
    warn: "#f0b657",
    warnSoft: "rgba(240, 182, 87, 0.14)",
    danger: "#f26b6e",
    dangerSoft: "rgba(242, 107, 110, 0.15)",
    ...DARK_METERS
  },
  slate: {
    id: "slate",
    label: "Slate",
    scheme: "dark",
    bg: "#0b1015",
    bgGlow: "rgba(111, 150, 184, 0.13)",
    surface: "#121a22",
    surfaceAlt: "#1a2530",
    surfaceLift: "#22303e",
    border: "rgba(166, 192, 214, 0.14)",
    borderStrong: "rgba(166, 192, 214, 0.28)",
    text: "#eff4f8",
    textDim: "#a7bacb",
    textMute: "#7b8f9f",
    accent: "#709cc2",
    accent2: "#4d789e",
    accentSoft: "rgba(112, 156, 194, 0.17)",
    accentText: "#d3e8f9",
    accentInk: "#071018",
    ok: "#50d093",
    okSoft: "rgba(80, 208, 147, 0.14)",
    warn: "#ebb553",
    warnSoft: "rgba(235, 181, 83, 0.14)",
    danger: "#f0706c",
    dangerSoft: "rgba(240, 112, 108, 0.15)",
    ...DARK_METERS
  },
  ivory: {
    id: "ivory",
    label: "Ivory",
    scheme: "light",
    bg: "#f4efe8",
    bgGlow: "rgba(166, 58, 82, 0.08)",
    surface: "#ffffff",
    surfaceAlt: "#f0eae1",
    surfaceLift: "#e6dfd4",
    border: "rgba(74, 48, 52, 0.14)",
    borderStrong: "rgba(74, 48, 52, 0.28)",
    text: "#221619",
    textDim: "#5d494e",
    textMute: "#7e696f",
    accent: "#a8324d",
    accent2: "#832238",
    accentSoft: "rgba(168, 50, 77, 0.1)",
    accentText: "#7a1d33",
    accentInk: "#ffffff",
    ok: "#157347",
    okSoft: "rgba(21, 115, 71, 0.1)",
    warn: "#935a08",
    warnSoft: "rgba(147, 90, 8, 0.11)",
    danger: "#a8242b",
    dangerSoft: "rgba(168, 36, 43, 0.1)",
    ...LIGHT_METERS
  }
};
function themeStyleVars(theme) {
  const p = THEME_PALETTES[theme] ?? THEME_PALETTES.crimson;
  return [
    `color-scheme:${p.scheme}`,
    `--wc-bg:${p.bg}`,
    `--wc-bg-glow:${p.bgGlow}`,
    `--wc-surface:${p.surface}`,
    `--wc-surface-alt:${p.surfaceAlt}`,
    `--wc-surface-lift:${p.surfaceLift}`,
    `--wc-border:${p.border}`,
    `--wc-border-strong:${p.borderStrong}`,
    `--wc-text:${p.text}`,
    `--wc-text-dim:${p.textDim}`,
    `--wc-text-mute:${p.textMute}`,
    `--wc-accent:${p.accent}`,
    `--wc-accent-2:${p.accent2}`,
    `--wc-accent-soft:${p.accentSoft}`,
    `--wc-accent-text:${p.accentText}`,
    `--wc-accent-ink:${p.accentInk}`,
    `--wc-ok:${p.ok}`,
    `--wc-ok-soft:${p.okSoft}`,
    `--wc-warn:${p.warn}`,
    `--wc-warn-soft:${p.warnSoft}`,
    `--wc-danger:${p.danger}`,
    `--wc-danger-soft:${p.dangerSoft}`,
    `--wc-bond:${p.bond}`,
    `--wc-spark:${p.spark}`,
    `--wc-heat:${p.heat}`,
    `--wc-hp:${p.hp}`,
    `--wc-sp:${p.sp}`,
    `--wc-mp:${p.mp}`,
    `--wc-xp:${p.xp}`
  ].join(";");
}

// src/v4/parsers/mechanics.ts
function attributeModifier(score) {
  if (!Number.isSafeInteger(score) || score < 1) {
    return null;
  }
  if (score <= 2)
    return -2;
  if (score <= 4)
    return -1;
  if (score <= 6)
    return 0;
  if (score <= 8)
    return 1;
  if (score <= 10)
    return 2;
  if (score <= 12)
    return 3;
  if (score <= 14)
    return 4;
  if (score <= 16)
    return 5;
  return 6;
}

// src/v4/ui/views.ts
var ARC_ORDER = ["Setup", "Escalation", "Complication", "Crisis", "Resolution"];
var ARC_SHORT = {
  Setup: "Setup",
  Escalation: "Rising",
  Complication: "Twist",
  Crisis: "Crisis",
  Resolution: "Resolve"
};
var PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"];
var HOME_CARD_LABELS = {
  scene: "Scene & Arc",
  turn_changes: "Turn Changes",
  actions: "Action Center",
  cast: "In Scene & Pinned",
  rpg: "RPG Vitals",
  quests: "Quest Deadlines",
  events: "Active Timers"
};
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function formatActionText(raw) {
  let safe = esc(raw);
  safe = safe.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*([^*\n]+)\*/g, `<em class="wc-act-em">$1</em>`);
  safe = safe.replace(/&quot;((?:(?!&quot;)[^\n]){1,360})&quot;/g, `<span class="wc-act-q">“$1”</span>`);
  return safe;
}
function initialChar(name) {
  const ch = name.trim().charAt(0);
  return ch ? ch.toUpperCase() : "?";
}
function meterBar(label, value, max, cls, stage = "", ticks = false) {
  const known = value !== null && value !== undefined;
  const pct = known && max > 0 ? Math.max(0, Math.min(100, Math.round(value / max * 100))) : 0;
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
function arcStepper(currentArc) {
  const idx = Math.max(0, ARC_ORDER.findIndex((a) => a.toLowerCase() === (currentArc ?? "Setup").toLowerCase()));
  return `
    <div class="wc-stepper" role="group" aria-label="Story arc">
      ${ARC_ORDER.map((arc, i) => {
    const cls = i < idx ? "done" : i === idx ? "active" : "";
    return `<button class="wc-step ${cls}" data-action="set_world_arc_btn" data-arc="${arc}" type="button" aria-pressed="${i === idx ? "true" : "false"}">${ARC_SHORT[arc]}</button>`;
  }).join("")}
    </div>
  `;
}
function rarityClass(rarity) {
  const r = (rarity ?? "").toLowerCase();
  if (r === "uncommon")
    return "rar-uncommon";
  if (r === "rare")
    return "rar-rare";
  if (r === "epic")
    return "rar-epic";
  if (r === "legendary" || r === "mythic" || r === "artifact" || r === "unique")
    return "rar-legendary";
  return "";
}
function resolveActiveDecisionInfo(state) {
  const catalog = state.decisionCatalog ?? {
    supported: false,
    connections: [],
    modelsSupported: false,
    modelsConnectionId: "",
    models: [],
    error: null,
    modelsError: null
  };
  const cfgId = state.config.decisionConnectionId.trim();
  const defaultConn = catalog.connections.find((c) => c.isDefault) ?? null;
  const selectedConn = cfgId ? catalog.connections.find((c) => c.id === cfgId) ?? null : null;
  const effectiveConn = selectedConn ?? defaultConn ?? catalog.connections[0] ?? null;
  const savedConnMissing = Boolean(cfgId && catalog.connections.length > 0 && !selectedConn);
  const modelsForActive = effectiveConn && catalog.modelsConnectionId === effectiveConn.id ? catalog.models : cfgId && catalog.modelsConnectionId === cfgId ? catalog.models : [];
  return { defaultConn, selectedConn, effectiveConn, savedConnMissing, modelsForActive };
}
function renderDecisionSetup(state, ui) {
  const cfg = state.config;
  const busy = (id) => ui.busyActions.has(id) ? ` disabled aria-busy="true"` : "";
  const catalog = state.decisionCatalog ?? {
    supported: false,
    connections: [],
    modelsSupported: false,
    modelsConnectionId: "",
    models: [],
    error: null,
    modelsError: null
  };
  const { defaultConn, selectedConn, effectiveConn, savedConnMissing, modelsForActive } = resolveActiveDecisionInfo(state);
  const showManualConn = !catalog.supported || catalog.connections.length === 0 || savedConnMissing || Boolean(catalog.error);
  const customModelMissing = Boolean(cfg.decisionModel && modelsForActive.length > 0 && !modelsForActive.some((m) => m.id === cfg.decisionModel));
  let connHint = "";
  if (!state.capabilities.decisions) {
    connHint = "Host Decisions API is unavailable — Companion runs in deterministic mode.";
  } else if (catalog.error) {
    connHint = `Connection listing error: ${catalog.error}`;
  } else if (selectedConn) {
    const parts = [selectedConn.provider];
    if (selectedConn.model)
      parts.push(selectedConn.model);
    if (selectedConn.hasApiKey === false)
      parts.push("no API key");
    else if (selectedConn.hasApiKey === true)
      parts.push("key set");
    connHint = `Using: ${parts.join(" · ")}`;
  } else if (savedConnMissing) {
    connHint = `Saved connection ID "${cfg.decisionConnectionId}" was not found in Lumiverse — pick another or keep override.`;
  } else if (defaultConn) {
    const parts = [defaultConn.provider];
    if (defaultConn.model)
      parts.push(defaultConn.model);
    if (defaultConn.hasApiKey === false)
      parts.push("no API key");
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
        ${catalog.connections.map((c) => {
    const meta = [c.provider, c.model].filter(Boolean).join(" · ");
    const flags = `${c.isDefault ? " ★" : ""}${c.hasApiKey === false ? " · no key" : ""}`;
    return `<option value="${esc(c.id)}"${cfg.decisionConnectionId === c.id ? " selected" : ""}>${esc(c.name)}${meta ? ` (${esc(meta)})` : ""}${flags}</option>`;
  }).join("")}
        ${savedConnMissing ? `<option value="${esc(cfg.decisionConnectionId)}" selected>${esc(cfg.decisionConnectionId)} (saved override)</option>` : ""}
      </select>
      <div class="wc-mute">${esc(connHint)}</div>
      ${showManualConn ? `<div class="wc-nowrap" style="margin-top:2px">
               <input class="wc-input" id="wc-decision-conn-input" type="text" placeholder="Manual Connection ID (blank = default)" value="${esc(cfg.decisionConnectionId)}" aria-label="Manual Decision Connection ID" />
               <button class="wc-btn sm" data-action="save_decision_conn_id" type="button">Save</button>
             </div>` : ""}
    </div>

    <div class="wc-var-item">
      <div class="wc-row-between">
        <strong style="font-size:0.82rem">Model</strong>
        ${catalog.modelsSupported && (effectiveConn || cfg.decisionConnectionId) ? `<button class="wc-btn xs" data-action="refresh_decision_models" type="button"${busy("refresh_decision_models")}>${ICONS.refresh} Models</button>` : ""}
      </div>
      ${modelsForActive.length > 0 ? `<select class="wc-select" data-action="set_decision_model" aria-label="Decision model">
               <option value=""${!cfg.decisionModel ? " selected" : ""}>Connection default${effectiveConn?.model ? ` (${esc(effectiveConn.model)})` : ""}</option>
               ${modelsForActive.map((m) => `<option value="${esc(m.id)}"${cfg.decisionModel === m.id ? " selected" : ""}>${esc(m.label || m.id)}</option>`).join("")}
               ${customModelMissing ? `<option value="${esc(cfg.decisionModel)}" selected>${esc(cfg.decisionModel)} (custom)</option>` : ""}
             </select>` : ""}
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-decision-model-input" type="text" placeholder="${effectiveConn?.model ? `Default: ${esc(effectiveConn.model)}` : "Custom model ID (blank = default)"}" value="${esc(cfg.decisionModel)}" aria-label="Decision model override" />
        <button class="wc-btn sm" data-action="save_decision_model_id" type="button">Save</button>
        ${cfg.decisionModel ? `<button class="wc-btn sm" data-action="clear_decision_model_id" type="button">Clear</button>` : ""}
      </div>
      ${catalog.modelsError ? `<div class="wc-mute">Could not load models: ${esc(catalog.modelsError)}</div>` : modelsForActive.length === 0 ? `<div class="wc-mute">${effectiveConn?.model ? `Default model: ${esc(effectiveConn.model)}. Leave blank to use it, or enter an override.` : "Leave blank to use the connection's default model, or enter a model ID."}</div>` : `<div class="wc-mute wc-num">${modelsForActive.length} model(s) loaded for ${esc(effectiveConn?.name ?? catalog.modelsConnectionId)}.</div>`}
    </div>
  `;
}
function presetErrorHint(error) {
  if (!error)
    return "No preset bound to this chat";
  if (error === "NO_ACTIVE_PRESET")
    return "No preset linked to this chat";
  if (error === "PRESETS_API_UNAVAILABLE")
    return "Host Presets API unavailable";
  if (error === "PRESET_NOT_FOUND")
    return "Preset ID not found";
  if (/userid/i.test(error))
    return "Waiting for Lumiverse user context (tap Sync)";
  return error;
}
function renderHeader(state) {
  if (!state) {
    return `<div class="wc-health"><span class="wc-status-pill"><span class="wc-dot"></span>Connecting…</span></div>`;
  }
  const turn = state.publicView.turn;
  const presetLabel = state.preset.presetId ? state.preset.hasNpcLives ? `Weft ${esc(state.preset.versionHint ?? "1.4.1")}` : state.preset.isWeft ? `Weft ${esc(state.preset.versionHint ?? "")}`.trim() : "Non-Weft" : "No preset";
  const presetCls = state.preset.isWeft ? "ok" : "warn";
  const aiActive = state.config.decisionProfile !== "deterministic" && state.capabilities.decisions;
  const aiLabel = state.config.decisionProfile === "deterministic" ? "Det." : aiActive ? `${state.config.decisionProfile[0].toUpperCase()}${state.config.decisionProfile.slice(1)}` : "No AI";
  const aiCls = aiActive ? "accent" : state.config.decisionProfile === "deterministic" ? "" : "warn";
  const conflictCount = state.conflicts.conflicts.filter((c) => c.severity === "conflict").length;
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
        <button class="wc-nav-btn${active === item.id ? " active" : ""}" data-nav="${item.id}" type="button" aria-label="${item.label}" aria-selected="${active === item.id ? "true" : "false"}">
          ${item.icon}
          <span>${item.label}</span>
          ${item.badge > 0 ? `<span class="wc-badge">${item.badge > 99 ? "99+" : item.badge}</span>` : ""}
        </button>
      `).join("");
}
function renderHome(state) {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const cards = {};
  cards.scene = isEmpty ? `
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
            <span class="wc-pill ${state.preset.isWeft ? "ok" : "warn"}">${state.preset.isWeft ? state.preset.hasNpcLives ? "v1.4.1" : "Weft" : state.preset.presetId ? "Other" : "Unlinked"}</span>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Decision Director</span>
              <span class="wc-ready-sub">${(() => {
    if (!state.capabilities.decisions)
      return "Disconnected — deterministic mode";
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
        ${state.capabilities.chat && state.chatId !== "__preview__" ? `<div class="wc-row" style="justify-content:center">
                 <button class="wc-btn xs" data-action="recover_chat" data-mode="quick" type="button">Quick (4)</button>
                 <button class="wc-btn xs" data-action="recover_chat" data-mode="recent" type="button">Recent (12)</button>
                 <button class="wc-btn xs" data-action="migrate_v3" type="button">Migrate v3</button>
               </div>` : ""}
      </div>
    ` : `
      <div class="wc-card hero">
        <div class="wc-card-head">
          <span class="wc-eyebrow">${esc(pv.world.phase ?? "Scene")}</span>
          <span class="wc-pill accent">${esc(pv.world.arc ?? "Setup")}</span>
        </div>
        <div class="wc-hero-place">${esc(pv.world.place ?? "Current Scene")}</div>
        <div class="wc-hero-meta">
          <span class="wc-meta-item wc-num">${ICONS.clock} ${esc(pv.world.clock ?? "No clock")}</span>
          ${pv.world.weather || pv.world.temperatureC !== null ? `<span class="wc-meta-item">${ICONS.mapPin} ${esc(pv.world.weather ? /\d\s*°?\s*c\b/i.test(pv.world.weather) || pv.world.temperatureC === null ? pv.world.weather : `${pv.world.weather} · ${pv.world.temperatureC}°C` : `${pv.world.temperatureC}°C`)}</span>` : ""}
        </div>
        ${arcStepper(pv.world.arc)}
      </div>
    `;
  const queue = state.directorQueue ?? [];
  const activeFlags = state.auditFlags.filter((f) => !f.dismissed).slice(0, 4);
  const flagsHtml = activeFlags.length ? `<div class="wc-card warn-card">
         <div class="wc-card-head">
           <span class="wc-card-title" style="display:inline-flex;align-items:center;gap:6px">${ICONS.alert} Quality Alerts</span>
           <span class="wc-pill warn wc-num">${activeFlags.length}</span>
         </div>
         <div class="wc-stack">
           ${activeFlags.map((f) => {
    const fixArmed = queue.some((n) => n.sourceFlagId === f.id);
    return `<div class="wc-stack" style="gap:6px;padding:9px 10px;border-radius:10px;background:var(--wc-surface);border:1px solid var(--wc-border)">
                 <div style="min-width:0">
                   <div style="font-size:0.8rem;font-weight:650">${esc(f.message)}</div>
                   <div class="wc-mute wc-num">T${esc(f.turn)} · ${esc(f.kind)}${f.confidence !== null ? ` · ${(f.confidence * 100).toFixed(0)}%` : ""}</div>
                   ${f.excerpt ? `<div class="wc-mute" style="margin-top:4px;padding:4px 8px;border-left:2px solid var(--wc-warn);font-style:italic;word-break:break-word">&ldquo;${esc(f.excerpt)}&rdquo;</div>` : ""}
                 </div>
                 <div class="wc-row" style="justify-content:flex-end;gap:6px">
                   ${fixArmed ? `<span class="wc-pill ok">Fix armed</span>` : `<button class="wc-btn xs primary" data-action="queue_audit_fix" data-id="${esc(f.id)}" type="button">Fix on Next Regen</button>`}
                   <button class="wc-btn xs" data-action="dismiss_flag" data-id="${esc(f.id)}" type="button">Dismiss</button>
                 </div>
               </div>`;
  }).join("")}
         </div>
       </div>` : "";
  const ch = pv.lastTurnChanges;
  cards.turn_changes = ch ? `<div class="wc-card">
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
       </div>` : "";
  const actions = pv.latestActions;
  cards.actions = actions.length ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-card-title">Action Center</span>
           <span class="wc-pill wc-num">${actions.length} · ${esc(state.config.composerSendMode)}</span>
         </div>
         <div class="wc-stack">
           ${actions.map((a) => {
    const kindKey = a.source === "story" ? (a.kind ?? "careful").toLowerCase() : a.source;
    const modLabel = a.modifier !== null ? `${a.modifier >= 0 ? "+" : ""}${a.modifier}` : null;
    const heatDots = a.heat && Number.isFinite(Number(a.heat)) && Number(a.heat) > 0 ? `<span class="wc-heat-dots" aria-hidden="true">${[1, 2, 3].map((i) => `<span class="wc-heat-dot${i <= Number(a.heat) ? " on" : ""}"></span>`).join("")}</span>` : "";
    return `<button class="wc-action-btn wc-k-${esc(kindKey)}" data-action="tap_choice" data-id="${esc(a.id)}" type="button">
                 <div class="wc-action-head">
                   <div class="wc-action-meta">
                     <span class="wc-action-kind">${esc(a.source === "story" ? a.kind ?? "choice" : a.source)}</span>
                     ${a.context ? `<span class="wc-action-ctx">${esc(a.context)}</span>` : ""}
                     ${modLabel ? `<span class="wc-pill accent wc-num">${ICONS.dice} DC12 ${esc(modLabel)}</span>` : ""}
                     ${a.heat ? `<span class="wc-pill warn wc-num">${ICONS.flame} ${esc(a.heat)}${heatDots}</span>` : ""}
                   </div>
                   <span class="wc-action-go" aria-hidden="true">›</span>
                 </div>
                 <div class="wc-action-text">${formatActionText(a.text)}</div>
                 ${a.stakes || a.requirement ? `<div class="wc-action-foot">${a.stakes ? `<span>${esc(a.stakes)}</span>` : ""}${a.requirement ? `<span class="wc-pill">Req: ${esc(a.requirement)}</span>` : ""}</div>` : ""}
               </button>`;
  }).join("")}
         </div>
       </div>` : "";
  const highlightCast = [...pv.cast].filter((c) => c.pinned || c.presence === "present").slice(0, 4);
  cards.cast = highlightCast.length ? `<div class="wc-card">
         <div class="wc-card-head">
           <span class="wc-card-title">In Scene &amp; Pinned</span>
           <button class="wc-btn xs" data-action="go_tab" data-tab="cast" type="button">All (${pv.cast.length})</button>
         </div>
         <div class="wc-grid-auto wc-stack">
           ${highlightCast.map((c) => `<div class="wc-var-item">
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
               </div>`).join("")}
         </div>
       </div>` : "";
  cards.rpg = pv.rpg.hasStatus ? `<div class="wc-card">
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
       </div>` : "";
  cards.quests = state.deadlines.length ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Deadlines</span><span class="wc-pill warn wc-num">${state.deadlines.length}</span></div>
         <div class="wc-stack">
           ${state.deadlines.map((d) => {
    const urgent = d.minutesRemaining !== null && d.minutesRemaining < 60;
    const rem = d.minutesRemaining === null ? d.deadline : d.minutesRemaining < 0 ? `Passed (${d.deadline})` : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m`;
    return `<div class="wc-row-between"><div style="min-width:0;flex:1"><div style="font-size:0.82rem;font-weight:650">${esc(d.objectiveText)}</div><div class="wc-mute">${esc(d.questTitle)}</div></div><span class="wc-pill wc-num ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : urgent ? "warn" : ""}">${esc(rem)}</span></div>`;
  }).join("")}
         </div>
       </div>` : "";
  cards.events = pv.world.activeTimers.length ? `<div class="wc-card">
         <div class="wc-card-head"><span class="wc-card-title">Active Timers</span><button class="wc-btn xs" data-action="go_tab" data-tab="world" type="button">World</button></div>
         <div class="wc-stack">
           ${pv.world.activeTimers.map((t) => `<div class="wc-row-between"><span style="font-size:0.82rem;min-width:0;flex:1">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-pill wc-num ${t.remainingTurns <= 1 ? "danger" : "warn"}">${esc(t.remainingTurns)}t</span>` : ""}</div>`).join("")}
         </div>
       </div>` : "";
  const offscreenNpc = state.publicView.cast.find((c) => c.presence === "offscreen") ?? null;
  const topTimer = pv.world.activeTimers[0] ?? null;
  const lastRecall = state.lastRecall;
  const directorCardHtml = state.chatId !== "__preview__" ? `<div class="wc-card">
           <div class="wc-card-head">
             <span class="wc-card-title" style="display:inline-flex;align-items:center;gap:6px">${ICONS.spark} Director&rsquo;s Queue</span>
             <span class="wc-row" style="gap:4px">
               ${queue.length ? `<span class="wc-pill accent wc-num">${queue.length} armed</span><button class="wc-btn xs" data-action="clear_director_queue" type="button">Clear</button>` : `<span class="wc-pill">One-shot</span>`}
             </span>
           </div>
           ${queue.length ? `<div class="wc-stack">
                    ${queue.map((n) => `<div class="wc-row-between" style="padding:7px 10px;border-radius:10px;background:${n.kind === "guardrail" ? "var(--wc-warn-soft)" : "var(--wc-accent-soft)"};border:1px solid color-mix(in oklab,${n.kind === "guardrail" ? "var(--wc-warn)" : "var(--wc-accent)"} 34%,transparent)">
                          <span style="font-size:0.8rem;min-width:0;flex:1">${n.kind === "guardrail" ? `<span class="wc-pill warn" style="margin-right:6px">Fix</span>` : ""}${esc(n.text)}</span>
                          <button class="wc-btn xs" data-action="remove_director_note" data-id="${esc(n.id)}" type="button" aria-label="Remove queued note">&times;</button>
                        </div>`).join("")}
                  </div>` : ""}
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
           ${lastRecall ? `<details class="wc-details" style="border-radius:12px" data-section="home_last_recall">
                    <summary style="min-height:36px;padding:7px 10px;font-size:0.78rem">
                      <span>Recalled ${lastRecall.items.length} memor${lastRecall.items.length === 1 ? "y" : "ies"} · T${esc(lastRecall.turn)}${lastRecall.dedupSkipped ? ` · ${esc(lastRecall.dedupSkipped)} deduped` : ""}</span>
                      <span class="wc-row"><span class="wc-pill">${esc(lastRecall.source)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span>
                    </summary>
                    <div class="wc-details-body" style="padding:8px 10px;gap:6px">
                      ${lastRecall.items.length ? lastRecall.items.map((item) => `<div class="wc-var-item" style="padding:7px 9px;gap:3px">
                                  <div class="wc-row-between"><strong style="font-size:0.76rem">${esc(item.label)}</strong><span class="wc-pill wc-num">${esc(item.kind)} · T${esc(item.turn)}</span></div>
                                  <div class="wc-mute">${esc(item.text)}</div>
                                </div>`).join("") : `<div class="wc-mute">No extra memories needed for that turn (${esc(lastRecall.dedupSkipped)} already in context).</div>`}
                    </div>
                  </details>` : `<div class="wc-mute">${state.config.features.memoryRecall ? `Memory Recall active (${esc(state.config.memoryRecallMode === "full" ? "Full" : "State only")}) — will surface relevant facts automatically.` : "Memory Recall is turned off in More → Decision Director."}</div>`}
         </div>` : "";
  const ordered = state.config.homeLayout.order.filter((id) => !hidden.has(id) && cards[id]).map((id) => cards[id]);
  const recap = state.previouslyOn;
  const recapCardHtml = recap && state.chatId !== "__preview__" ? `<details class="wc-details" data-section="home_previously_on">
           <summary>
             <span style="display:inline-flex;align-items:center;gap:6px">${ICONS.codex} Previously On&hellip;</span>
             <span class="wc-row"><span class="wc-pill wc-num">T${esc(recap.turn)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span>
           </summary>
           <div class="wc-details-body" style="gap:7px">
             <div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(recap.headline)}</strong></div>
             <div class="wc-mute">${esc(recap.settingLine)}</div>
             ${recap.presentNames.length ? `<div class="wc-row">${recap.presentNames.map((n) => `<span class="wc-pill ok">${esc(n)}</span>`).join("")}</div>` : ""}
             ${recap.meterShifts.length ? `<div class="wc-stack" style="gap:3px"><div class="wc-eyebrow">Relationship Shifts</div>${recap.meterShifts.map((s) => `<div class="wc-mute wc-num">${esc(s)}</div>`).join("")}</div>` : ""}
             ${recap.openHooks.length ? `<div class="wc-stack" style="gap:3px"><div class="wc-eyebrow">Open Hooks</div>${recap.openHooks.map((h) => `<div class="wc-mute">${esc(h)}</div>`).join("")}</div>` : ""}
             <div class="wc-row" style="justify-content:flex-end">
               <button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Copy Recap</button>
               <button class="wc-btn xs" data-action="go_tab" data-tab="world" type="button">Chronicle</button>
             </div>
           </div>
         </details>` : "";
  return `${flagsHtml}${ordered.join("")}${recapCardHtml}${directorCardHtml}`;
}
function renderCastList(state, ui) {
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
  if (list.length === 0) {
    return `<div class="wc-card wc-empty"><div>No characters match this filter yet.</div><div class="wc-mute">Needs Weft <code>tracker_mode="compact"</code> or <code>relations="hidden"</code>, Recover Chat, or add one manually above.</div></div>`;
  }
  return list.map((c, idx) => {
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
        ${c.mood || c.outfit || c.activity || c.want ? `<div class="wc-row">
                 ${c.mood ? `<span class="wc-pill">Mood: ${esc(c.mood)}</span>` : ""}
                 ${c.outfit ? `<span class="wc-pill">${esc(c.outfit)}</span>` : ""}
                 ${c.activity ? `<span class="wc-pill">${esc(c.activity)}</span>` : ""}
                 ${c.want ? `<span class="wc-pill accent">Wants: ${esc(c.want)}</span>` : ""}
               </div>` : ""}
        ${c.addresses.length ? `<div class="wc-row">${c.addresses.map((a) => `<span class="wc-pill">${esc(a.speaker)} → ${esc(a.term)}</span>`).join("")}</div>` : ""}
        ${hasPrivate ? `<div class="wc-spoiler">
                 <div class="wc-row-between">
                   <span class="wc-eyebrow">Private Notes · Spoiler-Safe</span>
                   <button class="wc-btn xs" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                 </div>
                 ${revealed ? `<div class="wc-stack" style="gap:4px">
                          ${c.thought ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Thought:</strong> ${esc(c.thought)}</div>` : ""}
                          ${c.secret ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Secret:</strong> ${esc(c.secret)}</div>` : ""}
                        </div>` : ""}
               </div>` : ""}
        <div class="wc-mute wc-num">Last seen T${esc(c.lastUpdatedTurn)}${c.lastPresentTurn !== null ? ` · Last present T${esc(c.lastPresentTurn)}` : ""}</div>
      </div>`;
  }).join("");
}
function renderCast(state, ui) {
  const all = state.rawCast.characters;
  const presentCount = all.filter((c) => c.presence === "present").length;
  const offCount = all.filter((c) => c.presence === "offscreen").length;
  const pinCount = all.filter((c) => c.pinned).length;
  const addOpen = ui.openSections.has("cast_add") ? " open" : "";
  return `
    <div class="wc-sticky-tools">
      <div class="wc-search-wrap">
        <span class="wc-search-ico">${ICONS.search}</span>
        <input class="wc-input" data-bind="castSearch" type="search" placeholder="Search cast, alias or role…" value="${esc(ui.castSearch)}" aria-label="Search cast" />
      </div>
      <div class="wc-seg" role="group" aria-label="Filter cast">
        ${[
    ["all", `All (${all.length})`],
    ["present", `Here (${presentCount})`],
    ["offscreen", `Away (${offCount})`],
    ["pinned", `Pin (${pinCount})`]
  ].map(([id, label]) => `<button class="wc-seg-btn${ui.castFilter === id ? " active" : ""}" data-action="cast_filter" data-filter="${id}" type="button" aria-pressed="${ui.castFilter === id ? "true" : "false"}">${label}</button>`).join("")}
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
function renderWorld(state, ui) {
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
        ${PHASES.map((p) => `<button class="wc-chip${w.phase === p ? " active" : ""}" data-action="set_world_phase_btn" data-phase="${p}" type="button">${p}</button>`).join("")}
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
        ${["15 minutes", "1 hour", "3 hours", "next morning", "next day"].map((span) => `<button class="wc-chip" data-action="preset_timeskip" data-span="${span}" type="button">+ ${span}</button>`).join("")}
      </div>
      <div class="wc-grid-2-resp">
        <input class="wc-input" data-bind="timeskipSpan" placeholder="Span, e.g. 2 hours" value="${esc(ui.timeskipSpan)}" aria-label="Timeskip duration" />
        <input class="wc-input" data-bind="timeskipActivity" placeholder="Activity (optional)" value="${esc(ui.timeskipActivity)}" aria-label="Timeskip activity" />
      </div>
      <button class="wc-btn primary" data-action="insert_timeskip" type="button">Insert [Skip: …] in Composer</button>
    </div>

    ${(state.worldPulse?.length ?? 0) > 0 || state.lastWorldTick ? `<div class="wc-card">
             <div class="wc-card-head">
               <span class="wc-card-title" style="display:inline-flex;align-items:center;gap:6px">${ICONS.world} World Pulse &middot; Offscreen Lives</span>
               <span class="wc-pill ${state.config.features.worldTick ? "ok" : ""}">${state.config.features.worldTick ? state.lastWorldTick ? `T${esc(state.lastWorldTick.turn)}` : "Live" : "Off"}</span>
             </div>
             ${state.worldPulse && state.worldPulse.length ? `<div class="wc-stack">
                      ${state.worldPulse.slice(0, 5).map((item) => `<div class="wc-var-item">
                            <div class="wc-row-between">
                              <strong style="font-size:0.82rem;min-width:0;flex:1">${esc(item.label)}</strong>
                              <span class="wc-pill wc-num ${item.urgent ? "warn" : ""}">${esc(item.kind === "timer_due" ? "Timer" : item.kind === "seed_ripe" ? `Seed ${item.staleTurns}t` : `Away ${item.staleTurns}t`)}</span>
                            </div>
                            <div class="wc-mute">${esc(item.summary)}</div>
                            <div class="wc-row" style="justify-content:flex-end">
                              <button class="wc-btn xs primary" data-action="quick_director_note" data-kind="${esc(item.actionKind)}" data-text="${esc(item.actionNote)}" type="button">${esc(item.actionLabel)}</button>
                            </div>
                          </div>`).join("")}
                    </div>` : `<div class="wc-subtle">No stale offscreen cast, due timers, or ripening seeds right now.</div>`}
             ${state.lastWorldTick ? `<div class="wc-mute wc-num">Last auto-tick T${esc(state.lastWorldTick.turn)}${state.lastWorldTick.npcLivesActive ? " · npc_lives anchor" : ""}${state.lastWorldTick.timeskipTriggered ? " · post-timeskip" : ""}: ${esc(state.lastWorldTick.items.map((i) => i.label).join(", "))}</div>` : ""}
           </div>` : ""}

    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Plot Threads</span><span class="wc-pill wc-num">${w.threads.length}</span></div>
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-add-thread-text" placeholder="Add plot thread…" style="flex:1" aria-label="New thread" />
        <button class="wc-btn sm primary" data-action="add_thread" type="button">Add</button>
      </div>
      <div class="wc-stack">
        ${w.threads.length ? w.threads.map((t) => `<div class="wc-var-item">
                    <div class="wc-row-between">
                      <span style="font-size:0.84rem;min-width:0;flex:1">${esc(t.text)}</span>
                      <span class="wc-pill ${t.status === "active" ? t.activeInLatest ? "ok" : "warn" : ""}">${esc(t.status === "active" && !t.activeInLatest ? "held" : t.status)}</span>
                    </div>
                    <div class="wc-row-between">
                      <span class="wc-mute wc-num">T${esc(t.firstSeenTurn)}–T${esc(t.lastSeenTurn)}</span>
                      <button class="wc-btn xs" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                    </div>
                  </div>`).join("") : `<div class="wc-subtle">No threads tracked yet.</div>`}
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
        ${w.timers.map((t) => `<div class="wc-var-item">
              <div class="wc-row-between">
                <div style="min-width:0;flex:1"><div style="font-size:0.83rem;font-weight:650">${esc(t.label)}</div>${t.detail ? `<div class="wc-mute">${esc(t.detail)}</div>` : ""}</div>
                <span class="wc-pill wc-num ${t.status === "active" ? t.remainingTurns !== null && t.remainingTurns <= 1 ? "danger" : "warn" : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)}t` : esc(t.status)}</span>
              </div>
              <div class="wc-row-between">
                <span class="wc-mute wc-num">${t.activeInLatest ? "In latest snapshot" : "Earlier turn"}</span>
                <button class="wc-btn xs" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Mark Resolved" : "Reopen"}</button>
              </div>
            </div>`).join("")}
        ${w.seeds.map((s) => `<div class="wc-var-item"><div class="wc-row-between"><span style="font-size:0.83rem">${esc(s.label)}</span><span class="wc-pill wc-num">${s.ageTurns !== null ? `age ${esc(s.ageTurns)}` : "seed"}</span></div>${s.detail ? `<div class="wc-mute">${esc(s.detail)}</div>` : ""}</div>`).join("")}
      </div>
    </div>

    ${state.meterHistory && state.meterHistory.length ? `<div class="wc-card">
             <div class="wc-card-head">
               <span class="wc-card-title">Relationship Chronicle</span>
               <span class="wc-row">
                 <span class="wc-pill wc-num">${state.meterHistory.length}</span>
                 ${state.previouslyOn ? `<button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Recap</button>` : ""}
               </span>
             </div>
             <div class="wc-stack">
               ${state.meterHistory.slice(0, 14).map((entry) => {
    const positive = entry.delta !== null && entry.delta > 0;
    const negative = entry.delta !== null && entry.delta < 0;
    const pillCls = positive ? "ok" : negative ? "danger" : "";
    const deltaLabel = entry.delta === null ? `= ${entry.after}` : `${entry.delta > 0 ? "+" : ""}${entry.delta} → ${entry.after}`;
    return `<div class="wc-row-between" style="padding:6px 9px;border-radius:10px;background:var(--wc-surface-alt);border:1px solid var(--wc-border)">
                     <div style="min-width:0;flex:1">
                       <div style="font-size:0.8rem;font-weight:650">${esc(entry.characterName)} · <span style="text-transform:capitalize">${esc(entry.meter)}</span>${entry.milestone ? ` <span class="wc-pill accent">Milestone</span>` : ""}</div>
                       <div class="wc-mute wc-num">T${esc(entry.turn)} · ${esc(entry.source)}${entry.stageChanged ? ` · Stage: ${esc(entry.stage)}` : ""}</div>
                     </div>
                     <span class="wc-pill wc-num ${pillCls}">${esc(deltaLabel)}</span>
                   </div>`;
  }).join("")}
             </div>
           </div>` : ""}

    ${w.timeline.length ? `<div class="wc-card">
             <div class="wc-card-head"><span class="wc-card-title">Timeline</span><span class="wc-pill wc-num">${w.timeline.length}</span></div>
             <div class="wc-timeline">
               ${[...w.timeline].reverse().slice(0, 15).map((e) => `<div class="wc-tl-item ${e.kind === "timeskip" ? "timeskip" : ""}">
                 <div class="wc-row-between"><strong style="font-size:0.8rem" class="wc-num">T${esc(e.turn)} · ${esc(e.kind)}</strong><span class="wc-mute wc-num">${esc(e.clockText ?? "")}</span></div>
                 <div class="wc-subtle">${esc(e.place ?? "")}${e.elapsedMinutes !== null ? ` (+${esc(e.elapsedMinutes)}m)` : ""}${e.summary ? ` — ${esc(e.summary)}` : ""}</div>
               </div>`).join("")}
             </div>
           </div>` : ""}
  `;
}
function renderCodexList(state, ui) {
  const q = ui.codexSearch.trim().toLowerCase();
  const r = state.rawRpg;
  const cx = state.rawCodex;
  const cm = state.rawComms;
  if (ui.codexTab === "inventory") {
    const items = r.inventory.filter((i) => !q || i.name.toLowerCase().includes(q));
    const discs = r.discoveries.filter((d) => !q || d.name.toLowerCase().includes(q));
    return `
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Inventory</span>${r.cash ? `<span class="wc-pill ok wc-num">${esc(r.cash.raw)}</span>` : `<span class="wc-pill wc-num">${items.length}</span>`}</div>
        ${items.length ? `<div class="wc-stack">${items.map((i) => `<div class="wc-row-between"><span style="font-size:0.85rem">${esc(i.name)}${i.quantity && i.quantity > 1 ? ` <span class="wc-mute wc-num">×${esc(i.quantity)}</span>` : ""}</span><span class="wc-pill ${rarityClass(i.rarity)}">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("")}</div>` : `<div class="wc-subtle">No bag items tracked yet.</div>`}
      </div>
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Discoveries</span><span class="wc-pill wc-num">${discs.length}</span></div>
        ${discs.length ? `<div class="wc-stack">${discs.map((d) => `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><strong>${esc(d.name)}</strong><span class="wc-pill">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>${d.description ? `<div class="wc-subtle">${esc(d.description)}</div>` : ""}</div>`).join("")}</div>` : `<div class="wc-subtle">No item cards discovered yet.</div>`}
      </div>
    `;
  }
  if (ui.codexTab === "quests") {
    const quests = r.quests.filter((qu) => !q || qu.title.toLowerCase().includes(q));
    return quests.length ? quests.map((qu) => `<div class="wc-card">
              <div class="wc-card-head"><span class="wc-card-title">${esc(qu.title)}</span><span class="wc-pill ${qu.status === "done" ? "ok" : qu.status === "failed" ? "danger" : "accent"}">${esc(qu.status ?? "active")}</span></div>
              <div class="wc-stack" style="gap:5px">
                ${qu.objectives.map((o) => `<div class="wc-subtle" style="display:flex;gap:6px;align-items:flex-start"><span style="color:${o.completed ? "var(--wc-ok)" : "var(--wc-text-mute)"}">${o.completed ? "✓" : "○"}</span><span>${esc(o.text)}${o.deadline ? ` <span class="wc-pill warn wc-num">by ${esc(o.deadline)}</span>` : ""}</span></div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-subtle"><strong style="color:var(--wc-ok)">Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-subtle"><strong style="color:var(--wc-danger)">Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}
            </div>`).join("") : `<div class="wc-card wc-empty">No quests tracked yet.</div>`;
  }
  if (ui.codexTab === "rpg") {
    return `
      <div class="wc-card">
        <div class="wc-card-head">
          <span class="wc-card-title">${esc(r.name ?? "Attributes")}</span>
          <span class="wc-pill accent wc-num">Pts ${esc(r.points ?? 0)}</span>
        </div>
        <div class="wc-grid-3">
          ${["str", "dex", "int", "cha", "con", "wis"].map((k) => {
      const v = r.stats[k];
      const mod = v !== null ? attributeModifier(v) : null;
      return `<div class="wc-stat-box"><div class="wc-stat-label">${k}</div><div class="wc-stat-val">${esc(v ?? "—")}</div><div class="wc-stat-sub">${mod !== null ? `${mod >= 0 ? "+" : ""}${mod}` : "—"}</div></div>`;
    }).join("")}
        </div>
        ${r.effects.length ? `<div class="wc-row">${r.effects.map((e) => `<span class="wc-pill warn">${esc(e.name)}${e.durationMinutes !== null ? ` · ${esc(e.durationMinutes)}m` : ""}</span>`).join("")}</div>` : ""}
      </div>
      <div class="wc-card">
        <div class="wc-card-title">Equipment &amp; Skills</div>
        <div class="wc-stack" style="gap:6px">
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Weapons:</strong> ${esc(r.weapons.map((w) => w.raw).join(", ") || "—")}</div>
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Armor:</strong> ${esc(r.armor.map((a) => a.raw).join(", ") || "—")}</div>
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Accessories:</strong> ${esc(r.accessories.map((a) => a.raw).join(", ") || "—")}</div>
          <div class="wc-subtle"><strong style="color:var(--wc-text)">Skills:</strong> ${esc(r.skills.join(", ") || "—")}</div>
        </div>
      </div>
      <div class="wc-card">
        <div class="wc-card-head"><span class="wc-card-title">Dice History</span><span class="wc-pill wc-num">${r.diceHistory.length}</span></div>
        ${r.diceHistory.length ? `<div class="wc-stack">${[...r.diceHistory].reverse().slice(0, 15).map((d) => `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><strong>T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</strong><span class="wc-pill wc-num ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : d.natural === "fumble" ? "danger" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? d.modifier >= 0 ? `+${d.modifier}` : d.modifier : ""} = ${esc(d.total ?? "?")}</span></div><div class="wc-subtle">${esc(d.action ?? "")}${d.dc !== null ? ` vs DC ${esc(d.dc)}` : ""}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</div></div>`).join("")}</div>` : `<div class="wc-subtle">No dice rolls recorded yet.</div>`}
      </div>
    `;
  }
  if (ui.codexTab === "lore") {
    const lore = cx.lore.filter((l) => !q || l.key.includes(q) || (l.definition ?? "").toLowerCase().includes(q));
    return lore.length ? lore.map((l, i) => `<div class="wc-card${i >= 4 ? " wc-lazy" : ""}">
              <div class="wc-card-head"><span class="wc-card-title">${esc(l.term)}</span><span class="wc-pill wc-num">${esc(l.mentions)}×</span></div>
              <div class="wc-subtle" style="color:var(--wc-text)">${esc(l.definition ?? "Mentioned without definition.")}</div>
              ${l.alternatives.length ? `<div class="wc-mute">Alt: ${esc(l.alternatives.join(" | "))}</div>` : ""}
            </div>`).join("") : `<div class="wc-card wc-empty">No lore entries yet.</div>`;
  }
  if (ui.codexTab === "docs") {
    const docs = cx.documents.filter((d) => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter((a) => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    if (!docs.length && !arts.length)
      return `<div class="wc-card wc-empty">No documents or artifacts archived yet.</div>`;
    return [
      ...docs.map((d) => `<div class="wc-card wc-lazy"><div class="wc-card-head"><span class="wc-card-title">${esc(d.title ?? d.kind)}</span><span class="wc-pill accent">${esc(d.kind)}</span></div><pre class="wc-pre">${esc(d.content)}</pre></div>`),
      ...arts.map((a) => `<div class="wc-card wc-lazy"><div class="wc-card-head"><span class="wc-card-title">${esc(a.title ?? a.kind)}</span><span class="wc-pill">${esc(a.kind)}${a.containsMarkup ? " · inert data" : ""}</span></div>${a.sender ? `<div class="wc-mute">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div>`)
    ].join("");
  }
  return `
    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Phone Threads</span><span class="wc-pill wc-num">${cm.phoneThreads.length}</span></div>
      ${cm.phoneThreads.length ? `<div class="wc-stack">${cm.phoneThreads.map((t) => `<div class="wc-var-item"><div class="wc-row-between"><strong>${esc(t.contact)}</strong><span class="wc-mute wc-num">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</span></div>${t.messages.slice(-4).map((m) => `<div class="wc-subtle"><strong style="color:var(--wc-text-mute)">${esc(m.direction)} ${esc(m.time ?? "")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-subtle">No phone messages archived.</div>`}
    </div>
    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Discord</span><span class="wc-pill wc-num">${cm.discordChannels.length}</span></div>
      ${cm.discordChannels.length ? `<div class="wc-stack">${cm.discordChannels.map((ch) => `<div class="wc-var-item"><div class="wc-row-between"><strong>#${esc(ch.name)}</strong><span class="wc-mute wc-num">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} online` : ""}</span></div>${ch.messages.slice(-4).map((m) => `<div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-subtle">No Discord channels archived.</div>`}
    </div>
    <div class="wc-card">
      <div class="wc-card-head"><span class="wc-card-title">Twitter</span><span class="wc-pill wc-num">${cm.twitterPosts.length}</span></div>
      ${cm.twitterPosts.length ? `<div class="wc-stack">${cm.twitterPosts.map((p) => `<div class="wc-var-item"><strong>${esc(p.author ?? "")} <span class="wc-mute">${esc(p.handle ?? "")}</span></strong><div class="wc-subtle" style="color:var(--wc-text)">${esc(p.text)}</div><div class="wc-mute wc-num">${esc(p.metrics ?? "")} · ${p.replies.length} shown replies</div></div>`).join("")}</div>` : `<div class="wc-subtle">No Twitter posts archived.</div>`}
    </div>
  `;
}
function renderCodex(state, ui) {
  const counts = {
    inventory: state.rawRpg.inventory.length + state.rawRpg.discoveries.length,
    quests: state.rawRpg.quests.length,
    rpg: state.rawRpg.diceHistory.length,
    lore: state.rawCodex.lore.length,
    docs: state.rawCodex.documents.length + state.rawCodex.artifacts.length,
    comms: state.rawComms.phoneThreads.length + state.rawComms.discordChannels.length + state.rawComms.twitterPosts.length
  };
  const subTabs = [
    { id: "inventory", label: "Bag" },
    { id: "quests", label: "Quests" },
    { id: "rpg", label: "RPG" },
    { id: "lore", label: "Lore" },
    { id: "docs", label: "Docs" },
    { id: "comms", label: "Comms" }
  ];
  return `
    <div class="wc-sticky-tools">
      <div class="wc-search-wrap">
        <span class="wc-search-ico">${ICONS.search}</span>
        <input class="wc-input" data-bind="codexSearch" type="search" placeholder="Search codex…" value="${esc(ui.codexSearch)}" aria-label="Search codex" />
      </div>
      <div class="wc-chip-row" role="tablist" aria-label="Codex sections">
        ${subTabs.map((t) => `<button class="wc-chip${ui.codexTab === t.id ? " active" : ""}" data-action="codex_tab" data-sub="${t.id}" type="button" role="tab" aria-selected="${ui.codexTab === t.id ? "true" : "false"}">${t.label}${counts[t.id] > 0 ? `<span class="wc-chip-count">${counts[t.id]}</span>` : ""}</button>`).join("")}
      </div>
    </div>
    <div class="wc-list-stack" data-list="codex">${renderCodexList(state, ui)}</div>
  `;
}
function renderPresetVarList(state, ui) {
  const pq = ui.presetSearch.trim().toLowerCase();
  const total = state.preset.variables.length;
  const presetVars = state.preset.variables.filter((v) => !pq || v.name.toLowerCase().includes(pq) || v.label.toLowerCase().includes(pq) || v.blockName.toLowerCase().includes(pq));
  if (!presetVars.length) {
    return `<div class="wc-subtle">${state.preset.presetId ? "No matching variables." : "Link a Weft preset in Lumiverse to edit variables live."}</div>`;
  }
  const countHint = `<div class="wc-mute wc-num">Showing ${presetVars.length} of ${total} variable${total === 1 ? "" : "s"}</div>`;
  return `${countHint}${presetVars.map((v) => renderPresetVarControl(v)).join("")}`;
}
function renderMore(state, ui) {
  const cfg = state.config;
  const open = (id) => ui.openSections.has(id) ? " open" : "";
  const busy = (id) => ui.busyActions.has(id) ? ` disabled aria-busy="true"` : "";
  const isRealChat = state.chatId !== "__preview__";
  const hiddenSet = new Set(cfg.homeLayout.hidden);
  return `
    <details class="wc-details" data-section="more_appearance"${open("more_appearance")}>
      <summary><span>Appearance &amp; Home</span><span class="wc-row"><span class="wc-pill">${esc(THEME_PALETTES[cfg.theme].label)}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        <div class="wc-eyebrow">Companion Theme</div>
        <div class="wc-swatch-grid">
          ${COMPANION_THEMES.map((id) => {
    const p = THEME_PALETTES[id];
    return `<button class="wc-swatch${cfg.theme === id ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button" aria-pressed="${cfg.theme === id ? "true" : "false"}">
              <span class="wc-swatch-chip" style="background:${p.bg}"><span class="wc-swatch-dot" style="background:${p.accent}"></span></span>
              <span>${p.label}</span>
            </button>`;
  }).join("")}
        </div>
        <div class="wc-eyebrow">Home Layout Preset</div>
        <div class="wc-seg-grid">
          ${HOME_PRESETS.map((p) => `<button class="wc-btn sm${cfg.homeLayout.preset === p ? " active" : ""}" data-action="set_home_preset" data-preset="${p}" type="button">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}
        </div>
        <div class="wc-eyebrow">Visible Home Cards</div>
        <div class="wc-row">
          ${HOME_CARD_IDS.map((id) => `<button class="wc-chip${hiddenSet.has(id) ? "" : " active"}" data-action="toggle_home_card" data-card="${id}" type="button">${HOME_CARD_LABELS[id]}</button>`).join("")}
        </div>
        <div class="wc-toggle-row">
          <span>Composer Action Mode</span>
          <select class="wc-select" style="width:auto;min-width:128px" data-action="set_composer_mode" aria-label="Composer action mode">
            ${["insert", "send", "preview"].map((m) => `<option value="${m}"${cfg.composerSendMode === m ? " selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}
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
            ${DECISION_PROFILES.map((p) => `<option value="${p}"${cfg.decisionProfile === p ? " selected" : ""}>${p[0].toUpperCase() + p.slice(1)}</option>`).join("")}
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
          ${SURPRISE_SOURCE_KEYS.map((k) => `<button class="wc-chip${cfg.surpriseSources[k] ? " active" : ""}" data-action="toggle_surprise_source" data-key="${k}" type="button">${k}</button>`).join("")}
        </div>
        <div class="wc-eyebrow">Recent Decision Log (${state.decisionLog.length})</div>
        <div class="wc-stack">
          ${state.decisionLog.slice(0, 6).map((d) => `<div class="wc-var-item"><div class="wc-row-between"><strong class="wc-num">T${esc(d.turn)} · ${esc(d.phase)}</strong><span class="wc-pill wc-num ${d.ok ? "ok" : "danger"}">${esc(d.durationMs)}ms</span></div><div class="wc-subtle">${esc(d.summary)}${d.errorCode ? ` (${esc(d.errorCode)})` : ""}</div></div>`).join("") || `<div class="wc-subtle">No Decision calls logged yet.</div>`}
        </div>
      </div>
    </details>

    <details class="wc-details" data-section="more_bridge"${open("more_bridge")}>
      <summary><span>Preset Bridge &amp; Conflicts</span><span class="wc-row"><span class="wc-pill ${state.preset.isWeft ? "ok" : "warn"}">${state.preset.isWeft ? state.preset.hasNpcLives ? "v1.4.1" : "Weft" : state.preset.presetId ? "Other" : "Unlinked"}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        <div class="wc-var-item">
          <div class="wc-row-between">
            <strong style="font-size:0.84rem">${esc(state.preset.presetName ?? "No active preset detected")}</strong>
            <button class="wc-btn xs" data-action="refresh_state" type="button">${ICONS.refresh} Sync</button>
          </div>
          <div class="wc-mute">${state.preset.presetId ? `Source: ${esc(state.preset.source)} · rev ${esc(state.preset.cacheRevision ?? 0)} · ${state.preset.variables.length} vars` : esc(presetErrorHint(state.preset.error))}</div>
        </div>
        ${state.conflicts.conflicts.map((c) => `<div class="wc-var-item">
              <div class="wc-row-between">
                <strong style="font-size:0.82rem">${esc(c.title)}</strong>
                <span class="wc-pill ${c.severity === "conflict" ? "danger" : c.severity === "warning" ? "warn" : ""}">${esc(c.severity)}</span>
              </div>
              <div class="wc-subtle">${esc(c.detail)}</div>
              ${c.fix && state.preset.presetId ? `<div class="wc-row"><button class="wc-btn xs${c.severity === "conflict" ? " primary" : ""}" data-action="apply_preset_fix" data-block="${esc(c.fix.blockId)}" data-name="${esc(c.fix.name)}" data-value="${esc(c.fix.value)}" data-kind="${typeof c.fix.value === "number" ? "number" : "string"}" type="button"${busy("apply_preset_fix")}>Apply: ${esc(c.variableName ?? c.fix.name)} → ${esc(c.recommendedValue ?? c.fix.value)}</button></div>` : ""}
            </div>`).join("")}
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
        ${Object.keys(cfg.ownership).map((key) => `<div class="wc-toggle-row">
              <span style="text-transform:capitalize">${esc(key.replace(/([A-Z])/g, " $1"))}</span>
              <select class="wc-select" style="width:auto;min-width:132px" data-action="set_ownership" data-key="${key}" aria-label="${esc(key)} ownership">
                ${["native", "assisted", "managed", "disabled"].map((m) => `<option value="${m}"${cfg.ownership[key] === m ? " selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}
              </select>
            </div>`).join("")}
      </div>
    </details>

    <details class="wc-details" data-section="more_modules"${open("more_modules")}>
      <summary><span>Dynamic Modules</span><span class="wc-row"><span class="wc-pill wc-num">${state.modules.filter((m) => m.enabled).length}/${state.modules.length}</span><span class="wc-details-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-details-body">
        ${state.modules.map((m) => `<div class="wc-var-item">
              <div class="wc-row-between">
                <div>
                  <strong style="font-size:0.84rem">${esc(m.title)}</strong>
                  <div class="wc-mute wc-num">${esc(m.trigger)} · p${esc(m.priority)} · cd ${esc(m.cooldownTurns)}t</div>
                </div>
                <input class="wc-switch" type="checkbox" data-action="toggle_module" data-id="${esc(m.id)}"${m.enabled ? " checked" : ""} aria-label="Toggle ${esc(m.title)}" />
              </div>
              <textarea class="wc-textarea" data-action="edit_module_content" data-id="${esc(m.id)}" aria-label="${esc(m.title)} prompt">${esc(m.content)}</textarea>
            </div>`).join("")}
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
        ${state.backups.length ? `<div class="wc-stack">${state.backups.slice(0, 6).map((b) => `<div class="wc-row-between"><div style="min-width:0;flex:1"><div style="font-size:0.8rem;font-weight:600">${esc(b.reason)}</div><div class="wc-mute wc-num">${esc(b.kind)} · ${esc(b.createdAt.slice(0, 16).replace("T", " "))}</div></div>${b.kind === "preset" || b.kind === "chat" && isRealChat ? `<button class="wc-btn xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>` : ""}</div>`).join("")}</div>` : ""}
        <div class="wc-pre">${esc(state.diagnostics.recent.slice(-10).map((e) => `[${e.area}] ${e.state}: ${e.code}`).join(`
`) || "No diagnostic events.")}</div>
        <div class="wc-mute wc-num" data-layout-diag></div>
      </div>
    </details>
  `;
}
function renderPresetVarControl(v) {
  let control = "";
  if (v.type === "switch") {
    const on = Number(v.value) === 1;
    control = `<input class="wc-switch" type="checkbox" data-action="set_preset_var_switch" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}"${on ? " checked" : ""} aria-label="${esc(v.label || v.name)}" />`;
    return `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><div style="min-width:0;flex:1"><strong style="font-size:0.82rem">${esc(v.label || v.name)}</strong><div class="wc-mute">${esc(v.blockName)}</div></div>${control}</div></div>`;
  }
  if (v.type === "select") {
    control = `<select class="wc-select" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${v.options.map((o) => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  } else if (v.type === "slider") {
    control = `<div class="wc-nowrap"><input type="range" style="flex:1;accent-color:var(--wc-accent)" min="${esc(v.min ?? 0)}" max="${esc(v.max ?? 100)}" step="${esc(v.step ?? 1)}" value="${esc(v.value)}" data-action="set_preset_var_number" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" /><span class="wc-pill wc-num">${esc(v.value)}</span></div>`;
  } else if (v.type === "textarea") {
    control = `<textarea class="wc-textarea" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${esc(v.value)}</textarea>`;
  } else {
    control = `<input class="wc-input" type="text" value="${esc(v.value)}" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" />`;
  }
  return `<div class="wc-var-item wc-lazy"><div class="wc-row-between"><strong style="font-size:0.82rem">${esc(v.label || v.name)}</strong><span class="wc-mute">${esc(v.blockName)}</span></div>${control}</div>`;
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
  deleteResetTimer = null;
  busyTimers = new Map;
  measureRaf = null;
  searchRaf = null;
  scrollByTab = new Map;
  resizeObserver = null;
  settleTimers = [];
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
    timeskipActivity: "",
    pendingDeleteId: null,
    busyActions: new Set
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
    this.root.style.display = "flex";
    this.root.style.flexDirection = "column";
    this.root.style.width = "100%";
    this.root.style.height = "100%";
    this.root.style.minHeight = "0";
    this.root.style.padding = "0";
    this.root.style.margin = "0";
    this.root.innerHTML = "";
    this.root.appendChild(this.shellEl);
    this.shellEl.addEventListener("click", this.handleClick);
    this.shellEl.addEventListener("change", this.handleChange);
    this.shellEl.addEventListener("input", this.handleInput);
    this.shellEl.addEventListener("toggle", this.handleToggle, true);
    if (typeof window !== "undefined") {
      window.addEventListener("resize", this.scheduleMeasure, { passive: true });
      window.visualViewport?.addEventListener("resize", this.scheduleMeasure, { passive: true });
      window.visualViewport?.addEventListener("scroll", this.scheduleMeasure, { passive: true });
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure());
        this.resizeObserver.observe(this.root);
        if (this.root.parentElement)
          this.resizeObserver.observe(this.root.parentElement);
      }
      for (const delay of [80, 280, 600]) {
        this.settleTimers.push(setTimeout(() => this.scheduleMeasure(), delay));
      }
    }
    this.render();
    this.scheduleMeasure();
  }
  ensureStyles() {
    if (typeof document === "undefined")
      return;
    const existing = document.getElementById(STYLE_ID);
    if (existing) {
      existing.textContent = buildV4Styles();
      return;
    }
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = buildV4Styles();
    document.head.appendChild(style);
  }
  readUiScale() {
    if (typeof window === "undefined")
      return 1;
    const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--lumiverse-ui-scale");
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }
  scheduleMeasure = () => {
    if (typeof window === "undefined")
      return;
    if (this.measureRaf !== null)
      return;
    this.measureRaf = window.requestAnimationFrame(() => {
      this.measureRaf = null;
      const rect = this.shellEl.getBoundingClientRect();
      if (rect.top < 0 && rect.height === 0)
        return;
      const uiScale = this.readUiScale();
      const activeTag = document.activeElement?.tagName ?? "";
      const isEditing = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";
      const ih = window.innerHeight || 0;
      const vvh = window.visualViewport?.height ?? ih;
      const vpTop = isEditing ? window.visualViewport?.offsetTop ?? 0 : 0;
      const vpHeight = isEditing ? vvh : Math.max(ih, vvh);
      const vpLayoutH = Math.max(320, Math.floor((vpTop + vpHeight - Math.max(0, rect.top)) / uiScale));
      let available = vpLayoutH;
      const parent = this.root.parentElement;
      let padTop = 0;
      let padBot = 0;
      let pOv = "?";
      if (parent) {
        const parentStyle = window.getComputedStyle(parent);
        pOv = parentStyle.overflowY;
        padTop = Number.parseFloat(parentStyle.paddingTop) || 0;
        padBot = Number.parseFloat(parentStyle.paddingBottom) || 0;
        const innerParentH = Math.floor(parent.clientHeight - padTop - padBot);
        const constrainsHeight = pOv === "auto" || pOv === "scroll" || pOv === "hidden" || pOv === "clip";
        if (constrainsHeight && innerParentH >= 320) {
          available = isEditing ? Math.min(innerParentH, vpLayoutH) : innerParentH;
        }
      }
      this.shellEl.style.setProperty("--wc-shell-h", `${available}px`);
      const diagEl = this.bodyEl.querySelector("[data-layout-diag]");
      if (diagEl) {
        diagEl.textContent = `Layout: shell=${Math.round(this.shellEl.getBoundingClientRect().height)} lay=${available} top=${Math.round(rect.top)} ih=${ih} vv=${Math.round(vvh)} ph=${parent?.clientHeight ?? 0} pad=${Math.round(padTop)}/${Math.round(padBot)} s=${uiScale.toFixed(2)} pov=${pOv}`;
      }
    });
  };
  markBusy(actionKey) {
    if (this.ui.busyActions.has(actionKey))
      return false;
    this.ui.busyActions.add(actionKey);
    const prev = this.busyTimers.get(actionKey);
    if (prev)
      clearTimeout(prev);
    this.busyTimers.set(actionKey, setTimeout(() => {
      this.busyTimers.delete(actionKey);
      if (this.ui.busyActions.delete(actionKey)) {
        this.renderBody();
      }
    }, 1e4));
    this.renderBody();
    return true;
  }
  clearAllBusy() {
    if (this.busyTimers.size === 0 && this.ui.busyActions.size === 0)
      return;
    for (const timer of this.busyTimers.values())
      clearTimeout(timer);
    this.busyTimers.clear();
    this.ui.busyActions.clear();
  }
  update(payload) {
    this.state = payload;
    this.clearAllBusy();
    const themeStyle = themeStyleVars(payload.config.theme);
    const currentH = this.shellEl.style.getPropertyValue("--wc-shell-h");
    this.shellEl.setAttribute("style", themeStyle);
    if (currentH)
      this.shellEl.style.setProperty("--wc-shell-h", currentH);
    this.render();
    this.scheduleMeasure();
  }
  setDecisionTest(ok, message) {
    this.ui.busyActions.delete("test_decision");
    const timer = this.busyTimers.get("test_decision");
    if (timer) {
      clearTimeout(timer);
      this.busyTimers.delete("test_decision");
    }
    this.ui.decisionTestOk = ok;
    this.ui.decisionTestMessage = message;
    this.renderBody();
  }
  showToast(level, text) {
    if (this.ui.busyActions.size > 0) {
      this.clearAllBusy();
      this.renderBody();
    }
    this.toastEl.className = `wc-toast ${level === "ok" ? "ok" : level === "error" ? "error" : ""}`;
    this.toastEl.textContent = text;
    this.toastEl.hidden = false;
    if (this.toastTimer)
      clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.hidden = true;
    }, 3400);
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
    if (this.deleteResetTimer)
      clearTimeout(this.deleteResetTimer);
    for (const timer of this.busyTimers.values())
      clearTimeout(timer);
    this.busyTimers.clear();
    for (const timer of this.settleTimers)
      clearTimeout(timer);
    this.settleTimers = [];
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.measureRaf !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.measureRaf);
    }
    if (this.searchRaf !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.searchRaf);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.scheduleMeasure);
      window.visualViewport?.removeEventListener("resize", this.scheduleMeasure);
      window.visualViewport?.removeEventListener("scroll", this.scheduleMeasure);
    }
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
        this.bodyEl.innerHTML = renderHome(this.state);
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
  updateListOnly(kind) {
    if (!this.state)
      return;
    const container = this.bodyEl.querySelector(`[data-list="${kind}"]`);
    if (!container)
      return;
    if (kind === "cast") {
      container.innerHTML = renderCastList(this.state, this.ui);
    } else if (kind === "codex") {
      container.innerHTML = renderCodexList(this.state, this.ui);
    } else {
      container.innerHTML = renderPresetVarList(this.state, this.ui);
    }
  }
  switchTab(tab) {
    if (this.ui.tab === tab)
      return;
    this.scrollByTab.set(this.ui.tab, this.bodyEl.scrollTop);
    this.ui.tab = tab;
    this.navEl.innerHTML = renderNav(tab, this.state);
    this.renderBody();
    this.scheduleMeasure();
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
      case "go_section": {
        const tab = target.dataset.tab ?? "more";
        const sec = target.dataset.section;
        if (sec)
          this.ui.openSections.add(sec);
        this.switchTab(tab);
        if (sec) {
          this.bodyEl.querySelector(`[data-section="${sec}"]`)?.scrollIntoView({ block: "start" });
        }
        return;
      }
      case "refresh_state":
        this.showToast("info", "Syncing preset & state…");
        this.send({ type: "get_state" });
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
        this.updateListOnly("cast");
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
      case "preset_timeskip": {
        const span = target.dataset.span ?? "1 hour";
        this.ui.timeskipSpan = span;
        const input = this.bodyEl.querySelector('[data-bind="timeskipSpan"]');
        if (input)
          input.value = span;
        return;
      }
      case "insert_timeskip": {
        const span = this.ui.timeskipSpan.trim() || "1 hour";
        const act = this.ui.timeskipActivity.trim();
        this.composeText(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, false);
        return;
      }
      case "set_world_arc_btn":
        this.send({ type: "edit_world", patch: { arc: target.dataset.arc, locks: { arc: true } } });
        return;
      case "set_world_phase_btn":
        this.send({ type: "edit_world", patch: { phase: target.dataset.phase, locks: { phase: true } } });
        return;
      case "save_world_scene": {
        const clockEl = this.bodyEl.querySelector("#wc-edit-clock");
        const placeEl = this.bodyEl.querySelector("#wc-edit-place");
        const weatherEl = this.bodyEl.querySelector("#wc-edit-weather");
        const clock = clockEl?.value.trim() ?? "";
        const place = placeEl?.value.trim() ?? "";
        const weather = weatherEl?.value.trim() ?? "";
        const patch = {};
        const locks = {};
        if (clock) {
          patch.clock = clock;
          locks.clock = true;
        }
        if (place) {
          patch.place = place;
          locks.place = true;
        }
        patch.weather = weather;
        locks.weather = Boolean(weather);
        patch.locks = locks;
        this.send({ type: "edit_world", patch });
        return;
      }
      case "add_character": {
        const nameEl = this.bodyEl.querySelector("#wc-add-npc-name");
        const roleEl = this.bodyEl.querySelector("#wc-add-npc-role");
        const name = nameEl?.value.trim() ?? "";
        if (!name)
          return;
        this.send({ type: "add_character", name, patch: roleEl?.value.trim() ? { roles: [roleEl.value.trim()] } : {} });
        if (nameEl)
          nameEl.value = "";
        if (roleEl)
          roleEl.value = "";
        return;
      }
      case "toggle_char_presence": {
        const current = target.dataset.presence;
        const next = current === "present" ? "offscreen" : "present";
        this.send({ type: "edit_character", id: target.dataset.id, patch: { presence: next, locks: { presence: true } } });
        return;
      }
      case "toggle_pin":
        this.send({ type: "edit_character", id: target.dataset.id, patch: { pinned: target.dataset.pinned !== "1" } });
        return;
      case "toggle_char_lock": {
        const field = target.dataset.field;
        if (!field)
          return;
        this.send({ type: "edit_character", id: target.dataset.id, patch: { locks: { [field]: target.dataset.locked !== "1" } } });
        return;
      }
      case "delete_character": {
        const id = target.dataset.id;
        if (!id)
          return;
        if (this.ui.pendingDeleteId !== id) {
          this.ui.pendingDeleteId = id;
          if (this.deleteResetTimer)
            clearTimeout(this.deleteResetTimer);
          this.deleteResetTimer = setTimeout(() => {
            if (this.ui.pendingDeleteId === id) {
              this.ui.pendingDeleteId = null;
              this.updateListOnly("cast");
            }
          }, 4000);
          this.updateListOnly("cast");
          return;
        }
        this.ui.pendingDeleteId = null;
        if (this.deleteResetTimer) {
          clearTimeout(this.deleteResetTimer);
          this.deleteResetTimer = null;
        }
        this.send({ type: "delete_character", id });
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
        if (input)
          input.value = "";
        return;
      }
      case "set_thread_status":
        this.send({ type: "set_thread_status", id: target.dataset.id, status: target.dataset.status });
        return;
      case "add_timer": {
        const labelEl = this.bodyEl.querySelector("#wc-add-timer-label");
        const turnsEl = this.bodyEl.querySelector("#wc-add-timer-turns");
        const label = labelEl?.value.trim() ?? "";
        const rawTurns = turnsEl?.value.trim() ?? "";
        if (!label)
          return;
        const remainingTurns = rawTurns !== "" && Number.isFinite(Number(rawTurns)) ? Number(rawTurns) : null;
        this.send({ type: "add_timer", label, remainingTurns });
        if (labelEl)
          labelEl.value = "";
        if (turnsEl)
          turnsEl.value = "";
        return;
      }
      case "set_timer_status":
        this.send({ type: "set_timer_status", id: target.dataset.id, status: target.dataset.status });
        return;
      case "dismiss_flag":
        this.send({ type: "dismiss_flag", id: target.dataset.id });
        return;
      case "queue_audit_fix":
        if (!target.dataset.id)
          return;
        this.send({ type: "queue_audit_fix", flagId: target.dataset.id });
        return;
      case "queue_director_note": {
        const input = this.bodyEl.querySelector("#wc-director-note-input");
        const text = input?.value.trim() ?? "";
        if (!text) {
          this.showToast("error", "Enter a nudge for the next turn.");
          return;
        }
        this.send({ type: "queue_director_note", text, kind: "custom" });
        if (input)
          input.value = "";
        return;
      }
      case "quick_director_note": {
        const text = target.dataset.text?.trim() ?? "";
        const kind = target.dataset.kind ?? "custom";
        if (!text)
          return;
        this.send({ type: "queue_director_note", text, kind });
        return;
      }
      case "remove_director_note":
        if (!target.dataset.id)
          return;
        this.send({ type: "remove_director_note", id: target.dataset.id });
        return;
      case "clear_director_queue":
        this.send({ type: "clear_director_queue" });
        return;
      case "copy_recap": {
        const recapText = this.state.previouslyOn?.plainText ?? "";
        if (!recapText) {
          this.showToast("info", "No story recap available yet.");
          return;
        }
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(recapText).then(() => this.showToast("ok", "Recap copied to clipboard."), () => this.showToast("info", "Clipboard blocked — recap logged to console."));
        } else {
          console.log(`[Weft Recap]
` + recapText);
          this.showToast("info", "Recap printed to console.");
        }
        return;
      }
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
      case "toggle_home_card": {
        const cardId = target.dataset.card;
        if (!cardId)
          return;
        const cur = new Set(this.state.config.homeLayout.hidden);
        if (cur.has(cardId))
          cur.delete(cardId);
        else
          cur.add(cardId);
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            homeLayout: { ...this.state.config.homeLayout, hidden: [...cur] }
          }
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
      case "apply_preset_fix": {
        const blockId = target.dataset.block;
        const name = target.dataset.name;
        const rawVal = target.dataset.value ?? "";
        const value = target.dataset.kind === "number" ? Number(rawVal) : rawVal;
        if (!blockId || !name)
          return;
        if (!this.markBusy("apply_preset_fix"))
          return;
        this.send({ type: "apply_preset_fix", change: { blockId, name, value } });
        return;
      }
      case "merge_conflicts":
        if (!this.markBusy("merge_conflicts"))
          return;
        this.send({ type: "merge_conflicts" });
        return;
      case "restore_backup":
        this.send({ type: "restore_backup", backupId: target.dataset.id });
        return;
      case "test_decision":
        if (!this.markBusy("test_decision"))
          return;
        this.ui.decisionTestMessage = "Testing connection…";
        this.ui.decisionTestOk = null;
        this.renderBody();
        this.send({ type: "test_decision" });
        return;
      case "refresh_decision_connections":
        if (!this.markBusy("refresh_decision_connections"))
          return;
        this.send({ type: "refresh_decision_connections" });
        return;
      case "refresh_decision_models":
        if (!this.markBusy("refresh_decision_models"))
          return;
        this.send({
          type: "refresh_decision_models",
          connectionId: this.state.config.decisionConnectionId || undefined
        });
        return;
      case "save_decision_conn_id": {
        const input = this.bodyEl.querySelector("#wc-decision-conn-input");
        const nextId = input?.value.trim() ?? "";
        this.send({
          type: "update_config",
          config: { ...this.state.config, decisionConnectionId: nextId, decisionModel: "" }
        });
        this.showToast("ok", nextId ? "Decision connection ID saved." : "Using Lumiverse default connection.");
        return;
      }
      case "save_decision_model_id": {
        const input = this.bodyEl.querySelector("#wc-decision-model-input");
        const nextModel = input?.value.trim() ?? "";
        this.send({
          type: "update_config",
          config: { ...this.state.config, decisionModel: nextModel }
        });
        this.showToast("ok", nextModel ? `Decision model set to ${nextModel}.` : "Using connection default model.");
        return;
      }
      case "clear_decision_model_id":
        this.send({
          type: "update_config",
          config: { ...this.state.config, decisionModel: "" }
        });
        this.showToast("ok", "Reset to connection default model.");
        return;
      case "recover_chat":
        if (!this.markBusy("recover_chat"))
          return;
        this.send({ type: "recover_chat", mode: target.dataset.mode ?? "full" });
        return;
      case "migrate_v3":
        if (!this.markBusy("migrate_v3"))
          return;
        this.send({ type: "migrate_v3" });
        return;
      case "export_backup":
        this.send({ type: "export_backup" });
        return;
      case "import_backup": {
        const box = this.bodyEl.querySelector("#wc-import-backup-json");
        const json = box?.value.trim() ?? "";
        if (!json) {
          this.showToast("error", "Paste backup JSON first.");
          return;
        }
        if (!this.markBusy("import_backup"))
          return;
        this.send({ type: "import_backup", json });
        return;
      }
      case "copy_diagnostics": {
        const sr = this.shellEl.getBoundingClientRect();
        const pr = this.root.parentElement;
        const pStyle = pr && typeof window !== "undefined" ? window.getComputedStyle(pr) : null;
        const padTop = pStyle ? Math.round(Number.parseFloat(pStyle.paddingTop) || 0) : 0;
        const padBot = pStyle ? Math.round(Number.parseFloat(pStyle.paddingBottom) || 0) : 0;
        const uiScale = this.readUiScale();
        const layoutLine = typeof window !== "undefined" ? `Layout: shell=${Math.round(sr.height)} top=${Math.round(sr.top)} ih=${window.innerHeight} vv=${Math.round(window.visualViewport?.height ?? 0)} ph=${pr?.clientHeight ?? 0} pad=${padTop}/${padBot} s=${uiScale.toFixed(2)} pov=${pStyle?.overflowY ?? "?"}` : "Layout: n/a";
        const report = [
          `Weft Companion v${this.state.version}`,
          `Turn: ${this.state.publicView.turn}`,
          `Chat bound: ${this.state.chatId !== "__preview__" ? "yes" : "no"}`,
          `Preset: ${this.state.preset.isWeft ? this.state.preset.hasNpcLives ? "Weft v1.4.1" : "Weft" : this.state.preset.presetId ? "non-weft" : `none (${this.state.preset.error ?? "unlinked"})`}`,
          `Decisions API: ${this.state.capabilities.decisions ? "present" : "missing"}`,
          `Decision connections: ${this.state.decisionCatalog?.connections.length ?? 0} (supported=${this.state.decisionCatalog?.supported ? "yes" : "no"})`,
          `Decision selection: conn=${this.state.config.decisionConnectionId ? "custom" : "default"}, model=${this.state.config.decisionModel || "default"}`,
          `Profile: ${this.state.config.decisionProfile}`,
          layoutLine,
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
    if (action === "set_composer_mode" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, composerSendMode: el.value } });
    } else if (action === "set_decision_profile" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, decisionProfile: el.value } });
    } else if (action === "set_decision_connection" && el instanceof HTMLSelectElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, decisionConnectionId: el.value.trim(), decisionModel: "" }
      });
    } else if (action === "set_decision_model" && el instanceof HTMLSelectElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, decisionModel: el.value.trim() }
      });
    } else if (action === "set_recall_mode" && el instanceof HTMLSelectElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, memoryRecallMode: el.value }
      });
    } else if (action === "toggle_recall_secrets" && el instanceof HTMLInputElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, memoryRecallIncludeSecrets: el.checked }
      });
    } else if (action === "toggle_feature" && el instanceof HTMLInputElement) {
      const key = el.dataset.key;
      if (!key)
        return;
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          features: { ...this.state.config.features, [key]: el.checked }
        }
      });
    } else if (action === "set_ownership" && el instanceof HTMLSelectElement) {
      const key = el.dataset.key;
      if (!key)
        return;
      this.send({
        type: "update_config",
        config: { ...this.state.config, ownership: { ...this.state.config.ownership, [key]: el.value } }
      });
    } else if (action === "toggle_module" && el instanceof HTMLInputElement) {
      const id = el.dataset.id;
      const modules = this.state.modules.map((m) => m.id === id ? { ...m, enabled: el.checked } : m);
      this.send({ type: "save_modules", modules });
    } else if (action === "edit_module_content" && el instanceof HTMLTextAreaElement) {
      const id = el.dataset.id;
      const modules = this.state.modules.map((m) => m.id === id ? { ...m, content: el.value } : m);
      this.send({ type: "save_modules", modules });
    } else if (action === "set_preset_var_switch" && el instanceof HTMLInputElement) {
      this.send({
        type: "set_preset_vars",
        changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.checked ? 1 : 0 }]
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
    if (!el)
      return;
    if (el.type === "range" && el.dataset.action === "set_preset_var_number") {
      const pill = el.nextElementSibling;
      if (pill)
        pill.textContent = el.value;
      return;
    }
    const bind = el.dataset?.bind;
    if (!bind)
      return;
    if (bind === "timeskipSpan") {
      this.ui.timeskipSpan = el.value;
      return;
    }
    if (bind === "timeskipActivity") {
      this.ui.timeskipActivity = el.value;
      return;
    }
    let listKind = null;
    if (bind === "castSearch") {
      this.ui.castSearch = el.value;
      listKind = "cast";
    } else if (bind === "codexSearch") {
      this.ui.codexSearch = el.value;
      listKind = "codex";
    } else if (bind === "presetSearch") {
      this.ui.presetSearch = el.value;
      listKind = "preset";
    }
    if (listKind) {
      if (this.searchRaf !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(this.searchRaf);
      }
      const target = listKind;
      if (typeof window !== "undefined") {
        this.searchRaf = window.requestAnimationFrame(() => {
          this.searchRaf = null;
          this.updateListOnly(target);
        });
      } else {
        this.updateListOnly(target);
      }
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
    if (drawerTab?.onActivate) {
      let activateTimers = [];
      const unsubActivate = drawerTab.onActivate(() => {
        for (const t of activateTimers)
          clearTimeout(t);
        activateTimers = [];
        shell?.scheduleMeasure();
        activateTimers.push(setTimeout(() => shell?.scheduleMeasure(), 120));
        activateTimers.push(setTimeout(() => shell?.scheduleMeasure(), 350));
        const liveChatId = ctx.composer?.getState ? ctx.composer.getState().chatId ?? null : activeChatId;
        activeChatId = liveChatId;
        ctx.sendToBackend({ type: "get_state", chatId: liveChatId });
      });
      cleanupFns.push(() => {
        for (const t of activateTimers)
          clearTimeout(t);
        activateTimers = [];
      });
      if (unsubActivate)
        cleanupFns.push(unsubActivate);
    }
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
    info.textContent = !payload.preset.presetId ? `No active preset linked (${payload.preset.error ?? "unlinked"}).` : payload.preset.isWeft ? `${payload.preset.variables.length} schema variables synced · ${conflicts} conflict(s).` : "Active preset is not Weft Slow Burn (read-only mode).";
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
      const isChatSwitch = statePayload.reason === "chat_switch";
      if (isChatSwitch) {
        activeChatId = statePayload.chatId && statePayload.chatId !== "__preview__" ? statePayload.chatId : null;
      } else if (statePayload.chatId && activeChatId && statePayload.chatId !== "__preview__" && statePayload.chatId !== activeChatId) {
        return;
      } else if (!activeChatId && statePayload.chatId && statePayload.chatId !== "__preview__") {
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
      const nextId = st.chatId ?? null;
      if (nextId !== activeChatId) {
        activeChatId = nextId;
        ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
      }
    });
    cleanupFns.push(unsubComposer);
  }
  ctx.ready?.();
  ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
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
  setup,
  teardown
};
