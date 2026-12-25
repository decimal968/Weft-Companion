/**
 * Weft Companion v4
 * Timeskip Thread & Seed Catch-Up — canon-locked continuity authoring.
 *
 * After a timeskip (or when active threads/seeds trail the story turn),
 * builds a bounded prompt asking for ONE grounded offscreen update line
 * per lagging item using ONLY facts established in this story.
 */

import { runQuietGeneration } from "../foundation/async";
import type { StoryMemory } from "../engine/reconcile";
import type { SpindleBackendHost } from "../runtime/hostTypes";

export interface LaggingItem {
  id: string;
  kind: "thread" | "seed";
  label: string;
  detail: string | null;
  lastSeenTurn: number;
  gapTurns: number;
}

export interface CatchupUpdate {
  id: string;
  kind: "thread" | "seed";
  note: string;
}

export function findLaggingItems(
  story: StoryMemory,
  minGapTurns = 2,
): LaggingItem[] {
  const now = story.turn;
  const hasTimeskip = story.world.timeskips.length > 0;
  const threshold = hasTimeskip ? 1 : Math.max(1, minGapTurns);
  const items: LaggingItem[] = [];

  for (const t of story.world.threads) {
    if (t.status !== "active") continue;
    const gap = Math.max(0, now - t.lastSeenTurn);
    if (gap >= threshold) {
      items.push({
        id: t.id,
        kind: "thread",
        label: t.text,
        detail: null,
        lastSeenTurn: t.lastSeenTurn,
        gapTurns: gap,
      });
    }
  }

  for (const s of story.world.seeds) {
    if (s.status !== "active") continue;
    const gap = Math.max(0, now - s.lastSeenTurn);
    if (gap >= threshold) {
      items.push({
        id: s.id,
        kind: "seed",
        label: s.label,
        detail: s.detail,
        lastSeenTurn: s.lastSeenTurn,
        gapTurns: gap,
      });
    }
  }

  return items.sort((a, b) => b.gapTurns - a.gapTurns || a.id.localeCompare(b.id)).slice(0, 8);
}

export const CATCHUP_SYSTEM_PROMPT = [
  "You author brief canon-locked catch-up beats for lagging plot threads and foreshadow seeds after elapsed story time.",
  "CANON RULE: rely STRICTLY on the cast, locations, and thread descriptions provided below.",
  "NEVER invent outside-canon characters, pregnancies, deaths, or facts not supported by this story.",
  "Output STRICT JSON only: {\"updates\":[{\"id\":\"<exact id>\",\"note\":\"<1 crisp sentence of what plausibly progressed>\"}]}.",
  "Omit any item that should stay unchanged. No prose outside JSON.",
].join("\n");

export function buildCatchupUserPrompt(
  story: StoryMemory,
  items: readonly LaggingItem[],
  spanLabel?: string | null,
): string {
  const cast = story.cast.characters
    .slice(0, 10)
    .map(c => `${c.name} (${c.presence}${c.activity ? `: ${c.activity}` : ""})`)
    .join("; ");
  const list = items
    .map(it => `- [${it.id}] (${it.kind}, last T${it.lastSeenTurn}) ${it.label}${it.detail ? ` — ${it.detail}` : ""}`)
    .join("\n");

  return [
    `Story Turn: ${story.turn} | Clock: ${story.world.clock?.raw ?? "unknown"} | Place: ${story.world.place?.raw ?? "unknown"}`,
    ...(spanLabel ? [`Elapsed Timeskip: ${spanLabel}`] : []),
    ...(cast ? [`Cast: ${cast}`] : []),
    "",
    "Lagging items:",
    list,
  ].join("\n");
}

export function parseCatchupReply(
  raw: string,
  items: readonly LaggingItem[],
): CatchupUpdate[] {
  const cleaned = String(raw ?? "")
    .replace(/<(think|thought|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/```(?:json)?\s*([\s\S]*?)```/gi, "$1")
    .trim();

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) {
      try { parsed = JSON.parse(m[0]); } catch { return []; }
    }
  }

  const arr = parsed && typeof parsed === "object" && Array.isArray((parsed as { updates?: unknown }).updates)
    ? (parsed as { updates: unknown[] }).updates
    : [];

  const byId = new Map(items.map(i => [i.id, i]));
  const seen = new Set<string>();
  const out: CatchupUpdate[] = [];
  for (const row of arr) {
    if (!row || typeof row !== "object") continue;
    const id = String((row as { id?: unknown }).id ?? "").trim();
    const note = String((row as { note?: unknown }).note ?? "").trim().slice(0, 220);
    const match = byId.get(id);
    if (!match || !note || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, kind: match.kind, note });
  }
  return out;
}

export function applyCatchupUpdates(
  story: StoryMemory,
  updates: readonly CatchupUpdate[],
): { story: StoryMemory; applied: number } {
  if (updates.length === 0) return { story, applied: 0 };
  const map = new Map(updates.map(u => [u.id, u.note]));
  let applied = 0;

  const threads = story.world.threads.map(t => {
    const note = map.get(t.id);
    if (!note) return t;
    applied++;
    return {
      ...t,
      text: `${t.text} [Catch-up T${story.turn}: ${note}]`.slice(0, 320),
      lastSeenTurn: story.turn,
    };
  });

  const seeds = story.world.seeds.map(s => {
    const note = map.get(s.id);
    if (!note) return s;
    applied++;
    return {
      ...s,
      detail: s.detail ? `${s.detail} | T${story.turn}: ${note}`.slice(0, 320) : note,
      lastSeenTurn: story.turn,
    };
  });

  if (applied === 0) return { story, applied: 0 };
  return {
    story: {
      ...story,
      world: { ...story.world, threads, seeds },
    },
    applied,
  };
}

export async function runThreadCatchup(opts: {
  host: SpindleBackendHost;
  story: StoryMemory;
  spanLabel?: string | null;
  userId?: string;
  chatId?: string;
  connectionId?: string;
}): Promise<{ ok: boolean; story: StoryMemory; applied: number; error: string | null }> {
  const items = findLaggingItems(opts.story, 2);
  if (items.length === 0) {
    return { ok: true, story: opts.story, applied: 0, error: null };
  }

  const res = await runQuietGeneration(opts.host, {
    connectionId: opts.connectionId,
    system: CATCHUP_SYSTEM_PROMPT,
    user: buildCatchupUserPrompt(opts.story, items, opts.spanLabel),
    maxTokens: 700,
    temperature: 0.25,
    timeoutMs: 25_000,
    userId: opts.userId,
    chatId: opts.chatId,
  });
  if (!res.ok) {
    return {
      ok: false,
      story: opts.story,
      applied: 0,
      error: res.error === "GENERATION_UNAVAILABLE"
        ? "Host generation API is unavailable for Catch-Up."
        : res.error,
    };
  }

  const updates = parseCatchupReply(res.text, items);
  const next = applyCatchupUpdates(opts.story, updates);
  return { ok: true, story: next.story, applied: next.applied, error: null };
}
