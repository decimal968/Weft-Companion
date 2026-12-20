import type { DiceRollEntry, DocumentArtifact, ItemCardEntry } from '../../shared/types';
import { parseTagAttributes, stripHtmlTags } from './xmlHealer';

export interface CodexParseResult {
  lore: Array<{ term: string; definition: string }>;
  items: Array<Omit<ItemCardEntry, 'id' | 'turn'>>;
  notices: Array<{ kind: string; text: string }>;
  artifacts: Array<Omit<DocumentArtifact, 'id' | 'turn'>>;
  dice: Array<Omit<DiceRollEntry, 'id' | 'turn'>>;
  timeskips: Array<{ duration: string; summary: string; raw: string }>;
  chatter: Array<{ speaker: string; text: string }>;
}

export function parseCodexElements(text: string): CodexParseResult {
  const out: CodexParseResult = {
    lore: [],
    items: [],
    notices: [],
    artifacts: [],
    dice: [],
    timeskips: [],
    chatter: [],
  };

  // <item th="crimson" k="clue">Title | desc | detail</item> (attribute order agnostic)
  const itemRe = /<item([^>]*)>([\s\S]*?)<\/item>/gi;
  let im: RegExpExecArray | null;
  while ((im = itemRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(im[1]);
    const inner = stripHtmlTags(im[2]);
    const parts = inner.split('|').map((p) => p.trim());
    const title = parts[0] ?? '';
    if (!title) continue;
    out.items.push({
      title,
      kind: attrs.k || attrs.kind || 'item',
      theme: attrs.th || attrs.theme || 'crimson',
      description: parts[1] ?? '',
      detail: parts.slice(2).join(' | '),
    });
  }

  // <Notice k="info|item|quest|warn">...</Notice>
  const noticeRe = /<Notice([^>]*)>([\s\S]*?)<\/Notice>/gi;
  let nm: RegExpExecArray | null;
  while ((nm = noticeRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(nm[1]);
    const body = stripHtmlTags(nm[2]);
    if (body) {
      out.notices.push({
        kind: attrs.k || attrs.kind || 'info',
        text: body,
      });
    }
  }

  // <lore term="...">Definition</lore>
  const loreRe = /<lore([^>]*)>([\s\S]*?)<\/lore>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = loreRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(lm[1]);
    const term = (attrs.term || attrs.t || '').trim();
    const def = stripHtmlTags(lm[2]);
    if (term) {
      out.lore.push({ term, definition: def });
    }
  }

  // <note th="..." from="...">...</note>
  const noteRe = /<note([^>]*)>([\s\S]*?)<\/note>/gi;
  let noteM: RegExpExecArray | null;
  while ((noteM = noteRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(noteM[1]);
    const body = noteM[2].trim();
    if (body) {
      out.artifacts.push({
        kind: 'note',
        title: attrs.title || (attrs.from ? `Note from ${attrs.from}` : 'Note'),
        from: attrs.from,
        theme: attrs.th || attrs.theme,
        body,
      });
    }
  }

  // <sign ...>...</sign>
  const signRe = /<sign([^>]*)>([\s\S]*?)<\/sign>/gi;
  let signM: RegExpExecArray | null;
  while ((signM = signRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(signM[1]);
    const body = signM[2].trim();
    if (body) {
      out.artifacts.push({
        kind: 'sign',
        title: attrs.title || 'Sign',
        theme: attrs.th || attrs.theme,
        body,
      });
    }
  }

  // <screen title="...">...</screen>
  const screenRe = /<screen([^>]*)>([\s\S]*?)<\/screen>/gi;
  let scrM: RegExpExecArray | null;
  while ((scrM = screenRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(scrM[1]);
    const body = scrM[2].trim();
    if (body) {
      out.artifacts.push({
        kind: 'screen',
        title: attrs.title || 'Screen',
        theme: attrs.th || attrs.theme,
        body,
      });
    }
  }

  // [RECORD: Title]...[/RECORD]
  const recRe = /\[RECORD:\s*([^\]]+)\]([\s\S]*?)\[\/RECORD\]/gi;
  let recM: RegExpExecArray | null;
  while ((recM = recRe.exec(text)) !== null) {
    const title = recM[1].trim();
    const body = recM[2].trim();
    if (title || body) {
      out.artifacts.push({
        kind: 'record',
        title: title || 'Record',
        body,
      });
    }
  }

  // <Dice ...>...</Dice>
  const diceRe = /<Dice([^>]*)>([\s\S]*?)<\/Dice>/gi;
  let dm: RegExpExecArray | null;
  while ((dm = diceRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(dm[1]);
    const raw = stripHtmlTags(dm[2]);
    if (!raw) continue;
    const exprMatch = raw.match(/\b(\d*d\d+(?:\s*[+-]\s*\d+)?)\b/i);
    const totalMatch = raw.match(/(?:=|total[:\s]*|->|→)\s*(\d+)/i);
    const rollMatch = raw.match(/\[(\d+)\]|\((\d+)\)/);
    const parts = raw.split('|').map((p) => p.trim());
    out.dice.push({
      source: 'model',
      kind: attrs.k || attrs.kind || parts[0] || 'check',
      expression: exprMatch ? exprMatch[1] : '',
      roll: rollMatch ? Number.parseInt(rollMatch[1] ?? rollMatch[2], 10) : null,
      total: totalMatch ? Number.parseInt(totalMatch[1], 10) : null,
      outcome: parts.length > 1 ? parts[parts.length - 1] : raw,
      raw,
    });
  }

  // <Timeskip ...>...</Timeskip>
  const tsRe = /<Timeskip([^>]*)>([\s\S]*?)<\/Timeskip>/gi;
  let tsm: RegExpExecArray | null;
  while ((tsm = tsRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(tsm[1]);
    const raw = stripHtmlTags(tsm[2]);
    if (!raw) continue;
    const parts = raw.split('|').map((p) => p.trim());
    out.timeskips.push({
      duration: attrs.d || attrs.duration || parts[0] || 'Timeskip',
      summary: parts.length > 1 ? parts.slice(1).join(' | ') : raw,
      raw,
    });
  }

  // <NPC_Inner_Chatter>...</NPC_Inner_Chatter>
  const chatterRe = /<NPC_Inner_Chatter[^>]*>([\s\S]*?)<\/NPC_Inner_Chatter>/gi;
  let chm: RegExpExecArray | null;
  while ((chm = chatterRe.exec(text)) !== null) {
    const lines = chm[1]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      const clean = stripHtmlTags(line);
      const colonIdx = clean.indexOf(':');
      if (colonIdx > 0) {
        out.chatter.push({
          speaker: clean.slice(0, colonIdx).trim(),
          text: clean.slice(colonIdx + 1).trim(),
        });
      } else if (clean) {
        out.chatter.push({ speaker: 'Overheard', text: clean });
      }
    }
  }

  return out;
}
