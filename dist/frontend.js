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
  copy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
  dock: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="14" y1="4" x2="14" y2="20"/></svg>`,
  orb: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h10a2.5 2.5 0 0 1 2.5 2.5v15L12 16l-7.5 4.5z"/><path d="M9 8.5h6M10.5 11.5h3"/></svg>`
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
function buildV4Styles() {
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
  nocturne: {
    id: "nocturne",
    label: "Nocturne",
    scheme: "dark",
    bg: "#0b0e13",
    bgGlow: "rgba(227, 184, 104, 0.11)",
    surface: "#12161f",
    surfaceAlt: "#181d29",
    surfaceLift: "#212737",
    border: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(227, 184, 104, 0.28)",
    text: "#f3efe7",
    textDim: "#b8b6ad",
    textMute: "#7e828f",
    accent: "#e3b868",
    accent2: "#c89742",
    accentSoft: "rgba(227, 184, 104, 0.14)",
    accentText: "#f5d79b",
    accentInk: "#151108",
    ok: "#58d4b0",
    okSoft: "rgba(88, 212, 176, 0.13)",
    warn: "#f0ad58",
    warnSoft: "rgba(240, 173, 88, 0.13)",
    danger: "#f27474",
    dangerSoft: "rgba(242, 116, 116, 0.14)",
    bond: "#58d4b0",
    spark: "#f28cb1",
    heat: "#f29d5e",
    hp: "#ef6c6c",
    sp: "#e5b96b",
    mp: "#6eb2f7",
    xp: "#a898f7"
  },
  aurora: {
    id: "aurora",
    label: "Aurora",
    scheme: "dark",
    bg: "#081014",
    bgGlow: "rgba(88, 212, 232, 0.12)",
    surface: "#0e191f",
    surfaceAlt: "#14232c",
    surfaceLift: "#1b2e39",
    border: "rgba(176, 232, 244, 0.09)",
    borderStrong: "rgba(95, 212, 232, 0.28)",
    text: "#ebf6f8",
    textDim: "#9ebbc2",
    textMute: "#6e8b93",
    accent: "#5fd4e8",
    accent2: "#35acc4",
    accentSoft: "rgba(95, 212, 232, 0.14)",
    accentText: "#b8f0fa",
    accentInk: "#04161a",
    ok: "#5ce0a8",
    okSoft: "rgba(92, 224, 168, 0.13)",
    warn: "#f0be5e",
    warnSoft: "rgba(240, 190, 94, 0.13)",
    danger: "#f27676",
    dangerSoft: "rgba(242, 118, 118, 0.14)",
    ...DARK_METERS
  },
  terracotta: {
    id: "terracotta",
    label: "Dusk",
    scheme: "dark",
    bg: "#120f0d",
    bgGlow: "rgba(222, 122, 84, 0.12)",
    surface: "#1a1512",
    surfaceAlt: "#231c18",
    surfaceLift: "#2e241f",
    border: "rgba(244, 212, 192, 0.09)",
    borderStrong: "rgba(222, 122, 84, 0.3)",
    text: "#f7f0ea",
    textDim: "#c5b3a7",
    textMute: "#8c7a6e",
    accent: "#e07e57",
    accent2: "#bd5f3c",
    accentSoft: "rgba(224, 126, 87, 0.15)",
    accentText: "#f9c8b3",
    accentInk: "#1a0b05",
    ok: "#6dc497",
    okSoft: "rgba(109, 196, 151, 0.14)",
    warn: "#eebb5d",
    warnSoft: "rgba(238, 187, 93, 0.14)",
    danger: "#f07167",
    dangerSoft: "rgba(240, 113, 103, 0.15)",
    ...DARK_METERS
  },
  paper: {
    id: "paper",
    label: "Paper",
    scheme: "light",
    bg: "#f5f1e8",
    bgGlow: "rgba(184, 74, 45, 0.07)",
    surface: "#fffdf9",
    surfaceAlt: "#ede8dd",
    surfaceLift: "#e3dcd0",
    border: "rgba(26, 25, 23, 0.1)",
    borderStrong: "rgba(26, 25, 23, 0.22)",
    text: "#1a1917",
    textDim: "#57534e",
    textMute: "#7d7770",
    accent: "#b84a2d",
    accent2: "#94381f",
    accentSoft: "rgba(184, 74, 45, 0.1)",
    accentText: "#8a321a",
    accentInk: "#ffffff",
    ok: "#167550",
    okSoft: "rgba(22, 117, 80, 0.1)",
    warn: "#9c620a",
    warnSoft: "rgba(156, 98, 10, 0.1)",
    danger: "#b22e35",
    dangerSoft: "rgba(178, 46, 53, 0.1)",
    ...LIGHT_METERS
  },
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
  const p = THEME_PALETTES[theme] ?? THEME_PALETTES.nocturne;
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
        <span class="wc-float-title">Weft Companion</span>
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
.wc-fab{position:relative !important;left:0 !important;top:0 !important;width:100% !important;height:100% !important;}`;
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
      this.winTitleMetaEl.textContent = `T${turn}`;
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

// src/v4/runtime/config.ts
var COMPANION_THEMES = [
  "nocturne",
  "aurora",
  "terracotta",
  "paper",
  "obsidian",
  "cobalt",
  "emerald",
  "violet",
  "amber",
  "slate",
  "rose",
  "crimson",
  "ivory"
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
var FLOATING_TAB_IDS = [
  "home",
  "cast",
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

// src/v4/director/focus.ts
var CORRECTION_PRIORITY = [
  "godmode",
  "omniscience",
  "backbone_fold",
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
var ARC_ORDER = ["Setup", "Escalation", "Complication", "Crisis", "Resolution"];
var ARC_SHORT = {
  Setup: "Setup",
  Escalation: "Rising",
  Complication: "Twist",
  Crisis: "Crisis",
  Resolution: "End"
};
var PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"];
var HOME_CARD_LABELS = {
  scene: "Scene Masthead",
  turn_changes: "Turn Deltas",
  actions: "Choice Mirror (opt-in)",
  cast: "Cast Chemistry",
  rpg: "RPG Vitals",
  quests: "Deadlines",
  events: "Timers & Pulse"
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
function meterBar(label, value, max, cls, stage = "") {
  const known = value !== null && value !== undefined;
  const pct = known && max > 0 ? Math.max(0, Math.min(100, Math.round(value / max * 100))) : 0;
  return `
    <div class="wc-bar-row wc-m-${cls}">
      <div class="wc-bar-meta">
        <span class="wc-bar-name">${esc(label)}${stage ? ` <span class="wc-bar-stage">· ${esc(stage)}</span>` : ""}</span>
        <span>${known ? `${esc(value)}/${esc(max)}` : "—"}</span>
      </div>
      <div class="wc-bar"><div class="wc-bar-fill" style="width:${pct}%"></div></div>
    </div>
  `;
}
function formatTrendBadge(delta) {
  if (!delta)
    return "";
  const up = delta > 0;
  return `<span class="wc-trend ${up ? "up" : "down"}">${up ? "↑ +" : "↓ "}${esc(delta)}</span>`;
}
function miniMeterBar(label, value, cls, trend) {
  const known = value !== null && value !== undefined;
  const pct = known ? Math.max(0, Math.min(100, Math.round(value))) : 0;
  return `
    <div class="wc-mini-bar wc-m-${cls}">
      <div class="wc-mini-bar-meta"><span>${esc(label)}${formatTrendBadge(trend)}</span><span>${known ? esc(value) : "—"}</span></div>
      <div class="wc-mini-track"><div class="wc-mini-fill" style="width:${pct}%"></div></div>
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
function renderHeader(state) {
  if (!state) {
    return `<div class="wc-brand"><span class="wc-live-dot idle"></span><span class="wc-brand-mark">Weft</span><span class="wc-brand-turn">…</span></div>`;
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
      <span class="wc-live-dot${state.chatId === "__preview__" ? " idle" : ""}"></span>
      <span class="wc-brand-mark">Weft</span>
      <span class="wc-brand-turn">T${esc(turn)}</span>
    </div>
    <div class="wc-health" role="status" aria-live="polite">
      <button class="wc-status-link ${presetCls}" data-action="go_section" data-tab="more" data-section="more_bridge" type="button" title="Preset Bridge"><span class="wc-dot"></span>${presetShort}</button>
      <button class="wc-status-link ${aiCls}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button" title="Decision Director"><span class="wc-dot"></span>${esc(aiShort)}</button>
      ${conflictCount > 0 ? `<button class="wc-status-link danger" data-action="go_section" data-tab="more" data-section="more_bridge" type="button"><span class="wc-dot"></span>${conflictCount}</button>` : ""}
    </div>
    <button class="wc-icon-btn" data-action="refresh_state" type="button" aria-label="Refresh state and preset" title="Sync">${ICONS.refresh}</button>
  `;
}
var NAV_TAB_LABELS = {
  home: "Director",
  cast: "Cast",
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
function renderHome(state, ui) {
  const pv = state.publicView;
  const isEmpty = pv.turn === 0;
  const hidden = new Set(state.config.homeLayout.hidden);
  const queue = state.directorQueue ?? [];
  const lastRecall = state.lastRecall;
  const lastTick = state.lastWorldTick;
  const lastDec = state.decisionLog[0] ?? null;
  const cards = {};
  cards.scene = isEmpty ? `
      <div class="wc-tile hero">
        <div class="wc-head">
          <span class="wc-eyebrow">Companion · v${esc(state.version)}</span>
          <span class="wc-tag accent">${esc(pv.world.arc ?? "Setup")}</span>
        </div>
        <div class="wc-hero-place">Ready to co-direct your story</div>
        <div class="wc-subtle">Your behind-the-scenes memory, pacing, offscreen world, and quality guardrails — without duplicating what&rsquo;s already in chat.</div>
        <div class="wc-ready-list">
          <div class="wc-ready-row">
            <div class="wc-ready-left">
              <span class="wc-ready-label">Chat Binding</span>
              <span class="wc-ready-sub">${state.chatId === "__preview__" ? "Waiting for active chat" : "Connected to current chat"}</span>
            </div>
            <span class="wc-tag ${state.chatId === "__preview__" ? "warn" : "ok"}">${state.chatId === "__preview__" ? "Pending" : "Live"}</span>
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
      return "Unavailable — deterministic mode";
    const info = resolveActiveDecisionInfo(state);
    const modelBit = state.config.decisionModel || info.effectiveConn?.model || "";
    const connBit = info.selectedConn?.name ?? (state.config.decisionConnectionId || info.defaultConn?.name || "default");
    return `${esc(state.config.decisionProfile)} · ${esc(connBit)}${modelBit ? ` / ${esc(modelBit)}` : ""}`;
  })()}</span>
            </div>
            <button class="wc-tag ${state.capabilities.decisions && state.config.decisionProfile !== "deterministic" ? "accent" : ""}" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">${state.capabilities.decisions ? "Setup" : "Off"}</button>
          </div>
        </div>
        <div class="wc-row">
          ${state.capabilities.chat && state.chatId !== "__preview__" ? `<button class="wc-btn primary wc-btn-grow" data-action="recover_chat" data-mode="full" type="button">Recover Chat</button>` : ""}
          <button class="wc-btn wc-btn-grow" data-action="go_section" data-tab="more" data-section="more_bridge" type="button">Preset Bridge</button>
        </div>
        ${state.capabilities.chat && state.chatId !== "__preview__" ? `<div class="wc-row" style="justify-content:center;gap:14px">
                 <button class="wc-link-btn" data-action="recover_chat" data-mode="quick" type="button">Quick (4)</button>
                 <button class="wc-link-btn" data-action="recover_chat" data-mode="recent" type="button">Recent (12)</button>
                 <button class="wc-link-btn" data-action="migrate_v3" type="button">Migrate v3</button>
               </div>` : ""}
      </div>
    ` : `
      <div class="wc-tile hero">
        <div class="wc-head">
          <span class="wc-eyebrow">Scene · ${esc(pv.world.phase ?? "Active")}</span>
          <span class="wc-tag accent">Arc · ${esc(pv.world.arc ?? "Setup")}</span>
        </div>
        <div class="wc-hero-place">${esc(pv.world.place ?? "Current Scene")}</div>
        <div class="wc-hero-meta">
          <span class="wc-meta-item">${ICONS.clock} ${esc(pv.world.clock ?? "No clock")}</span>
          ${pv.world.weather || pv.world.temperatureC !== null ? `<span class="wc-meta-item">${esc(pv.world.weather ? /\d\s*°?\s*c\b/i.test(pv.world.weather) || pv.world.temperatureC === null ? pv.world.weather : `${pv.world.weather} · ${pv.world.temperatureC}°C` : `${pv.world.temperatureC}°C`)}</span>` : ""}
        </div>
        ${arcStepper(pv.world.arc)}
        ${state.coGmWhisper ? `<div class="wc-whisper" title="What Weft Companion did on the latest turn">${ICONS.spark} <span>${esc(state.coGmWhisper)}</span></div>` : ""}
      </div>
    `;
  const lenVar = state.preset.isWeft ? state.preset.variables.find((v) => v.name === "reply_length" && v.type === "select") : undefined;
  const paceVar = state.preset.isWeft ? state.preset.variables.find((v) => v.name === "pace" && v.type === "select") : undefined;
  const quickDialsHtml = !isEmpty && (lenVar || paceVar) ? `<div class="wc-quick-dials">
           ${lenVar ? `<label class="wc-dial"><span>Length</span><select class="wc-select wc-dial-sel" data-action="set_preset_var_select" data-block="${esc(lenVar.blockId)}" data-name="${esc(lenVar.name)}" aria-label="Quick reply length">${lenVar.options.map((o) => `<option value="${esc(o.id)}"${String(lenVar.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>` : ""}
           ${paceVar ? `<label class="wc-dial"><span>Pace</span><select class="wc-select wc-dial-sel" data-action="set_preset_var_select" data-block="${esc(paceVar.blockId)}" data-name="${esc(paceVar.name)}" aria-label="Quick pacing">${paceVar.options.map((o) => `<option value="${esc(o.id)}"${String(paceVar.value) === o.id ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>` : ""}
         </div>` : "";
  const bentoHtml = !isEmpty ? `<div class="wc-bento-3">
         <div class="wc-metric">
           <span class="wc-metric-label">Recalled</span>
           <span class="wc-metric-val accent">${lastRecall ? lastRecall.items.length : 0}</span>
           <span class="wc-metric-sub">${lastRecall ? lastRecall.dedupSkipped ? `${lastRecall.dedupSkipped} deduped` : esc(lastRecall.source) : state.config.features.memoryRecall ? "armed" : "off"}</span>
         </div>
         <div class="wc-metric">
           <span class="wc-metric-label">World Tick</span>
           <span class="wc-metric-val">${lastTick ? lastTick.items.length : state.worldPulse?.length ?? 0}</span>
           <span class="wc-metric-sub">${lastTick ? esc(lastTick.items[0]?.label ?? `T${lastTick.turn}`) : state.worldPulse?.length ? "queued pulse" : "quiet"}</span>
         </div>
         <div class="wc-metric">
           <span class="wc-metric-label">Director</span>
           <span class="wc-metric-val ${lastDec?.ok ? "ok" : ""}">${lastDec ? `${lastDec.durationMs}ms` : state.config.decisionProfile === "deterministic" ? "Det" : "Idle"}</span>
           <span class="wc-metric-sub">${lastDec ? lastDec.ok ? `T${lastDec.turn} ${lastDec.phase}` : "skipped" : esc(state.config.decisionProfile)}</span>
         </div>
       </div>` : "";
  const visibleFlags = state.auditFlags.filter((f) => !f.dismissed && isAuditFlagEnabled(f, state.config.features));
  const activeFlags = visibleFlags.slice(0, 4);
  const autoIds = new Set(state.config.features.autoCorrect && state.config.ownership.audits !== "disabled" ? selectAutoCorrections(visibleFlags, state.publicView.turn).map((f) => f.id) : []);
  const flagsHtml = activeFlags.length ? `<div class="wc-tile warn-tile">
         <div class="wc-head">
           <span class="wc-eyebrow" style="color:var(--wc-warn)">Quality Guardrails · ${activeFlags.length}</span>
           <button class="wc-link-btn" data-action="go_section" data-tab="more" data-section="more_guardrails" type="button">Settings</button>
         </div>
         ${activeFlags.map((f) => {
    const fixArmed = queue.some((n) => n.sourceFlagId === f.id);
    return `<div class="wc-alert-item">
               <div class="wc-row-between">
                 <span class="wc-alert-msg">${esc(f.message)}</span>
                 <span class="wc-mono wc-mute">T${esc(f.turn)}</span>
               </div>
               ${f.excerpt ? `<div class="wc-alert-quote">&ldquo;${esc(f.excerpt)}&rdquo;</div>` : ""}
               <div class="wc-row" style="padding-top:2px">
                 ${fixArmed ? `<span class="wc-tag ok">Fix armed</span>` : autoIds.has(f.id) ? `<span class="wc-tag ok">Auto-fix next turn</span>` : `<button class="wc-btn xs primary" data-action="queue_audit_fix" data-id="${esc(f.id)}" type="button">Fix on Next Regen</button>`}
                 <button class="wc-btn ghost xs" data-action="dismiss_flag" data-id="${esc(f.id)}" type="button">Dismiss</button>
               </div>
             </div>`;
  }).join("")}
       </div>` : "";
  const offscreenNpc = state.publicView.cast.find((c) => c.presence === "offscreen") ?? null;
  const topTimer = pv.world.activeTimers[0] ?? null;
  const directorHtml = state.chatId !== "__preview__" ? `<div class="wc-tile console">
           <div class="wc-head">
             <span class="wc-eyebrow" style="color:var(--wc-accent-text)">Director&rsquo;s Queue</span>
             <span class="wc-row" style="gap:5px">
               ${state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="repair_turn" type="button" title="Rebuild missing Weft state block from latest reply">${ICONS.refresh} Repair</button>` : ""}
               ${queue.length ? `<span class="wc-tag accent">${queue.length}</span><button class="wc-btn ghost xs" data-action="clear_director_queue" type="button">Clear</button>` : `<span class="wc-mono wc-mute">secret</span>`}
             </span>
           </div>
           ${queue.length ? `<div class="wc-stack" style="gap:6px">
                    ${queue.map((n) => {
    const sched = n.status === "dormant" && typeof n.whenTurn === "number" ? `<span class="wc-tag" style="margin-right:4px">T${esc(n.whenTurn)}</span>` : n.ttl === 0 ? `<span class="wc-tag ok" style="margin-right:4px">sticky</span>` : (n.remainingTurns ?? n.ttl ?? 1) > 1 ? `<span class="wc-tag accent" style="margin-right:4px">${esc(n.remainingTurns ?? n.ttl)}t</span>` : "";
    return `<div class="wc-queue-item${n.kind === "guardrail" ? " guardrail" : ""}">
                          <span style="min-width:0;flex:1">${n.kind === "guardrail" ? `<span class="wc-tag warn" style="margin-right:5px">Fix</span>` : ""}${sched}${esc(n.text)}</span>
                          <button class="wc-btn ghost xs" style="min-height:22px;padding:0 5px" data-action="remove_director_note" data-id="${esc(n.id)}" type="button" aria-label="Remove queued note">&times;</button>
                        </div>`;
  }).join("")}
                  </div>` : ""}
           <div class="wc-nowrap">
             <input class="wc-input" id="wc-director-note-input" data-bind="directorNote" type="text" maxlength="280" placeholder="Nudge next turn…" aria-label="Director note for next turn" />
             <button class="wc-btn primary sm" data-action="queue_director_note" type="button">Queue</button>
           </div>
           <details class="wc-recall-run" data-section="home_queue_more"${ui?.openSections.has("home_queue_more") ? " open" : ""}>
             <summary>
               <span class="wc-mono" style="color:var(--wc-text-dim)">+ Schedule &amp; Vibes</span>
               <span class="wc-chev">${ICONS.chevDown}</span>
             </summary>
             <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
               <div class="wc-row" style="gap:6px">
                 <label class="wc-row wc-mono wc-mute" style="gap:4px">Turn <input class="wc-input wc-num-input" id="wc-director-when-input" type="number" min="1" placeholder="next" title="Optional turn number to trigger (blank = next turn)" aria-label="Trigger turn number" /></label>
                 <label class="wc-row wc-mono wc-mute" style="gap:4px">TTL <input class="wc-input wc-num-input" id="wc-director-ttl-input" type="number" min="0" max="20" placeholder="1t" title="Turns to stay armed (0 = sticky)" aria-label="Turns to stay armed" /></label>
               </div>
               <div class="wc-chip-row">
                 <button class="wc-chip" data-action="quick_director_note" data-kind="pace" data-text="Lean into slow-burn tension: lingering eye contact, subtext, and held-back feeling. Do not rush." type="button">Slow Burn</button>
                 <button class="wc-chip" data-action="quick_director_note" data-kind="complication" data-text="Heighten dramatic tension with sharp subtext, stakes, or a looming risk." type="button">Tension</button>
                 <button class="wc-chip" data-action="quick_director_note" data-kind="atmosphere" data-text="Keep it grounded, warm, and domestic — small shared habits and quiet comfort." type="button">Domestic</button>
                 <button class="wc-chip" data-action="quick_director_note" data-kind="complication" data-text="Drop an unexpected complication, interruption, or comedic misfire to shake up the beat." type="button">Chaos</button>
                 <button class="wc-chip" data-action="quick_director_note" data-kind="pace" data-text="Quiet aftercare beat: check-ins, closeness, grounding details, and emotional breathing room." type="button">Aftercare</button>
                 ${offscreenNpc ? `<button class="wc-chip" data-action="quick_director_note" data-kind="comms" data-text="Have ${esc(offscreenNpc.name)} send a brief, natural in-character text message." type="button">Text ${esc(offscreenNpc.name)}</button>` : ""}
                 ${topTimer ? `<button class="wc-chip" data-action="quick_director_note" data-kind="timer" data-text="Naturally foreshadow or advance the active timer: ${esc(topTimer.label)}." type="button">Advance timer</button>` : ""}
               </div>
             </div>
           </details>
         </div>` : "";
  const highlightCast = [...pv.cast].filter((c) => c.pinned || c.presence === "present").slice(0, 4);
  cards.cast = highlightCast.length ? `<div class="wc-tile">
         <div class="wc-head">
           <span class="wc-eyebrow">Cast Chemistry</span>
           <button class="wc-btn ghost xs" data-action="go_tab" data-tab="cast" type="button">All (${pv.cast.length})</button>
         </div>
         <div class="wc-ledger">
           ${highlightCast.map((c) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:7px">
                 <div class="wc-npc-top">
                   <div class="wc-avatar sm ${c.presence === "present" ? "present" : ""}">${esc(initialChar(c.name))}</div>
                   <div style="min-width:0;flex:1">
                     <div class="wc-npc-name" style="font-size:0.88rem">${esc(c.name)}</div>
                     <div class="wc-npc-sub">${esc(c.mood || c.roles[0] || c.presence)}</div>
                   </div>
                   <span class="wc-tag ${c.presence === "present" ? "ok" : ""}">${esc(c.presence === "present" ? "here" : "away")}</span>
                 </div>
                 <div class="wc-npc-meters">
                   ${miniMeterBar("Bond", c.meters.bond?.value ?? null, "bond")}
                   ${miniMeterBar("Spark", c.meters.spark?.value ?? null, "spark")}
                   ${miniMeterBar("Heat", c.meters.heat?.value ?? null, "heat")}
                 </div>
               </div>`).join("")}
         </div>
       </div>` : "";
  const duePulse = (state.worldPulse ?? []).slice(0, 2);
  cards.events = pv.world.activeTimers.length || duePulse.length ? `<div class="wc-tile">
         <div class="wc-head">
           <span class="wc-eyebrow">Ticking &amp; Offscreen</span>
           <button class="wc-btn ghost xs" data-action="go_tab" data-tab="world" type="button">World</button>
         </div>
         <div class="wc-ledger">
           ${pv.world.activeTimers.slice(0, 3).map((t) => `<div class="wc-ledger-row"><span class="wc-ledger-title">${esc(t.label)}</span>${t.remainingTurns !== null ? `<span class="wc-tag ${t.remainingTurns <= 1 ? "danger" : "warn"}">${esc(t.remainingTurns)}t</span>` : ""}</div>`).join("")}
           ${duePulse.filter((p) => p.kind === "offscreen_npc").map((p) => `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(p.label)}</span><span class="wc-mute">${esc(p.summary)}</span></div><button class="wc-btn xs" data-action="quick_director_note" data-kind="${esc(p.actionKind)}" data-text="${esc(p.actionNote)}" type="button">${esc(p.actionLabel)}</button></div>`).join("")}
         </div>
       </div>` : "";
  cards.quests = state.deadlines.length ? `<div class="wc-tile">
         <div class="wc-head"><span class="wc-eyebrow">Deadlines</span><span class="wc-mono wc-mute">${state.deadlines.length}</span></div>
         <div class="wc-ledger">
           ${state.deadlines.map((d) => {
    const urgent = d.minutesRemaining !== null && d.minutesRemaining < 60;
    const rem = d.minutesRemaining === null ? d.deadline : d.minutesRemaining < 0 ? `Past (${d.deadline})` : `${Math.floor(d.minutesRemaining / 60)}h ${d.minutesRemaining % 60}m`;
    return `<div class="wc-ledger-row"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(d.objectiveText)}</span><span class="wc-mute">${esc(d.questTitle)}</span></div><span class="wc-tag ${d.minutesRemaining !== null && d.minutesRemaining < 0 ? "danger" : urgent ? "warn" : ""}">${esc(rem)}</span></div>`;
  }).join("")}
         </div>
       </div>` : "";
  cards.rpg = pv.rpg.hasStatus ? `<div class="wc-tile">
         <div class="wc-head">
           <span class="wc-eyebrow">${esc(pv.rpg.name ?? "Vitals")} · Lv ${esc(pv.rpg.level ?? "?")}${pv.rpg.rank ? ` · ${esc(pv.rpg.rank)}` : ""}</span>
           ${pv.rpg.cash ? `<span class="wc-mono" style="color:var(--wc-ok)">${esc(pv.rpg.cash.raw)}</span>` : ""}
         </div>
         <div class="wc-grid-2">
           ${pv.rpg.hp ? meterBar("HP", pv.rpg.hp.current, pv.rpg.hp.maximum ?? pv.rpg.hp.current, "hp") : ""}
           ${pv.rpg.sp ? meterBar("SP", pv.rpg.sp.current, pv.rpg.sp.maximum ?? pv.rpg.sp.current, "sp") : ""}
           ${pv.rpg.mp ? meterBar("MP", pv.rpg.mp.current, pv.rpg.mp.maximum ?? pv.rpg.mp.current, "mp") : ""}
           ${pv.rpg.xp ? meterBar("XP", pv.rpg.xp.current, pv.rpg.xp.maximum ?? 100, "xp") : ""}
         </div>
       </div>` : "";
  const ch = pv.lastTurnChanges;
  cards.turn_changes = ch ? `<details class="wc-fold" data-section="home_deltas">
         <summary>
           <span>Turn ${esc(ch.turn)} Deltas</span>
           <span class="wc-row">${ch.elapsedMinutes !== null ? `<span class="wc-tag">+${esc(ch.elapsedMinutes)}m</span>` : ""}<span class="wc-chev">${ICONS.chevDown}</span></span>
         </summary>
         <div class="wc-fold-body">
           <div class="wc-row">
             ${ch.castAdded.length ? `<span class="wc-tag ok">+${ch.castAdded.length} cast</span>` : ""}
             ${ch.threadsAdded.length ? `<span class="wc-tag">+${ch.threadsAdded.length} thread</span>` : ""}
             ${ch.timersAdded.length ? `<span class="wc-tag warn">+${ch.timersAdded.length} timer</span>` : ""}
             ${ch.newLore.length ? `<span class="wc-tag">+${ch.newLore.length} lore</span>` : ""}
             ${ch.newDocuments ? `<span class="wc-tag">+${ch.newDocuments} doc</span>` : ""}
             ${ch.newArtifacts ? `<span class="wc-tag">+${ch.newArtifacts} prop</span>` : ""}
             ${ch.newDiceCount ? `<span class="wc-tag accent">${ch.newDiceCount} roll</span>` : ""}
             ${ch.expiredEffects.length ? `<span class="wc-tag warn">${ch.expiredEffects.length} expired</span>` : ""}
             ${ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded > 0 ? `<span class="wc-tag">+${ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded} msg</span>` : ""}
             ${!ch.castAdded.length && !ch.threadsAdded.length && !ch.timersAdded.length && !ch.newLore.length && !ch.newDocuments && !ch.newArtifacts && !ch.newDiceCount && !ch.expiredEffects.length && !(ch.phoneMessagesAdded + ch.discordMessagesAdded + ch.twitterPostsAdded) ? `<span class="wc-mute">Quiet beat — no state changes.</span>` : ""}
           </div>
         </div>
       </details>` : "";
  const actions = pv.latestActions;
  cards.actions = actions.length ? `<div class="wc-tile flush">
         <div class="wc-head" style="padding:11px 14px 9px">
           <span class="wc-eyebrow">Choice Mirror</span>
           <span class="wc-mono wc-mute">${actions.length} · ${esc(state.config.composerSendMode)}</span>
         </div>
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
  const recap = state.previouslyOn;
  const recapHtml = recap && state.chatId !== "__preview__" ? `<details class="wc-fold" data-section="home_previously_on">
           <summary>
             <span>Previously On&hellip;</span>
             <span class="wc-row"><span class="wc-mono wc-mute">T${esc(recap.turn)}</span><span class="wc-chev">${ICONS.chevDown}</span></span>
           </summary>
           <div class="wc-fold-body">
             <div style="font-weight:600;font-size:0.84rem">${esc(recap.headline)}</div>
             <div class="wc-mute">${esc(recap.settingLine)}</div>
             ${recap.presentNames.length ? `<div class="wc-row">${recap.presentNames.map((n) => `<span class="wc-tag ok">${esc(n)}</span>`).join("")}</div>` : ""}
             ${recap.chapterSummary ? `<div class="wc-stack" style="gap:2px"><div class="wc-eyebrow" style="margin-top:3px">${esc(recap.chapterSummary.label)}</div><div class="wc-subtle">${esc(recap.chapterSummary.text)}</div></div>` : ""}
             ${recap.meterShifts.length ? `<div class="wc-stack" style="gap:2px"><div class="wc-eyebrow" style="margin-top:3px">Relationship Shifts</div>${recap.meterShifts.map((s) => `<div class="wc-mono wc-mute">${esc(s)}</div>`).join("")}</div>` : ""}
             ${recap.openHooks.length ? `<div class="wc-stack" style="gap:2px"><div class="wc-eyebrow" style="margin-top:3px">Open Hooks</div>${recap.openHooks.map((h) => `<div class="wc-mute">${esc(h)}</div>`).join("")}</div>` : ""}
             <div class="wc-row" style="justify-content:flex-end;padding-top:2px">
               <button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Copy Recap</button>
               <button class="wc-btn ghost xs" data-action="go_tab" data-tab="world" type="button">Chronicle</button>
             </div>
           </div>
         </details>` : "";
  const recallFoldHtml = lastRecall && state.chatId !== "__preview__" ? `<details class="wc-fold" data-section="home_last_recall">
           <summary>
             <span>Memory Recall Inspector</span>
             <span class="wc-row"><span class="wc-tag">${lastRecall.items.length} used</span><span class="wc-chev">${ICONS.chevDown}</span></span>
           </summary>
           <div class="wc-fold-body">
             ${lastRecall.items.length ? `<div class="wc-ledger">${lastRecall.items.map((item) => `<div class="wc-ledger-row">
                         <div class="wc-ledger-main"><span class="wc-ledger-title">${esc(item.label)}</span><span class="wc-mute">${esc(item.text)}</span></div>
                         <span class="wc-tag">${esc(item.kind)} T${esc(item.turn)}</span>
                       </div>`).join("")}</div>` : `<div class="wc-mute">No extra memories needed last turn (${esc(lastRecall.dedupSkipped)} already in context).</div>`}
           </div>
         </details>` : "";
  const orderedKeys = state.config.homeLayout.order.filter((id) => !hidden.has(id) && cards[id]);
  const bodyCards = orderedKeys.filter((id) => id !== "scene").map((id) => cards[id]);
  const errorBannerHtml = state.lastError ? `<div class="wc-error-banner" role="alert">
         <div class="wc-error-banner-head">
           <span class="wc-tag danger">Decision Error</span>
           <button class="wc-btn ghost xs" style="min-height:22px;padding:0 5px" data-action="dismiss_last_error" type="button" aria-label="Dismiss error">&times;</button>
         </div>
         <div class="wc-error-banner-msg">${esc(state.lastError)}</div>
         <div class="wc-row" style="gap:6px">
           <button class="wc-btn xs primary" data-action="go_section" data-tab="more" data-section="more_intelligence" type="button">Check AI</button>
           <button class="wc-btn xs" data-action="test_decision" type="button">${ICONS.bolt} Retest</button>
         </div>
       </div>` : "";
  const bookmarks = state.backups.filter((b) => b.kind === "chat" && b.reason.startsWith("Bookmark:"));
  const bookmarkHtml = state.chatId !== "__preview__" ? `<details class="wc-fold" data-section="home_bookmarks"${ui?.openSections.has("home_bookmarks") ? " open" : ""}>
           <summary>
             <span>Save Points</span>
             <span class="wc-row"><span class="wc-mono wc-mute">${bookmarks.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span>
           </summary>
           <div class="wc-fold-body" style="padding-top:8px">
             <div class="wc-nowrap">
               <input class="wc-input" id="wc-bookmark-label" type="text" maxlength="50" placeholder="Before big choice…" aria-label="Bookmark label" />
               <button class="wc-btn sm primary" data-action="save_bookmark" type="button">Save</button>
             </div>
             ${bookmarks.length ? `<div class="wc-ledger">${bookmarks.slice(0, 5).map((b) => `<div class="wc-ledger-row">
                         <div class="wc-ledger-main">
                           <span class="wc-ledger-title">${esc(b.reason.replace(/^Bookmark:\s*/i, ""))}</span>
                           <span class="wc-mono wc-mute">${esc(b.createdAt.slice(0, 16).replace("T", " "))}</span>
                         </div>
                         <button class="wc-btn ghost xs" data-action="restore_backup" data-id="${esc(b.id)}" type="button">Restore</button>
                       </div>`).join("")}</div>` : `<div class="wc-mute">No save points yet. Save one before a risky choice.</div>`}
           </div>
         </details>` : "";
  return `${errorBannerHtml}${orderedKeys.includes("scene") ? cards.scene : ""}${quickDialsHtml}${bentoHtml}${flagsHtml}${directorHtml}${bodyCards.join("")}${bookmarkHtml}${recapHtml}${recallFoldHtml}`;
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
    return `<div class="wc-tile wc-empty"><div>No characters match this view.</div><div class="wc-mute">Add one above, recover chat, or check Weft&rsquo;s tracker mode.</div></div>`;
  }
  return list.map((c, idx) => {
    const revealed = state.config.autoRevealSpoilers || ui.revealedSpoilers.has(c.id);
    const hasPrivate = Boolean(c.thought || c.secret);
    const dossierKey = `npc_${c.id}`;
    const isOpen = ui.openSections.has(dossierKey) ? " open" : "";
    const lazyCls = idx >= 5 ? " wc-lazy" : "";
    return `<details class="wc-cast-card${lazyCls}" data-section="${esc(dossierKey)}"${isOpen}>
        <summary class="wc-npc-summary">
          <div class="wc-npc-top">
            <div class="wc-avatar ${c.presence === "present" ? "present" : ""}">${esc(initialChar(c.name))}</div>
            <div style="min-width:0;flex:1">
              <div class="wc-npc-name">${esc(c.name)}${c.pinned ? ` <span style="color:var(--wc-accent-text);font-size:0.72rem">★</span>` : ""}</div>
              <div class="wc-npc-sub">${esc(c.roles[0] || "Character")}${c.mood ? ` · ${esc(c.mood)}` : ""}${c.aliases.length ? ` · ${esc(c.aliases[0])}` : ""}</div>
            </div>
            <span class="wc-tag ${c.presence === "present" ? "ok" : ""}">${esc(c.presence === "present" ? "here" : "away")}</span>
            <span class="wc-chev">${ICONS.chevDown}</span>
          </div>
          <div class="wc-npc-meters">
            ${miniMeterBar("Bond", c.meters.bond?.value ?? null, "bond", state.meterTrends?.[c.id]?.bond)}
            ${miniMeterBar("Spark", c.meters.spark?.value ?? null, "spark", state.meterTrends?.[c.id]?.spark)}
            ${miniMeterBar("Heat", c.meters.heat?.value ?? null, "heat", state.meterTrends?.[c.id]?.heat)}
          </div>
        </summary>
        <div class="wc-npc-dossier">
          <div class="wc-row-between">
            <div class="wc-row">
              <button class="wc-btn xs ${c.presence === "present" ? "active" : ""}" data-action="toggle_char_presence" data-id="${esc(c.id)}" data-presence="${esc(c.presence)}" type="button">${c.presence === "present" ? "Move Away" : "Bring Here"}</button>
              <button class="wc-btn xs${c.pinned ? " active" : ""}" data-action="toggle_pin" data-id="${esc(c.id)}" data-pinned="${c.pinned ? "1" : "0"}" type="button">${ICONS.pin} ${c.pinned ? "Pinned" : "Pin"}</button>
            </div>
          </div>
          <div class="wc-stack" style="gap:6px">
            ${meterBar("Bond", c.meters.bond?.value ?? null, 100, "bond", c.meters.bond?.stage ?? "")}
            ${meterBar("Spark", c.meters.spark?.value ?? null, 100, "spark", c.meters.spark?.stage ?? "")}
            ${meterBar("Heat", c.meters.heat?.value ?? null, 100, "heat", c.meters.heat?.stage ?? "")}
          </div>
          <div class="wc-row">
            <button class="wc-btn xs wc-mono" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="bond" data-delta="-2" type="button">B−2</button>
            <button class="wc-btn xs wc-mono" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="bond" data-delta="2" type="button">B+2</button>
            <button class="wc-btn xs wc-mono" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="spark" data-delta="-2" type="button">S−2</button>
            <button class="wc-btn xs wc-mono" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="spark" data-delta="2" type="button">S+2</button>
            ${c.meters.heat ? `<button class="wc-btn xs wc-mono" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="heat" data-delta="-5" type="button">H−5</button><button class="wc-btn xs wc-mono" data-action="nudge_meter" data-id="${esc(c.id)}" data-meter="heat" data-delta="5" type="button">H+5</button>` : ""}
          </div>
          <div class="wc-row">
            <button class="wc-btn xs${c.locks.bond ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="bond" data-locked="${c.locks.bond ? "1" : "0"}" type="button">${c.locks.bond ? ICONS.lock : ICONS.unlock} Bond</button>
            <button class="wc-btn xs${c.locks.spark ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="spark" data-locked="${c.locks.spark ? "1" : "0"}" type="button">${c.locks.spark ? ICONS.lock : ICONS.unlock} Spark</button>
            <button class="wc-btn xs${c.locks.heat ? " active" : ""}" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="heat" data-locked="${c.locks.heat ? "1" : "0"}" type="button">${c.locks.heat ? ICONS.lock : ICONS.unlock} Heat</button>
            ${c.locks.presence ? `<button class="wc-btn xs active" data-action="toggle_char_lock" data-id="${esc(c.id)}" data-field="presence" data-locked="1" type="button" title="Presence is locked — tap to let Weft update it">${ICONS.lock} Presence</button>` : ""}
          </div>
          <details class="wc-recall-run" data-section="npc_manage_${esc(c.id)}"${ui.openSections.has(`npc_manage_${c.id}`) ? " open" : ""}>
            <summary><span class="wc-mono" style="color:var(--wc-text-dim)">Manage (merge / delete)</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
              ${state.rawCast.characters.length > 1 ? `<div class="wc-nowrap" style="gap:6px">
                       <select class="wc-select" id="wc-merge-target-${esc(c.id)}" style="flex:1;min-height:30px;padding:3px 7px;font-size:0.72rem" aria-label="Merge ${esc(c.name)} into character">
                         <option value="">Merge into…</option>
                         ${state.rawCast.characters.filter((other) => other.id !== c.id).map((other) => `<option value="${esc(other.id)}">${esc(other.name)}${other.roles[0] ? ` (${esc(other.roles[0])})` : ""}</option>`).join("")}
                       </select>
                       <button class="wc-btn ghost xs" data-action="merge_character" data-id="${esc(c.id)}" type="button">Merge</button>
                     </div>` : ""}
              <button class="wc-btn xs${ui.pendingDeleteId === c.id ? " danger" : " ghost"}" style="align-self:flex-start" data-action="delete_character" data-id="${esc(c.id)}" type="button">${ui.pendingDeleteId === c.id ? "Confirm Delete?" : "Delete character"}</button>
            </div>
          </details>
          ${c.mood || c.outfit || c.activity || c.want || c.addresses.length ? `<div class="wc-stack" style="gap:3px">
                   ${c.want ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Wants:</strong> ${esc(c.want)}</div>` : ""}
                   ${c.activity ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Doing:</strong> ${esc(c.activity)}</div>` : ""}
                   ${c.outfit ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Wearing:</strong> ${esc(c.outfit)}</div>` : ""}
                   ${c.addresses.length ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Calls:</strong> ${esc(c.addresses.map((a) => `${a.speaker} → ${a.term}`).join(" · "))}</div>` : ""}
                 </div>` : ""}
          ${hasPrivate ? `<div class="wc-spoiler">
                   <div class="wc-row-between">
                     <span class="wc-eyebrow">Private Notes</span>
                     <button class="wc-btn ghost xs" data-action="toggle_spoiler" data-id="${esc(c.id)}" type="button">${ICONS.eye} ${revealed ? "Hide" : "Reveal"}</button>
                   </div>
                   ${revealed ? `<div class="wc-stack" style="gap:3px">
                            ${c.thought ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Thought:</strong> ${esc(c.thought)}</div>` : ""}
                            ${c.secret ? `<div class="wc-subtle"><strong style="color:var(--wc-text)">Secret:</strong> ${esc(c.secret)}</div>` : ""}
                          </div>` : ""}
                 </div>` : ""}
          <div class="wc-mono wc-mute">Updated T${esc(c.lastUpdatedTurn)}${c.lastPresentTurn !== null ? ` · Last present T${esc(c.lastPresentTurn)}` : ""}</div>
        </div>
      </details>`;
  }).join("");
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
         <div class="wc-head">
           <span class="wc-eyebrow" style="color:var(--wc-warn)">Possible Duplicates · ${dupHints.length}</span>
         </div>
         <div class="wc-ledger">
           ${dupHints.map((d) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:5px">
                 <div class="wc-row-between">
                   <span class="wc-ledger-title">${esc(d.sourceName)} &rarr; ${esc(d.targetName)}</span>
                   <span class="wc-tag">${esc(d.reason)}</span>
                 </div>
                 <div class="wc-row" style="gap:6px">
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
    ["pinned", "Pin", pinCount]
  ].map(([id, label, count]) => `<button class="wc-tab${ui.castFilter === id ? " active" : ""}" data-action="cast_filter" data-filter="${id}" type="button" aria-pressed="${ui.castFilter === id ? "true" : "false"}">${label} <span class="wc-tab-n">${count}</span></button>`).join("")}
      </div>
      ${hiddenProvCount > 0 ? `<div class="wc-row-between" style="padding:0 2px">
               <span class="wc-mute">${hiddenProvCount} provisional mention${hiddenProvCount > 1 ? "s" : ""}</span>
               <button class="wc-link-btn" data-action="toggle_show_provisional" type="button">${ui.showProvisional ? "Hide" : "Show"}</button>
             </div>` : ""}
    </div>
    ${dupBannerHtml}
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
    <div class="wc-list-stack" data-list="cast">${renderCastList(state, ui)}</div>
  `;
}
function renderWorld(state, ui) {
  const w = state.rawWorld;
  const dismissedRes = ui.dismissedResolvedIds ?? new Set;
  const resolvedSuggestions = (state.resolvedSuggestions ?? []).filter((s) => !dismissedRes.has(s.id));
  const resolvedBannerHtml = resolvedSuggestions.length ? `<div class="wc-tile warn-tile">
         <div class="wc-head">
           <span class="wc-eyebrow" style="color:var(--wc-warn)">Looks Resolved in LumiBooks · ${resolvedSuggestions.length}</span>
         </div>
         <div class="wc-ledger">
           ${resolvedSuggestions.map((s) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:5px">
                 <div class="wc-row-between">
                   <span class="wc-ledger-title">${esc(s.label)}</span>
                   <span class="wc-tag">${esc(s.kind)}</span>
                 </div>
                 <span class="wc-mute">${esc(s.chapterLabel)}: &ldquo;${esc(s.evidence)}&rdquo;</span>
                 <div class="wc-row" style="gap:6px">
                   <button class="wc-btn xs primary" data-action="${s.kind === "timer" ? "set_timer_status" : "set_thread_status"}" data-id="${esc(s.targetId)}" data-status="resolved" type="button">Mark resolved</button>
                   <button class="wc-btn ghost xs" data-action="dismiss_resolved_suggestion" data-id="${esc(s.id)}" type="button">Dismiss</button>
                 </div>
               </div>`).join("")}
         </div>
       </div>` : "";
  return `
    <div class="wc-tile hero">
      <div class="wc-head">
        <span class="wc-eyebrow">Scene · ${esc(w.phase ?? "Early Simmer")}</span>
        <span class="wc-row" style="gap:5px">
          ${w.locks?.arc ? `<button class="wc-btn ghost xs" data-action="unlock_world_lock" data-key="arc" type="button" title="Arc is locked to your manual pick — tap to let Weft update it">${ICONS.lock} Arc</button>` : ""}
          ${w.locks?.phase ? `<button class="wc-btn ghost xs" data-action="unlock_world_lock" data-key="phase" type="button" title="Scene phase is locked to your manual pick — tap to let Weft update it">${ICONS.lock} Scene</button>` : ""}
          <span class="wc-tag accent">Arc · ${esc(w.arc ?? "Setup")}</span>
        </span>
      </div>
      <div class="wc-hero-place">${esc(w.place?.raw ?? "No location tracked")}</div>
      <div class="wc-hero-meta">
        <span class="wc-meta-item">${ICONS.clock} ${esc(w.clock?.raw ?? "No clock")}</span>
        ${w.weather ? `<span>${esc(w.weather)}</span>` : ""}
      </div>
      ${arcStepper(w.arc)}
      <div class="wc-chip-row" style="padding-top:2px">
        ${PHASES.map((p) => `<button class="wc-chip${w.phase === p ? " active" : ""}" data-action="set_world_phase_btn" data-phase="${p}" type="button">${p}</button>`).join("")}
      </div>
    </div>

    <details class="wc-fold" data-section="world_edit_scene"${ui.openSections.has("world_edit_scene") ? " open" : ""}>
      <summary><span>Edit Clock, Place &amp; Weather</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
      <div class="wc-fold-body">
        <input class="wc-input" id="wc-edit-clock" placeholder="Monday, 14 Oct, 19:30" value="${esc(w.clock?.raw ?? "")}" aria-label="Scene clock" />
        <input class="wc-input" id="wc-edit-place" placeholder="Marine Drive | Rainy pier" value="${esc(w.place?.raw ?? "")}" aria-label="Scene location" />
        <input class="wc-input" id="wc-edit-weather" placeholder="Light mist, 24°C" value="${esc(w.weather ?? "")}" aria-label="Scene weather" />
        <button class="wc-btn sm primary" data-action="save_world_scene" type="button">Save &amp; Lock</button>
      </div>
    </details>

    <details class="wc-fold" data-section="world_timeskip"${ui.openSections.has("world_timeskip") ? " open" : ""}>
      <summary><span>Timeskip</span><span class="wc-row"><span class="wc-mono wc-mute">composer</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
      <div class="wc-fold-body" style="padding-top:8px">
        <div class="wc-chip-row">
          ${["15 minutes", "1 hour", "3 hours", "next morning", "next day"].map((span) => `<button class="wc-chip" data-action="preset_timeskip" data-span="${span}" type="button">+ ${span}</button>`).join("")}
        </div>
        <div class="wc-grid-2-resp">
          <input class="wc-input" data-bind="timeskipSpan" placeholder="Span, e.g. 2 hours" value="${esc(ui.timeskipSpan)}" aria-label="Timeskip duration" />
          <input class="wc-input" data-bind="timeskipActivity" placeholder="Activity (optional)" value="${esc(ui.timeskipActivity)}" aria-label="Timeskip activity" />
        </div>
        <button class="wc-btn sm primary" data-action="insert_timeskip" type="button">Insert [Skip: …]</button>
      </div>
    </details>

    ${(state.worldPulse?.length ?? 0) > 0 || state.lastWorldTick ? `<div class="wc-tile">
             <div class="wc-head">
               <span class="wc-eyebrow">World Pulse &middot; Offscreen Lives</span>
               <span class="wc-tag ${state.config.features.worldTick ? "ok" : ""}">${state.config.features.worldTick ? state.lastWorldTick ? `T${esc(state.lastWorldTick.turn)}` : "Live" : "Off"}</span>
             </div>
             ${state.worldPulse && state.worldPulse.length ? `<div class="wc-ledger">
                      ${state.worldPulse.slice(0, 5).map((item) => `<div class="wc-ledger-row">
                            <div class="wc-ledger-main">
                              <span class="wc-ledger-title">${esc(item.label)} <span class="wc-tag ${item.urgent ? "warn" : ""}" style="margin-left:4px">${esc(item.kind === "timer_due" ? "Timer" : item.kind === "seed_ripe" ? `Seed ${item.staleTurns}t` : `Away ${item.staleTurns}t`)}</span></span>
                              <span class="wc-mute">${esc(item.summary)}</span>
                            </div>
                            <button class="wc-btn xs" data-action="quick_director_note" data-kind="${esc(item.actionKind)}" data-text="${esc(item.actionNote)}" type="button">${esc(item.actionLabel)}</button>
                          </div>`).join("")}
                    </div>` : `<div class="wc-mute">No offscreen ripples due right now.</div>`}
             ${state.lastWorldTick ? `<div class="wc-mono wc-mute">Last tick T${esc(state.lastWorldTick.turn)}${state.lastWorldTick.npcLivesActive ? " · npc_lives" : ""}${state.lastWorldTick.timeskipTriggered ? " · skip" : ""}: ${esc(state.lastWorldTick.items.map((i) => i.label).join(", "))}</div>` : ""}
           </div>` : ""}

    ${resolvedBannerHtml}

    <div class="wc-tile">
      <div class="wc-head">
        <span class="wc-eyebrow">Plot Threads</span>
        <span class="wc-row" style="gap:6px">
          ${state.laggingCount > 0 && state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="catchup_threads" type="button">Catch-Up (${state.laggingCount})</button>` : ""}
          <span class="wc-mono wc-mute">${w.threads.length}</span>
        </span>
      </div>
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-add-thread-text" placeholder="Add plot thread…" aria-label="New thread" />
        <button class="wc-btn sm primary" data-action="add_thread" type="button">Add</button>
      </div>
      ${w.threads.length ? `<div class="wc-ledger">
               ${w.threads.map((t) => `<div class="wc-ledger-row">
                     <div class="wc-ledger-main">
                       <span class="wc-ledger-title">${esc(t.text)}</span>
                       <span class="wc-mono wc-mute">T${esc(t.firstSeenTurn)}–T${esc(t.lastSeenTurn)} · ${esc(t.status === "active" && !t.activeInLatest ? "held" : t.status)}</span>
                     </div>
                     <button class="wc-btn ghost xs" data-action="set_thread_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Resolve" : "Reopen"}</button>
                   </div>`).join("")}
             </div>` : `<div class="wc-mute">No threads tracked yet.</div>`}
    </div>

    <div class="wc-tile">
      <div class="wc-head">
        <span class="wc-eyebrow">Timers &amp; Seeds</span>
        <span class="wc-row" style="gap:6px">
          ${w.seeds.filter((s) => s.status === "active").length >= 2 && state.capabilities.generation ? `<button class="wc-btn ghost xs" data-action="tidy_memory" data-scope="seeds" type="button">Tidy</button>` : ""}
          <span class="wc-mono wc-mute">${w.timers.length + w.seeds.length}</span>
        </span>
      </div>
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-add-timer-label" placeholder="Timer label…" style="flex:1" aria-label="Timer label" />
        <input class="wc-input" id="wc-add-timer-turns" type="number" min="0" placeholder="Turns" style="width:74px;flex:0 0 74px" aria-label="Turns remaining" />
        <button class="wc-btn sm primary" data-action="add_timer" type="button">Add</button>
      </div>
      ${w.timers.length || w.seeds.length ? `<div class="wc-ledger">
               ${w.timers.map((t) => `<div class="wc-ledger-row">
                     <div class="wc-ledger-main">
                       <span class="wc-ledger-title">${esc(t.label)}</span>
                       ${t.detail ? `<span class="wc-mute">${esc(t.detail)}</span>` : ""}
                     </div>
                     <div class="wc-row" style="flex-wrap:nowrap">
                       <span class="wc-tag ${t.status === "active" ? t.remainingTurns !== null && t.remainingTurns <= 1 ? "danger" : "warn" : ""}">${t.remainingTurns !== null ? `${esc(t.remainingTurns)}t` : esc(t.status)}</span>
                       <button class="wc-btn ghost xs" data-action="set_timer_status" data-id="${esc(t.id)}" data-status="${t.status === "active" ? "resolved" : "active"}" type="button">${t.status === "active" ? "Done" : "Open"}</button>
                     </div>
                   </div>`).join("")}
               ${w.seeds.map((s) => `<div class="wc-ledger-row">
                     <div class="wc-ledger-main">
                       <span class="wc-ledger-title">${esc(s.label)}</span>
                       ${s.detail ? `<span class="wc-mute">${esc(s.detail)}</span>` : ""}
                     </div>
                     <span class="wc-tag">${s.ageTurns !== null ? `age ${esc(s.ageTurns)}` : "seed"}</span>
                   </div>`).join("")}
             </div>` : `<div class="wc-mute">No timers or seeds yet.</div>`}
    </div>

    ${state.meterHistory && state.meterHistory.length ? `<div class="wc-tile">
             <div class="wc-head">
               <span class="wc-eyebrow">Relationship Chronicle</span>
               <span class="wc-row" style="gap:6px">
                 <span class="wc-mono wc-mute">${state.meterHistory.length}</span>
                 ${state.previouslyOn ? `<button class="wc-btn xs" data-action="copy_recap" type="button">${ICONS.copy} Recap</button>` : ""}
               </span>
             </div>
             <div class="wc-ledger">
               ${state.meterHistory.slice(0, 14).map((entry) => {
    const positive = entry.delta !== null && entry.delta > 0;
    const negative = entry.delta !== null && entry.delta < 0;
    const cls = positive ? "ok" : negative ? "danger" : "";
    const deltaLabel = entry.delta === null ? `= ${entry.after}` : `${entry.delta > 0 ? "+" : ""}${entry.delta} → ${entry.after}`;
    return `<div class="wc-ledger-row">
                     <div class="wc-ledger-main">
                       <span class="wc-ledger-title">${esc(entry.characterName)} · <span style="text-transform:capitalize">${esc(entry.meter)}</span>${entry.milestone ? ` <span class="wc-tag accent">Milestone</span>` : ""}</span>
                       <span class="wc-mono wc-mute">T${esc(entry.turn)} · ${esc(entry.source)}${entry.stageChanged ? ` · ${esc(entry.stage)}` : ""}</span>
                     </div>
                     <span class="wc-tag ${cls}">${esc(deltaLabel)}</span>
                   </div>`;
  }).join("")}
             </div>
           </div>` : ""}

    ${w.timeline.length ? `<div class="wc-tile">
             <div class="wc-head"><span class="wc-eyebrow">Timeline</span><span class="wc-mono wc-mute">${w.timeline.length}</span></div>
             <div class="wc-timeline">
               ${[...w.timeline].reverse().slice(0, 15).map((e) => `<div class="wc-tl-item ${e.kind === "timeskip" ? "timeskip" : ""}">
                 <div class="wc-row-between"><span class="wc-mono" style="color:var(--wc-text);font-weight:600">T${esc(e.turn)} · ${esc(e.kind)}</span><span class="wc-mono wc-mute">${esc(e.clockText ?? "")}</span></div>
                 <div class="wc-mute">${esc(e.place ?? "")}${e.elapsedMinutes !== null ? ` (+${esc(e.elapsedMinutes)}m)` : ""}${e.summary ? ` — ${esc(e.summary)}` : ""}</div>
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
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">Inventory</span>${r.cash ? `<span class="wc-mono" style="color:var(--wc-ok)">${esc(r.cash.raw)}</span>` : `<span class="wc-mono wc-mute">${items.length}</span>`}</div>
        ${items.length ? `<div class="wc-ledger">${items.map((i) => `<div class="wc-ledger-row"><span class="wc-ledger-title">${esc(i.name)}${i.quantity && i.quantity > 1 ? ` <span class="wc-mono wc-mute">×${esc(i.quantity)}</span>` : ""}</span><span class="wc-tag ${rarityClass(i.rarity)}">${esc(i.rarity ?? i.type ?? "item")}</span></div>`).join("")}</div>` : `<div class="wc-mute">No bag items tracked yet.</div>`}
      </div>
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">Discoveries</span><span class="wc-mono wc-mute">${discs.length}</span></div>
        ${discs.length ? `<div class="wc-ledger">${discs.map((d) => `<div class="wc-ledger-row wc-lazy"><div class="wc-ledger-main"><span class="wc-ledger-title">${esc(d.name)}</span>${d.description ? `<span class="wc-mute">${esc(d.description)}</span>` : ""}</div><span class="wc-tag">${esc(d.kind)}${d.alreadyInBagOrGear ? " · owned" : ""}</span></div>`).join("")}</div>` : `<div class="wc-mute">No item cards discovered yet.</div>`}
      </div>
    `;
  }
  if (ui.codexTab === "quests") {
    const quests = r.quests.filter((qu) => !q || qu.title.toLowerCase().includes(q));
    return quests.length ? quests.map((qu) => `<div class="wc-tile">
              <div class="wc-head"><span class="wc-title">${esc(qu.title)}</span><span class="wc-tag ${qu.status === "done" ? "ok" : qu.status === "failed" ? "danger" : "accent"}">${esc(qu.status ?? "active")}</span></div>
              <div class="wc-stack" style="gap:4px">
                ${qu.objectives.map((o) => `<div class="wc-subtle" style="display:flex;gap:7px;align-items:flex-start"><span class="wc-mono" style="color:${o.completed ? "var(--wc-ok)" : "var(--wc-text-mute)"}">${o.completed ? "✓" : "○"}</span><span>${esc(o.text)}${o.deadline ? ` <span class="wc-tag warn">by ${esc(o.deadline)}</span>` : ""}</span></div>`).join("")}
              </div>
              ${qu.rewards.length ? `<div class="wc-mute"><strong style="color:var(--wc-ok)">Rewards:</strong> ${esc(qu.rewards.join(", "))}</div>` : ""}
              ${qu.penalties.length ? `<div class="wc-mute"><strong style="color:var(--wc-danger)">Penalty:</strong> ${esc(qu.penalties.join(", "))}</div>` : ""}
            </div>`).join("") : `<div class="wc-tile wc-empty">No quests tracked yet.</div>`;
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
      <div class="wc-tile">
        <span class="wc-eyebrow">Equipment &amp; Skills</span>
        <div class="wc-ledger">
          <div class="wc-ledger-row"><span class="wc-mute">Weapons</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.weapons.map((w) => w.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Armor</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.armor.map((a) => a.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Accessories</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.accessories.map((a) => a.raw).join(", ") || "—")}</span></div>
          <div class="wc-ledger-row"><span class="wc-mute">Skills</span><span class="wc-subtle" style="text-align:right;color:var(--wc-text)">${esc(r.skills.join(", ") || "—")}</span></div>
        </div>
      </div>
      <div class="wc-tile">
        <div class="wc-head"><span class="wc-eyebrow">Dice History</span><span class="wc-mono wc-mute">${r.diceHistory.length}</span></div>
        ${r.diceHistory.length ? `<div class="wc-ledger">${[...r.diceHistory].reverse().slice(0, 15).map((d) => `<div class="wc-ledger-row wc-lazy"><div class="wc-ledger-main"><span class="wc-ledger-title">T${esc(d.turn)} · ${esc(d.who ?? "Roll")}</span><span class="wc-mute">${esc(d.action ?? "")}${d.dc !== null ? ` vs DC ${esc(d.dc)}` : ""}${d.verdict ? ` · ${esc(d.verdict)}` : ""}</span></div><span class="wc-tag ${d.arithmeticValid === false ? "danger" : d.natural === "critical" ? "ok" : d.natural === "fumble" ? "danger" : ""}">${esc(d.roll ?? "?")}${d.modifier !== null ? d.modifier >= 0 ? `+${d.modifier}` : d.modifier : ""} = ${esc(d.total ?? "?")}</span></div>`).join("")}</div>` : `<div class="wc-mute">No dice rolls recorded yet.</div>`}
      </div>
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
    const lumiCodexHtml = parsedCodex.length ? `<div class="wc-tile">
          <div class="wc-head">
            <span class="wc-eyebrow">From LumiBooks Codex</span>
            <span class="wc-tag ok">${esc(parsedCodex.length)} read-only</span>
          </div>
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
    }).join("")}</div>
        </div>` : "";
    return weftLoreHtml || lumiCodexHtml ? `${weftLoreHtml}${lumiCodexHtml}` : `<div class="wc-tile wc-empty">No lore entries yet.</div>`;
  }
  if (ui.codexTab === "docs") {
    const docs = cx.documents.filter((d) => !q || (d.title ?? "").toLowerCase().includes(q) || d.content.toLowerCase().includes(q));
    const arts = cx.artifacts.filter((a) => !q || (a.title ?? "").toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    if (!docs.length && !arts.length)
      return `<div class="wc-tile wc-empty">No documents or artifacts archived yet.</div>`;
    return [
      ...docs.map((d) => `<div class="wc-tile wc-lazy"><div class="wc-head"><span class="wc-title">${esc(d.title ?? d.kind)}</span><span class="wc-tag accent">${esc(d.kind)}</span></div><pre class="wc-pre">${esc(d.content)}</pre></div>`),
      ...arts.map((a) => `<div class="wc-tile wc-lazy"><div class="wc-head"><span class="wc-title">${esc(a.title ?? a.kind)}</span><span class="wc-tag">${esc(a.kind)}${a.containsMarkup ? " · inert" : ""}</span></div>${a.sender ? `<div class="wc-mute">From: ${esc(a.sender)}</div>` : ""}<pre class="wc-pre">${esc(a.content)}</pre></div>`)
    ].join("");
  }
  return `
    <div class="wc-tile">
      <div class="wc-head"><span class="wc-eyebrow">Phone Threads</span><span class="wc-mono wc-mute">${cm.phoneThreads.length}</span></div>
      ${cm.phoneThreads.length ? `<div class="wc-ledger">${cm.phoneThreads.map((t) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px"><div class="wc-row-between"><span class="wc-ledger-title">${esc(t.contact)}</span><span class="wc-mono wc-mute">${t.messages.length} msg${t.battery !== null ? ` · ${esc(t.battery)}%` : ""}</span></div>${t.messages.slice(-4).map((m) => `<div class="wc-subtle"><span class="wc-mono wc-mute">${esc(m.direction)} ${esc(m.time ?? "")}</span> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-mute">No phone messages archived.</div>`}
    </div>
    <div class="wc-tile">
      <div class="wc-head"><span class="wc-eyebrow">Discord</span><span class="wc-mono wc-mute">${cm.discordChannels.length}</span></div>
      ${cm.discordChannels.length ? `<div class="wc-ledger">${cm.discordChannels.map((ch) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:4px"><div class="wc-row-between"><span class="wc-ledger-title">#${esc(ch.name)}</span><span class="wc-mono wc-mute">${esc(ch.server ?? "")}${ch.onlineCount !== null ? ` · ${esc(ch.onlineCount)} on` : ""}</span></div>${ch.messages.slice(-4).map((m) => `<div class="wc-subtle"><strong style="color:var(--wc-text)">${esc(m.author ?? "?")}:</strong> ${esc(m.text)}</div>`).join("")}</div>`).join("")}</div>` : `<div class="wc-mute">No Discord channels archived.</div>`}
    </div>
    <div class="wc-tile">
      <div class="wc-head"><span class="wc-eyebrow">Twitter</span><span class="wc-mono wc-mute">${cm.twitterPosts.length}</span></div>
      ${cm.twitterPosts.length ? `<div class="wc-ledger">${cm.twitterPosts.map((p) => `<div class="wc-ledger-row" style="flex-direction:column;align-items:stretch;gap:3px"><div class="wc-ledger-title">${esc(p.author ?? "")} <span class="wc-mono wc-mute">${esc(p.handle ?? "")}</span></div><div class="wc-subtle" style="color:var(--wc-text)">${esc(p.text)}</div><div class="wc-mono wc-mute">${esc(p.metrics ?? "")} · ${p.replies.length} replies</div></div>`).join("")}</div>` : `<div class="wc-mute">No Twitter posts archived.</div>`}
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
  const featuredThemes = ["nocturne", "aurora", "terracotta", "paper"];
  const legacyThemes = COMPANION_THEMES.filter((id) => !featuredThemes.includes(id));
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
                       <div class="wc-group-row-sub">Place once in your preset. Automatic injection is paused while macro mode is active.</div>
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

      <div class="wc-group-wrap">
        <span class="wc-group-label">Sample Paragraph Preview</span>
        <div class="wc-group">
          <div class="wc-group-row col" style="gap:8px">
            <div class="wc-group-row-sub">Assembles only Weft&rsquo;s prose-shaping blocks with current dials (no history, card, or trackers).</div>
            <button class="wc-btn sm" data-action="generate_sample_preview" type="button"${busy("generate_sample_preview")}${state.capabilities.generation ? "" : " disabled"}>${state.capabilities.generation ? ui.samplePreviewText ? `${ICONS.refresh} Regenerate Sample` : `${ICONS.bolt} Generate Sample` : "Host generation unavailable"}</button>
            ${ui.samplePreviewError ? `<div class="wc-tag danger">${esc(ui.samplePreviewError)}</div>` : ""}
            ${ui.samplePreviewText ? `<div class="wc-preview-box"><div class="wc-subtle" style="color:var(--wc-text);line-height:1.55">${esc(ui.samplePreviewText)}</div></div>` : ""}
          </div>
        </div>
      </div>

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
        <span class="wc-group-label">Theme</span>
        <div class="wc-theme-grid">
          ${featuredThemes.map((id) => {
      const p = THEME_PALETTES[id];
      return `<button class="wc-theme-card${cfg.theme === id ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button" aria-pressed="${cfg.theme === id ? "true" : "false"}">
                <span class="wc-theme-mock" style="background:${p.bg}">
                  <span class="wc-theme-mock-row"><span class="wc-theme-mock-dot" style="background:${p.ok}"></span><span class="wc-theme-mock-pill" style="background:${p.accent}"></span></span>
                  <span class="wc-theme-mock-bar" style="background:${p.text}"></span>
                </span>
                <span class="wc-theme-card-foot"><span>${p.label}</span>${cfg.theme === id ? `<span style="color:var(--wc-accent-text);font-size:0.7rem">●</span>` : ""}</span>
              </button>`;
    }).join("")}
        </div>
        <details class="wc-fold" data-section="more_legacy_themes"${open("more_legacy_themes")}>
          <summary><span>More Palettes</span><span class="wc-row"><span class="wc-mono wc-mute">${legacyThemes.length}</span><span class="wc-chev">${ICONS.chevDown}</span></span></summary>
          <div class="wc-fold-body" style="padding-top:10px">
            <div class="wc-swatch-grid">
              ${legacyThemes.map((id) => {
      const p = THEME_PALETTES[id];
      return `<button class="wc-swatch${cfg.theme === id ? " active" : ""}" data-action="set_theme" data-theme="${id}" type="button" aria-pressed="${cfg.theme === id ? "true" : "false"}">
                    <span class="wc-swatch-chip" style="background:${p.bg}"><span class="wc-swatch-dot" style="background:${p.accent}"></span></span>
                    <span>${p.label}</span>
                  </button>`;
    }).join("")}
            </div>
          </div>
        </details>
      </div>

      <div class="wc-group-wrap">
        <span class="wc-group-label">Chat Access</span>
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
      </div>

      <div class="wc-group-wrap">
        <span class="wc-group-label">Director Layout</span>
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
      </div>

      <div class="wc-group-wrap">
        <span class="wc-group-label">Composer Action Mode</span>
        <div class="wc-group">
          <div class="wc-group-row col">
            <div class="wc-seg-pills" role="group" aria-label="Composer action mode">
              ${["insert", "send", "preview"].map((m) => `<button class="wc-seg-pill${cfg.composerSendMode === m ? " active" : ""}" data-action="set_composer_mode_btn" data-value="${m}" type="button">${m[0].toUpperCase() + m.slice(1)}</button>`).join("")}
            </div>
          </div>
        </div>
      </div>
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
      ["relations", "Relations (Bond/Spark/Heat)", "Assisted/Managed lets Decision AI nudge unspoken meters."],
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

      <div class="wc-group-wrap">
        <span class="wc-group-label">Backups</span>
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
      </div>

      <div class="wc-group-wrap">
        <span class="wc-group-label">Reset Settings</span>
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
      </div>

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
              <span class="wc-mute">Works with v1.4.2 (Companion), v1.4.1, and v1.3.x.</span>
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
          With the included <strong>v1.4.2 (Companion)</strong> preset, nothing was removed &mdash; it adds:
        </div>
        <div class="wc-guide-list">
          <div class="wc-guide-item">
            <div class="wc-guide-copy">
              <strong>Companion Routing (token saver)</strong>
              <span class="wc-mute">Turn on <code>companion_route</code> to inject Intimate Scenes (~2k tok) and Social Media (~1.6k tok) only when needed instead of every turn.</span>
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
              <span class="wc-mute">Assisted/Managed lets Decision AI nudge unspoken meters after a turn while respecting locks and fall_speed.</span>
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
      existing.textContent = buildV4Styles();
      return;
    }
    const style = document.createElement("style");
    style.id = STYLE_ID2;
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
    this.headerEl.innerHTML = renderHeader(this.state);
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state, this.mode);
    this.renderBody();
  }
  renderBody() {
    const prevScroll = this.bodyEl.scrollTop;
    const activeEl = this.getActiveElement();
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
        this.send({ type: "dismiss_flag", id: target.dataset.id });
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
  let floating = null;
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
