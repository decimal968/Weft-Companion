import type { ChatState, WeftConfig } from '../../shared/types';
import { el } from '../mountManager';

function createMeterBar(label: string, val: number | null, colorVar: string): HTMLElement {
  const box = el('div', 'weft-v4-meter');
  const head = el('div', 'weft-v4-meter-head');
  head.append(el('span', '', label), el('strong', '', val !== null ? String(val) : '—'));

  const track = el('div', 'weft-v4-bar-track');
  const fill = el('div', 'weft-v4-bar-fill');
  const clamped = val !== null ? Math.max(0, Math.min(100, val)) : 0;
  fill.style.width = `${clamped}%`;
  fill.style.background = `var(${colorVar})`;
  track.append(fill);

  box.append(head, track);
  return box;
}

export function renderCastView(
  container: HTMLElement,
  state: ChatState,
  config: WeftConfig,
  searchQuery: string,
  onSearchChange: (q: string) => void,
): void {
  container.replaceChildren();
  const allMembers = Object.values(state.cast).sort((a, b) => b.lastSeenTurn - a.lastSeenTurn);

  if (allMembers.length === 0) {
    container.append(
      el('div', 'weft-v4-empty', 'No cast members tracked yet. Send a turn with World State or Relations enabled.'),
    );
    return;
  }

  if (allMembers.length >= 2) {
    const search = document.createElement('input');
    search.className = 'weft-v4-search';
    search.placeholder = 'Filter cast by name, location, or mood...';
    search.value = searchQuery;
    search.oninput = () => onSearchChange(search.value);
    container.append(search);
  }

  const q = searchQuery.trim().toLowerCase();
  const members = q
    ? allMembers.filter((m) =>
        `${m.name} ${m.location} ${m.mood} ${m.offscreen}`.toLowerCase().includes(q),
      )
    : allMembers;

  if (members.length === 0) {
    container.append(el('div', 'weft-v4-empty', `No cast members matching "${searchQuery}".`));
    return;
  }

  for (const m of members) {
    const card = el('div', 'weft-v4-card weft-v4-card-accent');
    const titleRow = el('div', 'weft-v4-card-title');
    titleRow.append(
      el('span', '', `${m.name}${m.isPc ? ' (PC)' : ''}`),
      el('span', 'weft-v4-pill weft-v4-pill-dim', `T${m.lastSeenTurn}`),
    );
    card.append(titleRow);

    const pills = el('div', 'weft-v4-row');
    if (m.location) pills.append(el('span', 'weft-v4-pill', m.location));
    if (m.mood) pills.append(el('span', 'weft-v4-pill weft-v4-pill-dim', m.mood));
    if (pills.childNodes.length > 0) card.append(pills);

    if (m.bond !== null || m.spark !== null || m.heat !== null) {
      const meters = el('div', 'weft-v4-meter-row');
      meters.append(
        createMeterBar('Bond', m.bond, '--wf-bond'),
        createMeterBar('Spark', m.spark, '--wf-spark'),
        createMeterBar('Heat', m.heat, '--wf-heat'),
      );
      card.append(meters);
    }

    if (m.thinking) card.append(el('div', '', `Thinking: ${m.thinking}`));
    if (m.want) card.append(el('div', '', `Wants: ${m.want}`));
    if (m.offscreen) card.append(el('div', 'weft-v4-sub', `Offscreen: ${m.offscreen}`));

    if (m.secret) {
      const details = document.createElement('details');
      details.open = config.ui.showSecretsByDefault;
      const summary = document.createElement('summary');
      summary.textContent = 'Secret';
      summary.style.cursor = 'pointer';
      summary.style.fontSize = '12px';
      summary.style.color = 'var(--wf-dim)';
      details.append(summary, el('div', '', m.secret));
      card.append(details);
    }

    if (m.relations.length > 0) {
      const relWrap = el('div', 'weft-v4-row');
      for (const r of m.relations) {
        const text = [r.target, r.label, r.attitude].filter(Boolean).join(' · ');
        relWrap.append(el('span', 'weft-v4-pill weft-v4-pill-dim', text));
      }
      card.append(relWrap);
    }

    container.append(card);
  }
}
