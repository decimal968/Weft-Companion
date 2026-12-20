import type { ChatState } from '../../shared/types';
import { el } from '../mountManager';

export function renderWorldView(container: HTMLElement, state: ChatState): void {
  container.replaceChildren();

  // 1. Arc & Phase
  if (state.world.arc || state.world.phase) {
    const arcCard = el('div', 'weft-v4-card weft-v4-card-accent');
    arcCard.append(el('div', 'weft-v4-card-title', 'Story Arc'));
    if (state.world.arc) arcCard.append(el('div', '', `Arc: ${state.world.arc}`));
    if (state.world.phase) arcCard.append(el('div', 'weft-v4-sub', `Phase: ${state.world.phase}`));
    container.append(arcCard);
  }

  // 2. Timers (Counting DOWN)
  const timersCard = el('div', 'weft-v4-card');
  timersCard.append(el('div', 'weft-v4-card-title', 'Timers (Count Down)'));
  if (state.world.timers.length === 0) {
    timersCard.append(el('div', 'weft-v4-empty', 'No active timers.'));
  } else {
    for (const tm of state.world.timers) {
      const row = el('div', 'weft-v4-row');
      row.style.justifyContent = 'space-between';
      row.append(
        el('span', '', tm.label),
        el(
          'span',
          'weft-v4-pill',
          tm.expired ? 'Expired' : `${tm.remaining} ${tm.unit}`,
        ),
      );
      timersCard.append(row);
    }
  }
  container.append(timersCard);

  // 3. Seeds (Counting UP)
  const seedsCard = el('div', 'weft-v4-card');
  seedsCard.append(el('div', 'weft-v4-card-title', 'Seeds (Count Up)'));
  if (state.world.seeds.length === 0) {
    seedsCard.append(el('div', 'weft-v4-empty', 'No seeds planted yet.'));
  } else {
    for (const s of state.world.seeds) {
      const row = el('div', 'weft-v4-row');
      row.style.justifyContent = 'space-between';
      row.append(
        el('span', '', s.label),
        el('span', 'weft-v4-pill', s.max ? `${s.count}/${s.max}` : `${s.count}`),
      );
      seedsCard.append(row);
    }
  }
  container.append(seedsCard);

  // 4. Threads
  const threadsCard = el('div', 'weft-v4-card');
  threadsCard.append(el('div', 'weft-v4-card-title', 'Active Threads'));
  if (state.world.threads.length === 0) {
    threadsCard.append(el('div', 'weft-v4-empty', 'No active threads tracked.'));
  } else {
    for (const t of state.world.threads) {
      threadsCard.append(el('div', '', `• ${t.text}`));
    }
  }
  container.append(threadsCard);

  // 5. Quests
  if (state.player.quests.length > 0) {
    const qCard = el('div', 'weft-v4-card');
    qCard.append(el('div', 'weft-v4-card-title', 'Quests'));
    for (const q of state.player.quests) {
      const qTitle = el('div', '', `${q.title} [${q.status}]`);
      qTitle.style.fontWeight = '700';
      qCard.append(qTitle);
      for (const ob of q.objectives) {
        qCard.append(el('div', 'weft-v4-sub', `${ob.done ? '☑' : '☐'} ${ob.text}`));
      }
      if (q.reward) qCard.append(el('div', 'weft-v4-sub', `Reward: ${q.reward}`));
    }
    container.append(qCard);
  }

  // 6. Timeskips
  if (state.world.timeskips.length > 0) {
    const tsCard = el('div', 'weft-v4-card');
    tsCard.append(el('div', 'weft-v4-card-title', 'Timeskips'));
    for (const ts of [...state.world.timeskips].reverse()) {
      tsCard.append(el('div', '', `T${ts.turn} · ${ts.duration}: ${ts.summary}`));
    }
    container.append(tsCard);
  }
}
