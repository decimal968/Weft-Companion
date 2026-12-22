/**
 * Weft Companion v4
 * Display-only per-character dialogue color stylesheet.
 *
 * Matches `.wc-spk[data-spk="Name" i]` spans emitted by Weft Slow Burn v1.4.2's
 * optional `[spk=Name]"..."[/spk]` display regex (never mutates chat DOM or
 * stored history). Includes descendant targeting so Lumiverse's nested
 * `.proseDialogue` quote highlight inherits each character's color.
 */

const STYLE_ID = "weft-companion-dialogue-colors";

const SPEAKER_PALETTE = [
  "#e6b46c", // warm amber
  "#78c5d6", // clear cyan
  "#e08ca6", // muted rose
  "#8fcf9f", // soft sage
  "#b5a0f0", // lavender
  "#e89e72", // peach coral
  "#6ec9b8", // seafoam
  "#d9b86c", // pale gold
  "#9cb8f0", // periwinkle
  "#db86c2", // orchid
] as const;

export interface SpeakerColorTarget {
  id: string;
  name: string;
  aliases?: readonly string[];
}

export function deterministicSpeakerColor(key: string): string {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  }
  return SPEAKER_PALETTE[(hash >>> 0) % SPEAKER_PALETTE.length];
}

function escapeCssAttr(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n]/g, " ");
}

export function buildDialogueColorCss(cast: readonly SpeakerColorTarget[]): string {
  const rules: string[] = [];
  for (const member of cast) {
    const names = [member.name, ...(member.aliases ?? [])]
      .map(n => n.trim())
      .filter(n => n.length >= 1 && n.length <= 48);
    if (names.length === 0) continue;

    const color = deterministicSpeakerColor(member.id || member.name.toLowerCase());
    const selectors: string[] = [];
    const seen = new Set<string>();
    for (const rawName of names) {
      const low = rawName.toLowerCase();
      if (seen.has(low)) continue;
      seen.add(low);
      const esc = escapeCssAttr(rawName);
      selectors.push(`.wc-spk[data-spk="${esc}" i]`);
      selectors.push(`.wc-spk[data-spk="${esc}" i] *`);
    }
    if (selectors.length > 0) {
      rules.push(`${selectors.join(",")}{color:${color} !important;}`);
    }
  }
  return rules.join("\n");
}

export function applyDialogueColorCss(
  enabled: boolean,
  cast: readonly SpeakerColorTarget[],
): void {
  if (typeof document === "undefined" || !document.head) return;
  const existing = document.getElementById(STYLE_ID);
  if (!enabled) {
    existing?.remove();
    return;
  }
  const css = buildDialogueColorCss(cast);
  if (!css) {
    existing?.remove();
    return;
  }
  if (existing) {
    if (existing.textContent !== css) existing.textContent = css;
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = css;
  document.head.appendChild(style);
}

export function removeDialogueColorCss(): void {
  if (typeof document === "undefined") return;
  document.getElementById(STYLE_ID)?.remove();
}
