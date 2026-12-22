export function buildV4Styles(): string {
  return `
/* === Weft Companion v4.2 — Studio Nocturne (Original Co-GM Deck) === */
.wc-shell{
  --wc-shell-h: calc(var(--app-scaled-viewport-height, 100dvh) - 124px);
  --wc-font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, "Segoe UI", Roboto, sans-serif;
  --wc-font-display: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, "Segoe UI", sans-serif;
  --wc-font-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --wc-r-lg: 16px;
  --wc-r-md: 12px;
  --wc-r-sm: 8px;
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  height:var(--wc-shell-h);
  min-height:360px;
  max-height:var(--app-scaled-viewport-height, 100dvh);
  background:
    radial-gradient(95% 36% at 12% 0%, var(--wc-bg-glow), transparent 65%),
    radial-gradient(70% 28% at 96% 8%, color-mix(in oklab, var(--wc-ok) 6%, transparent), transparent 60%),
    var(--wc-bg);
  color:var(--wc-text);
  font:400 0.875rem/1.42 var(--wc-font-sans);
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
.wc-mono{font-family:var(--wc-font-mono);font-size:0.71rem;font-variant-numeric:tabular-nums;}

/* Minimal top studio bar (46px) */
.wc-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:0 12px 0 14px;
  height:46px;
  min-height:46px;
  border-bottom:1px solid var(--wc-border);
  background:color-mix(in oklab, var(--wc-surface) 88%, transparent);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  flex-shrink:0;
}
.wc-brand{
  display:inline-flex;
  align-items:center;
  gap:7px;
  flex-shrink:0;
}
.wc-live-dot{
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--wc-ok);
  box-shadow:0 0 0 3px var(--wc-ok-soft);
  flex-shrink:0;
}
.wc-live-dot.idle{background:var(--wc-text-mute);box-shadow:none;}
.wc-brand-mark{
  font-family:var(--wc-font-display);
  font-size:0.9rem;
  font-weight:700;
  letter-spacing:-0.02em;
  color:var(--wc-text);
}
.wc-brand-turn{
  font-family:var(--wc-font-mono);
  font-size:0.69rem;
  padding:2px 6px;
  border-radius:6px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  color:var(--wc-text-dim);
}
.wc-health{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  overflow-x:auto;
  scrollbar-width:none;
  flex:1;
  justify-content:flex-end;
}
.wc-health::-webkit-scrollbar{display:none;}
.wc-status-link{
  appearance:none;
  border:1px solid transparent;
  background:transparent;
  border-radius:999px;
  padding:3px 7px;
  min-height:26px;
  display:inline-flex;
  align-items:center;
  gap:5px;
  color:var(--wc-text-dim);
  font-size:0.69rem;
  font-weight:600;
  white-space:nowrap;
  cursor:pointer;
  flex:0 0 auto;
}
.wc-status-link:hover,.wc-status-link:active{background:var(--wc-surface-alt);color:var(--wc-text);}
.wc-status-link.ok .wc-dot{background:var(--wc-ok);}
.wc-status-link.warn{color:var(--wc-warn);background:var(--wc-warn-soft);}
.wc-status-link.warn .wc-dot{background:var(--wc-warn);}
.wc-status-link.danger{color:var(--wc-danger);background:var(--wc-danger-soft);}
.wc-status-link.danger .wc-dot{background:var(--wc-danger);}
.wc-status-link.accent{color:var(--wc-accent-text);}
.wc-status-link.accent .wc-dot{background:var(--wc-accent);}
.wc-dot{width:5px;height:5px;border-radius:50%;background:var(--wc-text-mute);flex-shrink:0;}

.wc-icon-btn{
  flex:0 0 auto;
  width:32px;
  height:32px;
  min-width:32px;
  min-height:32px;
  border-radius:9px;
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
  border-radius:10px;
  font-size:0.78rem;
  font-weight:550;
  border:1px solid var(--wc-border-strong);
  background:var(--wc-surface-lift);
  color:var(--wc-text);
  flex-shrink:0;
}
.wc-toast.ok{border-color:color-mix(in oklab,var(--wc-ok) 45%,transparent);background:var(--wc-ok-soft);color:var(--wc-ok);}
.wc-toast.error{border-color:color-mix(in oklab,var(--wc-danger) 45%,transparent);background:var(--wc-danger-soft);color:var(--wc-danger);}
.wc-toast[hidden]{display:none;}

/* Main scroll container */
.wc-body{
  flex:1 1 auto;
  overflow-y:auto;
  overflow-x:hidden;
  overflow-anchor:none;
  overscroll-behavior-y:contain;
  -webkit-overflow-scrolling:touch;
  scroll-padding-bottom:20px;
  padding:12px 12px 24px;
  display:flex;
  flex-direction:column;
  gap:10px;
  scrollbar-width:thin;
  scrollbar-color:var(--wc-border-strong) transparent;
}
.wc-body > *{width:100%;max-width:720px;margin-inline:auto;flex-shrink:0;}
.wc-list-stack{display:flex;flex-direction:column;gap:8px;flex-shrink:0;}

/* Frosted Studio Surface Tile */
.wc-tile{
  background:linear-gradient(180deg, color-mix(in oklab, var(--wc-surface-lift) 38%, var(--wc-surface)) 0%, var(--wc-surface) 100%);
  border:1px solid var(--wc-border);
  border-radius:var(--wc-r-lg);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.055);
  padding:13px 14px;
  display:flex;
  flex-direction:column;
  gap:10px;
  flex-shrink:0;
  contain:layout style paint;
}
.wc-tile.flush{padding:0;overflow:hidden;}
.wc-tile.hero{
  background:
    radial-gradient(110% 100% at 100% 0%, var(--wc-accent-soft), transparent 58%),
    linear-gradient(180deg, color-mix(in oklab, var(--wc-surface-lift) 50%, var(--wc-surface)) 0%, var(--wc-surface) 100%);
  border-color:var(--wc-border-strong);
  padding:15px 15px 13px;
}
.wc-tile.console{
  border-color:color-mix(in oklab, var(--wc-accent) 26%, var(--wc-border));
  background:
    radial-gradient(120% 80% at 0% 100%, color-mix(in oklab, var(--wc-accent) 7%, transparent), transparent 65%),
    var(--wc-surface);
}
.wc-tile.warn-tile{
  background:linear-gradient(180deg, var(--wc-warn-soft) 0%, color-mix(in oklab, var(--wc-warn-soft) 55%, var(--wc-surface)) 100%);
  border-color:color-mix(in oklab, var(--wc-warn) 38%, transparent);
}
.wc-lazy{
  content-visibility:auto;
  contain-intrinsic-size:auto 96px;
}

/* Section header inside tiles */
.wc-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.wc-eyebrow{
  font-family:var(--wc-font-mono);
  font-size:0.65rem;
  font-weight:600;
  letter-spacing:0.1em;
  text-transform:uppercase;
  color:var(--wc-text-mute);
}
.wc-title{
  font-family:var(--wc-font-display);
  font-size:0.94rem;
  font-weight:650;
  letter-spacing:-0.012em;
  color:var(--wc-text);
}
.wc-hero-place{
  font-family:var(--wc-font-display);
  font-size:1.22rem;
  font-weight:700;
  line-height:1.2;
  letter-spacing:-0.025em;
  color:var(--wc-text);
  text-wrap:balance;
}
.wc-hero-meta{
  display:flex;
  flex-wrap:wrap;
  gap:4px 12px;
  align-items:center;
  font-family:var(--wc-font-mono);
  font-size:0.71rem;
  color:var(--wc-text-dim);
}
.wc-meta-item{display:inline-flex;align-items:center;gap:4px;}
.wc-subtle{font-size:0.79rem;color:var(--wc-text-dim);line-height:1.42;overflow-wrap:break-word;}
.wc-mute{font-size:0.72rem;color:var(--wc-text-mute);line-height:1.35;}

/* 3-column Co-GM Telemetry Bento (shows invisible value chat never shows!) */
.wc-bento-3{
  display:grid;
  grid-template-columns:repeat(3, minmax(0, 1fr));
  gap:8px;
}
.wc-metric{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.045);
  border-radius:var(--wc-r-md);
  padding:9px 10px;
  display:flex;
  flex-direction:column;
  gap:2px;
  min-width:0;
}
.wc-metric-label{
  font-family:var(--wc-font-mono);
  font-size:0.59rem;
  letter-spacing:0.08em;
  text-transform:uppercase;
  color:var(--wc-text-mute);
}
.wc-metric-val{
  font-family:var(--wc-font-display);
  font-size:1.05rem;
  font-weight:700;
  letter-spacing:-0.02em;
  color:var(--wc-text);
  font-variant-numeric:tabular-nums;
  line-height:1.15;
}
.wc-metric-val.accent{color:var(--wc-accent-text);}
.wc-metric-val.ok{color:var(--wc-ok);}
.wc-metric-sub{
  font-size:0.67rem;
  color:var(--wc-text-dim);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

/* Segmented Arc Progress Bar */
.wc-stepper{
  display:grid;
  grid-template-columns:repeat(5, minmax(0, 1fr));
  gap:5px;
  padding-top:3px;
}
.wc-step{
  appearance:none;
  border:0;
  background:transparent;
  padding:3px 0 0;
  min-width:0;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:5px;
  cursor:pointer;
  color:var(--wc-text-mute);
  font-family:var(--wc-font-mono);
  font-size:0.58rem;
  letter-spacing:0.03em;
  text-transform:uppercase;
  white-space:nowrap;
}
.wc-step::before{
  content:"";
  width:100%;
  height:3px;
  border-radius:999px;
  background:var(--wc-surface-lift);
}
.wc-step.done{color:var(--wc-text-dim);}
.wc-step.done::before{background:color-mix(in oklab, var(--wc-accent) 46%, transparent);}
.wc-step.active{color:var(--wc-accent-text);font-weight:700;}
.wc-step.active::before{
  background:var(--wc-accent);
  box-shadow:0 0 8px color-mix(in oklab, var(--wc-accent) 55%, transparent);
}

/* Small crisp tags */
.wc-tag{
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:2px 7px;
  min-height:20px;
  border-radius:6px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-family:var(--wc-font-mono);
  font-size:0.65rem;
  font-weight:600;
  white-space:nowrap;
}
button.wc-tag{cursor:pointer;}
.wc-tag.ok{color:var(--wc-ok);border-color:color-mix(in oklab,var(--wc-ok) 32%,transparent);background:var(--wc-ok-soft);}
.wc-tag.warn{color:var(--wc-warn);border-color:color-mix(in oklab,var(--wc-warn) 36%,transparent);background:var(--wc-warn-soft);}
.wc-tag.danger{color:var(--wc-danger);border-color:color-mix(in oklab,var(--wc-danger) 40%,transparent);background:var(--wc-danger-soft);}
.wc-tag.accent{color:var(--wc-accent-text);border-color:color-mix(in oklab,var(--wc-accent) 42%,transparent);background:var(--wc-accent-soft);}
.wc-tag.rar-rare{color:#7cc0ff;border-color:rgba(124,192,255,.3);}
.wc-tag.rar-uncommon{color:var(--wc-ok);border-color:color-mix(in oklab,var(--wc-ok) 32%,transparent);}
.wc-tag.rar-epic{color:#c9a2ff;border-color:rgba(201,162,255,.3);}
.wc-tag.rar-legendary,.wc-tag.rar-mythic,.wc-tag.rar-artifact{color:var(--wc-warn);border-color:color-mix(in oklab,var(--wc-warn) 40%,transparent);}

/* Director Queue items */
.wc-queue-item{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:8px;
  padding:8px 10px;
  border-radius:10px;
  border:1px solid color-mix(in oklab, var(--wc-accent) 32%, transparent);
  background:var(--wc-accent-soft);
  font-size:0.79rem;
  line-height:1.38;
  color:var(--wc-text);
}
.wc-queue-item.guardrail{
  border-color:color-mix(in oklab, var(--wc-warn) 38%, transparent);
  background:var(--wc-warn-soft);
}

/* Alert item */
.wc-alert-item{
  display:flex;
  flex-direction:column;
  gap:5px;
  padding:9px 11px;
  border-radius:10px;
  background:color-mix(in oklab, var(--wc-bg) 42%, transparent);
  border:1px solid color-mix(in oklab, var(--wc-warn) 28%, transparent);
}
.wc-alert-msg{font-size:0.8rem;font-weight:600;color:var(--wc-text);}
.wc-alert-quote{
  font-size:0.76rem;
  font-style:italic;
  color:var(--wc-text-dim);
  padding-left:8px;
  border-left:2px solid var(--wc-warn);
  word-break:break-word;
}

/* Turn-0 Readiness list */
.wc-ready-list{
  display:flex;
  flex-direction:column;
  border-radius:var(--wc-r-md);
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  overflow:hidden;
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
.wc-ready-label{font-size:0.82rem;font-weight:600;color:var(--wc-text);}
.wc-ready-sub{font-size:0.72rem;color:var(--wc-text-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}

/* Cast Chemistry & Expandable Dossier */
.wc-cast-card{
  background:linear-gradient(180deg, color-mix(in oklab, var(--wc-surface-lift) 30%, var(--wc-surface)) 0%, var(--wc-surface) 100%);
  border:1px solid var(--wc-border);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.05);
  border-radius:var(--wc-r-lg);
  overflow:hidden;
}
.wc-npc-summary{
  list-style:none;
  padding:11px 13px;
  cursor:pointer;
  display:flex;
  flex-direction:column;
  gap:9px;
}
.wc-npc-summary::-webkit-details-marker{display:none;}
.wc-npc-summary:active{background:var(--wc-surface-alt);}
.wc-npc-top{display:flex;align-items:center;gap:10px;}
.wc-avatar{
  width:34px;
  height:34px;
  border-radius:10px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-family:var(--wc-font-display);
  font-size:0.9rem;
  font-weight:700;
  color:var(--wc-text);
  background:var(--wc-surface-lift);
  border:1px solid var(--wc-border-strong);
  flex-shrink:0;
}
.wc-avatar.present{
  border-color:color-mix(in oklab, var(--wc-ok) 65%, transparent);
  background:var(--wc-ok-soft);
  color:var(--wc-ok);
}
.wc-avatar.sm{width:30px;height:30px;font-size:0.8rem;border-radius:9px;}
.wc-npc-name{
  font-family:var(--wc-font-display);
  font-size:0.92rem;
  font-weight:650;
  color:var(--wc-text);
  letter-spacing:-0.01em;
  line-height:1.2;
}
.wc-npc-sub{font-size:0.72rem;color:var(--wc-text-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wc-npc-meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;}
.wc-mini-bar{display:flex;flex-direction:column;gap:4px;min-width:0;}
.wc-mini-bar-meta{
  display:flex;
  justify-content:space-between;
  font-family:var(--wc-font-mono);
  font-size:0.62rem;
  color:var(--wc-text-mute);
  text-transform:uppercase;
}
.wc-mini-track{height:4px;border-radius:999px;background:var(--wc-surface-lift);overflow:hidden;}
.wc-mini-fill{height:100%;border-radius:999px;background:var(--wc-meter,var(--wc-accent));}

.wc-npc-dossier{
  padding:11px 13px 13px;
  border-top:1px solid var(--wc-border);
  background:color-mix(in oklab, var(--wc-bg) 40%, var(--wc-surface));
  display:flex;
  flex-direction:column;
  gap:10px;
}
.wc-chev{color:var(--wc-text-mute);display:inline-flex;flex-shrink:0;}
details[open] > summary .wc-chev{transform:rotate(180deg);}

/* Full Meter Bars */
.wc-bar-row{display:flex;flex-direction:column;gap:4px;}
.wc-bar-meta{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-family:var(--wc-font-mono);font-size:0.67rem;color:var(--wc-text-dim);}
.wc-bar-name{font-weight:600;color:var(--wc-text);text-transform:uppercase;letter-spacing:0.04em;}
.wc-bar-stage{font-family:var(--wc-font-sans);font-size:0.68rem;color:var(--wc-text-mute);font-weight:400;text-transform:none;letter-spacing:0;}
.wc-bar{height:5px;border-radius:999px;background:var(--wc-surface-lift);overflow:hidden;}
.wc-bar-fill{height:100%;border-radius:999px;background:var(--wc-meter,var(--wc-accent));}
.wc-m-bond{--wc-meter:var(--wc-bond);}
.wc-m-spark{--wc-meter:var(--wc-spark);}
.wc-m-heat{--wc-meter:var(--wc-heat);}
.wc-m-hp{--wc-meter:var(--wc-hp);}
.wc-m-sp{--wc-meter:var(--wc-sp);}
.wc-m-mp{--wc-meter:var(--wc-mp);}
.wc-m-xp{--wc-meter:var(--wc-xp);}

/* Optional Choice Mirror (OFF by default — only renders if user opts in!) */
.wc-choice-list{display:flex;flex-direction:column;}
.wc-choice{
  width:100%;
  appearance:none;
  text-align:left;
  padding:11px 13px;
  border:0;
  border-top:1px solid var(--wc-border);
  border-left:3px solid var(--wc-k,var(--wc-accent));
  background:transparent;
  color:var(--wc-text);
  cursor:pointer;
  display:flex;
  flex-direction:column;
  gap:4px;
}
.wc-choice:active{background:var(--wc-surface-alt);}
.wc-choice-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-family:var(--wc-font-mono);font-size:0.64rem;text-transform:uppercase;color:var(--wc-text-mute);}
.wc-choice-kind{color:var(--wc-k,var(--wc-accent-text));font-weight:700;}
.wc-choice-text{font-size:0.84rem;line-height:1.4;color:var(--wc-text);}
.wc-act-em{font-style:italic;color:var(--wc-text-dim);}
.wc-act-q{color:var(--wc-text);font-weight:550;}
.wc-choice-foot{font-size:0.72rem;color:var(--wc-text-mute);}
.wc-k-careful{--wc-k:#58d4b0;}
.wc-k-investigate{--wc-k:#6eb2f7;}
.wc-k-social{--wc-k:#e5b96b;}
.wc-k-action{--wc-k:#f27474;}
.wc-k-intimate{--wc-k:#f28cb1;}
.wc-k-wild{--wc-k:#a898f7;}

/* Clean Ledger Rows */
.wc-ledger{display:flex;flex-direction:column;}
.wc-ledger-row{
  padding:9px 0;
  border-bottom:1px solid var(--wc-border);
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
}
.wc-ledger-row:first-child{padding-top:2px;}
.wc-ledger-row:last-child{border-bottom:0;padding-bottom:2px;}
.wc-ledger-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;}
.wc-ledger-title{font-size:0.82rem;font-weight:550;color:var(--wc-text);line-height:1.35;}

/* Grids */
.wc-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.wc-grid-2-resp{display:grid;grid-template-columns:1fr;gap:8px;}
.wc-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;}
@container wc-shell (inline-size >= 400px){
  .wc-grid-2-resp{grid-template-columns:repeat(2,minmax(0,1fr));}
}
.wc-stat-box{
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:10px;
  padding:9px 8px;
  display:flex;
  flex-direction:column;
  gap:1px;
  align-items:center;
}
.wc-stat-label{font-family:var(--wc-font-mono);font-size:0.61rem;color:var(--wc-text-mute);text-transform:uppercase;letter-spacing:0.08em;}
.wc-stat-val{font-family:var(--wc-font-display);font-size:1.08rem;font-weight:700;color:var(--wc-text);font-variant-numeric:tabular-nums;}
.wc-stat-sub{font-family:var(--wc-font-mono);font-size:0.66rem;color:var(--wc-text-dim);}

/* Tactile Buttons */
.wc-btn{
  appearance:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:40px;
  padding:0 13px;
  border-radius:10px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:0.8rem;
  font-weight:600;
  cursor:pointer;
  white-space:nowrap;
}
.wc-btn:active{background:var(--wc-surface-lift);transform:scale(0.985);}
.wc-btn.primary{
  background:linear-gradient(180deg, var(--wc-accent) 0%, var(--wc-accent-2) 100%);
  border-color:color-mix(in oklab, var(--wc-accent) 85%, white);
  color:var(--wc-accent-ink);
  box-shadow:0 2px 10px color-mix(in oklab, var(--wc-accent) 24%, transparent);
}
.wc-btn.ghost{border-color:transparent;background:transparent;color:var(--wc-text-dim);padding:0 7px;}
.wc-btn.ghost:active{color:var(--wc-text);background:var(--wc-surface-alt);}
.wc-btn.sm{min-height:36px;padding:0 11px;font-size:0.75rem;}
.wc-btn.xs{min-height:28px;padding:0 9px;font-size:0.7rem;border-radius:7px;}
.wc-btn.active{background:var(--wc-accent-soft);border-color:color-mix(in oklab,var(--wc-accent) 55%,transparent);color:var(--wc-accent-text);}
.wc-btn.danger{color:var(--wc-danger);border-color:color-mix(in oklab,var(--wc-danger) 40%,transparent);background:var(--wc-danger-soft);}
.wc-btn:disabled,.wc-btn[aria-busy="true"]{opacity:0.52;cursor:wait;pointer-events:none;}
.wc-btn-grow{flex:1 1 0;min-width:110px;}

.wc-link-btn{
  appearance:none;
  border:0;
  background:transparent;
  padding:2px 0;
  font-size:0.74rem;
  font-weight:550;
  color:var(--wc-accent-text);
  cursor:pointer;
}

.wc-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
.wc-row-between{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;}
.wc-stack{display:flex;flex-direction:column;gap:8px;}
.wc-nowrap{display:flex;gap:6px;align-items:center;}
.wc-nowrap > .wc-input{flex:1 1 auto;min-width:0;}
.wc-nowrap > .wc-btn{flex-shrink:0;}

/* Inputs (16px minimum prevents iOS/Android auto-zoom) */
.wc-search-wrap{position:relative;display:flex;align-items:center;}
.wc-search-ico{position:absolute;left:11px;color:var(--wc-text-mute);pointer-events:none;display:flex;}
.wc-input,.wc-select,.wc-textarea{
  width:100%;
  min-height:40px;
  padding:8px 11px;
  border-radius:10px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:1rem;
  line-height:1.35;
}
.wc-search-wrap .wc-input{padding-left:34px;}
.wc-textarea{min-height:78px;resize:vertical;font-size:0.86rem;}
.wc-input::placeholder,.wc-textarea::placeholder{color:var(--wc-text-mute);}
.wc-input:focus-visible,.wc-select:focus-visible,.wc-textarea:focus-visible,.wc-btn:focus-visible,.wc-nav-btn:focus-visible,.wc-chip:focus-visible,.wc-step:focus-visible,.wc-tab:focus-visible{
  outline:1.5px solid var(--wc-accent);
  outline-offset:1px;
}

/* Segmented Tabs (Codex & Cast filter) */
.wc-tabs{
  display:flex;
  gap:4px;
  overflow-x:auto;
  scrollbar-width:none;
  padding:3px;
  border-radius:11px;
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
}
.wc-tabs::-webkit-scrollbar{display:none;}
.wc-tab{
  appearance:none;
  border:0;
  background:transparent;
  color:var(--wc-text-dim);
  padding:7px 10px;
  border-radius:8px;
  font-size:0.74rem;
  font-weight:600;
  white-space:nowrap;
  cursor:pointer;
  display:inline-flex;
  align-items:center;
  gap:5px;
  flex:1 0 auto;
  justify-content:center;
}
.wc-tab.active{
  background:var(--wc-surface-lift);
  color:var(--wc-text);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);
}
.wc-tab-n{font-family:var(--wc-font-mono);font-size:0.63rem;color:var(--wc-text-mute);}
.wc-tab.active .wc-tab-n{color:var(--wc-accent-text);}

/* Co-GM Whisper, Quick Dials & Meter Trends */
.wc-whisper{
  display:flex;
  align-items:flex-start;
  gap:6px;
  margin-top:2px;
  padding:6px 9px;
  border-radius:9px;
  background:var(--wc-accent-soft);
  border:1px solid var(--wc-border-strong);
  color:var(--wc-accent-text);
  font-size:0.74rem;
  line-height:1.35;
}
.wc-whisper svg{flex:0 0 13px;width:13px;height:13px;margin-top:2px;opacity:0.9;}
.wc-quick-dials{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:6px;
}
.wc-dial{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding:5px 8px;
  border-radius:10px;
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  font-size:0.68rem;
  font-weight:600;
  color:var(--wc-text-dim);
  min-width:0;
}
.wc-dial-sel{
  min-height:26px !important;
  padding:2px 6px !important;
  font-size:0.7rem !important;
  width:auto;
  max-width:66%;
  min-width:0;
}
.wc-trend{
  font-family:var(--wc-font-mono);
  font-size:0.56rem;
  font-weight:700;
  margin-left:4px;
}
.wc-trend.up{color:var(--wc-ok);}
.wc-trend.down{color:var(--wc-danger);}

/* In-app Guide */
.wc-guide-list{display:flex;flex-direction:column;gap:8px;}
.wc-guide-item{
  display:flex;
  align-items:flex-start;
  gap:9px;
  padding:8px 10px;
  border-radius:10px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
}
.wc-guide-num{
  flex:0 0 20px;
  width:20px;
  min-width:20px;
  height:20px;
  aspect-ratio:1/1;
  padding:0;
  line-height:1;
  border-radius:999px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  font-family:var(--wc-font-mono);
  font-size:0.68rem;
  font-weight:700;
  color:var(--wc-accent-ink);
  background:var(--wc-accent);
  margin-top:1px;
}
.wc-guide-copy{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:0.78rem;line-height:1.38;}
.wc-guide-copy strong{color:var(--wc-text);font-weight:650;}
.wc-guide-copy code{
  font-family:var(--wc-font-mono);
  font-size:0.7rem;
  padding:0 4px;
  border-radius:4px;
  background:var(--wc-surface-lift);
  color:var(--wc-accent-text);
}

/* Smooth horizontal chips */
.wc-chip-row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:1px;}
.wc-chip-row::-webkit-scrollbar{display:none;}
.wc-chip{
  flex:0 0 auto;
  min-height:31px;
  padding:0 11px;
  border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:0.73rem;
  font-weight:550;
  display:inline-flex;
  align-items:center;
  gap:4px;
  cursor:pointer;
  white-space:nowrap;
}
.wc-chip:active{background:var(--wc-surface-lift);color:var(--wc-text);}
.wc-chip.active{
  background:var(--wc-accent-soft);
  color:var(--wc-accent-text);
  border-color:color-mix(in oklab, var(--wc-accent) 48%, transparent);
}

/* Spoiler & Preformatted Artifact */
.wc-spoiler{
  padding:9px 11px;
  border-radius:10px;
  background:var(--wc-surface-alt);
  border:1px dashed var(--wc-border-strong);
  display:flex;
  flex-direction:column;
  gap:5px;
}
.wc-pre{
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:10px;
  padding:10px 12px;
  font-family:var(--wc-font-mono);
  font-size:0.73rem;
  line-height:1.48;
  margin:0;
  color:var(--wc-text-dim);
}

/* Timeline vertical rail */
.wc-timeline{display:flex;flex-direction:column;position:relative;padding-left:16px;}
.wc-timeline::before{content:"";position:absolute;left:4px;top:7px;bottom:7px;width:1.5px;background:var(--wc-border);}
.wc-tl-item{position:relative;padding:0 0 11px;}
.wc-tl-item:last-child{padding-bottom:0;}
.wc-tl-item::before{
  content:"";
  position:absolute;
  left:-15px;
  top:5px;
  width:8px;
  height:8px;
  border-radius:50%;
  background:var(--wc-surface);
  border:2px solid var(--wc-accent);
}
.wc-tl-item.timeskip::before{background:var(--wc-warn);border-color:var(--wc-warn);}

/* Accordion Tile */
.wc-fold{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.045);
  border-radius:var(--wc-r-lg);
  overflow:hidden;
  flex-shrink:0;
}
.wc-fold > summary{
  list-style:none;
  padding:13px 14px;
  min-height:48px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  font-family:var(--wc-font-display);
  font-weight:650;
  font-size:0.86rem;
  cursor:pointer;
  color:var(--wc-text);
}
.wc-fold > summary::-webkit-details-marker{display:none;}
.wc-fold > summary > span:first-child{min-width:0;flex:1 1 auto;display:inline-flex;align-items:center;gap:7px;}
.wc-fold > summary > span.wc-row{flex-wrap:nowrap;flex-shrink:0;gap:6px;}
.wc-fold-body{
  padding:2px 14px 14px;
  border-top:1px solid var(--wc-border);
  display:flex;
  flex-direction:column;
  gap:10px;
}
.wc-setting-group{
  display:flex;
  flex-direction:column;
  gap:7px;
  padding:9px 0 0;
  border-top:1px solid var(--wc-border);
}
.wc-setting-group:first-child{border-top:0;padding-top:4px;}
.wc-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:38px;font-size:0.82rem;}

/* Tactile Switch */
.wc-switch{
  appearance:none;
  -webkit-appearance:none;
  width:40px;
  height:23px;
  min-width:40px;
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
  width:17px;
  height:17px;
  border-radius:50%;
  background:var(--wc-text-dim);
}
.wc-switch:checked{background:var(--wc-accent);border-color:var(--wc-accent);}
.wc-switch:checked::after{left:19px;background:var(--wc-accent-ink);}

/* Calm Grouped Settings (native mobile Settings feel — zero nested box soup!) */
.wc-group-wrap{display:flex;flex-direction:column;gap:6px;}
.wc-group-label{
  padding:2px 4px 0;
  font-family:var(--wc-font-mono);
  font-size:0.62rem;
  font-weight:600;
  letter-spacing:0.1em;
  text-transform:uppercase;
  color:var(--wc-text-mute);
}
.wc-group{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.045);
  border-radius:var(--wc-r-lg);
  overflow:hidden;
}
.wc-group-row{
  padding:11px 14px;
  border-bottom:1px solid var(--wc-border);
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  min-height:46px;
}
.wc-group-row:last-child{border-bottom:0;}
.wc-group-row.col{flex-direction:column;align-items:stretch;gap:8px;}
.wc-group-row-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px;}
.wc-group-row-title{font-size:0.84rem;font-weight:550;color:var(--wc-text);line-height:1.3;}
.wc-group-row-sub{font-size:0.71rem;color:var(--wc-text-mute);line-height:1.35;}

/* 2x2 / 3x1 / 4x1 Pill Segmented Control */
.wc-seg-pills{
  display:grid;
  grid-auto-flow:column;
  grid-auto-columns:1fr;
  gap:3px;
  padding:3px;
  border-radius:11px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
}
.wc-seg-pill{
  appearance:none;
  border:0;
  background:transparent;
  color:var(--wc-text-dim);
  min-height:33px;
  padding:0 6px;
  border-radius:8px;
  font-size:0.72rem;
  font-weight:600;
  cursor:pointer;
  white-space:nowrap;
}
.wc-seg-pill.active{
  background:var(--wc-accent);
  color:var(--wc-accent-ink);
  box-shadow:0 1px 6px color-mix(in oklab, var(--wc-accent) 28%, transparent);
}

/* Visual Theme Preview Cards (featured 2x2) */
.wc-theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.wc-theme-card{
  appearance:none;
  text-align:left;
  border-radius:12px;
  border:1.5px solid var(--wc-border);
  background:var(--wc-surface-alt);
  padding:8px;
  display:flex;
  flex-direction:column;
  gap:7px;
  cursor:pointer;
  min-width:0;
}
.wc-theme-card.active{
  border-color:var(--wc-accent);
  background:var(--wc-accent-soft);
}
.wc-theme-mock{
  height:44px;
  border-radius:8px;
  padding:7px 8px;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  border:1px solid rgba(128,128,128,.22);
}
.wc-theme-mock-bar{height:5px;width:54%;border-radius:999px;opacity:0.8;}
.wc-theme-mock-row{display:flex;align-items:center;justify-content:space-between;}
.wc-theme-mock-pill{height:7px;width:28px;border-radius:999px;}
.wc-theme-mock-dot{width:7px;height:7px;border-radius:50%;}
.wc-theme-card-foot{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  font-size:0.77rem;
  font-weight:650;
  color:var(--wc-text);
}

/* Compact Theme Swatches (legacy drawer) */
.wc-swatch-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}
@container wc-shell (inline-size < 330px){
  .wc-swatch-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
}
.wc-swatch{
  min-height:40px;
  min-width:0;
  border-radius:10px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:0.7rem;
  font-weight:600;
  display:flex;
  align-items:center;
  gap:5px;
  padding:0 6px;
  cursor:pointer;
  white-space:nowrap;
  overflow:hidden;
}
.wc-swatch.active{
  border-color:var(--wc-accent);
  color:var(--wc-accent-text);
  background:var(--wc-accent-soft);
}
.wc-swatch-chip{
  width:13px;
  height:13px;
  border-radius:4px;
  display:flex;
  align-items:flex-end;
  justify-content:flex-end;
  padding:2px;
  border:1px solid rgba(128,128,128,.35);
  flex-shrink:0;
}
.wc-swatch-dot{width:5px;height:5px;border-radius:50%;}
.wc-seg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}

/* Sticky Cast/Codex filter header */
.wc-sticky-tools{
  position:sticky;
  top:-12px;
  z-index:3;
  padding:12px 0 6px;
  margin-top:-12px;
  background:color-mix(in oklab, var(--wc-bg) 92%, transparent);
  backdrop-filter:blur(10px);
  -webkit-backdrop-filter:blur(10px);
  display:flex;
  flex-direction:column;
  gap:7px;
}

/* Empty state */
.wc-empty{
  padding:24px 16px;
  text-align:center;
  display:flex;
  flex-direction:column;
  gap:6px;
  align-items:center;
  color:var(--wc-text-dim);
  font-size:0.81rem;
}

/* Frosted Bottom Dock */
.wc-nav{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  border-top:1px solid var(--wc-border);
  background:color-mix(in oklab, var(--wc-surface) 92%, transparent);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  flex-shrink:0;
  padding:4px 6px max(6px, env(safe-area-inset-bottom, 0px));
  gap:2px;
}
.wc-nav-btn{
  appearance:none;
  background:transparent;
  border:0;
  color:var(--wc-text-mute);
  min-height:48px;
  border-radius:11px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:2px;
  font-size:0.64rem;
  font-weight:600;
  letter-spacing:0.015em;
  cursor:pointer;
  position:relative;
}
.wc-nav-btn[aria-selected="true"],.wc-nav-btn.active{
  color:var(--wc-accent-text);
  background:var(--wc-accent-soft);
}
.wc-badge{
  position:absolute;
  top:4px;
  left:calc(50% + 5px);
  min-width:15px;
  height:15px;
  padding:0 4px;
  border-radius:999px;
  background:var(--wc-accent);
  color:var(--wc-accent-ink);
  font-family:var(--wc-font-mono);
  font-size:0.57rem;
  font-weight:700;
  line-height:15px;
  text-align:center;
}

@media (prefers-reduced-motion: no-preference){
  .wc-btn,.wc-chip,.wc-nav-btn,.wc-swatch,.wc-chev,.wc-switch::after,.wc-switch,.wc-tab{
    transition:background .14s ease,border-color .14s ease,color .14s ease,transform .1s ease,left .14s ease;
  }
  .wc-bar-fill,.wc-mini-fill{transition:width .24s ease;}
  @keyframes wcPulse{
    0%,100%{box-shadow:0 0 0 2px var(--wc-ok-soft);}
    50%{box-shadow:0 0 0 5px transparent;}
  }
  .wc-live-dot:not(.idle){animation:wcPulse 2.6s ease-in-out infinite;}
}

@media (forced-colors: active){
  .wc-tile,.wc-metric,.wc-btn,.wc-chip,.wc-tag,.wc-nav-btn.active,.wc-fab,.wc-float-win{border:1px solid CanvasText;}
}

/* === Floating Chat Button & Pop-Out Window === */
.wc-float-root{
  position:fixed;
  inset:0;
  z-index:900;
  pointer-events:none;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",system-ui,"Segoe UI",Roboto,sans-serif;
}
.wc-float-backdrop{
  position:fixed;
  inset:0;
  background:transparent;
  pointer-events:none;
}
.wc-float-backdrop[hidden]{display:none !important;}

.wc-fab{
  position:fixed;
  width:48px;
  height:48px;
  border-radius:16px;
  border:1px solid color-mix(in oklab, var(--wc-accent) 42%, var(--wc-border-strong));
  background:color-mix(in oklab, var(--wc-surface) 90%, var(--wc-accent) 10%);
  color:var(--wc-accent-text);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0;
  cursor:grab;
  pointer-events:auto;
  touch-action:none;
  user-select:none;
  -webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;
  backdrop-filter:blur(14px);
  -webkit-backdrop-filter:blur(14px);
  box-shadow:
    0 10px 28px rgba(0,0,0,0.42),
    0 0 0 1px color-mix(in oklab, var(--wc-accent) 18%, transparent),
    inset 0 1px 0 rgba(255,255,255,0.08);
  transition:left .2s cubic-bezier(.22,1,.36,1),top .2s cubic-bezier(.22,1,.36,1),transform .14s ease,background .16s ease,border-color .16s ease,color .16s ease;
  z-index:902;
}
.wc-fab:hover{
  transform:translateY(-1px) scale(1.03);
  border-color:color-mix(in oklab, var(--wc-accent) 72%, var(--wc-border-strong));
}
.wc-fab:active{transform:scale(0.95);}
.wc-fab.dragging{
  cursor:grabbing;
  transition:none;
  transform:scale(1.06);
}
.wc-fab.active{
  background:var(--wc-accent);
  color:var(--wc-accent-ink);
  border-color:transparent;
  box-shadow:
    0 12px 30px color-mix(in oklab, var(--wc-accent) 36%, rgba(0,0,0,0.42)),
    inset 0 1px 0 rgba(255,255,255,0.22);
}
.wc-fab[hidden]{display:none !important;}
.wc-float-root.open .wc-fab{
  opacity:0;
  pointer-events:none;
  transform:scale(0.75);
}
.wc-fab-ico{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  pointer-events:none;
}
.wc-fab-badge{
  position:absolute;
  top:-4px;
  right:-4px;
  min-width:18px;
  height:18px;
  padding:0 5px;
  border-radius:999px;
  background:var(--wc-warn);
  color:#111318;
  font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;
  font-size:0.62rem;
  font-weight:800;
  line-height:18px;
  text-align:center;
  border:2px solid var(--wc-bg);
  box-shadow:0 2px 6px rgba(0,0,0,0.35);
  pointer-events:none;
}
.wc-fab-badge[hidden]{display:none !important;}
.wc-fab-badge.error{background:var(--wc-danger);color:#fff;}

.wc-float-win{
  position:fixed;
  display:flex;
  flex-direction:column;
  overflow:hidden;
  border-radius:18px;
  border:1px solid var(--wc-border-strong);
  background:var(--wc-bg);
  color:var(--wc-text);
  box-shadow:0 24px 64px rgba(0,0,0,0.58),0 0 0 1px rgba(255,255,255,0.04);
  pointer-events:auto;
  overscroll-behavior:contain;
  z-index:901;
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
}
.wc-float-win[hidden]{display:none !important;}
.wc-float-win.dragging{transition:none;user-select:none;}
.wc-float-head{
  height:36px;
  min-height:36px;
  padding:0 6px 0 12px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  background:color-mix(in oklab, var(--wc-surface-lift) 86%, var(--wc-bg));
  border-bottom:1px solid var(--wc-border);
  cursor:grab;
  touch-action:none;
  user-select:none;
  -webkit-user-select:none;
  flex-shrink:0;
}
.wc-float-win.dragging .wc-float-head{cursor:grabbing;}
.wc-float-brand{
  display:inline-flex;
  align-items:center;
  gap:8px;
  min-width:0;
}
.wc-float-grip{
  width:10px;
  height:14px;
  flex-shrink:0;
  opacity:.5;
  background-image:radial-gradient(circle, var(--wc-text-dim) 1.25px, transparent 1.35px);
  background-size:5px 4.5px;
}
.wc-float-title{
  font-size:0.78rem;
  font-weight:700;
  letter-spacing:-0.01em;
  color:var(--wc-text);
  white-space:nowrap;
}
.wc-float-meta{
  font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;
  font-size:0.66rem;
  font-weight:600;
  color:var(--wc-text-dim);
  padding:1px 6px;
  border-radius:6px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
}
.wc-float-actions{
  display:inline-flex;
  align-items:center;
  gap:4px;
}
.wc-float-btn{
  appearance:none;
  width:30px;
  height:30px;
  border-radius:9px;
  border:1px solid transparent;
  background:transparent;
  color:var(--wc-text-dim);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  padding:0;
}
.wc-float-btn:hover{
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  border-color:var(--wc-border);
}
.wc-float-btn:active{transform:scale(0.94);}
.wc-float-body{
  flex:1 1 auto;
  min-height:0;
  display:flex;
  flex-direction:column;
  overflow:hidden;
}
.wc-shell.wc-floating-mode{
  height:100% !important;
  min-height:0 !important;
  max-height:100% !important;
  flex:1 1 auto;
  contain:layout style;
}
.wc-shell.wc-floating-mode .wc-top,
.wc-shell.wc-floating-mode .wc-nav,
.wc-shell.wc-floating-mode .wc-toast{
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
}
.wc-shell.wc-floating-mode .wc-tile{contain:none;}
.wc-shell.wc-floating-mode .wc-lazy{content-visibility:visible;contain-intrinsic-size:none;}
.wc-shell.wc-floating-mode .wc-brand{display:none;}
.wc-shell.wc-floating-mode .wc-top{
  height:38px;
  min-height:38px;
  padding:0 10px;
}
.wc-shell.wc-floating-mode .wc-health{justify-content:flex-start;}
.wc-shell.wc-floating-mode .wc-body{scrollbar-width:thin;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}
/* Dedicated slim resize footer bar (zero overlap with nav buttons!) */
.wc-float-foot{
  height:22px;
  min-height:22px;
  display:flex;
  align-items:stretch;
  justify-content:space-between;
  background:color-mix(in oklab, var(--wc-surface-lift) 86%, var(--wc-bg));
  border-top:1px solid var(--wc-border);
  flex-shrink:0;
  touch-action:none;
  user-select:none;
  -webkit-user-select:none;
}
.wc-foot-grip{
  position:relative;
  touch-action:none;
  user-select:none;
  -webkit-user-select:none;
}
.wc-foot-bl{width:46px;cursor:nesw-resize;}
.wc-foot-bl::after{
  content:"";
  position:absolute;
  left:10px;
  bottom:5px;
  width:7px;
  height:7px;
  border-left:2px solid color-mix(in oklab, var(--wc-text-dim) 55%, transparent);
  border-bottom:2px solid color-mix(in oklab, var(--wc-text-dim) 55%, transparent);
  border-bottom-left-radius:1.5px;
  pointer-events:none;
}
.wc-foot-b{
  flex:1 1 auto;
  display:flex;
  align-items:center;
  justify-content:center;
  cursor:ns-resize;
}
.wc-foot-b::after{
  content:"";
  width:34px;
  height:3px;
  border-radius:999px;
  background:color-mix(in oklab, var(--wc-text-dim) 45%, transparent);
  pointer-events:none;
}
.wc-foot-br{width:46px;cursor:nwse-resize;}
.wc-foot-br::after{
  content:"";
  position:absolute;
  right:10px;
  bottom:5px;
  width:7px;
  height:7px;
  border-right:2px solid color-mix(in oklab, var(--wc-text-dim) 55%, transparent);
  border-bottom:2px solid color-mix(in oklab, var(--wc-text-dim) 55%, transparent);
  border-bottom-right-radius:1.5px;
  pointer-events:none;
}
.wc-resize{
  position:absolute;
  z-index:5;
  touch-action:none;
  user-select:none;
  -webkit-user-select:none;
}
.wc-resize-l{top:38px;bottom:24px;left:0;width:14px;cursor:ew-resize;}
.wc-resize-r{top:38px;bottom:24px;right:0;width:14px;cursor:ew-resize;}
.wc-float-win.dragging{transition:none;animation:none;user-select:none;will-change:left,top,width,height;}
.wc-float-win.dragging *{transition:none !important;animation:none !important;}
.wc-float-win.dragging .wc-float-body{pointer-events:none;}

/* Compact vertical mode when window height <= 420px */
.wc-float-win.wc-compact-h .wc-float-head{height:30px;min-height:30px;padding:0 5px 0 9px;}
.wc-float-win.wc-compact-h .wc-float-title{font-size:0.72rem;}
.wc-float-win.wc-compact-h .wc-float-meta{font-size:0.6rem;padding:0 5px;}
.wc-float-win.wc-compact-h .wc-float-btn{width:26px;height:26px;border-radius:7px;}
.wc-float-win.wc-compact-h .wc-shell.wc-floating-mode .wc-top{height:30px;min-height:30px;padding:0 8px;}
.wc-float-win.wc-compact-h .wc-shell.wc-floating-mode .wc-body{padding:8px 8px 12px;gap:7px;}
.wc-float-win.wc-compact-h .wc-shell.wc-floating-mode .wc-nav{padding:2px 4px;}
.wc-float-win.wc-compact-h .wc-shell.wc-floating-mode .wc-nav-btn{min-height:34px;padding:2px;gap:0;}
.wc-float-win.wc-compact-h .wc-shell.wc-floating-mode .wc-nav-btn > span:not(.wc-badge){display:none;}
.wc-float-win.wc-compact-h .wc-shell.wc-floating-mode .wc-nav-btn svg{width:17px;height:17px;}

.wc-num-input{width:54px;min-height:28px;padding:0 6px;text-align:center;flex:none;}

/* Fluid container queries for adaptive floating typography & spacing */
@container wc-shell (max-width: 345px){
  .wc-body{font-size:0.78rem;padding:8px 8px 14px;gap:7px;}
  .wc-mono{font-size:0.62rem;}
  .wc-tile{padding:9px 10px;gap:7px;border-radius:11px;}
  .wc-tile.hero{padding:10px 10px 9px;}
  .wc-head{gap:6px;}
  .wc-hero-place{font-size:0.96rem;line-height:1.18;}
  .wc-hero-meta{font-size:0.62rem;gap:3px 7px;}
  .wc-title{font-size:0.8rem;}
  .wc-eyebrow{font-size:0.56rem;letter-spacing:0.07em;}
  .wc-subtle{font-size:0.68rem;line-height:1.35;}
  .wc-mute{font-size:0.62rem;line-height:1.32;}
  .wc-bento-3{gap:5px;}
  .wc-metric{padding:6px 7px;border-radius:9px;}
  .wc-metric-label{font-size:0.5rem;letter-spacing:0.04em;}
  .wc-metric-val{font-size:0.84rem;}
  .wc-metric-sub{font-size:0.56rem;}
  .wc-body .wc-step{font-size:0.49rem;letter-spacing:0;overflow:hidden;text-overflow:ellipsis;}
  .wc-body .wc-btn{min-height:29px;padding:0 9px;font-size:0.7rem;border-radius:8px;gap:4px;}
  .wc-body .wc-btn.sm{min-height:27px;padding:0 9px;font-size:0.68rem;border-radius:8px;}
  .wc-body .wc-btn.xs{min-height:23px;padding:0 7px;font-size:0.62rem;border-radius:6px;}
  .wc-body .wc-link-btn{font-size:0.64rem;}
  .wc-body .wc-tag{font-size:0.58rem;padding:1.5px 6px;min-height:18px;border-radius:999px;}
  .wc-body .wc-input,.wc-body .wc-select{min-height:30px;padding:4px 8px;font-size:0.72rem;border-radius:8px;}
  .wc-body .wc-num-input{width:46px;min-height:24px;padding:0 4px;font-size:0.66rem;border-radius:6px;}
  .wc-body .wc-textarea{min-height:58px;padding:6px 8px;font-size:0.72rem;border-radius:8px;}
  .wc-body .wc-search-wrap .wc-input{padding-left:28px;}
  .wc-body .wc-search-ico{left:8px;}
  .wc-body .wc-search-ico svg{width:13px;height:13px;}
  .wc-body .wc-chip-row{flex-wrap:wrap;overflow-x:visible;gap:4px;}
  .wc-body .wc-chip{min-height:24px;padding:2px 8px;font-size:0.64rem;border-radius:999px;}
  .wc-body .wc-queue-item{padding:6px 8px;font-size:0.69rem;border-radius:8px;gap:5px;}
  .wc-body .wc-fold{border-radius:10px;}
  .wc-body .wc-fold > summary{min-height:34px;padding:7px 10px;font-size:0.74rem;gap:6px;}
  .wc-body .wc-fold-body{padding:0 10px 10px;gap:7px;}
  .wc-body .wc-ledger-row{padding:6px 0;gap:6px;}
  .wc-body .wc-ledger-title{font-size:0.72rem;line-height:1.3;}
  .wc-body .wc-npc-summary{padding:8px 10px;gap:6px;}
  .wc-body .wc-npc-top{gap:7px;}
  .wc-body .wc-avatar{width:30px;height:30px;font-size:0.78rem;border-radius:9px;}
  .wc-body .wc-avatar.sm{width:26px;height:26px;font-size:0.68rem;border-radius:8px;}
  .wc-body .wc-npc-name{font-size:0.76rem;}
  .wc-body .wc-npc-sub{font-size:0.63rem;}
  .wc-body .wc-npc-meters{gap:6px;}
  .wc-body .wc-mini-bar-meta{font-size:0.56rem;}
  .wc-body .wc-mini-track{height:3px;}
  .wc-body .wc-bar-meta{font-size:0.6rem;}
  .wc-body .wc-bar-stage{font-size:0.6rem;}
  .wc-body .wc-npc-dossier{padding:8px 10px 10px;gap:7px;}
  .wc-body .wc-tabs{padding:2px;gap:2px;border-radius:9px;}
  .wc-body .wc-tab{min-height:27px;padding:0 6px;font-size:0.63rem;border-radius:7px;}
  .wc-body .wc-tab-n{font-size:0.56rem;}
  .wc-body .wc-guide-list{gap:6px;}
  .wc-body .wc-guide-item{gap:7px;padding:7px 8px;border-radius:9px;}
  .wc-body .wc-guide-num{flex:0 0 18px;width:18px;min-width:18px;height:18px;font-size:0.6rem;}
  .wc-body .wc-guide-copy{font-size:0.71rem;}
  .wc-body .wc-guide-copy code{font-size:0.64rem;}
  .wc-body .wc-whisper{font-size:0.66rem;padding:5px 7px;}
  .wc-body .wc-dial{padding:4px 6px;font-size:0.6rem;border-radius:8px;}
  .wc-body .wc-dial-sel{min-height:22px !important;font-size:0.62rem !important;}
  .wc-body .wc-seg-pills{padding:2px;gap:2px;border-radius:8px;}
  .wc-body .wc-seg-pill{min-height:25px;padding:2px 6px;font-size:0.64rem;border-radius:6px;}
  .wc-body .wc-group-label{font-size:0.56rem;padding-left:2px;}
  .wc-body .wc-group{border-radius:10px;}
  .wc-body .wc-group-row{padding:8px 10px;gap:8px;min-height:0;}
  .wc-body .wc-group-row-title{font-size:0.72rem;}
  .wc-body .wc-group-row-sub{font-size:0.61rem;line-height:1.3;}
  .wc-body .wc-switch{width:34px;height:20px;}
  .wc-body .wc-switch::after{width:14px;height:14px;}
  .wc-body .wc-switch:checked::after{transform:translateX(14px);}
  .wc-body .wc-stat-box{padding:6px 5px;border-radius:8px;}
  .wc-body .wc-stat-label{font-size:0.52rem;}
  .wc-body .wc-stat-val{font-size:0.9rem;}
  .wc-body .wc-stat-sub{font-size:0.58rem;}
  .wc-body .wc-pre{font-size:0.63rem;padding:7px 8px;border-radius:8px;}
  .wc-body .wc-error-banner{padding:8px 9px;gap:5px;border-radius:10px;}
  .wc-body .wc-error-banner-msg{font-size:0.68rem;}
  .wc-top{height:34px;min-height:34px;padding:0 8px;}
  .wc-top .wc-status-link{font-size:0.62rem;padding:2px 5px;}
  .wc-top .wc-icon-btn{width:26px;height:26px;min-width:26px;min-height:26px;border-radius:7px;}
  .wc-top .wc-icon-btn svg{width:14px;height:14px;}
  .wc-nav{padding:3px 4px 4px;gap:1px;}
  .wc-nav .wc-nav-btn{min-height:40px;border-radius:8px;font-size:0.55rem;letter-spacing:-0.015em;gap:1px;padding:2px 1px;}
  .wc-nav .wc-nav-btn svg{width:16px;height:16px;}
  .wc-badge{top:2px;left:calc(50% + 3px);min-width:13px;height:13px;line-height:13px;font-size:0.52rem;padding:0 3px;}
}

@container wc-shell (max-width: 325px){
  .wc-stepper{gap:4px;}
  .wc-body .wc-step{font-size:0;gap:0;padding-top:2px;}
  .wc-body .wc-step::before{height:4px;}
}

@container wc-shell (max-width: 285px){
  .wc-body{font-size:0.71rem;padding:6px 6px 10px;gap:6px;}
  .wc-mono{font-size:0.57rem;}
  .wc-tile{padding:7px 8px;gap:6px;border-radius:10px;}
  .wc-tile.hero{padding:8px 8px 7px;}
  .wc-hero-place{font-size:0.84rem;line-height:1.18;}
  .wc-hero-meta{font-size:0.57rem;}
  .wc-title{font-size:0.74rem;}
  .wc-eyebrow{font-size:0.51rem;letter-spacing:0.06em;}
  .wc-subtle{font-size:0.62rem;line-height:1.3;}
  .wc-mute{font-size:0.57rem;line-height:1.28;}
  .wc-metric{padding:5px 6px;border-radius:8px;}
  .wc-metric-val{font-size:0.76rem;}
  .wc-body .wc-metric-sub{display:none;}
  .wc-stepper{gap:3px;}
  .wc-body .wc-step{font-size:0;gap:0;padding-top:2px;}
  .wc-body .wc-step::before{height:4px;}
  .wc-body .wc-btn{min-height:25px;padding:0 8px;font-size:0.63rem;border-radius:7px;}
  .wc-body .wc-btn.sm{min-height:24px;padding:0 7px;font-size:0.62rem;border-radius:7px;}
  .wc-body .wc-btn.xs{min-height:20px;padding:0 6px;font-size:0.56rem;border-radius:6px;}
  .wc-body .wc-link-btn{font-size:0.58rem;}
  .wc-body .wc-tag{font-size:0.53rem;padding:1px 5px;min-height:16px;}
  .wc-body .wc-input,.wc-body .wc-select{min-height:26px;padding:3px 7px;font-size:0.66rem;border-radius:7px;}
  .wc-body .wc-num-input{width:48px;min-height:22px;padding:0 3px;font-size:0.6rem;border-radius:5px;}
  .wc-body .wc-theme-card{padding:5px;border-radius:9px;}
  .wc-body .wc-theme-mock{height:34px;border-radius:6px;}
  .wc-body .wc-theme-card-foot{font-size:0.64rem;padding-top:4px;}
  .wc-body .wc-textarea{min-height:48px;padding:5px 7px;font-size:0.65rem;}
  .wc-body .wc-chip-row{gap:3px;}
  .wc-body .wc-chip{min-height:21px;padding:1px 6px;font-size:0.58rem;}
  .wc-body .wc-queue-item{padding:5px 7px;font-size:0.63rem;border-radius:7px;}
  .wc-body .wc-fold > summary{min-height:30px;padding:6px 8px;font-size:0.68rem;gap:5px;}
  .wc-body .wc-fold-body{padding:0 8px 8px;gap:6px;}
  .wc-body .wc-ledger-row{padding:5px 0;gap:5px;}
  .wc-body .wc-ledger-title{font-size:0.66rem;line-height:1.28;}
  .wc-body .wc-npc-summary{padding:7px 8px;gap:5px;}
  .wc-body .wc-npc-top{gap:6px;}
  .wc-body .wc-avatar{width:25px;height:25px;font-size:0.66rem;border-radius:7px;}
  .wc-body .wc-avatar.sm{width:22px;height:22px;font-size:0.58rem;border-radius:6px;}
  .wc-body .wc-npc-name{font-size:0.69rem;}
  .wc-body .wc-npc-sub{font-size:0.57rem;}
  .wc-body .wc-npc-meters{gap:4px;}
  .wc-body .wc-mini-bar-meta{font-size:0.5rem;}
  .wc-body .wc-tabs{padding:2px;gap:1px;}
  .wc-body .wc-tab{min-height:24px;padding:0 4px;font-size:0.56rem;}
  .wc-body .wc-guide-list{gap:5px;}
  .wc-body .wc-guide-item{gap:6px;padding:6px 7px;border-radius:8px;}
  .wc-body .wc-guide-num{flex:0 0 16px;width:16px;min-width:16px;height:16px;font-size:0.55rem;}
  .wc-body .wc-guide-copy{font-size:0.64rem;line-height:1.32;}
  .wc-body .wc-guide-copy code{font-size:0.58rem;}
  .wc-body .wc-whisper{font-size:0.61rem;padding:4px 6px;}
  .wc-body .wc-quick-dials{gap:4px;}
  .wc-body .wc-dial{padding:3px 5px;font-size:0.55rem;}
  .wc-body .wc-dial-sel{min-height:20px !important;padding:1px 4px !important;font-size:0.57rem !important;}
  .wc-body .wc-seg-pill{min-height:22px;padding:1px 5px;font-size:0.58rem;}
  .wc-body .wc-group-row{padding:6px 8px;gap:6px;}
  .wc-body .wc-group-row-title{font-size:0.67rem;}
  .wc-body .wc-group-row-sub{font-size:0.56rem;}
  .wc-body .wc-switch{width:30px;height:17px;}
  .wc-body .wc-switch::after{width:12px;height:12px;}
  .wc-body .wc-switch:checked::after{transform:translateX(13px);}
  .wc-body .wc-stat-val{font-size:0.8rem;}
  .wc-body .wc-pre{font-size:0.58rem;padding:6px 7px;}
  .wc-body .wc-error-banner{padding:7px 8px;}
  .wc-body .wc-error-banner-msg{font-size:0.62rem;}
  .wc-top{height:30px;min-height:30px;padding:0 6px;}
  .wc-top .wc-status-link{font-size:0.56rem;padding:1px 4px;}
  .wc-top .wc-icon-btn{width:23px;height:23px;min-width:23px;min-height:23px;}
  .wc-nav{padding:2px 3px 3px;}
  .wc-nav .wc-nav-btn{min-height:34px;padding:2px;gap:0;}
  .wc-nav .wc-nav-btn > span:not(.wc-badge){display:none;}
  .wc-nav .wc-nav-btn svg{width:16px;height:16px;}
  .wc-badge{top:3px;left:calc(50% + 2px);}
}
.wc-float-placeholder{
  flex:1 1 auto;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:28px 20px;
  text-align:center;
  color:var(--wc-text-dim);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",system-ui,sans-serif;
}
.wc-float-placeholder-title{font-size:0.95rem;font-weight:700;color:var(--wc-text);}
.wc-float-placeholder-sub{font-size:0.8rem;max-width:240px;line-height:1.4;}
.wc-float-placeholder-btn{
  margin-top:6px;
  min-height:36px;
  padding:0 16px;
  border-radius:10px;
  border:1px solid var(--wc-border-strong);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font:600 0.8rem/1 inherit;
  cursor:pointer;
}
.wc-macro-box,
.wc-preview-box{
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:9px 10px;
  border-radius:10px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
}
.wc-stack-sm{display:flex;flex-direction:column;gap:8px;}
.wc-recall-run{
  border:1px solid var(--wc-border);
  border-radius:10px;
  padding:7px 9px;
  background:var(--wc-surface-alt);
}
.wc-recall-run + .wc-recall-run{margin-top:6px;}
.wc-recall-run > summary{
  list-style:none;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  cursor:pointer;
}
.wc-recall-run > summary::-webkit-details-marker{display:none;}
.wc-error-banner{
  display:flex;
  flex-direction:column;
  gap:7px;
  padding:10px 12px;
  border-radius:12px;
  border:1px solid color-mix(in oklab, var(--wc-danger) 55%, var(--wc-border));
  background:color-mix(in oklab, var(--wc-danger) 12%, var(--wc-surface));
}
.wc-error-banner-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.wc-error-banner-msg{
  font-size:0.78rem;
  line-height:1.38;
  color:var(--wc-text);
  overflow-wrap:anywhere;
}
@keyframes wcFadeIn{
  from{opacity:0;}
  to{opacity:1;}
}
@keyframes wcFloatIn{
  from{opacity:0;transform:translateY(10px) scale(0.97);}
  to{opacity:1;transform:translateY(0) scale(1);}
}
`;
}
