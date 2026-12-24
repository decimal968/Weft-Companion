import { dayPart, skyFrom, monthOf, type DayPart, type Sky, type Setting } from "../engine/scenery";
/**
 * The loom: the pieces that give the panel its identity.
 *
 * - Scene cloth: the header is dyed by the story's clock and weather.
 * - Arc thread: the five story beats as knots on one thread.
 * - Woven meter: a value is cloth woven so far; the rest is bare warp.
 * - Swatch: each character's initial on the same dye their dialogue uses.
 *
 * Every renderer escapes its own input.
 */

import { deterministicSpeakerColor } from "./dialogueColors";

export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export { dayPart, skyFrom };
export type { DayPart, Sky };

/** Falls back to reading "19:30" / "7pm" out of free text when no parsed minute exists. */
export function minuteFromText(clock: string | null | undefined): number | null {
  if (!clock) return null;
  const hm = clock.match(/\b([01]?\d|2[0-3]):([0-5]\d)\s*([ap])?\.?m?\.?/i);
  const h = hm ?? clock.match(/\b(1[0-2]|0?[1-9])()\s*([ap])\.?m\b/i);
  if (!h) return null;
  let hour = Number(h[1]);
  const half = h[3]?.toLowerCase();
  if (half === "p" && hour < 12) hour += 12;
  if (half === "a" && hour === 12) hour = 0;
  return hour * 60 + Number(h[2] || 0);
}

/** Splits "Monday, 14 Oct, 19:30" into the big time and the rest of the date. */
export function splitClock(clock: string | null | undefined): { time: string | null; date: string } {
  if (!clock) return { time: null, date: "" };
  const m = clock.match(/\b([01]?\d|2[0-3]):[0-5]\d(\s*[ap]\.?m\.?)?/i);
  if (!m) return { time: null, date: clock };
  const date = (clock.slice(0, m.index) + clock.slice((m.index ?? 0) + m[0].length))
    .replace(/^[\s,|·–-]+|[\s,|·–-]+$/g, "")
    .replace(/\s*[,|]\s*[,|]\s*/g, ", ");
  return { time: m[0].trim(), date };
}

export const ARC_ORDER = ["Setup", "Escalation", "Complication", "Crisis", "Resolution"] as const;
const ARC_SHORT: Record<string, string> = {
  Setup: "Setup",
  Escalation: "Rising",
  Complication: "Twist",
  Crisis: "Crisis",
  Resolution: "End",
};

export function arcThread(currentArc: string | null | undefined): string {
  const idx = Math.max(0, ARC_ORDER.findIndex(a => a.toLowerCase() === (currentArc ?? "Setup").toLowerCase()));
  return `<div class="wc-arc" role="group" aria-label="Story arc" style="--wc-arc:${idx}">
    ${ARC_ORDER.map((arc, i) => {
      const cls = i < idx ? "done" : i === idx ? "active" : "";
      return `<button class="wc-knot ${cls}" data-action="set_world_arc_btn" data-arc="${arc}" type="button" aria-pressed="${i === idx}" title="Set arc to ${arc}"><span>${ARC_SHORT[arc]}</span></button>`;
    }).join("")}
  </div>`;
}

export interface SceneClothInput {
  clock: string | null;
  minuteOfDay: number | null;
  place: string;
  weather: string | null;
  temperatureC: number | null;
  arc: string | null;
  phase: string;
  /** Extra markup under the arc thread (whisper, lock pills). Already escaped. */
  footer?: string;
  /** Unknown (null) draws the open sky. */
  setting?: Setting | null;
  seasonal?: boolean;
}

export function sceneCloth(s: SceneClothInput): string {
  const { time, date } = splitClock(s.clock);
  const part = dayPart(s.minuteOfDay ?? minuteFromText(s.clock), s.seasonal ? monthOf(date) : null);
  const sky = skyFrom(s.weather);
  const hasTempInWeather = s.weather ? /\d\s*°?\s*c\b/i.test(s.weather) : false;
  const weather = [s.weather, !hasTempInWeather && s.temperatureC !== null ? `${s.temperatureC}°C` : null]
    .filter(Boolean)
    .join(", ");
  const [area, ...spots] = s.place.split("|").map(p => p.trim()).filter(Boolean);
  const spot = spots.join(", ");
  return `<section class="wc-cloth" data-time="${part}" data-sky="${sky}" data-setting="${s.setting ?? "outdoor"}" aria-label="Current scene">
    <div class="wc-cloth-sky" aria-hidden="true"><i class="wc-orb"></i><i class="wc-weather"></i></div>
    <div class="wc-cloth-top">
      <div class="wc-clock">${time ? esc(time) : `<span class="wc-clock-none">No clock</span>`}</div>
      <div class="wc-cloth-when">
        ${date ? `<span>${esc(date)}</span>` : ""}
        ${weather ? `<span>${esc(weather)}</span>` : ""}
      </div>
    </div>
    <h2 class="wc-place">${esc(spot || area || s.place)}</h2>
    <div class="wc-place-sub">${spot ? `<span>${esc(area)}</span>` : ""}<span class="wc-phase" title="Scene pacing">Scene: ${esc(s.phase)}</span></div>
    ${arcThread(s.arc)}
    ${s.footer ?? ""}
  </section>`;
}

export type MeterKind = "bond" | "spark" | "heat" | "hp" | "sp" | "mp" | "xp";

export function woven(value: number | null | undefined, max: number, kind: MeterKind, label: string): string {
  const known = value !== null && value !== undefined;
  const pct = known && max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return `<div class="wc-weft wc-m-${kind}${known ? "" : " unknown"}" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${esc(max)}"${known ? ` aria-valuenow="${esc(value)}"` : ""}><i style="width:${pct}%"></i></div>`;
}

export function swatch(id: string, name: string, present: boolean, small = false): string {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const dye = deterministicSpeakerColor(id || name.toLowerCase());
  return `<span class="wc-swatch-face${present ? " present" : ""}${small ? " sm" : ""}" style="--wc-dye:${dye}" aria-hidden="true">${esc(initial)}</span>`;
}
