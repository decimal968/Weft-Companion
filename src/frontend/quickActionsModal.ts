import { RPC_METHODS } from '../shared/constants';
import type { SpindleFrontendContext } from '../shared/spindle';
import { el } from './mountManager';

export function openWeftQuickActionsModal(ctx: SpindleFrontendContext): void {
  if (!ctx.ui.showModal) return;

  ctx.ui.showModal({
    title: 'Weft Quick Actions',
    size: 'sm',
    render: (container, close) => {
      container.className = 'weft-v4-shell';
      const wrap = el('div', 'weft-v4-body');

      // 1. Quick Dice Roll
      const diceCard = el('div', 'weft-v4-card weft-v4-card-accent');
      diceCard.append(el('div', 'weft-v4-card-title', 'Roll Dice for Next Turn'));
      const diceRow = el('div', 'weft-v4-row');
      for (const kind of ['bold', 'subtle', 'social', 'observe', 'combat', 'luck']) {
        const btn = el('button', 'weft-v4-btn weft-v4-btn-sm', kind);
        btn.onclick = async () => {
          const roll = await ctx.rpc.call(RPC_METHODS.QUEUE_ROLL, { kind });
          ctx.ui.toast?.(`Rolled ${roll?.raw ?? kind}`, 'info');
          close();
        };
        diceRow.append(btn);
      }
      diceCard.append(diceRow);
      wrap.append(diceCard);

      // 2. Quick Timeskip
      const tsCard = el('div', 'weft-v4-card');
      tsCard.append(el('div', 'weft-v4-card-title', 'Timeskip'));
      const tsRow = el('div', 'weft-v4-row');
      for (const dur of ['30 minutes', '2 hours', 'Next morning', 'Next day']) {
        const btn = el('button', 'weft-v4-btn weft-v4-btn-sm', dur);
        btn.onclick = async () => {
          await ctx.rpc.call(RPC_METHODS.QUEUE_TIMESKIP, { duration: dur });
          if (ctx.composer?.insertText) {
            ctx.composer.insertText(`[Skip: ${dur}] `, { at: 'start' });
            ctx.composer.focus?.();
          }
          ctx.ui.toast?.(`Queued timeskip: ${dur}`, 'info');
          close();
        };
        tsRow.append(btn);
      }
      tsCard.append(tsRow);
      wrap.append(tsCard);

      // 3. Rebuild State
      const rbBtn = el('button', 'weft-v4-btn', 'Rebuild State from Chat');
      rbBtn.onclick = async () => {
        await ctx.rpc.call(RPC_METHODS.REBUILD_CHAT);
        ctx.ui.toast?.('Weft state rebuilt from chat history', 'success');
        close();
      };
      wrap.append(rbBtn);

      container.append(wrap);
    },
  });
}
