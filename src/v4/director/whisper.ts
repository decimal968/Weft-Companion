/**
 * Weft Companion v4
 * Plain-English "Co-GM Whisper" generator.
 *
 * Turns compact Decision/Recall/WorldTick telemetry into a single readable
 * sentence right on Director (no raw `mode=dialogue, mods=[], pace=linger` jargon).
 */

import type { LastRecallSummary } from "./recall";

export interface WhisperDecisionLog {
  turn: number;
  phase: "pre" | "post" | "test";
  ok: boolean;
  summary: string;
}

export interface WhisperWorldTick {
  turn: number;
  items: { label: string }[];
}

export function buildCoGmWhisper(input: {
  lastDecision?: WhisperDecisionLog | null;
  lastRecall?: LastRecallSummary | null;
  lastWorldTick?: WhisperWorldTick | null;
  worldBookMatched?: number;
  turn: number;
}): string | null {
  const parts: string[] = [];
  const dec = input.lastDecision;

  if (dec && dec.ok && dec.summary) {
    const s = dec.summary;
    const paceMatch = s.match(/pace=(linger|advance|breather)/);
    if (paceMatch) {
      parts.push(
        paceMatch[1] === "linger"
          ? "Kept tension simmering"
          : paceMatch[1] === "advance"
            ? "Pushed scene momentum"
            : "Gave the beat a breather",
      );
    }
    const intMatch = s.match(/int=([^,]+)/);
    if (intMatch) {
      parts.push(`opened room for ${intMatch[1].trim()}`);
    }
    const modeMatch = s.match(/mode=(intimate|phone_text|social_media|document|action)/);
    if (modeMatch && parts.length === 0) {
      const label: Record<string, string> = {
        intimate: "Tuned for intimacy",
        phone_text: "Tuned for texting",
        social_media: "Tuned for social feed",
        document: "Tuned for written artifact",
        action: "Tuned for high-motion beat",
      };
      if (label[modeMatch[1]]) parts.push(label[modeMatch[1]]);
    }
    const metersMatch = s.match(/meters=(\d+)/);
    if (metersMatch && Number(metersMatch[1]) > 0) {
      parts.push(`nudged ${metersMatch[1]} meter${Number(metersMatch[1]) === 1 ? "" : "s"}`);
    }
    const auditsMatch = s.match(/audits=(\d+)/);
    if (auditsMatch && Number(auditsMatch[1]) > 0) {
      parts.push(`flagged ${auditsMatch[1]} issue${Number(auditsMatch[1]) === 1 ? "" : "s"}`);
    }
    if (/retry=\d+/.test(s)) {
      parts.push("recovered on retry");
    }
  }

  if (input.lastRecall) {
    if (input.lastRecall.items.length > 0) {
      const first = input.lastRecall.items[0].label;
      parts.push(
        input.lastRecall.items.length === 1
          ? `recalled ${first}`
          : `recalled ${first} +${input.lastRecall.items.length - 1}`,
      );
    } else if (input.lastRecall.dedupSkipped > 0) {
      parts.push(`skipped ${input.lastRecall.dedupSkipped} duplicate${input.lastRecall.dedupSkipped === 1 ? "" : "s"}`);
    }
  }

  if (input.worldBookMatched && input.worldBookMatched > 0) {
    parts.push(`${input.worldBookMatched} LumiBook${input.worldBookMatched === 1 ? "" : "s"} hit${input.worldBookMatched === 1 ? "" : "s"}`);
  }

  if (input.lastWorldTick && input.lastWorldTick.items.length > 0) {
    parts.push(`ticked ${input.lastWorldTick.items[0].label}`);
  }

  if (parts.length === 0) return null;
  return parts.slice(0, 3).join(" · ");
}
