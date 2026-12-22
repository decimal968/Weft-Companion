/**
 * Weft Companion v4
 * Sample Paragraph Preview using Weft Slow Burn v1.4.1's exact
 * prose-shaping block IDs (no history, card, or trackers).
 */

import { runQuietGeneration } from "../foundation/async";
import type { SpindleBackendHost, SpindlePresetDTO } from "../runtime/hostTypes";

/** Exact prose-shaping block UUIDs from Weft Slow Burn v1.4.1. */
export const WEFT_SAMPLE_BLOCK_IDS = [
  "b5d3a2e7-5ecc-5fa2-bd26-e212654d6cdd", // Story Dials
  "f775973b-bad4-54db-aa41-c283e42c9c39", // Prose
  "c3e8d8a9-45ca-5cdc-9fdf-6abd332178c2", // Dialogue
  "c5aaaad5-79be-5fb2-9df1-9707cfcf1db8", // Pacing
  "d9181f2a-9adb-5bde-8edd-ab027762b4eb", // Characters
  "c38934c9-af27-5a94-ac5a-a56bb6bbba2a", // Relationship Pace
  "15c78385-1cff-5d37-bf91-ebe5c5f88660", // Forms of Address
  "4b6bace9-66ef-5647-be42-7d1740ec626c", // Ban List
  "4a48a901-5b7e-527a-ab23-5c120c94d492", // Realism
] as const;

const WEFT_SAMPLE_BLOCK_NAMES = new Set([
  "story dials",
  "prose",
  "dialogue",
  "pacing",
  "characters",
  "relationship pace",
  "forms of address",
  "ban list",
  "realism",
]);

function resolveSimpleVars(text: string, vars: Record<string, string | number>): string {
  return text
    .replace(/\{\{var::([a-zA-Z0-9_]+)\}\}/g, (_m, key: string) =>
      vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : "",
    )
    .replace(/\{\{user\}\}/g, "You")
    .replace(/\{\{char\}\}/g, "Mara")
    .replace(/\{\{if::[^}]*\}\}/g, "")
    .replace(/\{\{\/if\}\}/g, "")
    .replace(/\{\{else\}\}/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function assembleWeftSampleSystemPrompt(
  preset: SpindlePresetDTO | null,
  vars: Record<string, string | number>,
): string {
  const blocks: Array<{ id?: string; identifier?: string; name?: string; content?: unknown; enabled?: boolean }> =
    preset && Array.isArray((preset as unknown as { blocks?: unknown[] }).blocks)
      ? ((preset as unknown as { blocks: Array<{ id?: string; identifier?: string; name?: string; content?: unknown; enabled?: boolean }> }).blocks)
      : preset && Array.isArray(preset.prompts)
        ? (preset.prompts as Array<{ id?: string; identifier?: string; name?: string; content?: unknown; enabled?: boolean }>)
        : [];

  const idSet = new Set<string>(WEFT_SAMPLE_BLOCK_IDS);
  const picked: string[] = [];

  for (const b of blocks) {
    if (!b || b.enabled === false || typeof b.content !== "string") continue;
    const bid = b.identifier || b.id || "";
    const nm = String(b.name ?? "").trim().toLowerCase();
    if (!idSet.has(bid) && !WEFT_SAMPLE_BLOCK_NAMES.has(nm)) continue;
    const resolved = resolveSimpleVars(b.content, vars);
    if (resolved) picked.push(resolved);
  }

  // Fallback compact summary if host didn't return full block bodies
  if (picked.length === 0) {
    const dialSummary = Object.entries(vars)
      .filter(([, v]) => String(v).trim() !== "")
      .slice(0, 14)
      .map(([k, v]) => `- ${k}: ${v}`)
      .join("\n");
    picked.push(
      `Write literary, grounded slow-burn interactive fiction obeying these active dials:\n${dialSummary}`,
    );
  }

  return picked.join("\n\n").slice(0, 7500);
}

export async function generateSampleParagraph(opts: {
  host: SpindleBackendHost;
  preset: SpindlePresetDTO | null;
  presetVars: Record<string, string | number>;
  userId?: string;
  chatId?: string;
}): Promise<{ ok: boolean; text: string; error: string | null }> {
  const system = assembleWeftSampleSystemPrompt(opts.preset, opts.presetVars);
  const user =
    "Write ONE standalone sample paragraph (80–110 words) of a quiet, charged moment between two acquaintances meeting in a rainy doorway — purely to demonstrate the voice, pacing, and dialogue style above. No tags, no tracker, no choices, no preamble.";

  const res = await runQuietGeneration(opts.host, {
    system,
    user,
    maxTokens: 320,
    temperature: 0.75,
    timeoutMs: 25_000,
    userId: opts.userId,
    chatId: opts.chatId,
  });
  if (!res.ok) {
    return {
      ok: false,
      text: "",
      error: res.error === "GENERATION_UNAVAILABLE"
        ? "Host generation API is unavailable for Sample Preview."
        : res.error,
    };
  }
  const clean = res.text.replace(/<(think|thought|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi, "").trim();
  return { ok: Boolean(clean), text: clean, error: clean ? null : "Model returned an empty sample." };
}
