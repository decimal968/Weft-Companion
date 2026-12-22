/**
 * Weft Companion v4
 * Sample Paragraph Preview using Weft Slow Burn v1.4.1 / v1.4.2's exact
 * prose-shaping block IDs (no history, card, or trackers).
 *
 * Includes a lightweight, safe `evalWeftTemplate()` supporting Weft's
 * nested `{{if::...}}...{{else}}...{{/if}}`, `eq`, `ne`, `len`, `and`,
 * `or`, `!`, numeric comparisons, and `{{var::name}}` expressions.
 */

import { runQuietGeneration } from "../foundation/async";
import type { SpindleBackendHost, SpindlePresetDTO } from "../runtime/hostTypes";

/** Exact prose-shaping block UUIDs from Weft Slow Burn v1.4.1 / v1.4.2. */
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

function splitTopLevelDoubleColon(expr: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < expr.length; i++) {
    if (expr[i] === "{" && expr[i + 1] === "{") {
      depth++;
      i++;
    } else if (expr[i] === "}" && expr[i + 1] === "}") {
      depth = Math.max(0, depth - 1);
      i++;
    } else if (depth === 0 && expr[i] === ":" && expr[i + 1] === ":") {
      parts.push(expr.slice(start, i));
      start = i + 2;
      i++;
    }
  }
  parts.push(expr.slice(start));
  return parts;
}

function evalExpr(rawExpr: string, vars: Record<string, string | number>): string {
  const expr = rawExpr.trim();
  if (!expr) return "";

  if (expr.startsWith("!")) {
    const inner = evalCondition(expr.slice(1), vars);
    return inner ? "0" : "1";
  }

  // Handle inner `{{...}}` wrapper
  if (expr.startsWith("{{") && expr.endsWith("}}")) {
    return evalExpr(expr.slice(2, -2), vars);
  }

  const parts = splitTopLevelDoubleColon(expr);
  const head = parts[0].trim().toLowerCase();

  if (head === "var" && parts.length >= 2) {
    const key = parts[1].trim();
    const val = vars[key];
    return val !== undefined && val !== null ? String(val) : "";
  }
  if (head === "len" && parts.length >= 2) {
    return String(resolveInlineMacros(parts.slice(1).join("::"), vars).trim().length);
  }
  if (head === "eq" && parts.length >= 3) {
    const a = resolveInlineMacros(parts[1], vars).trim();
    const b = resolveInlineMacros(parts[2], vars).trim();
    return a === b ? "1" : "0";
  }
  if (head === "ne" && parts.length >= 3) {
    const a = resolveInlineMacros(parts[1], vars).trim();
    const b = resolveInlineMacros(parts[2], vars).trim();
    return a !== b ? "1" : "0";
  }
  if (head === "and") {
    return parts.slice(1).every(p => evalCondition(p, vars)) ? "1" : "0";
  }
  if (head === "or") {
    return parts.slice(1).some(p => evalCondition(p, vars)) ? "1" : "0";
  }
  if (head === "user") return "You";
  if (head === "char") return "Mara";

  return expr;
}

function evalCondition(rawCond: string, vars: Record<string, string | number>): boolean {
  const resolved = resolveInlineMacros(rawCond.trim(), vars).trim();
  if (!resolved) return false;
  if (resolved.startsWith("!")) return !evalCondition(resolved.slice(1), vars);

  const cmp = resolved.match(/^(-?\d+(?:\.\d+)?)\s*(>=|<=|>|<|==|!=)\s*(-?\d+(?:\.\d+)?)$/);
  if (cmp) {
    const a = Number(cmp[1]);
    const op = cmp[2];
    const b = Number(cmp[3]);
    if (op === ">") return a > b;
    if (op === "<") return a < b;
    if (op === ">=") return a >= b;
    if (op === "<=") return a <= b;
    if (op === "==") return a === b;
    if (op === "!=") return a !== b;
  }

  const low = resolved.toLowerCase();
  if (low === "0" || low === "false" || low === "off" || low === "null" || low === "undefined") {
    return false;
  }
  return true;
}

function resolveInlineMacros(text: string, vars: Record<string, string | number>): string {
  let out = text;
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    let i = 0;
    let buf = "";
    while (i < out.length) {
      if (out[i] === "{" && out[i + 1] === "{") {
        // Skip structural if/else/endif tags during inline pass
        const slice = out.slice(i);
        if (/^\{\{(?:if::|\/if\}\}|else\}\})/.test(slice)) {
          buf += "{{";
          i += 2;
          continue;
        }
        // Find matching closing `}}` at depth 0
        let depth = 0;
        let j = i;
        while (j < out.length - 1) {
          if (out[j] === "{" && out[j + 1] === "{") {
            depth++;
            j += 2;
          } else if (out[j] === "}" && out[j + 1] === "}") {
            depth--;
            if (depth === 0) break;
            j += 2;
          } else {
            j++;
          }
        }
        if (depth === 0 && j < out.length - 1) {
          const inner = out.slice(i + 2, j);
          if (!inner.includes("{{")) {
            buf += evalExpr(inner, vars);
            i = j + 2;
            changed = true;
            continue;
          }
        }
      }
      buf += out[i];
      i++;
    }
    out = buf;
    if (!changed) break;
  }
  return out;
}

/**
 * Evaluates Weft's `{{if::...}}...{{else}}...{{/if}}` and `{{var::...}}`
 * templates safely with bounded iterations.
 */
export function evalWeftTemplate(
  text: string,
  vars: Record<string, string | number>,
): string {
  let cur = resolveInlineMacros(String(text ?? ""), vars);

  for (let iter = 0; iter < 64; iter++) {
    const startIdx = cur.lastIndexOf("{{if::");
    if (startIdx < 0) break;

    // Find end of opening `{{if::...}}` respecting nested `{{ }}`
    let depth = 0;
    let openEnd = -1;
    for (let i = startIdx; i < cur.length - 1; i++) {
      if (cur[i] === "{" && cur[i + 1] === "{") {
        depth++;
        i++;
      } else if (cur[i] === "}" && cur[i + 1] === "}") {
        depth--;
        if (depth === 0) {
          openEnd = i + 2;
          break;
        }
        i++;
      }
    }
    if (openEnd < 0) break;

    const closeIdx = cur.indexOf("{{/if}}", openEnd);
    if (closeIdx < 0) break;

    const condRaw = cur.slice(startIdx + 6, openEnd - 2);
    const body = cur.slice(openEnd, closeIdx);
    const elseIdx = body.indexOf("{{else}}");
    const truthy = elseIdx >= 0 ? body.slice(0, elseIdx) : body;
    const falsy = elseIdx >= 0 ? body.slice(elseIdx + 8) : "";

    const replacement = evalCondition(condRaw, vars) ? truthy : falsy;
    cur = cur.slice(0, startIdx) + replacement + cur.slice(closeIdx + 7);
  }

  return cur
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
    const resolved = evalWeftTemplate(b.content, vars);
    if (resolved) picked.push(resolved);
  }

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
