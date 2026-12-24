/**
 * Weft Companion stylesheet: "the loom".
 *
 * One raised patch (the Director's Queue), one dyed cloth (the scene), and
 * everything else lies flat on the ground, separated by running stitches.
 * No backdrop-filter and no large animated layers: it has to stay smooth on phones.
 */

const RAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M13 3 8 17M37 11l-4 11M23 27l-5 14M45 33l-4 11' stroke='%23fff' stroke-opacity='.22' stroke-width='1.3' stroke-linecap='round' fill='none'/%3E%3C/svg%3E")`;

export function buildV4Styles(): string {
  return `
/* === tokens === */
.wc-shell,.wc-float-root{
  --wc-poster:"WeftPoster","Anton",Impact,"Roboto Condensed","Arial Narrow",sans-serif;
  --wc-story:"WeftStory","Cardo","Noto Serif",Georgia,serif;
  --wc-sans:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;
  --wc-mono-font:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --wc-accent-soft:color-mix(in srgb,var(--wc-accent) 17%,transparent);
  --wc-ok-soft:color-mix(in srgb,var(--wc-ok) 15%,transparent);
  --wc-warn-soft:color-mix(in srgb,var(--wc-warn) 14%,transparent);
  --wc-danger-soft:color-mix(in srgb,var(--wc-danger) 15%,transparent);
  --wc-stitch:linear-gradient(90deg,var(--wc-border-strong) 0 7px,transparent 7px 12px);
}

/* === shell === */
.wc-shell{
  --wc-shell-h:calc(var(--app-scaled-viewport-height,100dvh) - 124px);
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  height:var(--wc-shell-h);
  min-height:360px;
  max-height:var(--app-scaled-viewport-height,100dvh);
  background:var(--wc-weave) 0 0/var(--wc-weave-size),var(--wc-bg);
  color:var(--wc-text);
  font:400 0.875rem/1.45 var(--wc-sans);
  overflow:hidden;
  contain:layout style paint;
  container:wc-shell / inline-size;
  box-sizing:border-box;
  -webkit-font-smoothing:antialiased;
}
.wc-shell *,.wc-shell *::before,.wc-shell *::after{box-sizing:border-box;}
.wc-shell [hidden]{display:none !important;}
.wc-shell button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
.wc-shell input,.wc-shell select,.wc-shell textarea{font-family:inherit;}
.wc-shell h2,.wc-shell h3,.wc-shell dl,.wc-shell dd{margin:0;padding:0;}
.wc-shell svg{flex-shrink:0;}

/* === top bar === */
.wc-top{
  display:flex;
  align-items:center;
  gap:8px;
  padding:0 10px 0 14px;
  height:48px;
  min-height:48px;
  flex-shrink:0;
  background:var(--wc-surface);
}
.wc-brand{display:inline-flex;align-items:baseline;gap:7px;flex-shrink:0;}
.wc-brand-mark{font:400 1.35rem/1 var(--wc-poster);letter-spacing:0.02em;color:var(--wc-accent-text);}
.wc-brand-turn{font-size:0.72rem;color:var(--wc-text-mute);white-space:nowrap;font-variant-numeric:tabular-nums;}
.wc-health{display:flex;align-items:center;justify-content:flex-end;gap:2px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;}
.wc-health::-webkit-scrollbar{display:none;}
.wc-status-link{
  appearance:none;border:0;background:transparent;border-radius:999px;
  padding:4px 8px;min-height:30px;flex:0 0 auto;
  display:inline-flex;align-items:center;gap:6px;
  font-size:0.74rem;font-weight:600;color:var(--wc-text-dim);white-space:nowrap;cursor:pointer;
}
.wc-status-link:hover{background:var(--wc-surface-alt);color:var(--wc-text);}
.wc-status-link.warn{color:var(--wc-warn);}
.wc-status-link.danger{color:var(--wc-danger);background:var(--wc-danger-soft);}
.wc-dot{width:7px;height:7px;border-radius:2px;transform:rotate(45deg);background:var(--wc-text-mute);flex-shrink:0;}
.wc-status-link.ok .wc-dot{background:var(--wc-ok);}
.wc-status-link.warn .wc-dot{background:var(--wc-warn);}
.wc-status-link.danger .wc-dot{background:var(--wc-danger);}
.wc-status-link.accent .wc-dot{background:var(--wc-accent);}
.wc-icon-btn{
  width:34px;height:34px;flex:0 0 34px;border-radius:999px;cursor:pointer;
  border:1px dashed var(--wc-border-strong);background:transparent;color:var(--wc-text-dim);
  display:inline-flex;align-items:center;justify-content:center;padding:0;
}
.wc-icon-btn:active{background:var(--wc-surface-lift);color:var(--wc-text);}

.wc-toast{
  position:absolute;z-index:8;left:12px;right:12px;bottom:76px;
  padding:11px 14px;border-radius:6px;flex-shrink:0;
  font-size:0.8rem;font-weight:600;
  background:var(--wc-surface-lift);color:var(--wc-text);
  border-left:5px solid var(--wc-accent);
  box-shadow:0 10px 26px rgba(0,0,0,.34);
}
.wc-toast.ok{border-left-color:var(--wc-ok);}
.wc-toast.error{border-left-color:var(--wc-danger);}

/* === scroll body === */
.wc-body{
  flex:1 1 auto;min-height:0;
  overflow-y:auto;overflow-x:hidden;overflow-anchor:none;
  overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;
  display:flex;flex-direction:column;
  padding:0 14px 28px;
  scrollbar-width:thin;scrollbar-color:var(--wc-border-strong) transparent;
}
.wc-body > *{width:100%;max-width:720px;margin-inline:auto;flex-shrink:0;}
.wc-list-stack,.wc-pane-stack{display:flex;flex-direction:column;flex-shrink:0;}

/* === sections: flat cloth, stitched apart === */
.wc-tile{
  display:flex;flex-direction:column;gap:11px;flex-shrink:0;
  padding:18px 0 16px;
  background:var(--wc-stitch) 0 0/12px 1.5px repeat-x;
}
.wc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;}
.wc-shell .wc-eyebrow{
  font:400 1.08rem/1.15 var(--wc-poster);
  letter-spacing:0.025em;color:var(--wc-text);
  display:flex;align-items:baseline;flex-wrap:wrap;gap:8px;min-width:0;
}
.wc-count{font-family:var(--wc-poster);color:var(--wc-accent-text);}
.wc-label{display:block;font-size:0.74rem;font-weight:700;color:var(--wc-accent-text);margin-bottom:2px;}
.wc-title{font:700 1.08rem/1.25 var(--wc-story);color:var(--wc-text);}
.wc-story{font:700 1.05rem/1.3 var(--wc-story);color:var(--wc-text);}
.wc-subtle{font-size:0.82rem;color:var(--wc-text-dim);overflow-wrap:break-word;}
.wc-mute{font-size:0.75rem;font-weight:400;color:var(--wc-text-mute);line-height:1.4;overflow-wrap:break-word;}
.wc-mono{font:500 0.72rem var(--wc-mono-font);color:var(--wc-text-mute);font-variant-numeric:tabular-nums;}
.wc-num{font-variant-numeric:tabular-nums;}
.wc-push{margin-left:auto;}
.wc-cash{font:400 1.05rem var(--wc-poster);letter-spacing:0.02em;color:var(--wc-ok);}
.wc-lazy{content-visibility:auto;contain-intrinsic-size:auto 96px;}
.wc-empty{align-items:center;text-align:center;padding:30px 16px;color:var(--wc-text-dim);}

/* === signature: the scene cloth === */
.wc-cloth{
  --sky:linear-gradient(165deg,var(--wc-surface-lift),var(--wc-surface));
  --cloth-ink:#fff8ea;
  --fringe:var(--wc-surface);
  position:relative;isolation:isolate;
  width:min(100% + 28px,748px) !important;max-width:none !important;
  margin-inline:calc((100% - min(100% + 28px,748px)) / 2) !important;
  padding:18px 18px 16px;margin-bottom:14px !important;
  background:var(--sky);color:var(--cloth-ink);
}
.wc-cloth::after{ /* tassel fringe along the selvedge */
  content:"";position:absolute;left:0;right:0;top:100%;height:10px;
  background:repeating-linear-gradient(90deg,var(--fringe) 0 2px,transparent 2px 6px);
}
.wc-cloth[data-time="dawn"]{--sky:linear-gradient(168deg,#33215f 0%,#8c2f67 56%,#b4512f 100%);--fringe:#b4512f;}
.wc-cloth[data-time="day"]{--sky:linear-gradient(168deg,#0b4f86 0%,#0d6c85 56%,#146e5c 100%);--fringe:#146e5c;}
.wc-cloth[data-time="dusk"]{--sky:linear-gradient(168deg,#251757 0%,#701f64 54%,#a83f27 100%);--fringe:#a83f27;}
.wc-cloth[data-time="night"]{--sky:linear-gradient(168deg,#050823 0%,#111a55 58%,#2a2272 100%);--fringe:#2a2272;}
.wc-cloth[data-time="unknown"]{--cloth-ink:var(--wc-text);--fringe:var(--wc-surface-lift);}
.wc-cloth-sky{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;}
.wc-cloth-sky::before{ /* the weave of the fabric itself */
  content:"";position:absolute;inset:0;
  background:
    repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px),
    repeating-linear-gradient(-45deg,rgba(0,0,0,.07) 0 1px,transparent 1px 4px);
}
.wc-orb{position:absolute;right:26px;top:22px;width:58px;height:58px;border-radius:50%;}
.wc-orb::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:1.5px dashed currentColor;opacity:.55;}
.wc-cloth[data-time="dawn"] .wc-orb{background:#ffc08a;color:#ffc08a;}
.wc-cloth[data-time="day"] .wc-orb{background:#ffcf4a;color:#ffcf4a;}
.wc-cloth[data-time="dusk"] .wc-orb{background:#ff9d45;color:#ff9d45;}
.wc-cloth[data-time="night"] .wc-orb{box-shadow:inset -15px 7px 0 0 #f3ecd2;color:#f3ecd2;}
.wc-cloth[data-time="unknown"] .wc-orb{display:none;}
.wc-cloth:is([data-sky="rain"],[data-sky="snow"],[data-sky="mist"]) .wc-orb{width:84px;height:84px;right:13px;top:9px;background:radial-gradient(circle,currentColor 0 14%,transparent 68%);box-shadow:none;opacity:.6;}
.wc-cloth:is([data-sky="rain"],[data-sky="snow"],[data-sky="mist"]) .wc-orb::after{display:none;}
.wc-weather{position:absolute;inset:-48px 0 0 -48px;}
.wc-cloth[data-time="night"][data-sky="clear"] .wc-weather{
  inset:0 0 auto 0;height:92px;
  background:radial-gradient(circle,#fff 0 1px,transparent 1.6px) 0 0/53px 47px,radial-gradient(circle,rgba(255,255,255,.6) 0 .8px,transparent 1.4px) 19px 23px/37px 41px;
}
.wc-cloth[data-sky="rain"] .wc-weather{background:${RAIN} 0 0/48px 48px;}
.wc-cloth[data-sky="snow"] .wc-weather{background:radial-gradient(circle,rgba(255,255,255,.55) 0 1.6px,transparent 2.2px) 0 0/48px 48px,radial-gradient(circle,rgba(255,255,255,.34) 0 1px,transparent 1.8px) 24px 24px/48px 48px;}
.wc-cloth[data-sky="mist"] .wc-weather{background:repeating-linear-gradient(180deg,transparent 0 22px,rgba(255,255,255,.11) 30px,transparent 40px);}
.wc-cloth[data-sky="cloud"] .wc-weather{background:radial-gradient(60% 26% at 78% 30%,rgba(255,255,255,.22),transparent 70%),radial-gradient(52% 22% at 48% 46%,rgba(255,255,255,.14),transparent 70%);}

.wc-cloth[data-sky="storm"] .wc-weather{background:${RAIN} 0 0/48px 48px,radial-gradient(40% 30% at 70% 20%,rgba(255,246,170,.3),transparent 70%);}
.wc-cloth[data-sky="wind"] .wc-weather{background:repeating-linear-gradient(174deg,transparent 0 17px,rgba(255,255,255,.2) 18px,transparent 20px);}
.wc-cloth[data-sky="sand"] .wc-weather{background:repeating-linear-gradient(172deg,rgba(214,160,80,.28) 0 6px,rgba(214,160,80,.1) 6px 18px);}
.wc-cloth[data-sky="ash"] .wc-weather{background:radial-gradient(circle,rgba(200,200,200,.5) 0 1.5px,transparent 2.4px) 0 0/34px 34px,linear-gradient(rgba(60,50,45,.35),rgba(60,50,45,.15));}
.wc-cloth[data-sky="heat"] .wc-weather{background:radial-gradient(70% 55% at 80% 15%,rgba(255,150,60,.45),transparent 70%);}
.wc-cloth:is([data-sky="storm"],[data-sky="sand"],[data-sky="ash"]) .wc-orb{display:none;}
/* Indoors: a plain room tinted by the hour, with the sky seen through a window */
.wc-cloth[data-setting="indoor"]{background:linear-gradient(rgba(38,34,48,.82),rgba(38,34,48,.9)),var(--sky);}
.wc-cloth[data-setting="indoor"]:not([data-time="unknown"]){--fringe:#2b2736;}
.wc-cloth[data-setting="indoor"] .wc-cloth-sky{inset:14px 14px auto auto;width:70px;height:78px;z-index:0;border:4px solid rgba(255,248,234,.35);border-radius:35px 35px 4px 4px;background:var(--sky);}
.wc-cloth[data-setting="indoor"] .wc-cloth-sky::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:rgba(255,248,234,.35);}
.wc-cloth[data-setting="indoor"] .wc-orb{width:24px;height:24px;right:6px;top:14px;}
.wc-cloth[data-setting="indoor"] .wc-orb::after{display:none;}
.wc-cloth[data-setting="enclosed"]{background:linear-gradient(165deg,#24222f,#14131b);--cloth-ink:#fff8ea;--fringe:#14131b;}
.wc-cloth[data-setting="enclosed"] :is(.wc-orb,.wc-weather){display:none;}
.wc-cloth-top{display:flex;flex-direction:column;gap:3px;min-height:74px;padding-right:86px;}
.wc-clock{font:400 3.5rem/1 var(--wc-poster);letter-spacing:0.01em;font-variant-numeric:tabular-nums;}
.wc-clock-none{font-size:1.5rem;opacity:.7;}
.wc-cloth-when{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:0.78rem;font-weight:600;opacity:.88;}
.wc-shell .wc-place{font:700 1.7rem/1.16 var(--wc-story);margin-top:14px;text-wrap:balance;overflow-wrap:break-word;}
.wc-place-sub{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font:italic 400 0.95rem/1.35 var(--wc-story);opacity:.9;margin-top:5px;}
.wc-phase{font:600 0.72rem/1.3 var(--wc-sans);font-style:normal;padding:1px 8px;border-radius:3px;border:1px dashed currentColor;}

.wc-arc{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin-top:12px;}
.wc-arc .wc-knot{
  appearance:none;border:0;background:transparent;cursor:pointer;color:inherit;
  position:relative;min-height:40px;padding:18px 0 0;
  font-size:0.72rem;font-weight:600;text-align:center;white-space:nowrap;
}
.wc-knot span{opacity:.68;}
.wc-knot::before{ /* the thread */
  content:"";position:absolute;top:7px;left:-50%;width:100%;height:2px;
  background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 8px);opacity:.45;
}
.wc-knot:first-child::before{display:none;}
.wc-knot.done::before,.wc-knot.active::before{background:currentColor;opacity:.9;}
.wc-knot::after{ /* the knot */
  content:"";position:absolute;top:3px;left:calc(50% - 5px);width:10px;height:10px;
  border:2px solid currentColor;border-radius:2px;transform:rotate(45deg);
}
.wc-knot.done::after{background:currentColor;}
.wc-knot.active::after{top:1px;left:calc(50% - 7px);width:14px;height:14px;background:var(--wc-accent);border-color:var(--cloth-ink);}
.wc-knot.active span{opacity:1;font-weight:800;}

.wc-whisper{
  display:flex;align-items:flex-end;gap:10px;margin-top:10px;padding-top:10px;
  border-top:1.5px dashed color-mix(in srgb,currentColor 38%,transparent);
  font:italic 400 0.95rem/1.35 var(--wc-story);
}
.wc-whisper > span:first-child{flex:1;min-width:0;}
.wc-whisper-ms{font:500 0.68rem var(--wc-mono-font);opacity:.7;white-space:nowrap;}
.wc-locks{margin-top:6px;}
.wc-shell .wc-locks .wc-btn{color:inherit;border-color:color-mix(in srgb,currentColor 40%,transparent);}

/* the unstrung loom, before turn one */
.wc-cloth.bare{padding-top:0;text-align:center;}
.wc-cloth.bare .wc-cloth-sky{display:none;}
.wc-warp{
  height:92px;margin:0 -18px;
  background:
    linear-gradient(180deg,transparent 58px,var(--wc-accent) 58px 66px,transparent 66px) 0 0/62% 100% no-repeat,
    repeating-linear-gradient(90deg,var(--wc-border-strong) 0 1.5px,transparent 1.5px 9px);
}

/* === the patch: what shapes the next reply === */
.wc-tile.console{
  background:var(--wc-surface);
  border-radius:8px;padding:16px 14px;margin:4px auto 14px;
  outline:1.5px dashed var(--wc-border-strong);outline-offset:-6px;
}
.wc-send .wc-input{min-height:44px;}
.wc-send .wc-btn{min-height:44px;padding:0 18px;}
.wc-queue-item{
  display:flex;align-items:flex-start;gap:8px;
  padding:9px 6px 9px 12px;border-radius:3px;
  background:var(--wc-accent-soft);border-left:4px solid var(--wc-accent);
  font:italic 400 0.98rem/1.35 var(--wc-story);color:var(--wc-text);
}
.wc-queue-item.guardrail{background:var(--wc-warn-soft);border-left-color:var(--wc-warn);}
.wc-queue-text{flex:1;min-width:0;overflow-wrap:break-word;}
.wc-queue-text .wc-tag{font-style:normal;font-family:var(--wc-sans);}
.wc-x{
  appearance:none;border:0;background:transparent;cursor:pointer;padding:0;
  width:28px;height:24px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;
  color:var(--wc-text-mute);
}
.wc-x svg{width:13px;height:13px;}
.wc-quick-dials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
.wc-dial{display:flex;align-items:center;gap:8px;min-width:0;font-size:0.75rem;font-weight:600;color:var(--wc-text-mute);}
.wc-shell .wc-dial-sel{min-height:34px;padding:4px 8px;font-size:0.8rem;flex:1;min-width:0;}

/* === guardrails === */
.wc-shell .warn-tile .wc-eyebrow{color:var(--wc-warn);}
.wc-shell .warn-tile .wc-count{color:inherit;}
.wc-alert-item{display:flex;flex-direction:column;gap:7px;padding:10px 12px;border-radius:3px;background:var(--wc-warn-soft);border-left:4px solid var(--wc-warn);}
.wc-alert-msg{font-size:0.84rem;font-weight:700;}
.wc-alert-quote{font:italic 400 0.95rem/1.35 var(--wc-story);color:var(--wc-text-dim);overflow-wrap:anywhere;}
.wc-error-banner{
  display:flex;flex-direction:column;gap:8px;margin-top:10px;margin-bottom:8px;padding:11px 12px;
  border-radius:6px;border:1.5px solid var(--wc-danger);background:var(--wc-danger-soft);
}
.wc-error-banner-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}
.wc-error-banner-msg{font-size:0.8rem;overflow-wrap:anywhere;}

/* === setup checklist === */
.wc-ready-list{display:flex;flex-direction:column;}
.wc-ready-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--wc-border);}
.wc-ready-left{display:flex;flex-direction:column;min-width:0;}
.wc-ready-label{font-size:0.85rem;font-weight:650;}
.wc-ready-sub{font-size:0.75rem;color:var(--wc-text-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}

/* === woven meters === */
.wc-m-bond{--wc-meter:var(--wc-bond);}
.wc-m-spark{--wc-meter:var(--wc-spark);}
.wc-m-heat{--wc-meter:var(--wc-heat);}
.wc-m-hp{--wc-meter:var(--wc-hp);}
.wc-m-sp{--wc-meter:var(--wc-sp);}
.wc-m-mp{--wc-meter:var(--wc-mp);}
.wc-m-xp{--wc-meter:var(--wc-xp);}
.wc-weft{ /* bare warp threads; the cloth is what has been woven */
  position:relative;height:10px;
  background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--wc-text) 24%,transparent) 0 1px,transparent 1px 5px);
}
.wc-weft > i{
  position:absolute;left:0;top:0;bottom:0;display:block;
  background:
    conic-gradient(rgba(0,0,0,.26) 25%,transparent 0 50%,rgba(0,0,0,.26) 0 75%,transparent 0) 0 0/10px 10px,
    var(--wc-meter,var(--wc-accent));
}
.wc-weft > i::after{content:"";position:absolute;right:-1px;top:-2px;bottom:-2px;width:3px;background:var(--wc-meter,var(--wc-accent));border-radius:2px;}
.wc-weft > i[style="width:0%"]::after{display:none;}
.wc-weft.unknown{opacity:.45;}
.wc-bar-row{display:flex;flex-direction:column;gap:5px;min-width:0;}
.wc-bar-meta{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:0.76rem;color:var(--wc-text-dim);}
.wc-bar-name{font-weight:700;color:var(--wc-meter,var(--wc-text));}
.wc-bar-stage{font:italic 400 0.85rem var(--wc-story);color:var(--wc-text-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}

/* === people === */
.wc-swatch-face{
  width:40px;height:40px;flex:0 0 40px;border-radius:4px;
  display:inline-flex;align-items:center;justify-content:center;
  font:400 1.2rem/1 var(--wc-poster);color:#191025;
  background:
    conic-gradient(rgba(255,255,255,.16) 25%,transparent 0 50%,rgba(255,255,255,.16) 0 75%,transparent 0) 0 0/8px 8px,
    var(--wc-dye);
}
.wc-swatch-face.sm{width:34px;height:34px;flex-basis:34px;font-size:1rem;}
.wc-swatch-face.present{outline:1.5px dashed var(--wc-dye);outline-offset:2.5px;}
.wc-swatch-face:not(.present){filter:saturate(.45);opacity:.72;}
.wc-npc-top{display:flex;align-items:center;gap:12px;}
.wc-npc-id{flex:1;min-width:0;}
.wc-npc-name{font:700 1.18rem/1.2 var(--wc-story);color:var(--wc-text);overflow-wrap:break-word;}
.wc-npc-sub{font-size:0.76rem;color:var(--wc-text-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wc-pinned{color:var(--wc-accent-text);}
.wc-npc-meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}
.wc-mini-bar{display:flex;flex-direction:column;gap:5px;min-width:0;}
.wc-mini-bar-meta{display:flex;justify-content:space-between;gap:4px;font-size:0.72rem;color:var(--wc-text-mute);}
.wc-mini-bar-meta > span:last-child{color:var(--wc-text);font-weight:700;white-space:nowrap;}
.wc-trend{font-size:0.68rem;margin-right:4px;}
.wc-trend.up{color:var(--wc-ok);}
.wc-trend.down{color:var(--wc-danger);}
.wc-person{display:flex;flex-direction:column;gap:10px;padding:12px 0;}
.wc-person:first-child{padding-top:3px;}
.wc-person:last-child{padding-bottom:0;}

.wc-cast-card{background:var(--wc-stitch) 0 0/12px 1.5px repeat-x;}
.wc-list-stack .wc-cast-card:first-child{background:none;}
.wc-npc-summary{list-style:none;cursor:pointer;display:flex;flex-direction:column;gap:12px;padding:16px 0;}
.wc-npc-summary::-webkit-details-marker{display:none;}
.wc-npc-dossier{
  display:flex;flex-direction:column;gap:14px;
  margin-bottom:14px;padding:14px 12px;border-radius:8px;background:var(--wc-surface);
}
.wc-chev{color:var(--wc-text-mute);display:inline-flex;flex-shrink:0;}
details[open] > summary .wc-chev{transform:rotate(180deg);}
.wc-facts{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 12px;font-size:0.84rem;}
.wc-facts dt{font-size:0.75rem;font-weight:700;color:var(--wc-text-mute);padding-top:2px;}
.wc-facts dd{overflow-wrap:break-word;color:var(--wc-text);}
.wc-spoiler{display:flex;flex-direction:column;gap:7px;padding:10px 11px;border:1.5px dashed var(--wc-border-strong);border-radius:6px;}
.wc-spoiler .wc-label{margin:0;}
.wc-tuner{display:flex;flex-direction:column;gap:12px;}
.wc-tune{display:flex;align-items:center;gap:10px;}
.wc-tune-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;}
.wc-tune-ctl{display:flex;align-items:center;gap:3px;flex-shrink:0;}
.wc-tune-val{width:30px;text-align:center;font:400 1.1rem var(--wc-poster);font-variant-numeric:tabular-nums;}
.wc-step-btn{
  appearance:none;width:30px;height:32px;padding:0;cursor:pointer;border-radius:5px;
  border:1px solid var(--wc-border);background:var(--wc-surface-alt);
  display:inline-flex;align-items:center;justify-content:center;font-size:1rem;
}
.wc-step-btn:active{background:var(--wc-surface-lift);}
.wc-shell .wc-step-btn.lock{margin-left:4px;color:var(--wc-text-mute);}
.wc-shell .wc-step-btn.lock.active{background:var(--wc-accent);border-color:var(--wc-accent);color:var(--wc-accent-ink);}

/* === ledger rows === */
.wc-ledger{display:flex;flex-direction:column;}
.wc-ledger-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--wc-border);}
.wc-ledger-row.col{flex-direction:column;align-items:stretch;gap:6px;}
.wc-ledger-row:first-child{padding-top:2px;}
.wc-ledger-row:last-child{border-bottom:0;padding-bottom:2px;}
.wc-ledger-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;}
.wc-ledger-title{font-size:0.86rem;font-weight:600;line-height:1.35;overflow-wrap:break-word;min-width:0;}
.wc-rigid{flex-wrap:nowrap !important;flex-shrink:0;}
.wc-thread::before{content:"";align-self:stretch;flex:0 0 3px;border-radius:2px;background:var(--wc-accent);}
.wc-thread.held::before{background:repeating-linear-gradient(180deg,var(--wc-accent) 0 4px,transparent 4px 7px);}
.wc-thread.tied::before{background:var(--wc-border-strong);}
.wc-thread.tied .wc-ledger-title{text-decoration:line-through;color:var(--wc-text-mute);}

/* === tags === */
.wc-tag{
  display:inline-flex;align-items:center;gap:4px;min-height:21px;padding:1px 8px;
  border-radius:3px;border:1px solid var(--wc-border);background:transparent;
  font:600 0.72rem/1.3 var(--wc-sans);color:var(--wc-text-dim);white-space:nowrap;
  font-variant-numeric:tabular-nums;
}
.wc-shell button.wc-tag{cursor:pointer;min-height:28px;}
.wc-shell .wc-tag.ok{color:var(--wc-ok);border-color:transparent;background:var(--wc-ok-soft);}
.wc-shell .wc-tag.warn{color:var(--wc-warn);border-color:transparent;background:var(--wc-warn-soft);}
.wc-shell .wc-tag.danger{color:var(--wc-danger);border-color:transparent;background:var(--wc-danger-soft);}
.wc-shell .wc-tag.accent{color:var(--wc-accent-text);border-color:transparent;background:var(--wc-accent-soft);}
.wc-shell .wc-tag.rar-uncommon{color:var(--wc-ok);border-color:currentColor;}
.wc-shell .wc-tag.rar-rare{color:var(--wc-mp);border-color:currentColor;}
.wc-shell .wc-tag.rar-epic{color:var(--wc-xp);border-color:currentColor;}
.wc-shell .wc-tag.rar-legendary{color:var(--wc-warn);border-color:currentColor;}

/* === buttons === */
.wc-btn{
  appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  min-height:40px;padding:0 14px;border-radius:5px;
  border:1px solid var(--wc-border-strong);background:transparent;
  font-size:0.82rem;font-weight:650;white-space:nowrap;cursor:pointer;
}
.wc-btn:active{background:var(--wc-surface-lift);transform:translateY(1px);}
.wc-shell .wc-btn.primary{ /* a stitched patch */
  background:var(--wc-accent);border-color:var(--wc-accent);color:var(--wc-accent-ink);
  outline:1px dashed color-mix(in srgb,var(--wc-accent-ink) 55%,transparent);outline-offset:-4px;
}
.wc-shell .wc-btn.ghost{border-color:transparent;color:var(--wc-text-dim);padding:0 8px;}
.wc-btn.sm{min-height:36px;padding:0 12px;font-size:0.78rem;}
.wc-btn.xs{min-height:30px;padding:0 10px;font-size:0.74rem;}
.wc-shell .wc-btn.active{background:var(--wc-accent-soft);border-color:var(--wc-accent);color:var(--wc-accent-text);}
.wc-shell .wc-btn.danger{color:var(--wc-danger);border-color:var(--wc-danger);background:var(--wc-danger-soft);}
.wc-shell .wc-btn:disabled,.wc-shell .wc-btn[aria-busy="true"]{opacity:.5;cursor:wait;pointer-events:none;}
.wc-btn-grow{flex:1 1 0;min-width:110px;}
.wc-shell .wc-link-btn{
  appearance:none;border:0;background:transparent;padding:4px 0;cursor:pointer;
  font-size:0.78rem;font-weight:650;color:var(--wc-accent-text);
  text-decoration:underline dashed;text-underline-offset:4px;
}

.wc-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
.wc-row-between{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;}
.wc-stack{display:flex;flex-direction:column;gap:9px;}
.wc-stack-sm{display:flex;flex-direction:column;gap:8px;}
.wc-nowrap{display:flex;gap:7px;align-items:center;}
.wc-nowrap > .wc-input,.wc-nowrap > .wc-select{flex:1 1 auto;min-width:0;}
.wc-nowrap > .wc-btn{flex-shrink:0;}

/* === fields (16px keeps phones from zooming on focus) === */
.wc-search-wrap{position:relative;display:flex;align-items:center;}
.wc-search-ico{position:absolute;left:11px;color:var(--wc-text-mute);pointer-events:none;display:flex;}
.wc-input,.wc-select,.wc-textarea{
  width:100%;min-height:40px;padding:8px 11px;border-radius:5px;
  border:1px solid var(--wc-border);border-bottom:2px solid var(--wc-border-strong);
  background:var(--wc-surface-alt);color:var(--wc-text);font-size:1rem;line-height:1.35;
}
.wc-select option{background:var(--wc-surface);color:var(--wc-text);}
.wc-search-wrap .wc-input{padding-left:36px;}
.wc-textarea{min-height:80px;resize:vertical;font-size:0.88rem;}
.wc-input::placeholder,.wc-textarea::placeholder{color:var(--wc-text-mute);}
.wc-shell .wc-num-input{width:62px;min-height:32px;padding:2px 6px;text-align:center;}
.wc-shell .wc-turns{flex:0 0 76px;width:76px;}
.wc-shell :is(input,select,textarea,button,summary):focus-visible{outline:2px solid var(--wc-accent);outline-offset:2px;}
.wc-shell .wc-cloth button:focus-visible{outline-color:var(--cloth-ink);}

/* === segmented tabs === */
.wc-tabs{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;border-bottom:2px solid var(--wc-border);flex-shrink:0;}
.wc-tabs::-webkit-scrollbar{display:none;}
.wc-tab{
  appearance:none;border:0;background:transparent;cursor:pointer;
  flex:1 0 auto;min-height:40px;padding:6px 6px;margin-bottom:-2px;
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  font-size:0.8rem;font-weight:650;white-space:nowrap;
  border-bottom:3px solid transparent;
}
.wc-shell .wc-tab{color:var(--wc-text-mute);}
.wc-shell .wc-tab.active{color:var(--wc-text);border-bottom-color:var(--wc-accent);}
.wc-tab-n{font-size:0.7rem;font-weight:700;color:var(--wc-text-mute);}
.wc-tab.active .wc-tab-n{color:var(--wc-accent-text);}
.wc-pane{display:flex;flex-direction:column;gap:10px;}
.wc-logbook{display:flex;flex-direction:column;gap:14px;}
.wc-board{display:flex;flex-direction:column;gap:8px;}
.wc-logbook .wc-tab{padding-inline:3px;font-size:0.76rem;}

/* === chips and small disclosures === */
.wc-chip-row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;}
.wc-chip-row::-webkit-scrollbar{display:none;}
.wc-chip-row.wrap{flex-wrap:wrap;overflow:visible;}
.wc-chip{
  flex:0 0 auto;min-height:33px;padding:0 13px;border-radius:999px;cursor:pointer;white-space:nowrap;
  display:inline-flex;align-items:center;gap:4px;
  border:1.5px dashed var(--wc-border-strong);background:transparent;font-size:0.78rem;font-weight:600;
}
.wc-chip:active{background:var(--wc-surface-lift);}
.wc-shell .wc-chip.active{background:var(--wc-accent);border:1.5px solid var(--wc-accent);color:var(--wc-accent-ink);}
.wc-recall-run > summary{
  list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;
  min-height:30px;font-size:0.78rem;font-weight:650;color:var(--wc-text-dim);
}
.wc-recall-run > summary::-webkit-details-marker{display:none;}
.wc-recall-run[open] > summary{margin-bottom:8px;}

/* === folds (settings) === */
.wc-fold{flex-shrink:0;background:var(--wc-stitch) 0 0/12px 1.5px repeat-x;}
.wc-fold > summary{
  list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;
  min-height:54px;cursor:pointer;font:400 1.02rem/1.2 var(--wc-poster);letter-spacing:0.025em;
}
.wc-fold > summary::-webkit-details-marker{display:none;}
.wc-fold > summary > span:first-child{min-width:0;flex:1 1 auto;display:inline-flex;align-items:center;gap:8px;}
.wc-fold > summary > span.wc-row{flex-wrap:nowrap;flex-shrink:0;gap:6px;font-family:var(--wc-sans);letter-spacing:0;}
.wc-fold-body{display:flex;flex-direction:column;gap:11px;padding:0 0 16px;}
.wc-fold .wc-fold{background:none;padding-left:12px;border-left:2px solid var(--wc-border);}
.wc-fold .wc-fold > summary{min-height:40px;font:650 0.84rem var(--wc-sans);letter-spacing:0;}
.wc-fold-body > .wc-ledger,.wc-fold-body .wc-pre{min-width:0;}
.wc-setting-group{display:flex;flex-direction:column;gap:8px;padding:10px 0 0;border-top:1px solid var(--wc-border);}
.wc-setting-group:first-child{border-top:0;padding-top:0;}
.wc-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:38px;}

.wc-switch{
  appearance:none;-webkit-appearance:none;margin:0;flex-shrink:0;cursor:pointer;position:relative;
  width:42px;height:24px;min-width:42px;border-radius:999px;
  background:var(--wc-surface-lift);border:1px solid var(--wc-border-strong);
}
.wc-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--wc-text-dim);}
.wc-switch:checked{background:var(--wc-accent);border-color:var(--wc-accent);}
.wc-switch:checked::after{left:20px;background:var(--wc-accent-ink);}
.wc-switch:disabled{opacity:.45;cursor:default;}

/* === grouped settings === */
.wc-group-wrap{display:flex;flex-direction:column;gap:8px;padding:16px 0 4px;background:var(--wc-stitch) 0 0/12px 1.5px repeat-x;}
.wc-group-label{font:400 1.02rem/1.2 var(--wc-poster);letter-spacing:0.025em;}
.wc-group{background:var(--wc-surface);border-radius:8px;overflow:hidden;flex-shrink:0;}
.wc-group-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 13px;min-height:48px;border-bottom:1px solid var(--wc-border);}
.wc-group-row:last-child{border-bottom:0;}
.wc-group-row.col{flex-direction:column;align-items:stretch;gap:9px;}
.wc-group-row-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;}
.wc-group-row-title{font-size:0.86rem;font-weight:650;overflow-wrap:break-word;}
.wc-group-row-sub{font-size:0.75rem;color:var(--wc-text-mute);line-height:1.4;}
.wc-seg-pills{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;padding:3px;border-radius:7px;background:var(--wc-surface-alt);}
.wc-seg-pill{appearance:none;border:0;background:transparent;min-height:34px;padding:2px 6px;border-radius:5px;font-size:0.76rem;font-weight:650;cursor:pointer;}
.wc-shell .wc-seg-pill{color:var(--wc-text-dim);}
.wc-shell .wc-seg-pill.active{background:var(--wc-accent);color:var(--wc-accent-ink);}
.wc-seg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}
.wc-macro-box,.wc-preview-box{display:flex;flex-direction:column;gap:7px;padding:10px 11px;border-radius:6px;border:1.5px dashed var(--wc-border-strong);}

.wc-theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
.wc-theme-card{appearance:none;background:transparent;border:2px solid transparent;border-radius:8px;padding:4px;cursor:pointer;text-align:left;display:flex;flex-direction:column;min-width:0;}
.wc-shell .wc-theme-card.active{border-color:var(--wc-accent);background:var(--wc-accent-soft);}
.wc-theme-mock{height:52px;border-radius:5px;display:flex;align-items:flex-end;gap:5px;padding:0 9px;border:1px solid var(--wc-border-strong);margin-bottom:5px;}
.wc-theme-mock > span{flex:1;height:60%;}
.wc-theme-mock > span:nth-child(2){height:78%;}
.wc-theme-mock > span:nth-child(3){height:44%;}
.wc-theme-mock > span:nth-child(4){flex:0 0 9px;height:88%;}
.wc-theme-name{font:400 1rem/1.3 var(--wc-poster);letter-spacing:0.02em;padding:0 3px;}
.wc-theme-gloss{font-size:0.72rem;color:var(--wc-text-mute);padding:0 3px 2px;}

/* === codex === */
.wc-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}
.wc-grid-2-resp{display:grid;grid-template-columns:1fr;gap:8px;}
.wc-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
@container wc-shell (inline-size >= 400px){
  .wc-grid-2-resp{grid-template-columns:repeat(2,minmax(0,1fr));}
  .wc-theme-grid{grid-template-columns:repeat(3,minmax(0,1fr));}
}
.wc-stat-box{display:flex;flex-direction:column;align-items:center;padding:9px 6px;border-radius:6px;background:var(--wc-surface);outline:1px dashed var(--wc-border-strong);outline-offset:-4px;}
.wc-stat-label{font-size:0.72rem;font-weight:700;color:var(--wc-text-mute);text-transform:capitalize;}
.wc-stat-val{font:400 1.6rem/1.2 var(--wc-poster);font-variant-numeric:tabular-nums;}
.wc-stat-sub{font-size:0.72rem;font-weight:700;color:var(--wc-accent-text);}
.wc-pre{margin:0;padding:10px 12px;border-radius:6px;background:var(--wc-surface);white-space:pre-wrap;overflow-wrap:anywhere;font:400 0.75rem/1.55 var(--wc-mono-font);color:var(--wc-text-dim);}

/* === choice mirror === */
.wc-choice-list{display:flex;flex-direction:column;gap:6px;}
.wc-choice{width:100%;appearance:none;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:11px 12px;border:0;border-left:4px solid var(--wc-k,var(--wc-accent));border-radius:3px;background:var(--wc-surface);}
.wc-choice:active{background:var(--wc-surface-lift);}
.wc-choice-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:0.72rem;text-transform:capitalize;}
.wc-choice-kind{color:var(--wc-k,var(--wc-accent-text));font-weight:750;}
.wc-choice-text{font-size:0.86rem;}
.wc-act-em{font-style:italic;color:var(--wc-text-dim);}
.wc-act-q{font-weight:600;}
.wc-choice-foot{font-size:0.74rem;color:var(--wc-text-mute);}
.wc-k-careful{--wc-k:var(--wc-bond);}
.wc-k-investigate{--wc-k:var(--wc-mp);}
.wc-k-social{--wc-k:var(--wc-sp);}
.wc-k-action{--wc-k:var(--wc-hp);}
.wc-k-intimate{--wc-k:var(--wc-spark);}
.wc-k-wild{--wc-k:var(--wc-xp);}

/* === guide === */
.wc-guide-list{display:flex;flex-direction:column;gap:12px;}
.wc-guide-item{display:flex;align-items:flex-start;gap:10px;}
.wc-guide-num{flex:0 0 22px;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;border-radius:3px;background:var(--wc-accent);color:var(--wc-accent-ink);font:400 0.85rem var(--wc-poster);}
.wc-guide-copy{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:0.83rem;}
.wc-guide-copy code{font:500 0.74rem var(--wc-mono-font);padding:0 4px;border-radius:3px;background:var(--wc-surface-lift);}

/* === timeline: one thread, a knot per beat === */
.wc-timeline{display:flex;flex-direction:column;position:relative;padding-left:22px;}
.wc-timeline::before{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;background:var(--wc-accent);opacity:.55;}
.wc-tl-item{position:relative;padding:0 0 16px;display:flex;flex-direction:column;gap:1px;}
.wc-tl-item:last-child{padding-bottom:0;}
.wc-tl-item::before{content:"";position:absolute;left:-21px;top:5px;width:10px;height:10px;border-radius:2px;transform:rotate(45deg);background:var(--wc-bg);border:2px solid var(--wc-accent);}
.wc-tl-item.timeskip::before{background:var(--wc-accent);}

.wc-sticky-tools{position:sticky;top:0;z-index:3;display:flex;flex-direction:column;gap:8px;padding:10px 0 6px;background:var(--wc-bg);}

/* === bottom nav === */
.wc-nav{
  display:flex;flex-shrink:0;background:var(--wc-surface);
  padding:0 4px max(4px,env(safe-area-inset-bottom,0px));
}
.wc-nav-btn{
  appearance:none;background:transparent;border:0;cursor:pointer;position:relative;
  flex:1 1 0;min-width:0;min-height:56px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  font-size:0.7rem;font-weight:650;
}
.wc-shell .wc-nav-btn{color:var(--wc-text-mute);}
.wc-shell .wc-nav-btn.active{color:var(--wc-accent-text);}
.wc-nav-btn.active::before{ /* a woven tab over the current page */
  content:"";position:absolute;top:0;left:22%;right:22%;height:5px;
  background:conic-gradient(rgba(0,0,0,.28) 25%,transparent 0 50%,rgba(0,0,0,.28) 0 75%,transparent 0) 0 0/5px 5px,var(--wc-accent);
}
.wc-badge{
  position:absolute;top:5px;left:calc(50% + 11px);min-width:16px;height:16px;padding:0 4px;
  border-radius:3px;background:var(--wc-accent);color:var(--wc-accent-ink);
  font-size:0.66rem;font-weight:800;line-height:16px;text-align:center;
}

/* === narrow floating windows === */
@container wc-shell (max-width: 340px){
  .wc-body{padding:0 10px 18px;font-size:0.82rem;}
  .wc-cloth{width:calc(100% + 20px) !important;margin-inline:-10px !important;padding:14px 12px 12px;}
  .wc-cloth.bare{padding-top:0;}
  .wc-warp{margin:0 -12px;}
  .wc-clock{font-size:2.6rem;}
  .wc-cloth-top{min-height:58px;padding-right:62px;}
  .wc-orb{width:40px;height:40px;right:18px;top:18px;}
  .wc-cloth[data-setting="indoor"] .wc-cloth-sky{width:52px;height:60px;}
  .wc-cloth[data-setting="indoor"] .wc-orb{width:18px;height:18px;right:4px;top:10px;}
  .wc-shell .wc-place{font-size:1.35rem;margin-top:10px;}
  .wc-arc .wc-knot span{display:none;}
  .wc-arc .wc-knot.active span{display:inline;}
  .wc-arc .wc-knot{min-height:34px;}
  .wc-tile{padding:14px 0 12px;gap:9px;}
  .wc-npc-meters{gap:8px;}
  .wc-mini-bar-meta{font-size:0.68rem;}
  .wc-quick-dials{grid-template-columns:1fr;gap:6px;}
  .wc-theme-grid{gap:6px;}
  .wc-tune{flex-direction:column;align-items:stretch;gap:5px;}
  .wc-tune-ctl{justify-content:flex-end;}
  .wc-top{padding:0 6px 0 10px;gap:4px;}
  .wc-brand-turn{display:none;}
  .wc-tab{padding:4px 6px;font-size:0.75rem;}
}
@container wc-shell (max-width: 280px){
  .wc-nav-btn > span:not(.wc-badge){display:none;}
  .wc-nav-btn{min-height:42px;}
}

@media (prefers-reduced-motion: no-preference){
  .wc-btn,.wc-chip,.wc-nav-btn,.wc-switch,.wc-switch::after,.wc-tab{
    transition:background-color .14s ease,border-color .14s ease,color .14s ease,left .14s ease;
  }
  .wc-weft > i{animation:wcWeaveIn .5s cubic-bezier(.2,.8,.2,1);transform-origin:left;}
  .wc-cloth[data-sky="rain"] .wc-weather{animation:wcFall .9s linear infinite;}
  .wc-cloth[data-sky="snow"] .wc-weather{animation:wcFall 6s linear infinite;}
  @keyframes wcFall{from{transform:translate3d(16px,-48px,0);}to{transform:translate3d(0,0,0);}}
  @keyframes wcWeaveIn{from{transform:scaleX(0);}to{transform:scaleX(1);}}
}

@media (forced-colors: active){
  .wc-btn,.wc-chip,.wc-tag,.wc-fab,.wc-float-win,.wc-weft{border:1px solid CanvasText;}
  .wc-weft > i{background:CanvasText;}
}

/* === floating button and window === */
.wc-float-root{position:fixed;inset:0;z-index:900;pointer-events:none;font-family:var(--wc-sans);}
.wc-float-backdrop{position:fixed;inset:0;background:transparent;pointer-events:none;}
.wc-float-backdrop[hidden]{display:none !important;}
.wc-fab{ /* a sewn button */
  position:fixed;width:48px;height:48px;border-radius:50%;box-sizing:border-box;
  border:2px solid var(--wc-accent);background:var(--wc-surface);color:var(--wc-accent-text);
  display:inline-flex;align-items:center;justify-content:center;padding:0;z-index:902;
  cursor:grab;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
  box-shadow:0 8px 22px rgba(0,0,0,.4);
  transition:left .2s cubic-bezier(.22,1,.36,1),top .2s cubic-bezier(.22,1,.36,1),transform .14s ease;
}
.wc-fab::before{content:"";position:absolute;inset:3px;border-radius:50%;border:1.5px dashed color-mix(in srgb,var(--wc-accent) 70%,transparent);pointer-events:none;}
.wc-fab:active{transform:scale(.94);}
.wc-fab.dragging{cursor:grabbing;transition:none;transform:scale(1.07);}
.wc-fab.active{background:var(--wc-accent);color:var(--wc-accent-ink);}
.wc-fab[hidden]{display:none !important;}
.wc-float-root.open .wc-fab{opacity:0;pointer-events:none;transform:scale(.75);}
.wc-fab-ico{display:inline-flex;align-items:center;justify-content:center;pointer-events:none;}
.wc-fab-badge{
  position:absolute;top:-4px;right:-4px;min-width:19px;height:19px;padding:0 4px;box-sizing:border-box;
  border-radius:4px;background:var(--wc-warn);color:var(--wc-bg);border:2px solid var(--wc-bg);
  font-size:0.66rem;font-weight:800;line-height:15px;text-align:center;pointer-events:none;
}
.wc-fab-badge[hidden]{display:none !important;}
.wc-fab-badge.error{background:var(--wc-danger);color:#fff;}

.wc-float-win{
  position:fixed;display:flex;flex-direction:column;overflow:hidden;z-index:901;
  border-radius:12px;border:1px solid var(--wc-border-strong);background:var(--wc-bg);color:var(--wc-text);
  box-shadow:0 22px 60px rgba(0,0,0,.55);pointer-events:auto;overscroll-behavior:contain;
  backface-visibility:hidden;-webkit-backface-visibility:hidden;
}
.wc-float-win[hidden]{display:none !important;}
.wc-float-head{
  height:40px;min-height:40px;box-sizing:border-box;padding:0 5px 0 12px;flex-shrink:0;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  background:var(--wc-surface);
  cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;
}
.wc-float-win.dragging .wc-float-head{cursor:grabbing;}
.wc-float-brand{display:inline-flex;align-items:center;gap:9px;min-width:0;}
.wc-float-grip{width:12px;height:12px;flex-shrink:0;opacity:.6;background:conic-gradient(var(--wc-accent) 25%,transparent 0 50%,var(--wc-accent) 0 75%,transparent 0) 0 0/6px 6px;}
.wc-float-title{font:400 1.12rem/1 var(--wc-poster);letter-spacing:0.02em;color:var(--wc-accent-text);white-space:nowrap;}
.wc-float-meta{font-size:0.72rem;color:var(--wc-text-mute);font-variant-numeric:tabular-nums;white-space:nowrap;}
.wc-float-actions{display:inline-flex;align-items:center;gap:2px;}
.wc-float-btn{appearance:none;width:32px;height:32px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--wc-text-dim);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;}
.wc-float-btn:hover{background:var(--wc-surface-alt);color:var(--wc-text);}
.wc-float-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;}

.wc-shell.wc-floating-mode{height:100% !important;min-height:0 !important;max-height:100% !important;flex:1 1 auto;contain:layout style;}
.wc-shell.wc-floating-mode .wc-lazy{content-visibility:visible;contain-intrinsic-size:none;}
/* The window already has a title bar: keep the status row only when something needs attention. */
.wc-shell.wc-floating-mode .wc-brand{display:none;}
.wc-shell.wc-floating-mode .wc-top{height:36px;min-height:36px;padding:0 8px;}
.wc-shell.wc-floating-mode .wc-top .wc-icon-btn{width:28px;height:28px;flex-basis:28px;}
.wc-shell.wc-floating-mode .wc-top.quiet{display:none;}
.wc-shell.wc-floating-mode .wc-nav{padding-bottom:0;}
.wc-shell.wc-floating-mode .wc-nav-btn{min-height:50px;}

.wc-float-foot{height:18px;min-height:18px;flex-shrink:0;display:flex;align-items:stretch;justify-content:space-between;background:var(--wc-surface);touch-action:none;user-select:none;-webkit-user-select:none;}
.wc-foot-grip{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;}
.wc-foot-bl,.wc-foot-br{width:46px;}
.wc-foot-bl{cursor:nesw-resize;}
.wc-foot-br{cursor:nwse-resize;}
.wc-foot-bl::after,.wc-foot-br::after{content:"";position:absolute;bottom:4px;width:8px;height:8px;border:0 solid var(--wc-text-mute);border-bottom-width:2px;pointer-events:none;}
.wc-foot-bl::after{left:8px;border-left-width:2px;}
.wc-foot-br::after{right:8px;border-right-width:2px;}
.wc-foot-b{flex:1 1 auto;display:flex;align-items:center;justify-content:center;cursor:ns-resize;}
.wc-foot-b::after{content:"";width:36px;height:3px;border-radius:2px;background:var(--wc-border-strong);pointer-events:none;}
.wc-resize{position:absolute;z-index:5;touch-action:none;user-select:none;-webkit-user-select:none;}
.wc-resize-l{top:40px;bottom:20px;left:0;width:10px;cursor:ew-resize;}
.wc-resize-r{top:40px;bottom:20px;right:0;width:10px;cursor:ew-resize;}
.wc-float-win.dragging{transition:none;animation:none;user-select:none;will-change:left,top,width,height;}
.wc-float-win.dragging *{transition:none !important;animation:none !important;}
.wc-float-win.dragging .wc-float-body{pointer-events:none;}

/* short windows */
.wc-float-win.wc-compact-h .wc-float-head{height:32px;min-height:32px;padding:0 4px 0 9px;}
.wc-float-win.wc-compact-h .wc-float-btn{width:26px;height:26px;}
.wc-float-win.wc-compact-h .wc-shell .wc-nav-btn{min-height:36px;gap:0;}
.wc-float-win.wc-compact-h .wc-shell .wc-nav-btn > span:not(.wc-badge){display:none;}
.wc-float-win.wc-compact-h .wc-shell .wc-badge{top:3px;}
.wc-float-win.wc-compact-h .wc-shell .wc-clock{font-size:2.3rem;}
.wc-float-win.wc-compact-h .wc-shell .wc-cloth-top{min-height:52px;}
.wc-float-win.wc-compact-h .wc-shell .wc-place{font-size:1.25rem;margin-top:8px;}

.wc-float-placeholder{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:28px 20px;text-align:center;font-family:var(--wc-sans,system-ui,sans-serif);color:inherit;}
.wc-float-placeholder-title{font-size:1rem;font-weight:700;}
.wc-float-placeholder-sub{font-size:0.82rem;max-width:240px;line-height:1.4;opacity:.75;}
.wc-float-placeholder-btn{margin-top:6px;min-height:38px;padding:0 16px;border-radius:5px;border:1px dashed currentColor;background:transparent;color:inherit;font:650 0.82rem/1 system-ui,sans-serif;cursor:pointer;}
`;
}
