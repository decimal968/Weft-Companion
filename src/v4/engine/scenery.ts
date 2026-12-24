/** How the scene header draws a place: its setting, sky weather and part of day. */
export type Setting = "outdoor" | "indoor" | "enclosed";
export type DayPart = "dawn" | "day" | "dusk" | "night" | "unknown";
export type Sky = "storm" | "sand" | "snow" | "rain" | "ash" | "mist" | "wind" | "heat" | "cloud" | "clear";

export const SETTING_CRITERIA: Record<Setting, string> = {
  outdoor: "In the open air, under a visible sky.",
  indoor: "Inside a building, vehicle or room that could plausibly have a window to the outside.",
  enclosed: "No sky can be seen: underground, underwater, in deep space, or a sealed or otherworldly place.",
};
export const isSetting = (v: unknown): v is Setting => v === "outdoor" || v === "indoor" || v === "enclosed";

export const placeKey = (place: string | null | undefined) => (place ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** The player's pick wins over the Decision model's answer. */
export function settingFor(
  meta: { placeSettings?: Record<string, Setting>; placeOverrides?: Record<string, Setting> },
  place: string | null | undefined,
): Setting | null {
  const key = placeKey(place);
  return meta.placeOverrides?.[key] ?? meta.placeSettings?.[key] ?? null;
}

export function remember(map: Record<string, Setting> | undefined, place: string, value: Setting | null): Record<string, Setting> {
  const next = { ...map };
  delete next[placeKey(place)];
  if (value) next[placeKey(place)] = value;
  // Keep the most recent places only
  return Object.fromEntries(Object.entries(next).slice(-60));
}

// First match wins, so compound weathers come before their parts
const SKIES: [Sky, RegExp][] = [
  ["sand", /sand ?storm|dust ?storm|\bdusty\b/],
  ["snow", /snow|sleet|blizzard|\bhail/],
  ["storm", /storm|thunder|lightning|cyclone|hurricane|typhoon/],
  ["rain", /\brain|drizzl|monsoon|downpour|\bpouring\b|\bshowers?\b/],
  ["ash", /\bash(fall)?\b|\bsmok[ey]|\bembers?\b|wildfire/],
  ["mist", /\bmist|\bfog|\bhaz[ey]|\bsmog/],
  ["wind", /\bwind(y|s|swept)?\b|\bgale|\bgust|\bbreez/],
  ["heat", /heat ?wave|scorch|swelter|blazing sun|searing/],
  ["cloud", /cloud|overcast|\bgr[ae]y\b/],
];

export function skyFrom(weather: string | null | undefined): Sky {
  const all = (weather ?? "").toLowerCase();
  // "Fire indoors, wind outside": the sky follows the outside part
  const outside = all.split(/[,;]|\bwhile\b|\bbut\b/).filter(c => /\boutside\b|\boutdoors\b/.test(c)).join(" ");
  const w = outside || all;
  return SKIES.find(([, re]) => re.test(w))?.[0] ?? "clear";
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// Rough mid-latitude northern-hemisphere hours
const SUNRISE = [8, 7.25, 6.5, 6, 5.25, 4.75, 5, 5.75, 6.5, 7.25, 7.25, 8];
const SUNSET = [16.25, 17.25, 18, 19, 20, 20.75, 20.5, 19.75, 18.75, 17.5, 16.5, 16];

export function monthOf(date: string | null | undefined): number | null {
  const m = (date ?? "").match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:[a-z]*)\b/i);
  return m ? MONTHS.indexOf(m[1].toLowerCase()) : null;
}

export function dayPart(minuteOfDay: number | null | undefined, month: number | null = null): DayPart {
  if (minuteOfDay === null || minuteOfDay === undefined) return "unknown";
  if (month === null) {
    if (minuteOfDay >= 300 && minuteOfDay < 480) return "dawn";
    if (minuteOfDay >= 480 && minuteOfDay < 1020) return "day";
    if (minuteOfDay >= 1020 && minuteOfDay < 1200) return "dusk";
    return "night";
  }
  const hour = minuteOfDay / 60;
  if (hour >= SUNRISE[month] - 1 && hour < SUNRISE[month] + 0.75) return "dawn";
  if (hour >= SUNRISE[month] + 0.75 && hour < SUNSET[month] - 1) return "day";
  if (hour >= SUNSET[month] - 1 && hour < SUNSET[month] + 1) return "dusk";
  return "night";
}
