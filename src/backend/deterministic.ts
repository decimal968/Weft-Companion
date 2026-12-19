import {
  ANTI_SLOP_PATTERNS,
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
  FallSpeed,
  LoreEntry,
  PropEntry,
  SceneClock,
  TurnTelemetry
} from '../shared/types';

/** Deterministic hash-based color picker so NPCs keep stable colors. */
export function pickNpcColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return NPC_COLOR_POOL[hash % NPC_COLOR_POOL.length];
}

/** Parse Weft `<scene>` 24h timestamp: e.g. "Saturday, 14 Mar, 23:45" */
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

/** Advance a SceneClock by `deltaMinutes` with proper day/month/weekday rollover. */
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

/**
 * Validate a newly parsed clock against the previous turn's clock.
 * Detects midnight rollovers where the LLM wrapped 23:xx -> 00:xx without advancing day/weekday.
 */
export function validateClockProgression(
  prev: SceneClock | null,
  next: SceneClock | null
): { resolved: SceneClock | null; warning?: string; autoCorrected?: boolean } {
  if (!next) return { resolved: prev };
  if (!prev) return { resolved: next };

  const sameCalendarDay = prev.day === next.day && prev.month === next.month;
  if (sameCalendarDay && prev.hour >= 21 && next.hour <= 5) {
    // Classic midnight rollover bug: advance prev day by +1 day with next's HH:MM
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

/** Parse `[Skip: span | activity]` and compute an expected landing clock if parseable. */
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

/** Close unclosed Weft structural XML/bracket tags so card layouts don't break on truncated output. */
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

/** Scrape `<item>`, `<lore>`, `<Relations>`, `<World_State>`, and `[DOCUMENT]`/`[LETTER]` props into state. */
export function scrapeWeftTags(content: string, state: ChatState): void {
  const turn = state.turnCount;

  // 1. <item k="got|found|clue|lost">...</item>
  const itemRegex = /<item\s+k="(got|found|clue|lost)"[^>]*>([\s\S]*?)<\/item>/gi;
  let m: RegExpExecArray | null;
  while ((m = itemRegex.exec(content)) !== null) {
    const kind = m[1].toLowerCase() as CodexItem['kind'];
    const text = m[2].replace(/<[^>]+>/g, '').trim();
    if (text && !state.items.some((it) => it.kind === kind && it.text === text)) {
      state.items.unshift({ id: `item_${turn}_${state.items.length}`, kind, text, turn });
    }
  }

  // 2. <lore term="...">...</lore>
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
    if (body.length >= 12) {
      const firstLine = body.split('\n')[0].slice(0, 60).trim();
      if (!state.props.some((p) => p.content === body)) {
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

  // 5. <place> and <weather> inside <World_State> or <scene>
  const place = content.match(/<place>([\s\S]*?)<\/place>/i)?.[1]?.trim();
  if (place) state.place = place;
  const weather = content.match(/<weather>([\s\S]*?)<\/weather>/i)?.[1]?.trim();
  if (weather) state.weather = weather;

  // 6. <timer> / <seed> / <thread>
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
}

/** Measure prose word/paragraph count (excluding XML cards) and detect Weft anti_slop hits. */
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

/**
 * Map a 0..4 rubric score from `spindle.decisions.evaluate()` to a strictly clamped
 * integer delta obeying Weft's `fall_speed` cap and optional 3x milestone multiplier.
 */
export function computeClampedMeterDelta(
  rawScore: number,
  fallSpeed: FallSpeed,
  isMilestone: boolean
): number {
  const maxStep = FALL_SPEED_MAX_DELTA[fallSpeed] ?? 3;
  // Rubric: 0 = negative pullback, 1 = neutral (0), 2 = subtle, 3 = clear, 4 = major
  const centered = rawScore - 1; // -1 .. +3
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
