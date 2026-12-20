import type { SpindleFrontendContext } from '../../shared/spindle';
import type { ChatState } from '../../shared/types';
import { el } from '../mountManager';

export type CodexSubTab = 'lore' | 'items' | 'comms' | 'docs' | 'notices' | 'chatter' | 'dice';

export function renderCodexView(
  container: HTMLElement,
  state: ChatState,
  ctx: SpindleFrontendContext,
  activeSubTab: CodexSubTab,
  searchQuery: string,
  onSelectSubTab: (tab: CodexSubTab) => void,
  onSearchChange: (q: string) => void,
): void {
  container.replaceChildren();

  const subTabs: Array<{ id: CodexSubTab; label: string; count: number }> = [
    { id: 'lore', label: 'Lore', count: Object.keys(state.codex.lore).length },
    { id: 'items', label: 'Items', count: state.codex.items.length + state.player.bag.length },
    { id: 'comms', label: 'Comms', count: state.codex.comms.length },
    { id: 'docs', label: 'Docs', count: state.codex.artifacts.length },
    { id: 'notices', label: 'Notices', count: state.codex.notices.length },
    { id: 'chatter', label: 'Chatter', count: state.codex.chatter.length },
    { id: 'dice', label: 'Dice', count: state.codex.diceLog.length },
  ];

  const bar = el('div', 'weft-v4-subtabs');
  for (const st of subTabs) {
    const btn = el(
      'button',
      `weft-v4-subtab${st.id === activeSubTab ? ' is-active' : ''}`,
      `${st.label} (${st.count})`,
    );
    btn.onclick = () => onSelectSubTab(st.id);
    bar.append(btn);
  }
  container.append(bar);

  const search = document.createElement('input');
  search.className = 'weft-v4-search';
  search.placeholder = `Search ${activeSubTab}...`;
  search.value = searchQuery;
  search.oninput = () => onSearchChange(search.value);
  container.append(search);

  const q = searchQuery.trim().toLowerCase();
  const matches = (haystack: string) => !q || haystack.toLowerCase().includes(q);

  if (activeSubTab === 'lore') {
    const entries = Object.values(state.codex.lore)
      .filter((e) => matches(`${e.term} ${e.definition}`))
      .sort((a, b) => b.lastSeenTurn - a.lastSeenTurn);
    if (entries.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching lore terms.'));
      return;
    }
    for (const entry of entries) {
      const card = el('div', 'weft-v4-card');
      const head = el('div', 'weft-v4-card-title');
      head.append(el('span', '', entry.term), el('span', 'weft-v4-pill weft-v4-pill-dim', `T${entry.firstSeenTurn}`));
      card.append(head, el('div', '', entry.definition || 'Referenced in prose (no tooltip definition yet).'));
      container.append(card);
    }
  } else if (activeSubTab === 'items') {
    if ((state.player.weapons.length > 0 || state.player.bag.length > 0) && !q) {
      const invCard = el('div', 'weft-v4-card');
      invCard.append(el('div', 'weft-v4-card-title', 'Equipped & Bag'));
      if (state.player.weapons.length > 0) {
        invCard.append(el('div', '', `Gear: ${state.player.weapons.join(', ')}`));
      }
      if (state.player.bag.length > 0) {
        invCard.append(el('div', '', `Bag: ${state.player.bag.join(', ')}`));
      }
      container.append(invCard);
    }
    const items = [...state.codex.items]
      .reverse()
      .filter((i) => matches(`${i.title} ${i.kind} ${i.description} ${i.detail}`));
    if (items.length === 0 && state.player.bag.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching items or clues.'));
      return;
    }
    for (const item of items) {
      const card = el('div', 'weft-v4-card weft-v4-card-accent');
      const head = el('div', 'weft-v4-card-title');
      head.append(el('span', '', item.title), el('span', 'weft-v4-pill', item.kind));
      card.append(head);
      if (item.description) card.append(el('div', '', item.description));
      if (item.detail) card.append(el('div', 'weft-v4-sub', item.detail));
      container.append(card);
    }
  } else if (activeSubTab === 'comms') {
    const threads = [...state.codex.comms]
      .reverse()
      .filter((t) =>
        matches(`${t.title} ${t.platform} ${t.messages.map((m) => `${m.sender} ${m.text}`).join(' ')}`),
      );
    if (threads.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching phone, Discord, or social threads.'));
      return;
    }
    for (const thread of threads) {
      const card = el('div', 'weft-v4-card');
      const head = el('div', 'weft-v4-card-title');
      head.append(el('span', '', thread.title), el('span', 'weft-v4-pill', thread.platform));
      card.append(head);

      const list = el('div', 'weft-v4-chat-list');
      for (const msg of thread.messages) {
        const bubble = el('div', `weft-v4-bubble${msg.isSelf ? ' is-self' : ''}`);
        const meta = el(
          'div',
          'weft-v4-bubble-meta',
          `${msg.sender}${msg.timestamp ? ` · ${msg.timestamp}` : ''}`,
        );
        bubble.append(meta, el('div', '', msg.text));
        list.append(bubble);
      }
      card.append(list);

      if (thread.replies.length > 0) {
        const repRow = el('div', 'weft-v4-row');
        for (const r of thread.replies) {
          const rBtn = el('button', 'weft-v4-btn weft-v4-btn-sm', r);
          rBtn.onclick = () => {
            if (ctx.composer?.insertText) {
              ctx.composer.insertText(r, { at: 'end' });
              ctx.composer.focus?.();
              ctx.ui.toast?.('Inserted quick reply', 'info');
            }
          };
          repRow.append(rBtn);
        }
        card.append(repRow);
      }
      container.append(card);
    }
  } else if (activeSubTab === 'docs') {
    const docs = [...state.codex.artifacts]
      .reverse()
      .filter((a) => matches(`${a.title} ${a.kind} ${a.from ?? ''} ${a.body}`));
    if (docs.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching notes, signs, screens, or records.'));
      return;
    }
    for (const art of docs) {
      const card = el('div', 'weft-v4-card weft-v4-card-accent');
      const head = el('div', 'weft-v4-card-title');
      head.append(el('span', '', art.title), el('span', 'weft-v4-pill', art.kind));
      card.append(head);

      const bodyClass =
        art.kind === 'screen'
          ? 'weft-v4-doc-screen'
          : art.kind === 'sign'
            ? 'weft-v4-doc-sign'
            : art.kind === 'note'
              ? 'weft-v4-doc-note'
              : '';
      card.append(el('div', bodyClass, art.body));
      container.append(card);
    }
  } else if (activeSubTab === 'notices') {
    const notices = [...state.codex.notices]
      .reverse()
      .filter((n) => matches(`${n.kind} ${n.text}`));
    if (notices.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching notices.'));
      return;
    }
    for (const n of notices) {
      const card = el('div', 'weft-v4-card');
      const head = el('div', 'weft-v4-card-title');
      head.append(el('span', '', n.kind), el('span', 'weft-v4-pill weft-v4-pill-dim', `T${n.turn}`));
      card.append(head, el('div', '', n.text));
      container.append(card);
    }
  } else if (activeSubTab === 'chatter') {
    const chatter = [...state.codex.chatter]
      .reverse()
      .filter((c) => matches(`${c.speaker} ${c.text}`));
    if (chatter.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching inner chatter.'));
      return;
    }
    for (const ch of chatter) {
      const card = el('div', 'weft-v4-card');
      card.append(el('div', 'weft-v4-card-title', `${ch.speaker} · T${ch.turn}`), el('div', '', ch.text));
      container.append(card);
    }
  } else if (activeSubTab === 'dice') {
    const dice = [...state.codex.diceLog]
      .reverse()
      .filter((d) => matches(`${d.kind} ${d.source} ${d.raw}`));
    if (dice.length === 0) {
      container.append(el('div', 'weft-v4-empty', 'No matching dice rolls.'));
      return;
    }
    for (const d of dice) {
      const card = el('div', 'weft-v4-card');
      const head = el('div', 'weft-v4-card-title');
      head.append(el('span', '', `${d.kind} (${d.source})`), el('span', 'weft-v4-pill', `T${d.turn}`));
      card.append(head, el('div', '', d.raw));
      container.append(card);
    }
  }
}
