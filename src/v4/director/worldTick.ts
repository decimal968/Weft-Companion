/**
 * Weft Companion v4
 * Living Offscreen Cast & World Tick.
 *
 * Keeps offscreen characters, approaching/overdue plot timers, and ripening
 * narrative seeds feeling alive without extra Decision calls or prompt bloat.
 *
 * - Pure module: zero host APIs, zero storage writes, zero Decision calls.
 * - Strictly budgeted (max 2 items / 280 chars) inside the post-history block.
 * - Respects Weft v1.4.1's `npc_lives` by phrasing hints as continuity anchors.
 * - Uses deferred cooldown keys committed only on successful GENERATION_ENDED.
 */

import type { StoryMemory } from "../engine/reconcile";

export type WorldPulseKind = "timer_due" | "seed_ripe" | "offscreen_npc";

export interface WorldPulseItem {
  id: string;
  cooldownKey: string;
  kind: WorldPulseKind;
  label: string;
  summary: string;
  urgent: boolean;
  staleTurns: number;
  score: number;
  /** Ready-to-queue one-shot Director's Queue prompt. */
  actionLabel: string;
  actionNote: string;
  actionKind: "timer" | "complication" | "comms";
}

export interface LastWorldTickSummary {
  turn: number;
  npcLivesActive: boolean;
  timeskipTriggered: boolean;
  items: {
    id: string;
    kind: WorldPulseKind;
    label: string;
    summary: string;
  }[];
}

export interface WorldTickPlan {
  items: WorldPulseItem[];
  proposedCooldowns: Record<string, number>;
  npcLivesActive: boolean;
  timeskipTriggered: boolean;
  directive: string | null;
}

const DEFAULT_MAX_ITEMS = 2;
const DEFAULT_MAX_CHARS = 280;
const NPC_COOLDOWN_TURNS = 3;
const TIMER_COOLDOWN_TURNS = 2;
const SEED_COOLDOWN_TURNS = 4;

function clip(value: string, maxLen: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function hasRecentTimeskip(story: StoryMemory): boolean {
  return story.world.timeskips.some(ts => ts.turn === story.turn);
}

export function collectWorldPulse(
  story: StoryMemory,
  opts?: {
    maxItems?: number;
    includeOnCooldown?: boolean;
    cooldowns?: Record<string, number>;
    nextTurn?: number;
  },
): WorldPulseItem[] {
  const currentTurn = story.turn;
  const nextTurn = opts?.nextTurn ?? currentTurn + 1;
  const cooldowns = opts?.cooldowns ?? {};
  const includeOnCooldown = opts?.includeOnCooldown ?? true;
  const timeskipBoost = hasRecentTimeskip(story) ? 18 : 0;

  const isCoolingDown = (key: string, minGap: number): boolean => {
    if (includeOnCooldown) return false;
    const last = cooldowns[key];
    if (typeof last !== "number") return false;
    return nextTurn - last < minGap;
  };

  const candidates: WorldPulseItem[] = [];

  // 1. Overdue or approaching active plot timers
  for (const timer of story.world.timers) {
    if (timer.status !== "active") continue;
    if (timer.remainingTurns === null || timer.remainingTurns > 2) continue;
    const cooldownKey = `timer:${timer.id}`;
    if (isCoolingDown(cooldownKey, TIMER_COOLDOWN_TURNS)) continue;

    const overdue = timer.remainingTurns <= 0;
    const dueNext = timer.remainingTurns === 1;
    const statusText = overdue
      ? "due now"
      : dueNext
        ? "due next turn"
        : "2 turns left";
    const summary = clip(
      timer.detail ? `${timer.label} (${statusText}) — ${timer.detail}` : `${timer.label} (${statusText})`,
      120,
    );

    candidates.push({
      id: `pulse_timer_${timer.id}`,
      cooldownKey,
      kind: "timer_due",
      label: timer.label,
      summary,
      urgent: overdue || dueNext,
      staleTurns: Math.max(0, currentTurn - timer.lastSeenTurn),
      score: (overdue ? 100 : dueNext ? 88 : 66) + timeskipBoost * 0.5,
      actionLabel: overdue ? "Resolve now" : "Escalate",
      actionKind: "timer",
      actionNote: clip(
        overdue
          ? `Trigger or resolve the overdue timer now: "${timer.label}".`
          : `Naturally escalate or foreshadow the approaching timer: "${timer.label}" (${statusText}).`,
        260,
      ),
    });
  }

  // 2. Ripening narrative seeds
  for (const seed of story.world.seeds) {
    if (seed.status !== "active") continue;
    const effectiveAge =
      seed.ageTurns !== null ? seed.ageTurns : Math.max(0, currentTurn - seed.firstSeenTurn);
    const threshold = timeskipBoost > 0 ? 3 : 5;
    if (effectiveAge < threshold) continue;
    const cooldownKey = `seed:${seed.id}`;
    if (isCoolingDown(cooldownKey, SEED_COOLDOWN_TURNS)) continue;

    const summary = clip(
      seed.detail
        ? `${seed.label} (planted ${effectiveAge}t ago) — ${seed.detail}`
        : `${seed.label} (planted ${effectiveAge}t ago)`,
      120,
    );

    candidates.push({
      id: `pulse_seed_${seed.id}`,
      cooldownKey,
      kind: "seed_ripe",
      label: seed.label,
      summary,
      urgent: effectiveAge >= 9,
      staleTurns: effectiveAge,
      score: Math.min(78, 42 + effectiveAge * 3) + timeskipBoost * 0.7,
      actionLabel: "Foreshadow",
      actionKind: "complication",
      actionNote: clip(
        `Weave a subtle callback or payoff for the ripening plot seed: "${seed.label}".`,
        260,
      ),
    });
  }

  // 3. Living offscreen cast members
  for (const npc of story.cast.characters) {
    if (npc.presence !== "offscreen") continue;
    const lastActive = npc.lastPresentTurn ?? npc.lastUpdatedTurn ?? npc.firstSeenTurn;
    const awayTurns = Math.max(0, currentTurn - lastActive);
    const hasIntent = Boolean(npc.activity || npc.want);
    const minAway = timeskipBoost > 0 ? 1 : npc.pinned ? 2 : 3;
    if (awayTurns < minAway && !npc.pinned) continue;
    if (!hasIntent && !npc.pinned && awayTurns < 5) continue;

    const cooldownKey = `npc:${npc.id}`;
    if (isCoolingDown(cooldownKey, NPC_COOLDOWN_TURNS)) continue;

    const bits: string[] = [`offscreen ${awayTurns}t`];
    if (npc.activity) bits.push(`last: ${npc.activity}`);
    if (npc.want) bits.push(`wants: ${npc.want}`);
    const summary = clip(`${npc.name} (${bits.join(" · ")})`, 130);

    candidates.push({
      id: `pulse_npc_${npc.id}`,
      cooldownKey,
      kind: "offscreen_npc",
      label: npc.name,
      summary,
      urgent: Boolean(npc.pinned && awayTurns >= 6),
      staleTurns: awayTurns,
      score:
        (npc.pinned ? 26 : 0) +
        (npc.activity ? 16 : 0) +
        (npc.want ? 12 : 0) +
        Math.min(30, awayTurns * 4) +
        timeskipBoost,
      actionLabel: "Ping / Text",
      actionKind: "comms",
      actionNote: clip(
        npc.activity
          ? `Give ${npc.name} an offscreen ripple (a quick text, call, or brief mention) reflecting their last activity: ${npc.activity}.`
          : `Give ${npc.name} a natural offscreen ripple (a brief text, sighting, or update) staying true to their motives.`,
        260,
      ),
    });
  }

  candidates.sort((a, b) => b.score - a.score || b.staleTurns - a.staleTurns || a.label.localeCompare(b.label));
  const limit = opts?.maxItems ?? 8;
  return candidates.slice(0, limit);
}

export function planWorldTick(input: {
  story: StoryMemory;
  cooldowns?: Record<string, number>;
  nextTurn: number;
  npcLivesActive?: boolean;
  maxItems?: number;
  maxChars?: number;
}): WorldTickPlan {
  const npcLivesActive = Boolean(input.npcLivesActive);
  const timeskipTriggered = hasRecentTimeskip(input.story);
  const maxItems = input.maxItems ?? DEFAULT_MAX_ITEMS;
  const maxChars = input.maxChars ?? DEFAULT_MAX_CHARS;

  const pool = collectWorldPulse(input.story, {
    maxItems: 6,
    includeOnCooldown: false,
    cooldowns: input.cooldowns,
    nextTurn: input.nextTurn,
  });

  if (pool.length === 0) {
    return {
      items: [],
      proposedCooldowns: {},
      npcLivesActive,
      timeskipTriggered,
      directive: null,
    };
  }

  const chosen: WorldPulseItem[] = [];
  const proposedCooldowns: Record<string, number> = {};
  let usedChars = 0;

  // Prefer diversity: avoid picking two items of the exact same kind if another kind is available
  const pickedKinds = new Set<WorldPulseKind>();
  for (const item of pool) {
    if (chosen.length >= maxItems) break;
    if (chosen.length > 0 && pickedKinds.has(item.kind) && pool.some(p => !pickedKinds.has(p.kind))) {
      continue;
    }
    const lineLen = item.summary.length + 3;
    if (chosen.length > 0 && usedChars + lineLen > maxChars) continue;
    chosen.push(item);
    pickedKinds.add(item.kind);
    proposedCooldowns[item.cooldownKey] = input.nextTurn;
    usedChars += lineLen;
  }

  if (chosen.length === 0) {
    const first = pool[0];
    chosen.push(first);
    proposedCooldowns[first.cooldownKey] = input.nextTurn;
  }

  const header = npcLivesActive
    ? "[World Tick · Continuity Anchor (npc_lives active)]"
    : timeskipTriggered
      ? "[World Tick · Time Passed]"
      : "[World Tick · Offscreen Motion]";

  const guidance = npcLivesActive
    ? "Keep offscreen lives and due timers coherent if naturally relevant (optional background ripple):"
    : "Consider weaving at most one subtle background ripple from below if it fits naturally:";

  const directive = [
    header,
    guidance,
    ...chosen.map(item => `- ${item.summary}`),
  ].join("\n");

  return {
    items: chosen,
    proposedCooldowns,
    npcLivesActive,
    timeskipTriggered,
    directive,
  };
}
