import { CARD_THEME_PALETTES } from '../shared/constants';

export function buildWeftStyles(themeName: string): string {
  const palette = CARD_THEME_PALETTES[themeName] ?? CARD_THEME_PALETTES.crimson;
  return `
.wc-root {
  --wc-accent: ${palette.accent};
  --wc-accent-soft: ${palette.accentSoft};
  --wc-bg: ${palette.bg};
  --wc-border: ${palette.border};
  --wc-text: ${palette.text};
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--wc-text);
  background: var(--wc-bg);
  height: 100%;
  display: flex;
  flex-direction: column;
  font-size: 13px;
  line-height: 1.45;
}
.wc-header {
  padding: 12px 14px 8px;
  border-bottom: 1px solid var(--wc-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-title {
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 0.02em;
}
.wc-pill {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--wc-accent-soft);
  border: 1px solid var(--wc-border);
  color: var(--wc-text);
}
.wc-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--wc-border);
}
.wc-tab {
  background: transparent;
  border: none;
  color: inherit;
  opacity: 0.7;
  padding: 9px 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}
.wc-tab.active {
  opacity: 1;
  border-bottom-color: var(--wc-accent);
  background: var(--wc-accent-soft);
}
.wc-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.wc-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--wc-border);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.wc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wc-muted {
  opacity: 0.72;
  font-size: 11.5px;
}
.wc-bar-wrap {
  display: grid;
  grid-template-columns: 44px 1fr 28px;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}
.wc-bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}
.wc-bar > span {
  display: block;
  height: 100%;
  background: var(--wc-accent);
  border-radius: 999px;
}
.wc-input, .wc-select {
  width: 100%;
  background: rgba(0, 0, 0, 0.35);
  color: var(--wc-text);
  border: 1px solid var(--wc-border);
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 12px;
}
.wc-btn {
  background: var(--wc-accent);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.wc-btn-ghost {
  background: var(--wc-accent-soft);
  color: var(--wc-text);
  border: 1px solid var(--wc-border);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 11.5px;
  cursor: pointer;
}
.wc-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.wc-flag {
  background: rgba(235, 92, 92, 0.14);
  border: 1px solid rgba(235, 92, 92, 0.4);
  border-radius: 8px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.wc-swatch {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}
`;
}
