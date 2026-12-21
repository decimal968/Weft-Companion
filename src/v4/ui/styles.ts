export function buildV4Styles(): string {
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
