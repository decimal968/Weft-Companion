// src/v4/ui/icons.ts
var ICONS = {
  home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 20.500L16 8c1.500-2.500 3.500-4.500 4.500-3.500s-1 3-3.500 4.500z"/><path d="M19 5.500C15 2 5 3 5 8s10 3.500 10 8.500c0 4 3.500 5 6 2"/></svg>`,
  cast: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></svg>`,
  world: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15a5 5 0 0 1 10 0"/><path d="M2.500 15h19"/><path d="M6 19h12"/><path d="M12 4v3M4.500 8l2 2M19.500 8l-2 2"/></svg>`,
  codex: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4a1 1 0 0 1 1-1h13v18H6a1 1 0 0 1-1-1z"/><path d="M12 3v8l2.500-2 2.500 2V3"/></svg>`,
  threads: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7c4-4 6 4 9 0s5-4 9 0M3 13c4-4 6 4 9 0s5-4 9 0M3 19c4-4 6 4 9 0s5-4 9 0"/></svg>`,
  more: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="2.600"/><circle cx="9" cy="17" r="2.600"/></svg>`,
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
  copy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
  dock: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="14" y1="4" x2="14" y2="20"/></svg>`,
  orb: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7l4.500 10L12 8.500l4.500 8.500L21 7"/><path d="M3 7h.01M21 7h.01" stroke-width="4.200"/></svg>`
};

// src/v4/ui/dialogueColors.ts
var STYLE_ID = "weft-companion-dialogue-colors";
var SPEAKER_PALETTE = [
  "#e6b46c",
  "#78c5d6",
  "#e08ca6",
  "#8fcf9f",
  "#b5a0f0",
  "#e89e72",
  "#6ec9b8",
  "#d9b86c",
  "#9cb8f0",
  "#db86c2"
];
function deterministicSpeakerColor(key) {
  let hash = 2166136261;
  for (let i = 0;i < key.length; i++) {
    hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  }
  return SPEAKER_PALETTE[(hash >>> 0) % SPEAKER_PALETTE.length];
}
function escapeCssAttr(value) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/[\r\n]/g, " ");
}
function buildDialogueColorCss(cast) {
  const rules = [];
  for (const member of cast) {
    const names = [member.name, ...member.aliases ?? []].map((n) => n.trim()).filter((n) => n.length >= 1 && n.length <= 48);
    if (names.length === 0)
      continue;
    const color = deterministicSpeakerColor(member.id || member.name.toLowerCase());
    const selectors = [];
    const seen = new Set;
    for (const rawName of names) {
      const low = rawName.toLowerCase();
      if (seen.has(low))
        continue;
      seen.add(low);
      const esc = escapeCssAttr(rawName);
      selectors.push(`.wc-spk[data-spk="${esc}" i]`);
      selectors.push(`.wc-spk[data-spk="${esc}" i] *`);
    }
    if (selectors.length > 0) {
      rules.push(`${selectors.join(",")}{color:${color} !important;}`);
    }
  }
  return rules.join(`
`);
}
function applyDialogueColorCss(enabled, cast) {
  if (typeof document === "undefined" || !document.head)
    return;
  const existing = document.getElementById(STYLE_ID);
  if (!enabled) {
    existing?.remove();
    return;
  }
  const css = buildDialogueColorCss(cast);
  if (!css) {
    existing?.remove();
    return;
  }
  if (existing) {
    if (existing.textContent !== css)
      existing.textContent = css;
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = css;
  document.head.appendChild(style);
}
function removeDialogueColorCss() {
  if (typeof document === "undefined")
    return;
  document.getElementById(STYLE_ID)?.remove();
}

// src/v4/director/guardrails.ts
function isLengthGuardrailFlag(flag) {
  return flag.kind === "slop" && (flag.id.endsWith("_slop_len") || /prose words \(target\s*≤/i.test(flag.message));
}
function isAuditFlagEnabled(flag, features) {
  if (!features)
    return true;
  if (flag.kind === "slop" && features.slopTelemetry === false)
    return false;
  if (features.lengthGuardrail === false && isLengthGuardrailFlag(flag))
    return false;
  return true;
}
function clipText(text, maxLen) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen)
    return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}
function buildAuditFixNote(flag, opts) {
  const stored = flag.suggestedFix?.trim();
  if (stored)
    return clipText(stored, 280);
  switch (flag.kind) {
    case "godmode":
      return "Agency guardrail: Do NOT write the player's dialogue, choices, thoughts, or unprompted actions. End on a clear handoff after the NPC beat.";
    case "omniscience":
      return "Knowledge guardrail: Keep NPCs strictly limited to what they personally witnessed, heard, or were told. Do not reference unrevealed secrets or offscreen events.";
    case "secret_blurt":
      return "Secret guardrail: Do not reveal a secret the player does not know unless the story has earned it. Foreshadow only rarely and naturally, never as a trail of hints building to a reveal.";
    case "address_slip":
      return "Address guardrail: Double-check every character's established name, honorific, and form of address against Relations before writing dialogue.";
    case "backbone_fold":
      return "Temperament guardrail: Hold guarded or stubborn NPCs to their actual wants and boundaries. Do not let them yield quickly just to appease the player.";
    case "semantic_loop":
      return "Freshness guardrail: Advance the scene with a new beat, action, or angle instead of rephrasing or looping the previous turn's dialogue and emotions.";
    case "clock": {
      const anchor = opts?.expectedClock?.trim();
      return anchor ? clipText(`Timeline guardrail: Keep the scene clock anchored at or forward from ${anchor}. Do not move time backward.`, 280) : "Timeline guardrail: Keep the scene clock strictly moving forward from the previous turn. Do not jump backward in time.";
    }
    case "dice_arithmetic":
      return "Roll guardrail: Recheck dice arithmetic strictly (raw d20 + modifier = total) and report exact numbers in <dice>.";
    case "formula":
      return clipText(`Stats guardrail: Align <Status> resource maximums with the expected RPG formula (${flag.message}).`, 280);
    case "slop":
    default:
      return "Style guardrail: Write tight, grounded prose without stock clichés, contrastive negation ('not X, just Y'), or recycled phrasing from the previous turn.";
  }
}

// src/v4/ui/floatSupport.ts
var visualOffsetCache = new WeakMap;
var MOBILE_FLOAT_BREAKPOINT = 640;
function resolveTouchScrollMode(preference, userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "") {
  if (preference === "native" || preference === "guarded")
    return preference;
  return /iPhone|iPod/i.test(userAgent) ? "native" : "guarded";
}
function applyTouchScrollMode(widget, preference) {
  if (!widget || typeof widget.setTouchScrollMode !== "function")
    return false;
  widget.setTouchScrollMode(resolveTouchScrollMode(preference));
  return true;
}
function readUiScale() {
  if (typeof window === "undefined" || typeof document === "undefined")
    return 1;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--lumiverse-ui-scale");
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}
function toLayoutPx(host, pixels) {
  if (host?.ui?.geometry?.toLayoutPx) {
    const converted = host.ui.geometry.toLayoutPx(pixels);
    if (Number.isFinite(converted))
      return converted;
  }
  const scale = readUiScale();
  return pixels / scale;
}
function readLayoutViewport(host) {
  const scale = readUiScale();
  if (host?.ui?.geometry?.layoutViewportSize) {
    const size = host.ui.geometry.layoutViewportSize();
    if (size && Number.isFinite(size.width) && Number.isFinite(size.height) && size.width > 0 && size.height > 0) {
      const width = Math.max(280, Math.floor(size.width));
      const height = Math.max(320, Math.floor(size.height));
      return { width, height, scale, isMobile: width <= MOBILE_FLOAT_BREAKPOINT };
    }
  }
  if (typeof window === "undefined") {
    return { width: 390, height: 844, scale: 1, isMobile: true };
  }
  const width = Math.max(280, Math.floor((window.innerWidth || 0) / scale));
  const vhRaw = window.visualViewport?.height ?? window.innerHeight ?? 0;
  const height = Math.max(320, Math.floor(Math.max(window.innerHeight || 0, vhRaw) / scale));
  return { width, height, scale, isMobile: width <= MOBILE_FLOAT_BREAKPOINT };
}

// src/v4/ui/styles.ts
var RAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M13 3 8 17M37 11l-4 11M23 27l-5 14M45 33l-4 11' stroke='%23fff' stroke-opacity='.22' stroke-width='1.3' stroke-linecap='round' fill='none'/%3E%3C/svg%3E")`;
function buildV4Styles() {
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

// src/v4/ui/themes.ts
var DARK_STATUS = { ok: "#4fd8a8", warn: "#ffb547", danger: "#ff6b6b", hp: "#ff7070", sp: "#ffc24d", mp: "#6fb4ff", xp: "#b69bff" };
var LIGHT_STATUS = { ok: "#0f6e4c", warn: "#8a5300", danger: "#ad1f2d", hp: "#b4232f", sp: "#8f5c00", mp: "#1a55a8", xp: "#5533a0" };
var DYE_LOTS = {
  nocturne: {
    label: "Neel",
    gloss: "indigo and marigold",
    weave: "twill",
    cloth: ["#161a42", "#1f2455", "#282e68", "#353c7e"],
    ink: ["#f6eedb", "#c5c3dc", "#9497c0"],
    action: ["#ffb52e", "#ffd47e", "#231603"],
    threads: ["#2fd6c1", "#ff5f9e", "#ff7a3d"]
  },
  crimson: {
    label: "Sindoor",
    gloss: "vermilion and gold",
    weave: "bandhani",
    cloth: ["#3a0f1b", "#4b1524", "#5d1c2e", "#73263b"],
    ink: ["#fdf0e4", "#e6bfc0", "#c29498"],
    action: ["#ffc24a", "#ffdc95", "#2a1400"],
    threads: ["#52dcb4", "#ff8fc0", "#ff9147"]
  },
  aurora: {
    label: "Morpankh",
    gloss: "peacock feather",
    weave: "ikat",
    cloth: ["#06303a", "#0a3d49", "#0f4c59", "#16606d"],
    ink: ["#ecfaf4", "#aed5d1", "#83b1b0"],
    action: ["#b9f25a", "#d9fa9f", "#152400"],
    threads: ["#3fe0d0", "#d59bff", "#ffad4d"]
  },
  rose: {
    label: "Rani",
    gloss: "hot pink silk",
    weave: "check",
    cloth: ["#3d0b38", "#4f1248", "#621a59", "#7a256e"],
    ink: ["#fff0f8", "#ecbcdd", "#c692b8"],
    action: ["#ff5fb0", "#ffa8d4", "#2b0017"],
    threads: ["#54e0c4", "#ffd23f", "#ff8552"]
  },
  emerald: {
    label: "Mehendi",
    gloss: "henna green",
    weave: "kantha",
    cloth: ["#1d2a13", "#26361a", "#304422", "#3d562c"],
    ink: ["#f4f2dc", "#c8cfa9", "#9fa983"],
    action: ["#ff8a3d", "#ffb785", "#2a0f00"],
    threads: ["#8fe36a", "#ff7ba3", "#ffb02e"]
  },
  violet: {
    label: "Jamun",
    gloss: "black plum",
    weave: "ikat",
    cloth: ["#22103a", "#2d174c", "#391f5f", "#492a77"],
    ink: ["#f5efff", "#cbb9e8", "#a490c6"],
    action: ["#4fe3c1", "#a3f3de", "#002419"],
    threads: ["#5ec8ff", "#ff6fb5", "#ffa14a"]
  },
  cobalt: {
    label: "Firoza",
    gloss: "turquoise and deep blue",
    weave: "check",
    cloth: ["#08285c", "#0e3472", "#154288", "#1f54a3"],
    ink: ["#eff7ff", "#b9d2f3", "#90b0da"],
    action: ["#38e8d8", "#9ff5ec", "#002a27"],
    threads: ["#6df0a0", "#ff86b7", "#ffad42"]
  },
  terracotta: {
    label: "Geru",
    gloss: "red earth",
    weave: "kantha",
    cloth: ["#46200f", "#582a16", "#6b351e", "#834429"],
    ink: ["#fff1e2", "#eac6ab", "#c99f84"],
    action: ["#ffd166", "#ffe3a3", "#2b1600"],
    threads: ["#6ee0b8", "#ff8aa8", "#ff9a3c"]
  },
  amber: {
    label: "Haldi",
    gloss: "turmeric, sunlit",
    weave: "plain",
    scheme: "light",
    cloth: ["#f7c33b", "#ffd566", "#eeb526", "#dfa416"],
    ink: ["#2a1603", "#553208", "#70480f"],
    action: ["#7a1248", "#7a1248", "#ffeec4"],
    threads: ["#0b6b5c", "#a30f55", "#b2390a"]
  },
  paper: {
    label: "Khadi",
    gloss: "unbleached cotton",
    weave: "plain",
    scheme: "light",
    cloth: ["#e9e4d6", "#f7f4ea", "#dcd5c2", "#cfc6ae"],
    ink: ["#1c2140", "#454b6b", "#636885"],
    action: ["#2c3a9e", "#2c3a9e", "#f7f4ea"],
    threads: ["#0d7263", "#b0246a", "#b8500c"]
  },
  ivory: {
    label: "Chikan",
    gloss: "white-on-white embroidery",
    weave: "kantha",
    scheme: "light",
    cloth: ["#edf1f4", "#ffffff", "#e0e6ec", "#d0d9e1"],
    ink: ["#17252f", "#425663", "#5f7380"],
    action: ["#a8285c", "#93204f", "#ffffff"],
    threads: ["#0b7568", "#b3246b", "#b54f0f"]
  },
  slate: {
    label: "Megh",
    gloss: "monsoon cloud",
    weave: "twill",
    cloth: ["#27333f", "#32414f", "#3d4f5f", "#4b6073"],
    ink: ["#f2f6f8", "#c3d1dc", "#9fb1c0"],
    action: ["#c8f04b", "#e0f89a", "#1a2400"],
    threads: ["#5fe0d0", "#ff8fb5", "#ffa45c"]
  },
  obsidian: {
    label: "Kajal",
    gloss: "true black, saves OLED",
    weave: "plain",
    cloth: ["#000000", "#101014", "#1a1a20", "#27272f"],
    ink: ["#f4f1e8", "#bdbcc4", "#8e8d99"],
    action: ["#ffb52e", "#ffd47e", "#1f1300"],
    threads: ["#2fd6c1", "#ff5f9e", "#ff7a3d"]
  }
};
function buildPalette(id, d) {
  const scheme = d.scheme ?? "dark";
  const status = scheme === "light" ? LIGHT_STATUS : DARK_STATUS;
  const [bg, surface, surfaceAlt, surfaceLift] = d.cloth;
  const [text, textDim, textMute] = d.ink;
  const [accent, accentText, accentInk] = d.action;
  const [bond, spark, heat] = d.threads;
  return {
    id,
    label: d.label,
    gloss: d.gloss,
    scheme,
    weave: d.weave,
    bg,
    surface,
    surfaceAlt,
    surfaceLift,
    border: `color-mix(in srgb, ${text} 13%, transparent)`,
    borderStrong: `color-mix(in srgb, ${text} 28%, transparent)`,
    text,
    textDim,
    textMute,
    accent,
    accentText,
    accentInk,
    ...status,
    bond,
    spark,
    heat
  };
}
var THEME_PALETTES = Object.fromEntries(Object.keys(DYE_LOTS).map((id) => [id, buildPalette(id, DYE_LOTS[id])]));
var THEME_ORDER = Object.keys(DYE_LOTS).sort((a, b) => Number(Boolean(DYE_LOTS[a].scheme)) - Number(Boolean(DYE_LOTS[b].scheme)));
function weaveTexture(weave, ink) {
  const faint = `color-mix(in srgb, ${ink} 5%, transparent)`;
  const soft = `color-mix(in srgb, ${ink} 8%, transparent)`;
  switch (weave) {
    case "twill":
      return { image: `repeating-linear-gradient(45deg, ${faint} 0 1px, transparent 1px 5px)`, size: "auto" };
    case "ikat":
      return {
        image: `repeating-linear-gradient(90deg, ${faint} 0 2px, transparent 2px 4px, ${faint} 4px 5px, transparent 5px 14px)`,
        size: "auto"
      };
    case "bandhani":
      return { image: `radial-gradient(circle, ${soft} 1.2px, transparent 1.8px)`, size: "13px 13px" };
    case "kantha":
      return {
        image: `linear-gradient(90deg, ${soft} 0 7px, transparent 7px 12px)`,
        size: "12px 11px"
      };
    case "check":
      return {
        image: `repeating-linear-gradient(0deg, ${faint} 0 1px, transparent 1px 16px), repeating-linear-gradient(90deg, ${faint} 0 1px, transparent 1px 16px)`,
        size: "auto"
      };
    default:
      return {
        image: `repeating-linear-gradient(0deg, ${faint} 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, ${faint} 0 1px, transparent 1px 4px)`,
        size: "auto"
      };
  }
}
function themeStyleVars(theme) {
  const p = THEME_PALETTES[theme] ?? THEME_PALETTES.nocturne;
  const tex = weaveTexture(p.weave, p.text);
  return [
    `color-scheme:${p.scheme}`,
    `--wc-bg:${p.bg}`,
    `--wc-surface:${p.surface}`,
    `--wc-surface-alt:${p.surfaceAlt}`,
    `--wc-surface-lift:${p.surfaceLift}`,
    `--wc-border:${p.border}`,
    `--wc-border-strong:${p.borderStrong}`,
    `--wc-text:${p.text}`,
    `--wc-text-dim:${p.textDim}`,
    `--wc-text-mute:${p.textMute}`,
    `--wc-accent:${p.accent}`,
    `--wc-accent-text:${p.accentText}`,
    `--wc-accent-ink:${p.accentInk}`,
    `--wc-ok:${p.ok}`,
    `--wc-warn:${p.warn}`,
    `--wc-danger:${p.danger}`,
    `--wc-bond:${p.bond}`,
    `--wc-spark:${p.spark}`,
    `--wc-heat:${p.heat}`,
    `--wc-hp:${p.hp}`,
    `--wc-sp:${p.sp}`,
    `--wc-mp:${p.mp}`,
    `--wc-xp:${p.xp}`,
    `--wc-weave:${tex.image}`,
    `--wc-weave-size:${tex.size}`
  ].join(";");
}

// src/v4/ui/floating.ts
var FLOAT_ROOT_ID = "weft-companion-float-root";
var FLOAT_SHADOW_STYLE_ID = "weft-companion-float-shadow-styles";
var POS_STORAGE_KEY = "weft_companion_fab_pos_v1";
var WIN_STORAGE_KEY = "weft_companion_float_win_v1";
var FAB_SIZE = 48;
var EDGE_MARGIN = 14;
var DRAG_THRESHOLD = 6;
var MIN_WIN_W = 220;
var MIN_WIN_H = 240;
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function loadJson(key) {
  try {
    if (typeof localStorage === "undefined")
      return null;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function saveJson(key, value) {
  try {
    if (typeof localStorage === "undefined")
      return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

class WeftFloatingLauncher {
  host;
  shell;
  drawerRoot;
  onOpenCb;
  onDockCb;
  hostEl = null;
  rootEl = null;
  shadowRoot = null;
  backdropEl = null;
  winEl = null;
  winHeadEl = null;
  winTitleMetaEl = null;
  winBodyEl = null;
  fabEl = null;
  fabIconEl = null;
  fabBadgeEl = null;
  placeholderEl = null;
  nativeOrbWidget = null;
  nativeOrbUnsubDrag = null;
  nativeOrbHostEl = null;
  nativeOrbShadow = null;
  touchScrollMode = "auto";
  isOpen = false;
  enabled = true;
  theme = "nocturne";
  fabPos = { side: "right", topRatio: 0.72 };
  winRect = {};
  fabDrag = null;
  winDrag = null;
  winResize = null;
  moveRaf = null;
  pendingMove = null;
  suppressNextClick = false;
  destroyed = false;
  constructor(opts) {
    this.host = opts.host;
    this.shell = opts.shell;
    this.drawerRoot = opts.drawerRoot;
    this.onOpenCb = opts.onOpen;
    this.onDockCb = opts.onDockToDrawer;
    if (typeof document === "undefined" || typeof window === "undefined" || !document.body) {
      return;
    }
    const savedFab = loadJson(POS_STORAGE_KEY);
    if (savedFab && (savedFab.side === "left" || savedFab.side === "right") && typeof savedFab.topRatio === "number" && Number.isFinite(savedFab.topRatio)) {
      this.fabPos = { side: savedFab.side, topRatio: clamp(savedFab.topRatio, 0.08, 0.9) };
    }
    const savedWin = loadJson(WIN_STORAGE_KEY);
    if (savedWin && typeof savedWin === "object") {
      this.winRect = {
        left: typeof savedWin.left === "number" && Number.isFinite(savedWin.left) ? savedWin.left : undefined,
        top: typeof savedWin.top === "number" && Number.isFinite(savedWin.top) ? savedWin.top : undefined,
        width: typeof savedWin.width === "number" && Number.isFinite(savedWin.width) ? savedWin.width : undefined,
        height: typeof savedWin.height === "number" && Number.isFinite(savedWin.height) ? savedWin.height : undefined
      };
    }
    document.getElementById(FLOAT_ROOT_ID)?.remove();
    const hostEl = document.createElement("div");
    hostEl.id = FLOAT_ROOT_ID;
    hostEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:900;";
    let shadowRoot = null;
    try {
      if (typeof hostEl.attachShadow === "function") {
        shadowRoot = hostEl.attachShadow({ mode: "open" });
      }
    } catch {
      shadowRoot = null;
    }
    const rootEl = document.createElement("div");
    rootEl.className = "wc-float-root";
    rootEl.setAttribute("style", themeStyleVars(this.theme));
    if (shadowRoot) {
      const styleEl = document.createElement("style");
      styleEl.id = FLOAT_SHADOW_STYLE_ID;
      styleEl.textContent = `:host{all:initial;position:fixed;inset:0;pointer-events:none;z-index:900;display:block;}
${buildV4Styles()}`;
      shadowRoot.appendChild(styleEl);
      shadowRoot.appendChild(rootEl);
    } else {
      hostEl.appendChild(rootEl);
    }
    const backdropEl = document.createElement("div");
    backdropEl.className = "wc-float-backdrop";
    backdropEl.hidden = true;
    backdropEl.addEventListener("click", this.handleBackdropClick);
    const winEl = document.createElement("div");
    winEl.className = "wc-float-win";
    winEl.setAttribute("role", "dialog");
    winEl.setAttribute("aria-label", "Weft Companion");
    winEl.hidden = true;
    const winHeadEl = document.createElement("div");
    winHeadEl.className = "wc-float-head";
    winHeadEl.innerHTML = `
      <span class="wc-float-brand">
        <span class="wc-float-grip" aria-hidden="true"></span>
        <span class="wc-float-title">Weft</span>
        <span class="wc-float-meta"></span>
      </span>
      <span class="wc-float-actions">
        <button class="wc-float-btn" type="button" data-float-action="dock" title="Open in drawer" aria-label="Dock into sidebar drawer">${ICONS.dock}</button>
        <button class="wc-float-btn" type="button" data-float-action="close" title="Close floating tab" aria-label="Close floating tab">${ICONS.close}</button>
      </span>
    `;
    const winTitleMetaEl = winHeadEl.querySelector(".wc-float-meta");
    winHeadEl.addEventListener("click", this.handleHeadClick);
    winHeadEl.addEventListener("pointerdown", this.handleWinPointerDown);
    winHeadEl.addEventListener("touchstart", this.preventHandleTouchScroll, { passive: false });
    const winBodyEl = document.createElement("div");
    winBodyEl.className = "wc-float-body";
    const winFootEl = document.createElement("div");
    winFootEl.className = "wc-float-foot";
    winFootEl.innerHTML = `
      <div class="wc-foot-grip wc-foot-bl" data-resize="bl" aria-label="Resize bottom-left" title="Drag to resize (double-click to reset)"></div>
      <div class="wc-foot-grip wc-foot-b" data-resize="b" aria-label="Resize height" title="Drag to resize height (double-click to reset)"></div>
      <div class="wc-foot-grip wc-foot-br" data-resize="br" aria-label="Resize bottom-right" title="Drag to resize (double-click to reset)"></div>
    `;
    winEl.append(winHeadEl, winBodyEl, winFootEl);
    for (const h of [
      { dir: "l", cls: "wc-resize wc-resize-l", label: "Resize width" },
      { dir: "r", cls: "wc-resize wc-resize-r", label: "Resize width" }
    ]) {
      const handle = document.createElement("div");
      handle.className = h.cls;
      handle.dataset.resize = h.dir;
      handle.setAttribute("aria-label", h.label);
      handle.title = "Drag to resize (double-click to reset)";
      winEl.appendChild(handle);
    }
    winEl.addEventListener("pointerdown", this.handleResizePointerDown);
    winEl.addEventListener("touchstart", this.preventResizeTouchScroll, { passive: false });
    winEl.addEventListener("dblclick", this.handleResizeReset);
    const fabEl = document.createElement("button");
    fabEl.type = "button";
    fabEl.className = "wc-fab";
    fabEl.setAttribute("aria-label", "Toggle Weft Companion floating tab");
    fabEl.setAttribute("aria-expanded", "false");
    fabEl.setAttribute("title", "Weft Companion (drag to move)");
    const fabIconEl = document.createElement("span");
    fabIconEl.className = "wc-fab-ico";
    fabIconEl.innerHTML = ICONS.orb;
    const fabBadgeEl = document.createElement("span");
    fabBadgeEl.className = "wc-fab-badge";
    fabBadgeEl.hidden = true;
    fabEl.append(fabIconEl, fabBadgeEl);
    fabEl.addEventListener("click", this.handleFabClick);
    fabEl.addEventListener("pointerdown", this.handleFabPointerDown);
    fabEl.addEventListener("pointermove", this.handleFabPointerMove);
    fabEl.addEventListener("pointerup", this.handleFabPointerUp);
    fabEl.addEventListener("pointercancel", this.handleFabPointerUp);
    const placeholderEl = document.createElement("div");
    placeholderEl.className = "wc-float-placeholder";
    placeholderEl.innerHTML = `
      <span class="wc-float-placeholder-title">Open in floating mode</span>
      <span class="wc-float-placeholder-sub">Weft Companion is currently floating over the chat.</span>
      <button class="wc-float-placeholder-btn" type="button">Dock here</button>
    `;
    placeholderEl.querySelector("button")?.addEventListener("click", () => {
      this.close({ dock: true });
    });
    rootEl.append(backdropEl, winEl, fabEl);
    document.body.appendChild(hostEl);
    this.hostEl = hostEl;
    this.rootEl = rootEl;
    this.shadowRoot = shadowRoot;
    this.backdropEl = backdropEl;
    this.winEl = winEl;
    this.winHeadEl = winHeadEl;
    this.winTitleMetaEl = winTitleMetaEl;
    this.winBodyEl = winBodyEl;
    this.fabEl = fabEl;
    this.fabIconEl = fabIconEl;
    this.fabBadgeEl = fabBadgeEl;
    this.placeholderEl = placeholderEl;
    window.addEventListener("resize", this.handleViewportChange, { passive: true });
    window.addEventListener("keydown", this.handleKeyDown);
    window.visualViewport?.addEventListener("resize", this.handleViewportChange, { passive: true });
    this.applyFabPosition();
    this.tryMountNativeOrbWidget();
  }
  async tryMountNativeOrbWidget() {
    if (!this.host?.ui?.createFloatWidget || !this.fabEl || this.nativeOrbWidget || this.destroyed)
      return;
    try {
      if (this.host.permissions?.getGranted) {
        const granted = await this.host.permissions.getGranted();
        if (!granted.includes("ui_panels") || this.destroyed)
          return;
      }
      const vp = this.getViewportLayout();
      const maxTop = Math.max(EDGE_MARGIN, vp.height - FAB_SIZE - 88);
      const minTop = Math.max(EDGE_MARGIN, 56);
      const initialPosition = {
        x: this.fabPos.side === "left" ? EDGE_MARGIN : Math.max(EDGE_MARGIN, vp.width - FAB_SIZE - EDGE_MARGIN),
        y: clamp(Math.round(vp.height * this.fabPos.topRatio), minTop, maxTop)
      };
      const widget = this.host.ui.createFloatWidget({
        width: FAB_SIZE,
        height: FAB_SIZE,
        initialPosition,
        snapToEdge: true,
        tooltip: "Weft Companion",
        chromeless: true,
        resizable: false,
        persistGeometry: false,
        touchScrollMode: resolveTouchScrollMode(this.touchScrollMode)
      });
      if (this.destroyed) {
        widget.destroy?.();
        return;
      }
      applyTouchScrollMode(widget, this.touchScrollMode);
      const orbHost = document.createElement("div");
      orbHost.className = "wc-native-orb-host";
      orbHost.style.cssText = "width:100%;height:100%;display:block;pointer-events:auto;";
      let orbShadow = null;
      try {
        if (typeof orbHost.attachShadow === "function") {
          orbShadow = orbHost.attachShadow({ mode: "open" });
          const st = document.createElement("style");
          st.textContent = `:host{all:initial;display:block;width:100%;height:100%;}
${buildV4Styles()}
.wc-float-root{position:relative !important;inset:auto !important;width:100% !important;height:100% !important;}
.wc-fab{position:relative !important;left:0 !important;top:0 !important;width:100% !important;height:auto !important;aspect-ratio:1 !important;}`;
          orbShadow.appendChild(st);
          const inner = document.createElement("div");
          inner.className = "wc-float-root";
          inner.setAttribute("style", themeStyleVars(this.theme));
          inner.appendChild(this.fabEl);
          orbShadow.appendChild(inner);
          this.nativeOrbHostEl = inner;
        } else {
          orbHost.appendChild(this.fabEl);
        }
      } catch {
        orbHost.appendChild(this.fabEl);
      }
      widget.root.appendChild(orbHost);
      widget.setVisible?.(this.enabled && !this.isOpen);
      this.nativeOrbWidget = widget;
      this.nativeOrbShadow = orbShadow;
      this.nativeOrbUnsubDrag = widget.onDragEnd?.(() => {
        this.suppressNextClick = true;
        window.setTimeout(() => {
          this.suppressNextClick = false;
        }, 180);
        const pos = widget.getPosition?.();
        if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y))
          return;
        const curVp = this.getViewportLayout();
        this.fabPos = {
          side: pos.x + FAB_SIZE / 2 < curVp.width / 2 ? "left" : "right",
          topRatio: clamp(pos.y / curVp.height, 0.08, 0.9)
        };
        saveJson(POS_STORAGE_KEY, this.fabPos);
      }) ?? null;
    } catch {}
  }
  getViewportLayout() {
    const vp = readLayoutViewport(this.host);
    if (this.hostEl && this.hostEl.clientWidth > 0) {
      const rect = this.hostEl.getBoundingClientRect();
      const measured = rect.width / this.hostEl.clientWidth;
      if (Number.isFinite(measured) && measured > 0.2 && measured < 5) {
        return {
          width: Math.max(280, Math.floor(this.hostEl.clientWidth)),
          height: Math.max(320, Math.floor(this.hostEl.clientHeight || vp.height)),
          isMobile: this.hostEl.clientWidth <= 640,
          scale: measured
        };
      }
    }
    return vp;
  }
  readWinStyleRect() {
    if (!this.winEl)
      return { left: 0, top: 0, width: MIN_WIN_W, height: MIN_WIN_H };
    const s = this.winEl.style;
    const left = Number.parseFloat(s.left);
    const top = Number.parseFloat(s.top);
    const width = Number.parseFloat(s.width);
    const height = Number.parseFloat(s.height);
    if (Number.isFinite(left) && Number.isFinite(top) && Number.isFinite(width) && Number.isFinite(height)) {
      return { left, top, width, height };
    }
    const scale = this.getViewportLayout().scale;
    const rect = this.winEl.getBoundingClientRect();
    return {
      left: rect.left / scale,
      top: rect.top / scale,
      width: rect.width / scale,
      height: rect.height / scale
    };
  }
  applyFabPosition() {
    if (!this.fabEl)
      return;
    const vp = this.getViewportLayout();
    const maxTop = Math.max(EDGE_MARGIN, vp.height - FAB_SIZE - 88);
    const minTop = Math.max(EDGE_MARGIN, 56);
    const top = clamp(Math.round(vp.height * this.fabPos.topRatio), minTop, maxTop);
    const left = this.fabPos.side === "left" ? EDGE_MARGIN : Math.max(EDGE_MARGIN, vp.width - FAB_SIZE - EDGE_MARGIN);
    this.fabEl.style.left = `${left}px`;
    this.fabEl.style.top = `${top}px`;
    this.fabEl.dataset.side = this.fabPos.side;
  }
  applyWinPosition() {
    if (!this.winEl)
      return;
    const vp = this.getViewportLayout();
    const margin = vp.isMobile ? 8 : EDGE_MARGIN;
    this.winEl.classList.toggle("mobile", vp.isMobile);
    this.winEl.classList.toggle("desktop", !vp.isMobile);
    const maxW = Math.max(MIN_WIN_W, vp.width - margin * 2);
    const maxH = Math.max(MIN_WIN_H, vp.height - margin * 2);
    const defaultW = vp.isMobile ? maxW : Math.min(404, maxW);
    const defaultH = vp.isMobile ? Math.min(660, Math.max(360, Math.round(vp.height * 0.72))) : Math.min(680, Math.max(420, vp.height - 96));
    const width = clamp(Math.round(this.winRect.width ?? defaultW), MIN_WIN_W, maxW);
    const height = clamp(Math.round(this.winRect.height ?? defaultH), MIN_WIN_H, maxH);
    let left = this.winRect.left ?? (vp.isMobile ? Math.round((vp.width - width) / 2) : this.fabPos.side === "left" ? margin : vp.width - width - margin);
    let top = this.winRect.top ?? Math.max(margin, vp.height - height - (vp.isMobile ? 72 : 76));
    left = clamp(Math.round(left), margin, Math.max(margin, vp.width - width - margin));
    top = clamp(Math.round(top), margin, Math.max(margin, vp.height - height - margin));
    this.winEl.style.width = `${width}px`;
    this.winEl.style.height = `${height}px`;
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winEl.style.transform = "";
    this.winEl.classList.toggle("wc-compact-h", height <= 420);
  }
  update(payload) {
    if (this.destroyed || !this.rootEl || !this.fabEl || !this.fabBadgeEl)
      return;
    this.theme = payload.config.theme;
    const vars = themeStyleVars(this.theme);
    this.rootEl.setAttribute("style", vars);
    if (this.nativeOrbHostEl) {
      this.nativeOrbHostEl.setAttribute("style", vars);
    }
    const nextTouchMode = payload.config.touchScrollMode ?? "auto";
    if (nextTouchMode !== this.touchScrollMode) {
      this.touchScrollMode = nextTouchMode;
      applyTouchScrollMode(this.nativeOrbWidget, nextTouchMode);
    }
    const show = payload.config.floatingButton !== false;
    this.enabled = show;
    this.fabEl.hidden = !show;
    this.nativeOrbWidget?.setVisible?.(show && !this.isOpen);
    if (!show && this.isOpen) {
      this.close({ dock: true });
    }
    const flagCount = payload.auditFlags.filter((f) => !f.dismissed && isAuditFlagEnabled(f, payload.config.features)).length;
    const hasError = Boolean(payload.lastError);
    this.fabBadgeEl.classList.toggle("error", hasError);
    if (hasError) {
      this.fabBadgeEl.textContent = flagCount > 0 ? String(flagCount > 9 ? "9+" : flagCount) : "!";
      this.fabBadgeEl.hidden = false;
    } else if (flagCount > 0) {
      this.fabBadgeEl.textContent = flagCount > 9 ? "9+" : String(flagCount);
      this.fabBadgeEl.hidden = false;
    } else {
      this.fabBadgeEl.hidden = true;
    }
    if (this.winTitleMetaEl) {
      const turn = payload.publicView?.turn ?? 0;
      this.winTitleMetaEl.textContent = `turn ${turn}`;
    }
  }
  toggle() {
    if (this.isOpen) {
      this.close({ dock: true });
    } else {
      this.open();
    }
  }
  open() {
    if (this.destroyed || this.isOpen || !this.winEl || !this.winBodyEl || !this.backdropEl || !this.fabEl) {
      return;
    }
    this.fabEl.blur?.();
    this.isOpen = true;
    this.rootEl?.classList.add("open");
    this.backdropEl.hidden = true;
    this.winEl.hidden = false;
    this.applyWinPosition();
    if (this.drawerRoot && this.placeholderEl) {
      this.drawerRoot.appendChild(this.placeholderEl);
    }
    this.shell.dockInto(this.winBodyEl, "floating");
    this.shell.resetScroll();
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        if (this.isOpen)
          this.shell.resetScroll();
      });
    }
    this.fabEl.classList.add("active");
    this.fabEl.setAttribute("aria-expanded", "true");
    this.nativeOrbWidget?.setVisible?.(false);
    if (this.fabIconEl)
      this.fabIconEl.innerHTML = ICONS.close;
    this.onOpenCb?.();
  }
  close(opts) {
    if (this.destroyed || !this.isOpen || !this.winEl || !this.backdropEl || !this.fabEl)
      return;
    this.isOpen = false;
    this.rootEl?.classList.remove("open");
    this.winEl.hidden = true;
    this.backdropEl.hidden = true;
    this.fabEl.classList.remove("active");
    this.fabEl.setAttribute("aria-expanded", "false");
    this.nativeOrbWidget?.setVisible?.(this.enabled);
    if (this.fabIconEl)
      this.fabIconEl.innerHTML = ICONS.orb;
    if (opts?.dock !== false && this.drawerRoot) {
      this.placeholderEl?.remove();
      this.shell.dockInto(this.drawerRoot, "drawer");
    }
  }
  isFloatingOpen() {
    return this.isOpen;
  }
  destroy() {
    this.destroyed = true;
    if (this.isOpen) {
      this.close({ dock: true });
    }
    this.placeholderEl?.remove();
    this.detachGlobalMoveListeners();
    if (this.moveRaf !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.moveRaf);
      this.moveRaf = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.handleViewportChange);
      window.removeEventListener("keydown", this.handleKeyDown);
      window.visualViewport?.removeEventListener("resize", this.handleViewportChange);
    }
    this.nativeOrbUnsubDrag?.();
    this.nativeOrbUnsubDrag = null;
    this.nativeOrbWidget?.destroy?.();
    this.nativeOrbWidget = null;
    this.nativeOrbHostEl = null;
    this.nativeOrbShadow = null;
    this.backdropEl?.removeEventListener("click", this.handleBackdropClick);
    this.winHeadEl?.removeEventListener("click", this.handleHeadClick);
    this.winHeadEl?.removeEventListener("pointerdown", this.handleWinPointerDown);
    this.winHeadEl?.removeEventListener("touchstart", this.preventHandleTouchScroll);
    this.winEl?.removeEventListener("pointerdown", this.handleResizePointerDown);
    this.winEl?.removeEventListener("touchstart", this.preventResizeTouchScroll);
    this.winEl?.removeEventListener("dblclick", this.handleResizeReset);
    this.fabEl?.removeEventListener("click", this.handleFabClick);
    this.fabEl?.removeEventListener("pointerdown", this.handleFabPointerDown);
    this.fabEl?.removeEventListener("pointermove", this.handleFabPointerMove);
    this.fabEl?.removeEventListener("pointerup", this.handleFabPointerUp);
    this.fabEl?.removeEventListener("pointercancel", this.handleFabPointerUp);
    this.hostEl?.remove();
    this.rootEl?.remove();
  }
  handleViewportChange = () => {
    if (this.destroyed || this.winDrag || this.winResize)
      return;
    if (this.enabled)
      this.applyFabPosition();
    if (this.isOpen && this.backdropEl) {
      this.backdropEl.hidden = true;
      this.applyWinPosition();
      this.shell.scheduleMeasure();
    }
  };
  preventHandleTouchScroll = (event) => {
    const target = event.target;
    if (target?.closest("[data-float-action]"))
      return;
    event.preventDefault();
  };
  preventResizeTouchScroll = (event) => {
    const target = event.target;
    if (target?.closest("[data-resize]")) {
      event.preventDefault();
    }
  };
  attachGlobalMoveListeners() {
    if (typeof window === "undefined")
      return;
    window.addEventListener("pointermove", this.handleGlobalPointerMove, { passive: false });
    window.addEventListener("pointerup", this.handleGlobalPointerUp);
    window.addEventListener("pointercancel", this.handleGlobalPointerUp);
  }
  detachGlobalMoveListeners() {
    if (typeof window === "undefined")
      return;
    window.removeEventListener("pointermove", this.handleGlobalPointerMove);
    window.removeEventListener("pointerup", this.handleGlobalPointerUp);
    window.removeEventListener("pointercancel", this.handleGlobalPointerUp);
  }
  handleGlobalPointerMove = (event) => {
    if (this.winDrag && event.pointerId === this.winDrag.pointerId) {
      event.preventDefault();
      this.pendingMove = { clientX: event.clientX, clientY: event.clientY };
      this.scheduleMoveFrame();
    } else if (this.winResize && event.pointerId === this.winResize.pointerId) {
      event.preventDefault();
      this.pendingMove = { clientX: event.clientX, clientY: event.clientY };
      this.scheduleMoveFrame();
    }
  };
  scheduleMoveFrame() {
    if (this.moveRaf !== null || typeof window === "undefined")
      return;
    this.moveRaf = window.requestAnimationFrame(() => {
      this.moveRaf = null;
      const move = this.pendingMove;
      this.pendingMove = null;
      if (!move || !this.winEl)
        return;
      if (this.winDrag) {
        this.applyDragFrame(move.clientX, move.clientY);
      } else if (this.winResize) {
        this.applyResizeFrame(move.clientX, move.clientY);
      }
    });
  }
  handleGlobalPointerUp = (event) => {
    if (this.winDrag && event.pointerId === this.winDrag.pointerId) {
      if (this.pendingMove) {
        this.applyDragFrame(this.pendingMove.clientX, this.pendingMove.clientY);
        this.pendingMove = null;
      }
      if (this.moveRaf !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(this.moveRaf);
        this.moveRaf = null;
      }
      this.winDrag = null;
      this.detachGlobalMoveListeners();
      this.winEl?.classList.remove("dragging");
      saveJson(WIN_STORAGE_KEY, this.winRect);
    } else if (this.winResize && event.pointerId === this.winResize.pointerId) {
      if (this.pendingMove) {
        this.applyResizeFrame(this.pendingMove.clientX, this.pendingMove.clientY);
        this.pendingMove = null;
      }
      if (this.moveRaf !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(this.moveRaf);
        this.moveRaf = null;
      }
      this.winResize = null;
      this.detachGlobalMoveListeners();
      this.winEl?.classList.remove("dragging");
      saveJson(WIN_STORAGE_KEY, this.winRect);
      this.shell.scheduleMeasure();
    }
  };
  handleKeyDown = (event) => {
    if (event.key === "Escape" && this.isOpen) {
      this.close({ dock: true });
    }
  };
  handleBackdropClick = () => {
    this.close({ dock: true });
  };
  handleHeadClick = (event) => {
    const target = event.target;
    const btn = target?.closest("[data-float-action]");
    if (!btn)
      return;
    const action = btn.dataset.floatAction;
    if (action === "close") {
      this.close({ dock: true });
    } else if (action === "dock") {
      this.close({ dock: true });
      this.onDockCb?.();
    }
  };
  handleFabClick = () => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    this.toggle();
  };
  handleFabPointerDown = (event) => {
    if (this.nativeOrbWidget || !this.fabEl || event.button !== 0)
      return;
    const rect = this.fabEl.getBoundingClientRect();
    this.fabDrag = {
      pointerId: event.pointerId,
      startX: toLayoutPx(this.host, event.clientX),
      startY: toLayoutPx(this.host, event.clientY),
      originLeft: toLayoutPx(this.host, rect.left),
      originTop: toLayoutPx(this.host, rect.top),
      moved: false
    };
    this.fabEl.setPointerCapture?.(event.pointerId);
  };
  handleFabPointerMove = (event) => {
    if (this.nativeOrbWidget || !this.fabEl || !this.fabDrag || event.pointerId !== this.fabDrag.pointerId)
      return;
    const dx = toLayoutPx(this.host, event.clientX) - this.fabDrag.startX;
    const dy = toLayoutPx(this.host, event.clientY) - this.fabDrag.startY;
    if (!this.fabDrag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD)
      return;
    this.fabDrag.moved = true;
    this.fabEl.classList.add("dragging");
    const vp = this.getViewportLayout();
    const left = clamp(this.fabDrag.originLeft + dx, EDGE_MARGIN, vp.width - FAB_SIZE - EDGE_MARGIN);
    const top = clamp(this.fabDrag.originTop + dy, EDGE_MARGIN, vp.height - FAB_SIZE - EDGE_MARGIN);
    this.fabEl.style.left = `${Math.round(left)}px`;
    this.fabEl.style.top = `${Math.round(top)}px`;
  };
  handleFabPointerUp = (event) => {
    if (this.nativeOrbWidget || !this.fabEl || !this.fabDrag || event.pointerId !== this.fabDrag.pointerId)
      return;
    const drag = this.fabDrag;
    this.fabDrag = null;
    this.fabEl.releasePointerCapture?.(event.pointerId);
    this.fabEl.classList.remove("dragging");
    if (drag.moved) {
      this.suppressNextClick = true;
      const rect = this.fabEl.getBoundingClientRect();
      const vp = this.getViewportLayout();
      const centerX = toLayoutPx(this.host, rect.left) + FAB_SIZE / 2;
      this.fabPos = {
        side: centerX < vp.width / 2 ? "left" : "right",
        topRatio: clamp(toLayoutPx(this.host, rect.top) / vp.height, 0.08, 0.9)
      };
      saveJson(POS_STORAGE_KEY, this.fabPos);
      this.applyFabPosition();
    }
  };
  handleWinPointerDown = (event) => {
    if (!this.winEl || !this.winHeadEl || event.pointerType === "mouse" && event.button !== 0)
      return;
    const target = event.target;
    if (target?.closest("[data-float-action]") || target?.closest("[data-resize]"))
      return;
    const vp = this.getViewportLayout();
    const cur = this.readWinStyleRect();
    event.preventDefault();
    this.winDrag = {
      pointerId: event.pointerId,
      startX: event.clientX / vp.scale,
      startY: event.clientY / vp.scale,
      originLeft: cur.left,
      originTop: cur.top,
      width: cur.width,
      height: cur.height,
      scale: vp.scale
    };
    this.winEl.classList.add("dragging");
    this.attachGlobalMoveListeners();
  };
  applyDragFrame(clientX, clientY) {
    if (!this.winEl || !this.winDrag)
      return;
    const d = this.winDrag;
    const vp = this.getViewportLayout();
    const margin = vp.isMobile ? 8 : EDGE_MARGIN;
    const dx = clientX / d.scale - d.startX;
    const dy = clientY / d.scale - d.startY;
    const left = clamp(Math.round(d.originLeft + dx), margin, Math.max(margin, vp.width - d.width - margin));
    const top = clamp(Math.round(d.originTop + dy), margin, Math.max(margin, vp.height - d.height - margin));
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winRect = { ...this.winRect, left, top };
  }
  handleResizePointerDown = (event) => {
    if (!this.winEl || event.pointerType === "mouse" && event.button !== 0)
      return;
    const handle = event.target?.closest("[data-resize]");
    if (!handle)
      return;
    const dir = handle.dataset.resize;
    if (!dir)
      return;
    const vp = this.getViewportLayout();
    const cur = this.readWinStyleRect();
    event.preventDefault();
    event.stopPropagation();
    this.winResize = {
      pointerId: event.pointerId,
      dir,
      startX: event.clientX / vp.scale,
      startY: event.clientY / vp.scale,
      originLeft: cur.left,
      originTop: cur.top,
      originWidth: cur.width,
      originHeight: cur.height,
      scale: vp.scale
    };
    this.winEl.classList.add("dragging");
    this.attachGlobalMoveListeners();
  };
  applyResizeFrame(clientX, clientY) {
    if (!this.winEl || !this.winResize)
      return;
    const r = this.winResize;
    const vp = this.getViewportLayout();
    const margin = vp.isMobile ? 8 : EDGE_MARGIN;
    const dx = clientX / r.scale - r.startX;
    const dy = clientY / r.scale - r.startY;
    let left = r.originLeft;
    let top = r.originTop;
    let width = r.originWidth;
    let height = r.originHeight;
    if (r.dir === "r" || r.dir === "br") {
      width = clamp(r.originWidth + dx, MIN_WIN_W, vp.width - margin - left);
    }
    if (r.dir === "l" || r.dir === "bl") {
      const rightEdge = r.originLeft + r.originWidth;
      width = clamp(r.originWidth - dx, MIN_WIN_W, rightEdge - margin);
      left = rightEdge - width;
    }
    if (r.dir === "b" || r.dir === "br" || r.dir === "bl") {
      height = clamp(r.originHeight + dy, MIN_WIN_H, vp.height - margin - top);
    }
    if (r.dir === "t") {
      const bottomEdge = r.originTop + r.originHeight;
      height = clamp(r.originHeight - dy, MIN_WIN_H, bottomEdge - margin);
      top = bottomEdge - height;
    }
    left = Math.round(left);
    top = Math.round(top);
    width = Math.round(width);
    height = Math.round(height);
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winEl.style.width = `${width}px`;
    this.winEl.style.height = `${height}px`;
    this.winEl.classList.toggle("wc-compact-h", height <= 420);
    this.winRect = { ...this.winRect, left, top, width, height };
  }
  handleResizeReset = (event) => {
    const handle = event.target?.closest("[data-resize]");
    if (!handle)
      return;
    this.winRect = {};
    saveJson(WIN_STORAGE_KEY, this.winRect);
    this.applyWinPosition();
    this.shell.scheduleMeasure();
  };
}

// src/v4/engine/scenery.ts
var SKIES = [
  ["sand", /sand ?storm|dust ?storm|\bdusty\b/],
  ["snow", /snow|sleet|blizzard|\bhail/],
  ["storm", /storm|thunder|lightning|cyclone|hurricane|typhoon/],
  ["rain", /\brain|drizzl|monsoon|downpour|\bpouring\b|\bshowers?\b/],
  ["ash", /\bash(fall)?\b|\bsmok[ey]|\bembers?\b|wildfire/],
  ["mist", /\bmist|\bfog|\bhaz[ey]|\bsmog/],
  ["wind", /\bwind(y|s|swept)?\b|\bgale|\bgust|\bbreez/],
  ["heat", /heat ?wave|scorch|swelter|blazing sun|searing/],
  ["cloud", /cloud|overcast|\bgr[ae]y\b/]
];
function skyFrom(weather) {
  const all = (weather ?? "").toLowerCase();
  const outside = all.split(/[,;]|\bwhile\b|\bbut\b/).filter((c) => /\boutside\b|\boutdoors\b/.test(c)).join(" ");
  const w = outside || all;
  return SKIES.find(([, re]) => re.test(w))?.[0] ?? "clear";
}
var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
var SUNRISE = [8, 7.25, 6.5, 6, 5.25, 4.75, 5, 5.75, 6.5, 7.25, 7.25, 8];
var SUNSET = [16.25, 17.25, 18, 19, 20, 20.75, 20.5, 19.75, 18.75, 17.5, 16.5, 16];
function monthOf(date) {
  const m = (date ?? "").match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:[a-z]*)\b/i);
  return m ? MONTHS.indexOf(m[1].toLowerCase()) : null;
}
function dayPart(minuteOfDay, month = null) {
  if (minuteOfDay === null || minuteOfDay === undefined)
    return "unknown";
  if (month === null) {
    if (minuteOfDay >= 300 && minuteOfDay < 480)
      return "dawn";
    if (minuteOfDay >= 480 && minuteOfDay < 1020)
      return "day";
    if (minuteOfDay >= 1020 && minuteOfDay < 1200)
      return "dusk";
    return "night";
  }
  const hour = minuteOfDay / 60;
  if (hour >= SUNRISE[month] - 1 && hour < SUNRISE[month] + 0.75)
    return "dawn";
  if (hour >= SUNRISE[month] + 0.75 && hour < SUNSET[month] - 1)
    return "day";
  if (hour >= SUNSET[month] - 1 && hour < SUNSET[month] + 1)
    return "dusk";
  return "night";
}

// src/v4/ui/loom.ts
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function minuteFromText(clock) {
  if (!clock)
    return null;
  const hm = clock.match(/\b([01]?\d|2[0-3]):([0-5]\d)\s*([ap])?\.?m?\.?/i);
  const h = hm ?? clock.match(/\b(1[0-2]|0?[1-9])()\s*([ap])\.?m\b/i);
  if (!h)
    return null;
  let hour = Number(h[1]);
  const half = h[3]?.toLowerCase();
  if (half === "p" && hour < 12)
    hour += 12;
  if (half === "a" && hour === 12)
    hour = 0;
  return hour * 60 + Number(h[2] || 0);
}
function splitClock(clock) {
  if (!clock)
    return { time: null, date: "" };
  const m = clock.match(/\b([01]?\d|2[0-3]):[0-5]\d(\s*[ap]\.?m\.?)?/i);
  if (!m)
    return { time: null, date: clock };
  const date = (clock.slice(0, m.index) + clock.slice((m.index ?? 0) + m[0].length)).replace(/^[\s,|·–-]+|[\s,|·–-]+$/g, "").replace(/\s*[,|]\s*[,|]\s*/g, ", ");
  return { time: m[0].trim(), date };
}
var ARC_ORDER = ["Setup", "Escalation", "Complication", "Crisis", "Resolution"];
var ARC_SHORT = {
  Setup: "Setup",
  Escalation: "Rising",
  Complication: "Twist",
  Crisis: "Crisis",
  Resolution: "End"
};
function arcThread(currentArc) {
  const idx = Math.max(0, ARC_ORDER.findIndex((a) => a.toLowerCase() === (currentArc ?? "Setup").toLowerCase()));
  return `<div class="wc-arc" role="group" aria-label="Story arc" style="--wc-arc:${idx}">
    ${ARC_ORDER.map((arc, i) => {
    const cls = i < idx ? "done" : i === idx ? "active" : "";
    return `<button class="wc-knot ${cls}" data-action="set_world_arc_btn" data-arc="${arc}" type="button" aria-pressed="${i === idx}" title="Set arc to ${arc}"><span>${ARC_SHORT[arc]}</span></button>`;
  }).join("")}
  </div>`;
}
function sceneCloth(s) {
  const { time, date } = splitClock(s.clock);
  const part = dayPart(s.minuteOfDay ?? minuteFromText(s.clock), s.seasonal ? monthOf(date) : null);
  const sky = skyFrom(s.weather);
  const hasTempInWeather = s.weather ? /\d\s*°?\s*c\b/i.test(s.weather) : false;
  const weather = [s.weather, !hasTempInWeather && s.temperatureC !== null ? `${s.temperatureC}°C` : null].filter(Boolean).join(", ");
  const [area, ...spots] = s.place.split("|").map((p) => p.trim()).filter(Boolean);
  const spot = spots.join(", ");
  return `<section class="wc-cloth" data-time="${part}" data-sky="${sky}" data-setting="${s.setting ?? "outdoor"}" aria-label="Current scene">
    <div class="wc-cloth-sky" aria-hidden="true"><i class="wc-orb"></i><i class="wc-weather"></i></div>
    <div class="wc-cloth-top">
      <div class="wc-clock">${time ? esc(time) : `<span class="wc-clock-none">No clock</span>`}</div>
      <div class="wc-cloth-when">
        ${date ? `<span>${esc(date)}</span>` : ""}
        ${weather ? `<span>${esc(weather)}</span>` : ""}
      </div>
    </div>
    <h2 class="wc-place">${esc(spot || area || s.place)}</h2>
    <div class="wc-place-sub">${spot ? `<span>${esc(area)}</span>` : ""}<span class="wc-phase" title="Scene pacing">Scene: ${esc(s.phase)}</span></div>
    ${arcThread(s.arc)}
    ${s.footer ?? ""}
  </section>`;
}
function woven(value, max, kind, label) {
  const known = value !== null && value !== undefined;
  const pct = known && max > 0 ? Math.max(0, Math.min(100, Math.round(value / max * 100))) : 0;
  return `<div class="wc-weft wc-m-${kind}${known ? "" : " unknown"}" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${esc(max)}"${known ? ` aria-valuenow="${esc(value)}"` : ""}><i style="width:${pct}%"></i></div>`;
}
function swatch(id, name, present, small = false) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const dye = deterministicSpeakerColor(id || name.toLowerCase());
  return `<span class="wc-swatch-face${present ? " present" : ""}${small ? " sm" : ""}" style="--wc-dye:${dye}" aria-hidden="true">${esc(initial)}</span>`;
}

// src/v4/ui/extras.ts
var QUIET_TURNS = 8;
var COLORS = { bond: "#d9a441", spark: "#d65a7a", heat: "#c4452d" };
function renderFraying(state, turn, open = false) {
  const quiet = state.rawCast.characters.filter((c) => c.presence !== "present" && c.lastPresentTurn !== null && turn - c.lastPresentTurn >= QUIET_TURNS).filter((c) => (c.meters.bond?.value ?? 0) > 0 || c.pinned).slice(0, 4);
  if (!quiet.length)
    return "";
  return `<details class="wc-fold" data-section="fraying"${open ? " open" : ""}><summary><span>Fraying threads (${quiet.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">${quiet.map((c) => `<div class="wc-row-between">
        <span style="border-bottom:2px dashed currentColor;opacity:.75">${esc(c.name)} · ${turn - c.lastPresentTurn} turns away</span>
        <button class="wc-btn ghost xs" data-action="tug_thread" data-name="${esc(c.name)}" type="button">Tug thread</button>
      </div>`).join("")}</div></details>`;
}
function renderPromises(state, open, addOpen = false) {
  const list = state.promises ?? [];
  const rows = list.map((p) => `<div class="wc-ledger-row col">
        <div class="wc-ledger-title"${p.done ? ` style="text-decoration:line-through;opacity:.6"` : ""}>${esc(p.who)}: ${esc(p.text)}</div>
        <div class="wc-row">
          ${p.done ? "" : `<button class="wc-btn xs" data-action="promise_nudge" data-id="${esc(p.id)}" type="button">Bring it up</button>`}
          <button class="wc-btn ghost xs" data-action="promise_toggle" data-id="${esc(p.id)}" type="button">${p.done ? "Reopen" : "Kept"}</button>
          <button class="wc-btn ghost xs" data-action="promise_remove" data-id="${esc(p.id)}" type="button">Remove</button>
        </div>
      </div>`).join("");
  return `<details class="wc-fold" data-section="promises"${open ? " open" : ""}>
    <summary><span>Promise threads (${list.filter((p) => !p.done).length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <details class="wc-fold" data-section="promise_new"${addOpen ? " open" : ""}><summary><span>+ Add a promise</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body"><select class="wc-select" id="wc-promise-who" aria-label="Who promised">${state.rawCast.characters.map((c) => `<option>${esc(c.name)}</option>`).join("")}</select>
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-promise-text" maxlength="160" placeholder="Promised to…" aria-label="Promise" />
        <button class="wc-btn sm" data-action="promise_add" type="button">Add</button>
      </div></div></details>
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No promises yet. New ones from the tracker are added here, and you can add your own.</div>`}
    </div>
  </details>`;
}
function buildClothSvg(history) {
  const entries = history ?? [];
  const names = [...new Set(entries.map((e) => e.characterName))].slice(0, 8);
  if (!names.length)
    return null;
  const turns = entries.map((e) => e.turn);
  const first = Math.min(...turns);
  const span = Math.max(1, Math.max(...turns) - first);
  const x = (turn) => 10 + (turn - first) / span * 340;
  const rows = names.map((name, row) => {
    const top = row * 90;
    const threads = Object.entries(COLORS).map(([meter, color]) => {
      const points = entries.filter((e) => e.characterName === name && e.meter === meter).sort((a, b) => a.turn - b.turn);
      if (!points.length)
        return "";
      const path = [
        `${x(points[0].turn)},${top + 80 - (points[0].before ?? points[0].after) * 0.6}`,
        ...points.map((p) => `${x(p.turn)},${top + 80 - p.after * 0.6}`),
        `350,${top + 80 - points[points.length - 1].after * 0.6}`
      ].join(" ");
      return `<polyline points="${path}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
    });
    const weft = Array.from({ length: 18 }, (_, i) => `<path d="M${10 + i * 20} ${top + 18}v64" stroke="#fff" stroke-opacity=".07"/>`).join("");
    return `${weft}<text x="10" y="${top + 14}" fill="#f3e9d8" font-size="12" font-family="serif">${esc(name)}</text>${threads.join("")}`;
  });
  const height = names.length * 90 + 20;
  const legend = Object.entries(COLORS).map(([m, c], i) => `<text x="${10 + i * 60}" y="${height - 6}" fill="${c}" font-size="11">${m}</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${height}" width="100%"><rect width="360" height="${height}" rx="8" fill="#1f1a2e"/>${rows.join("")}${legend}</svg>`;
}
function renderCloth(state, open) {
  const svg = buildClothSvg(state.meterHistory);
  if (!svg)
    return "";
  return `<details class="wc-fold" data-section="cloth"${open ? " open" : ""}>
    <summary><span>The finished cloth</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">${svg}<button class="wc-btn sm" data-action="cloth_save" type="button">Save image</button></div>
  </details>`;
}
function renderRollback(state) {
  const r = state.rollback;
  if (!r)
    return "";
  return `<div class="wc-tile warn-tile">
    <div class="wc-label">Story rebuilt after an edit, swipe or delete</div>
    <ul>${r.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
    <div class="wc-row">
      <button class="wc-btn xs primary" data-action="rollback_keep" type="button">Keep</button>
      <button class="wc-btn ghost xs" data-action="rollback_undo" type="button">Undo</button>
    </div>
  </div>`;
}
function renderFork(state) {
  const saves = state.backups.filter((b) => b.kind === "chat" && b.reason.startsWith("Bookmark:"));
  if (!saves.length)
    return "";
  const options = saves.map((b) => `<option value="${esc(b.id)}">${esc(b.reason.replace(/^Bookmark:\s*/i, ""))}</option>`).join("");
  const result = state.forkDiff;
  return `<div class="wc-stack">
    <div class="wc-label">Forked loom</div>
    <select class="wc-select" id="wc-fork-a" aria-label="Compare from">${options}</select>
    <select class="wc-select" id="wc-fork-b" aria-label="Compare to"><option value="now">Now</option>${options}</select>
    <button class="wc-btn sm" data-action="fork_compare" type="button">Compare</button>
    ${result ? `<div class="wc-mute">${esc(result.title)}</div><ul>${result.lines.map((l) => `<li>${esc(l)}</li>`).join("") || "<li>No differences.</li>"}</ul>` : ""}
  </div>`;
}
function renderPages(state, ui) {
  const away = state.rawCast.characters.filter((c) => c.presence !== "present");
  const pages = state.pages ?? [];
  if (!away.length && !pages.length)
    return "";
  const rows = pages.map((p) => {
    const shown = ui.revealedSpoilers.has(p.id);
    return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${esc(p.who)} · ${p.kind === "text" ? "unsent text" : "diary scrap"} · turn ${esc(p.turn)}</div>
        ${shown ? `<div class="wc-story" style="white-space:pre-wrap">${esc(p.text)}</div>` : ""}
        <div class="wc-row">
          <button class="wc-btn xs" data-action="know_reveal" data-id="${esc(p.id)}" type="button">${shown ? "Hide" : "Peek"}</button>
          <button class="wc-btn ghost xs" data-action="page_remove" data-id="${esc(p.id)}" type="button">Remove</button>
        </div>
      </div>`;
  }).join("");
  return `<details class="wc-fold" data-section="pages"${ui.openSections.has("pages") ? " open" : ""}>
    <summary><span>Offscreen pages (${pages.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      ${away.length ? `<select class="wc-select" id="wc-page-who" aria-label="Character">${away.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select>
      <div class="wc-row">
        <button class="wc-btn sm" data-action="page_write" data-kind="diary" type="button">Diary scrap</button>
        <button class="wc-btn sm" data-action="page_write" data-kind="text" type="button">Unsent text</button>
      </div>` : ""}
      <div class="wc-ledger">${rows}</div>
    </div>
  </details>`;
}

// src/v4/runtime/config.ts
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
var FLOATING_TAB_IDS = [
  "home",
  "cast",
  "threads",
  "world",
  "codex",
  "more"
];
function formatPromptPlacementLabel(placement) {
  const pos = placement.position === "pre_history" ? "before chat history" : placement.position === "prompt_end" ? "after prompt" : placement.position === "in_history" ? `at depth ${placement.depth}` : "after chat history";
  return `${placement.role} · ${pos}`;
}
var HOME_LAYOUT_PRESETS = {
  adaptive: {
    preset: "adaptive",
    order: ["scene", "cast", "events", "quests", "rpg", "turn_changes", "actions"],
    hidden: ["actions"]
  },
  relationship: {
    preset: "relationship",
    order: ["scene", "cast", "events", "quests", "turn_changes", "rpg", "actions"],
    hidden: ["rpg", "actions"]
  },
  adventure: {
    preset: "adventure",
    order: ["scene", "rpg", "quests", "events", "cast", "turn_changes", "actions"],
    hidden: ["actions"]
  },
  minimal: {
    preset: "minimal",
    order: ["scene", "cast", "events", "quests", "turn_changes", "rpg", "actions"],
    hidden: ["events", "quests", "turn_changes", "actions"]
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

// src/v4/ui/fonts.ts
var ANTON = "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";
var CARDO_BOLD = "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";
var CARDO_ITALIC = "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";
var face = (family, data, style, weight) => `@font-face{font-family:"${family}";src:url(data:font/woff;base64,${data}) format("woff");font-style:${style};font-weight:${weight};font-display:swap;}`;
function buildFontFaces() {
  return [
    face("WeftPoster", ANTON, "normal", 400),
    face("WeftStory", CARDO_BOLD, "normal", 700),
    face("WeftStory", CARDO_ITALIC, "italic", 400)
  ].join(`
`);
}

// src/v4/engine/knowledge.ts
function stateFor(entry, person) {
  const names = [person.name, ...person.aliases].map((n) => n.toLowerCase());
  return Object.entries(entry.states).find(([n]) => names.includes(n.toLowerCase()))?.[1];
}

// src/v4/director/focus.ts
var CORRECTION_PRIORITY = [
  "godmode",
  "omniscience",
  "backbone_fold",
  "secret_blurt",
  "address_slip",
  "clock",
  "semantic_loop",
  "dice_arithmetic",
  "formula",
  "slop"
];
function selectAutoCorrections(flags, turn, opts) {
  const max = opts?.max ?? 2;
  const out = [];
  const ranked = flags.filter((f) => f.turn === turn && !f.dismissed && !f.fixQueuedAt).sort((a, b) => CORRECTION_PRIORITY.indexOf(a.kind) - CORRECTION_PRIORITY.indexOf(b.kind));
  for (const flag of ranked) {
    const note = buildAuditFixNote(flag, { expectedClock: opts?.expectedClock ?? null });
    if (out.some((existing) => existing.note === note))
      continue;
    out.push({ id: flag.id, note });
    if (out.length >= max)
      break;
  }
  return out;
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
var PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"];
var HOME_CARD_LABELS = {
  scene: "Scene cloth",
  turn_changes: "Turn changes",
  actions: "Choice Mirror (opt-in)",
  cast: "In the weave (cast)",
  rpg: "RPG Vitals",
  quests: "Deadlines",
  events: "Still ticking"
};
function formatActionText(raw) {
  let safe = esc(raw);
  safe = safe.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*([^*\n]+)\*/g, `<em class="wc-act-em">$1</em>`);
  safe = safe.replace(/&quot;((?:(?!&quot;)[^\n]){1,360})&quot;/g, `<span class="wc-act-q">“$1”</span>`);
  return safe;
}
function meterBar(label, value, max, cls) {
  const known = value !== null && value !== undefined;
  return `
    <div class="wc-bar-row wc-m-${cls}">
      <div class="wc-bar-meta">
        <span class="wc-bar-name">${esc(label)}</span>
        <span class="wc-num">${known ? `${esc(value)}/${esc(max)}` : "—"}</span>
      </div>
      ${woven(value, max, cls, label)}
    </div>
  `;
}
function formatTrendBadge(delta) {
  if (!delta)
    return "";
  const up = delta > 0;
  return `<span class="wc-trend ${up ? "up" : "down"}">${up ? "+" : ""}${esc(delta)}</span>`;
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
function renderGeminiConnections(state, ui) {
  const own = (state.decisionCatalog?.connections ?? []).filter((c) => c.id.startsWith("gemini:"));
  const form = (c) => {
    const key = c ? c.id.slice("gemini:".length) : "new";
    const section = `gemini_${key}`;
    const field = (name, label, value, placeholder, type = "text") => `<input class="wc-input" id="wc-gemini-${key}-${name}" data-draft type="${type}" autocomplete="off" value="${esc(value)}" placeholder="${esc(placeholder)}" aria-label="${esc(label)}" />`;
    return `
      <details data-section="${esc(section)}"${ui.openSections.has(section) ? " open" : ""}>
        <summary class="wc-link-btn" style="list-style:none">${c ? `Edit ${esc(c.name)}` : "Add Gemini connection"}</summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
          ${field("name", "Connection name", c?.name ?? "", "Name, e.g. Gemini")}
          ${field("apiKey", "Gemini API key", "", c?.hasApiKey ? "API key saved (blank keeps it)" : "Gemini API key", "password")}
          ${field("model", "Default model", c?.model ?? "", "Model (gemini-decision-1)")}
          ${field("apiUrl", "API URL", c?.apiUrl ?? "", "API URL (blank = Google)")}
          <div class="wc-nowrap">
            <button class="wc-btn sm" data-action="save_gemini_connection" data-key="${esc(key)}" type="button">Save</button>
            ${c ? `<button class="wc-btn ghost sm" data-action="delete_gemini_connection" data-key="${esc(key)}" type="button">Delete</button>` : ""}
          </div>
        </div>
      </details>`;
  };
  return `
    <div class="wc-group-row col" style="gap:8px">
      <span class="wc-group-row-title">Gemini connections</span>
      ${own.map((c) => form(c)).join("")}
      ${form()}
    </div>`;
}
function renderWriterConnection(state) {
  const conns = state.writerConnections ?? [];
  const chosen = state.config?.intentionConnectionId ?? "";
  return `<div class="wc-group-row col">
      <div class="wc-row-between">
        <span class="wc-group-row-title">Writer connection</span>
        <button class="wc-btn ghost xs" data-action="int_refresh_conns" type="button">Refresh</button>
      </div>
      <select class="wc-select" data-action="set_intention_connection" aria-label="Writer connection">
        <option value="">Active chat connection</option>
        ${conns.map((c) => `<option value="${esc(c.id)}"${c.id === chosen ? " selected" : ""}>${esc(c.name)}${c.model ? ` (${esc(c.model)})` : ""}</option>`).join("")}
        ${chosen && !conns.some((c) => c.id === chosen) ? `<option value="${esc(chosen)}" selected>Saved connection (not in list)</option>` : ""}
      </select>
      <div class="wc-group-row-sub">Text model for NPC intentions, story plans and character growth.</div>
    </div>`;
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
    connHint = "Decisions API unavailable — running deterministically.";
  } else if (catalog.error) {
    connHint = `Connection error: ${catalog.error}`;
  } else if (selectedConn) {
    const parts = [selectedConn.provider];
    if (selectedConn.model)
      parts.push(selectedConn.model);
    if (selectedConn.hasApiKey === false)
      parts.push("no API key");
    else if (selectedConn.hasApiKey === true)
      parts.push("key set");
    connHint = parts.join(" · ");
  } else if (savedConnMissing) {
    connHint = `Saved ID "${cfg.decisionConnectionId}" not found — pick another or keep override.`;
  } else if (defaultConn) {
    const parts = [defaultConn.provider];
    if (defaultConn.model)
      parts.push(defaultConn.model);
    connHint = `Default: ${defaultConn.name} (${parts.join(" · ")})`;
  } else if (!catalog.supported) {
    connHint = "Manual Connection ID override (blank = Lumiverse default).";
  } else if (catalog.connections.length === 0) {
    connHint = "No connections found. Add one in Lumiverse Settings, then refresh.";
  } else {
    connHint = `Using default (${effectiveConn?.name ?? "auto"}).`;
  }
  return `
    <div class="wc-group-row col">
      <div class="wc-row-between">
        <span class="wc-group-row-title">Connection</span>
        <button class="wc-btn ghost xs" data-action="refresh_decision_connections" type="button"${busy("refresh_decision_connections")}>${ICONS.refresh} Refresh</button>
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
      <div class="wc-group-row-sub">${esc(connHint)}</div>
      ${showManualConn ? `<div class="wc-nowrap">
               <input class="wc-input" id="wc-decision-conn-input" type="text" placeholder="Manual Connection ID" value="${esc(cfg.decisionConnectionId)}" aria-label="Manual Decision Connection ID" />
               <button class="wc-btn sm" data-action="save_decision_conn_id" type="button">Save</button>
             </div>` : ""}
    </div>

    <div class="wc-group-row col">
      <div class="wc-row-between">
        <span class="wc-group-row-title">Model</span>
        ${catalog.modelsSupported && (effectiveConn || cfg.decisionConnectionId) ? `<button class="wc-btn ghost xs" data-action="refresh_decision_models" type="button"${busy("refresh_decision_models")}>${ICONS.refresh} Load</button>` : ""}
      </div>
      ${modelsForActive.length > 0 ? `<select class="wc-select" data-action="set_decision_model" aria-label="Decision model">
               <option value=""${!cfg.decisionModel ? " selected" : ""}>Connection default${effectiveConn?.model ? ` (${esc(effectiveConn.model)})` : ""}</option>
               ${modelsForActive.map((m) => `<option value="${esc(m.id)}"${cfg.decisionModel === m.id ? " selected" : ""}>${esc(m.label || m.id)}</option>`).join("")}
               ${customModelMissing ? `<option value="${esc(cfg.decisionModel)}" selected>${esc(cfg.decisionModel)} (custom)</option>` : ""}
             </select>` : ""}
      <div class="wc-group-row-sub">${catalog.modelsError ? esc(`Could not load models: ${catalog.modelsError}`) : modelsForActive.length > 0 ? esc(`${modelsForActive.length} model${modelsForActive.length === 1 ? "" : "s"} · ${effectiveConn?.name ?? catalog.modelsConnectionId}`) : esc(effectiveConn?.model ? `Default: ${effectiveConn.model}` : "Blank uses connection default.")}</div>
      <details data-section="more_manual_model"${ui.openSections.has("more_manual_model") ? " open" : ""}>
        <summary class="wc-link-btn" style="list-style:none">Manual model ID override</summary>
        <div class="wc-nowrap" style="margin-top:8px">
          <input class="wc-input" id="wc-decision-model-input" type="text" placeholder="${effectiveConn?.model ? `Default: ${esc(effectiveConn.model)}` : "Custom model ID"}" value="${esc(cfg.decisionModel)}" aria-label="Decision model override" />
          <button class="wc-btn sm" data-action="save_decision_model_id" type="button">Save</button>
          ${cfg.decisionModel ? `<button class="wc-btn ghost sm" data-action="clear_decision_model_id" type="button">Clear</button>` : ""}
        </div>
      </details>
    </div>

    ${renderGeminiConnections(state, ui)}

    ${renderWriterConnection(state)}

    <div class="wc-group-row col" style="gap:8px">
      <div class="wc-row" style="justify-content:space-between">
        <button class="wc-btn primary sm wc-btn-grow" data-action="test_decision" type="button"${busy("test_decision")}>${ICONS.bolt} Test Connection</button>
      </div>
      ${ui.decisionTestMessage ? `<div class="wc-tag ${ui.decisionTestOk === true ? "ok" : ui.decisionTestOk === false ? "danger" : ""}" style="padding:7px 10px;white-space:normal;line-height:1.35">${esc(ui.decisionTestMessage)}</div>` : ""}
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
function headerIsQuiet(state) {
  if (!state)
    return true;
  return state.preset.isWeft && !state.lastError && (state.capabilities.decisions || state.config.decisionProfile === "deterministic") && !state.conflicts.conflicts.some((c) => c.severity === "conflict");
}
function renderHeader(state) {
  if (!state) {
    return `<div class="wc-brand"><span class="wc-brand-mark">Weft</span><span class="wc-brand-turn">loading</span></div>`;
  }
  const turn = state.publicView.turn;
  const presetShort = state.preset.presetId ? state.preset.hasNpcLives ? esc(state.preset.versionHint ?? "1.4.1") : state.preset.isWeft ? esc(state.preset.versionHint ?? "Weft") : "Other" : "No preset";
  const presetCls = state.preset.isWeft ? "ok" : "warn";
  const aiActive = state.config.decisionProfile !== "deterministic" && state.capabilities.decisions;
  const aiFailed = Boolean(state.lastError);
  const aiShort = state.config.decisionProfile === "deterministic" ? "Det." : aiFailed ? "AI err" : aiActive ? `${state.config.decisionProfile[0].toUpperCase()}${state.config.decisionProfile.slice(1)}` : "No AI";
  const aiCls = aiFailed ? "danger" : aiActive ? "accent" : state.config.decisionProfile === "deterministic" ? "" : "warn";
  const conflictCount = state.conflicts.conflicts.filter((c) => c.severity === "conflict").length;
  return `
    <div class="wc-brand">
      <span class="wc-brand-mark">Weft</span>
      <span class="wc-brand-turn">${state.chatId === "__preview__" ? "no chat" : `turn ${esc(turn)}`}</span>
    </div>
    <div class="wc-health" role="status" aria-live="polite">
      <button class="wc-status-link ${presetCls}" data-action="go_section" data-tab="more" data-section="more_bridge" type="button" title="Preset Bridge"><span class="wc-dot"></span>${/^\d|^v\d/.test(String(presetShort)) ? "Preset " : ""}${presetShort}</button>
      <button class="wc-status-link ${aiCls}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button" title="Decision Director"><span class="wc-dot"></span>${esc(aiShort)}</button>
      ${conflictCount > 0 ? `<button class="wc-status-link danger" data-action="go_section" data-tab="more" data-section="more_bridge" type="button" title="Preset conflicts"><span class="wc-dot"></span>${conflictCount}</button>` : ""}
    </div>
    <button class="wc-icon-btn" data-action="refresh_state" type="button" aria-label="Refresh state and preset" title="Sync">${ICONS.refresh}</button>
  `;
}
var NAV_TAB_LABELS = {
  home: "Director",
  cast: "Cast",
  threads: "Ledger",
  world: "World",
  codex: "Codex",
  more: "Settings"
};
function renderNav(active, state, mode = "drawer") {
  const openFlags = state?.auditFlags.filter((f) => !f.dismissed && isAuditFlagEnabled(f, state.config.features)).length ?? 0;
  const conflictCount = state?.conflicts.conflicts.filter((c) => c.severity === "conflict").length ?? 0;
  const queueCount = state?.directorQueue?.length ?? 0;
  const byId = {
    home: { id: "home", label: "Director", icon: ICONS.home, badge: openFlags > 0 ? openFlags : active !== "home" ? queueCount : 0 },
    cast: { id: "cast", label: "Cast", icon: ICONS.cast, badge: 0 },
    threads: { id: "threads", label: "Ledger", icon: ICONS.threads, badge: state?.knowSuggestions?.length ?? 0 },
    world: { id: "world", label: "World", icon: ICONS.world, badge: 0 },
    codex: { id: "codex", label: "Codex", icon: ICONS.codex, badge: 0 },
    more: { id: "more", label: "Settings", icon: ICONS.more, badge: conflictCount }
  };
  const order = mode === "floating" && state?.config?.floatingTabs?.length ? state.config.floatingTabs : [...FLOATING_TAB_IDS];
  const items = order.map((id) => byId[id]).filter(Boolean);
  return items.map((item) => `
        <button class="wc-nav-btn${active === item.id ? " active" : ""}" data-nav="${item.id}" type="button" aria-label="${item.label}" aria-selected="${active === item.id ? "true" : "false"}">
          ${item.icon}
          <span>${item.label}</span>
          ${item.badge > 0 ? `<span class="wc-badge">${item.badge > 99 ? "99+" : item.badge}</span>` : ""}
        </button>
      `).join("");
}
function sectionHead(title, aside = "") {
  return `<div class="wc-head"><h3 class="wc-eyebrow">${title}</h3>${aside}</div>`;
}
function segmented(action, label, active, items) {
  return `<div class="wc-tabs" role="tablist" aria-label="${label}">
    ${items.map((t) => `<button class="wc-tab${active === t.id ? " active" : ""}" role="tab" data-action="${action}" data-sub="${t.id}" type="button" aria-selected="${active === t.id}">${t.label}${t.count ? ` <span class="wc-tab-n">${t.count}</span>` : ""}</button>`).join("")}
  </div>`;
}
function renderSceneCloth(state, footer) {
  const w = state.publicView.world;
  return sceneCloth({
    clock: w.clock,
    minuteOfDay: state.rawWorld?.clock?.minuteOfDay ?? null,
    place: w.place ?? "Somewhere unwritten",
    weather: w.weather,
    temperatureC: w.temperatureC,
    arc: w.arc,
    phase: w.phase ?? "Early Simmer",
    footer,
    setting: state.placeSetting,
    seasonal: state.config?.features?.seasonalSky
  });
}
function renderHome(state, ui) {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const queue = state.directorQueue ?? [];
  const lastRecall = state.lastRecall;
  const lastDec = state.decisionLog[0] ?? null;
  const live = state.chatId !== "__preview__";
  const openAttr = (id) => ui?.openSections.has(id) ? " open" : "";
  const cards = {};
  cards.scene = isEmpty ? `<section class="wc-cloth bare" data-time="unknown" data-sky="clear" aria-label="Getting started">
        <div class="wc-warp" aria-hidden="true"></div>
        <h2 class="wc-place">The loom is strung</h2>
        <div class="wc-place-sub">Play a turn and the scene starts weaving itself here.</div>
      </section>
      <div class="wc-tile">
        ${sectionHead("Before the first thread", `<span class="wc-mono">v${esc(state.version)}</span>`)}
        <div class="wc-ready-list">
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Chat Binding</span>
              <span class="wc-ready-sub">${live ? "Connected to current chat" : "Waiting for active chat"}</span>
            </div>
            <span class="wc-tag ${live ? "ok" : "warn"}">${live ? "Live" : "Pending"}</span>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Preset Bridge</span>
              <span class="wc-ready-sub">${state.preset.presetId ? esc(state.preset.presetName ?? "Connected") : esc(presetErrorHint(state.preset.error))}</span>
            </div>
            <button class="wc-tag ${state.preset.isWeft ? "ok" : "warn"}" data-action="go_section" data-tab="more" data-section="more_bridge" type="button">${state.preset.isWeft ? state.preset.hasNpcLives ? "v1.4.1" : "Weft" : state.preset.presetId ? "Other" : "Link"}</button>
          </div>
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Decision Director</span>
              <span class="wc-ready-sub">${(() => {
    if (!state.capabilities.decisions)
      return "Unavailable, running deterministically";
    const info = resolveActiveDecisionInfo(state);
    const modelBit = state.config.decisionModel || info.effectiveConn?.model || "";
    const connBit = info.selectedConn?.name ?? (state.config.decisionConnectionId || info.defaultConn?.name || "default");
    return `${esc(state.config.decisionProfile)}, ${esc(connBit)}${modelBit ? ` / ${esc(modelBit)}` : ""}`;
  })()}</span>
            </div>
            <button class="wc-tag ${state.capabilities.decisions && state.config.decisionProfile !== "deterministic" ? "accent" : ""}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">${state.capabilities.decisions ? "Setup" : "Off"}</button>
          </div>
        </div>
        ${state.capabilities.chat && live ? `<button class="wc-btn primary" data-action="recover_chat" data-mode="full" type="button">Recover Chat</button>
               <div class="wc-row" style="justify-content:center;gap:16px">
                 <button class="wc-link-btn" data-action="recover_chat" data-mode="quick" type="button">Quick (4)</button>
                 <button class="wc-link-btn" data-action="recover_chat" data-mode="recent" type="button">Recent (12)</button>
                 <button class="wc-link-btn" data-action="migrate_v3" type="button">Migrate v3</button>
               </div>` : ""}
      </div>` : renderSceneCloth(state, state.coGmWhisper ? `<div class="wc-whisper" title="What Weft Companion did on the latest turn"><span>${esc(state.coGmWhisper)}</span>${lastDec && !lastDec.ok ? `<span class="wc-whisper-ms">skipped</span>` : ""}</div>` : "");
  const visibleFlags = state.auditFlags.filter((f) => !f.dismissed && isAuditFlagEnabled(f, state.config.features));
  const flagGroups = [...new Set(visibleFlags.map((f) => f.message))].map((m) => visibleFlags.filter((f) => f.message === m));
  const activeFlags = flagGroups.slice(0, 4).map((g) => g.reduce((a, b) => b.turn > a.turn ? b : a));
  const autoIds = new Set(state.config.features.autoCorrect && state.config.ownership.audits !== "disabled" ? selectAutoCorrections(visibleFlags, state.publicView.turn).map((f) => f.id) : []);
  const flagsHtml = activeFlags.length ? `<div class="wc-tile warn-tile">
         ${sectionHead(`Snagged threads <span class="wc-count">${flagGroups.length}</span>`, `<button class="wc-link-btn" data-action="go_section" data-tab="more" data-section="more_guardrails" type="button">Guardrails</button>`)}
         ${activeFlags.map((f) => {
    const fixArmed = queue.some((n) => n.sourceFlagId === f.id);
    return `<div class="wc-alert-item">
               <span class="wc-alert-msg">${esc(f.message)}</span>
               ${f.excerpt ? `<div class="wc-alert-quote">&ldquo;${esc(f.excerpt)}&rdquo;</div>` : ""}
               <div class="wc-row">
                 ${fixArmed ? `<span class="wc-tag ok">Fix armed</span>` : autoIds.has(f.id) ? `<span class="wc-tag ok">Auto-fix next turn</span>` : `<button class="wc-btn xs primary" data-action="queue_audit_fix" data-id="${esc(f.id)}" type="button">Fix on Next Regen</button>`}
                 <button class="wc-btn ghost xs" data-action="dismiss_flag" data-id="${esc(f.id)}" data-ids="${esc(visibleFlags.filter((x) => x.message === f.message).map((x) => x.id).join(","))}" type="button">Dismiss</button>
                 <span class="wc-mono wc-push">${((n) => n > 1 ? `seen ${n}×, last ` : "")(visibleFlags.filter((x) => x.message === f.message).length)}turn ${esc(f.turn)}</span>
               </div>
             </div>`;
  }).join("")}
       </div>` : "";
  const offscreenNpc = pv.cast.find((c) => c.presence === "offscreen") ?? null;
  const topTimer = pv.world.activeTimers[0] ?? null;
  const dials = !isEmpty && state.preset.isWeft ? [["reply_length", "Length", "Quick reply length"], ["pace", "Pace", "Quick pacing"]].map(([name, label, aria]) => {
    const v = state.preset.variables.find((x) => x.name === name && x.type === "select");
    return v ? `<label class="wc-dial"><span>${label}</span><select class="wc-select wc-dial-sel" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${aria}">${v.options.map((o) => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>` : "";
  }).join("") : "";
  const vibe = (kind, text, label) => `<button class="wc-chip" data-action="quick_director_note" data-kind="${kind}" data-text="${text}" type="button">${label}</button>`;
  const directorHtml = live ? `<div class="wc-tile console">
         ${sectionHead(`Director&rsquo;s Queue${queue.length ? ` <span class="wc-count">${queue.length}</span>` : ""}`, `<span class="wc-row">
              ${queue.length ? `<button class="wc-btn ghost xs" data-action="clear_director_queue" type="button">Clear</button>` : ""}
            </span>`)}
         ${queue.length ? `<div class="wc-stack" style="gap:6px">${queue.map((n) => {
    const sched = n.status === "dormant" && typeof n.whenTurn === "number" ? `<span class="wc-tag">turn ${esc(n.whenTurn)}</span> ` : n.ttl === 0 ? `<span class="wc-tag ok">sticky</span> ` : (n.remainingTurns ?? n.ttl ?? 1) > 1 ? `<span class="wc-tag accent">${esc(n.remainingTurns ?? n.ttl)} turns</span> ` : "";
    return `<div class="wc-queue-item${n.kind === "guardrail" ? " guardrail" : ""}">
                     <span class="wc-queue-text">${n.kind === "guardrail" ? `<span class="wc-tag warn">Fix</span> ` : ""}${sched}${esc(n.text)}</span>
                     <button class="wc-x" data-action="remove_director_note" data-id="${esc(n.id)}" type="button" aria-label="Remove queued note">${ICONS.close}</button>
                   </div>`;
  }).join("")}</div>` : ""}
         <div class="wc-nowrap wc-send">
           <input class="wc-input" id="wc-director-note-input" data-bind="directorNote" type="text" maxlength="280" placeholder="Whisper to the next reply…" aria-label="Director note for next turn" />
           <button class="wc-btn primary" data-action="queue_director_note" type="button">Queue</button>
         </div>
         <details class="wc-recall-run" data-section="home_queue_more"${openAttr("home_queue_more")}>
           <summary><span>Schedule &amp; Vibes</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
           <div class="wc-stack">
             ${dials ? `<div class="wc-quick-dials">${dials}</div>` : ""}
             <div class="wc-chip-row">
               ${vibe("pace", "Lean into slow-burn tension: lingering eye contact, subtext, and held-back feeling. Do not rush.", "Slow Burn")}
               ${vibe("complication", "Heighten dramatic tension with sharp subtext, stakes, or a looming risk.", "Tension")}
               ${vibe("atmosphere", "Keep it grounded, warm, and domestic — small shared habits and quiet comfort.", "Domestic")}
               ${vibe("complication", "Drop an unexpected complication, interruption, or comedic misfire to shake up the beat.", "Chaos")}
               ${vibe("pace", "Quiet aftercare beat: check-ins, closeness, grounding details, and emotional breathing room.", "Aftercare")}
               ${offscreenNpc ? vibe("comms", `Have ${esc(offscreenNpc.name)} send a brief, natural in-character text message.`, `Text ${esc(offscreenNpc.name)}`) : ""}
               ${topTimer ? vibe("timer", `Naturally foreshadow or advance the active timer: ${esc(topTimer.label)}.`, "Advance timer") : ""}
             </div>
             <div class="wc-row" style="gap:14px">
               <label class="wc-row wc-mute">At turn <input class="wc-input wc-num-input" id="wc-director-when-input" type="number" min="1" placeholder="next" title="Optional turn number to trigger (blank = next turn)" aria-label="Trigger turn number" /></label>
               <label class="wc-row wc-mute">Lasts <input class="wc-input wc-num-input" id="wc-director-ttl-input" type="number" min="0" max="20" placeholder="1" title="Turns to stay armed (0 = sticky)" aria-label="Turns to stay armed" /></label>
             </div>
             ${state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="repair_turn" type="button" title="Rebuild missing Weft state block from latest reply">${ICONS.refresh} Repair</button>` : ""}
           </div>
         </details>
       </div>` : "";
  const highlightCast = [...pv.cast].filter((c) => c.pinned || c.presence === "present").slice(0, 4);
  cards.cast = highlightCast.length ? `<div class="wc-tile">
         ${sectionHead("In the weave", `<button class="wc-link-btn" data-action="go_tab" data-tab="cast" type="button">All ${pv.cast.length}</button>`)}
         <div class="wc-ledger">
           ${highlightCast.map((c) => `<div class="wc-person">
                 <div class="wc-npc-top">
                   ${swatch(c.id, c.name, c.presence === "present", true)}
                   <div class="wc-npc-id">
                     <div class="wc-npc-name">${esc(c.name)}</div>
                     <div class="wc-npc-sub">${esc(c.mood || c.roles[0] || c.presence)}</div>
                   </div>
                   ${c.presence === "present" ? "" : `<span class="wc-tag">away</span>`}
                 </div>
                 ${meterTrio(c.meters)}
               </div>`).join("")}
         </div>
       </div>` : "";
  const duePulse = (state.worldPulse ?? []).slice(0, 2).filter((p) => p.kind === "offscreen_npc");
  cards.events = pv.world.activeTimers.length || duePulse.length ? `<div class="wc-tile">
         ${sectionHead("Still ticking", `<button class="wc-link-btn" data-action="go_tab" data-tab="world" type="button">World</button>`)}
         <div class="wc-ledger">
           ${pv.world.activeTimers.slice(0, 3).map((t) => `<div class="wc-ledger-row"><span class="wc-ledger-title">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-tag ${t.remainingTurns <= 1 ? "danger" : "warn"}">${esc(t.remainingTurns)} left</span>` : ""}</div>`).join("")}
           ${duePulse.map((p) => `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(p.label)}</span><span class="wc-mute">${esc(p.summary)}</span></div><button class="wc-btn xs" data-action="quick_director_note" data-kind="${esc(p.actionKind)}" data-text="${esc(p.actionNote)}" type="button">${esc(p.actionLabel)}</button></div>`).join("")}
         </div>
       </div>` : "";
  cards.quests = state.deadlines.length ? `<div class="wc-tile">
         ${sectionHead("Deadlines")}
         <div class="wc-ledger">
           ${state.deadlines.map((d) => {
    const urgent = d.minutesRemaining !== null && d.minutesRemaining < 60;
    const rem = d.minutesRemaining === null ? d.deadline : d.minutesRemaining < 0 ? `Past (${d.deadline})` : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m`;
    return `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(d.objectiveText)}</span><span class="wc-mute">${esc(d.questTitle)}</span></div><span class="wc-tag ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : urgent ? "warn" : ""}">${esc(rem)}</span></div>`;
  }).join("")}
         </div>
       </div>` : "";
  cards.rpg = pv.rpg.hasStatus ? `<div class="wc-tile">
         ${sectionHead(`${esc(pv.rpg.name ?? "Vitals")} <span class="wc-mono">Lv ${esc(pv.rpg.level ?? "?")}${pv.rpg.rank ? `, ${esc(pv.rpg.rank)}` : ""}</span>`, pv.rpg.cash ? `<span class="wc-cash">${esc(pv.rpg.cash.raw)}</span>` : "")}
         <div class="wc-grid-2">
           ${pv.rpg.hp ? meterBar("HP", pv.rpg.hp.current, pv.rpg.hp.maximum ?? pv.rpg.hp.current, "hp") : ""}
           ${pv.rpg.sp ? meterBar("SP", pv.rpg.sp.current, pv.rpg.sp.maximum ?? pv.rpg.sp.current, "sp") : ""}
           ${pv.rpg.mp ? meterBar("MP", pv.rpg.mp.current, pv.rpg.mp.maximum ?? pv.rpg.mp.current, "mp") : ""}
           ${pv.rpg.xp ? meterBar("XP", pv.rpg.xp.current, pv.rpg.xp.maximum ?? 100, "xp") : ""}
         </div>
       </div>` : "";
  const actions = pv.latestActions;
  cards.actions = actions.length ? `<div class="wc-tile">
         ${sectionHead("Choice Mirror", `<span class="wc-mono">${esc(state.config.composerSendMode)}</span>`)}
         <div class="wc-choice-list">
           ${actions.map((a) => {
    const kindKey = a.source === "story" ? (a.kind ?? "careful").toLowerCase() : a.source;
    const modLabel = a.modifier !== null ? `${a.modifier >= 0 ? "+" : ""}${a.modifier}` : null;
    return `<button class="wc-choice wc-k-${esc(kindKey)}" data-action="tap_choice" data-id="${esc(a.id)}" type="button">
                 <span class="wc-choice-meta"><span class="wc-choice-kind">${esc(a.source === "story" ? a.kind ?? "choice" : a.source)}</span>${modLabel ? `<span class="wc-tag accent">DC12 ${esc(modLabel)}</span>` : ""}</span>
                 <span class="wc-choice-text">${formatActionText(a.text)}</span>
                 ${a.stakes ? `<span class="wc-choice-foot">${esc(a.stakes)}</span>` : ""}
               </button>`;
  }).join("")}
         </div>
       </div>` : "";
  const orderedKeys = state.config.homeLayout.order.filter((id) => !hidden.has(id) && cards[id]);
  const boardGroups = [
    { id: "cast", label: "Cast", keys: ["cast"] },
    { id: "clocks", label: "Clocks", keys: ["events", "quests"] },
    { id: "vitals", label: "Vitals", keys: ["rpg"] }
  ].map((g) => ({ ...g, keys: orderedKeys.filter((k) => g.keys.includes(k)) })).filter((g) => g.keys.length).sort((x, y) => orderedKeys.indexOf(x.keys[0]) - orderedKeys.indexOf(y.keys[0]));
  const boardActive = boardGroups.find((g) => g.id === ui?.boardView)?.id ?? boardGroups[0]?.id;
  const boardHtml = boardGroups.length ? `<div class="wc-board">${boardGroups.length > 1 ? segmented("board_view", "Scene board", boardActive, boardGroups) : ""}${boardGroups.map((g) => `<div class="wc-pane" role="tabpanel"${g.id === boardActive ? "" : " hidden"}>${g.keys.map((k) => cards[k]).join("")}</div>`).join("")}</div>` : "";
  const choicesHtml = orderedKeys.includes("actions") ? cards.actions : "";
  const errorBannerHtml = state.lastError ? `<div class="wc-error-banner" role="alert">
         <div class="wc-error-banner-head">
           <span class="wc-tag danger">Decision Error</span>
           <button class="wc-x" data-action="dismiss_last_error" type="button" aria-label="Dismiss error">${ICONS.close}</button>
         </div>
         <div class="wc-error-banner-msg">${esc(state.lastError)}</div>
         <div class="wc-row">
           <button class="wc-btn xs primary" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">Check AI</button>
           <button class="wc-btn xs" data-action="test_decision" type="button">${ICONS.bolt} Retest</button>
         </div>
       </div>` : "";
  const logbook = renderLogbook(state, ui, hidden.has("turn_changes"));
  return `${errorBannerHtml}${orderedKeys.includes("scene") ? cards.scene : ""}${directorHtml}${flagsHtml}${choicesHtml}${boardHtml}${logbook}`;
}
function renderLogbook(state, ui, hideChanges) {
  if (state.chatId === "__preview__")
    return "";
  const panes = [];
  const ch = state.publicView.lastTurnChanges;
  if (ch && !hideChanges) {
    const msgs = ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded;
    const tags = [
      ch.elapsedMinutes !== null ? `<span class="wc-tag">+${esc(ch.elapsedMinutes)} min</span>` : "",
      ch.castAdded.length ? `<span class="wc-tag ok">+${ch.castAdded.length} cast</span>` : "",
      ch.threadsAdded.length ? `<span class="wc-tag">+${ch.threadsAdded.length} thread</span>` : "",
      ch.timersAdded.length ? `<span class="wc-tag warn">+${ch.timersAdded.length} timer</span>` : "",
      ch.newLore.length ? `<span class="wc-tag">+${ch.newLore.length} lore</span>` : "",
      ch.newDocuments ? `<span class="wc-tag">+${ch.newDocuments} doc</span>` : "",
      ch.newArtifacts ? `<span class="wc-tag">+${ch.newArtifacts} prop</span>` : "",
      ch.newDiceCount ? `<span class="wc-tag accent">${ch.newDiceCount} roll</span>` : "",
      ch.expiredEffects.length ? `<span class="wc-tag warn">${ch.expiredEffects.length} expired</span>` : "",
      msgs > 0 ? `<span class="wc-tag">+${msgs} msg</span>` : ""
    ].join("");
    panes.push({
      id: "changes",
      label: "Changes",
      html: `<div class="wc-mute">What turn ${esc(ch.turn)} added.</div><div class="wc-row">${tags || `<span class="wc-mute">Quiet beat, no state changes.</span>`}</div>`
    });
  }
  const recall = state.lastRecall;
  if (recall) {
    panes.push({
      id: "recall",
      label: "Recall",
      count: recall.items.length,
      html: recall.items.length ? `<div class="wc-ledger">${recall.items.map((item) => `<div class="wc-ledger-row">
                <div class="wc-ledger-main"><span class="wc-ledger-title">${esc(item.label)}</span><span class="wc-mute">${esc(item.text)}</span></div>
                <span class="wc-tag">${esc(item.kind)}, turn ${esc(item.turn)}</span>
              </div>`).join("")}</div>` : `<div class="wc-mute">No extra memories needed last turn (${esc(recall.dedupSkipped)} already in context).</div>`
    });
  }
  const recap = state.previouslyOn;
  if (recap) {
    panes.push({
      id: "recap",
      label: "Previously On&hellip;",
      html: `<div class="wc-story">${esc(recap.headline)}</div>
        <div class="wc-mute">${esc(recap.settingLine)}</div>
        ${recap.presentNames.length ? `<div class="wc-row">${recap.presentNames.map((n) => `<span class="wc-tag ok">${esc(n)}</span>`).join("")}</div>` : ""}
        ${recap.chapterSummary ? `<div><div class="wc-label">${esc(recap.chapterSummary.label)}</div><div class="wc-subtle">${esc(recap.chapterSummary.text)}</div></div>` : ""}
        ${recap.meterShifts.length ? `<div><div class="wc-label">Relationship shifts</div>${recap.meterShifts.map((s) => `<div class="wc-subtle">${esc(s)}</div>`).join("")}</div>` : ""}
        ${recap.openHooks.length ? `<div><div class="wc-label">Open hooks</div>${recap.openHooks.map((h) => `<div class="wc-subtle">${esc(h)}</div>`).join("")}</div>` : ""}
        <div class="wc-row">
          <button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Copy Recap</button>
          <button class="wc-btn ghost xs" data-action="go_tab" data-tab="world" type="button">Full chronicle</button>
        </div>`
    });
  }
  const bookmarks = state.backups.filter((b) => b.kind === "chat" && b.reason.startsWith("Bookmark:"));
  panes.push({
    id: "saves",
    label: "Save Points",
    count: bookmarks.length,
    html: `<div class="wc-nowrap">
        <input class="wc-input" id="wc-bookmark-label" type="text" maxlength="50" placeholder="Before big choice…" aria-label="Bookmark label" />
        <button class="wc-btn primary" data-action="save_bookmark" type="button">Save</button>
      </div>
      ${bookmarks.length ? `<div class="wc-ledger">${bookmarks.slice(0, 5).map((b) => `<div class="wc-ledger-row">
                  <div class="wc-ledger-main">
                    <span class="wc-ledger-title">${esc(b.reason.replace(/^Bookmark:\s*/i, ""))}</span>
                    <span class="wc-mute">${esc(b.createdAt.slice(0, 16).replace("T", " "))}</span>
                  </div>
                  <button class="wc-btn ghost xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>
                </div>`).join("")}</div>` : `<div class="wc-mute">No save points yet. Save one before a risky choice.</div>`}
      ${renderFork(state)}`
  });
  const active = panes.find((p) => p.id === ui?.homeView)?.id ?? panes[0].id;
  return `${renderRollback(state)}<details class="wc-fold" data-section="home_logbook"${ui?.openSections.has("home_logbook") ? " open" : ""}><summary><span>Story logbook</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body wc-logbook">
    ${panes.length > 1 ? segmented("home_view", "Story logbook", active, panes) : sectionHead(panes[0].label)}
    ${panes.map((p) => `<div class="wc-pane" role="tabpanel"${p.id === active ? "" : " hidden"}>${p.html}</div>`).join("")}
  </div></details>`;
}
function meterTrio(meters, trends) {
  return `<div class="wc-npc-meters">
    ${["bond", "spark", "heat"].map((k) => {
    const label = k[0].toUpperCase() + k.slice(1);
    const value = meters[k]?.value ?? null;
    return `<div class="wc-mini-bar wc-m-${k}">
          <div class="wc-mini-bar-meta"><span>${label}</span><span class="wc-num">${formatTrendBadge(trends?.[k])}${value === null ? "—" : esc(value)}</span></div>
          ${woven(value, 100, k, label)}
        </div>`;
  }).join("")}
  </div>`;
}
function renderCastList(state, ui) {
  const q = ui.castSearch.trim().toLowerCase();
  const provisional = new Set(state.provisionalCastIds ?? []);
  const list = state.rawCast.characters.filter((c) => {
    if (!ui.showProvisional && !q && provisional.has(c.id))
      return false;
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
    return `<div class="wc-tile wc-empty"><div class="wc-story">No one here yet</div><div class="wc-mute">Add a character above, recover the chat, or check Weft&rsquo;s tracker mode.</div></div>`;
  }
  return list.map((c, idx) => {
    const revealed = state.config.autoRevealSpoilers || ui.revealedSpoilers.has(c.id);
    const hasPrivate = Boolean(c.secret);
    const dossierKey = `npc_${c.id}`;
    const isOpen = ui.openSections.has(dossierKey) ? " open" : "";
    const lazyCls = idx >= 5 ? " wc-lazy" : "";
    const facts = [
      [c.presence === "present" ? "Inner voice" : "Last thought", c.thought],
      ["Wants", c.want],
      ["Doing", c.activity],
      ["Wearing", c.outfit],
      ["Calls", c.addresses.map((a) => `${a.speaker} → ${a.term}`).join(", ")]
    ].filter(([, v]) => v);
    const tuner = ["bond", "spark", "heat"].map((k) => {
      const label = k[0].toUpperCase() + k.slice(1);
      const m = c.meters[k];
      const step = k === "heat" ? 5 : 2;
      const locked = Boolean(c.locks[k]);
      const nudge = (delta) => `<button class="wc-step-btn" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="${k}" data-delta="${delta}" type="button" aria-label="${delta > 0 ? "Raise" : "Lower"} ${label} by ${step}">${delta > 0 ? "+" : "−"}</button>`;
      const canNudge = k !== "heat" || Boolean(m);
      return `<div class="wc-tune wc-m-${k}">
            <div class="wc-tune-main">
              <div class="wc-bar-meta"><span class="wc-bar-name">${label}</span><span class="wc-bar-stage">${esc(m?.stage ?? "")}</span></div>
              ${woven(m?.value ?? null, 100, k, label)}
            </div>
            <div class="wc-tune-ctl">
              ${canNudge ? nudge(-step) : ""}
              <span class="wc-tune-val">${m?.value === null || m?.value === undefined ? "—" : esc(m.value)}</span>
              ${canNudge ? nudge(step) : ""}
              <button class="wc-step-btn lock${locked ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="${k}" data-locked="${locked ? "1" : "0"}" type="button" aria-pressed="${locked}" aria-label="${locked ? "Unlock" : "Lock"} ${label}" title="${locked ? "Locked: Weft cannot change it" : "Unlocked"}">${locked ? ICONS.lock : ICONS.unlock}</button>
            </div>
          </div>`;
    }).join("");
    return `<details class="wc-cast-card${lazyCls}" data-section="${esc(dossierKey)}"${isOpen}>
        <summary class="wc-npc-summary">
          <div class="wc-npc-top">
            ${swatch(c.id, c.name, c.presence === "present")}
            <div class="wc-npc-id">
              <div class="wc-npc-name">${esc(c.name)}${c.pinned ? ` <span class="wc-pinned" title="Pinned">${ICONS.pin}</span>` : ""}</div>
              <div class="wc-npc-sub">${esc([c.roles[0], c.mood].filter(Boolean).join(" · ") || "Character")}${c.aliases.length ? ` (${esc(c.aliases[0])})` : ""}</div>
            </div>
            <span class="wc-tag ${c.presence === "present" ? "ok" : ""}">${esc(c.presence === "present" ? "here" : "away")}</span>
            <span class="wc-chev">${ICONS.chevDown}</span>
          </div>
          ${meterTrio(c.meters, state.meterTrends?.[c.id])}
        </summary>
        <div class="wc-npc-dossier">
          ${facts.length ? `<dl class="wc-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
          ${hasPrivate ? `<div class="wc-spoiler">
                   <div class="wc-row-between">
                     <span class="wc-label">Private Notes</span>
                     <button class="wc-btn ghost xs" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                   </div>
                   ${revealed ? `<dl class="wc-facts">${c.secret ? `<dt>Secret</dt><dd>${esc(c.secret)}</dd>` : ""}</dl>` : ""}
                 </div>` : ""}
          ${worldFold(ui, `npc_tune_${esc(c.id)}`, "Adjust meters", `<div class="wc-tuner">${tuner}</div>`)}
          <div class="wc-row">
            <button class="wc-btn xs" data-action="toggle_char_presence" data-id="${esc(c.id)}" data-presence="${esc(c.presence)}" type="button">${c.presence === "present" ? "Move Away" : "Bring Here"}</button>
            <button class="wc-btn xs${c.pinned ? " active" : ""}" data-action="toggle_pin" data-id="${esc(c.id)}" data-pinned="${c.pinned ? "1" : "0"}" type="button">${ICONS.pin} ${c.pinned ? "Pinned" : "Pin"}</button>
            ${c.locks.presence ? `<button class="wc-btn xs active" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="presence" data-locked="1" type="button" title="Presence is locked — tap to let Weft update it">${ICONS.lock} Presence</button>` : ""}
          </div>
          <details class="wc-recall-run" data-section="npc_manage_${esc(c.id)}"${ui.openSections.has(`npc_manage_${c.id}`) ? " open" : ""}>
            <summary><span>Merge or delete</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
            <div class="wc-stack">
              ${state.rawCast.characters.length > 1 ? `<div class="wc-nowrap">
                       <select class="wc-select" id="wc-merge-target-${esc(c.id)}" aria-label="Merge ${esc(c.name)} into character">
                         <option value="">Merge into…</option>
                         ${state.rawCast.characters.filter((other) => other.id !== c.id).map((other) => `<option value="${esc(other.id)}">${esc(other.name)}${other.roles[0] ? ` (${esc(other.roles[0])})` : ""}</option>`).join("")}
                       </select>
                       <button class="wc-btn sm" data-action="merge_character" data-id="${esc(c.id)}" type="button">Merge</button>
                     </div>` : ""}
              <button class="wc-btn xs${ui.pendingDeleteId === c.id ? " danger" : " ghost"}" style="align-self:flex-start" data-action="delete_character" data-id="${esc(c.id)}" type="button">${ui.pendingDeleteId === c.id ? "Confirm Delete?" : "Delete character"}</button>
            </div>
          </details>
          <div class="wc-mute">Updated turn ${esc(c.lastUpdatedTurn)}${c.lastPresentTurn !== null ? `, last present turn ${esc(c.lastPresentTurn)}` : ""}</div>
        </div>
      </details>`;
  }).join("");
}
function renderKnowledge(state, ui) {
  const secrets = state.knowledge ?? [];
  const people = state.rawCast.characters.filter((c) => !(state.provisionalCastIds ?? []).includes(c.id));
  const importable = people.filter((c) => c.secret && !secrets.some((s) => s.text === c.secret.trim()));
  const open = ui.openSections.has("knowledge") || !secrets.length ? " open" : "";
  const rows = secrets.map((s) => {
    const shown = !s.hidden || state.config.autoRevealSpoilers || ui.revealedSpoilers.has(s.id);
    const chips = [{ id: "__user__", name: "{{user}}", aliases: [] }, ...people].map((c) => {
      const k = stateFor(s, c);
      return `<button class="wc-btn xs${k === "knows" ? " primary" : k ? " active" : " ghost"}" data-action="know_cycle" data-id="${esc(s.id)}" data-character="${esc(c.id)}" type="button">${c.id === "__user__" ? "You" : esc(c.name)}: ${k ?? "unaware"}</button>`;
    }).join("");
    return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${((o) => o ? `${esc(o.name)}&rsquo;s secret${shown ? `: ${esc(s.text)}` : " (hidden)"}` : shown ? esc(s.text) : "Hidden secret")(people.find((c) => s.id === `sec_auto_${c.id}` || c.secret?.trim().slice(0, 300) === s.text))}</div>
        <div class="wc-row">${chips}</div>
        <div class="wc-row">
          ${s.hidden ? `<button class="wc-btn ghost xs" data-action="know_reveal" data-id="${esc(s.id)}" type="button">${shown ? "Hide" : "Reveal"}</button>` : ""}
          <button class="wc-btn ghost xs" data-action="know_remove" data-id="${esc(s.id)}" type="button">Remove</button>
        </div>
      </div>`;
  }).join("");
  const ideas = (state.knowSuggestions ?? []).map((k) => {
    const s = secrets.find((x) => x.id === k.secretId);
    if (!s)
      return "";
    const shown = !s.hidden || state.config.autoRevealSpoilers || ui.revealedSpoilers.has(s.id);
    return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${k.name === "{{user}}" ? "You" : esc(k.name)} ${k.state === "knows" ? "may now know" : "may now suspect"}: ${shown ? esc(s.text) : "a hidden secret"}</div>
        <div class="wc-row">
          <button class="wc-btn xs primary" data-action="know_accept" data-id="${esc(k.id)}" type="button">Confirm</button>
          <button class="wc-btn ghost xs" data-action="know_dismiss" data-id="${esc(k.id)}" type="button">Dismiss</button>
        </div>
      </div>`;
  }).join("");
  const review = ideas ? `<div class="wc-tile warn-tile">${sectionHead("To confirm")}<div class="wc-ledger">${ideas}</div></div>` : "";
  return `${review}<details class="wc-fold" data-section="knowledge"${open}>
    <summary><span>Who knows what (${secrets.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-mute">Tap a name to switch between unaware, suspects and knows.</div>
      ${worldFold(ui, "know_new", "+ Add a secret", `<div class="wc-nowrap">
        <input class="wc-input" id="wc-secret-text" placeholder="Add a secret…" maxlength="300" aria-label="New secret" />
        <button class="wc-btn sm" data-action="know_add" type="button">Add</button>
      </div>
      ${importable.length ? `<div class="wc-row">${importable.map((c) => `<button class="wc-btn ghost xs" data-action="know_import" data-character="${esc(c.id)}" type="button">+ ${esc(c.name)}&rsquo;s secret</button>`).join("")}</div>` : ""}`)}
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No secrets yet. Tracker secrets are added here after a reply, hidden until you reveal them. You can also add your own.</div>`}
    </div>
  </details>`;
}
function renderIntentions(state, ui) {
  const on = state.config?.features?.intentions;
  const list = state.intentions ?? [];
  const shown = state.config?.autoRevealSpoilers || ui.revealedSpoilers.has("intentions");
  const rows = [...list].sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)) || b.turn - a.turn).map((i) => `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${esc(i.who)}${i.done ? " (done)" : ""}</div>
        <textarea class="wc-textarea" id="wc-int-plan-${esc(i.id)}" data-draft maxlength="200" aria-label="Plan">${esc(i.plan)}</textarea>
        <input class="wc-input" id="wc-int-trigger-${esc(i.id)}" data-draft value="${esc(i.trigger)}" maxlength="120" placeholder="When…" aria-label="Trigger" />
        <div class="wc-row">
          <button class="wc-btn xs primary" data-action="int_save" data-id="${esc(i.id)}" type="button">Save</button>
          <button class="wc-btn ghost xs" data-action="int_toggle" data-id="${esc(i.id)}" type="button">${i.done ? "Reopen" : "Done"}</button>
          <button class="wc-btn ghost xs" data-action="int_remove" data-id="${esc(i.id)}" type="button">Delete</button>
        </div>
      </div>`).join("");
  const failed = state.intentionError ? `<div class="wc-mute">Last write failed: ${esc(state.intentionError)}</div>` : "";
  const body = !list.length ? `<div class="wc-mute">No intentions yet.</div>` : shown ? `<div class="wc-ledger">${rows}</div>` : `<button class="wc-btn ghost xs" data-action="know_reveal" data-id="intentions" type="button">Reveal ${list.length} (spoilers)</button>`;
  return `<details class="wc-fold" data-section="intentions"${ui.openSections.has("intentions") ? " open" : ""}>
    <summary><span>NPC intentions (${list.filter((i) => !i.done).length} open${list.some((i) => i.done) ? `, ${list.filter((i) => i.done).length} done` : ""})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-row"><span class="wc-mute">Write them after each reply and update untracked characters (one extra model call)</span>
        <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="intentions"${on ? " checked" : ""} aria-label="Toggle NPC intentions" /></div>
      ${failed}
      ${worldFold(ui, "int_new", "+ Add an intention", `<input class="wc-input" id="wc-int-who" data-draft placeholder="Character" maxlength="60" aria-label="Character" />
        <textarea class="wc-textarea" id="wc-int-plan" data-draft placeholder="Plan" maxlength="200" aria-label="New plan"></textarea>
        <input class="wc-input" id="wc-int-trigger" data-draft placeholder="When…" maxlength="120" aria-label="New trigger" />
        <button class="wc-btn sm" data-action="int_add" type="button">Add</button>`)}
      ${body}
    </div>
  </details>`;
}
function renderPlans(state, ui) {
  const arcs = state.plans ?? [];
  const rows = arcs.map((a) => {
    const shown = state.config?.autoRevealSpoilers || ui.revealedSpoilers.has(a.id);
    const id = esc(a.id);
    const button = (op, label, kind = "ghost") => `<button class="wc-btn ${kind} xs" data-action="arc_${op}" data-id="${id}" type="button">${label}</button>`;
    const done = a.beats.filter((b) => b.state !== "pending").length;
    const head = `<div class="wc-ledger-title">${a.status === "draft" ? "Draft" : done === a.beats.length ? "Finished" : "Active"} &middot; beat ${done} of ${a.beats.length}${shown ? `: ${esc(a.title)}` : ""}</div>`;
    const editor = shown ? `<input class="wc-input" id="wc-arc-title-${id}" data-draft value="${esc(a.title)}" maxlength="80" aria-label="Plan title" />
          <textarea class="wc-textarea" id="wc-arc-beats-${id}" data-draft aria-label="Beats, one per line">${esc(a.beats.map((b) => b.text).join(`
`))}</textarea>
          <div class="wc-mute">${a.beats.map((b, n) => `${n + 1}. ${b.state}`).join(" &middot; ")}</div>` : "";
    return `<div class="wc-ledger-row col">${head}${editor}
        <div class="wc-row">
          <button class="wc-btn ghost xs" data-action="know_reveal" data-id="${id}" type="button">${shown ? "Hide" : "Reveal"}</button>
          ${a.status === "draft" ? button("approve", "Approve", "primary") : done < a.beats.length ? button("planted", "Planted", "primary") + button("skipped", "Skip") : ""}
          ${done ? button("back", "Undo beat") : ""}
          ${shown ? button("save", "Save") : ""}
          ${button("remove", "Delete")}
        </div>
      </div>`;
  }).join("");
  return `<details class="wc-fold" data-section="plans"${ui.openSections.has("plans") ? " open" : ""}>
    <summary><span>Story plans (${arcs.filter((a) => a.status === "active").length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-mute">The narrator sees only the next beat of approved plans. Tap Planted once it has happened.</div>
      <div class="wc-row"><button class="wc-btn sm" data-action="arc_write" type="button">Draft 3 plans</button></div>
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No plans yet. Drafting uses the writer connection set in Settings.</div>`}
    </div>
  </details>`;
}
function renderGrowth(state, ui) {
  const notes = state.growth ?? [];
  const rows = notes.map((g) => {
    const shown = state.config?.autoRevealSpoilers || ui.revealedSpoilers.has(g.id);
    const id = esc(g.id);
    const button = (op, label, kind = "ghost") => `<button class="wc-btn ${kind} xs" data-action="grow_${op}" data-id="${id}" type="button">${label}</button>`;
    return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${esc(g.who)} &middot; ${g.status === "draft" ? "Draft" : "Active"}</div>
        ${shown ? `<textarea class="wc-textarea" id="wc-grow-note-${id}" data-draft maxlength="320" aria-label="Growth note">${esc(g.note)}</textarea>
          ${g.quotes.map((q) => `<div class="wc-mute">&ldquo;${esc(q)}&rdquo;</div>`).join("")}` : ""}
        <div class="wc-row">
          <button class="wc-btn ghost xs" data-action="know_reveal" data-id="${id}" type="button">${shown ? "Hide" : "Reveal"}</button>
          ${g.status === "draft" ? button("approve", "Approve", "primary") : ""}
          ${shown ? button("save", "Save") : ""}
          ${button("remove", "Delete")}
        </div>
      </div>`;
  }).join("");
  return `<details class="wc-fold" data-section="growth"${ui.openSections.has("growth") ? " open" : ""}>
    <summary><span>Character growth (${notes.filter((g) => g.status === "active").length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <div class="wc-mute">Approved notes reach the narrator while that character is present.</div>
      <div class="wc-row"><button class="wc-btn sm" data-action="grow_write" type="button">Review growth</button></div>
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No notes yet. Run this after a good stretch of story.</div>`}
    </div>
  </details>`;
}
function renderAutopilot(state, ui) {
  const log = state.autoLog ?? [];
  if (!log.length && !state.config?.features?.autopilot)
    return "";
  const rows = [...log].reverse().map((e) => {
    const what = e.kind === "plan" ? "Started a story plan" : e.kind === "beat" ? e.state === "planted" ? "Marked a beat planted" : "Skipped a stale beat" : e.kind === "growth" ? `Updated ${esc(e.who)}’s growth note` : e.kind === "knows" ? `Noted that ${e.name === "{{user}}" ? "you" : esc(e.name)} ${e.state === "knows" ? "learned" : "suspects"} a secret` : e.kind === "resolved" ? `Closed a ${e.itemKind}` : "Caught up lagging threads";
    return `<div class="wc-ledger-row"><span class="wc-mute">Turn ${esc(e.source.turn)} &middot; ${what}</span>
        <button class="wc-btn ghost xs" data-action="auto_undo" data-id="${esc(e.id)}" type="button">Undo</button></div>`;
  }).join("");
  return `<details class="wc-fold" data-section="autopilot"${ui.openSections.has("autopilot") ? " open" : ""}>
    <summary><span>Autopilot activity (${log.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">Nothing yet.</div>`}</div>
  </details>`;
}
function renderThreads(state, ui) {
  if (!state.rawCast.characters.length) {
    return `<div class="wc-tile wc-empty"><div class="wc-story">Nothing in the ledger yet</div><div class="wc-mute">They appear once the story has a cast.</div></div>`;
  }
  return `
    ${renderKnowledge(state, ui)}
    ${renderIntentions(state, ui)}
    ${renderAutopilot(state, ui)}
    ${renderPlans(state, ui)}
    ${renderGrowth(state, ui)}
    ${renderPromises(state, ui.openSections.has("promises") || !state.promises?.length, ui.openSections.has("promise_new"))}
    ${renderFraying(state, state.publicView.turn, ui.openSections.has("fraying"))}
    ${renderPages(state, ui)}
    ${renderCloth(state, ui.openSections.has("cloth"))}`;
}
function renderCast(state, ui) {
  const provisional = new Set(state.provisionalCastIds ?? []);
  const all = state.rawCast.characters.filter((c) => ui.showProvisional || !provisional.has(c.id));
  const hiddenProvCount = provisional.size;
  const presentCount = all.filter((c) => c.presence === "present").length;
  const offCount = all.filter((c) => c.presence === "offscreen").length;
  const pinCount = all.filter((c) => c.pinned).length;
  const addOpen = ui.openSections.has("cast_add") ? " open" : "";
  const dismissedDups = ui.dismissedDuplicateIds ?? new Set;
  const dupHints = (state.duplicateHints ?? []).filter((d) => !dismissedDups.has(d.id));
  const dupBannerHtml = dupHints.length ? `<div class="wc-tile warn-tile">
                  <div class="wc-ledger">
           ${dupHints.map((d) => `<div class="wc-ledger-row col">
                 <div class="wc-row-between">
                   <span class="wc-ledger-title">${esc(d.sourceName)} &rarr; ${esc(d.targetName)}</span>
                   <span class="wc-tag">${esc(d.reason)}</span>
                 </div>
                 <div class="wc-row">
                   <button class="wc-btn xs primary" data-action="merge_duplicate_hint" data-source="${esc(d.sourceId)}" data-target="${esc(d.targetId)}" type="button">Merge</button>
                   <button class="wc-btn ghost xs" data-action="dismiss_duplicate_hint" data-id="${esc(d.id)}" type="button">Not same</button>
                 </div>
               </div>`).join("")}
         </div>
       </div>` : "";
  return `
    <div class="wc-sticky-tools">
      <div class="wc-search-wrap">
        <span class="wc-search-ico">${ICONS.search}</span>
        <input class="wc-input" data-bind="castSearch" type="search" placeholder="Search cast, alias, role…" value="${esc(ui.castSearch)}" aria-label="Search cast" />
      </div>
      <div class="wc-tabs" role="tablist" aria-label="Filter cast">
        ${[
    ["all", "All", all.length],
    ["present", "Here", presentCount],
    ["offscreen", "Away", offCount],
    ["pinned", "Pinned", pinCount]
  ].map(([id, label, count]) => `<button class="wc-tab${ui.castFilter === id ? " active" : ""}" data-action="cast_filter" data-filter="${id}" type="button" aria-pressed="${ui.castFilter === id ? "true" : "false"}">${label} <span class="wc-tab-n">${count}</span></button>`).join("")}
      </div>
    </div>
    ${dupBannerHtml ? worldFold(ui, "cast_dups", "Possible Duplicates", dupBannerHtml, dupHints.length) : ""}
    <div class="wc-list-stack" data-list="cast">${renderCastList(state, ui)}</div>
      ${hiddenProvCount > 0 ? `<div class="wc-row-between">
               <span class="wc-mute">${hiddenProvCount} provisional mention${hiddenProvCount > 1 ? "s" : ""}</span>
               <button class="wc-link-btn" data-action="toggle_show_provisional" type="button">${ui.showProvisional ? "Hide" : "Show"}</button>
             </div>` : ""}
    <details class="wc-fold" data-section="cast_add"${addOpen}>
      <summary><span>${ICONS.plus} Add Character</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body">
        <div class="wc-grid-2-resp">
          <input class="wc-input" id="wc-add-npc-name" placeholder="Name" aria-label="Character name" />
          <input class="wc-input" id="wc-add-npc-role" placeholder="Role (optional)" aria-label="Character role" />
        </div>
        <button class="wc-btn primary sm" data-action="add_character" type="button">Add to Cast</button>
      </div>
    </details>
  `;
}
function worldFold(ui, id, title, body, count) {
  return `<details class="wc-fold" data-section="${id}"${ui.openSections.has(id.replaceAll("&amp;", "&")) ? " open" : ""}><summary><span>${title}${count ? ` <span class="wc-count">${count}</span>` : ""}</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">${body}</div></details>`;
}
function renderWorld(state, ui) {
  const w = state.rawWorld;
  const view = ui.worldView ?? "open";
  const pane = (id, html) => `<div class="wc-pane-stack" role="tabpanel"${view === id ? "" : " hidden"}>${html}</div>`;
  const dismissedRes = ui.dismissedResolvedIds ?? new Set;
  const resolvedSuggestions = (state.resolvedSuggestions ?? []).filter((s) => !dismissedRes.has(s.id));
  const resolvedBannerHtml = resolvedSuggestions.length ? `<div class="wc-tile warn-tile">
                  <div class="wc-ledger">
           ${resolvedSuggestions.map((s) => `<div class="wc-ledger-row col">
                 <div class="wc-row-between">
                   <span class="wc-ledger-title">${esc(s.label)}</span>
                   <span class="wc-tag">${esc(s.kind)}</span>
                 </div>
                 <span class="wc-mute">${esc(s.chapterLabel)}: &ldquo;${esc(s.evidence)}&rdquo;</span>
                 <div class="wc-row">
                   <button class="wc-btn xs primary" data-action="${s.kind === "timer" ? "set_timer_status" : "set_thread_status"}" data-id="${esc(s.targetId)}" data-status="resolved" type="button">Mark resolved</button>
                   <button class="wc-btn ghost xs" data-action="dismiss_resolved_suggestion" data-id="${esc(s.id)}" type="button">Dismiss</button>
                 </div>
               </div>`).join("")}
         </div>
       </div>` : "";
  const locks = [
    w.locks?.arc ? `<button class="wc-btn ghost xs" data-action="unlock_world_lock" data-key="arc" type="button" title="Arc is locked to your manual pick — tap to let Weft update it">${ICONS.lock} Arc locked</button>` : "",
    w.locks?.phase ? `<button class="wc-btn ghost xs" data-action="unlock_world_lock" data-key="phase" type="button" title="Scene phase is locked to your manual pick — tap to let Weft update it">${ICONS.lock} Scene locked</button>` : ""
  ].join("");
  const cloth = sceneCloth({
    clock: w.clock?.raw ?? null,
    minuteOfDay: w.clock?.minuteOfDay ?? null,
    place: w.place?.raw ?? "No location tracked",
    weather: w.weather ?? null,
    temperatureC: null,
    arc: w.arc,
    phase: w.phase ?? "Early Simmer",
    footer: locks ? `<div class="wc-row wc-locks">${locks}</div>` : "",
    setting: state.placeSetting,
    seasonal: state.config?.features?.seasonalSky
  });
  const headerStyle = w.place?.raw ? `<div class="wc-nowrap">
        <span class="wc-mute">Header for this place</span>
        <select class="wc-select" data-action="set_place_setting" aria-label="Header style for this place">
          ${[["", "Auto"], ["outdoor", "Outdoors"], ["indoor", "Indoors"], ["enclosed", "No sky"]].map(([v, label]) => `<option value="${v}"${(state.placeOverride ?? "") === v ? " selected" : ""}>${label}</option>`).join("")}
        </select>
      </div>` : "";
  const pulseHtml = (state.worldPulse?.length ?? 0) > 0 || state.lastWorldTick ? `<div class="wc-tile">
           ${sectionHead("World Pulse", `<span class="wc-tag ${state.config.features.worldTick ? "ok" : ""}">${state.config.features.worldTick ? state.lastWorldTick ? `turn ${esc(state.lastWorldTick.turn)}` : "Live" : "Off"}</span>`)}
           ${state.worldPulse && state.worldPulse.length ? `<div class="wc-ledger">
                    ${state.worldPulse.slice(0, 5).map((item) => `<div class="wc-ledger-row">
                          <div class="wc-ledger-main">
                            <span class="wc-ledger-title">${esc(item.label)} <span class="wc-tag ${item.urgent ? "warn" : ""}">${esc(item.kind === "timer_due" ? "Timer" : item.kind === "seed_ripe" ? `Seed ${item.staleTurns}t` : `Away ${item.staleTurns}t`)}</span></span>
                            <span class="wc-mute">${esc(item.summary)}</span>
                          </div>
                          <button class="wc-btn xs" data-action="quick_director_note" data-kind="${esc(item.actionKind)}" data-text="${esc(item.actionNote)}" type="button">${esc(item.actionLabel)}</button>
                        </div>`).join("")}
                  </div>` : `<div class="wc-mute">No offscreen ripples due right now.</div>`}
           ${state.lastWorldTick ? `<div class="wc-mute">Last tick turn ${esc(state.lastWorldTick.turn)}${state.lastWorldTick.npcLivesActive ? ", npc_lives" : ""}${state.lastWorldTick.timeskipTriggered ? ", skip" : ""}: ${esc(state.lastWorldTick.items.map((i) => i.label).join(", "))}</div>` : ""}
         </div>` : "";
  const threadRow = (t) => `<div class="wc-ledger-row wc-thread ${t.status !== "active" ? "tied" : t.activeInLatest ? "live" : "held"}">
                   <div class="wc-ledger-main">
                     <span class="wc-ledger-title">${esc(t.text)}</span>
                     ${t.status === "active" && !t.activeInLatest ? `<span class="wc-mute">held since turn ${esc(t.lastSeenTurn)}</span>` : ""}
                   </div>
                   <button class="wc-btn ghost xs" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                 </div>`;
  const timerRow = (t) => `<div class="wc-ledger-row">
                   <div class="wc-ledger-main">
                     <span class="wc-ledger-title">${esc(t.label)}</span>
                     ${t.detail ? `<span class="wc-mute">${esc(t.detail)}</span>` : ""}
                   </div>
                   <div class="wc-row wc-rigid">
                     <span class="wc-tag ${t.status === "active" ? t.remainingTurns !== null && t.remainingTurns <= 1 ? "danger" : "warn" : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)} left` : esc(t.status)}</span>
                     <button class="wc-btn ghost xs" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Done" : "Open"}</button>
                   </div>
                 </div>`;
  const seedRow = (s) => `<div class="wc-ledger-row">
                   <div class="wc-ledger-main">
                     <span class="wc-ledger-title">${esc(s.label)}</span>
                     ${s.detail ? `<span class="wc-mute">${esc(s.detail)}</span>` : ""}
                   </div>
                   <span class="wc-tag">${s.ageTurns !== null ? `seed, ${esc(s.ageTurns)} old` : "seed"}</span>
                 </div>`;
  const ledger = (rows) => `<div class="wc-ledger">${rows.join("")}</div>`;
  const liveThreads = w.threads.filter((t) => t.status === "active");
  const doneThreads = w.threads.filter((t) => t.status !== "active");
  const liveTimers = w.timers.filter((t) => t.status === "active");
  const doneTimers = w.timers.filter((t) => t.status !== "active");
  const threadsHtml = `<div class="wc-tile">
    ${sectionHead("Plot Threads", state.laggingCount > 0 && state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="catchup_threads" type="button">Catch-Up (${state.laggingCount})</button>` : "")}
    ${liveThreads.length ? ledger(liveThreads.map(threadRow)) : `<div class="wc-mute">No open threads.</div>`}
  </div>
  ${worldFold(ui, "world_add_thread", "+ Add thread", `    <div class="wc-nowrap">
      <input class="wc-input" id="wc-add-thread-text" placeholder="Add plot thread…" aria-label="New thread" />
      <button class="wc-btn" data-action="add_thread" type="button">Add</button>
    </div>`)}
  ${doneThreads.length ? worldFold(ui, "world_done_threads", "Resolved threads", ledger(doneThreads.map(threadRow)), doneThreads.length) : ""}`;
  const timersHtml = `<div class="wc-tile">
    ${sectionHead("Timers")}
    ${liveTimers.length ? ledger(liveTimers.map(timerRow)) : `<div class="wc-mute">No running timers.</div>`}
  </div>
  ${worldFold(ui, "world_add_timer", "+ Add timer", `    <div class="wc-nowrap">
      <input class="wc-input" id="wc-add-timer-label" placeholder="Timer label…" aria-label="Timer label" />
      <input class="wc-input wc-turns" id="wc-add-timer-turns" type="number" min="0" placeholder="Turns" aria-label="Turns remaining" />
      <button class="wc-btn" data-action="add_timer" type="button">Add</button>
    </div>`)}
  ${w.seeds.length ? worldFold(ui, "world_seeds", "Seeds", `${w.seeds.filter((s) => s.status === "active").length >= 2 && state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="tidy_memory" data-scope="seeds" type="button">Tidy</button>` : ""}${ledger(w.seeds.map(seedRow))}`, w.seeds.length) : ""}
  ${doneTimers.length ? worldFold(ui, "world_done_timers", "Finished timers", ledger(doneTimers.map(timerRow)), doneTimers.length) : ""}`;
  const chronicleHtml = state.meterHistory && state.meterHistory.length ? `<div class="wc-tile">
         ${sectionHead("Relationship Chronicle", state.previouslyOn ? `<button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Recap</button>` : "")}
         <div class="wc-ledger">
           ${state.meterHistory.slice(0, 14).map((entry) => {
    const positive = entry.delta !== null && entry.delta > 0;
    const negative = entry.delta !== null && entry.delta < 0;
    const cls = positive ? "ok" : negative ? "danger" : "";
    const deltaLabel = entry.delta === null ? `= ${entry.after}` : `${entry.delta > 0 ? "+" : ""}${entry.delta} → ${entry.after}`;
    return `<div class="wc-ledger-row">
                 <div class="wc-ledger-main">
                   <span class="wc-ledger-title">${esc(entry.characterName)}, <span style="text-transform:capitalize">${esc(entry.meter)}</span>${entry.milestone ? ` <span class="wc-tag accent">Milestone</span>` : ""}</span>
                   <span class="wc-mute">turn ${esc(entry.turn)}, ${esc(entry.source)}${entry.stageChanged ? `, now ${esc(entry.stage)}` : ""}</span>
                 </div>
                 <span class="wc-tag ${cls}">${esc(deltaLabel)}</span>
               </div>`;
  }).join("")}
         </div>
       </div>` : "";
  const timelineHtml = w.timeline.length ? `<div class="wc-tile">
         ${sectionHead("Timeline")}
         <div class="wc-timeline">
           ${[...w.timeline].reverse().slice(0, 15).map((e) => `<div class="wc-tl-item ${e.kind === "timeskip" ? "timeskip" : ""}">
             <div class="wc-row-between"><span class="wc-ledger-title">${esc(e.place ?? e.kind)}</span><span class="wc-mute">${esc(e.clockText ?? "")}</span></div>
             ${e.summary ? `<div class="wc-subtle">${esc(e.summary)}</div>` : ""}
             <div class="wc-mute">turn ${esc(e.turn)}, ${esc(e.kind)}${e.elapsedMinutes !== null ? `, +${esc(e.elapsedMinutes)} min` : ""}</div>
           </div>`).join("")}
         </div>
       </div>` : "";
  const setSceneHtml = `
    <div class="wc-tile">
      ${sectionHead("Timeskip", `<span class="wc-mute">goes to your composer</span>`)}
      <div class="wc-chip-row wrap">
        ${["15 minutes", "1 hour", "3 hours", "next morning", "next day"].map((span) => `<button class="wc-chip" data-action="preset_timeskip" data-span="${span}" type="button">+ ${span}</button>`).join("")}
      </div>
      <div class="wc-grid-2-resp">
        <input class="wc-input" data-bind="timeskipSpan" placeholder="Span, e.g. 2 hours" value="${esc(ui.timeskipSpan)}" aria-label="Timeskip duration" />
        <input class="wc-input" data-bind="timeskipActivity" placeholder="Activity (optional)" value="${esc(ui.timeskipActivity)}" aria-label="Timeskip activity" />
      </div>
      <button class="wc-btn" data-action="insert_timeskip" type="button">Insert [Skip: …]</button>
    </div>
    ${worldFold(ui, "world_phase", "Scene phase", `
      <div class="wc-chip-row wrap">
        ${PHASES.map((p) => `<button class="wc-chip${w.phase === p ? " active" : ""}" data-action="set_world_phase_btn" data-phase="${p}" type="button">${p}</button>`).join("")}
      </div>
      <div class="wc-mute">Tap a knot on the thread above to move the story arc.</div>`)}
    ${worldFold(ui, "world_edit", "Edit Clock, Place &amp; Weather", `
      <input class="wc-input" id="wc-edit-clock" placeholder="Monday, 14 Oct, 19:30" value="${esc(w.clock?.raw ?? "")}" aria-label="Scene clock" />
      <input class="wc-input" id="wc-edit-place" placeholder="Marine Drive | Rainy pier" value="${esc(w.place?.raw ?? "")}" aria-label="Scene location" />
      <input class="wc-input" id="wc-edit-weather" placeholder="Light mist, 24°C" value="${esc(w.weather ?? "")}" aria-label="Scene weather" />
      <button class="wc-btn primary" data-action="save_world_scene" type="button">Save &amp; Lock</button>`)}
  `;
  return `
    ${cloth}
    ${headerStyle}
    ${segmented("world_view", "World views", view, [
    { id: "open", label: "Threads", count: liveThreads.length },
    { id: "timers", label: "Timers", count: liveTimers.length },
    { id: "history", label: "History" },
    { id: "set", label: "Scene" }
  ])}
    ${pane("open", `${resolvedBannerHtml ? worldFold(ui, "world_resolved", "Looks Resolved in LumiBooks", resolvedBannerHtml, resolvedSuggestions.length) : ""}${threadsHtml}`)}
    ${pane("timers", `${timersHtml}${pulseHtml ? worldFold(ui, "world_pulse", "World Pulse", pulseHtml, state.worldPulse?.length) : ""}`)}
    ${pane("history", chronicleHtml || timelineHtml ? `${timelineHtml}${chronicleHtml ? worldFold(ui, "world_chronicle", "Relationship Chronicle", chronicleHtml) : ""}` : `<div class="wc-tile wc-empty"><div class="wc-story">Nothing woven yet</div><div class="wc-mute">Scenes and relationship shifts collect here as you play.</div></div>`)}
    ${pane("set", setSceneHtml)}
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
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">Inventory</span>${r.cash ? `<span class="wc-mono" style="color:var(--wc-ok)">${esc(r.cash.raw)}</span>` : `<span class="wc-mono wc-mute">${items.length}</span>`}</div>
        ${items.length ? `<div class="wc-ledger">${items.map((i) => `<div class="wc-ledger-row"><span class="wc-ledger-title">${esc(i.name)}${i.quantity && i.quantity > 1 ? ` <span class="wc-mono wc-mute">×${esc(i.quantity)}</span>` : ""}</span><span class="wc-tag ${rarityClass(i.rarity)}">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("")}</div>` : `<div class="wc-mute">No bag items tracked yet.</div>`}
      </div>
      <details class="wc-fold" data-section="cx_disc"${ui.openSections.has("cx_disc") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Discoveries</span><span class="wc-mono wc-mute">${discs.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        ${discs.length ? `<div class="wc-ledger">${discs.map((d) => `<div class="wc-ledger-row wc-lazy"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(d.name)}</span>${d.description ? `<span class="wc-mute">${esc(d.description)}</span>` : ""}</div><span class="wc-tag">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>`).join("")}</div>` : `<div class="wc-mute">No item cards discovered yet.</div>`}</div></details>
    `;
  }
  if (ui.codexTab === "quests") {
    const quests = r.quests.filter((qu) => !q || qu.title.toLowerCase().includes(q));
    return quests.length ? quests.map((qu) => `<details class="wc-fold" data-section="quest_${esc(qu.title)}"${ui.openSections.has(`quest_${qu.title}`) ? " open" : ""}><summary><span class="wc-row"><span class="wc-title">${esc(qu.title)}</span><span class="wc-tag ${qu.status === "done" ? "ok" : qu.status === "failed" ? "danger" : "accent"}">${esc(qu.status ?? "active")}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
              <div class="wc-stack" style="gap:4px">
                ${qu.objectives.map((o) => `<div class="wc-subtle" style="display:flex;gap:7px;align-items:flex-start"><span class="wc-mono" style="color:${o.completed ? "var(--wc-ok)" : "var(--wc-text-mute)"}">${o.completed ? "✓" : "○"}</span><span>${esc(o.text)}${o.deadline ? ` <span class="wc-tag warn">by ${esc(o.deadline)}</span>` : ""}</span></div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-mute"><strong style="color:var(--wc-ok)">Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-mute"><strong style="color:var(--wc-danger)">Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}</div></details>`).join("") : `<div class="wc-tile wc-empty">No quests tracked yet.</div>`;
  }
  if (ui.codexTab === "rpg") {
    return `
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">${esc(r.name ?? "Attributes")}</span><span class="wc-tag accent">Pts ${esc(r.points ?? 0)}</span></div>
        <div class="wc-grid-3">
          ${["str", "dex", "int", "cha", "con", "wis"].map((k) => {
      const v = r.stats[k];
      const mod = v !== null ? attributeModifier(v) : null;
      return `<div class="wc-stat-box"><div class="wc-stat-label">${k}</div><div class="wc-stat-val">${esc(v ?? "—")}</div><div class="wc-stat-sub">${mod !== null ? `${mod >= 0 ? "+" : ""}${mod}` : "—"}</div></div>`;
    }).join("")}
        </div>
        ${r.effects.length ? `<div class="wc-row">${r.effects.map((e) => `<span class="wc-tag warn">${esc(e.name)}${e.durationMinutes !== null ? ` · ${esc(e.durationMinutes)}m` : ""}</span>`).join("")}</div>` : ""}
      </div>
      <details class="wc-fold" data-section="cx_gear"${ui.openSections.has("cx_gear") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Equipment &amp; Skills</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-ledger">
          <div class="wc-ledger-row"><span class="wc-mute">Weapons</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.weapons.map((w) => w.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Armor</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.armor.map((a) => a.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Accessories</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.accessories.map((a) => a.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Skills</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.skills.join(", ") || "—")}</span></div>
        </div></div></details>
      <details class="wc-fold" data-section="cx_dice"${ui.openSections.has("cx_dice") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Dice History</span><span class="wc-mono wc-mute">${r.diceHistory.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        ${r.diceHistory.length ? `<div class="wc-ledger">${[...r.diceHistory].reverse().slice(0, 15).map((d) => `<div class="wc-ledger-row wc-lazy"><div class="wc-ledger-main"><span class="wc-ledger-title">T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</span><span class="wc-mute">${esc(d.action ?? "")}${d.dc !== null ? ` vs DC ${esc(d.dc)}` : ""}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</span></div><span class="wc-tag ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : d.natural === "fumble" ? "danger" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? d.modifier >= 0 ? `+${d.modifier}` : d.modifier : ""} = ${esc(d.total ?? "?")}</span></div>`).join("")}</div>` : `<div class="wc-mute">No dice rolls recorded yet.</div>`}</div></details>
    `;
  }
  if (ui.codexTab === "lore") {
    const lore = cx.lore.filter((l) => !q || l.key.includes(q) || (l.definition ?? "").toLowerCase().includes(q));
    const parsedCodex = (state.worldBookCatalog?.parsedCodex ?? []).filter((e) => !q || e.title.toLowerCase().includes(q) || (e.summary ?? "").toLowerCase().includes(q) || e.facts.some((f) => f.value.toLowerCase().includes(q)));
    const weftLoreHtml = lore.length ? `<div class="wc-tile">
          ${cx.lore.length >= 2 && state.capabilities.generation ? `<div class="wc-head"><span class="wc-eyebrow">Lore Glossary</span><button class="wc-btn ghost xs" data-action="tidy_memory" data-scope="lore" type="button">Tidy Duplicates</button></div>` : ""}
          <div class="wc-ledger">${lore.map((l, i) => `<div class="wc-ledger-row${i >= 6 ? " wc-lazy" : ""}">
              <div class="wc-ledger-main">
                <span class="wc-ledger-title">${esc(l.term)}</span>
                <span class="wc-subtle">${esc(l.definition ?? "Mentioned without definition.")}</span>
                ${l.alternatives.length ? `<span class="wc-mute">Also: ${esc(l.alternatives.join(" | "))}</span>` : ""}
              </div>
              <span class="wc-mono wc-mute">${esc(l.mentions)}×</span>
            </div>`).join("")}</div></div>` : "";
    const lumiCodexHtml = parsedCodex.length ? `<details class="wc-fold" data-section="cx_lumi"${ui.openSections.has("cx_lumi") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">From LumiBooks Codex</span>
            <span class="wc-tag ok">${esc(parsedCodex.length)} read-only</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
          <div class="wc-ledger">${parsedCodex.map((entry) => {
      const revealed = ui.revealedSpoilers.has(`wb_codex_${entry.id}`);
      const visibleFacts = entry.facts.filter((f) => !f.spoiler || revealed);
      const hiddenCount = entry.facts.filter((f) => f.spoiler).length;
      return `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px">
                <div class="wc-row-between">
                  <span class="wc-ledger-title">${esc(entry.title)}</span>
                  <span class="wc-tag">${esc(entry.category)}</span>
                </div>
                ${entry.summary ? `<span class="wc-subtle">${esc(entry.summary)}</span>` : ""}
                ${visibleFacts.map((f) => `<div class="wc-mono wc-mute"><strong style="color:var(--wc-text-dim)">${esc(f.label)}:</strong> ${esc(f.value)}</div>`).join("")}
                ${hiddenCount > 0 && !revealed ? `<button class="wc-link-btn" style="align-self:flex-start" data-action="toggle_spoiler" data-id="wb_codex_${esc(entry.id)}" type="button">Reveal ${hiddenCount} secret field${hiddenCount === 1 ? "" : "s"}</button>` : ""}
              </div>`;
    }).join("")}</div></div></details>` : "";
    return weftLoreHtml || lumiCodexHtml ? `${weftLoreHtml}${lumiCodexHtml}` : `<div class="wc-tile wc-empty">No lore entries yet.</div>`;
  }
  if (ui.codexTab === "docs") {
    const docs = cx.documents.filter((d) => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter((a) => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    if (!docs.length && !arts.length)
      return `<div class="wc-tile wc-empty">No documents or artifacts archived yet.</div>`;
    return [
      ...docs.map((d) => `<details class="wc-fold" data-section="doc_${esc(d.title ?? d.kind)}"${ui.openSections.has(`doc_${d.title ?? d.kind}`) ? " open" : ""}><summary><span class="wc-row"><span class="wc-title">${esc(d.title ?? d.kind)}</span><span class="wc-tag accent">${esc(d.kind)}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body"><pre class="wc-pre">${esc(d.content)}</pre></div></details>`),
      ...arts.map((a) => `<details class="wc-fold" data-section="art_${esc(a.title ?? a.kind)}"${ui.openSections.has(`art_${a.title ?? a.kind}`) ? " open" : ""}><summary><span class="wc-row"><span class="wc-title">${esc(a.title ?? a.kind)}</span><span class="wc-tag">${esc(a.kind)}${a.containsMarkup ? " · inert" : ""}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">${a.sender ? `<div class="wc-mute">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div></details>`)
    ].join("");
  }
  return `
    <details class="wc-fold" data-section="cx_phone"${ui.openSections.has("cx_phone") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Phone Threads</span><span class="wc-mono wc-mute">${cm.phoneThreads.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
      ${cm.phoneThreads.length ? `<div class="wc-ledger">${cm.phoneThreads.map((t) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px"><div class="wc-row-between"><span class="wc-ledger-title">${esc(t.contact)}</span><span class="wc-mono wc-mute">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</span></div>${t.messages.slice(-4).map((m) => `<div class="wc-subtle"><span class="wc-mono wc-mute">${esc(m.direction)} ${esc(m.time ?? "")}</span> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-mute">No phone messages archived.</div>`}</div></details>
    <details class="wc-fold" data-section="cx_discord"${ui.openSections.has("cx_discord") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Discord</span><span class="wc-mono wc-mute">${cm.discordChannels.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
      ${cm.discordChannels.length ? `<div class="wc-ledger">${cm.discordChannels.map((ch) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px"><div class="wc-row-between"><span class="wc-ledger-title">#${esc(ch.name)}</span><span class="wc-mono wc-mute">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} on` : ""}</span></div>${ch.messages.slice(-4).map((m) => `<div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-mute">No Discord channels archived.</div>`}</div></details>
    <details class="wc-fold" data-section="cx_twitter"${ui.openSections.has("cx_twitter") ? " open" : ""}><summary><span class="wc-row"><span class="wc-eyebrow">Twitter</span><span class="wc-mono wc-mute">${cm.twitterPosts.length}</span></span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
      ${cm.twitterPosts.length ? `<div class="wc-ledger">${cm.twitterPosts.map((p) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:3px"><div class="wc-ledger-title">${esc(p.author ?? "")} <span class="wc-mono wc-mute">${esc(p.handle ?? "")}</span></div><div class="wc-subtle" style="color:var(--wc-text)">${esc(p.text)}</div><div class="wc-mono wc-mute">${esc(p.metrics ?? "")} · ${p.replies.length} replies</div></div>`).join("")}</div>` : `<div class="wc-mute">No Twitter posts archived.</div>`}</div></details>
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
      <div class="wc-tabs" role="tablist" aria-label="Codex sections">
        ${subTabs.map((t) => `<button class="wc-tab${ui.codexTab === t.id ? " active" : ""}" data-action="codex_tab" data-sub="${t.id}" type="button" aria-selected="${ui.codexTab === t.id ? "true" : "false"}">${t.label}${counts[t.id] > 0 ? ` <span class="wc-tab-n">${counts[t.id]}</span>` : ""}</button>`).join("")}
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
    return `<div class="wc-group-row"><span class="wc-mute">${state.preset.presetId ? "No matching variables." : "Link a Weft preset in Lumiverse to edit variables live."}</span></div>`;
  }
  return `<div class="wc-group-row" style="min-height:30px;padding:7px 14px;background:var(--wc-surface-alt)"><span class="wc-mono wc-mute">Showing ${presetVars.length} of ${total}</span></div>${presetVars.map((v) => renderPresetVarControl(v)).join("")}`;
}
function renderMore(state, ui) {
  const cfg = state.config;
  const tab = ui.settingsTab ?? "ai";
  const open = (id) => ui.openSections.has(id) ? " open" : "";
  const busy = (id) => ui.busyActions.has(id) ? ` disabled aria-busy="true"` : "";
  const isRealChat = state.chatId !== "__preview__";
  const hiddenSet = new Set(cfg.homeLayout.hidden);
  const conflictCount = state.conflicts.conflicts.filter((c) => c.severity === "conflict").length;
  const navTabs = [
    { id: "ai", label: "AI" },
    { id: "preset", label: "Preset", count: conflictCount || undefined },
    { id: "look", label: "Look" },
    { id: "system", label: "System" },
    { id: "guide", label: "Guide" }
  ];
  const profileChoices = [
    ["deterministic", "Off"],
    ["fast", "Fast"],
    ["balanced", "Balanced"],
    ["thorough", "Deep"]
  ];
  let content = "";
  if (tab === "ai") {
    const connBadge = state.lastError ? `<span class="wc-tag danger">err</span>` : cfg.decisionProfile === "deterministic" ? `<span class="wc-mono wc-mute">Off</span>` : `<span class="wc-tag ok">${esc(cfg.decisionProfile[0].toUpperCase() + cfg.decisionProfile.slice(1))}</span>`;
    const wbIds = cfg.worldBookContext?.mode === "manual" ? cfg.worldBookContext.bookIds.length : state.worldBookCatalog?.autoDetectedIds?.length ?? 0;
    const memSummary = cfg.worldBookContext?.enabled && wbIds > 0 ? `${wbIds} book${wbIds === 1 ? "" : "s"}` : cfg.features.memoryRecall ? cfg.memoryRecallMode === "state_only" ? "state" : "full" : "off";
    const guardSummary = !cfg.features.slopTelemetry ? "off" : cfg.features.lengthGuardrail === false ? "no length" : "on";
    const connOpen = ui.openSections.has("more_intelligence") || Boolean(state.lastError) ? " open" : "";
    const deliveryShort = cfg.promptDelivery.delivery === "macros" ? "macro" : `${cfg.promptDelivery.placement.role === "assistant" ? "asst" : cfg.promptDelivery.placement.role === "user" ? "user" : "sys"} · ${cfg.promptDelivery.placement.position === "pre_history" ? "pre" : cfg.promptDelivery.placement.position === "prompt_end" ? "end" : cfg.promptDelivery.placement.position === "in_history" ? `d${cfg.promptDelivery.placement.depth}` : "post"}`;
    content = `
      <details class="wc-fold" data-section="more_intelligence"${connOpen}>
        <summary><span>Connection &amp; Mode</span><span class="wc-row" style="gap:6px">${connBadge}<span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:10px;gap:10px">
          <div class="wc-seg-pills" role="group" aria-label="Decision profile">
            ${profileChoices.map(([id, label]) => `<button class="wc-seg-pill${cfg.decisionProfile === id ? " active" : ""}" data-action="set_decision_profile_btn" data-value="${id}" type="button" aria-pressed="${cfg.decisionProfile === id ? "true" : "false"}">${label}</button>`).join("")}
          </div>
          <div class="wc-group-row-sub">${cfg.decisionProfile === "deterministic" ? "Zero AI calls — pure deterministic tracking & recall." : cfg.decisionProfile === "fast" ? "Quick pre/post turns without semantic quality audits." : cfg.decisionProfile === "balanced" ? "Recommended — routing, recall focus, meters & audits." : "Highest timeout budgets for slower reasoning models."}</div>
          <div class="wc-group">
            ${renderDecisionSetup(state, ui)}
          </div>
        </div>
      </details>

      <details class="wc-fold" data-section="more_memory"${open("more_memory")}>
        <summary><span>Memory &amp; Context</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute">${esc(memSummary)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px;gap:8px">
          <div class="wc-group">
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Autopilot</span>
                <span class="wc-group-row-sub">Handles plans, growth, secrets and lagging threads, with Undo in the Ledger</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="autopilot"${cfg.features.autopilot ? " checked" : ""} aria-label="Toggle Autopilot" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Seasonal sky</span>
                <span class="wc-group-row-sub">Sunrise and sunset follow the story month (northern hemisphere)</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="seasonalSky"${cfg.features.seasonalSky ? " checked" : ""} aria-label="Toggle seasonal sky" />
            </div>
            <div class="wc-group-row col" style="gap:8px">
              <div class="wc-row-between">
                <div class="wc-group-row-main">
                  <span class="wc-group-row-title">Contextual Memory Recall</span>
                  <span class="wc-group-row-sub">Auto-deduped vs recent chat &amp; World Info</span>
                </div>
                <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="memoryRecall"${cfg.features.memoryRecall ? " checked" : ""} aria-label="Toggle Contextual Memory Recall" />
              </div>
              ${cfg.features.memoryRecall ? `<div class="wc-seg-pills" role="group" aria-label="Memory recall mode">
                       <button class="wc-seg-pill${cfg.memoryRecallMode === "full" ? " active" : ""}" data-action="set_recall_mode_btn" data-value="full" type="button">Full (Codex off)</button>
                       <button class="wc-seg-pill${cfg.memoryRecallMode === "state_only" ? " active" : ""}" data-action="set_recall_mode_btn" data-value="state_only" type="button">State only (Codex on)</button>
                     </div>` : ""}
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Private NPC Secrets</span>
                <span class="wc-group-row-sub">Keep unrevealed secrets consistent in recall</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_recall_secrets"${cfg.memoryRecallIncludeSecrets ? " checked" : ""}${cfg.features.memoryRecall ? "" : " disabled"} aria-label="Include unrevealed NPC secrets in recall" />
            </div>
          </div>

          ${renderWorldBookSettings(state, ui)}
          ${renderCortexSettings(state, ui)}

          <details class="wc-fold" data-section="more_recall_log"${open("more_recall_log")}>
            <summary><span>Recall Retrieval Log</span><span class="wc-row"><span class="wc-mono wc-mute">${state.recallLog.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
            <div class="wc-fold-body" style="padding-top:8px">
              ${state.recallLog.length ? state.recallLog.slice(0, 10).map((entry) => `<details class="wc-recall-run">
                          <summary>
                            <span class="wc-mono" style="color:var(--wc-text)">T${esc(entry.turn)} · ${esc(entry.mode)}</span>
                            <span class="wc-row" style="gap:4px"><span class="wc-tag ok">${esc(entry.includedCount)} in</span>${entry.skippedCount ? `<span class="wc-tag">${esc(entry.skippedCount)} skip</span>` : ""}<span class="wc-mono wc-mute">${esc(entry.totalChars)}ch</span></span>
                          </summary>
                          <div class="wc-ledger" style="margin-top:6px">
                            ${entry.entries.length ? entry.entries.map((r) => `<div class="wc-ledger-row">
                                      <div class="wc-ledger-main">
                                        <span class="wc-ledger-title">${esc(r.label)}</span>
                                        <span class="wc-mono wc-mute">${esc(r.kind)} · s${esc(r.score)} · ${esc(r.chars)}ch</span>
                                      </div>
                                      <span class="wc-tag ${r.status === "included" ? "ok" : ""}">${esc(r.reason.replace(/_/g, " "))}</span>
                                    </div>`).join("") : `<div class="wc-mute">No recall candidates scored on this turn.</div>`}
                          </div>
                        </details>`).join("") : `<div class="wc-mute">No recall retrievals recorded yet.</div>`}
            </div>
          </details>
        </div>
      </details>

      <details class="wc-fold" data-section="more_guardrails"${open("more_guardrails")}>
        <summary><span>Guardrails &amp; Pacing</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute">${esc(guardSummary)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px;gap:8px">
          <div class="wc-group">
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Quality Guardrails</span>
                <span class="wc-group-row-sub">Flag clich&eacute;s, repetition, echoes &amp; length</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="slopTelemetry"${cfg.features.slopTelemetry ? " checked" : ""} aria-label="Toggle Quality Guardrails" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Length Warnings</span>
                <span class="wc-group-row-sub">Alert when replies exceed reply_length cap</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="lengthGuardrail"${cfg.features.lengthGuardrail !== false ? " checked" : ""}${cfg.features.slopTelemetry ? "" : " disabled"} aria-label="Toggle Length Warnings" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Auto-Correct Replies</span>
                <span class="wc-group-row-sub">Send fixes for flagged mistakes with your next turn</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="autoCorrect"${cfg.features.autoCorrect ? " checked" : ""} aria-label="Toggle automatic reply correction" />
            </div>
            <div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">Offscreen World Tick</span>
                <span class="wc-group-row-sub">Subtle ripples for due timers, seeds &amp; away cast</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_feature" data-key="worldTick"${cfg.features.worldTick ? " checked" : ""} aria-label="Toggle Living Offscreen and World Tick" />
            </div>
          </div>

          <details class="wc-fold" data-section="more_surprise"${open("more_surprise")}>
            <summary><span>Surprise Beat Sources</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
            <div class="wc-fold-body" style="padding-top:10px">
              <div class="wc-row">
                ${SURPRISE_SOURCE_KEYS.map((k) => `<button class="wc-chip${cfg.surpriseSources[k] ? " active" : ""}" data-action="toggle_surprise_source" data-key="${k}" type="button">${k}</button>`).join("")}
              </div>
            </div>
          </details>
        </div>
      </details>

      <details class="wc-fold" data-section="more_advanced"${open("more_advanced")}>
        <summary><span>Advanced</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute" style="white-space:nowrap">${esc(deliveryShort)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px;gap:8px">
          <details class="wc-fold" data-section="more_prompt_delivery"${open("more_prompt_delivery")}>
            <summary><span>Prompt Delivery</span><span class="wc-row" style="gap:6px"><span class="wc-mono wc-mute" style="white-space:nowrap">${esc(deliveryShort)}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
            <div class="wc-fold-body" style="padding-top:10px;display:flex;flex-direction:column;gap:10px">
              <div class="wc-seg-pills" role="group" aria-label="Prompt delivery mode">
                <button class="wc-seg-pill${cfg.promptDelivery.delivery === "injection" ? " active" : ""}" data-action="set_prompt_delivery_mode" data-value="injection" type="button">Auto Inject</button>
                <button class="wc-seg-pill${cfg.promptDelivery.delivery === "macros" ? " active" : ""}" data-action="set_prompt_delivery_mode" data-value="macros" type="button">Macro Mode</button>
              </div>
              ${cfg.promptDelivery.delivery === "macros" ? `<div class="wc-macro-box">
                       <div class="wc-row-between">
                         <span class="wc-mono" style="color:var(--wc-accent-text)">{{weft_director}}</span>
                         <button class="wc-btn xs" data-action="copy_director_macro" type="button">${ICONS.copy} Copy</button>
                       </div>
                       <div class="wc-group-row-sub">Place once in your preset (v1.4.3 already has it). The director block is written into that spot; without it, nothing is sent.</div>
                     </div>` : `<div class="wc-stack-sm">
                       <div class="wc-row-between">
                         <span class="wc-group-row-sub">Role</span>
                         <div class="wc-seg-pills" style="width:auto" role="group" aria-label="Prompt injection role">
                           ${["system", "user", "assistant"].map((r) => `<button class="wc-seg-pill${cfg.promptDelivery.placement.role === r ? " active" : ""}" style="padding:3px 9px" data-action="set_prompt_role" data-value="${r}" type="button">${r}</button>`).join("")}
                         </div>
                       </div>
                       <div class="wc-row-between" style="gap:8px">
                         <span class="wc-group-row-sub">Position</span>
                         <select class="wc-select" style="width:auto;min-width:150px;min-height:34px;padding:4px 8px" data-action="set_prompt_position" aria-label="Prompt injection position">
                           <option value="post_history"${cfg.promptDelivery.placement.position === "post_history" ? " selected" : ""}>After chat history</option>
                           <option value="pre_history"${cfg.promptDelivery.placement.position === "pre_history" ? " selected" : ""}>Before chat history</option>
                           <option value="in_history"${cfg.promptDelivery.placement.position === "in_history" ? " selected" : ""}>At history depth</option>
                           <option value="prompt_end"${cfg.promptDelivery.placement.position === "prompt_end" ? " selected" : ""}>After full prompt</option>
                         </select>
                       </div>
                       ${cfg.promptDelivery.placement.position === "in_history" ? `<div class="wc-row-between" style="gap:8px">
                                <span class="wc-group-row-sub">Depth (turns from end)</span>
                                <input class="wc-input" style="width:76px;min-height:34px;text-align:center" type="number" min="0" max="100" value="${esc(cfg.promptDelivery.placement.depth)}" data-action="set_prompt_depth" aria-label="History insertion depth" />
                              </div>` : ""}
                     </div>`}
              <button class="wc-btn sm" data-action="preview_prompt" type="button"${busy("preview_prompt")}>${ICONS.eye} Review Exact Block</button>
              ${ui.promptPreview ? `<div class="wc-preview-box">
                       <div class="wc-row-between">
                         <span class="wc-mono wc-mute">${esc(ui.promptPreview.delivery === "macros" ? ui.promptPreview.macro : formatPromptPlacementLabel(ui.promptPreview.placement))}</span>
                         <span class="wc-tag">${esc(ui.promptPreview.chars)} ch · ~${esc(ui.promptPreview.approxTokens)} tok</span>
                       </div>
                       ${ui.promptPreview.sections.length ? `<div class="wc-row" style="gap:4px;flex-wrap:wrap">${ui.promptPreview.sections.map((s) => `<span class="wc-tag${s.conditional ? " warn" : ""}">${esc(s.name)}</span>`).join("")}</div>` : ""}
                       <pre class="wc-pre">${esc(ui.promptPreview.text || "(Block is empty right now — no active scene state, queue, or recall items.)")}</pre>
                       ${ui.promptPreview.notes.length ? `<div class="wc-group-row-sub">${ui.promptPreview.notes.map((n) => esc(n)).join(" · ")}</div>` : ""}
                     </div>` : ""}
            </div>
          </details>

          <details class="wc-fold" data-section="more_dec_log"${open("more_dec_log")}>
            <summary><span>Recent Decision Log</span><span class="wc-row"><span class="wc-mono wc-mute">${state.decisionLog.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
            <div class="wc-fold-body">
              <div class="wc-ledger">
                ${state.decisionLog.slice(0, 8).map((d) => `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-mono" style="color:${d.ok ? "var(--wc-text)" : "var(--wc-danger)"}">T${esc(d.turn)} · ${esc(d.phase)}${d.errorCode ? ` · ${esc(d.errorCode)}` : ""}</span><span class="${d.ok ? "wc-mute" : "wc-subtle"}" style="${d.ok ? "" : "color:var(--wc-danger)"}">${esc(d.summary)}</span></div><span class="wc-tag ${d.ok ? "ok" : "danger"}">${esc(d.durationMs)}ms</span></div>`).join("") || `<div class="wc-mute">No Decision calls logged yet.</div>`}
              </div>
            </div>
          </details>
        </div>
      </details>
    `;
  } else if (tab === "preset") {
    content = `
      <div class="wc-group">
        <div class="wc-group-row">
          <div class="wc-group-row-main">
            <span class="wc-group-row-title">${esc(state.preset.presetName ?? "No active preset detected")}</span>
            <span class="wc-mono wc-mute">${state.preset.presetId ? `${esc(state.preset.source)} · r${esc(state.preset.cacheRevision ?? 0)} · ${state.preset.variables.length} vars` : esc(presetErrorHint(state.preset.error))}</span>
          </div>
          <button class="wc-btn sm" data-action="refresh_state" type="button">${ICONS.refresh} Sync</button>
        </div>
      </div>

      ${state.conflicts.conflicts.length ? `<div class="wc-group-wrap">
               <span class="wc-group-label">Checks &amp; Conflicts</span>
               <div class="wc-group">
                 ${state.conflicts.conflicts.map((c) => `<div class="wc-group-row col" style="gap:5px">
                       <div class="wc-row-between">
                         <strong style="font-size:0.8rem">${esc(c.title)}</strong>
                         <span class="wc-tag ${c.severity === "conflict" ? "danger" : c.severity === "warning" ? "warn" : ""}">${esc(c.severity)}</span>
                       </div>
                       <div class="wc-group-row-sub">${esc(c.detail)}</div>
                       ${c.fix && state.preset.presetId ? `<button class="wc-btn xs${c.severity === "conflict" ? " primary" : ""}" data-action="apply_preset_fix" data-block="${esc(c.fix.blockId)}" data-name="${esc(c.fix.name)}" data-value="${esc(c.fix.value)}" data-kind="${typeof c.fix.value === "number" ? "number" : "string"}" type="button"${busy("apply_preset_fix")}>Apply: ${esc(c.variableName ?? c.fix.name)} → ${esc(c.recommendedValue ?? c.fix.value)}</button>` : ""}
                     </div>`).join("")}
               </div>
               ${state.conflicts.proposedFixes.length ? `<button class="wc-btn primary sm" data-action="merge_conflicts" type="button"${busy("merge_conflicts")}>Merge &amp; Fix All (${state.conflicts.proposedFixes.length})</button>` : ""}
             </div>` : ""}

      <details class="wc-fold" data-section="set_preview"${open("set_preview")}><summary><span>Sample Paragraph Preview</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row col" style="gap:8px">
            <div class="wc-group-row-sub">Assembles only Weft&rsquo;s prose-shaping blocks with current dials (no history, card, or trackers).</div>
            <button class="wc-btn sm" data-action="generate_sample_preview" type="button"${busy("generate_sample_preview")}${state.capabilities.generation ? "" : " disabled"}>${state.capabilities.generation ? ui.samplePreviewText ? `${ICONS.refresh} Regenerate Sample` : `${ICONS.bolt} Generate Sample` : "Host generation unavailable"}</button>
            ${ui.samplePreviewError ? `<div class="wc-tag danger">${esc(ui.samplePreviewError)}</div>` : ""}
            ${ui.samplePreviewText ? `<div class="wc-preview-box"><div class="wc-subtle" style="color:var(--wc-text);line-height:1.55">${esc(ui.samplePreviewText)}</div></div>` : ""}
          </div>
        </div>
      </div></details>

      <div class="wc-group-wrap">
        <span class="wc-group-label">Live Preset Variables</span>
        <div class="wc-search-wrap">
          <span class="wc-search-ico">${ICONS.search}</span>
          <input class="wc-input" data-bind="presetSearch" type="search" placeholder="Filter Weft variables…" value="${esc(ui.presetSearch)}" aria-label="Filter preset variables" />
        </div>
        <div class="wc-group" style="max-height:420px;overflow-y:auto" data-list="preset">${renderPresetVarList(state, ui)}</div>
      </div>
    `;
  } else if (tab === "look") {
    content = `
      <div class="wc-group-wrap">
        <span class="wc-group-label">Dye lot</span>
        <div class="wc-theme-grid">
          ${THEME_ORDER.map((id) => {
      const p = THEME_PALETTES[id];
      const tex = weaveTexture(p.weave, p.text);
      const active = cfg.theme === id;
      return `<button class="wc-theme-card${active ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button" aria-pressed="${active}">
              <span class="wc-theme-mock" style="background-color:${p.bg};background-image:${tex.image};background-size:${tex.size}">
                <span style="background:${p.bond}"></span><span style="background:${p.spark}"></span><span style="background:${p.heat}"></span><span style="background:${p.accent}"></span>
              </span>
              <span class="wc-theme-name">${p.label}</span>
              <span class="wc-theme-gloss">${p.gloss}</span>
            </button>`;
    }).join("")}
        </div>
      </div>

      <details class="wc-fold" data-section="set_access"${open("set_access")}><summary><span>Chat Access</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Floating Chat Button</span>
              <span class="wc-group-row-sub">Draggable icon in chat to open a floating tab</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_floating_btn"${cfg.floatingButton !== false ? " checked" : ""} aria-label="Toggle floating chat button" />
          </div>
          <div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Character Dialogue Colors</span>
              <span class="wc-group-row-sub">Colors [spk=Name] quotes (Weft v1.4.2 speaker tags)</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_dialogue_colors"${cfg.dialogueColors !== false ? " checked" : ""} aria-label="Toggle character dialogue colors" />
          </div>
          <div class="wc-group-row col" style="gap:7px">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Float Touch Scrolling</span>
              <span class="wc-group-row-sub">Native scroll defaults on for iPhone/iPod widgets</span>
            </div>
            <div class="wc-seg-pills" role="group" aria-label="Touch scroll mode">
              ${["auto", "native", "guarded"].map((m) => `<button class="wc-seg-pill${(cfg.touchScrollMode ?? "auto") === m ? " active" : ""}" data-action="set_touch_scroll_mode" data-value="${m}" type="button">${m[0].toUpperCase() + m.slice(1)}</button>`).join("")}
            </div>
          </div>
          <div class="wc-group-row col" style="gap:6px">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Floating Window Tabs</span>
              <span class="wc-group-row-sub">Show, hide, or reorder tabs in pop-out mode</span>
            </div>
            <div class="wc-stack-sm" style="width:100%;gap:4px">
              ${[...cfg.floatingTabs ?? FLOATING_TAB_IDS, ...FLOATING_TAB_IDS.filter((id) => !(cfg.floatingTabs ?? FLOATING_TAB_IDS).includes(id))].map((id, idx, _arr) => {
      const activeTabs = cfg.floatingTabs ?? [...FLOATING_TAB_IDS];
      const shown = activeTabs.includes(id);
      const pos = activeTabs.indexOf(id);
      return `<div class="wc-row-between" style="gap:6px">
                    <label class="wc-row" style="gap:7px;cursor:pointer;font-size:0.78rem">
                      <input type="checkbox" data-action="toggle_float_tab" data-tab="${id}"${shown ? " checked" : ""} />
                      <span>${NAV_TAB_LABELS[id]}</span>
                    </label>
                    ${shown ? `<span class="wc-row" style="gap:3px">
                             <button class="wc-btn ghost xs" style="min-height:24px;padding:0 6px" data-action="move_float_tab" data-tab="${id}" data-dir="-1" type="button"${pos <= 0 ? " disabled" : ""} aria-label="Move ${NAV_TAB_LABELS[id]} up">↑</button>
                             <button class="wc-btn ghost xs" style="min-height:24px;padding:0 6px" data-action="move_float_tab" data-tab="${id}" data-dir="1" type="button"${pos >= activeTabs.length - 1 ? " disabled" : ""} aria-label="Move ${NAV_TAB_LABELS[id]} down">↓</button>
                           </span>` : `<span class="wc-mono wc-mute">hidden</span>`}
                  </div>`;
    }).join("")}
            </div>
          </div>
        </div>
      </div></details>

      <details class="wc-fold" data-section="set_layout"${open("set_layout")}><summary><span>Director Layout</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-seg-grid">
          ${HOME_PRESETS.map((p) => `<button class="wc-btn sm${cfg.homeLayout.preset === p ? " active" : ""}" data-action="set_home_preset" data-preset="${p}" type="button">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}
        </div>
        <div class="wc-group">
          ${HOME_CARD_IDS.map((id) => `<div class="wc-group-row">
              <div class="wc-group-row-main">
                <span class="wc-group-row-title">${HOME_CARD_LABELS[id]}</span>
                ${id === "actions" ? `<span class="wc-group-row-sub">Off by default — chat already renders choices</span>` : ""}
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_home_card" data-card="${id}"${hiddenSet.has(id) ? "" : " checked"} aria-label="Toggle ${HOME_CARD_LABELS[id]}" />
            </div>`).join("")}
        </div>
      </div></details>

      <details class="wc-fold" data-section="set_composer"${open("set_composer")}><summary><span>Composer Action Mode</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row col">
            <div class="wc-seg-pills" role="group" aria-label="Composer action mode">
              ${["insert", "send", "preview"].map((m) => `<button class="wc-seg-pill${cfg.composerSendMode === m ? " active" : ""}" data-action="set_composer_mode_btn" data-value="${m}" type="button">${m[0].toUpperCase() + m.slice(1)}</button>`).join("")}
            </div>
          </div>
        </div>
      </div></details>
    `;
  } else if (tab === "guide") {
    content = renderGuide(ui);
  } else {
    content = `
      <div class="wc-group-wrap">
        <span class="wc-group-label">Chat Recovery</span>
        <div class="wc-grid-2">
          <button class="wc-btn sm primary" data-action="recover_chat" data-mode="quick" type="button"${busy("recover_chat")}>Quick (4)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="recent" type="button"${busy("recover_chat")}>Recent (12)</button>
          <button class="wc-btn sm" data-action="recover_chat" data-mode="full" type="button"${busy("recover_chat")}>Full Rebuild</button>
          <button class="wc-btn sm" data-action="migrate_v3" type="button"${busy("migrate_v3")}>Migrate v3</button>
        </div>
      </div>

      <details class="wc-fold" data-section="more_ownership"${open("more_ownership")}>
        <summary><span>Mechanic Ownership</span><span class="wc-row"><span class="wc-mono wc-mute">3 live</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding:0">
          ${[
      ["relations", "Relations (Bond/Spark/Heat)", "Managed: Decision AI leads. Assisted: it only fills unspoken meters."],
      ["dice", "Choice Dice", "Managed rolls on choice taps instead of Weft dice_mode."],
      ["surprise", "Surprise Beats", "Managed injects grounded [Surprise Beat] nudges."]
    ].map(([key, label, hint]) => `<div class="wc-group-row">
                <div class="wc-group-row-main">
                  <span class="wc-group-row-title">${label}</span>
                  <span class="wc-group-row-sub">${hint}</span>
                </div>
                <select class="wc-select" style="width:auto;min-width:118px;min-height:34px;padding:4px 8px" data-action="set_ownership" data-key="${key}" aria-label="${label} ownership">
                  ${["native", "assisted", "managed", "disabled"].map((m) => `<option value="${m}"${cfg.ownership[key] === m ? " selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}
                </select>
              </div>`).join("")}
        </div>
      </details>

      <details class="wc-fold" data-section="more_modules"${open("more_modules")}>
        <summary><span>Dynamic Modules</span><span class="wc-row"><span class="wc-mono wc-mute">${state.modules.filter((m) => m.enabled).length}/${state.modules.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:10px">
          ${state.modules.map((m) => `<div class="wc-setting-group">
                <div class="wc-row-between">
                  <div>
                    <strong style="font-size:0.82rem">${esc(m.title)}</strong>
                    <div class="wc-mono wc-mute">${esc(m.trigger)} · p${esc(m.priority)} · cd ${esc(m.cooldownTurns)}t</div>
                  </div>
                  <input class="wc-switch" type="checkbox" data-action="toggle_module" data-id="${esc(m.id)}"${m.enabled ? " checked" : ""} aria-label="Toggle ${esc(m.title)}" />
                </div>
                <textarea class="wc-textarea" data-action="edit_module_content" data-id="${esc(m.id)}" aria-label="${esc(m.title)} prompt">${esc(m.content)}</textarea>
              </div>`).join("")}
        </div>
      </details>

      <details class="wc-fold" data-section="set_backups"${open("set_backups")}><summary><span>Backups</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-row">
          <button class="wc-btn sm wc-btn-grow" data-action="export_backup" type="button">Export JSON</button>
          <button class="wc-btn sm wc-btn-grow" data-action="copy_diagnostics" type="button">${ICONS.copy} Diagnostics</button>
        </div>
        ${state.backups.length ? `<div class="wc-group">${state.backups.slice(0, 5).map((b) => `<div class="wc-group-row">
                    <div class="wc-group-row-main">
                      <span class="wc-group-row-title">${esc(b.reason)}</span>
                      <span class="wc-mono wc-mute">${esc(b.kind)} · ${esc(b.createdAt.slice(0, 16).replace("T", " "))}</span>
                    </div>
                    ${b.kind === "preset" || b.kind === "full" || b.kind === "chat" && isRealChat ? `<button class="wc-btn ghost xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>` : ""}
                  </div>`).join("")}</div>` : ""}
        <details class="wc-fold" data-section="more_import_backup"${open("more_import_backup")}>
          <summary><span>Import JSON Backup</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
          <div class="wc-fold-body" style="padding-top:10px">
            <textarea class="wc-textarea" id="wc-import-backup-json" placeholder="Paste weft-companion-backup-v4 JSON…" aria-label="Backup JSON to import"></textarea>
            <button class="wc-btn sm primary" data-action="import_backup" type="button"${busy("import_backup")}>Validate &amp; Import</button>
          </div>
        </details>
      </div></details>

      <details class="wc-fold" data-section="set_reset"${open("set_reset")}><summary><span>Reset Settings</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">
        <div class="wc-group">
          <div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Keep AI connection &amp; model</span>
              <span class="wc-group-row-sub">Saves a backup first and keeps all chat memory safe.</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_reset_keep_conn"${ui.resetKeepConnection !== false ? " checked" : ""} aria-label="Keep AI connection and model when resetting" />
          </div>
          <div class="wc-group-row">
            <button class="wc-btn sm ${ui.confirmResetSettings ? "danger" : ""} wc-btn-grow" data-action="reset_settings" type="button"${busy("reset_settings")}>${ui.confirmResetSettings ? "Tap again to confirm reset" : "Reset to Defaults"}</button>
          </div>
        </div>
      </div></details>

      <details class="wc-fold" data-section="more_diag"${open("more_diag")}>
        <summary><span>Diagnostic Events</span><span class="wc-row"><span class="wc-mono wc-mute">${state.diagnostics.recent.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:10px">
          <pre class="wc-pre">${esc(state.diagnostics.recent.slice(-12).map((e) => `[${e.area}] ${e.state}: ${e.code}`).join(`
`) || "No diagnostic events.")}</pre>
          <div class="wc-mono wc-mute" data-layout-diag></div>
        </div>
      </details>
    `;
  }
  return `
    <div class="wc-sticky-tools">
      <div class="wc-tabs" role="tablist" aria-label="Settings sections">
        ${navTabs.map((t) => `<button class="wc-tab${tab === t.id ? " active" : ""}" data-action="settings_tab" data-sub="${t.id}" type="button" aria-selected="${tab === t.id ? "true" : "false"}">${t.label}${t.count ? ` <span class="wc-tab-n" style="color:var(--wc-danger)">${t.count}</span>` : ""}</button>`).join("")}
      </div>
    </div>
    ${content}
  `;
}
function renderGuide(ui) {
  const open = (id) => ui.openSections.has(id) ? " open" : "";
  return `
    <div class="wc-tile hero">
      <div class="wc-row-between" style="align-items:flex-start;gap:8px">
        <span class="wc-eyebrow">Beginner Guide</span>
        <span class="wc-tag">Plain English</span>
      </div>
      <div class="wc-title">What is Weft Companion?</div>
      <div class="wc-subtle">
        Think of the <strong>Weft Slow Burn</strong> preset as the writer and rulebook.
        <strong>Weft Companion</strong> is the behind-the-scenes assistant that helps the AI remember old details,
        pace the story, keep offscreen characters alive, and catch mistakes &mdash; without cluttering your chat.
      </div>
    </div>

    <details class="wc-fold" data-section="guide_setup"${open("guide_setup")}>
      <summary><span>Quick Setup</span><span class="wc-row"><span class="wc-mono wc-mute">4 steps</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <span class="wc-guide-num">1</span>
            <div class="wc-guide-copy">
              <strong>Select your Weft preset</strong>
              <span class="wc-mute">Works with v1.4.3 (Companion), v1.4.1, and v1.3.x.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <span class="wc-guide-num">2</span>
            <div class="wc-guide-copy">
              <strong>Set up the Decision AI</strong>
              <span class="wc-mute">Pick a Connection &amp; Model, then tap Test Decision Connection.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <span class="wc-guide-num">3</span>
            <div class="wc-guide-copy">
              <strong>Check preset conflicts</strong>
              <span class="wc-mute">Run Merge &amp; Fix Conflicts so the preset and extension don&rsquo;t overlap.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <span class="wc-guide-num">4</span>
            <div class="wc-guide-copy">
              <strong>Customize the look (optional)</strong>
              <span class="wc-mute">Toggle the floating chat button, themes, tab order, or dialogue colors.</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm primary" data-action="settings_tab" data-sub="ai" type="button">Open AI</button>
          <button class="wc-btn sm" data-action="settings_tab" data-sub="preset" type="button">Open Preset</button>
          <button class="wc-btn sm" data-action="settings_tab" data-sub="look" type="button">Open Look</button>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_tabs"${open("guide_tabs")}>
      <summary><span>What Each Tab Does</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Director</strong>
              <span class="wc-mute">Your control hub: current scene, secret Director&rsquo;s Queue nudges, last turn changes, Cast Chemistry, World Pulse alerts, guardrail warnings, and a spoiler-safe Previously On&hellip; recap.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Cast</strong>
              <span class="wc-mute">Every character, Bond/Spark/Heat meters, mood, forms of address, and a toggle to hide or show temporary background characters.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>World</strong>
              <span class="wc-mute">Timeline, plot threads (with Catch-Up for stale ones), timers &amp; seeds (with Tidy to remove clutter), and phone/social history.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Codex</strong>
              <span class="wc-mute">Saved lore, documents, RPG stats/inventory/quests, and Tidy Duplicates for messy lore entries.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Settings</strong>
              <span class="wc-mute">AI setup &amp; prompt delivery, live Preset sync, Look &amp; themes, System backups/recovery, and this Guide.</span>
            </div>
          </div>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_features"${open("guide_features")}>
      <summary><span>Key Features</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Smart Memory Recall</strong>
              <span class="wc-mute">Pulls relevant characters, promises, lore, timers, items, and old texts right before each reply &mdash; without repeating what&rsquo;s already in recent messages.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Director&rsquo;s Queue (secret nudges)</strong>
              <span class="wc-mute">Queue private instructions for the next turn, schedule one for a later turn (Turn), or keep it active for a few turns (TTL). Canceling a reply keeps your note safe.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Living Offscreen World</strong>
              <span class="wc-mute">Watches overdue timers, ripening seeds, and absent characters, with one-tap options to ping, escalate, or foreshadow them.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Mistake Guardrails &amp; Repair</strong>
              <span class="wc-mute">Catches clich&eacute;s, repeated phrasing, backward clock jumps, bad dice math, and characters knowing secrets. Gives one-tap Fix on Next Regen, optional Auto-Correct, and Repair when a reply misses its tracker block.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Slow-Burn Decision AI</strong>
              <span class="wc-mute">Just 1 batched check before the reply and 1 after: keeps romance earned, nudges unspoken meters, rolls grounded surprises, and loads heavy modules only when needed.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>No Silent Failures</strong>
              <span class="wc-mute">If the Decision AI errors, you&rsquo;ll see the real error (keys hidden), a red AI err pill, a red ! badge on the floating button, and a banner with Retest.</span>
            </div>
          </div>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_preset"${open("guide_preset")}>
      <summary><span>Using with Weft Preset</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-subtle">
          Works with <strong>Weft Slow Burn v1.4.1</strong> and <strong>v1.3.x</strong> out of the box.
          With the included <strong>v1.4.3 (Companion)</strong> preset, nothing was removed &mdash; it adds:
        </div>
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Companion Routing (token saver)</strong>
              <span class="wc-mute">With the v1.4.3 preset, <code>companion_route</code> sends the full Intimate Scenes and Social Media rules only when the scene needs them. If Companion is off, the preset still sends both.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Lower Tracker Strip Depth</strong>
              <span class="wc-mute">Older World State (5 &rarr; 2) and Relations (3 &rarr; 2) blocks get trimmed sooner to save tokens while keeping the latest example.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Macro Mode, Errata &amp; Dialogue Colors</strong>
              <span class="wc-mute">Adds the <code>{{weft_director}}</code> slot, optional per-model tweaks (<code>model_errata</code>), and optional display-only speaker colors (<code>speaker_tags</code>).</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm" data-action="settings_tab" data-sub="preset" type="button">Check Preset Bridge</button>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_ownership"${open("guide_ownership")}>
      <summary><span>Mechanic Ownership</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-subtle">These 3 switches decide whether <strong>Weft</strong> or <strong>Companion</strong> handles a job so they don&rsquo;t double up:</div>
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Relations (Bond/Spark/Heat)</strong>
              <span class="wc-mute">Managed: Decision AI sets each change after a turn. Assisted: it only fills meters the tracker left out. Both respect locks and fall_speed.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Choice Dice</strong>
              <span class="wc-mute">Managed rolls verified dice on choice taps instead of Weft writing rolls in prose.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Surprise Beats</strong>
              <span class="wc-mute">Managed injects grounded surprise cues instead of Weft&rsquo;s built-in surprise toggle.</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm" data-action="go_section" data-tab="more" data-section="more_ownership" type="button">Open Ownership</button>
        </div>
      </div>
    </details>

    <details class="wc-fold" data-section="guide_tips"${open("guide_tips")}>
      <summary><span>LumiBooks &amp; Troubleshooting</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Using LumiBooks?</strong>
              <span class="wc-mute">Auto-detects the active LumiBooks / chat-attached World Book for the current chat in <strong>AI &rarr; World Book Memory</strong> (read-only), with a collapsible Manual override if needed. Keep LumiBooks Codex <strong>off</strong> for Full recall mode, or switch Recall mode to <strong>State only</strong> if Codex is on.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Red &ldquo;AI err&rdquo; pill or &ldquo;!&rdquo; badge</strong>
              <span class="wc-mute">Your Decision model failed on the last call. Open Director to read the error, fix the connection/model in AI, and tap Retest.</span>
            </div>
          </div>
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Missing tracker or out-of-sync chat</strong>
              <span class="wc-mute">Tap <strong>Repair</strong> on Director to rebuild the latest missing state block, or use System &rarr; Chat Recovery (Quick / Recent / Full Rebuild).</span>
            </div>
          </div>
        </div>
        <div class="wc-chip-row" style="margin-top:4px">
          <button class="wc-btn sm" data-action="settings_tab" data-sub="system" type="button">Open System</button>
        </div>
      </div>
    </details>
  `;
}
function renderWorldBookList(state, ui) {
  const cfg = state.config.worldBookContext ?? {
    enabled: true,
    mode: "auto",
    bookIds: [],
    maxChars: 900,
    feedPreTurn: true,
    feedPostTurn: true,
    dedupeRecall: true
  };
  const cat = state.worldBookCatalog ?? {
    supported: false,
    books: [],
    autoDetectedIds: [],
    detectedSources: {},
    detectedChatId: "",
    entryCount: 0,
    lastMatchedCount: 0,
    lastMatched: [],
    latestChapter: null,
    parsedCodex: [],
    lastError: null,
    loadedAt: null
  };
  const manualSet = new Set(cfg.bookIds);
  const search = (ui.worldBookSearch ?? "").trim().toLowerCase();
  const filteredBooks = search ? cat.books.filter((b) => b.name.toLowerCase().includes(search) || b.description.toLowerCase().includes(search) || b.id.toLowerCase().includes(search)) : cat.books;
  const browseRows = filteredBooks.slice(0, 60);
  const moreCount = Math.max(0, filteredBooks.length - browseRows.length);
  return `${browseRows.length ? `<div class="wc-group">${browseRows.map((b) => {
    const checked = manualSet.has(b.id);
    return `<label class="wc-group-row" style="cursor:pointer">
              <div class="wc-group-row-main">
                <span class="wc-row" style="gap:5px;flex-wrap:wrap">
                  <span class="wc-group-row-title">${esc(b.name)}</span>
                  ${b.isLumiBook ? `<span class="wc-tag ok">LumiBooks</span>` : b.likelyMemory ? `<span class="wc-tag">memory</span>` : ""}
                </span>
                <span class="wc-group-row-sub">${b.entryCount !== null ? `${esc(b.entryCount)} entries` : esc(b.description || b.id)}</span>
              </div>
              <input class="wc-switch" type="checkbox" data-action="toggle_world_book" data-id="${esc(b.id)}"${checked ? " checked" : ""} aria-label="Link ${esc(b.name)}" />
            </label>`;
  }).join("")}</div>` : `<div class="wc-mute">${search ? "No books match your search." : "No World Books found."}</div>`}${moreCount > 0 ? `<div class="wc-mute">Showing first ${browseRows.length}. Type to filter ${moreCount} more.</div>` : ""}`;
}
function renderWorldBookSettings(state, ui) {
  const cfg = state.config.worldBookContext ?? {
    enabled: true,
    mode: "auto",
    bookIds: [],
    maxChars: 900,
    feedPreTurn: true,
    feedPostTurn: true,
    dedupeRecall: true
  };
  const mode = cfg.mode === "manual" ? "manual" : "auto";
  const cat = state.worldBookCatalog ?? {
    supported: false,
    books: [],
    autoDetectedIds: [],
    detectedSources: {},
    detectedChatId: "",
    entryCount: 0,
    lastMatchedCount: 0,
    lastMatched: [],
    latestChapter: null,
    parsedCodex: [],
    lastError: null,
    loadedAt: null
  };
  const open = ui.openSections.has("more_world_books") ? " open" : "";
  const browseOpen = ui.openSections.has("more_world_books_browse") ? " open" : "";
  const matchedOpen = ui.openSections.has("more_world_books_matched") ? " open" : "";
  const busy = ui.busyActions.has("refresh_world_books") ? ` disabled aria-busy="true"` : "";
  const bookById = new Map(cat.books.map((b) => [b.id, b]));
  const activeIds = mode === "auto" ? cat.autoDetectedIds : cfg.bookIds;
  const sourceLabel = (src) => src === "chat" ? "this chat" : src === "character" ? "character" : src === "persona" ? "persona" : src === "global" ? "global" : "active";
  const badge = cat.lastError ? `<span class="wc-tag danger">err</span>` : !cfg.enabled ? `<span class="wc-mono wc-mute">off</span>` : activeIds.length > 0 ? `<span class="wc-tag ok">${mode === "auto" ? "auto · " : ""}${esc(activeIds.length)}</span>` : `<span class="wc-mono wc-mute">${mode === "auto" ? "auto · 0" : "0 on"}</span>`;
  const activeListHtml = activeIds.length ? `<div class="wc-group">${activeIds.map((id) => {
    const b = bookById.get(id);
    const name = b?.name ?? id;
    const desc = b?.entryCount !== null && b?.entryCount !== undefined ? `${b.entryCount} entries` : b?.description || id;
    const src = mode === "auto" ? sourceLabel(cat.detectedSources[id]) : "manual";
    return `<div class="wc-group-row">
            <div class="wc-group-row-main">
              <span class="wc-row" style="gap:5px;flex-wrap:wrap">
                <span class="wc-group-row-title">${esc(name)}</span>
                ${b?.isLumiBook ? `<span class="wc-tag ok">LumiBooks</span>` : ""}
                <span class="wc-tag">${esc(src)}</span>
              </span>
              <span class="wc-group-row-sub">${esc(desc)}</span>
            </div>
            ${mode === "manual" ? `<button class="wc-btn ghost xs" data-action="remove_world_book" data-id="${esc(id)}" type="button" aria-label="Unlink ${esc(name)}">Remove</button>` : ""}
          </div>`;
  }).join("")}</div>` : `<div class="wc-mute">${!cat.supported ? "Requires Lumiverse World Books permission." : mode === "auto" ? "No active LumiBooks or chat-attached book detected for this chat yet." : "No books selected yet. Open Browse All below to pick one."}</div>`;
  return `
      <details class="wc-fold" data-section="more_world_books"${open}>
        <summary><span>World Book Memory</span><span class="wc-row" style="gap:6px">${badge}<span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px">
          <div class="wc-subtle">
            Read-only link to this chat&rsquo;s <strong>LumiBooks</strong> or Codex World Book. Feeds relevant history to the Decision AI and skips duplicate recall &mdash; never edits your book or double-injects prose.
          </div>
          <div class="wc-group-row" style="padding:6px 0">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Use World Book Memory</span>
              <span class="wc-group-row-sub">${!cat.supported ? "Host does not expose World Books API." : activeIds.length > 0 ? `${esc(cat.entryCount)} active entr${cat.entryCount === 1 ? "y" : "ies"} loaded${cat.lastMatchedCount ? ` · ${esc(cat.lastMatchedCount)} matched last turn` : ""}` : "Auto-detects books attached to this chat."}</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_world_book_enabled"${cfg.enabled ? " checked" : ""}${!cat.supported ? " disabled" : ""} aria-label="Use World Book Memory" />
          </div>
          <div class="wc-seg-pills" role="group" aria-label="World Book selection mode">
            <button class="wc-seg-pill${mode === "auto" ? " active" : ""}" data-action="set_world_book_mode" data-value="auto" type="button" aria-pressed="${mode === "auto" ? "true" : "false"}">Auto (this chat)</button>
            <button class="wc-seg-pill${mode === "manual" ? " active" : ""}" data-action="set_world_book_mode" data-value="manual" type="button" aria-pressed="${mode === "manual" ? "true" : "false"}">Manual override</button>
          </div>
          ${cat.lastError ? `<div class="wc-error-banner" style="margin:2px 0"><div class="wc-error-banner-msg">${esc(cat.lastError)}</div></div>` : ""}
          <div class="wc-row-between">
            <span class="wc-eyebrow">${mode === "auto" ? `Active for this chat (${esc(activeIds.length)})` : `Pinned books (${esc(activeIds.length)})`}</span>
            <button class="wc-btn ghost xs" data-action="refresh_world_books" type="button"${busy}${!cat.supported ? " disabled" : ""}>${ICONS.refresh} Refresh</button>
          </div>
          ${activeListHtml}
          ${(cat.lastMatched ?? []).length > 0 ? `<details class="wc-recall-run" data-section="more_world_books_matched"${matchedOpen}>
                   <summary>
                     <span class="wc-mono" style="color:var(--wc-text-dim)">Last matched entries</span>
                     <span class="wc-tag ok">${esc(cat.lastMatched.length)}</span>
                   </summary>
                   <div class="wc-ledger" style="margin-top:6px">
                     ${cat.lastMatched.map((m) => `<div class="wc-ledger-row">
                           <div class="wc-ledger-main">
                             <span class="wc-ledger-title">${esc(m.label)}</span>
                             <span class="wc-mute">${esc(m.excerpt)}</span>
                           </div>
                           <span class="wc-tag${m.constant ? " ok" : ""}">${m.constant ? "const" : `s${esc(m.score)}`}</span>
                         </div>`).join("")}
                   </div>
                 </details>` : ""}
          <details class="wc-recall-run" data-section="more_world_books_browse"${browseOpen}>
            <summary>
              <span class="wc-mono" style="color:var(--wc-text-dim)">Browse all books</span>
              <span class="wc-mono wc-mute">${esc(cat.books.length)}</span>
            </summary>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
              <input class="wc-input" type="search" data-bind="worldBookSearch" value="${esc(ui.worldBookSearch ?? "")}" placeholder="Search books…" aria-label="Search World Books" />
              <div data-list="worldBook">${renderWorldBookList(state, ui)}</div>
            </div>
          </details>
          <div class="wc-seg-pills" role="group" aria-label="World Book Context options" style="margin-top:4px">
            <button class="wc-seg-pill${cfg.feedPreTurn ? " active" : ""}" data-action="toggle_world_book_opt" data-key="feedPreTurn" type="button" aria-pressed="${cfg.feedPreTurn ? "true" : "false"}" title="Send relevant entries to pre-turn Decision AI">Pre-turn</button>
            <button class="wc-seg-pill${cfg.feedPostTurn ? " active" : ""}" data-action="toggle_world_book_opt" data-key="feedPostTurn" type="button" aria-pressed="${cfg.feedPostTurn ? "true" : "false"}" title="Send relevant entries to post-turn Decision audits">Post-turn</button>
            <button class="wc-seg-pill${cfg.dedupeRecall ? " active" : ""}" data-action="toggle_world_book_opt" data-key="dedupeRecall" type="button" aria-pressed="${cfg.dedupeRecall ? "true" : "false"}" title="Skip Weft recall items already in linked World Books">Dedupe</button>
          </div>
        </div>
      </details>
  `;
}
function renderCortexSettings(state, ui) {
  const cfg = state.config.cortexMemory ?? { enabled: false, topK: 6, maxChars: 600 };
  const status = state.cortexStatus ?? {
    supported: Boolean(state.capabilities?.cortex),
    lastMatchedCount: 0,
    lastError: null,
    lastQueriedAt: null
  };
  const open = ui.openSections.has("more_cortex") ? " open" : "";
  const badge = status.lastError ? `<span class="wc-tag danger">err</span>` : cfg.enabled ? `<span class="wc-tag ok">on</span>` : `<span class="wc-mono wc-mute">off</span>`;
  return `
      <details class="wc-fold" data-section="more_cortex"${open}>
        <summary><span>Memory Cortex (Native)</span><span class="wc-row" style="gap:6px">${badge}<span class="wc-chev">${ICONS.chevDown}</span></span></summary>
        <div class="wc-fold-body" style="padding-top:8px">
          <div class="wc-subtle">
            Optional read-only link to Lumiverse&rsquo;s built-in <strong>Memory Cortex</strong> vector &amp; entity graph (separate from LumiBooks). Feeds top matches to the Decision AI only.
          </div>
          <div class="wc-group-row" style="padding:6px 0">
            <div class="wc-group-row-main">
              <span class="wc-group-row-title">Use Memory Cortex</span>
              <span class="wc-group-row-sub">${!status.supported ? "Host does not expose spindle.memories.cortex." : cfg.enabled && status.lastQueriedAt ? `${esc(status.lastMatchedCount)} memor${status.lastMatchedCount === 1 ? "y" : "ies"} matched last turn` : "Off by default (zero extra latency when unused)."}</span>
            </div>
            <input class="wc-switch" type="checkbox" data-action="toggle_cortex_enabled"${cfg.enabled ? " checked" : ""}${!status.supported ? " disabled" : ""} aria-label="Use native Memory Cortex" />
          </div>
          ${status.lastError ? `<div class="wc-error-banner" style="margin:2px 0"><div class="wc-error-banner-msg">${esc(status.lastError)}</div></div>` : ""}
        </div>
      </details>
  `;
}
function renderPresetVarControl(v) {
  if (v.type === "switch") {
    const on = Number(v.value) === 1;
    return `<div class="wc-group-row wc-lazy"><div class="wc-group-row-main"><span class="wc-group-row-title">${esc(v.label || v.name)}</span><span class="wc-group-row-sub">${esc(v.blockName)}</span></div><input class="wc-switch" type="checkbox" data-action="set_preset_var_switch" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}"${on ? " checked" : ""} aria-label="${esc(v.label || v.name)}" /></div>`;
  }
  let control = "";
  if (v.type === "select") {
    control = `<select class="wc-select" data-action="set_preset_var_select" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${v.options.map((o) => `<option value="${esc(o.id)}"${String(v.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  } else if (v.type === "slider") {
    control = `<div class="wc-nowrap"><input type="range" style="flex:1;accent-color:var(--wc-accent)" min="${esc(v.min ?? 0)}" max="${esc(v.max ?? 100)}" step="${esc(v.step ?? 1)}" value="${esc(v.value)}" data-action="set_preset_var_number" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" /><span class="wc-tag">${esc(v.value)}</span></div>`;
  } else if (v.type === "textarea") {
    control = `<textarea class="wc-textarea" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}">${esc(v.value)}</textarea>`;
  } else {
    control = `<input class="wc-input" type="text" value="${esc(v.value)}" data-action="set_preset_var_text" data-block="${esc(v.blockId)}" data-name="${esc(v.name)}" aria-label="${esc(v.label || v.name)}" />`;
  }
  return `<div class="wc-group-row col wc-lazy" style="gap:6px"><div class="wc-row-between"><span class="wc-group-row-title">${esc(v.label || v.name)}</span><span class="wc-mono wc-mute">${esc(v.blockName)}</span></div>${control}</div>`;
}

// src/v4/ui/shell.ts
var STYLE_ID2 = "weft-companion-v4-styles";
var DRAFT_INPUT_IDS = [
  "wc-secret-text",
  "wc-promise-text",
  "wc-promise-who",
  "wc-page-who",
  "wc-fork-a",
  "wc-fork-b",
  "wc-director-note-input",
  "wc-director-when-input",
  "wc-director-ttl-input",
  "wc-bookmark-label",
  "wc-add-thread-text",
  "wc-add-timer-label",
  "wc-add-timer-turns",
  "wc-add-npc-name",
  "wc-add-npc-role",
  "wc-import-backup-json"
];

class WeftJournalShell {
  host;
  mountRoot;
  mode = "drawer";
  shellEl;
  headerEl;
  toastEl;
  bodyEl;
  navEl;
  state = null;
  toastTimer = null;
  deleteResetTimer = null;
  resetConfirmTimer = null;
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
    settingsTab: "ai",
    presetSearch: "",
    worldBookSearch: "",
    revealedSpoilers: new Set,
    openSections: new Set(["guide_setup"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    promptPreview: null,
    samplePreviewText: null,
    samplePreviewError: null,
    showProvisional: false,
    timeskipSpan: "",
    timeskipActivity: "",
    pendingDeleteId: null,
    dismissedResolvedIds: new Set,
    dismissedDuplicateIds: new Set,
    confirmResetSettings: false,
    resetKeepConnection: true,
    busyActions: new Set
  };
  constructor(host, root) {
    this.host = host;
    this.mountRoot = root;
    this.ensureStyles();
    this.shellEl = document.createElement("div");
    this.shellEl.className = "wc-shell";
    this.shellEl.setAttribute("style", themeStyleVars("nocturne"));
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
    this.mountRoot.style.display = "flex";
    this.mountRoot.style.flexDirection = "column";
    this.mountRoot.style.width = "100%";
    this.mountRoot.style.height = "100%";
    this.mountRoot.style.minHeight = "0";
    this.mountRoot.style.padding = "0";
    this.mountRoot.style.margin = "0";
    this.mountRoot.innerHTML = "";
    this.mountRoot.appendChild(this.shellEl);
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
        this.resizeObserver.observe(this.mountRoot);
        if (this.mountRoot.parentElement)
          this.resizeObserver.observe(this.mountRoot.parentElement);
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
    const existing = document.getElementById(STYLE_ID2);
    if (existing) {
      existing.textContent = `${buildFontFaces()}
${buildV4Styles()}`;
      return;
    }
    const style = document.createElement("style");
    style.id = STYLE_ID2;
    style.textContent = `${buildFontFaces()}
${buildV4Styles()}`;
    document.head.appendChild(style);
  }
  readUiScale() {
    if (typeof window === "undefined")
      return 1;
    const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--lumiverse-ui-scale");
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }
  dockInto(target, mode) {
    this.mode = mode;
    this.mountRoot = target;
    this.shellEl.classList.toggle("wc-floating-mode", mode === "floating");
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state, mode);
    target.appendChild(this.shellEl);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver.observe(target);
      if (target.parentElement)
        this.resizeObserver.observe(target.parentElement);
    }
    this.scheduleMeasure();
  }
  resetScroll() {
    this.scrollByTab.delete(this.ui.tab);
    this.bodyEl.scrollTop = 0;
  }
  getActiveElement() {
    const root = this.shellEl.getRootNode?.();
    if (root && "activeElement" in root) {
      const shadowActive = root.activeElement;
      if (shadowActive)
        return shadowActive;
    }
    return typeof document !== "undefined" ? document.activeElement : null;
  }
  scheduleMeasure = () => {
    if (typeof window === "undefined")
      return;
    if (this.measureRaf !== null)
      return;
    this.measureRaf = window.requestAnimationFrame(() => {
      this.measureRaf = null;
      if (this.mode === "floating") {
        const containerH = Math.floor(this.mountRoot.clientHeight || 0);
        if (containerH >= 200) {
          this.shellEl.style.setProperty("--wc-shell-h", `${containerH}px`);
        }
        return;
      }
      const rect = this.shellEl.getBoundingClientRect();
      if (rect.top < 0 && rect.height === 0)
        return;
      const uiScale = this.readUiScale();
      const activeTag = this.getActiveElement()?.tagName ?? "";
      const isEditing = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";
      const ih = window.innerHeight || 0;
      const vvh = window.visualViewport?.height ?? ih;
      const vpTop = isEditing ? window.visualViewport?.offsetTop ?? 0 : 0;
      const vpHeight = isEditing ? vvh : Math.max(ih, vvh);
      const vpLayoutH = Math.max(320, Math.floor((vpTop + vpHeight - Math.max(0, rect.top)) / uiScale));
      let available = vpLayoutH;
      const parent = this.mountRoot.parentElement;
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
  pickedTheme = null;
  update(incoming) {
    const picked = this.pickedTheme && Date.now() < this.pickedTheme.until ? this.pickedTheme.theme : null;
    const payload = picked ? { ...incoming, config: { ...incoming.config, theme: picked } } : incoming;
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
  setPromptPreview(preview) {
    this.ui.busyActions.delete("preview_prompt");
    const timer = this.busyTimers.get("preview_prompt");
    if (timer) {
      clearTimeout(timer);
      this.busyTimers.delete("preview_prompt");
    }
    this.ui.promptPreview = preview;
    this.ui.openSections.add("more_prompt_delivery");
    this.renderBody();
  }
  setSamplePreview(ok, text, error) {
    this.ui.busyActions.delete("generate_sample_preview");
    const timer = this.busyTimers.get("generate_sample_preview");
    if (timer) {
      clearTimeout(timer);
      this.busyTimers.delete("generate_sample_preview");
    }
    this.ui.samplePreviewText = ok ? text : null;
    this.ui.samplePreviewError = ok ? null : error ?? "Could not generate sample.";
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
    if (this.resetConfirmTimer)
      clearTimeout(this.resetConfirmTimer);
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
    this.headerEl.className = `wc-top${headerIsQuiet(this.state) ? " quiet" : ""}`;
    this.headerEl.innerHTML = renderHeader(this.state);
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state, this.mode);
    this.renderBody();
  }
  redrawInPlace() {
    const top = this.bodyEl.scrollTop;
    this.renderBody();
    this.bodyEl.scrollTop = top;
    const short = top - this.bodyEl.scrollTop;
    if (short <= 0)
      return;
    const spacer = document.createElement("div");
    spacer.style.height = `${short}px`;
    this.bodyEl.appendChild(spacer);
    this.bodyEl.scrollTop = top;
  }
  renderBody() {
    const prevScroll = this.bodyEl.scrollTop;
    const activeEl = this.getActiveElement();
    const activeBind = activeEl?.dataset?.bind ?? null;
    const selStart = activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement ? activeEl.selectionStart : null;
    const activeId = activeEl?.id ?? "";
    const drafts = DRAFT_INPUT_IDS.map((id) => {
      const el = this.bodyEl.querySelector(`#${id}`);
      return [id, el?.value ?? ""];
    }).concat(Array.from(this.bodyEl.querySelectorAll?.("input[data-draft], textarea[data-draft]") ?? [], (el) => [el.id, el.value])).filter(([, value]) => value !== "");
    if (!this.state) {
      this.bodyEl.innerHTML = `<div class="wc-tile wc-empty"><div class="wc-story">Threading the loom…</div><div class="wc-mute">Connecting to the Lumiverse backend.</div></div>`;
      return;
    }
    switch (this.ui.tab) {
      case "home":
        this.bodyEl.innerHTML = renderHome(this.state, this.ui);
        break;
      case "cast":
        this.bodyEl.innerHTML = renderCast(this.state, this.ui);
        break;
      case "threads":
        this.bodyEl.innerHTML = renderThreads(this.state, this.ui);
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
    for (const [id, value] of drafts) {
      const el = this.bodyEl.querySelector(`#${id}`);
      if (el)
        el.value = value;
    }
    this.bodyEl.scrollTop = this.scrollByTab.get(this.ui.tab) ?? prevScroll;
    this.scrollByTab.delete(this.ui.tab);
    if (!activeBind && activeId) {
      this.bodyEl.querySelector(`#${CSS.escape(activeId)}`)?.focus();
    }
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
    } else if (kind === "worldBook") {
      container.innerHTML = renderWorldBookList(this.state, this.ui);
    } else {
      container.innerHTML = renderPresetVarList(this.state, this.ui);
    }
  }
  switchTab(tab) {
    if (this.ui.tab === tab)
      return;
    this.scrollByTab.set(this.ui.tab, this.bodyEl.scrollTop);
    this.ui.tab = tab;
    this.bodyEl.scrollTop = 0;
    this.navEl.innerHTML = renderNav(tab, this.state, this.mode);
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
        if (tab === "more" && sec) {
          if (sec === "more_bridge")
            this.ui.settingsTab = "preset";
          else if (sec === "more_appearance")
            this.ui.settingsTab = "look";
          else if (sec === "more_guide" || sec.startsWith("guide_"))
            this.ui.settingsTab = "guide";
          else if (sec === "more_maintenance" || sec === "more_ownership" || sec === "more_modules") {
            this.ui.settingsTab = "system";
          } else {
            this.ui.settingsTab = "ai";
            if (sec === "more_world_books" || sec === "more_cortex" || sec === "more_recall_log") {
              this.ui.openSections.add("more_memory");
            } else if (sec === "more_prompt_delivery" || sec === "more_dec_log") {
              this.ui.openSections.add("more_advanced");
            }
          }
        }
        if (sec)
          this.ui.openSections.add(sec);
        this.switchTab(tab);
        if (sec) {
          this.bodyEl.querySelector(`[data-section="${sec}"]`)?.scrollIntoView({ block: "start" });
        }
        return;
      }
      case "settings_tab":
        this.ui.settingsTab = target.dataset.sub ?? "ai";
        this.bodyEl.scrollTop = 0;
        this.renderBody();
        return;
      case "set_decision_profile_btn":
        if (!target.dataset.value)
          return;
        this.send({ type: "update_config", config: { ...this.state.config, decisionProfile: target.dataset.value } });
        return;
      case "set_recall_mode_btn":
        if (!target.dataset.value)
          return;
        this.send({ type: "update_config", config: { ...this.state.config, memoryRecallMode: target.dataset.value } });
        return;
      case "set_prompt_delivery_mode": {
        const mode = target.dataset.value === "macros" ? "macros" : "injection";
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            promptDelivery: { ...this.state.config.promptDelivery, delivery: mode }
          }
        });
        return;
      }
      case "set_prompt_role": {
        const role = target.dataset.value === "user" || target.dataset.value === "assistant" ? target.dataset.value : "system";
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            promptDelivery: {
              ...this.state.config.promptDelivery,
              placement: { ...this.state.config.promptDelivery.placement, role }
            }
          }
        });
        return;
      }
      case "set_touch_scroll_mode": {
        const val = target.dataset.value;
        const mode = val === "native" || val === "guarded" ? val : "auto";
        this.send({
          type: "update_config",
          config: { ...this.state.config, touchScrollMode: mode }
        });
        return;
      }
      case "dismiss_resolved_suggestion": {
        const id = target.dataset.id;
        if (!id)
          return;
        if (!this.ui.dismissedResolvedIds)
          this.ui.dismissedResolvedIds = new Set;
        this.ui.dismissedResolvedIds.add(id);
        this.renderBody();
        return;
      }
      case "dismiss_duplicate_hint": {
        const id = target.dataset.id;
        if (!id)
          return;
        if (!this.ui.dismissedDuplicateIds)
          this.ui.dismissedDuplicateIds = new Set;
        this.ui.dismissedDuplicateIds.add(id);
        this.renderBody();
        return;
      }
      case "merge_duplicate_hint": {
        const sourceId = target.dataset.source;
        const targetId = target.dataset.target;
        if (!sourceId || !targetId)
          return;
        this.send({ type: "merge_character", sourceId, targetId });
        return;
      }
      case "save_bookmark": {
        const input = this.bodyEl.querySelector("#wc-bookmark-label");
        const label = input?.value.trim() ?? "";
        this.send({ type: "save_bookmark", label });
        if (input)
          input.value = "";
        return;
      }
      case "refresh_world_books":
        if (!this.markBusy("refresh_world_books"))
          return;
        this.send({ type: "refresh_world_books" });
        return;
      case "set_world_book_mode": {
        const mode = target.dataset.value === "manual" ? "manual" : "auto";
        this.send({ type: "set_world_book_mode", mode });
        return;
      }
      case "remove_world_book": {
        const bookId = target.dataset.id;
        if (!bookId)
          return;
        this.send({ type: "toggle_world_book", bookId });
        return;
      }
      case "toggle_world_book_opt": {
        const key = target.dataset.key;
        if (key !== "feedPreTurn" && key !== "feedPostTurn" && key !== "dedupeRecall")
          return;
        const cur = this.state.config.worldBookContext;
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            worldBookContext: { ...cur, [key]: !cur[key] }
          }
        });
        return;
      }
      case "copy_director_macro": {
        const macro = "{{weft_director}}";
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(macro).then(() => this.showToast("ok", `Copied ${macro}`), () => this.showToast("info", `Macro: ${macro}`));
        } else {
          this.showToast("info", `Macro: ${macro}`);
        }
        return;
      }
      case "preview_prompt":
        if (!this.markBusy("preview_prompt"))
          return;
        this.send({ type: "preview_prompt", chatId: this.state.chatId });
        return;
      case "repair_turn":
        if (!this.markBusy("repair_turn"))
          return;
        this.send({ type: "repair_turn", chatId: this.state.chatId });
        return;
      case "catchup_threads":
        if (!this.markBusy("catchup_threads"))
          return;
        this.send({ type: "catchup_threads", chatId: this.state.chatId });
        return;
      case "tidy_memory": {
        const scope = target.dataset.scope === "seeds" ? "seeds" : "lore";
        if (!this.markBusy("tidy_memory"))
          return;
        this.send({ type: "tidy_memory", chatId: this.state.chatId, scope });
        return;
      }
      case "generate_sample_preview":
        if (!this.markBusy("generate_sample_preview"))
          return;
        this.ui.samplePreviewError = null;
        this.send({ type: "generate_sample_preview", chatId: this.state.chatId });
        return;
      case "toggle_show_provisional":
        this.ui.showProvisional = !this.ui.showProvisional;
        this.renderBody();
        return;
      case "move_float_tab": {
        const tabId = target.dataset.tab;
        const dir = Number(target.dataset.dir);
        if (!tabId || dir !== -1 && dir !== 1)
          return;
        const cur = [...this.state.config.floatingTabs ?? FLOATING_TAB_IDS];
        const idx = cur.indexOf(tabId);
        const swap = idx + dir;
        if (idx < 0 || swap < 0 || swap >= cur.length)
          return;
        [cur[idx], cur[swap]] = [cur[swap], cur[idx]];
        this.send({ type: "update_config", config: { ...this.state.config, floatingTabs: cur } });
        return;
      }
      case "set_composer_mode_btn":
        if (!target.dataset.value)
          return;
        this.send({ type: "update_config", config: { ...this.state.config, composerSendMode: target.dataset.value } });
        return;
      case "refresh_state":
        this.showToast("info", "Syncing preset & state…");
        this.send({ type: "get_state" });
        return;
      case "cast_filter":
        this.ui.castFilter = target.dataset.filter ?? "all";
        this.renderBody();
        return;
      case "home_view":
        this.ui.homeView = target.dataset.sub;
        this.redrawInPlace();
        return;
      case "board_view":
        this.ui.boardView = target.dataset.sub;
        this.redrawInPlace();
        return;
      case "world_view":
        this.ui.worldView = target.dataset.sub;
        this.redrawInPlace();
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
        this.updateListOnly(id.startsWith("wb_codex_") ? "codex" : "cast");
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
        this.send({ type: "edit_world", patch: { arc: target.dataset.arc, locks: { arc: false } } });
        return;
      case "set_world_phase_btn":
        this.send({ type: "edit_world", patch: { phase: target.dataset.phase, locks: { phase: false } } });
        return;
      case "unlock_world_lock": {
        const key = target.dataset.key;
        if (key !== "arc" && key !== "phase")
          return;
        this.send({ type: "edit_world", patch: { locks: { [key]: false } } });
        this.showToast("ok", `${key === "arc" ? "Arc" : "Scene phase"} unlocked — will sync from next reply.`);
        return;
      }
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
        this.send({ type: "edit_character", id: target.dataset.id, patch: { presence: next, locks: { presence: false } } });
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
      case "merge_character": {
        const sourceId = target.dataset.id;
        if (!sourceId)
          return;
        const select = this.bodyEl.querySelector(`#wc-merge-target-${sourceId}`);
        const targetId = select?.value ?? "";
        if (!targetId) {
          this.showToast("info", "Pick a character to merge into first.");
          return;
        }
        this.send({ type: "merge_character", sourceId, targetId });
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
        this.send({ type: "dismiss_flag", id: target.dataset.id, ids: target.dataset.ids?.split(",") });
        return;
      case "dismiss_last_error":
        this.send({ type: "dismiss_last_error", chatId: this.state.chatId });
        return;
      case "queue_audit_fix":
        if (!target.dataset.id)
          return;
        this.send({ type: "queue_audit_fix", flagId: target.dataset.id });
        return;
      case "queue_director_note": {
        const input = this.bodyEl.querySelector("#wc-director-note-input");
        const whenEl = this.bodyEl.querySelector("#wc-director-when-input");
        const ttlEl = this.bodyEl.querySelector("#wc-director-ttl-input");
        const text = input?.value.trim() ?? "";
        if (!text) {
          this.showToast("error", "Enter a nudge for the next turn.");
          return;
        }
        const whenVal = whenEl?.value.trim() ? Number(whenEl.value.trim()) : undefined;
        const ttlVal = ttlEl?.value.trim() ? Number(ttlEl.value.trim()) : undefined;
        this.send({
          type: "queue_director_note",
          text,
          kind: "custom",
          ...Number.isFinite(whenVal) && whenVal > 0 ? { whenTurn: Math.floor(whenVal) } : {},
          ...Number.isFinite(ttlVal) && ttlVal >= 0 ? { ttl: Math.floor(ttlVal) } : {}
        });
        if (input)
          input.value = "";
        if (whenEl)
          whenEl.value = "";
        if (ttlEl)
          ttlEl.value = "";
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
      case "know_reveal": {
        const id = target.dataset.id;
        if (!id)
          return;
        if (!this.ui.revealedSpoilers.delete(id))
          this.ui.revealedSpoilers.add(id);
        this.renderBody();
        return;
      }
      case "rollback_keep":
      case "rollback_undo":
        this.send({ type: action });
        return;
      case "fork_compare": {
        const pick = (id) => this.bodyEl.querySelector(id)?.value;
        this.send({ type: "fork_compare", a: pick("#wc-fork-a"), b: pick("#wc-fork-b") });
        return;
      }
      case "page_write":
        this.send({
          type: "page_write",
          characterId: this.bodyEl.querySelector("#wc-page-who")?.value,
          kind: target.dataset.kind
        });
        return;
      case "page_remove":
        this.send({ type: "page_remove", id: target.dataset.id });
        return;
      case "tug_thread":
        this.send({
          type: "queue_director_note",
          text: `${target.dataset.name} has been absent a while. Bring them back naturally: a message, a visit or a mention with weight.`
        });
        return;
      case "promise_nudge": {
        const p = this.state.promises?.find((x) => x.id === target.dataset.id);
        if (p)
          this.send({ type: "queue_director_note", text: `Let ${p.who}'s promise surface this turn: ${p.text}` });
        return;
      }
      case "promise_add": {
        const who = this.bodyEl.querySelector("#wc-promise-who")?.value ?? "";
        const input = this.bodyEl.querySelector("#wc-promise-text");
        const text = input?.value.trim() ?? "";
        if (!who || !text)
          return;
        this.send({ type: "edit_promise", op: "add", who, text });
        if (input)
          input.value = "";
        return;
      }
      case "promise_toggle":
      case "promise_remove":
        this.send({ type: "edit_promise", op: action.slice(8), id: target.dataset.id });
        return;
      case "cloth_save": {
        const svg = buildClothSvg(this.state.meterHistory);
        if (!svg)
          return;
        const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "weft-cloth.svg";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
      case "arc_write":
        this.send({ type: "write_plans" });
        return;
      case "arc_approve":
      case "arc_planted":
      case "arc_skipped":
      case "arc_back":
      case "arc_save":
      case "arc_remove": {
        const id = target.dataset.id;
        const field = (name) => this.bodyEl.querySelector(`[id="wc-arc-${name}-${id}"]`)?.value;
        this.send({ type: "edit_plan", op: action.slice(4), id, title: field("title"), beats: field("beats") });
        return;
      }
      case "auto_undo":
        this.send({ type: "undo_auto", id: target.dataset.id });
        return;
      case "grow_write":
        this.send({ type: "write_growth" });
        return;
      case "grow_approve":
      case "grow_save":
      case "grow_remove": {
        const id = target.dataset.id;
        const note = this.bodyEl.querySelector(`[id="wc-grow-note-${id}"]`)?.value;
        this.send({ type: "edit_growth", op: action.slice(5), id, note });
        return;
      }
      case "int_refresh_conns":
        this.send({ type: "refresh_writer_connections" });
        return;
      case "int_add":
      case "int_save":
      case "int_toggle":
      case "int_remove": {
        const id = target.dataset.id;
        const suffix = id ? `-${id}` : "";
        const field = (name) => this.bodyEl.querySelector(`[id="wc-int-${name}${suffix}"]`);
        const who = field("who")?.value.trim();
        const plan = field("plan")?.value.trim();
        const trigger = field("trigger")?.value.trim();
        if (action === "int_add" && (!who || !plan))
          return;
        this.send({ type: "edit_intention", op: action.slice(4), id, who, plan, trigger });
        if (action === "int_add")
          for (const n of ["who", "plan", "trigger"]) {
            const el = field(n);
            if (el)
              el.value = "";
          }
        return;
      }
      case "know_add": {
        const input = this.bodyEl.querySelector("#wc-secret-text");
        const text = input?.value.trim() ?? "";
        if (!text)
          return;
        this.send({ type: "edit_knowledge", op: "add", text });
        if (input)
          input.value = "";
        return;
      }
      case "know_cycle":
      case "know_import":
      case "know_remove":
      case "know_accept":
      case "know_dismiss":
        this.send({ type: "edit_knowledge", op: action.slice(5), id: target.dataset.id, characterId: target.dataset.character });
        return;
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
        const config = { ...this.state.config, theme };
        this.pickedTheme = { theme, until: Date.now() + 1e4 };
        this.update({ ...this.state, config });
        this.send({ type: "update_config", config });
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
      case "save_gemini_connection": {
        const key = target.dataset.key ?? "new";
        const input = (name) => this.bodyEl.querySelector(`#wc-gemini-${key}-${name}`);
        const value = (name) => input(name)?.value.trim() ?? "";
        const url = value("apiUrl");
        if (!value("name") || key === "new" && !value("apiKey")) {
          this.showToast("error", "A name and API key are required.");
          return;
        }
        if (url && !/^https?:\/\//i.test(url)) {
          this.showToast("error", "API URL must start with http:// or https://");
          return;
        }
        this.send({
          type: "save_gemini_connection",
          connection: {
            id: key === "new" ? undefined : `gemini:${key}`,
            name: value("name"),
            apiKey: value("apiKey"),
            model: value("model"),
            apiUrl: url
          }
        });
        for (const name of ["name", "apiKey", "model", "apiUrl"]) {
          const el = input(name);
          if (el)
            el.value = "";
        }
        this.ui.openSections.delete(`gemini_${key}`);
        return;
      }
      case "delete_gemini_connection":
        if (target.dataset.armed !== "1") {
          target.dataset.armed = "1";
          target.textContent = "Tap again to delete";
          return;
        }
        this.send({ type: "delete_gemini_connection", id: `gemini:${target.dataset.key}` });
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
      case "reset_settings": {
        if (!this.ui.confirmResetSettings) {
          this.ui.confirmResetSettings = true;
          if (this.resetConfirmTimer)
            clearTimeout(this.resetConfirmTimer);
          this.resetConfirmTimer = setTimeout(() => {
            if (this.ui.confirmResetSettings) {
              this.ui.confirmResetSettings = false;
              this.renderBody();
            }
          }, 4000);
          this.renderBody();
          return;
        }
        this.ui.confirmResetSettings = false;
        if (this.resetConfirmTimer) {
          clearTimeout(this.resetConfirmTimer);
          this.resetConfirmTimer = null;
        }
        if (!this.markBusy("reset_settings"))
          return;
        this.send({
          type: "reset_settings",
          keepConnection: this.ui.resetKeepConnection !== false
        });
        return;
      }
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
        const pr = this.mountRoot.parentElement;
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
    } else if (action === "toggle_floating_btn" && el instanceof HTMLInputElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, floatingButton: el.checked }
      });
    } else if (action === "toggle_dialogue_colors" && el instanceof HTMLInputElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, dialogueColors: el.checked }
      });
    } else if (action === "toggle_reset_keep_conn" && el instanceof HTMLInputElement) {
      this.ui.resetKeepConnection = el.checked;
    } else if (action === "toggle_cortex_enabled" && el instanceof HTMLInputElement) {
      const cur = this.state.config.cortexMemory ?? { enabled: false, topK: 6, maxChars: 600 };
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          cortexMemory: { ...cur, enabled: el.checked }
        }
      });
    } else if (action === "toggle_world_book_enabled" && el instanceof HTMLInputElement) {
      const cur = this.state.config.worldBookContext;
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          worldBookContext: { ...cur, enabled: el.checked }
        }
      });
    } else if (action === "toggle_world_book" && el instanceof HTMLInputElement) {
      const bookId = el.dataset.id;
      if (!bookId)
        return;
      this.send({ type: "toggle_world_book", bookId });
    } else if (action === "toggle_float_tab" && el instanceof HTMLInputElement) {
      const tabId = el.dataset.tab;
      if (!tabId)
        return;
      const cur = new Set(this.state.config.floatingTabs ?? FLOATING_TAB_IDS);
      if (el.checked)
        cur.add(tabId);
      else if (cur.size > 1)
        cur.delete(tabId);
      else {
        el.checked = true;
        this.showToast("info", "Keep at least one tab visible.");
        return;
      }
      const activeTabs = this.state.config.floatingTabs ?? FLOATING_TAB_IDS;
      const next = [
        ...activeTabs.filter((id) => cur.has(id)),
        ...FLOATING_TAB_IDS.filter((id) => cur.has(id) && !activeTabs.includes(id))
      ];
      this.send({ type: "update_config", config: { ...this.state.config, floatingTabs: next } });
    } else if (action === "set_prompt_position" && el instanceof HTMLSelectElement) {
      const pos = el.value === "pre_history" || el.value === "prompt_end" || el.value === "in_history" ? el.value : "post_history";
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          promptDelivery: {
            ...this.state.config.promptDelivery,
            placement: { ...this.state.config.promptDelivery.placement, position: pos }
          }
        }
      });
    } else if (action === "set_prompt_depth" && el instanceof HTMLInputElement) {
      const num = Math.max(0, Math.min(100, Math.floor(Number(el.value) || 0)));
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          promptDelivery: {
            ...this.state.config.promptDelivery,
            placement: { ...this.state.config.promptDelivery.placement, depth: num }
          }
        }
      });
    } else if (action === "set_place_setting" && el instanceof HTMLSelectElement) {
      this.send({ type: "set_place_setting", value: el.value });
    } else if (action === "set_intention_connection" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, intentionConnectionId: el.value } });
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
      this.ui.samplePreviewText = null;
      this.send({
        type: "set_preset_vars",
        changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.checked ? 1 : 0 }]
      });
    } else if (action === "set_preset_var_select" && el instanceof HTMLSelectElement) {
      this.ui.samplePreviewText = null;
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    } else if (action === "set_preset_var_number" && el instanceof HTMLInputElement) {
      const num = Number(el.value);
      if (Number.isFinite(num)) {
        this.ui.samplePreviewText = null;
        this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: num }] });
      }
    } else if (action === "set_preset_var_text" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
      this.ui.samplePreviewText = null;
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
    } else if (bind === "worldBookSearch") {
      this.ui.worldBookSearch = el.value;
      listKind = "worldBook";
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
    if (details.open) {
      this.ui.openSections.add(key);
      const before = details.getBoundingClientRect().top;
      details.parentElement?.querySelectorAll(":scope > details.wc-fold[open]").forEach((other) => {
        if (other !== details)
          other.open = false;
      });
      this.bodyEl.scrollTop += details.getBoundingClientRect().top - before;
    } else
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
  let floating = null;
  let presetTabRoot = null;
  const drawerTab = ctx.ui?.registerDrawerTab?.({
    id: "weft_companion",
    title: "Weft Companion",
    shortName: "Weft",
    description: "The loom behind your story: live cast, scene clock, codex, preset bridge and Decision Director.",
    keywords: ["weft", "slowburn", "journal", "codex", "relations", "timeskip", "cyoa"],
    iconSvg: ICONS.inputAction
  });
  const mountRoot = drawerTab?.root ?? drawerTab?.element ?? null;
  if (mountRoot) {
    shell = new WeftJournalShell(ctx, mountRoot);
    floating = new WeftFloatingLauncher({
      host: ctx,
      shell,
      drawerRoot: mountRoot,
      onOpen: () => {
        const liveChatId = ctx.composer?.getState ? ctx.composer.getState().chatId ?? null : activeChatId;
        activeChatId = liveChatId;
        ctx.sendToBackend({ type: "get_state", chatId: liveChatId });
      },
      onDockToDrawer: () => {
        drawerTab?.activate?.();
      }
    });
    if (drawerTab?.onActivate) {
      let activateTimers = [];
      const unsubActivate = drawerTab.onActivate(() => {
        floating?.close({ dock: true });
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
    cleanupFns.push(() => floating?.destroy());
    cleanupFns.push(() => shell?.destroy());
    if (drawerTab?.destroy)
      cleanupFns.push(() => drawerTab.destroy?.());
  }
  const inputAction = ctx.ui?.registerInputBarAction?.({
    id: "weft_open",
    label: "Weft Companion",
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
      floating?.update(statePayload);
      applyDialogueColorCss(statePayload.config.dialogueColors !== false, statePayload.rawCast?.characters ?? []);
      updatePresetTabSummary(statePayload);
      const flagCount = statePayload.auditFlags.filter((f) => !f.dismissed).length;
      drawerTab?.setBadge?.(flagCount > 0 ? String(flagCount) : null);
    } else if (type === "toast") {
      const level = payload.level === "ok" || payload.level === "error" ? payload.level : "info";
      shell?.showToast(level, String(payload.text ?? ""));
    } else if (type === "decision_test") {
      shell?.setDecisionTest(Boolean(payload.ok), String(payload.message ?? ""));
    } else if (type === "prompt_preview" && payload.preview) {
      shell?.setPromptPreview(payload.preview);
    } else if (type === "sample_preview") {
      shell?.setSamplePreview(Boolean(payload.ok), String(payload.text ?? ""), payload.error ? String(payload.error) : null);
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
  removeDialogueColorCss();
  ctx?.dom?.cleanup?.();
}
export {
  setup,
  teardown
};
