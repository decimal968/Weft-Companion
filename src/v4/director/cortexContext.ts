/**
 * Weft Companion v4
 * Optional read-only adapter for Lumiverse's native Memory Cortex
 * (`spindle.memories.cortex`).
 *
 * - Strictly read-only & opt-in (default OFF so non-Cortex users pay zero latency).
 * - Uses `withDeadline()` so slow vector lookups never stall turn generation.
 * - Never injects raw Cortex prose into the chat prompt; feeds compact excerpts
 *   into pre-turn / post-turn Decision AI `state.cortexContext`.
 */

import { withDeadline } from "../foundation/async";
import { isRecord, sanitizeErrorMessage } from "../foundation/common";
import type { SpindleBackendHost, SpindleCortexMemoryItem } from "../runtime/hostTypes";

export interface CortexMemoryResult {
  supported: boolean;
  items: { text: string; score: number | null; kind: string | null }[];
  summaryText: string;
  error: string | null;
}

function unwrapMemories(raw: unknown): SpindleCortexMemoryItem[] {
  if (Array.isArray(raw)) return raw as SpindleCortexMemoryItem[];
  if (isRecord(raw) && Array.isArray(raw.memories)) {
    return raw.memories as SpindleCortexMemoryItem[];
  }
  return [];
}

function compactLine(text: string, maxLen = 190): string {
  const clean = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function formatCortexSummary(
  items: readonly SpindleCortexMemoryItem[],
  maxChars = 600,
): { items: { text: string; score: number | null; kind: string | null }[]; summaryText: string } {
  const cap = Math.max(180, Math.min(1600, maxChars));
  const picked: { text: string; score: number | null; kind: string | null }[] = [];
  const lines: string[] = [];
  let used = 0;

  for (const raw of items) {
    if (!raw || typeof raw.content !== "string") continue;
    const text = compactLine(raw.content, 190);
    if (!text) continue;
    const score =
      typeof raw.finalScore === "number" && Number.isFinite(raw.finalScore)
        ? Number(raw.finalScore.toFixed(2))
        : typeof raw.score === "number" && Number.isFinite(raw.score)
          ? Number(raw.score.toFixed(2))
          : null;
    const kind =
      typeof raw.type === "string" && raw.type.trim()
        ? raw.type.trim()
        : typeof raw.kind === "string" && raw.kind.trim()
          ? raw.kind.trim()
          : null;
    const prefix = kind ? `[${kind}] ` : "";
    const line = `${prefix}${text}`;
    if (used + line.length > cap && lines.length > 0) continue;
    const finalLine = line.length > cap ? `${line.slice(0, cap - 1)}…` : line;
    picked.push({ text, score, kind });
    lines.push(finalLine);
    used += finalLine.length + 1;
  }

  return { items: picked, summaryText: lines.join("\n") };
}

export async function queryCortexContext(
  host: SpindleBackendHost,
  options: {
    chatId: string;
    queryText: string;
    userId?: string;
    topK?: number;
    maxChars?: number;
    timeoutMs?: number;
    signal?: AbortSignal;
  },
): Promise<CortexMemoryResult> {
  const cortex = host.memories?.cortex;
  if (!cortex || (typeof cortex.query !== "function" && typeof cortex.getCached !== "function")) {
    return { supported: false, items: [], summaryText: "", error: null };
  }

  const cleanChatId = options.chatId.trim();
  const cleanUid = options.userId?.trim() || undefined;
  const timeoutMs = Math.max(400, Math.min(5000, options.timeoutMs ?? 2500));

  if (!cleanChatId) {
    return { supported: true, items: [], summaryText: "", error: null };
  }

  try {
    let raw: unknown = null;
    if (typeof cortex.query === "function" && options.queryText.trim()) {
      raw = await withDeadline(
        () =>
          cortex.query!({
            chatId: cleanChatId,
            queryText: options.queryText.slice(0, 600),
            topK: Math.max(1, Math.min(15, options.topK ?? 6)),
            includeConsolidations: true,
            includeRelationships: true,
            ...(cleanUid ? { userId: cleanUid } : {}),
          }),
        { timeoutMs, signal: options.signal },
      );
    } else if (typeof cortex.getCached === "function") {
      raw = await withDeadline(
        () => cortex.getCached!(cleanChatId, cleanUid),
        { timeoutMs, signal: options.signal },
      );
    }

    const formatted = formatCortexSummary(unwrapMemories(raw), options.maxChars ?? 600);
    return {
      supported: true,
      items: formatted.items,
      summaryText: formatted.summaryText,
      error: null,
    };
  } catch (err) {
    return {
      supported: true,
      items: [],
      summaryText: "",
      error: `Cortex lookup failed: ${sanitizeErrorMessage(err)}`,
    };
  }
}
