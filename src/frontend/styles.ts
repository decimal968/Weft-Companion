import { CARD_THEME_PALETTES } from '../shared/constants';

export function buildWeftStyles(themeName: string): string {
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
