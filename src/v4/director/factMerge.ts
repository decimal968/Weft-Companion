/**
 * Weft Companion v4
 * Semantic Fact & Seed Dedupe ("Tidy") — strict ID-validated merge pass.
 *
 * Groups near-duplicate lore entries or foreshadow seeds phrased differently
 * using one cheap quiet generation. Validates every ID against live state:
 *   - unknown IDs dropped
 *   - self-merges dropped
 *   - each ID consumed at most once
 */

import { runQuietGeneration } from "../foundation/async";
import type { StoryMemory } from "../engine/reconcile";
import type { SpindleBackendHost } from "../runtime/hostTypes";

export interface FactMergeGroup {
  into: string;
  from: string[];
}

export const FACT_MERGE_SYSTEM_PROMPT = [
  "You reconcile a roleplay story's tracked entries (lore definitions or foreshadow seeds).",
  "Group ONLY entries that state the SAME fact/seed phrased differently.",
  "NEVER merge genuinely distinct entries even if they share a character name or topic.",
  'Output STRICT JSON only: {"merge":[{"into":"<id to keep>","from":["<duplicate id>",...]}]}.',
  "Use ids EXACTLY as given. Return an empty merge array when nothing is redundant.",
].join("\n");

export function buildFactMergePrompt(
  label: string,
  entries: readonly { id: string; text: string }[],
): string {
  const list = entries.map((e, i) => `${i + 1}. [${e.id}] ${e.text}`).join("\n");
  return `${label}\n${list}\n\nReturn the merge groups as JSON.`;
}

export function parseFactMergeReply(raw: string): FactMergeGroup[] | null {
  const cleaned = String(raw ?? "")
    .replace(/<(think|thought|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/```(?:json)?\s*([\s\S]*?)```/gi, "$1")
    .trim();

  let v: unknown = null;
  try {
    v = JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (m) {
      try { v = JSON.parse(m[0]); } catch { return null; }
    }
  }
  const arr = Array.isArray(v)
    ? v
    : v && typeof v === "object" && Array.isArray((v as { merge?: unknown }).merge)
      ? (v as { merge: unknown[] }).merge
      : null;
  if (!arr) return null;

  const out: FactMergeGroup[] = [];
  for (const g of arr) {
    if (!g || typeof g !== "object") continue;
    const into = String((g as { into?: unknown }).into ?? "").trim();
    const from = Array.isArray((g as { from?: unknown }).from)
      ? (g as { from: unknown[] }).from.map(x => String(x).trim()).filter(Boolean)
      : [];
    if (into && from.length) out.push({ into, from });
  }
  return out;
}

export function validateFactMerges(
  groups: readonly FactMergeGroup[] | null,
  existingIds: readonly string[],
): FactMergeGroup[] {
  if (!groups) return [];
  const known = new Set(existingIds);
  const consumed = new Set<string>();
  const out: FactMergeGroup[] = [];
  for (const g of groups) {
    if (!known.has(g.into) || consumed.has(g.into)) continue;
    const from: string[] = [];
    for (const fid of g.from) {
      if (known.has(fid) && fid !== g.into && !consumed.has(fid)) {
        from.push(fid);
        consumed.add(fid);
      }
    }
    if (from.length) {
      consumed.add(g.into);
      out.push({ into: g.into, from });
    }
  }
  return out;
}

export function applyLoreMerges(
  story: StoryMemory,
  groups: readonly FactMergeGroup[],
): { story: StoryMemory; merged: number } {
  if (groups.length === 0) return { story, merged: 0 };
  const drop = new Set<string>();
  const byKey = new Map(story.codex.lore.map(l => [l.key, l]));
  const extras = new Map<string, string[]>();
  const mentions = new Map<string, number>();

  for (const g of groups) {
    const keep = byKey.get(g.into);
    if (!keep) continue;
    const alt = new Set(keep.alternatives);
    let totalMentions = keep.mentions;
    for (const fid of g.from) {
      const src = byKey.get(fid);
      if (!src) continue;
      alt.add(src.term);
      for (const a of src.alternatives) alt.add(a);
      totalMentions += src.mentions;
      drop.add(fid);
    }
    alt.delete(keep.term);
    extras.set(g.into, [...alt].slice(0, 8));
    mentions.set(g.into, totalMentions);
  }

  if (drop.size === 0) return { story, merged: 0 };
  const lore = story.codex.lore
    .filter(l => !drop.has(l.key))
    .map(l =>
      extras.has(l.key)
        ? { ...l, alternatives: extras.get(l.key)!, mentions: mentions.get(l.key)! }
        : l,
    );

  return {
    story: { ...story, codex: { ...story.codex, lore } },
    merged: drop.size,
  };
}

export function applySeedMerges(
  story: StoryMemory,
  groups: readonly FactMergeGroup[],
): { story: StoryMemory; merged: number } {
  if (groups.length === 0) return { story, merged: 0 };
  const drop = new Set<string>();
  const byId = new Map(story.world.seeds.map(s => [s.id, s]));
  const detailMap = new Map<string, string | null>();

  for (const g of groups) {
    const keep = byId.get(g.into);
    if (!keep) continue;
    const notes = keep.detail ? [keep.detail] : [];
    for (const fid of g.from) {
      const src = byId.get(fid);
      if (!src) continue;
      if (src.detail && !notes.includes(src.detail)) notes.push(src.detail);
      drop.add(fid);
    }
    detailMap.set(g.into, notes.length ? notes.join(" · ").slice(0, 320) : keep.detail);
  }

  if (drop.size === 0) return { story, merged: 0 };
  const seeds = story.world.seeds
    .filter(s => !drop.has(s.id))
    .map(s => (detailMap.has(s.id) ? { ...s, detail: detailMap.get(s.id)! } : s));

  return {
    story: { ...story, world: { ...story.world, seeds } },
    merged: drop.size,
  };
}

export async function runTidyMemory(opts: {
  host: SpindleBackendHost;
  story: StoryMemory;
  scope: "lore" | "seeds";
  userId?: string;
  chatId?: string;
}): Promise<{ ok: boolean; story: StoryMemory; merged: number; error: string | null }> {
  const entries =
    opts.scope === "lore"
      ? opts.story.codex.lore.slice(0, 40).map(l => ({
          id: l.key,
          text: `${l.term}${l.definition ? `: ${l.definition}` : ""}`,
        }))
      : opts.story.world.seeds
          .filter(s => s.status === "active")
          .slice(0, 40)
          .map(s => ({
            id: s.id,
            text: `${s.label}${s.detail ? `: ${s.detail}` : ""}`,
          }));

  if (entries.length < 2) {
    return { ok: true, story: opts.story, merged: 0, error: null };
  }

  const res = await runQuietGeneration(opts.host, {
    system: FACT_MERGE_SYSTEM_PROMPT,
    user: buildFactMergePrompt(opts.scope === "lore" ? "Lore entries:" : "Active seeds:", entries),
    maxTokens: 600,
    temperature: 0.1,
    timeoutMs: 25_000,
    userId: opts.userId,
    chatId: opts.chatId,
  });
  if (!res.ok) {
    return {
      ok: false,
      story: opts.story,
      merged: 0,
      error: res.error === "GENERATION_UNAVAILABLE"
        ? "Host generation API is unavailable for Tidy."
        : res.error,
    };
  }

  const rawGroups = parseFactMergeReply(res.text);
  const valid = validateFactMerges(rawGroups, entries.map(e => e.id));
  const applied =
    opts.scope === "lore"
      ? applyLoreMerges(opts.story, valid)
      : applySeedMerges(opts.story, valid);

  return { ok: true, story: applied.story, merged: applied.merged, error: null };
}
