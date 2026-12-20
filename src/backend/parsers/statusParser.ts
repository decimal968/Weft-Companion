import type { PlayerStatusState, QuestEntry, QuestObjective } from '../../shared/types';
import { parseTagAttributes } from './xmlHealer';

function extractTagValue(body: string, tag: string): string | null {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i');
  const m = body.match(re);
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
}

function extractAllTagValues(body: string, tag: string): string[] {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'gi');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    const val = m[1].replace(/\s+/g, ' ').trim();
    if (val) out.push(val);
  }
  return out;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

const STAT_TAGS = ['str', 'dex', 'agi', 'con', 'vit', 'int', 'wis', 'cha', 'lck', 'per', 'end'] as const;

/**
 * Parses XML `<Status>` blocks:
 * `<nm>`, `<lv>`, `<hp>`, `<mp>`, `<sp>`, `<xp>`, `<str>`..`<wis>`, `<pts>`,
 * `<wpn><it>`, `<bag><itm>`, `<cash>`, `<quests><quest><qt><ob x="0|1"><rw><pn>`.
 */
export function parseStatusBlock(text: string): Partial<PlayerStatusState> | null {
  const statusRe = /<Status[^>]*>([\s\S]*?)<\/Status>/gi;
  let lastMatch: RegExpExecArray | null = null;
  let m: RegExpExecArray | null;
  while ((m = statusRe.exec(text)) !== null) {
    lastMatch = m;
  }
  if (!lastMatch) return null;

  const body = lastMatch[1];
  const parsed: Partial<PlayerStatusState> = {};

  const nm = extractTagValue(body, 'nm') ?? extractTagValue(body, 'name');
  if (nm !== null) parsed.name = nm;

  const lv = extractTagValue(body, 'lv') ?? extractTagValue(body, 'level');
  if (lv !== null) {
    const num = Number.parseInt(lv.replace(/[^\d-]/g, ''), 10);
    if (Number.isFinite(num)) parsed.level = num;
  }

  const hp = extractTagValue(body, 'hp');
  if (hp !== null) parsed.hp = hp;

  const mp = extractTagValue(body, 'mp');
  if (mp !== null) parsed.mp = mp;

  const sp = extractTagValue(body, 'sp');
  if (sp !== null) parsed.sp = sp;

  const xp = extractTagValue(body, 'xp');
  if (xp !== null) parsed.xp = xp;

  const pts = extractTagValue(body, 'pts');
  if (pts !== null) {
    const num = Number.parseInt(pts.replace(/[^\d-]/g, ''), 10);
    if (Number.isFinite(num)) parsed.points = num;
  }

  const cash = extractTagValue(body, 'cash');
  if (cash !== null) parsed.cash = cash;

  const stats: Record<string, string> = {};
  for (const st of STAT_TAGS) {
    const val = extractTagValue(body, st);
    if (val !== null) {
      stats[st.toUpperCase()] = val;
    }
  }
  if (Object.keys(stats).length > 0) {
    parsed.stats = stats;
  }

  const wpnBlock = extractTagValue(body, 'wpn');
  if (wpnBlock !== null) {
    const items = extractAllTagValues(body.match(/<wpn[^>]*>([\s\S]*?)<\/wpn>/i)?.[1] ?? '', 'it');
    parsed.weapons = items.length > 0 ? items : wpnBlock ? [wpnBlock] : [];
  }

  const bagBlockMatch = body.match(/<bag[^>]*>([\s\S]*?)<\/bag>/i);
  if (bagBlockMatch) {
    const items = extractAllTagValues(bagBlockMatch[1], 'itm');
    const altItems = items.length > 0 ? items : extractAllTagValues(bagBlockMatch[1], 'it');
    parsed.bag = altItems;
  }

  // Optional active effects: <fx>Name (2 turns)</fx>
  const fxList = extractAllTagValues(body, 'fx');
  if (fxList.length > 0) {
    parsed.effects = fxList.map((raw) => {
      const turnMatch = raw.match(/\((\d+)\s*(?:t|turn|turns)\)/i);
      const remainingTurns = turnMatch ? Number.parseInt(turnMatch[1], 10) : null;
      const name = raw.replace(/\(\d+\s*(?:t|turn|turns)\)/i, '').trim();
      return { name: name || raw, remainingTurns, raw };
    });
  }

  // Quests: <quests><quest><qt>Title</qt><ob x="0|1">...</ob><rw>...</rw><pn>...</pn></quest></quests>
  const questsBlockMatch = body.match(/<quests[^>]*>([\s\S]*?)<\/quests>/i);
  if (questsBlockMatch) {
    const quests: QuestEntry[] = [];
    const qRe = /<quest([^>]*)>([\s\S]*?)<\/quest>/gi;
    let qm: RegExpExecArray | null;
    while ((qm = qRe.exec(questsBlockMatch[1])) !== null) {
      const qAttrs = parseTagAttributes(qm[1]);
      const qBody = qm[2];
      const title = extractTagValue(qBody, 'qt') ?? qAttrs.title ?? qAttrs.n ?? '';
      if (!title) continue;

      const objectives: QuestObjective[] = [];
      const obRe = /<ob([^>]*)>([\s\S]*?)<\/ob>/gi;
      let obm: RegExpExecArray | null;
      while ((obm = obRe.exec(qBody)) !== null) {
        const obAttrs = parseTagAttributes(obm[1]);
        const done = obAttrs.x === '1' || obAttrs.done === 'true' || obAttrs.checked === '1';
        const obText = obm[2].replace(/\s+/g, ' ').trim();
        if (obText) objectives.push({ text: obText, done });
      }

      const reward = extractTagValue(qBody, 'rw') ?? '';
      const penalty = extractTagValue(qBody, 'pn') ?? '';
      const allDone = objectives.length > 0 && objectives.every((o) => o.done);
      const status: QuestEntry['status'] =
        qAttrs.status === 'failed'
          ? 'failed'
          : qAttrs.status === 'completed' || allDone
            ? 'completed'
            : 'active';

      quests.push({
        id: slugify(title),
        title,
        objectives,
        reward,
        penalty,
        status,
        updatedAtTurn: 0,
      });
    }
    parsed.quests = quests;
  }

  return parsed;
}
