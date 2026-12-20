import type { SpindleFrontendContext } from '../../shared/spindle';
import type { ChatState, ChoiceOption } from '../../shared/types';
import { el } from '../mountManager';

export interface HomeViewCallbacks {
  onQuickRoll: (kind: string) => void;
  onQuickTimeskip: (duration: string) => void;
  onClearPending: () => void;
}

function formatChoiceText(choice: ChoiceOption, withRoll: boolean): string {
  const parts: string[] = [];
  if (choice.action) parts.push(`*${choice.action}*`);
  if (choice.speech) parts.push(`"${choice.speech}"`);
  const base = parts.join(' ').trim() || choice.raw;
  return withRoll ? `${base} [roll:${choice.kind || 'check'}]` : base;
}

function parseFractionPercent(raw: string): number | null {
  const m = raw.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const cur = Number.parseFloat(m[1]);
  const max = Number.parseFloat(m[2]);
  if (!Number.isFinite(cur) || !Number.isFinite(max) || max <= 0) return null;
  return Math.max(0, Math.min(100, Math.round((cur / max) * 100)));
}

function createVitalBar(label: string, raw: string, colorVar: string): HTMLElement {
  const wrap = el('div', 'weft-v4-bar-item');
  const head = el('div', 'weft-v4-bar-head');
  head.append(el('span', '', label), el('strong', '', raw));
  const track = el('div', 'weft-v4-bar-track');
  const fill = el('div', 'weft-v4-bar-fill');
  const pct = parseFractionPercent(raw);
  fill.style.width = `${pct ?? 100}%`;
  fill.style.background = `var(${colorVar})`;
  track.append(fill);
  wrap.append(head, track);
  return wrap;
}

export function renderHomeView(
  container: HTMLElement,
  state: ChatState,
  ctx: SpindleFrontendContext,
  callbacks: HomeViewCallbacks,
): void {
  container.replaceChildren();

  // 1. Scene & Clock Card
  const sceneCard = el('div', 'weft-v4-card weft-v4-card-accent');
  const sceneHeader = el('div', 'weft-v4-card-title');
  sceneHeader.append(
    el('span', '', 'Current Scene'),
    el('span', 'weft-v4-pill', `Turn ${state.turnCount}`),
  );
  sceneCard.append(sceneHeader);

  const loc = el('div', '', state.scene.location || 'Awaiting first scene header...');
  loc.style.fontWeight = '700';
  loc.style.fontSize = '15px';
  sceneCard.append(loc);

  const metaRow = el('div', 'weft-v4-row');
  if (state.scene.clock.rawDateLabel) {
    metaRow.append(el('span', 'weft-v4-pill', state.scene.clock.rawDateLabel));
  }
  if (state.scene.mood) {
    metaRow.append(el('span', 'weft-v4-pill weft-v4-pill-dim', state.scene.mood));
  }
  if (state.world.arc) {
    metaRow.append(el('span', 'weft-v4-pill weft-v4-pill-dim', `Arc: ${state.world.arc}`));
  }
  if (metaRow.childNodes.length > 0) sceneCard.append(metaRow);
  container.append(sceneCard);

  // 2. Pending Roll / Timeskip Banner
  if (state.pendingRoll || state.pendingTimeskip) {
    const pendingCard = el('div', 'weft-v4-card weft-v4-card-accent');
    pendingCard.append(el('div', 'weft-v4-card-title', 'Queued for Next Turn'));
    if (state.pendingRoll) {
      pendingCard.append(el('div', '', `Dice: ${state.pendingRoll.raw}`));
    }
    if (state.pendingTimeskip) {
      pendingCard.append(el('div', '', `Timeskip: ${state.pendingTimeskip}`));
    }
    const clearBtn = el('button', 'weft-v4-btn weft-v4-btn-sm', 'Clear Queued');
    clearBtn.onclick = () => callbacks.onClearPending();
    pendingCard.append(clearBtn);
    container.append(pendingCard);
  }

  // 3. Player Status with Visual Fill Bars
  if (state.player.name || state.player.hp || Object.keys(state.player.stats).length > 0) {
    const pcCard = el('div', 'weft-v4-card');
    const title = el('div', 'weft-v4-card-title');
    title.append(
      el('span', '', state.player.name || 'Protagonist'),
      state.player.level !== null ? el('span', 'weft-v4-pill', `Lv ${state.player.level}`) : el('span'),
    );
    pcCard.append(title);

    const bars = el('div', 'weft-v4-bars');
    if (state.player.hp) bars.append(createVitalBar('HP', state.player.hp, '--wf-hp'));
    if (state.player.mp) bars.append(createVitalBar('MP', state.player.mp, '--wf-mp'));
    if (state.player.sp) bars.append(createVitalBar('SP', state.player.sp, '--wf-sp'));
    if (state.player.xp) bars.append(createVitalBar('XP', state.player.xp, '--wf-xp'));
    if (bars.childNodes.length > 0) pcCard.append(bars);

    const statEntries = Object.entries(state.player.stats);
    if (statEntries.length > 0 || state.player.cash) {
      const statRow = el('div', 'weft-v4-row');
      if (state.player.cash) statRow.append(el('span', 'weft-v4-pill', state.player.cash));
      for (const [k, v] of statEntries) {
        statRow.append(el('span', 'weft-v4-pill weft-v4-pill-dim', `${k} ${v}`));
      }
      pcCard.append(statRow);
    }

    if (state.player.effects.length > 0) {
      const fxRow = el('div', 'weft-v4-row');
      for (const fx of state.player.effects) {
        fxRow.append(
          el(
            'span',
            'weft-v4-pill',
            fx.remainingTurns !== null ? `${fx.name} (${fx.remainingTurns}t)` : fx.name,
          ),
        );
      }
      pcCard.append(fxRow);
    }

    container.append(pcCard);
  }

  // 4. Active CYOA Choices with Tap-to-Insert & One-Tap Roll
  const choicesCard = el('div', 'weft-v4-card');
  choicesCard.append(el('div', 'weft-v4-card-title', 'Choices'));
  if (state.choices.length === 0) {
    choicesCard.append(el('div', 'weft-v4-empty', 'No active choices parsed yet.'));
  } else {
    const insertToComposer = (text: string, label: string) => {
      if (ctx.composer?.setText) {
        ctx.composer.setText(text);
        ctx.composer.focus?.();
        ctx.ui.toast?.(label, 'info');
      } else if (ctx.composer?.insertText) {
        ctx.composer.insertText(text, { at: 'end' });
        ctx.composer.focus?.();
        ctx.ui.toast?.(label, 'info');
      }
    };

    for (const ch of state.choices) {
      const wrap = el('div', 'weft-v4-choice-wrap');

      const btn = el('button', 'weft-v4-btn weft-v4-choice');
      btn.append(el('div', '', formatChoiceText(ch, false)));
      const metaParts = [ch.kind.toUpperCase()];
      if (ch.stakes) metaParts.push(`Stakes: ${ch.stakes}`);
      if (ch.requirement) metaParts.push(`Req: ${ch.requirement}`);
      btn.append(el('div', 'weft-v4-choice-meta', metaParts.join(' · ')));
      btn.onclick = () => insertToComposer(formatChoiceText(ch, false), 'Inserted choice');

      const rollBtn = el('button', 'weft-v4-btn weft-v4-choice-roll', '🎲');
      rollBtn.title = `Insert choice with [roll:${ch.kind}]`;
      rollBtn.onclick = () =>
        insertToComposer(formatChoiceText(ch, true), `Inserted choice + [roll:${ch.kind}]`);

      wrap.append(btn, rollBtn);
      choicesCard.append(wrap);
    }
  }

  // Quick dice & timeskip strip
  const actionRow = el('div', 'weft-v4-row');
  for (const kind of ['bold', 'subtle', 'social', 'observe']) {
    const b = el('button', 'weft-v4-btn weft-v4-btn-sm', `🎲 ${kind}`);
    b.onclick = () => callbacks.onQuickRoll(kind);
    actionRow.append(b);
  }
  const skipBtn = el('button', 'weft-v4-btn weft-v4-btn-sm', '⏩ Skip 1h');
  skipBtn.onclick = () => callbacks.onQuickTimeskip('1 hour');
  actionRow.append(skipBtn);
  choicesCard.append(actionRow);
  container.append(choicesCard);
}
