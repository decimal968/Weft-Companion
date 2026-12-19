import { CARD_THEME_PALETTES } from '../shared/constants';

export function buildWeftStyles(themeName: string): string {
  const palette = CARD_THEME_PALETTES[themeName] ?? CARD_THEME_PALETTES.crimson;
  return `
.wc-root, .wc-root * {
  box-sizing: border-box;
}
.wc-root {
  --wc-accent: ${palette.accent};
  --wc-accent-soft: ${palette.accentSoft};
  --wc-border: ${palette.border};
  --wc-text: ${palette.text};
  --wc-surface: rgba(16, 13, 16, 0.82);
  --wc-surface-elevated: rgba(255, 255, 255, 0.045);
  --wc-input-bg: rgba(0, 0, 0, 0.48);
  font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: var(--wc-text);
  height: 100%;
  display: flex;
  flex-direction: column;
  font-size: 13px;
  line-height: 1.45;
  color-scheme: dark;
  background: radial-gradient(120% 55% at 50% 0%, var(--wc-accent-soft) 0%, transparent 65%);
}

/* Hero Header */
.wc-hero {
  padding: 12px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.wc-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.wc-logo {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--wc-accent), rgba(0, 0, 0, 0.55));
  border: 1px solid var(--wc-border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);
}
.wc-brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.wc-brand-title {
  font-weight: 700;
  font-size: 13.5px;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wc-brand-sub {
  font-size: 11px;
  opacity: 0.68;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wc-scene-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.36);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11.5px;
}
.wc-scene-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wc-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--wc-accent-soft);
  border: 1px solid var(--wc-border);
  color: var(--wc-text);
  letter-spacing: 0.015em;
  white-space: nowrap;
}
.wc-pill-neutral {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.13);
}
.wc-pill-ok {
  background: rgba(34, 197, 94, 0.14);
  border-color: rgba(34, 197, 94, 0.38);
  color: #bbf7d0;
}
.wc-pill-warn {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(245, 158, 11, 0.45);
  color: #fde68a;
  cursor: pointer;
}
.wc-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 6px rgba(74, 222, 128, 0.8);
}
.wc-dot.warn {
  background: #fbbf24;
  box-shadow: 0 0 6px rgba(251, 191, 36, 0.7);
}

/* SVG Icon Navigation Bar */
.wc-nav-wrap {
  padding: 10px 14px 8px;
}
.wc-nav {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 5px;
  padding: 4px;
  border-radius: 13px;
  background: rgba(0, 0, 0, 0.44);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.wc-nav-btn {
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 9px;
  color: var(--wc-text);
  opacity: 0.62;
  padding: 7px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  transition: all 150ms ease;
}
.wc-nav-btn svg {
  width: 16px;
  height: 16px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wc-nav-btn:hover { opacity: 0.9; }
.wc-nav-btn.active {
  opacity: 1;
  background: linear-gradient(180deg, var(--wc-accent), color-mix(in srgb, var(--wc-accent) 75%, #000));
  color: #fff;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.42);
}
.wc-nav-badge {
  position: absolute;
  top: 4px;
  right: 8px;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #f59e0b;
  color: #111;
  font-size: 9.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Body & Cards */
.wc-body {
  flex: 1;
  overflow-y: auto;
  padding: 2px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.wc-card {
  background: var(--wc-surface);
  border: 1px solid rgba(255, 255, 255, 0.085);
  border-radius: 15px;
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  backdrop-filter: blur(14px);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.28);
}
.wc-card-accent {
  border-color: var(--wc-border);
  background: linear-gradient(160deg, var(--wc-accent-soft) 0%, var(--wc-surface) 42%);
}
.wc-npc-card {
  position: relative;
  overflow: hidden;
  border-left: 3px solid var(--npc-color, var(--wc-accent));
}
.wc-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-section-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.78;
  margin: 0;
}
.wc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-muted {
  opacity: 0.66;
  font-size: 11.5px;
}
.wc-empty {
  text-align: center;
  padding: 18px 14px;
  opacity: 0.72;
  font-size: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
}

/* Cast Avatars & Meter Bars with Earned Gate Tick */
.wc-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 14px;
  color: #111;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.14);
}
.wc-color-input {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}
.wc-bar-wrap {
  display: grid;
  grid-template-columns: 42px 1fr 26px auto;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}
.wc-bar {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  overflow: visible;
}
.wc-bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 240ms ease;
}
.wc-bar-bond .wc-bar-fill { background: linear-gradient(90deg, #38bdf8, #34d399); }
.wc-bar-spark .wc-bar-fill { background: linear-gradient(90deg, #f59e0b, #f472b6); }
.wc-bar-heat .wc-bar-fill { background: linear-gradient(90deg, #fb7185, #e11d48); }
.wc-gate-tick {
  position: absolute;
  top: -2px;
  bottom: -2px;
  width: 2px;
  background: rgba(255, 255, 255, 0.72);
  border-radius: 2px;
  pointer-events: none;
}

/* Segmented Pill Selectors & Theme Swatches */
.wc-seg-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.wc-seg-label {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.72;
  display: flex;
  justify-content: space-between;
}
.wc-seg {
  display: flex;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.wc-seg-opt {
  flex: 1;
  appearance: none;
  border: none;
  background: transparent;
  color: var(--wc-text);
  opacity: 0.65;
  padding: 6px 4px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  cursor: pointer;
  transition: all 130ms ease;
  white-space: nowrap;
}
.wc-seg-opt.active {
  opacity: 1;
  background: var(--wc-accent);
  color: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}
.wc-theme-grid {
  display: grid;
  grid-template-columns: repeat(9, 1fr);
  gap: 6px;
}
.wc-theme-dot {
  appearance: none;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: transform 130ms ease, border-color 130ms ease;
}
.wc-theme-dot.active {
  border-color: #ffffff;
  transform: scale(1.12);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.4);
}

/* Buttons, Inputs, Switches */
.wc-mini-btn {
  appearance: none;
  width: 23px;
  height: 23px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  line-height: 1;
}
.wc-mini-btn:hover { background: var(--wc-accent-soft); border-color: var(--wc-border); }
.wc-field { display: flex; flex-direction: column; gap: 4px; }
.wc-field label { font-size: 11px; font-weight: 600; opacity: 0.72; }
.wc-input, .wc-select, .wc-textarea {
  width: 100%;
  min-height: 36px;
  background: var(--wc-input-bg);
  color: var(--wc-text);
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 12.5px;
  outline: none;
  font-family: inherit;
}
.wc-textarea { min-height: 68px; resize: vertical; line-height: 1.4; }
.wc-input:focus, .wc-select:focus, .wc-textarea:focus {
  border-color: var(--wc-accent);
  box-shadow: 0 0 0 2px var(--wc-accent-soft);
}
.wc-range { width: 100%; accent-color: var(--wc-accent); }
.wc-btn {
  appearance: none;
  width: 100%;
  min-height: 36px;
  background: linear-gradient(180deg, var(--wc-accent), color-mix(in srgb, var(--wc-accent) 78%, #000));
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}
.wc-btn:hover { filter: brightness(1.08); }
.wc-btn-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.wc-btn-row .wc-btn { width: auto; flex: 1; }
.wc-btn-ghost {
  appearance: none;
  min-height: 31px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 9px;
  padding: 5px 10px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.wc-btn-ghost:hover { background: var(--wc-accent-soft); border-color: var(--wc-border); }
.wc-btn-danger { border-color: rgba(235, 92, 92, 0.35); color: #fca5a5; }
.wc-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.wc-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
}
.wc-toggle-row:last-child { border-bottom: none; padding-bottom: 0; }
.wc-switch {
  appearance: none;
  width: 38px;
  height: 21px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 160ms ease;
}
.wc-switch::after {
  content: "";
  position: absolute;
  top: 2.5px;
  left: 2.5px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 160ms ease;
}
.wc-switch:checked { background: var(--wc-accent); }
.wc-switch:checked::after { transform: translateX(17px); }
.wc-flag {
  background: rgba(235, 92, 92, 0.14);
  border: 1px solid rgba(235, 92, 92, 0.42);
  border-radius: 10px;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.wc-conflict {
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.38);
  border-radius: 10px;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.wc-list-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 9px 11px;
  border-radius: 11px;
  background: var(--wc-surface-elevated);
  border: 1px solid rgba(255, 255, 255, 0.075);
}
.wc-details {
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  background: var(--wc-surface);
  padding: 10px 12px;
}
.wc-details > summary {
  cursor: pointer;
  font-weight: 700;
  font-size: 12px;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wc-details > summary::after {
  content: "▾";
  opacity: 0.6;
}
.wc-pre {
  margin: 8px 0 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  opacity: 0.88;
}
`;
}
