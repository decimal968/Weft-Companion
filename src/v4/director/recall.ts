/**
 * Weft Companion v4
 * Contextual Memory Recall & Director's Queue.
 *
 * Pure, deterministic, cache-safe memory retrieval tailored for long RPs
 * (including alongside LumiBooks prose chapter compression).
 *
 * - Default mode ("full") recalls cast, world, codex, RPG, and comms memory.
 * - "state_only" mode skips narrative prose/lore so LumiBooks Codex can own prose.
 * - Auto-deduplicates against recent chat history AND active World Info entries.
 * - Strictly budgeted (max items + max chars) inside the single post-history block.
 */

import { isRecord } from "../foundation/common";
import { extractMessageText, type PromptMessage } from "../foundation/messages";
import type { StoryMemory } from "../engine/reconcile";
import type { MemoryRecallMode } from "../runtime/config";

export type RecallKind = "cast" | "world" | "codex" | "rpg" | "comms";

export interface RecallCandidate {
  id: string;
  kind: RecallKind;
  label: string;
  text: string;
  score: number;
  spoiler: boolean;
  turn: number;
  /** Short phrases used to detect if the prompt already contains this memory. */
  dedupKeys: string[];
}

export type RecallTraceReason =
  | "included"
  | "deduped_world_info"
  | "deduped_recent_history"
  | "candidate_cap"
  | "budget_limit"
  | "item_cap"
  | "disabled";

export interface RecallTraceEntry {
  id: string;
  kind: RecallKind;
  label: string;
  chars: number;
  score: number;
  status: "included" | "skipped";
  reason: RecallTraceReason;
}

export interface RecallLogEntry {
  at: string;
  turn: number;
  mode: MemoryRecallMode;
  source: "deterministic" | "decision";
  includedCount: number;
  skippedCount: number;
  totalChars: number;
  entries: RecallTraceEntry[];
}

export interface RecallSelection {
  items: RecallCandidate[];
  dedupSkipped: number;
  totalCandidates: number;
  trace: RecallTraceEntry[];
}

export interface RecallRecordItem {
  id: string;
  kind: RecallKind;
  label: string;
  text: string;
  turn: number;
  score: number;
  source: "deterministic" | "decision";
}

export interface LastRecallSummary {
  turn: number;
  mode: MemoryRecallMode;
  items: RecallRecordItem[];
  dedupSkipped: number;
  totalCandidates: number;
  source: "deterministic" | "decision";
}

export interface RecallOptions {
  userText: string;
  recentHistoryText?: string;
  worldInfoText?: string;
  mode?: MemoryRecallMode;
  includeSecrets?: boolean;
  maxCandidates?: number;
  maxItems?: number;
  maxChars?: number;
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "have",
  "has", "had", "was", "were", "are", "but", "not", "you", "she", "her", "his",
  "him", "they", "them", "their", "what", "when", "where", "which", "who",
  "how", "why", "will", "would", "could", "should", "can", "about", "over",
  "just", "then", "than", "out", "back", "down", "here", "there", "now", "one",
  "two", "all", "any", "some", "more", "very", "look", "looks", "ask", "asks",
  "tell", "tells", "say", "says", "said", "walk", "walks", "check", "checks",
  "take", "takes", "give", "gives", "make", "makes", "know", "think", "feel",
  "want", "still", "like", "dont", "cant", "wont", "didnt", "does", "did",
  "going", "around", "before", "after", "near", "keep", "again", "been",
]);

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function stripMarkup(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value: string, maxLen: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function extractKeywords(text: string): Set<string> {
  const normalized = normalizeText(text);
  const out = new Set<string>();
  if (!normalized) return out;
  for (const token of normalized.split(" ")) {
    if (token.length < 3 || STOPWORDS.has(token)) continue;
    out.add(token);
  }
  return out;
}

function keywordHits(haystack: string, keywords: Set<string>): number {
  if (!haystack || keywords.size === 0) return 0;
  const hayTokens = extractKeywords(haystack);
  let hits = 0;
  for (const kw of keywords) {
    if (hayTokens.has(kw)) hits++;
  }
  return hits;
}

function phraseInText(phrase: string, normalizedHaystack: string): boolean {
  const clean = normalizeText(phrase);
  if (clean.length < 6 || !normalizedHaystack) return false;
  return normalizedHaystack.includes(clean);
}

/**
 * Extracts text from active World Info entries (context.activatedWorldInfo +
 * messages flagged with __isWorldInfoEntry) for zero-permission deduplication.
 */
export function extractWorldInfoText(
  messages: readonly PromptMessage[],
  activatedWorldInfo?: readonly unknown[],
): string {
  const parts: string[] = [];

  for (const msg of messages) {
    if (msg.__isWorldInfoEntry === true) {
      const txt = extractMessageText(msg.content);
      if (txt.trim()) parts.push(txt);
    }
  }

  if (Array.isArray(activatedWorldInfo)) {
    for (const entry of activatedWorldInfo) {
      if (typeof entry === "string" && entry.trim()) {
        parts.push(entry);
      } else if (isRecord(entry)) {
        for (const key of ["content", "text", "value", "entry"]) {
          if (typeof entry[key] === "string" && (entry[key] as string).trim()) {
            parts.push(entry[key] as string);
          }
        }
      }
    }
  }

  return parts.join("\n");
}

function checkAlreadyPresent(
  candidate: RecallCandidate,
  normRecent: string,
  normWorldInfo: string,
): "deduped_world_info" | "deduped_recent_history" | null {
  // Always allow active unresolved timers unless literally repeated in recent text
  if (candidate.id.startsWith("timer:")) {
    return candidate.dedupKeys.some(k => phraseInText(k, normRecent))
      ? "deduped_recent_history"
      : null;
  }
  for (const key of candidate.dedupKeys) {
    if (key.trim().length < 6) continue;
    if (phraseInText(key, normWorldInfo)) return "deduped_world_info";
    if (phraseInText(key, normRecent)) return "deduped_recent_history";
  }
  return null;
}

/**
 * Gathers scored, deduplicated recall candidates from StoryMemory.
 */
export function buildRecallCandidates(
  story: StoryMemory,
  options: RecallOptions,
): RecallSelection {
  const mode: MemoryRecallMode = options.mode ?? "full";
  const includeSecrets = options.includeSecrets !== false;
  const maxCandidates = Math.max(1, options.maxCandidates ?? 8);
  const currentTurn = story.turn;

  const userNorm = normalizeText(options.userText);
  const userKeywords = extractKeywords(options.userText);
  const placeText = story.world.place?.raw ?? "";
  const placeKeywords = extractKeywords(placeText);
  const sceneKeywords = new Set<string>([...userKeywords, ...placeKeywords]);

  const normRecent = normalizeText(options.recentHistoryText ?? "");
  const normWorldInfo = normalizeText(options.worldInfoText ?? "");

  const raw: RecallCandidate[] = [];
  const trace: RecallTraceEntry[] = [];
  let dedupSkipped = 0;

  const pushCandidate = (candidate: RecallCandidate) => {
    if (candidate.score <= 0) return;
    const dupReason = checkAlreadyPresent(candidate, normRecent, normWorldInfo);
    if (dupReason) {
      dedupSkipped++;
      if (trace.length < 40) {
        trace.push({
          id: candidate.id,
          kind: candidate.kind,
          label: candidate.label,
          chars: candidate.text.length,
          score: Number(candidate.score.toFixed(1)),
          status: "skipped",
          reason: dupReason,
        });
      }
      return;
    }
    raw.push(candidate);
  };

  // 1. Cast Memory (relations, addresses, wants, locked traits, secrets)
  for (const char of story.cast.characters) {
    const nameNorm = normalizeText(char.name);
    const aliasHit = char.aliases.some(a => {
      const an = normalizeText(a);
      return an.length >= 2 && userNorm.includes(an);
    });
    const nameHit = nameNorm.length >= 2 && userNorm.includes(nameNorm);
    const isPresent = char.presence === "present";
    const roleHits = keywordHits(char.roles.join(" "), userKeywords);

    if (!nameHit && !aliasHit && !isPresent && roleHits === 0) continue;

    let score = 0;
    if (nameHit || aliasHit) score += 6;
    if (isPresent) score += 3;
    if (char.pinned) score += 2;
    score += Math.min(2, roleHits);
    // Boost characters whose last update wasn't just the previous turn (stale memory value)
    if (currentTurn - char.lastUpdatedTurn >= 3) score += 1.5;

    const bits: string[] = [];
    const meterParts: string[] = [];
    if (char.meters.bond) {
      meterParts.push(
        `Bond ${char.meters.bond.value}${char.meters.bond.stage ? ` (${char.meters.bond.stage})` : ""}${char.locks.bond ? " [locked]" : ""}`,
      );
    }
    if (char.meters.spark) {
      meterParts.push(
        `Spark ${char.meters.spark.value}${char.meters.spark.stage ? ` (${char.meters.spark.stage})` : ""}${char.locks.spark ? " [locked]" : ""}`,
      );
    }
    if (char.meters.heat) {
      meterParts.push(
        `Heat ${char.meters.heat.value}${char.meters.heat.stage ? ` (${char.meters.heat.stage})` : ""}${char.locks.heat ? " [locked]" : ""}`,
      );
    }
    if (meterParts.length) bits.push(meterParts.join(", "));

    if (char.addresses.length > 0) {
      const addr = char.addresses.slice(0, 2).map(a => `${a.speaker}→"${a.term}"`).join(", ");
      bits.push(`Address: ${addr}`);
    } else if (char.rawAddresses.length > 0) {
      bits.push(`Address: ${char.rawAddresses.slice(0, 2).join(", ")}`);
    }

    if (char.presence === "offscreen" && char.activity) {
      bits.push(`Last offscreen: ${truncate(char.activity, 70)}`);
    }

    let hasSpoiler = false;
    if (mode === "full") {
      if (char.want) bits.push(`Want: ${truncate(char.want, 64)}`);
      if (includeSecrets && char.secret) {
        bits.push(`Secret (unrevealed to player): ${truncate(char.secret, 72)}`);
        hasSpoiler = true;
      }
    }

    if (bits.length === 0) continue;

    // Only skip a cast card if both the name AND a distinctive detail appear in worldInfo/recent
    const dedupKeys: string[] = [];
    if (char.secret && mode === "full") dedupKeys.push(truncate(char.secret, 36));
    if (char.want && mode === "full") dedupKeys.push(truncate(char.want, 36));
    if (char.activity) dedupKeys.push(truncate(char.activity, 36));

    pushCandidate({
      id: `cast:${char.id}`,
      kind: "cast",
      label: char.name,
      text: `Cast · ${char.name} (T${char.firstSeenTurn}→T${char.lastUpdatedTurn}): ${bits.join(". ")}`,
      score,
      spoiler: hasSpoiler,
      turn: char.lastUpdatedTurn,
      dedupKeys,
    });
  }

  // 2. World Memory (persistent tracked timers, seeds, threads, past location visits)
  for (const timer of story.world.timers) {
    if (timer.status !== "active") continue;
    const hits = keywordHits(`${timer.label} ${timer.detail ?? ""}`, sceneKeywords);
    let score = 3.5 + hits * 2;
    if (timer.remainingTurns !== null && timer.remainingTurns <= 3) score += 2.5;
    if (currentTurn - timer.firstSeenTurn >= 4) score += 1;

    const meta = [
      timer.remainingTurns !== null ? `${timer.remainingTurns}t left` : "unresolved",
      `since T${timer.firstSeenTurn}`,
    ].join(", ");

    pushCandidate({
      id: `timer:${timer.id}`,
      kind: "world",
      label: timer.label,
      text: `Timer · ${truncate(timer.label, 60)} (${meta})${timer.detail ? `: ${truncate(timer.detail, 70)}` : ""}`,
      score,
      spoiler: false,
      turn: timer.lastSeenTurn,
      dedupKeys: [timer.label],
    });
  }

  for (const seed of story.world.seeds) {
    if (seed.status !== "active") continue;
    const age = seed.ageTurns ?? 0;
    const hits = keywordHits(`${seed.label} ${seed.detail ?? ""}`, sceneKeywords);
    if (hits === 0 && age < 4) continue;
    pushCandidate({
      id: `seed:${seed.id}`,
      kind: "world",
      label: seed.label,
      text: `Seed · ${truncate(seed.label, 60)}${seed.ageTurns !== null ? ` (age ${seed.ageTurns}t)` : ""}${seed.detail ? `: ${truncate(seed.detail, 70)}` : ""}`,
      score: 2 + hits * 2.2 + (age >= 6 ? 1 : 0),
      spoiler: false,
      turn: seed.lastSeenTurn,
      dedupKeys: [seed.label],
    });
  }

  for (const thread of story.world.threads) {
    if (thread.status !== "active") continue;
    const hits = keywordHits(thread.text, sceneKeywords);
    if (hits === 0) continue;
    pushCandidate({
      id: `thread:${thread.id}`,
      kind: "world",
      label: truncate(thread.text, 40),
      text: `Thread (T${thread.firstSeenTurn}): ${truncate(thread.text, 100)}`,
      score: 1.5 + hits * 2.2,
      spoiler: false,
      turn: thread.lastSeenTurn,
      dedupKeys: [truncate(thread.text, 36)],
    });
  }

  if (mode === "full" && placeKeywords.size > 0) {
    const pastVisit = [...story.world.timeline]
      .reverse()
      .find(
        entry =>
          currentTurn - entry.turn >= 4 &&
          entry.place &&
          keywordHits(entry.place, placeKeywords) > 0 &&
          entry.summary,
      );
    if (pastVisit && pastVisit.summary) {
      pushCandidate({
        id: `timeline:${pastVisit.turn}`,
        kind: "world",
        label: `Past visit T${pastVisit.turn}`,
        text: `Past beat at ${truncate(pastVisit.place ?? "here", 36)} (T${pastVisit.turn}): ${truncate(pastVisit.summary, 80)}`,
        score: 2.4,
        spoiler: false,
        turn: pastVisit.turn,
        dedupKeys: [truncate(pastVisit.summary, 36)],
      });
    }
  }

  // 3. Codex Memory (lore, documents, inert artifacts — skipped in state_only mode)
  if (mode === "full") {
    for (const lore of story.codex.lore) {
      const defText = lore.definition ?? "";
      const termNorm = normalizeText(lore.term);
      const exactTerm = termNorm.length >= 3 && userNorm.includes(termNorm);
      const hits = keywordHits(`${lore.term} ${defText}`, userKeywords);
      if (!exactTerm && hits === 0) continue;
      pushCandidate({
        id: `lore:${lore.key}`,
        kind: "codex",
        label: lore.term,
        text: `Lore · ${truncate(lore.term, 40)} (T${lore.firstSeenTurn}): ${truncate(defText, 95)}`,
        score: (exactTerm ? 6 : 0) + hits * 1.8,
        spoiler: false,
        turn: lore.lastSeenTurn,
        dedupKeys: [lore.term, ...(defText ? [truncate(defText, 36)] : [])],
      });
    }

    for (const doc of story.codex.documents) {
      const cleanBody = stripMarkup(doc.content);
      const hits = keywordHits(`${doc.title ?? ""} ${cleanBody}`, userKeywords);
      if (hits === 0) continue;
      pushCandidate({
        id: `doc:${doc.id}`,
        kind: "codex",
        label: doc.title ?? doc.kind,
        text: `Doc · ${truncate(doc.title ?? doc.kind, 40)} (T${doc.firstSeenTurn}): ${truncate(cleanBody, 95)}`,
        score: 1.5 + hits * 2.1,
        spoiler: false,
        turn: doc.lastSeenTurn,
        dedupKeys: [doc.title ?? "", truncate(cleanBody, 36)].filter(Boolean),
      });
    }

    for (const art of story.codex.artifacts) {
      const cleanBody = stripMarkup(art.content);
      const hits = keywordHits(`${art.title ?? ""} ${art.sender ?? ""} ${cleanBody}`, userKeywords);
      if (hits === 0) continue;
      pushCandidate({
        id: `art:${art.id}`,
        kind: "codex",
        label: art.title ?? art.kind,
        text: `Artifact · ${truncate(art.title ?? art.kind, 40)} (T${art.firstSeenTurn}): ${truncate(cleanBody, 85)}`,
        score: 1.5 + hits * 2.0,
        spoiler: false,
        turn: art.lastSeenTurn,
        dedupKeys: [art.title ?? "", truncate(cleanBody, 36)].filter(Boolean),
      });
    }
  }

  // 4. RPG Memory (active effects, quests, inventory & equipment)
  for (const eff of story.rpg.effects) {
    if (currentTurn - eff.firstSeenTurn < 1 && eff.durationMinutes === null) continue;
    const hits = keywordHits(`${eff.name} ${eff.raw}`, userKeywords);
    pushCandidate({
      id: `effect:${eff.name.toLowerCase()}`,
      kind: "rpg",
      label: eff.name,
      text: `Effect · ${truncate(eff.name, 40)}${eff.durationMinutes !== null ? ` (${eff.durationMinutes} min)` : ""}`,
      score: 2.2 + hits * 2,
      spoiler: false,
      turn: eff.lastSeenTurn,
      dedupKeys: [eff.name],
    });
  }

  for (const quest of story.rpg.quests) {
    const qText = `${quest.title} ${quest.kind ?? ""} ${quest.objectives.map(o => o.text).join(" ")}`;
    const hits = keywordHits(qText, sceneKeywords);
    if (hits === 0 && !quest.objectives.some(o => o.deadline)) continue;
    const openObj = quest.objectives.find(o => o.completed !== true)?.text ?? "";
    pushCandidate({
      id: `quest:${quest.title.toLowerCase()}`,
      kind: "rpg",
      label: quest.title,
      text: `Quest · ${truncate(quest.title, 44)}${openObj ? `: ${truncate(openObj, 70)}` : ""}`,
      score: 1.8 + hits * 2.1,
      spoiler: false,
      turn: story.rpg.turn,
      dedupKeys: [quest.title],
    });
  }

  const gearAndBag = [
    ...story.rpg.inventory,
    ...story.rpg.weapons,
    ...story.rpg.armor,
    ...story.rpg.accessories,
  ];
  for (const item of gearAndBag) {
    const itemName = item.name;
    const itemNote = "type" in item ? (item.type ?? "") : "";
    const hits = keywordHits(`${itemName} ${itemNote}`, userKeywords);
    const exactName = normalizeText(itemName).length >= 3 && userNorm.includes(normalizeText(itemName));
    if (!exactName && hits === 0) continue;
    const qty = "quantity" in item && item.quantity && item.quantity > 1 ? ` x${item.quantity}` : "";
    pushCandidate({
      id: `item:${itemName.toLowerCase()}`,
      kind: "rpg",
      label: itemName,
      text: `Item · ${truncate(itemName, 44)}${qty}${itemNote ? ` (${truncate(itemNote, 24)})` : ""}`,
      score: (exactName ? 5.5 : 0) + hits * 1.9,
      spoiler: false,
      turn: story.rpg.turn,
      dedupKeys: [itemName],
    });
  }

  // 5. Communications Memory (archived Phone, Discord, Twitter)
  for (const thread of story.communications.phoneThreads) {
    const olderMsgs = thread.messages.filter(m => m.turn < currentTurn);
    if (olderMsgs.length === 0) continue;
    const contactNorm = normalizeText(thread.contact);
    const contactHit = contactNorm.length >= 2 && userNorm.includes(contactNorm);
    const presentHit = story.cast.characters.some(
      c => c.presence === "present" && normalizeText(c.name) === contactNorm,
    );
    const msgHits = keywordHits(
      olderMsgs.slice(-3).map(m => m.text).join(" "),
      userKeywords,
    );
    if (!contactHit && !presentHit && msgHits === 0) continue;

    const lastMsg = olderMsgs[olderMsgs.length - 1];
    pushCandidate({
      id: `phone:${thread.key}`,
      kind: "comms",
      label: `Phone · ${thread.contact}`,
      text: `Phone · ${truncate(thread.contact, 30)} (T${lastMsg.turn}): Last text — "${truncate(lastMsg.text, 85)}"`,
      score: (contactHit ? 5 : 0) + (presentHit ? 2 : 0) + msgHits * 1.6,
      spoiler: false,
      turn: lastMsg.turn,
      dedupKeys: [truncate(lastMsg.text, 34)],
    });
  }

  for (const channel of story.communications.discordChannels) {
    const olderMsgs = channel.messages.filter(m => m.turn < currentTurn);
    if (olderMsgs.length === 0) continue;
    const hits = keywordHits(
      `${channel.name} ${channel.server ?? ""} ${olderMsgs.slice(-3).map(m => m.text).join(" ")}`,
      userKeywords,
    );
    if (hits === 0) continue;
    const lastMsg = olderMsgs[olderMsgs.length - 1];
    pushCandidate({
      id: `discord:${channel.key}`,
      kind: "comms",
      label: `#${channel.name}`,
      text: `Discord · #${truncate(channel.name, 26)} (T${lastMsg.turn}): ${truncate(lastMsg.author ?? "?", 18)}: "${truncate(lastMsg.text, 75)}"`,
      score: 1.5 + hits * 1.8,
      spoiler: false,
      turn: lastMsg.turn,
      dedupKeys: [truncate(lastMsg.text, 34)],
    });
  }

  if (mode === "full") {
    for (const post of story.communications.twitterPosts) {
      if (post.lastTurn >= currentTurn) continue;
      const hits = keywordHits(`${post.author ?? ""} ${post.handle ?? ""} ${post.text}`, userKeywords);
      if (hits === 0) continue;
      pushCandidate({
        id: `twitter:${post.key}`,
        kind: "comms",
        label: post.handle ?? post.author ?? "Post",
        text: `Social · ${truncate(post.handle ?? post.author ?? "post", 24)} (T${post.firstSeenTurn}): "${truncate(post.text, 80)}"`,
        score: 1.2 + hits * 1.8,
        spoiler: false,
        turn: post.lastTurn,
        dedupKeys: [truncate(post.text, 34)],
      });
    }
  }

  // Sort deterministically: highest score first, then older unseen beats slightly favored on ties
  raw.sort((a, b) => b.score - a.score || a.turn - b.turn || a.id.localeCompare(b.id));

  const unique: RecallCandidate[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    if (unique.length >= maxCandidates) {
      if (trace.length < 40) {
        trace.push({
          id: item.id,
          kind: item.kind,
          label: item.label,
          chars: item.text.length,
          score: Number(item.score.toFixed(1)),
          status: "skipped",
          reason: "candidate_cap",
        });
      }
      continue;
    }
    unique.push(item);
  }

  return {
    items: unique,
    dedupSkipped,
    totalCandidates: raw.length,
    trace,
  };
}

/**
 * Selects the final budgeted subset of memory cards for prompt injection,
 * with per-entry trace reasons for retrieval diagnostics.
 */
export function selectRecallItemsWithTrace(
  candidates: readonly RecallCandidate[],
  opts?: {
    maxItems?: number;
    maxChars?: number;
    promotedId?: string | null;
  },
): { picked: RecallCandidate[]; trace: RecallTraceEntry[]; totalChars: number } {
  const maxItems = Math.max(1, opts?.maxItems ?? 5);
  const maxChars = Math.max(120, opts?.maxChars ?? 620);
  const promotedId = opts?.promotedId ?? null;

  const ordered = promotedId
    ? [
        ...candidates.filter(c => c.id === promotedId),
        ...candidates.filter(c => c.id !== promotedId),
      ]
    : [...candidates];

  const picked: RecallCandidate[] = [];
  const trace: RecallTraceEntry[] = [];
  let used = 0;
  for (const item of ordered) {
    const lineLen = item.text.length + 2;
    if (picked.length >= maxItems) {
      trace.push({
        id: item.id,
        kind: item.kind,
        label: item.label,
        chars: item.text.length,
        score: Number(item.score.toFixed(1)),
        status: "skipped",
        reason: "item_cap",
      });
      continue;
    }
    if (picked.length > 0 && used + lineLen + 1 > maxChars) {
      trace.push({
        id: item.id,
        kind: item.kind,
        label: item.label,
        chars: item.text.length,
        score: Number(item.score.toFixed(1)),
        status: "skipped",
        reason: "budget_limit",
      });
      continue;
    }
    picked.push(item);
    used += lineLen + 1;
    trace.push({
      id: item.id,
      kind: item.kind,
      label: item.label,
      chars: item.text.length,
      score: Number(item.score.toFixed(1)),
      status: "included",
      reason: "included",
    });
  }
  return { picked, trace, totalChars: used };
}

/**
 * Selects the final budgeted subset of memory cards for prompt injection.
 */
export function selectRecallItems(
  candidates: readonly RecallCandidate[],
  opts?: {
    maxItems?: number;
    maxChars?: number;
    promotedId?: string | null;
  },
): RecallCandidate[] {
  return selectRecallItemsWithTrace(candidates, opts).picked;
}

export function buildRecallLogEntry(params: {
  turn: number;
  mode: MemoryRecallMode;
  source: "deterministic" | "decision";
  selectionTrace: readonly RecallTraceEntry[];
  candidateTrace: readonly RecallTraceEntry[];
  totalChars: number;
  at?: string;
}): RecallLogEntry {
  const entries = [...params.selectionTrace, ...params.candidateTrace].slice(0, 40);
  const includedCount = entries.filter(e => e.status === "included").length;
  const skippedCount = entries.filter(e => e.status === "skipped").length;
  return {
    at: params.at ?? new Date().toISOString(),
    turn: params.turn,
    mode: params.mode,
    source: params.source,
    includedCount,
    skippedCount,
    totalChars: params.totalChars,
    entries,
  };
}

export function formatRecallBlock(items: readonly RecallCandidate[]): string {
  if (items.length === 0) return "";
  return [
    "[Relevant Memory]",
    ...items.map(item => `- ${item.text}`),
  ].join("\n");
}
