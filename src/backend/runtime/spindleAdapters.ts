import type {
  DecisionAnswerDTO,
  LlmMessageDTO,
  SpindleBackendAPI,
} from '../../shared/spindle';

export function hasDecisionsCapability(spindle: SpindleBackendAPI): boolean {
  const cap = spindle.host?.capabilities?.['decisions-v1'];
  if (typeof cap === 'number') {
    return cap >= 1 && Boolean(spindle.decisions?.evaluate);
  }
  return Boolean(spindle.decisions?.evaluate);
}

export function extractMessageText(content: LlmMessageDTO['content']): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => (part && typeof part.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join('\n');
}

export function setMessageText(msg: LlmMessageDTO, nextText: string): LlmMessageDTO {
  if (typeof msg.content === 'string') {
    return { ...msg, content: nextText };
  }
  if (Array.isArray(msg.content)) {
    let replaced = false;
    const parts = msg.content.map((part) => {
      if (!replaced && part.type === 'text') {
        replaced = true;
        return { ...part, text: nextText };
      }
      return part;
    });
    if (!replaced) {
      parts.push({ type: 'text', text: nextText });
    }
    return { ...msg, content: parts };
  }
  return { ...msg, content: nextText };
}

/**
 * Finds the latest genuine player input message in `messages`.
 * Uses `__isChatHistory === true` so preset post-history user-role nudges
 * (like Closing Watch / Closing Contract) are never mistaken for player input.
 */
export function findLatestPlayerMessageIndex(messages: LlmMessageDTO[]): number {
  const hasHistoryFlag = messages.some((m) => m.__isChatHistory === true);
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== 'user') continue;
    if (hasHistoryFlag && m.__isChatHistory !== true) continue;
    return i;
  }
  return -1;
}

export function extractNoulScore(answer: DecisionAnswerDTO | undefined): {
  probability: number;
  confidence: number;
} {
  if (!answer || typeof answer !== 'object') {
    return { probability: 0, confidence: 0 };
  }
  const rawNoul = (answer as Record<string, unknown>).noul;
  const rawConf = (answer as Record<string, unknown>).confidence;
  const probability =
    typeof rawNoul === 'number' && Number.isFinite(rawNoul)
      ? Math.max(0, Math.min(1, rawNoul))
      : 0;
  const confidence =
    typeof rawConf === 'number' && Number.isFinite(rawConf)
      ? Math.max(0, Math.min(1, rawConf))
      : 0;
  return { probability, confidence };
}

export function extractChoiceAnswer(answer: DecisionAnswerDTO | undefined): {
  choice: string | null;
  confidence: number;
} {
  if (!answer || typeof answer !== 'object') {
    return { choice: null, confidence: 0 };
  }
  const rawChoice = (answer as Record<string, unknown>).choice;
  const rawConf = (answer as Record<string, unknown>).confidence;
  return {
    choice: typeof rawChoice === 'string' && rawChoice.trim() ? rawChoice.trim() : null,
    confidence:
      typeof rawConf === 'number' && Number.isFinite(rawConf)
        ? Math.max(0, Math.min(1, rawConf))
        : 0,
  };
}

export function extractScoreAnswer(answer: DecisionAnswerDTO | undefined): {
  score: number | null;
  confidence: number;
} {
  if (!answer || typeof answer !== 'object') {
    return { score: null, confidence: 0 };
  }
  const rawScore = (answer as Record<string, unknown>).score;
  const rawConf = (answer as Record<string, unknown>).confidence;
  return {
    score: typeof rawScore === 'number' && Number.isFinite(rawScore) ? rawScore : null,
    confidence:
      typeof rawConf === 'number' && Number.isFinite(rawConf)
        ? Math.max(0, Math.min(1, rawConf))
        : 0,
  };
}

export function computeContentHash(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
