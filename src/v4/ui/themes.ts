/**
 * Dye lots. Every theme is a cloth: a ground colour, undyed-cotton (or ink) text,
 * one working dye for actions, and three thread dyes for Bond / Spark / Heat.
 * The `weave` sets the texture woven into the background and scene cloth.
 *
 * Theme ids are unchanged from earlier versions so saved configs keep working.
 */

import type { CompanionTheme } from "../runtime/config";

export type Weave = "plain" | "twill" | "ikat" | "bandhani" | "kantha" | "check";

export interface ThemePalette {
  id: CompanionTheme;
  label: string;
  gloss: string;
  scheme: "dark" | "light";
  weave: Weave;
  bg: string;
  surface: string;
  surfaceAlt: string;
  surfaceLift: string;
  border: string;
  borderStrong: string;
  text: string;
  textDim: string;
  textMute: string;
  accent: string;
  accentText: string;
  accentInk: string;
  ok: string;
  warn: string;
  danger: string;
  bond: string;
  spark: string;
  heat: string;
  hp: string;
  sp: string;
  mp: string;
  xp: string;
}

interface Dyes {
  label: string;
  gloss: string;
  weave: Weave;
  scheme?: "light";
  /** ground, raised, raised+1, raised+2 */
  cloth: [string, string, string, string];
  /** text, dim, mute */
  ink: [string, string, string];
  /** action dye, its readable text tint, ink printed on it */
  action: [string, string, string];
  threads: [bond: string, spark: string, heat: string];
}

const DARK_STATUS = { ok: "#4fd8a8", warn: "#ffb547", danger: "#ff6b6b", hp: "#ff7070", sp: "#ffc24d", mp: "#6fb4ff", xp: "#b69bff" };
const LIGHT_STATUS = { ok: "#0f6e4c", warn: "#8a5300", danger: "#ad1f2d", hp: "#b4232f", sp: "#8f5c00", mp: "#1a55a8", xp: "#5533a0" };

const DYE_LOTS: Record<CompanionTheme, Dyes> = {
  nocturne: {
    label: "Neel", gloss: "indigo and marigold", weave: "twill",
    cloth: ["#161a42", "#1f2455", "#282e68", "#353c7e"],
    ink: ["#f6eedb", "#c5c3dc", "#9497c0"],
    action: ["#ffb52e", "#ffd47e", "#231603"],
    threads: ["#2fd6c1", "#ff5f9e", "#ff7a3d"],
  },
  crimson: {
    label: "Sindoor", gloss: "vermilion and gold", weave: "bandhani",
    cloth: ["#3a0f1b", "#4b1524", "#5d1c2e", "#73263b"],
    ink: ["#fdf0e4", "#e6bfc0", "#c29498"],
    action: ["#ffc24a", "#ffdc95", "#2a1400"],
    threads: ["#52dcb4", "#ff8fc0", "#ff9147"],
  },
  aurora: {
    label: "Morpankh", gloss: "peacock feather", weave: "ikat",
    cloth: ["#06303a", "#0a3d49", "#0f4c59", "#16606d"],
    ink: ["#ecfaf4", "#aed5d1", "#83b1b0"],
    action: ["#b9f25a", "#d9fa9f", "#152400"],
    threads: ["#3fe0d0", "#d59bff", "#ffad4d"],
  },
  rose: {
    label: "Rani", gloss: "hot pink silk", weave: "check",
    cloth: ["#3d0b38", "#4f1248", "#621a59", "#7a256e"],
    ink: ["#fff0f8", "#ecbcdd", "#c692b8"],
    action: ["#ff5fb0", "#ffa8d4", "#2b0017"],
    threads: ["#54e0c4", "#ffd23f", "#ff8552"],
  },
  emerald: {
    label: "Mehendi", gloss: "henna green", weave: "kantha",
    cloth: ["#1d2a13", "#26361a", "#304422", "#3d562c"],
    ink: ["#f4f2dc", "#c8cfa9", "#9fa983"],
    action: ["#ff8a3d", "#ffb785", "#2a0f00"],
    threads: ["#8fe36a", "#ff7ba3", "#ffb02e"],
  },
  violet: {
    label: "Jamun", gloss: "black plum", weave: "ikat",
    cloth: ["#22103a", "#2d174c", "#391f5f", "#492a77"],
    ink: ["#f5efff", "#cbb9e8", "#a490c6"],
    action: ["#4fe3c1", "#a3f3de", "#002419"],
    threads: ["#5ec8ff", "#ff6fb5", "#ffa14a"],
  },
  cobalt: {
    label: "Firoza", gloss: "turquoise and deep blue", weave: "check",
    cloth: ["#08285c", "#0e3472", "#154288", "#1f54a3"],
    ink: ["#eff7ff", "#b9d2f3", "#90b0da"],
    action: ["#38e8d8", "#9ff5ec", "#002a27"],
    threads: ["#6df0a0", "#ff86b7", "#ffad42"],
  },
  terracotta: {
    label: "Geru", gloss: "red earth", weave: "kantha",
    cloth: ["#46200f", "#582a16", "#6b351e", "#834429"],
    ink: ["#fff1e2", "#eac6ab", "#c99f84"],
    action: ["#ffd166", "#ffe3a3", "#2b1600"],
    threads: ["#6ee0b8", "#ff8aa8", "#ff9a3c"],
  },
  amber: {
    label: "Haldi", gloss: "turmeric, sunlit", weave: "plain", scheme: "light",
    cloth: ["#f7c33b", "#ffd566", "#eeb526", "#dfa416"],
    ink: ["#2a1603", "#553208", "#70480f"],
    action: ["#7a1248", "#7a1248", "#ffeec4"],
    threads: ["#0b6b5c", "#a30f55", "#b2390a"],
  },
  paper: {
    label: "Khadi", gloss: "unbleached cotton", weave: "plain", scheme: "light",
    cloth: ["#e9e4d6", "#f7f4ea", "#dcd5c2", "#cfc6ae"],
    ink: ["#1c2140", "#454b6b", "#636885"],
    action: ["#2c3a9e", "#2c3a9e", "#f7f4ea"],
    threads: ["#0d7263", "#b0246a", "#b8500c"],
  },
  ivory: {
    label: "Chikan", gloss: "white-on-white embroidery", weave: "kantha", scheme: "light",
    cloth: ["#edf1f4", "#ffffff", "#e0e6ec", "#d0d9e1"],
    ink: ["#17252f", "#425663", "#5f7380"],
    action: ["#a8285c", "#93204f", "#ffffff"],
    threads: ["#0b7568", "#b3246b", "#b54f0f"],
  },
  slate: {
    label: "Megh", gloss: "monsoon cloud", weave: "twill",
    cloth: ["#27333f", "#32414f", "#3d4f5f", "#4b6073"],
    ink: ["#f2f6f8", "#c3d1dc", "#9fb1c0"],
    action: ["#c8f04b", "#e0f89a", "#1a2400"],
    threads: ["#5fe0d0", "#ff8fb5", "#ffa45c"],
  },
  obsidian: {
    label: "Kajal", gloss: "true black, saves OLED", weave: "plain",
    cloth: ["#000000", "#101014", "#1a1a20", "#27272f"],
    ink: ["#f4f1e8", "#bdbcc4", "#8e8d99"],
    action: ["#ffb52e", "#ffd47e", "#1f1300"],
    threads: ["#2fd6c1", "#ff5f9e", "#ff7a3d"],
  },
};

function buildPalette(id: CompanionTheme, d: Dyes): ThemePalette {
  const scheme = d.scheme ?? "dark";
  const status = scheme === "light" ? LIGHT_STATUS : DARK_STATUS;
  const [bg, surface, surfaceAlt, surfaceLift] = d.cloth;
  const [text, textDim, textMute] = d.ink;
  const [accent, accentText, accentInk] = d.action;
  const [bond, spark, heat] = d.threads;
  return {
    id,
    label: d.label,
    gloss: d.gloss,
    scheme,
    weave: d.weave,
    bg,
    surface,
    surfaceAlt,
    surfaceLift,
    border: `color-mix(in srgb, ${text} 13%, transparent)`,
    borderStrong: `color-mix(in srgb, ${text} 28%, transparent)`,
    text,
    textDim,
    textMute,
    accent,
    accentText,
    accentInk,
    ...status,
    bond,
    spark,
    heat,
  };
}

export const THEME_PALETTES = Object.fromEntries(
  (Object.keys(DYE_LOTS) as CompanionTheme[]).map(id => [id, buildPalette(id, DYE_LOTS[id])]),
) as Record<CompanionTheme, ThemePalette>;

/** Picker order: darks first (signature default leading), lights last. */
export const THEME_ORDER = Object.keys(DYE_LOTS).sort(
  (a, b) => Number(Boolean(DYE_LOTS[a as CompanionTheme].scheme)) - Number(Boolean(DYE_LOTS[b as CompanionTheme].scheme)),
) as CompanionTheme[];

/** Background texture for a weave. `ink` is the thread colour to draw with. */
export function weaveTexture(weave: Weave, ink: string): { image: string; size: string } {
  const faint = `color-mix(in srgb, ${ink} 5%, transparent)`;
  const soft = `color-mix(in srgb, ${ink} 8%, transparent)`;
  switch (weave) {
    case "twill":
      return { image: `repeating-linear-gradient(45deg, ${faint} 0 1px, transparent 1px 5px)`, size: "auto" };
    case "ikat":
      return {
        image: `repeating-linear-gradient(90deg, ${faint} 0 2px, transparent 2px 4px, ${faint} 4px 5px, transparent 5px 14px)`,
        size: "auto",
      };
    case "bandhani":
      return { image: `radial-gradient(circle, ${soft} 1.2px, transparent 1.8px)`, size: "13px 13px" };
    case "kantha":
      return {
        image: `linear-gradient(90deg, ${soft} 0 7px, transparent 7px 12px)`,
        size: "12px 11px",
      };
    case "check":
      return {
        image: `repeating-linear-gradient(0deg, ${faint} 0 1px, transparent 1px 16px), repeating-linear-gradient(90deg, ${faint} 0 1px, transparent 1px 16px)`,
        size: "auto",
      };
    default:
      return {
        image: `repeating-linear-gradient(0deg, ${faint} 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, ${faint} 0 1px, transparent 1px 4px)`,
        size: "auto",
      };
  }
}

export function themeStyleVars(theme: CompanionTheme): string {
  const p = THEME_PALETTES[theme] ?? THEME_PALETTES.nocturne;
  const tex = weaveTexture(p.weave, p.text);
  return [
    `color-scheme:${p.scheme}`,
    `--wc-bg:${p.bg}`,
    `--wc-surface:${p.surface}`,
    `--wc-surface-alt:${p.surfaceAlt}`,
    `--wc-surface-lift:${p.surfaceLift}`,
    `--wc-border:${p.border}`,
    `--wc-border-strong:${p.borderStrong}`,
    `--wc-text:${p.text}`,
    `--wc-text-dim:${p.textDim}`,
    `--wc-text-mute:${p.textMute}`,
    `--wc-accent:${p.accent}`,
    `--wc-accent-text:${p.accentText}`,
    `--wc-accent-ink:${p.accentInk}`,
    `--wc-ok:${p.ok}`,
    `--wc-warn:${p.warn}`,
    `--wc-danger:${p.danger}`,
    `--wc-bond:${p.bond}`,
    `--wc-spark:${p.spark}`,
    `--wc-heat:${p.heat}`,
    `--wc-hp:${p.hp}`,
    `--wc-sp:${p.sp}`,
    `--wc-mp:${p.mp}`,
    `--wc-xp:${p.xp}`,
    `--wc-weave:${tex.image}`,
    `--wc-weave-size:${tex.size}`,
  ].join(";");
}
