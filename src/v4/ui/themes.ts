import type { CompanionTheme } from "../runtime/config";

export interface ThemePalette {
  id: CompanionTheme;
  label: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textDim: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  ok: string;
  warn: string;
  danger: string;
}

export const THEME_PALETTES: Record<CompanionTheme, ThemePalette> = {
  crimson: {
    id: "crimson",
    label: "Crimson",
    bg: "#160d10",
    surface: "#211318",
    surfaceAlt: "#2b1920",
    border: "rgba(232, 134, 152, 0.2)",
    text: "#f8edf0",
    textDim: "#bfa3aa",
    accent: "#d6526d",
    accentSoft: "rgba(214, 82, 109, 0.18)",
    accentText: "#ffccd6",
    ok: "#57c28a",
    warn: "#e2a94b",
    danger: "#ef6461",
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    bg: "#0e0f12",
    surface: "#17191f",
    surfaceAlt: "#20232b",
    border: "rgba(255, 255, 255, 0.12)",
    text: "#f1f3f5",
    textDim: "#a4acb8",
    accent: "#9aa5b8",
    accentSoft: "rgba(154, 165, 184, 0.18)",
    accentText: "#e5e9f0",
    ok: "#57c28a",
    warn: "#e2a94b",
    danger: "#ef6461",
  },
  amber: {
    id: "amber",
    label: "Amber",
    bg: "#14100b",
    surface: "#1f1810",
    surfaceAlt: "#292015",
    border: "rgba(229, 173, 84, 0.22)",
    text: "#f9f2e6",
    textDim: "#c6b193",
    accent: "#d99335",
    accentSoft: "rgba(217, 147, 53, 0.18)",
    accentText: "#ffe0b2",
    ok: "#65c18c",
    warn: "#f0b955",
    danger: "#eb6a5f",
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    bg: "#0c1411",
    surface: "#13201b",
    surfaceAlt: "#1a2b24",
    border: "rgba(86, 194, 139, 0.22)",
    text: "#ebf7f1",
    textDim: "#9ec2b0",
    accent: "#3fa876",
    accentSoft: "rgba(63, 168, 118, 0.18)",
    accentText: "#c1f0d8",
    ok: "#5bd095",
    warn: "#e2b04d",
    danger: "#ee6969",
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt",
    bg: "#0c111a",
    surface: "#131c2b",
    surfaceAlt: "#1b273b",
    border: "rgba(107, 163, 240, 0.22)",
    text: "#eef3fb",
    textDim: "#9eb3cf",
    accent: "#4e8be6",
    accentSoft: "rgba(78, 139, 230, 0.18)",
    accentText: "#c7ddff",
    ok: "#57c28a",
    warn: "#e4ad4f",
    danger: "#f06a6a",
  },
  violet: {
    id: "violet",
    label: "Violet",
    bg: "#120e19",
    surface: "#1c1528",
    surfaceAlt: "#251c35",
    border: "rgba(176, 134, 242, 0.22)",
    text: "#f3eefb",
    textDim: "#b8a6d1",
    accent: "#9a6ee3",
    accentSoft: "rgba(154, 110, 227, 0.18)",
    accentText: "#e1d1ff",
    ok: "#57c28a",
    warn: "#e4ad4f",
    danger: "#f06a7c",
  },
  rose: {
    id: "rose",
    label: "Rose",
    bg: "#170e14",
    surface: "#23151e",
    surfaceAlt: "#2e1c28",
    border: "rgba(235, 139, 178, 0.22)",
    text: "#faeff4",
    textDim: "#c7a3b3",
    accent: "#df6f9e",
    accentSoft: "rgba(223, 111, 158, 0.18)",
    accentText: "#ffd1e4",
    ok: "#5bc48d",
    warn: "#e5ae53",
    danger: "#ef6666",
  },
  slate: {
    id: "slate",
    label: "Slate",
    bg: "#0f1419",
    surface: "#182028",
    surfaceAlt: "#212c36",
    border: "rgba(148, 173, 194, 0.2)",
    text: "#eef3f7",
    textDim: "#9cb0c2",
    accent: "#6f96b8",
    accentSoft: "rgba(111, 150, 184, 0.2)",
    accentText: "#d2e6f7",
    ok: "#59c18a",
    warn: "#e3ab4e",
    danger: "#ed6b67",
  },
  ivory: {
    id: "ivory",
    label: "Ivory",
    bg: "#f7f3ee",
    surface: "#ffffff",
    surfaceAlt: "#eee8df",
    border: "rgba(86, 61, 56, 0.16)",
    text: "#24191b",
    textDim: "#6a5559",
    accent: "#a63a52",
    accentSoft: "rgba(166, 58, 82, 0.12)",
    accentText: "#7a2237",
    ok: "#1e7e4c",
    warn: "#a36b11",
    danger: "#b83232",
  },
};

export function themeStyleVars(theme: CompanionTheme): string {
  const p = THEME_PALETTES[theme] ?? THEME_PALETTES.crimson;
  return [
    `--wc-bg:${p.bg}`,
    `--wc-surface:${p.surface}`,
    `--wc-surface-alt:${p.surfaceAlt}`,
    `--wc-border:${p.border}`,
    `--wc-text:${p.text}`,
    `--wc-text-dim:${p.textDim}`,
    `--wc-accent:${p.accent}`,
    `--wc-accent-soft:${p.accentSoft}`,
    `--wc-accent-text:${p.accentText}`,
    `--wc-ok:${p.ok}`,
    `--wc-warn:${p.warn}`,
    `--wc-danger:${p.danger}`,
  ].join(";");
}
