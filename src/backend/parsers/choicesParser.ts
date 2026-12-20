import type { ChoiceOption } from '../../shared/types';
import { parseTagAttributes } from './xmlHealer';

/**
 * Parses `<choices>` block:
 * `<c k="bold">*action* "speech" || stakes || req</c>`
 */
export function parseChoices(text: string): ChoiceOption[] {
  const choicesBlockRe = /<choices[^>]*>([\s\S]*?)<\/choices>/gi;
  let lastBlock: string | null = null;
  let bm: RegExpExecArray | null;
  while ((bm = choicesBlockRe.exec(text)) !== null) {
    lastBlock = bm[1];
  }
  if (!lastBlock) return [];

  const options: ChoiceOption[] = [];
  const cRe = /<c([^>]*)>([\s\S]*?)<\/c>/gi;
  let cm: RegExpExecArray | null;
  let idx = 1;

  while ((cm = cRe.exec(lastBlock)) !== null) {
    const attrs = parseTagAttributes(cm[1]);
    const raw = cm[2].replace(/\s+/g, ' ').trim();
    if (!raw) continue;

    const segments = raw.split('||').map((s) => s.trim());
    const main = segments[0] ?? '';
    const stakes = segments[1] ?? '';
    const requirement = segments[2] ?? '';

    const actionMatch = main.match(/\*([^*]+)\*/);
    const speechMatch = main.match(/"([^"]+)"/);

    const action = actionMatch ? actionMatch[1].trim() : main.replace(/"[^"]+"/g, '').trim();
    const speech = speechMatch ? speechMatch[1].trim() : '';

    options.push({
      index: idx++,
      kind: attrs.k || attrs.kind || 'neutral',
      action,
      speech,
      stakes,
      requirement,
      raw,
    });
  }

  return options;
}

export interface PlayerRollCommand {
  kind: string;
  raw: string;
}

export function extractPlayerRollCommand(playerText: string): PlayerRollCommand | null {
  const m = playerText.match(/\[roll:([a-zA-Z0-9_\-\s]+)\]/i);
  if (!m) return null;
  return {
    kind: m[1].trim().toLowerCase(),
    raw: m[0],
  };
}

export function stripPlayerRollTags(playerText: string): string {
  return playerText.replace(/\s*\[roll:[a-zA-Z0-9_\-\s]+\]\s*/gi, ' ').trim();
}

export function extractPlayerTimeskipCommand(playerText: string): string | null {
  const m = playerText.match(/\[Skip:\s*([^\]]+)\]/i);
  return m ? m[1].trim() : null;
}
