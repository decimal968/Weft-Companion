const BLOCK_TAGS_TO_HEAL = [
  'World_State',
  'Status',
  'Relations',
  'choices',
  'NPC_Inner_Chatter',
  'scene',
] as const;

export interface HealResult {
  text: string;
  healed: boolean;
  healedTags: string[];
}

/**
 * Deterministically closes unclosed Weft structural tags at the end of a response
 * (e.g., when a generation stops near token limit) without modifying valid XML.
 */
export function healWeftXml(rawText: string): HealResult {
  let text = rawText;
  const healedTags: string[] = [];

  for (const tag of BLOCK_TAGS_TO_HEAL) {
    const openRe = new RegExp(`<${tag}(?:\\s[^>]*)?>`, 'gi');
    const closeRe = new RegExp(`</${tag}\\s*>`, 'gi');
    const openMatches = text.match(openRe)?.length ?? 0;
    const closeMatches = text.match(closeRe)?.length ?? 0;

    if (openMatches > closeMatches) {
      const missing = openMatches - closeMatches;
      for (let i = 0; i < missing; i++) {
        text += `\n</${tag}>`;
        healedTags.push(tag);
      }
    }
  }

  return {
    text,
    healed: healedTags.length > 0,
    healedTags,
  };
}

export function parseTagAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  if (!attrString) return attrs;

  const attrRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRe.exec(attrString)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? 'true';
    attrs[key] = val.trim();
  }
  return attrs;
}

export function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
