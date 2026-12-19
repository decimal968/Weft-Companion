import {
  ANTI_SLOP_PATTERNS,
  DICE_MODIFIERS,
  FALL_SPEED_MAX_DELTA,
  MONTH_DAYS,
  MONTHS,
  NPC_COLOR_POOL,
  REPLY_LENGTH_WORD_CAPS,
  WEEKDAYS
} from '../shared/constants';
import type {
  ChatState,
  CodexItem,
  CyoaChoice,
  FallSpeed,
  PropEntry,
  SceneClock,
  StatusWindowData,
  TurnTelemetry
} from '../shared/types';

export function pickNpcColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return NPC_COLOR_POOL[hash % NPC_COLOR_POOL.length];
}

export function parseSceneClock(text: string): SceneClock | null {
  const sceneBlock = text.match(/<scene\b[^>]*>([\s\S]*?)<\/scene>/i)?.[1] ?? text;
  const m = sceneBlock.match(
    /\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\s+(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*,?\s+(\d{1,2}):(\d{2})\b/i
  );
  if (!m) return null;
  const weekday = WEEKDAYS.find((w) => w.toLowerCase() === m[1].toLowerCase()) ?? m[1];
  const day = Number(m[2]);
  const month = MONTHS.find((mo) => mo.toLowerCase() === m[3].slice(0, 3).toLowerCase()) ?? m[3];
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  if (hour > 23 || minute > 59 || day < 1 || day > 31) return null;
  return {
    weekday,
    day,
    month,
    hour,
    minute,
    raw: `${weekday}, ${day} ${month}, ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  };
}

export function advanceClock(clock: SceneClock, deltaMinutes: number): SceneClock {
  const totalMins = clock.hour * 60 + clock.minute + deltaMinutes;
  const dayShift = Math.floor(totalMins / 1440);
  const remMins = ((totalMins % 1440) + 1440) % 1440;
  const hour = Math.floor(remMins / 60);
  const minute = remMins % 60;

  let day = clock.day + dayShift;
  let monthIdx = MONTHS.indexOf(clock.month as (typeof MONTHS)[number]);
  if (monthIdx < 0) monthIdx = 0;

  while (day > (MONTH_DAYS[MONTHS[monthIdx]] ?? 30)) {
    day -= MONTH_DAYS[MONTHS[monthIdx]] ?? 30;
    monthIdx = (monthIdx + 1) % 12;
  }
  while (day < 1) {
    monthIdx = (monthIdx + 11) % 12;
    day += MONTH_DAYS[MONTHS[monthIdx]] ?? 30;
  }

  const wdIdx = WEEKDAYS.indexOf(clock.weekday as (typeof WEEKDAYS)[number]);
  const nextWeekday = WEEKDAYS[(((wdIdx >= 0 ? wdIdx : 0) + dayShift) % 7 + 7) % 7];
  const nextMonth = MONTHS[monthIdx];

  return {
    weekday: nextWeekday,
    day,
    month: nextMonth,
    hour,
    minute,
    raw: `${nextWeekday}, ${day} ${nextMonth}, ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  };
}

export function validateClockProgression(
  prev: SceneClock | null,
  next: SceneClock | null
): { resolved: SceneClock | null; warning?: string; autoCorrected?: boolean } {
  if (!next) return { resolved: prev };
  if (!prev) return { resolved: next };

  const sameCalendarDay = prev.day === next.day && prev.month === next.month;
  if (sameCalendarDay && prev.hour >= 21 && next.hour <= 5) {
    const nextMidnight = advanceClock({ ...prev, hour: 0, minute: 0 }, 1440 + next.hour * 60 + next.minute);
    return {
      resolved: nextMidnight,
      autoCorrected: true,
      warning: `Midnight rollover fix: ${next.raw} -> ${nextMidnight.raw}`
    };
  }

  if (prev.day !== next.day && prev.month === next.month) {
    const diffDays = next.day - prev.day;
    if (diffDays > 0 && diffDays <= 14) {
      const expected = advanceClock({ ...prev, hour: 0, minute: 0 }, diffDays * 1440 + next.hour * 60 + next.minute);
      if (expected.weekday !== next.weekday) {
        return {
          resolved: expected,
          autoCorrected: true,
          warning: `Weekday mismatch fix: ${next.weekday} -> ${expected.weekday}`
        };
      }
    }
  }

  return { resolved: next };
}

export function parseTimeskipCommand(
  userMessage: string,
  currentClock: SceneClock | null
): { span: string; activity: string; expectedClock: SceneClock | null } | null {
  const m = userMessage.match(/\[Skip:\s*([^|\]]+?)(?:\s*\|\s*([^\]]+))?\]/i);
  if (!m) return null;
  const span = m[1].trim();
  const activity = (m[2] ?? '').trim();
  if (!currentClock) return { span, activity, expectedClock: null };

  const numMatch = span.match(/(\d+)\s*(min|minute|minutes|hr|hour|hours|day|days|week|weeks)/i);
  if (numMatch) {
    const qty = Number(numMatch[1]);
    const unit = numMatch[2].toLowerCase();
    let mins = 0;
    if (unit.startsWith('min')) mins = qty;
    else if (unit.startsWith('h')) mins = qty * 60;
    else if (unit.startsWith('d')) mins = qty * 1440;
    else if (unit.startsWith('w')) mins = qty * 7 * 1440;
    return { span, activity, expectedClock: advanceClock(currentClock, mins) };
  }

  if (/next\s+morning/i.test(span)) {
    const minsToMidnight = 1440 - (currentClock.hour * 60 + currentClock.minute);
    return { span, activity, expectedClock: advanceClock(currentClock, minsToMidnight + 8 * 60) };
  }

  return { span, activity, expectedClock: null };
}

export function healWeftXml(content: string): { text: string; healedTags: string[] } {
  let out = content;
  const healedTags: string[] = [];
  const pairedTags = ['scene', 'choices', 'prop', 'World_State', 'Relations', 'Timeskip', 'Status', 'NPC_Inner_Chatter'];

  for (const tag of pairedTags) {
    const openRegex = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
    const closeRegex = new RegExp(`</${tag}>`, 'gi');
    const opens = (out.match(openRegex) ?? []).length;
    const closes = (out.match(closeRegex) ?? []).length;
    if (opens > closes) {
      for (let i = 0; i < opens - closes; i++) {
        out += `\n</${tag}>`;
        healedTags.push(tag);
      }
    }
  }

  return { text: out, healedTags };
}

/** Parse `<choices><c k="KIND" h="1|2|3">text || stakes || req</c></choices>` */
export function parseCyoaChoices(content: string): CyoaChoice[] {
  const block = content.match(/<choices\b[^>]*>([\s\S]*?)<\/choices>/i)?.[1];
  if (!block) return [];
  const choices: CyoaChoice[] = [];
  const cRegex = /<c\b([^>]*)>([\s\S]*?)<\/c>/gi;
  let m: RegExpExecArray | null;
  let idx = 1;
  while ((m = cRegex.exec(block)) !== null) {
    const attrs = m[1] ?? '';
    const kind = (attrs.match(/\bk="([^"]+)"/i)?.[1] ?? 'social').toLowerCase();
    const heat = Number(attrs.match(/\bh="(\d+)"/i)?.[1] ?? 1);
    const parts = m[2].split('||').map((s) => s.trim());
    choices.push({
      index: idx++,
      kind,
      heat: Math.max(1, Math.min(3, heat || 1)),
      text: parts[0] ?? '',
      stakes: parts[1] ?? '',
      requirement: parts[2] ?? '',
      modifier: DICE_MODIFIERS[kind] ?? 0
    });
  }
  return choices;
}

/** Parse `<Status>` RPG sheet (HP/MP/SP/XP, stats, `<pts>`, gear, skills, quests). */
export function parseStatusWindow(content: string, turn: number): StatusWindowData | null {
  const block = content.match(/<Status\b[^>]*>([\s\S]*?)<\/Status>/i)?.[1];
  if (!block) return null;

  const grab = (tag: string) => block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))?.[1]?.trim();
  const grabAll = (tag: string) => {
    const out: string[] = [];
    const rx = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'gi');
    let m: RegExpExecArray | null;
    while ((m = rx.exec(block)) !== null) {
      const val = m[1].replace(/<[^>]+>/g, '').trim();
      if (val) out.push(val);
    }
    return out;
  };

  const stats: Record<string, number> = {};
  const statRx = /\b(STR|DEX|CON|INT|WIS|CHA|AGI|VIT|PER|LCK|END)\s*[:=]\s*(\d+)/gi;
  let sm: RegExpExecArray | null;
  while ((sm = statRx.exec(block)) !== null) {
    stats[sm[1].toUpperCase()] = Number(sm[2]);
  }

  const ptsRaw = grab('pts') ?? block.match(/\b(?:unspent|points|pts)\s*[:=]\s*(\d+)/i)?.[1] ?? '0';
  const points = Number(ptsRaw.match(/\d+/)?.[0] ?? 0);

  return {
    hp: block.match(/\bHP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    mp: block.match(/\bMP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    sp: block.match(/\bSP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    xp: block.match(/\bXP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    points,
    stats,
    gear: [...grabAll('wpn'), ...grabAll('arm'), ...grabAll('acc')],
    skills: grabAll('skl'),
    effects: grabAll('fx'),
    quests: grabAll('quests'),
    cash: grab('cash'),
    updatedTurn: turn
  };
}

/** Scrape `<item>`, `<lore>`, `<Relations>`, `<World_State>`, `<Timeskip>`, `<choices>`, `<Status>`, and Textual Forms. */
export function scrapeWeftTags(content: string, state: ChatState): void {
  const turn = state.turnCount;

  // 1. <item k="got|found|clue|lost">
  const itemRegex = /<item\s+k="(got|found|clue|lost)"[^>]*>([\s\S]*?)<\/item>/gi;
  let m: RegExpExecArray | null;
  while ((m = itemRegex.exec(content)) !== null) {
    const kind = m[1].toLowerCase() as CodexItem['kind'];
    const text = m[2].replace(/<[^>]+>/g, '').trim();
    if (text && !state.items.some((it) => it.kind === kind && it.text === text)) {
      state.items.unshift({ id: `item_${turn}_${state.items.length}`, kind, text, turn });
    }
  }

  // 2. <lore term="...">
  const loreRegex = /<lore\s+term="([^"]+)"[^>]*>([\s\S]*?)<\/lore>/gi;
  while ((m = loreRegex.exec(content)) !== null) {
    const term = m[1].trim();
    const definition = m[2].replace(/<[^>]+>/g, '').trim();
    if (term) {
      const existing = state.lore.find((l) => l.term.toLowerCase() === term.toLowerCase());
      if (existing) {
        if (definition) existing.definition = definition;
        existing.turn = turn;
      } else {
        state.lore.unshift({ term, definition, turn });
      }
    }
  }

  // 3. Textual Forms: [DOCUMENT], [LETTER], [RECORD], [TRANSCRIPT], [LOG], [ARCHIVE], [CLIPPING], [ANNOTATION]
  const docRegex = /\[(DOCUMENT|RECORD|TRANSCRIPT|LETTER|LOG|ARCHIVE|CLIPPING|ANNOTATION)\]([\s\S]*?)(?:\[\/\1\]|(?=\n\n<|\n\n\[|$))/gi;
  while ((m = docRegex.exec(content)) !== null) {
    const tag = m[1].toUpperCase();
    const body = m[2].trim();
    if (body.length >= 12 && !state.props.some((p) => p.content === body)) {
      const firstLine = body.split('\n')[0].slice(0, 60).trim();
      const entry: PropEntry = {
        id: `prop_${turn}_${state.props.length}`,
        tag,
        title: firstLine || tag,
        content: body,
        turn
      };
      state.props.unshift(entry);
    }
  }

  // 4. <Relations> -> <rp n="Name"><rr>role</rr><ra>address</ra></rp>
  const relRegex = /<rp\s+n="([^"]+)"[^>]*>([\s\S]*?)<\/rp>/gi;
  while ((m = relRegex.exec(content)) !== null) {
    const name = m[1].trim();
    const inner = m[2];
    const role = inner.match(/<rr>([\s\S]*?)<\/rr>/i)?.[1]?.trim();
    const address = inner.match(/<ra>([\s\S]*?)<\/ra>/i)?.[1]?.trim();
    if (!state.npcs[name]) {
      state.npcs[name] = {
        name,
        role: role ?? 'Cast',
        address: address ?? name,
        mood: 'Neutral',
        want: '',
        bond: 20,
        spark: 10,
        heat: 0,
        color: pickNpcColor(name),
        present: true,
        lastUpdatedTurn: turn
      };
    } else {
      if (role) state.npcs[name].role = role;
      if (address) state.npcs[name].address = address;
      state.npcs[name].lastUpdatedTurn = turn;
    }
  }

  // 5. <World_State> <npc> and <off> entries
  const npcTagRx = /<(npc|off)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  while ((m = npcTagRx.exec(content)) !== null) {
    const isPresent = m[1].toLowerCase() === 'npc';
    const attrs = m[2] ?? '';
    const inner = m[3] ?? '';
    const name = (attrs.match(/\b(?:n|name)="([^"]+)"/i)?.[1] ?? inner.match(/^([^|\n:]{2,32})/)?.[1] ?? '').trim();
    if (!name) continue;
    const bond = inner.match(/\bbond\s*[:=]\s*(\d+)/i)?.[1];
    const spark = inner.match(/\bspark\s*[:=]\s*(\d+)/i)?.[1];
    const heat = inner.match(/\bheat\s*[:=]\s*(\d+)/i)?.[1];
    const mood = inner.match(/\bmood\s*[:=]\s*([^|\n<]+)/i)?.[1]?.trim();
    const want = inner.match(/\bwant\s*[:=]\s*([^|\n<]+)/i)?.[1]?.trim();
    const secret = inner.match(/\bsecret\s*[:=]\s*([^|\n<]+)/i)?.[1]?.trim();
    if (!state.npcs[name]) {
      state.npcs[name] = {
        name,
        role: 'Cast',
        address: name,
        mood: mood ?? 'Neutral',
        want: want ?? '',
        secret,
        bond: bond ? clampMeter(Number(bond)) : 20,
        spark: spark ? clampMeter(Number(spark)) : 10,
        heat: heat ? clampMeter(Number(heat)) : 0,
        color: pickNpcColor(name),
        present: isPresent,
        lastUpdatedTurn: turn
      };
    } else {
      state.npcs[name].present = isPresent;
      if (bond) state.npcs[name].bond = clampMeter(Number(bond));
      if (spark) state.npcs[name].spark = clampMeter(Number(spark));
      if (heat) state.npcs[name].heat = clampMeter(Number(heat));
      if (mood) state.npcs[name].mood = mood;
      if (want) state.npcs[name].want = want;
      if (secret) state.npcs[name].secret = secret;
      state.npcs[name].lastUpdatedTurn = turn;
    }
  }

  // 6. <Timeskip> history
  const tsBlock = content.match(/<Timeskip\b[^>]*>([\s\S]*?)<\/Timeskip>/i)?.[1];
  if (tsBlock) {
    const fr = tsBlock.match(/<fr>([\s\S]*?)<\/fr>/i)?.[1]?.trim() ?? '';
    const len = tsBlock.match(/<len>([\s\S]*?)<\/len>/i)?.[1]?.trim() ?? '';
    const to = tsBlock.match(/<to>([\s\S]*?)<\/to>/i)?.[1]?.trim() ?? '';
    const ev = tsBlock.match(/<ev>([\s\S]*?)<\/ev>/i)?.[1]?.trim() ?? '';
    const chg = tsBlock.match(/<chg>([\s\S]*?)<\/chg>/i)?.[1]?.trim() ?? '';
    const summary = [ev, chg].filter(Boolean).join(' · ');
    if (len || to || summary) {
      state.timeskips.unshift({
        id: `ts_${turn}_${state.timeskips.length}`,
        from: fr,
        length: len,
        to,
        summary,
        turn
      });
      if (state.timeskips.length > 20) state.timeskips.length = 20;
    }
  }

  // 7. <place>, <weather>, <timer>, <seed>, <thread>
  const place = content.match(/<place>([\s\S]*?)<\/place>/i)?.[1]?.trim();
  if (place) state.place = place;
  const weather = content.match(/<weather>([\s\S]*?)<\/weather>/i)?.[1]?.trim();
  if (weather) state.weather = weather;

  for (const kind of ['timer', 'seed', 'thread'] as const) {
    const tagRegex = new RegExp(`<${kind}[^>]*>([\\s\\S]*?)</${kind}>`, 'gi');
    while ((m = tagRegex.exec(content)) !== null) {
      const label = m[1].replace(/<[^>]+>/g, '').trim();
      if (label && !state.timers.some((t) => t.label === label && !t.resolved)) {
        state.timers.unshift({
          id: `${kind}_${turn}_${state.timers.length}`,
          label,
          kind,
          resolved: false,
          createdAtTurn: turn
        });
      }
    }
  }

  // 8. <choices> & <Status>
  const parsedChoices = parseCyoaChoices(content);
  if (parsedChoices.length > 0) state.lastChoices = parsedChoices;
  const parsedStatus = parseStatusWindow(content, turn);
  if (parsedStatus) state.statusWindow = parsedStatus;
}

export function computeTelemetry(
  content: string,
  state: ChatState,
  messageId?: string,
  clockWarning?: string
): TurnTelemetry {
  const proseOnly = content
    .replace(/<(World_State|Relations|choices|Status|NPC_Inner_Chatter|Timeskip|scene|prop)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .trim();

  const words = proseOnly ? proseOnly.split(/\s+/).filter(Boolean).length : 0;
  const paragraphs = proseOnly ? proseOnly.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
  const wordCap = REPLY_LENGTH_WORD_CAPS[state.weftVars.reply_length] ?? 250;
  const paragraphCap = state.weftVars.paragraph_cap ?? 3;

  const slopHits: string[] = [];
  if (state.weftVars.anti_slop !== 'off') {
    for (const { label, regex } of ANTI_SLOP_PATTERNS) {
      if (regex.test(proseOnly)) slopHits.push(label);
    }
  }

  const auditFlags: TurnTelemetry['auditFlags'] = [];
  if (clockWarning) {
    auditFlags.push({
      code: 'clock_drift',
      label: 'Clock Rollover Fixed',
      confidence: 1,
      detail: clockWarning
    });
  }
  if (words > Math.round(wordCap * 1.25)) {
    state.consecutiveLengthOvershoots += 1;
    auditFlags.push({
      code: 'length_overshoot',
      label: `Over Length (${words}w / ${wordCap}w)`,
      confidence: 1,
      detail: `Reply had ${words} words across ${paragraphs} paragraphs.`
    });
  } else {
    state.consecutiveLengthOvershoots = 0;
  }

  return {
    turn: state.turnCount,
    messageId,
    words,
    paragraphs,
    wordCap,
    paragraphCap,
    slopHits,
    clockWarning,
    auditFlags
  };
}

export function computeClampedMeterDelta(
  rawScore: number,
  fallSpeed: FallSpeed,
  isMilestone: boolean
): number {
  const maxStep = FALL_SPEED_MAX_DELTA[fallSpeed] ?? 3;
  const centered = rawScore - 1;
  if (Math.abs(centered) < 0.35) return 0;

  let scaled: number;
  if (centered < 0) {
    scaled = -Math.max(1, Math.round(Math.abs(centered) * (maxStep * 0.6)));
  } else {
    const normalized = Math.min(1, centered / 3);
    scaled = Math.max(1, Math.round(normalized * maxStep));
  }

  if (isMilestone && scaled > 0) {
    scaled = Math.min(maxStep * 3, scaled * 3);
  } else if (scaled > maxStep) {
    scaled = maxStep;
  }

  return scaled;
}

export function clampMeter(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}
