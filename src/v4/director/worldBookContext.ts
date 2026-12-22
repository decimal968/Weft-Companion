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
  SpindleActivatedWorldBookEntry,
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
  isLumiBook: boolean;
}

export interface DetectedWorldBooksResult {
  bookIds: string[];
  sources: Record<string, string>;
  error: string | null;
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

const LUMIBOOK_RE = /lumibook|lumi\s*book|memoria'?s?\s+shelf|chapters\s+and\s+arcs/i;
const LIKELY_MEMORY_RE = /lumibook|lumi\s*book|memoria'?s?\s+shelf|codex|memor(y|ies)|chapters?\s+and\s+arcs|arc\s*summar|chronicle/i;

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

export function isLumiBookShelf(name: string, description?: string): boolean {
  return LUMIBOOK_RE.test(`${name} ${description ?? ""}`);
}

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
          isLumiBook: isLumiBookShelf(name, description),
        };
      })
      .sort(
        (a, b) =>
          Number(b.isLumiBook) - Number(a.isLumiBook) ||
          Number(b.likelyMemory) - Number(a.likelyMemory) ||
          a.name.localeCompare(b.name),
      );
    return { supported: true, books, error: null };
  } catch (err) {
    return {
      supported: true,
      books: [],
      error: `World Book list failed: ${sanitizeErrorMessage(err)}`,
    };
  }
}

export async function detectActiveChatWorldBooks(
  host: SpindleBackendHost,
  chatId: string,
  allBooks: readonly WorldBookSummary[],
  options?: { userId?: string; activatedWorldInfo?: readonly unknown[] },
): Promise<DetectedWorldBooksResult> {
  const cleanChatId = chatId?.trim();
  const cleanUid = options?.userId?.trim() || undefined;
  const bookById = new Map(allBooks.map(b => [b.id, b]));
  const sources: Record<string, string> = {};
  const errors: string[] = [];

  const register = (id: unknown, source: string, requireMemoryIfNonChat = false) => {
    if (typeof id !== "string") return;
    const trimmed = id.trim();
    if (!trimmed) return;
    const summary = bookById.get(trimmed);
    if (requireMemoryIfNonChat && source !== "chat") {
      if (!summary || (!summary.isLumiBook && !summary.likelyMemory)) return;
    }
    if (!sources[trimmed] || source === "chat") {
      sources[trimmed] = source;
    }
  };

  // 1. Direct chat-attached World Books (chat.metadata.chat_world_book_ids) — exact LumiBooks shelf!
  if (cleanChatId && typeof host.chats?.get === "function") {
    try {
      const chat = await host.chats.get(cleanChatId, cleanUid);
      const meta = isRecord(chat?.metadata) ? chat.metadata : null;
      const attached = meta?.chat_world_book_ids;
      if (Array.isArray(attached)) {
        for (const id of attached) register(id, "chat", false);
      }
      // Some hosts also store a singular chat_world_book_id or world_book_id
      if (typeof meta?.chat_world_book_id === "string") register(meta.chat_world_book_id, "chat", false);
      if (typeof meta?.world_book_id === "string") register(meta.world_book_id, "chat", false);
    } catch (err) {
      errors.push(`Chat metadata lookup failed: ${sanitizeErrorMessage(err)}`);
    }
  }

  // 2. Host activation pipeline for this chat (bookId + bookSource)
  if (cleanChatId && typeof host.world_books?.getActivated === "function") {
    try {
      const raw = await host.world_books.getActivated(cleanChatId, cleanUid);
      const rows = unwrapArray<SpindleActivatedWorldBookEntry>(raw, ["entries", "activated"]);
      for (const row of rows) {
        if (!row) continue;
        const src = typeof row.bookSource === "string" && row.bookSource ? row.bookSource : "active";
        register(row.bookId ?? row.world_book_id, src, true);
      }
    } catch (err) {
      errors.push(`Activated books lookup failed: ${sanitizeErrorMessage(err)}`);
    }
  }

  // 3. Live interceptor context.activatedWorldInfo fallback
  if (Array.isArray(options?.activatedWorldInfo)) {
    for (const raw of options.activatedWorldInfo) {
      if (!isRecord(raw)) continue;
      const src = typeof raw.bookSource === "string" && raw.bookSource ? raw.bookSource : "active";
      register(raw.bookId ?? raw.world_book_id, src, true);
    }
  }

  const bookIds = Object.keys(sources).sort((a, b) => {
    const ba = bookById.get(a);
    const bb = bookById.get(b);
    const aChat = sources[a] === "chat" ? 1 : 0;
    const bChat = sources[b] === "chat" ? 1 : 0;
    return (
      bChat - aChat ||
      Number(bb?.isLumiBook ?? false) - Number(ba?.isLumiBook ?? false) ||
      Number(bb?.likelyMemory ?? false) - Number(ba?.likelyMemory ?? false) ||
      (ba?.name ?? a).localeCompare(bb?.name ?? b)
    );
  });

  return {
    bookIds,
    sources,
    error: errors.length > 0 && bookIds.length === 0 ? errors.join(" | ") : null,
  };
}

export interface WorldBookMatchedPreview {
  bookName: string;
  label: string;
  score: number;
  excerpt: string;
  constant: boolean;
}

export interface WorldBookChapterSummary {
  label: string;
  text: string;
  bookName: string;
}

const CHAPTER_LABEL_RE = /\b(chapter|ch\.?\s*\d|arc\s*\d|arc\s+summar|summary|recap|chronicle)\b/i;
const SPOILER_ENTRY_RE = /\b(secret|spoil(?:er)?|private|hidden|gm\s*only|unrevealed|dm\s*notes?)\b/i;

export function pickLatestChapterSummary(
  entries: readonly WorldBookEntrySnapshot[],
  maxLen = 320,
): WorldBookChapterSummary | null {
  if (entries.length === 0) return null;
  const safe = entries.filter(e => !SPOILER_ENTRY_RE.test(e.label));
  if (safe.length === 0) return null;

  const chapters = safe.filter(e => CHAPTER_LABEL_RE.test(e.label));
  const pool = chapters.length > 0 ? chapters : safe;
  const ranked = [...pool].sort((a, b) => {
    const aNum = parseChapterNumber(a.label);
    const bNum = parseChapterNumber(b.label);
    if (aNum !== null && bNum !== null && aNum !== bNum) return bNum - aNum;
    if (a.order !== b.order) return b.order - a.order;
    return 0;
  });
  const best = ranked[0];
  if (!best) return null;
  const text = compactText(best.content, maxLen);
  if (!text) return null;
  return { label: best.label, text, bookName: best.bookName };
}

function parseChapterNumber(label: string): number | null {
  const m = label.match(/\b(?:chapter|ch\.?|arc)\s*(\d+)\b/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export async function fetchWorldBookEntries(
  host: SpindleBackendHost,
  bookIds: readonly string[],
  knownNames: ReadonlyMap<string, string>,
  userId?: string,
  options?: { pageSize?: number; maxEntriesPerBook?: number },
): Promise<{ entries: WorldBookEntrySnapshot[]; errors: string[] }> {
  const listEntriesFn = host.world_books?.entries?.list;
  if (typeof listEntriesFn !== "function" || bookIds.length === 0) {
    return { entries: [], errors: [] };
  }

  const pageSize = Math.max(10, Math.min(200, options?.pageSize ?? 200));
  const maxEntriesPerBook = Math.max(pageSize, Math.min(2000, options?.maxEntriesPerBook ?? 1000));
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

      const seenIds = new Set<string>();
      let offset = 0;
      let loadedForBook = 0;

      while (loadedForBook < maxEntriesPerBook) {
        const raw = await listEntriesFn(bookId, {
          limit: pageSize,
          offset,
          ...(cleanUid ? { userId: cleanUid } : {}),
        });
        const rows = unwrapArray<SpindleWorldBookEntry>(raw, ["entries"]);
        if (rows.length === 0) break;

        let newInPage = 0;
        for (const row of rows) {
          if (!row) continue;
          const rawId = typeof row.id === "string" && row.id ? row.id : `${bookId}:${offset + loadedForBook}:${newInPage}`;
          if (seenIds.has(rawId)) continue;
          seenIds.add(rawId);
          newInPage++;
          loadedForBook++;

          if (row.enabled === false) continue;
          const content = typeof row.content === "string" ? row.content.trim() : "";
          if (!content) continue;
          const keys = Array.isArray(row.keys)
            ? row.keys.filter((k): k is string => typeof k === "string" && k.trim().length > 0).map(k => k.trim())
            : [];
          const comment = typeof row.comment === "string" ? row.comment.trim() : "";
          const label = comment || keys[0] || "Entry";
          entries.push({
            id: rawId,
            bookId,
            bookName,
            label,
            keys,
            content,
            constant: row.constant === true,
            order: typeof row.order === "number" && Number.isFinite(row.order) ? row.order : 0,
          });
        }

        const total = isRecord(raw) && typeof raw.total === "number" && Number.isFinite(raw.total)
          ? raw.total
          : null;
        offset += rows.length;
        if (newInPage === 0) break;
        if (rows.length < pageSize) break;
        if (total !== null && offset >= total) break;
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

export interface ResolvedWorldSuggestion {
  id: string;
  kind: "timer" | "thread";
  targetId: string;
  label: string;
  chapterLabel: string;
  evidence: string;
}

const RESOLUTION_CUE_RE =
  /\b(resolved|completed|finished|paid\s+off|settled|revealed|confessed|returned|arrived|escaped|defeated|delivered|cancell?ed|called\s+off|no\s+longer|finally\s+met|made\s+it|wrapped\s+up|ended|done|complete|over\s+with)\b/i;

/**
 * Conservatively detects active Weft timers/threads that look resolved
 * inside a LumiBooks chapter/arc summary. Never auto-deletes anything —
 * only emits reviewable suggestions with evidence.
 */
export function findResolvedWorldItemsFromBook(
  story: {
    world: {
      timers: readonly { id: string; label: string; status: string }[];
      threads: readonly { id: string; text: string; status: string }[];
    };
  },
  entries: readonly WorldBookEntrySnapshot[],
  options?: { maxSuggestions?: number },
): ResolvedWorldSuggestion[] {
  if (entries.length === 0) return [];
  const chapters = entries.filter(e => CHAPTER_LABEL_RE.test(e.label));
  const pool = chapters.length > 0 ? chapters : entries;
  const maxSuggestions = Math.max(1, Math.min(8, options?.maxSuggestions ?? 5));

  const suggestions: ResolvedWorldSuggestion[] = [];
  const checkItem = (kind: "timer" | "thread", targetId: string, label: string) => {
    const tokens = [...tokenize(label)].filter(t => t.length >= 4);
    if (tokens.length === 0) return;

    const neededHits = tokens.length === 1 ? 1 : 2;
    for (const entry of pool) {
      const sentences = entry.content.split(/(?<=[.!?])\s+|\n+/);
      for (const sentence of sentences) {
        const clean = sentence.trim();
        if (clean.length < 12 || !RESOLUTION_CUE_RE.test(clean)) continue;
        const sentLower = clean.toLowerCase();
        let hits = 0;
        for (const tok of tokens) {
          if (sentLower.includes(tok)) hits++;
        }
        if (hits >= neededHits) {
          suggestions.push({
            id: `res_${kind}_${targetId}`,
            kind,
            targetId,
            label,
            chapterLabel: entry.label,
            evidence: compactText(clean, 150),
          });
          return;
        }
      }
    }
  };

  for (const timer of story.world.timers) {
    if (suggestions.length >= maxSuggestions) break;
    if (timer.status !== "active") continue;
    checkItem("timer", timer.id, timer.label);
  }
  for (const thread of story.world.threads) {
    if (suggestions.length >= maxSuggestions) break;
    if (thread.status !== "active") continue;
    checkItem("thread", thread.id, thread.text);
  }
  return suggestions;
}

export interface ParsedCodexFact {
  label: string;
  value: string;
  spoiler: boolean;
}

export interface ParsedLumiBooksCodexEntry {
  id: string;
  title: string;
  bookName: string;
  category: string;
  facts: ParsedCodexFact[];
  summary: string | null;
}

const CODEX_ENTRY_RE = /\b(codex|character|npc|dossier|profile|entity|location|faction|item|lore)\b/i;
const CODEX_PREFIX_RE = /^(?:codex|character|npc|dossier|profile|entity|location|faction|item|lore)\s*[:\-·—|]\s*/i;
const CODEX_FIELD_RE = /^(role|status|state|traits?|personality|location|whereabouts|faction|group|affiliation|relationship|relation|bond|goal|want|secret|hidden|notes?|summary|appearance)\s*:\s*(.+)$/i;
const SECRET_FIELD_RE = /^(secret|hidden)$/i;

/**
 * Strictly read-only parser for structured LumiBooks Codex entries.
 * Never mutates `session.story` or duplicates entries into Weft's lore store.
 */
export function parseLumiBooksCodex(
  entries: readonly WorldBookEntrySnapshot[],
  options?: { maxEntries?: number },
): ParsedLumiBooksCodexEntry[] {
  const maxEntries = Math.max(1, Math.min(25, options?.maxEntries ?? 16));
  const out: ParsedLumiBooksCodexEntry[] = [];

  for (const entry of entries) {
    if (out.length >= maxEntries) break;
    if (CHAPTER_LABEL_RE.test(entry.label) && !/codex/i.test(entry.label)) continue;

    const lines = entry.content
      .split(/\r?\n/)
      .map(l => l.replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean);

    const facts: ParsedCodexFact[] = [];
    const proseLines: string[] = [];
    for (const line of lines) {
      const m = line.match(CODEX_FIELD_RE);
      if (m) {
        const key = m[1].trim();
        const val = compactText(m[2], 180);
        if (val) {
          facts.push({
            label: key[0].toUpperCase() + key.slice(1).toLowerCase(),
            value: val,
            spoiler: SECRET_FIELD_RE.test(key),
          });
        }
      } else {
        proseLines.push(line);
      }
    }

    const looksCodex = CODEX_ENTRY_RE.test(entry.label) || facts.length >= 2;
    if (!looksCodex) continue;

    const cleanTitle = entry.label.replace(CODEX_PREFIX_RE, "").trim() || entry.label;
    const catMatch = entry.label.match(/^(codex|character|npc|dossier|profile|entity|location|faction|item|lore)\b/i);
    const category = catMatch ? catMatch[1][0].toUpperCase() + catMatch[1].slice(1).toLowerCase() : "Codex";
    const summary = proseLines.length > 0 ? compactText(proseLines.join(" "), 180) : null;

    out.push({
      id: entry.id,
      title: cleanTitle,
      bookName: entry.bookName,
      category,
      facts: facts.slice(0, 8),
      summary,
    });
  }

  return out;
}
