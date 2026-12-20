import { createEmptyChatState } from '../../shared/constants';
import type { ChatMessageDTO } from '../../shared/spindle';
import type { ChatState, WeftConfig } from '../../shared/types';
import { parseTurnOutput } from '../parsers/index';
import { reconcileTurn } from './reconciler';

function getActiveMessageContent(msg: ChatMessageDTO): { content: string; swipeId: string } {
  if (
    Array.isArray(msg.swipes) &&
    msg.swipes.length > 0 &&
    typeof msg.activeSwipeIndex === 'number' &&
    msg.swipes[msg.activeSwipeIndex]
  ) {
    const active = msg.swipes[msg.activeSwipeIndex];
    return {
      content: active.content ?? msg.content ?? '',
      swipeId: active.id ?? msg.swipeId ?? `swipe_${msg.activeSwipeIndex}`,
    };
  }
  return {
    content: msg.content ?? '',
    swipeId: msg.swipeId ?? 'default',
  };
}

/**
 * Rebuilds a clean authoritative ChatState by replaying all visible assistant
 * messages in chronological order through the deterministic parsers & reconciler.
 */
export function rebuildStateFromMessages(
  chatId: string,
  messages: ChatMessageDTO[],
  config: WeftConfig,
): ChatState {
  const fresh = createEmptyChatState(chatId);

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    if (!msg || msg.isHidden || msg.role !== 'assistant') continue;

    const { content, swipeId } = getActiveMessageContent(msg);
    if (!content.trim()) continue;

    const parsed = parseTurnOutput(content, config.guardrails.healUnclosedTags);
    reconcileTurn(fresh, {
      messageId: msg.id || `msg_${i}`,
      swipeId,
      rawContent: content,
      parsed,
      config,
    });
  }

  return fresh;
}
