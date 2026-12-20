export const CRIMSON_JOURNAL_CSS = `
.weft-v4-shell {
  --wf-accent: #c0394d;
  --wf-accent-soft: rgba(192, 57, 77, 0.14);
  --wf-bond: #d65772;
  --wf-spark: #e0a63b;
  --wf-heat: #e0533c;
  --wf-hp: #d94a5b;
  --wf-mp: #4e89d9;
  --wf-sp: #47b881;
  --wf-xp: #a678de;
  --wf-text: var(--lumiverse-text, #f1ede8);
  --wf-dim: var(--lumiverse-text-dim, #a79e99);
  --wf-surface: var(--lumiverse-fill-subtle, rgba(255, 255, 255, 0.04));
  --wf-border: var(--lumiverse-border, rgba(255, 255, 255, 0.1));
  --wf-radius: var(--lumiverse-radius, 12px);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  color: var(--wf-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.45;
  box-sizing: border-box;
}
.weft-v4-shell * { box-sizing: border-box; }

.weft-v4-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--wf-border);
  background: linear-gradient(135deg, var(--wf-accent-soft), transparent 72%);
  flex-shrink: 0;
}
.weft-v4-title-wrap { min-width: 0; }
.weft-v4-title {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.015em;
  display: flex;
  align-items: center;
  gap: 6px;
}
.weft-v4-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--wf-accent);
  box-shadow: 0 0 8px var(--wf-accent);
  flex-shrink: 0;
}
.weft-v4-sub {
  font-size: 12px;
  color: var(--wf-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.weft-v4-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  -webkit-overflow-scrolling: touch;
}

.weft-v4-panel { display: none; flex-direction: column; gap: 12px; }
.weft-v4-panel.is-active { display: flex; }

.weft-v4-card {
  background: var(--wf-surface);
  border: 1px solid var(--wf-border);
  border-radius: var(--wf-radius);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.weft-v4-card-accent {
  border-left: 3px solid var(--wf-accent);
}
.weft-v4-card-title {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--wf-dim);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.weft-v4-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.weft-v4-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  background: var(--wf-accent-soft);
  color: var(--wf-text);
  border: 1px solid var(--wf-border);
}
.weft-v4-pill-dim {
  background: transparent;
  color: var(--wf-dim);
}

.weft-v4-btn {
  appearance: none;
  border: 1px solid var(--wf-border);
  background: var(--wf-surface);
  color: var(--wf-text);
  border-radius: 10px;
  min-height: 44px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 120ms ease, border-color 120ms ease, transform 80ms ease;
}
.weft-v4-btn:hover, .weft-v4-btn:active {
  border-color: var(--wf-accent);
  background: var(--wf-accent-soft);
}
.weft-v4-btn-primary {
  background: var(--wf-accent);
  border-color: var(--wf-accent);
  color: #fff;
}
.weft-v4-btn-danger {
  border-color: rgba(224, 83, 60, 0.5);
  color: #f39b8e;
}
.weft-v4-btn-sm {
  min-height: 36px;
  padding: 6px 10px;
  font-size: 12px;
}

/* Dual-action choice row */
.weft-v4-choice-wrap {
  display: flex;
  gap: 6px;
  align-items: stretch;
}
.weft-v4-choice {
  flex: 1 1 auto;
  text-align: left;
  justify-content: flex-start;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 10px 12px;
}
.weft-v4-choice-roll {
  flex: 0 0 46px;
  padding: 0;
  font-size: 16px;
}
.weft-v4-choice-meta {
  font-size: 11px;
  color: var(--wf-dim);
}

/* Visual fill bars (Vitals & Bond/Spark/Heat) */
.weft-v4-bars {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.weft-v4-bar-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.weft-v4-bar-head {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--wf-dim);
}
.weft-v4-bar-head strong { color: var(--wf-text); }
.weft-v4-bar-track {
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}
.weft-v4-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--wf-accent);
  transition: width 220ms ease;
}

.weft-v4-meter-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.weft-v4-meter {
  background: rgba(0, 0, 0, 0.16);
  border: 1px solid var(--wf-border);
  border-radius: 9px;
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11.5px;
}
.weft-v4-meter-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.weft-v4-meter-head strong {
  font-size: 13.5px;
  color: var(--wf-text);
}

/* Search & Sub-tabs */
.weft-v4-search {
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--wf-border);
  background: rgba(0, 0, 0, 0.2);
  color: var(--wf-text);
  font-size: 13px;
}
.weft-v4-subtabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.weft-v4-subtab {
  min-height: 36px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--wf-border);
  background: transparent;
  color: var(--wf-dim);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.weft-v4-subtab.is-active {
  background: var(--wf-accent);
  border-color: var(--wf-accent);
  color: #fff;
}

/* Styled Comms & Docs */
.weft-v4-chat-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.weft-v4-bubble {
  max-width: 86%;
  padding: 8px 11px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid var(--wf-border);
  align-self: flex-start;
  font-size: 13px;
}
.weft-v4-bubble.is-self {
  align-self: flex-end;
  background: var(--wf-accent-soft);
  border-color: var(--wf-accent);
}
.weft-v4-bubble-meta {
  font-size: 10.5px;
  color: var(--wf-dim);
  margin-bottom: 2px;
}
.weft-v4-doc-screen {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.32);
  border: 1px solid var(--wf-border);
  border-radius: 8px;
  padding: 10px;
  white-space: pre-wrap;
}
.weft-v4-doc-sign {
  text-align: center;
  font-weight: 700;
  letter-spacing: 0.04em;
  border: 1px dashed var(--wf-border);
  border-radius: 8px;
  padding: 10px;
}
.weft-v4-doc-note {
  font-style: italic;
  border-left: 2px solid var(--wf-accent);
  padding-left: 10px;
  white-space: pre-wrap;
}

.weft-v4-nav {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  border-top: 1px solid var(--wf-border);
  background: var(--wf-surface);
  flex-shrink: 0;
}
.weft-v4-nav-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--wf-dim);
  min-height: 52px;
  padding: 6px 4px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  border-top: 2px solid transparent;
}
.weft-v4-nav-btn.is-active {
  color: var(--wf-text);
  border-top-color: var(--wf-accent);
  background: var(--wf-accent-soft);
}

.weft-v4-empty {
  color: var(--wf-dim);
  font-size: 13px;
  padding: 16px 8px;
  text-align: center;
}

.weft-v4-control-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 0;
  border-bottom: 1px solid var(--wf-border);
}
.weft-v4-control-row:last-child { border-bottom: none; }
.weft-v4-control-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--wf-text);
}
.weft-v4-input, .weft-v4-select, .weft-v4-textarea {
  width: 100%;
  min-height: 40px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--wf-border);
  background: rgba(0, 0, 0, 0.22);
  color: var(--wf-text);
  font-size: 13px;
}
.weft-v4-textarea { min-height: 64px; resize: vertical; }

@media (min-width: 720px) {
  .weft-v4-body { padding: 16px; }
  .weft-v4-bars { grid-template-columns: repeat(4, 1fr); }
}
`;

export function injectWeftStyles(rootDoc: Document = document): void {
  const id = 'weft-companion-v4-styles';
  const existing = rootDoc.getElementById(id);
  if (existing) {
    existing.textContent = CRIMSON_JOURNAL_CSS;
    return;
  }
  const style = rootDoc.createElement('style');
  style.id = id;
  style.textContent = CRIMSON_JOURNAL_CSS;
  rootDoc.head.appendChild(style);
}
