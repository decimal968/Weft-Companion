/**
 * Weft Companion v4
 * Scene headers, presentation hints and story clock.
 */

import {
  firstElement,
  hasAttribute,
  inlineText,
  opening,
} from "./markup";

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr",
  "May", "Jun", "Jul", "Aug",
  "Sep", "Oct", "Nov", "Dec",
] as const;

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export interface ParsedClock {
  raw: string;
  weekday: string;
  weekdayIndex: number;
  day: number;
  month: string;
  monthIndex: number;
  hour: number;
  minute: number;
  minuteOfDay: number;
}

export interface ParsedScene {
  raw: string;
  place: string;
  clock: ParsedClock | null;
  atmosphere: string;
  cinematic: boolean;
  theme: string | null;
}

export interface BubblePresentation {
  style: string | null;
  theme: string | null;
}

export function parseStoryClock(
  input: string | null | undefined,
): ParsedClock | null {
  if (!input) return null;

  const raw = inlineText(input);

  const match =
    /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),\s*(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec),\s*(\d{1,2}):(\d{2})$/i
      .exec(raw);

  if (!match) return null;

  const weekdayIndex = WEEKDAYS.findIndex(
    value =>
      value.toLowerCase() === match[1].toLowerCase(),
  );

  const monthIndex = MONTHS.findIndex(
    value =>
      value.toLowerCase() === match[3].toLowerCase(),
  );

  if (weekdayIndex < 0 || monthIndex < 0) {
    return null;
  }

  const day = Number(match[2]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);

  // Year is not provided by the normal Weft format.
  // Keep February 29 valid until a year is known.
  const maximumDays = [
    31, 29, 31, 30, 31, 30,
    31, 31, 30, 31, 30, 31,
  ];

  if (
    day < 1 ||
    day > maximumDays[monthIndex] ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  return {
    raw,
    weekday: WEEKDAYS[weekdayIndex],
    weekdayIndex,
    day,
    month: MONTHS[monthIndex],
    monthIndex,
    hour,
    minute,
    minuteOfDay: hour * 60 + minute,
  };
}

export function formatStoryTime(
  clock: ParsedClock,
): string {
  return [
    String(clock.hour).padStart(2, "0"),
    String(clock.minute).padStart(2, "0"),
  ].join(":");
}

export function formatStoryClock(
  clock: ParsedClock,
): string {
  return (
    `${clock.weekday}, ${clock.day} ` +
    `${clock.month}, ${formatStoryTime(clock)}`
  );
}

export function sameDayElapsedMinutes(
  previous: ParsedClock,
  next: ParsedClock,
): number | null {
  if (
    previous.day !== next.day ||
    previous.monthIndex !== next.monthIndex ||
    previous.weekdayIndex !== next.weekdayIndex
  ) {
    return null;
  }

  const difference =
    next.minuteOfDay - previous.minuteOfDay;

  return difference >= 0 ? difference : null;
}

export function parseBubblePresentation(
  input: string,
): BubblePresentation | null {
  const node = opening(input, "bub");

  if (!node) return null;

  return {
    style: node.attributes.bs || null,
    theme: node.attributes.th || null,
  };
}

export function parseScene(
  input: string,
): ParsedScene | null {
  const node = firstElement(input, "scene");

  if (!node) return null;

  const parts = node.body
    .split("|")
    .map(inlineText);

  const clockIndex = parts.findIndex(
    part => parseStoryClock(part) !== null,
  );

  const place = clockIndex > 0
    ? parts.slice(0, clockIndex).join(" | ")
    : parts[0] ?? "";

  const atmosphere = clockIndex >= 0
    ? parts.slice(clockIndex + 1).join(" | ")
    : parts.slice(2).join(" | ");

  return {
    raw: node.body,
    place,
    clock: clockIndex >= 0
      ? parseStoryClock(parts[clockIndex])
      : null,
    atmosphere,
    cinematic: hasAttribute(
      node.attributes,
      "cine",
    ),
    theme: node.attributes.th || null,
  };
}

export function extractTemperature(
  weather: string | null,
): number | null {
  if (!weather) return null;

  const match =
    /(?:^|[^\d.])([+-]?\d{1,3}(?:\.\d+)?)\s*°?\s*C\b/i
      .exec(weather);

  if (!match) return null;

  const value = Number(match[1]);

  return Number.isFinite(value) ? value : null;
}
