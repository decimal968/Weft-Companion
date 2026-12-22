/**
 * Weft Companion v4
 * Manual State-Block Repair tailored to Weft Slow Burn v1.4.1.
 *
 * When a model (especially reasoning models like DeepSeek) drops
 * `<World_State>` and/or `<Relations>`, this module:
 *   1. Strips `<think>…</think>`, `<thought>…</thought>`, `<reasoning>…</reasoning>`,
 *      and markdown code fences.
 *   2. Prompts a quiet generation using Weft's exact v1.4.1 tag schema,
 *      seeded with prior clock, place, cast, and open threads.
 *   3. Retries once with a larger token budget when a reasoning model returns
 *      empty or malformed output on the first pass.
 *   4. Extracts and feeds the recovered block straight into Weft's canonical
 *      reconcileStoryTurn() parser.
 */

import { runQuietGeneration } from "../foundation/async";
import { reconcileStoryTurn, type StoryMemory } from "../engine/reconcile";
import { parseWeftTurn } from "../parsers/turn";
import type { SpindleBackendHost } from "../runtime/hostTypes";

const THINK_TAGS_RE = /<(think|thought|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi;
const CODE_FENCE_RE = /```(?:xml|html|txt|text)?\s*([\s\S]*?)```/gi;
const WORLD_STATE_RE = /<World_State\b[^>]*>[\s\S]*?<\/World_State>/i;
const RELATIONS_RE = /<Relations\b[^>]*>[\s\S]*?<\/Relations>/i;

export function stripReasoningAndFences(raw: string): string {
  const withoutThink = String(raw ?? "").replace(THINK_TAGS_RE, "").trim();
  const unwrapped = withoutThink.replace(CODE_FENCE_RE, "$1").trim();
  return unwrapped;
}

export function extractWeftBlocks(raw: string): {
  combined: string;
  worldState: string | null;
  relations: string | null;
} {
  const cleaned = stripReasoningAndFences(raw);
  const wsMatch = cleaned.match(WORLD_STATE_RE);
  const relMatch = cleaned.match(RELATIONS_RE);
  const worldState = wsMatch ? wsMatch[0].trim() : null;
  const relations = relMatch ? relMatch[0].trim() : null;
  const parts = [worldState, relations].filter((p): p is string => Boolean(p));
  return {
    combined: parts.join("\n"),
    worldState,
    relations,
  };
}

export function hasWeftStateBlock(content: string): boolean {
  return WORLD_STATE_RE.test(content) || RELATIONS_RE.test(content);
}

export const WEFT_REPAIR_SYSTEM_PROMPT = [
  "You are the STATE-BLOCK RECOVERY pass for Weft Slow Burn v1.4.1.",
  "The latest reply dropped its machine-readable state block. Read the PROSE and PRIOR CONTEXT,",
  "then reconstruct ONLY the exact XML blocks below — no preamble, no commentary, no code fence.",
  "Use EXACT Weft v1.4.1 tags:",
  '<World_State th="crimson" st="card">',
  "<clock>[Weekday, D Mon, HH:MM — advance forward from prior clock; never go backward]</clock>",
  "<place>[place | area]</place>",
  "<weather>[weather, temperature, light]</weather>",
  "<pc>",
  "name: [PC name]",
  "outfit: [clothing and state of dress]",
  "pos: [posture and location]",
  "cond: [visible condition]",
  "carry: [items on hand]",
  "</pc>",
  "<npc>",
  "name: [NPC name]",
  "mood: [1-3 words]",
  "think: [first-person inner thought, no quotes]",
  "outfit: [clothing]",
  "pos: [where, posture, action]",
  "want: [scene goal]",
  "bond: [0-100] | [stage word]",
  "spark: [0-100] | [stage word]",
  "</npc>",
  "<off>[Away NPC: where/activity | bond N | spark N]</off>",
  "<thread>[open tension or unanswered question]</thread>",
  "<seed>[foreshadowing: what it hints at: turns]</seed>",
  "<timer>[action/inaction: consequence: turns left]</timer>",
  "</World_State>",
  "Include <Relations><rp>...</rp></Relations> only if relationship roles or forms of address changed or were established.",
  "Only include real named characters present in the prose or prior context. Invent nothing unsupported by the prose.",
].join("\n");

export function buildRepairUserPrompt(story: StoryMemory, prose: string): string {
  const present = story.cast.characters
    .filter(c => c.presence === "present")
    .map(c => {
      const meters = [
        c.meters.bond ? `bond ${c.meters.bond.value}` : "",
        c.meters.spark ? `spark ${c.meters.spark.value}` : "",
      ].filter(Boolean).join(", ");
      return meters ? `${c.name} (${meters})` : c.name;
    });
  const away = story.cast.characters
    .filter(c => c.presence === "offscreen")
    .slice(0, 6)
    .map(c => c.name);
  const threads = story.world.threads
    .filter(t => t.status === "active")
    .slice(0, 6)
    .map(t => t.text);

  return [
    "PRIOR CONTEXT:",
    `- Turn: ${story.turn}`,
    `- Clock: ${story.world.clock?.raw ?? "unknown"}`,
    `- Place: ${story.world.place?.raw ?? "unknown"}`,
    `- PC: ${story.cast.playerName ?? story.world.player.name ?? "unknown"}`,
    ...(present.length ? [`- Present NPCs: ${present.join("; ")}`] : []),
    ...(away.length ? [`- Away NPCs: ${away.join(", ")}`] : []),
    ...(threads.length ? [`- Open threads: ${threads.join(" | ")}`] : []),
    "",
    "PROSE TO RECOVER:",
    prose.trim().slice(0, 8000),
  ].join("\n");
}

export interface RepairTurnResult {
  ok: boolean;
  repairedBlock: string | null;
  story: StoryMemory | null;
  attempts: number;
  error: string | null;
}

export async function repairTurnStateBlock(opts: {
  host: SpindleBackendHost;
  story: StoryMemory;
  prose: string;
  sourceId: string;
  userId?: string;
  chatId?: string;
}): Promise<RepairTurnResult> {
  const prose = opts.prose.trim();
  if (!prose) {
    return { ok: false, repairedBlock: null, story: null, attempts: 0, error: "No prose found for the latest reply." };
  }
  if (hasWeftStateBlock(prose)) {
    return { ok: false, repairedBlock: null, story: null, attempts: 0, error: "Latest reply already contains a Weft state block." };
  }

  const user = buildRepairUserPrompt(opts.story, prose);

  // Attempt 1: concise budget; Attempt 2: expanded budget for reasoning models
  const budgets = [
    { maxTokens: 900, temperature: 0.1 },
    { maxTokens: 2200, temperature: 0.15 },
  ];

  let lastError: string | null = null;
  for (let i = 0; i < budgets.length; i++) {
    const res = await runQuietGeneration(opts.host, {
      system: WEFT_REPAIR_SYSTEM_PROMPT,
      user,
      maxTokens: budgets[i].maxTokens,
      temperature: budgets[i].temperature,
      timeoutMs: 30_000,
      userId: opts.userId,
      chatId: opts.chatId,
    });
    if (!res.ok) {
      if (res.error === "GENERATION_UNAVAILABLE") {
        return {
          ok: false,
          repairedBlock: null,
          story: null,
          attempts: i + 1,
          error: "Host generation API is unavailable for Repair Turn.",
        };
      }
      lastError = res.error;
      continue;
    }

    const extracted = extractWeftBlocks(res.text);
    if (!extracted.worldState && !extracted.relations) {
      lastError = "Model reply did not include a valid <World_State> block.";
      continue;
    }

    const parsed = parseWeftTurn(extracted.combined);
    const reconciled = reconcileStoryTurn(opts.story, parsed, opts.story.turn + 1, {
      sourceId: `${opts.sourceId}:repaired`,
    });
    if (!reconciled.applied) {
      return {
        ok: false,
        repairedBlock: extracted.combined,
        story: null,
        attempts: i + 1,
        error: "Repaired block was already applied.",
      };
    }

    return {
      ok: true,
      repairedBlock: extracted.combined,
      story: reconciled.state,
      attempts: i + 1,
      error: null,
    };
  }

  return {
    ok: false,
    repairedBlock: null,
    story: null,
    attempts: budgets.length,
    error: lastError ?? "Could not reconstruct state block from prose.",
  };
}
