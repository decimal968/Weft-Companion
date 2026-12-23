/**
 * Weft Companion v4
 * Active prose guardrails, one-tap corrective fix builders,
 * and grounded surprise beat prompts.
 *
 * Pure module — zero host APIs, zero storage writes, zero Decision calls.
 */

import type { SurpriseSourceKey } from "../runtime/config";
import type { AuditFlagEntry } from "../storage/store";

export interface GuardrailFinding {
  code: string;
  kind: "slop";
  message: string;
  excerpt: string | null;
  suggestedFix: string;
}

export interface GuardrailAnalysisInput {
  content: string;
  previousProse?: string | null;
  replyLengthKey?: string;
  antiSlopLevel?: string;
  checkLength?: boolean;
}

export function isLengthGuardrailFlag(flag: Pick<AuditFlagEntry, "id" | "kind" | "message">): boolean {
  return (
    flag.kind === "slop" &&
    (flag.id.endsWith("_slop_len") || /prose words \(target\s*≤/i.test(flag.message))
  );
}

export function isAuditFlagEnabled(
  flag: Pick<AuditFlagEntry, "id" | "kind" | "message">,
  features?: { slopTelemetry?: boolean; lengthGuardrail?: boolean },
): boolean {
  if (!features) return true;
  if (flag.kind === "slop" && features.slopTelemetry === false) return false;
  if (features.lengthGuardrail === false && isLengthGuardrailFlag(flag)) return false;
  return true;
}

const LENGTH_CAPS: Record<string, number> = {
  tiny: 150,
  brief: 150,
  short: 250,
  medium: 400,
  long: 600,
  xl: 900,
};

const PROSE_STRIP_BLOCKS =
  "scene|choices|prop|World_State|Relations|Timeskip|Status|NPC_Inner_Chatter|codex|lore|item|phone|discord|twitter|document|dice|quests?|inventory|think|thinking|details|place|weather|timer|seed|thread";

interface SlopPattern {
  label: string;
  regex: RegExp;
  strictOnly?: boolean;
}

const SLOP_PATTERNS: readonly SlopPattern[] = [
  {
    label: "contrastive-negation",
    strictOnly: true,
    regex: /\bnot\s+[a-z'’-]+(?:\s+[a-z'’-]+){0,3},\s*(?:but|just|only)\s+[a-z'’-]+/i,
  },
  { label: "ozone-cliche", regex: /\b(?:smell|scent)\s+of\s+ozone\b/i },
  { label: "breath-didnt-know", regex: /\bbreath\s+(?:he|she|they|you)\s+didn['’]t\s+(?:know|realize)\b/i },
  { label: "shiver-spine", regex: /\bsends?\s+a\s+shiver\s+down\b/i },
  { label: "testament-to", regex: /\ba\s+testament\s+to\b/i },
  { label: "unspoken-understanding", regex: /\bunspoken\s+(?:understanding|agreement|promise)\b/i },
  { label: "electricity-air", regex: /\belectricity\s+(?:crackl|hum|arc)/i },
  {
    label: "stock-cliche",
    regex: /\b(?:moth\s+to\s+a\s+flame|cat\s+that\s+got\s+the\s+cream|predatory\s+grin|knuckles\s+turned?\s+white|barely\s+above\s+a\s+whisper)\b/i,
  },
  { label: "purple-filler", regex: /\b(?:a\s+(?:tapestry|symphony)\s+of|ministrations)\b/i },
];

export const SURPRISE_PROMPTS: Record<SurpriseSourceKey, string> = {
  anatomy:
    "Reveal one grounded physical detail, tell, scar, or involuntary habit of an active character that fits the moment.",
  powers:
    "Let an established ability, skill, or weird world mechanic flare up or behave in a minor unexpected way.",
  personality:
    "Have an active character show an unexpected but consistent facet — humor, stubbornness, pettiness, or quiet tenderness.",
  initiative:
    "Have an NPC take a concrete independent action (ask, decide, interrupt, or leave) instead of passively waiting for the player.",
  setting:
    "Shift the immediate environment with a tangible complication — weather, a bystander, noise, lighting, or an inconvenient arrival.",
  mishap:
    "Introduce a small, believable setback or minor accident (dropped item, missed cue, jammed latch, wrong wording) that adds friction.",
};

function clipText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

function captureExcerpt(prose: string, index: number, matchLen: number, maxLen = 110): string {
  const pad = 26;
  const start = Math.max(0, index - pad);
  const end = Math.min(prose.length, index + matchLen + pad);
  let slice = prose.slice(start, end).replace(/\s+/g, " ").trim();
  if (start > 0) slice = `…${slice}`;
  if (end < prose.length) slice = `${slice}…`;
  return clipText(slice, maxLen);
}

export function extractVisibleProse(content: string): string {
  if (!content) return "";
  return content
    .replace(new RegExp(`<(${PROSE_STRIP_BLOCKS})\\b[^>]*>[\\s\\S]*?<\\/\\1>`, "gi"), " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function splitSentences(prose: string): string[] {
  return prose
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.replace(/^["“'‘*_\s]+|["”'’*_\s]+$/g, "").trim())
    .filter(s => s.length >= 12);
}

function normalizeForEcho(sentence: string): string {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function openingKey(sentence: string): string | null {
  const words = sentence
    .toLowerCase()
    .replace(/[^a-z0-9'’\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 3) return null;
  return `${words[0]} ${words[1]}`;
}

export function analyzeProseGuardrails(input: GuardrailAnalysisInput): {
  prose: string;
  wordCount: number;
  findings: GuardrailFinding[];
} {
  const prose = extractVisibleProse(input.content);
  const wordCount = prose ? prose.split(/\s+/).filter(Boolean).length : 0;
  const findings: GuardrailFinding[] = [];

  // 1. Reply-length overshoot
  const replyLenKey = String(input.replyLengthKey ?? "off").toLowerCase();
  const wordCap = LENGTH_CAPS[replyLenKey];
  if (input.checkLength !== false && wordCap && wordCount > Math.round(wordCap * 1.35)) {
    findings.push({
      code: "len",
      kind: "slop",
      message: `Reply ran ~${wordCount} prose words (target ≤${wordCap} for '${replyLenKey}').`,
      excerpt: null,
      suggestedFix: clipText(
        `Length guardrail: Keep this reply tight and under ${wordCap} prose words ('${replyLenKey}'). Cut filler and stop cleanly on one beat.`,
        260,
      ),
    });
  }

  // Respect explicit preset anti_slop = "off" for style/cliché checks
  const antiSlopRaw = String(input.antiSlopLevel ?? "").trim().toLowerCase();
  const checkStyle = antiSlopRaw !== "off";
  const strictMode = antiSlopRaw === "" || antiSlopRaw === "strict";

  if (checkStyle && prose) {
    // 2. Cliché & contrastive-negation hits (consolidated into a single alert)
    const hitLabels: string[] = [];
    let firstExcerpt: string | null = null;
    for (const pattern of SLOP_PATTERNS) {
      if (pattern.strictOnly && !strictMode) continue;
      const match = pattern.regex.exec(prose);
      if (match) {
        hitLabels.push(pattern.label);
        if (!firstExcerpt) {
          firstExcerpt = captureExcerpt(prose, match.index, match[0].length);
        }
      }
    }
    if (hitLabels.length > 0) {
      const labelList = hitLabels.slice(0, 3).join(", ");
      const hasContrastive = hitLabels.includes("contrastive-negation");
      findings.push({
        code: "cliche",
        kind: "slop",
        message: `Style cliché hit (${labelList}).`,
        excerpt: firstExcerpt,
        suggestedFix: clipText(
          hasContrastive
            ? `Style guardrail: Avoid contrastive negation ('not X, just/but Y') and stock clichés (${labelList}). Use concrete sensory verbs and plain phrasing.`
            : `Style guardrail: Avoid stock AI clichés (${labelList}). Replace them with specific, grounded sensory detail.`,
          260,
        ),
      });
    }

    // 3. Repeated sentence openings within the reply
    const sentences = splitSentences(prose);
    const openerCounts = new Map<string, { count: number; sample: string }>();
    let runOpener: string | null = null;
    let runCount = 0;
    let worstRepeated: { key: string; count: number; sample: string } | null = null;

    for (const sentence of sentences) {
      const key = openingKey(sentence);
      if (!key) {
        runOpener = null;
        runCount = 0;
        continue;
      }
      const prev = openerCounts.get(key);
      const nextCount = (prev?.count ?? 0) + 1;
      openerCounts.set(key, { count: nextCount, sample: prev?.sample ?? sentence });

      if (key === runOpener) {
        runCount++;
      } else {
        runOpener = key;
        runCount = 1;
      }

      if (runCount >= 3 || nextCount >= 4) {
        if (!worstRepeated || nextCount > worstRepeated.count) {
          worstRepeated = { key, count: Math.max(runCount, nextCount), sample: sentence };
        }
      }
    }

    if (worstRepeated) {
      findings.push({
        code: "opener",
        kind: "slop",
        message: `Repeated sentence opener "${worstRepeated.key}…" (${worstRepeated.count}×).`,
        excerpt: clipText(worstRepeated.sample, 110),
        suggestedFix: clipText(
          `Variety guardrail: Stop repeating the sentence opener "${worstRepeated.key}…". Vary sentence rhythm and lead with concrete action or dialogue.`,
          260,
        ),
      });
    }

    // 4. Cross-turn verbatim sentence or closing echo
    if (input.previousProse && input.previousProse.trim()) {
      const prevNormalized = new Set(
        splitSentences(input.previousProse)
          .map(normalizeForEcho)
          .filter(s => s.length >= 32),
      );
      let echoed: string | null = null;
      for (const sentence of sentences) {
        const norm = normalizeForEcho(sentence);
        if (norm.length >= 32 && prevNormalized.has(norm)) {
          echoed = sentence;
          break;
        }
      }
      if (echoed) {
        findings.push({
          code: "echo",
          kind: "slop",
          message: "Repeated a sentence verbatim from the previous turn.",
          excerpt: clipText(echoed, 110),
          suggestedFix:
            "Anti-repetition guardrail: Do NOT recycle phrasing, opening beats, or closing lines from the previous reply. Advance the scene with fresh wording.",
        });
      }
    }
  }

  return { prose, wordCount, findings };
}

export function buildAuditFixNote(
  flag: Pick<AuditFlagEntry, "kind" | "message" | "suggestedFix">,
  opts?: { expectedClock?: string | null },
): string {
  const stored = flag.suggestedFix?.trim();
  if (stored) return clipText(stored, 280);

  switch (flag.kind) {
    case "godmode":
      return "Agency guardrail: Do NOT write the player's dialogue, choices, thoughts, or unprompted actions. End on a clear handoff after the NPC beat.";
    case "omniscience":
      return "Knowledge guardrail: Keep NPCs strictly limited to what they personally witnessed, heard, or were told. Do not reference unrevealed secrets or offscreen events.";
    case "secret_blurt":
      return "Secret guardrail: Do not reveal a secret the player does not know unless the story has earned it. Foreshadow only rarely and naturally, never as a trail of hints building to a reveal.";
    case "address_slip":
      return "Address guardrail: Double-check every character's established name, honorific, and form of address against Relations before writing dialogue.";
    case "backbone_fold":
      return "Temperament guardrail: Hold guarded or stubborn NPCs to their actual wants and boundaries. Do not let them yield quickly just to appease the player.";
    case "semantic_loop":
      return "Freshness guardrail: Advance the scene with a new beat, action, or angle instead of rephrasing or looping the previous turn's dialogue and emotions.";
    case "clock": {
      const anchor = opts?.expectedClock?.trim();
      return anchor
        ? clipText(`Timeline guardrail: Keep the scene clock anchored at or forward from ${anchor}. Do not move time backward.`, 280)
        : "Timeline guardrail: Keep the scene clock strictly moving forward from the previous turn. Do not jump backward in time.";
    }
    case "dice_arithmetic":
      return "Roll guardrail: Recheck dice arithmetic strictly (raw d20 + modifier = total) and report exact numbers in <dice>.";
    case "formula":
      return clipText(`Stats guardrail: Align <Status> resource maximums with the expected RPG formula (${flag.message}).`, 280);
    case "slop":
    default:
      return "Style guardrail: Write tight, grounded prose without stock clichés, contrastive negation ('not X, just Y'), or recycled phrasing from the previous turn.";
  }
}
