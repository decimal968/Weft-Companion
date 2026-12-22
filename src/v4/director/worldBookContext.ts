/**
 * Weft Companion v4
 * Read-only World Book (LumiBooks / Codex / Memory) context adapter.
 *
 * - Strictly read-only: never creates, edits, or deletes any World Book entry.
 * - Never double-injects prose into the chat prompt.
 * - Feeds compact, relevant excerpts into pre-turn/post-turn Decision AI `state`
 *   and supplies dedup text to Contextual Memory Recall.
 */

import { isRecord, sanitizeErrorMessage } from "../foundation/common";
import type {
  SpindleBackendHost,
  SpindleWorldBook,
  SpindleWorldBookEntry,
} from "../runtime/hostTypes";

export interface WorldBookSummary {
  id: string;
  name: string;
  description: string;
  entryCount: number | null;
  likelyMemory: boolean;
}

export interface WorldBookEntrySnapshot {
  id: string;
  bookId: string;
  bookName: string;
  label: string;
  keys: string[];
  content: string;
  constant: boolean;
  order: number;
}

export interface WorldBookSelectionItem {
  bookId: string;
  bookName: string;
  label: string;
  text: string;
  constant: boolean;
  score: number;
}

export interface WorldBookContextResult {
  items: WorldBookSelectionItem[];
  summaryText: string;
  dedupeText: string;
  totalEntries: number;
}

const LIKELY_MEMORY_RE = /lumibook|lumi\s*book|codex|memor(y|ies)|chapter|arc\s*summar|chronicle|summary|lore/i;

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "have",
  "has", "had", "was", "were", "are", "but", "not", "you", "she", "her", "his",
  "him", "they", "them", "their", "what", "when", "where", "which", "who",
  "how", "why", "will", "would", "could", "should", "can", "about", "over",
  "just", "then", "than", "out", "back", "down", "here", "there", "now", "one",
  "two", "all", "any", "some", "more", "very", "look", "ask", "tell", "say",
  "said", "walk", "check", "take", "give", "make", "know", "think", "feel",
  "want", "still", "like", "dont", "cant", "wont", "didnt", "does", "did",
]);

export function isLikelyMemoryBook(name: string, description?: string): boolean {
  return LIKELY_MEMORY_RE.test(`${name} ${description ?? ""}`);
}

function unwrapArray<T>(raw: unknown, altKeys: readonly string[]): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (isRecord(raw)) {
    if (Array.isArray(raw.data)) return raw.data as T[];
    for (const key of altKeys) {
      if (Array.isArray(raw[key])) return raw[key] as T[];
    }
  }
  return [];
}

function tokenize(text: string): Set<string> {
  const tokens = new Set<string>();
  const clean = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  for (const part of clean.split(/\s+/)) {
    if (part.length < 3 || STOPWORDS.has(part)) continue;
    tokens.add(part);
  }
  return tokens;
}

function compactText(raw: string, maxLen: number): string {
  const cleaned = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export async function listHostWorldBooks(
  host: SpindleBackendHost,
  userId?: string,
): Promise<{ supported: boolean; books: WorldBookSummary[]; error: string | null }> {
  const listFn = host.world_books?.list;
  if (typeof listFn !== "function") {
    return { supported: false, books: [], error: null };
  }
  try {
    const cleanUid = userId?.trim() || undefined;
    const raw = await listFn({
      limit: 100,
      offset: 0,
      ...(cleanUid ? { userId: cleanUid } : {}),
    });
    const rows = unwrapArray<SpindleWorldBook>(raw, ["world_books", "books"]);
    const books: WorldBookSummary[] = rows
      .filter(b => b && typeof b.id === "string" && b.id.trim())
      .map(b => {
        const name = typeof b.name === "string" && b.name.trim() ? b.name.trim() : b.id;
        const description = typeof b.description === "string" ? b.description.trim() : "";
        const entryCount =
          typeof b.entry_count === "number" && Number.isFinite(b.entry_count)
            ? b.entry_count
            : typeof b.entryCount === "number" && Number.isFinite(b.entryCount)
              ? b.entryCount
              : null;
        return {
          id: b.id,
          name,
          description,
          entryCount,
          likelyMemory: isLikelyMemoryBook(name, description),
        };
      })
      .sort((a, b) => Number(b.likelyMemory) - Number(a.likelyMemory) || a.name.localeCompare(b.name));
    return { supported: true, books, error: null };
  } catch (err) {
    return {
      supported: true,
      books: [],
      error: `World Book list failed: ${sanitizeErrorMessage(err)}`,
    };
  }
}

export async function fetchWorldBookEntries(
  host: SpindleBackendHost,
  bookIds: readonly string[],
  knownNames: ReadonlyMap<string, string>,
  userId?: string,
): Promise<{ entries: WorldBookEntrySnapshot[]; errors: string[] }> {
  const listEntriesFn = host.world_books?.entries?.list;
  if (typeof listEntriesFn !== "function" || bookIds.length === 0) {
    return { entries: [], errors: [] };
  }

  const cleanUid = userId?.trim() || undefined;
  const entries: WorldBookEntrySnapshot[] = [];
  const errors: string[] = [];

  for (const bookId of bookIds) {
    try {
      let bookName = knownNames.get(bookId) ?? bookId;
      if (!knownNames.has(bookId) && typeof host.world_books?.get === "function") {
        const book = await host.world_books.get(bookId, cleanUid);
        if (book?.name) bookName = book.name;
      }

      const raw = await listEntriesFn(bookId, {
        limit: 200,
        offset: 0,
        ...(cleanUid ? { userId: cleanUid } : {}),
      });
      const rows = unwrapArray<SpindleWorldBookEntry>(raw, ["entries"]);
      for (const row of rows) {
        if (!row || row.enabled === false) continue;
        const content = typeof row.content === "string" ? row.content.trim() : "";
        if (!content) continue;
        const keys = Array.isArray(row.keys)
          ? row.keys.filter((k): k is string => typeof k === "string" && k.trim().length > 0).map(k => k.trim())
          : [];
        const comment = typeof row.comment === "string" ? row.comment.trim() : "";
        const label = comment || keys[0] || "Entry";
        entries.push({
          id: typeof row.id === "string" && row.id ? row.id : `${bookId}:${entries.length}`,
          bookId,
          bookName,
          label,
          keys,
          content,
          constant: row.constant === true,
          order: typeof row.order === "number" && Number.isFinite(row.order) ? row.order : 0,
        });
      }
    } catch (err) {
      errors.push(`${knownNames.get(bookId) ?? bookId}: ${sanitizeErrorMessage(err)}`);
    }
  }

  return { entries, errors };
}

export function selectRelevantWorldBookContext(
  entries: readonly WorldBookEntrySnapshot[],
  options: {
    queryText: string;
    names?: readonly string[];
    maxChars?: number;
    maxItems?: number;
  },
): WorldBookContextResult {
  if (entries.length === 0) {
    return { items: [], summaryText: "", dedupeText: "", totalEntries: 0 };
  }

  const maxChars = Math.max(200, Math.min(2400, options.maxChars ?? 900));
  const maxItems = Math.max(1, Math.min(10, options.maxItems ?? 6));
  const queryTokens = tokenize(
    `${options.queryText} ${(options.names ?? []).join(" ")}`,
  );
  const queryLower = `${options.queryText} ${(options.names ?? []).join(" ")}`.toLowerCase();
  const dedupeParts: string[] = [];

  const scored: WorldBookSelectionItem[] = [];
  for (const entry of entries) {
    dedupeParts.push(`${entry.label} ${entry.content.slice(0, 600)}`);
    let score = entry.constant ? 6 : 0;

    // Key hits carry strong signal (LumiBooks chapters/codex rely on keys!)
    for (const key of entry.keys) {
      const k = key.toLowerCase();
      if (k.length >= 2 && queryLower.includes(k)) {
        score += 5;
      }
    }

    // Label token overlap
    const labelTokens = tokenize(entry.label);
    for (const tok of labelTokens) {
      if (queryTokens.has(tok)) score += 2.5;
    }

    // Content token overlap (capped so huge chapters don't drown targeted codex facts)
    const contentTokens = tokenize(entry.content.slice(0, 900));
    let bodyHits = 0;
    for (const tok of contentTokens) {
      if (queryTokens.has(tok)) {
        bodyHits++;
        if (bodyHits >= 6) break;
      }
    }
    score += bodyHits * 1.1;

    if (score > 0) {
      // Slight tie-breaker for higher order / chapter recency
      score += Math.min(entry.order, 100) * 0.005;
      scored.push({
        bookId: entry.bookId,
        bookName: entry.bookName,
        label: entry.label,
        text: compactText(entry.content, 280),
        constant: entry.constant,
        score,
      });
    }
  }

  // Fallback: if nothing matched by keyword, include the highest-order / constant entries
  // (usually the most recent LumiBooks chapter summary).
  if (scored.length === 0) {
    const fallback = [...entries]
      .sort((a, b) => Number(b.constant) - Number(a.constant) || b.order - a.order)
      .slice(0, 3);
    for (const entry of fallback) {
      scored.push({
        bookId: entry.bookId,
        bookName: entry.bookName,
        label: entry.label,
        text: compactText(entry.content, 260),
        constant: entry.constant,
        score: 0.5,
      });
    }
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  const picked: WorldBookSelectionItem[] = [];
  const lines: string[] = [];
  let used = 0;

  for (const item of scored) {
    if (picked.length >= maxItems) break;
    const line = `[${item.bookName} · ${item.label}] ${item.text}`;
    if (used + line.length > maxChars && picked.length > 0) continue;
    const finalLine = line.length > maxChars ? `${line.slice(0, maxChars - 1)}…` : line;
    picked.push(item);
    lines.push(finalLine);
    used += finalLine.length + 1;
  }

  return {
    items: picked,
    summaryText: lines.join("\n"),
    dedupeText: dedupeParts.join("\n").slice(0, 12_000),
    totalEntries: entries.length,
  };
}
