import { WEEKDAYS } from '../../shared/constants';
import type { ClockState, SceneState } from '../../shared/types';
import { parseTagAttributes } from './xmlHealer';

const WEEKDAY_MAP: Record<string, string> = {
  sun: 'Sunday',
  sunday: 'Sunday',
  mon: 'Monday',
  monday: 'Monday',
  tue: 'Tuesday',
  tues: 'Tuesday',
  tuesday: 'Tuesday',
  wed: 'Wednesday',
  wednesday: 'Wednesday',
  thu: 'Thursday',
  thur: 'Thursday',
  thurs: 'Thursday',
  thursday: 'Thursday',
  fri: 'Friday',
  friday: 'Friday',
  sat: 'Saturday',
  saturday: 'Saturday',
};

export function parseClockSegment(raw: string): ClockState {
  const cleaned = raw.trim();
  let weekday = '';
  let day: number | null = null;
  let month = '';
  let time24 = '';
  let minutesOfDay: number | null = null;

  const weekdayMatch = cleaned.match(/\b(Sun(?:day)?|Mon(?:day)?|Tue(?:s(?:day)?)?|Wed(?:nesday)?|Thu(?:r(?:s(?:day)?)?)?|Fri(?:day)?|Sat(?:urday)?)\b/i);
  if (weekdayMatch) {
    weekday = WEEKDAY_MAP[weekdayMatch[1].toLowerCase()] ?? weekdayMatch[1];
  }

  // Matches "14 Oct" or "Oct 14"
  const dayMonthMatch =
    cleaned.match(/\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b/i) ??
    cleaned.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})\b/i);
  if (dayMonthMatch) {
    if (/^\d+$/.test(dayMonthMatch[1])) {
      day = Number.parseInt(dayMonthMatch[1], 10);
      month = dayMonthMatch[2];
    } else {
      month = dayMonthMatch[1];
      day = Number.parseInt(dayMonthMatch[2], 10);
    }
  }

  // Matches 24h "22:45" or 12h "10:45 PM"
  const time12Match = cleaned.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)\b/i);
  const time24Match = cleaned.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (time12Match) {
    let h = Number.parseInt(time12Match[1], 10);
    const m = Number.parseInt(time12Match[2], 10);
    const mer = time12Match[3].toLowerCase();
    if (mer === 'pm' && h < 12) h += 12;
    if (mer === 'am' && h === 12) h = 0;
    time24 = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    minutesOfDay = h * 60 + m;
  } else if (time24Match) {
    const h = Number.parseInt(time24Match[1], 10);
    const m = Number.parseInt(time24Match[2], 10);
    time24 = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    minutesOfDay = h * 60 + m;
  }

  return {
    weekday,
    day,
    month,
    time24,
    minutesOfDay,
    rawDateLabel: cleaned,
    dayIndex: 0,
  };
}

export function nextWeekday(weekday: string): string {
  const idx = WEEKDAYS.findIndex((w) => w.toLowerCase() === weekday.toLowerCase());
  if (idx < 0) return weekday;
  return WEEKDAYS[(idx + 1) % WEEKDAYS.length];
}

export function validateClockTransition(
  prev: ClockState,
  next: ClockState,
  hasTimeskip: boolean,
): { clock: ClockState; warning: string | null } {
  const merged: ClockState = {
    weekday: next.weekday || prev.weekday,
    day: next.day ?? prev.day,
    month: next.month || prev.month,
    time24: next.time24 || prev.time24,
    minutesOfDay: next.minutesOfDay ?? prev.minutesOfDay,
    rawDateLabel: next.rawDateLabel || prev.rawDateLabel,
    dayIndex: prev.dayIndex,
  };

  let warning: string | null = null;
  if (
    !hasTimeskip &&
    prev.minutesOfDay !== null &&
    next.minutesOfDay !== null &&
    next.minutesOfDay < prev.minutesOfDay
  ) {
    // Likely midnight rollover (e.g., 23:40 -> 00:15)
    const crossedMidnight = prev.minutesOfDay >= 18 * 60 && next.minutesOfDay <= 6 * 60;
    if (crossedMidnight) {
      merged.dayIndex = prev.dayIndex + 1;
      if (prev.weekday && next.weekday && prev.weekday.toLowerCase() === next.weekday.toLowerCase()) {
        const expected = nextWeekday(prev.weekday);
        merged.weekday = expected;
        if (prev.day !== null && next.day === prev.day) {
          merged.day = prev.day + 1;
        }
        warning = `Midnight rollover auto-advanced weekday from ${prev.weekday} to ${expected}.`;
      }
    }
  } else if (prev.day !== null && next.day !== null && next.day > prev.day) {
    merged.dayIndex = prev.dayIndex + (next.day - prev.day);
  }

  return { clock: merged, warning };
}

/**
 * Parses the last `<scene ...>Place | Weekday, D Mon, HH:MM | mood</scene>` tag in a turn.
 */
export function parseSceneTag(text: string): Omit<SceneState, 'updatedAtTurn'> | null {
  const sceneRe = /<scene([^>]*)>([\s\S]*?)<\/scene>/gi;
  let lastMatch: RegExpExecArray | null = null;
  let m: RegExpExecArray | null;
  while ((m = sceneRe.exec(text)) !== null) {
    lastMatch = m;
  }
  if (!lastMatch) return null;

  const attrs = parseTagAttributes(lastMatch[1]);
  const inner = lastMatch[2].replace(/\s+/g, ' ').trim();
  const parts = inner.split('|').map((p) => p.trim()).filter(Boolean);

  const location = parts[0] ?? '';
  const datePart = parts[1] ?? '';
  const mood = parts.slice(2).join(' | ');

  const style: SceneState['style'] =
    'cine' in attrs ? 'cine' : 'slim' in attrs ? 'slim' : 'plain';
  const theme = attrs.th || attrs.theme || 'crimson';

  return {
    location,
    mood,
    style,
    theme,
    raw: inner,
    clock: parseClockSegment(datePart),
  };
}
