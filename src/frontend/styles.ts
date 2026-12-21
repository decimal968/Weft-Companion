import { CARD_THEME_PALETTES } from '../shared/constants';

/**
 * Flat, lightweight styling: no backdrop-filter, no animations, no box-shadows (Lumiverse on mobile lags with them).
 * Everything keys off the active Weft card_theme accent.
 */
export function buildWeftStyles(themeName: string): string {
  const p = CARD_THEME_PALETTES[themeName] ?? CARD_THEME_PALETTES.crimson;
  return `
.wc, .wc * { box-sizing: border-box; min-width: 0; }
.wc {
  --a: ${p.accent};
  --a-soft: ${p.accentSoft};
  --a-line: ${p.border};
  --tx: ${p.text};
  --mu: rgba(255,255,255,0.55);
  --sf: rgba(14,12,15,0.78);
  --sf2: rgba(255,255,255,0.055);
  --ln: rgba(255,255,255,0.09);
  --bond: #34d399; --spark: #f472b6; --heat: #fb7185;
  font: 13px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--tx);
  color-scheme: dark;
  display: flex; flex-direction: column;
  height: calc(100dvh - 132px); min-height: 380px; width: 100%;
}
:where(.wc) button { font: inherit; color: inherit; cursor: pointer; border: 0; background: none; padding: 0; -webkit-tap-highlight-color: transparent; }
.wc button:disabled { opacity: .4; cursor: default; }

/* status strip */
.wc-strip { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 14px; border-bottom:1px solid var(--ln); flex-shrink:0; }
.wc-clock { display:flex; align-items:center; gap:8px; font-weight:650; font-size:12.5px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.wc-led { width:8px; height:8px; border-radius:50%; background:#34d399; flex-shrink:0; }
.wc-led.off { background:#fbbf24; }
.wc-pills { display:flex; gap:6px; flex-shrink:0; }

/* scroll area */
.wc-scroll { flex:1; overflow-y:auto; overscroll-behavior:contain; padding:12px 12px 16px; display:flex; flex-direction:column; gap:10px; }

/* bottom tabs */
.wc-tabs { display:grid; grid-template-columns:repeat(5,1fr); border-top:1px solid var(--ln); flex-shrink:0; background:rgba(0,0,0,.25); }
.wc-tab { display:flex; flex-direction:column; align-items:center; gap:3px; padding:9px 2px 8px; font-size:10.5px; font-weight:650; color:var(--mu); border-top:2px solid transparent; margin-top:-1px; }
.wc-tab svg { width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.wc-tab.on { color:var(--a); border-top-color:var(--a); }
.wc-tab .dot { position:relative; }
.wc-tab .dot::after { content:''; position:absolute; top:-2px; right:-5px; width:7px; height:7px; border-radius:50%; background:#fbbf24; }

/* surfaces */
.wc-card { background:var(--sf); border:1px solid var(--ln); border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:10px; }
.wc-card.hl { border-color:var(--a-line); }
.wc-card.warn { border-color:rgba(251,191,36,.45); background:rgba(251,191,36,.07); }
.wc-card.bad { border-color:rgba(248,113,113,.5); background:rgba(248,113,113,.08); }
button.wc-card { text-align:left; width:100%; }
.wc-h { font-size:10.5px; font-weight:750; letter-spacing:.07em; text-transform:uppercase; color:var(--mu); }
.wc-row { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.wc-col { display:flex; flex-direction:column; gap:6px; }
.wc-mu { color:var(--mu); font-size:12px; }
.wc-big { font-size:17px; font-weight:750; line-height:1.2; }
.wc-wrap { white-space:normal; overflow-wrap:anywhere; }
.wc-empty { color:var(--mu); font-size:12px; padding:2px 0; }

/* pills & buttons */
.wc-pill { display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:99px; font-size:10.5px; font-weight:700; letter-spacing:.03em; text-transform:uppercase; background:var(--sf2); color:var(--tx); border:1px solid var(--ln); white-space:nowrap; }
.wc-pill.a { background:var(--a-soft); border-color:var(--a-line); }
.wc-pill.ok { color:#6ee7b7; border-color:rgba(52,211,153,.35); background:rgba(52,211,153,.1); }
.wc-pill.warn { color:#fcd34d; border-color:rgba(251,191,36,.4); background:rgba(251,191,36,.1); }
.wc-pill.bad { color:#fca5a5; border-color:rgba(248,113,113,.4); background:rgba(248,113,113,.1); }
button.wc-pill { cursor:pointer; }
.wc-btn { min-height:38px; padding:0 14px; border-radius:10px; font-weight:700; background:var(--a); color:#fff; display:inline-flex; align-items:center; justify-content:center; gap:6px; }
.wc-btn.ghost { background:var(--sf2); border:1px solid var(--ln); color:var(--tx); }
.wc-btn.danger { color:#fca5a5; }
.wc-btn.sm { min-height:30px; padding:0 10px; font-size:12px; border-radius:8px; }
.wc-btn.block { width:100%; }
.wc-btns { display:flex; gap:8px; flex-wrap:wrap; }
.wc-btns > .wc-btn { flex:1; }
.wc-x { width:28px; height:28px; border-radius:8px; background:var(--sf2); border:1px solid var(--ln); font-weight:700; line-height:1; flex-shrink:0; }

/* inputs */
.wc-in, .wc-sel, .wc-ta { width:100%; min-height:38px; padding:8px 10px; border-radius:10px; background:rgba(0,0,0,.35); border:1px solid var(--ln); color:var(--tx); font:inherit; }
.wc-in:focus, .wc-sel:focus, .wc-ta:focus { outline:none; border-color:var(--a); }
.wc-ta { min-height:92px; resize:vertical; font-size:12px; }
.wc-lbl { font-size:11px; color:var(--mu); font-weight:650; }
.wc-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.wc-range { width:100%; accent-color:var(--a); }

/* switch */
.wc-sw { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:5px 0; }
.wc-sw input { appearance:none; -webkit-appearance:none; width:38px; height:22px; border-radius:99px; background:rgba(255,255,255,.16); position:relative; flex-shrink:0; margin:0; cursor:pointer; }
.wc-sw input::after { content:''; position:absolute; top:3px; left:3px; width:16px; height:16px; border-radius:50%; background:#fff; }
.wc-sw input:checked { background:var(--a); }
.wc-sw input:checked::after { left:19px; }

/* segmented control */
.wc-seg { display:flex; background:rgba(0,0,0,.35); border:1px solid var(--ln); border-radius:10px; padding:2px; gap:2px; }
.wc-seg button { flex:1; min-height:32px; padding:0 4px; border-radius:8px; font-size:11.5px; font-weight:650; color:var(--mu); text-transform:capitalize; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.wc-seg button.on { background:var(--a); color:#fff; }

/* meters */
.wc-m { display:grid; grid-template-columns:42px 1fr 26px; align-items:center; gap:8px; }
.wc-m.nudge { grid-template-columns:42px 1fr 26px auto; }
.wc-m span:first-child { font-size:11px; color:var(--mu); font-weight:650; }
.wc-m span:nth-child(3) { text-align:right; font-weight:700; font-size:12px; }
.wc-bar { position:relative; height:7px; border-radius:99px; background:rgba(255,255,255,.1); }
.wc-bar i { position:absolute; left:0; top:0; bottom:0; border-radius:99px; }
.wc-bar.bond i { background:var(--bond); } .wc-bar.spark i { background:var(--spark); } .wc-bar.heat i { background:var(--heat); }
.wc-bar b { position:absolute; top:-3px; bottom:-3px; width:2px; background:#fff; opacity:.75; border-radius:1px; }
.wc-nudge { display:flex; gap:3px; }
.wc-nudge button { width:24px; height:24px; border-radius:7px; background:var(--sf2); border:1px solid var(--ln); font-weight:700; }

/* avatar */
.wc-av { width:38px; height:38px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:16px; color:#111; flex-shrink:0; }

/* arc steps */
.wc-steps { display:grid; grid-template-columns:repeat(5,1fr); gap:4px; }
.wc-step { text-align:center; font-size:10px; font-weight:700; color:var(--mu); padding-top:6px; border-top:3px solid var(--ln); border-radius:2px; }
.wc-step.done { border-top-color:var(--a-line); color:var(--tx); }
.wc-step.now { border-top-color:var(--a); color:var(--a); }

/* list rows */
.wc-li { padding:8px 0; border-top:1px solid var(--ln); display:flex; flex-direction:column; gap:5px; }
.wc-li:first-of-type { border-top:0; padding-top:0; }
.wc-pre { margin:0; padding:8px; background:rgba(0,0,0,.35); border-radius:8px; font:11.5px/1.45 ui-monospace, Menlo, monospace; white-space:pre-wrap; overflow-wrap:anywhere; max-height:160px; overflow:auto; }
.wc-sw-row { display:flex; gap:7px; flex-wrap:wrap; }
.wc-swatch { width:26px; height:26px; border-radius:50%; border:2px solid transparent; }
.wc-swatch.on { border-color:#fff; }
.wc-fold { display:flex; align-items:center; justify-content:space-between; width:100%; padding:2px 0; }
.wc-fold span:last-child { color:var(--mu); font-size:16px; }
`;
}
