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
  --wc-surface: rgba(18, 14, 17, 0.78);
  --wc-surface-2: rgba(255, 255, 255, 0.045);
  --wc-input-bg: rgba(0, 0, 0, 0.44);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: var(--wc-text);
  height: 100%;
  display: flex;
  flex-direction: column;
  font-size: 13px;
  line-height: 1.45;
  color-scheme: dark;
}
.wc-topbar {
  padding: 10px 14px 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-status-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.wc-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--wc-accent-soft);
  border: 1px solid var(--wc-border);
  color: var(--wc-text);
  letter-spacing: 0.01em;
}
.wc-pill-neutral {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.14);
}
.wc-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 6px rgba(74, 222, 128, 0.75);
}
.wc-dot.warn {
  background: #fbbf24;
  box-shadow: 0 0 6px rgba(251, 191, 36, 0.65);
}
.wc-tabs-wrap {
  padding: 0 14px 10px;
}
.wc-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.36);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.wc-tab {
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--wc-text);
  opacity: 0.68;
  min-height: 34px;
  padding: 6px 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 140ms ease, opacity 140ms ease, color 140ms ease;
}
.wc-tab:hover { opacity: 0.92; }
.wc-tab.active {
  opacity: 1;
  background: var(--wc-accent);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.wc-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 14px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.wc-card {
  background: var(--wc-surface);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 14px;
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24);
}
.wc-card-accent { border-color: var(--wc-border); }
.wc-section-title {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.84;
  margin: 0;
}
.wc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-muted {
  opacity: 0.68;
  font-size: 12px;
}
.wc-empty {
  text-align: center;
  padding: 16px 12px;
  opacity: 0.72;
  font-size: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
}
.wc-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
  color: #111;
  flex-shrink: 0;
}
.wc-color-input {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}
.wc-bar-wrap {
  display: grid;
  grid-template-columns: 42px 1fr 26px auto;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
}
.wc-bar {
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  overflow: hidden;
}
.wc-bar > span {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 220ms ease;
}
.wc-bar-bond > span { background: linear-gradient(90deg, #38bdf8, #34d399); }
.wc-bar-spark > span { background: linear-gradient(90deg, #f59e0b, #f472b6); }
.wc-bar-heat > span { background: linear-gradient(90deg, #fb7185, #e11d48); }
.wc-mini-btn {
  appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  line-height: 1;
}
.wc-mini-btn:hover { background: var(--wc-accent-soft); border-color: var(--wc-border); }
.wc-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.wc-field label {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.72;
  letter-spacing: 0.02em;
}
.wc-input, .wc-select, .wc-textarea {
  width: 100%;
  min-height: 35px;
  background: var(--wc-input-bg);
  color: var(--wc-text);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 9px;
  padding: 7px 10px;
  font-size: 12.5px;
  outline: none;
  font-family: inherit;
}
.wc-textarea {
  min-height: 68px;
  resize: vertical;
  line-height: 1.4;
}
.wc-input:focus, .wc-select:focus, .wc-textarea:focus {
  border-color: var(--wc-accent);
  box-shadow: 0 0 0 2px var(--wc-accent-soft);
}
.wc-range {
  width: 100%;
  accent-color: var(--wc-accent);
}
.wc-btn {
  appearance: none;
  width: 100%;
  min-height: 35px;
  background: var(--wc-accent);
  color: #ffffff;
  border: none;
  border-radius: 9px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.wc-btn:hover { filter: brightness(1.08); }
.wc-btn-row {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}
.wc-btn-row .wc-btn { width: auto; flex: 1; }
.wc-btn-ghost {
  appearance: none;
  min-height: 30px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--wc-text);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  padding: 4px 9px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.wc-btn-ghost:hover { background: var(--wc-accent-soft); border-color: var(--wc-border); }
.wc-btn-danger {
  border-color: rgba(235, 92, 92, 0.35);
  color: #fca5a5;
}
.wc-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.wc-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.wc-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
}
.wc-toggle-row:last-child { border-bottom: none; padding-bottom: 0; }
.wc-switch {
  appearance: none;
  width: 36px;
  height: 20px;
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
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 160ms ease;
}
.wc-switch:checked { background: var(--wc-accent); }
.wc-switch:checked::after { transform: translateX(16px); }
.wc-flag {
  background: rgba(235, 92, 92, 0.14);
  border: 1px solid rgba(235, 92, 92, 0.42);
  border-radius: 10px;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.wc-clock-big {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.wc-list-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--wc-surface-2);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.wc-details {
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 10px;
  background: var(--wc-surface-2);
  padding: 8px 10px;
}
.wc-details > summary {
  cursor: pointer;
  font-weight: 600;
  font-size: 12px;
  list-style: none;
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
