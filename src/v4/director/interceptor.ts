import { rollBack } from "../engine/autopilot";
/**
 * Weft Companion v4
 * Cache-safe pre-turn interceptor and batched Decision Director.
 *
 * - Never mutates prompt prefix or stored chat history.
 * - Inserts at most ONE compact post_history director block right after
 *   the last flagged history entry.
 * - Issues at most ONE batched spindle.decisions.evaluate() call per turn
 *   with AbortSignal passed as the second argument.
 * - Fully usable with zero Decision calls in Deterministic mode.
 */

import { promiseDirective } from "../engine/promises";
import { knowledgeDirective } from "../engine/knowledge";
import { growthDirective } from "../engine/growth";
import { planDirective, eligibleArcs, currentBeat } from "../engine/plans";
import { intentionDirective, eligibleIntentions } from "../engine/intentions";
import { sanitizeErrorMessage } from "../foundation/common";
import {
  evaluateWithBudget,
  readChoiceAnswer,
  readNoulAnswer,
} from "../foundation/decisions";

import {
  collectStoryHistory,
  extractMessageText,
  findLatestUserInput,
  insertDirectorBlock,
  isStoryGeneration,
} from "../foundation/messages";

import {
  effectiveDecisionBudgets,
  SURPRISE_SOURCE_KEYS,
  type CompanionConfig,
  type DynamicModuleDefinition,
  type SurpriseSourceKey,
} from "../runtime/config";

import type {
  SpindleBackendHost,
  SpindleDecisionQuestion,
  SpindleInterceptorContext,
  SpindleInterceptorResult,
  SpindleLlmMessage,
} from "../runtime/hostTypes";

import {
  appendDecisionLog,
  type ChatSessionRecord,
} from "../storage/store";

import { diceCardInstruction, rollVerifiedChoice, type ChoiceRollResult } from "./dice";
import {
  extractMovableModules,
  fillDirectorSlot,
  findChoiceTag,
  insertAfterHistory,
  isOocText,
  latestAssistantText,
  neededModules,
  stripDirectorSlot,
} from "./handoff";
import {
  buildIntimacyGateCue,
  buildPacingCue,
  resolveFocusCharacter,
  selectAutoCorrections,
  type PacingChoice,
} from "./focus";
import { isAuditFlagEnabled, SURPRISE_PROMPTS } from "./guardrails";
import {
  buildRecallCandidates,
  buildRecallLogEntry,
  extractWorldInfoText,
  formatRecallBlock,
  selectRecallItemsWithTrace,
  type RecallCandidate,
  type RecallTraceEntry,
} from "./recall";
import { planWorldTick } from "./worldTick";

export interface PreTurnOutcome {
  result: SpindleInterceptorResult;
  skippedReason: string | null;
  isOoc: boolean;
  sceneMode: string | null;
  injectedModules: string[];
  proposedCooldowns: Record<string, number>;
  proposedWorldTickCooldowns: Record<string, number>;
  consumedDirectorNoteIds: string[];
  recalledCount: number;
  worldTickCount: number;
  diceRoll: ChoiceRollResult | null;
  surpriseSource: SurpriseSourceKey | null;
}

const SEX_PACE_MIN_TURNS: Record<string, number> = {
  quick: 1,
  normal: 4,
  linger: 6,
  drawn: 10,
};

function buildCompactStateLine(session: ChatSessionRecord): string {
  const world = session.story.world;
  const parts: string[] = [];
  if (world.clock) parts.push(`Time: ${world.clock.raw}`);
  if (world.place) parts.push(`Place: ${world.place.raw}`);
  if (world.arc || world.phase) {
    parts.push(`Arc: ${world.arc ?? "?"} / ${world.phase ?? "?"}`);
  }
  const present = session.story.cast.characters
    .filter(c => c.presence === "present")
    .slice(0, 5)
    .map(c => c.name);
  if (present.length) parts.push(`Present: ${present.join(", ")}`);
  const activeTimers = session.story.world.activeTimers
    .slice(0, 3)
    .map(t => `${t.label}${t.remainingTurns !== null ? ` (${t.remainingTurns}t)` : ""}`);
  if (activeTimers.length) parts.push(`Timers: ${activeTimers.join("; ")}`);
  return parts.join(" | ");
}

function pickSurpriseSource(
  config: CompanionConfig,
  random?: () => number,
): SurpriseSourceKey | null {
  const roll = random ? random() : Math.random();
  if (roll > config.surpriseChance) return null;
  const enabled = SURPRISE_SOURCE_KEYS.filter(key => config.surpriseSources[key]);
  if (!enabled.length) return null;
  const idx = Math.floor((random ? random() : Math.random()) * enabled.length);
  return enabled[Math.min(idx, enabled.length - 1)];
}

export async function runPreTurnDirector(input: {
  host: SpindleBackendHost;
  session: ChatSessionRecord;
  config: CompanionConfig;
  modules: readonly DynamicModuleDefinition[];
  presetVars: Record<string, string | number>;
  messages: SpindleLlmMessage[];
  context: SpindleInterceptorContext;
  userId?: string;
  random?: () => number;
  worldBookContext?: { summaryText: string; dedupeText: string } | null;
  cortexContext?: string | null;
  /** The latest user message as stored, before prompt regexes removed its [roll:] tag. */
  storedUser?: { id: string; content: string; isNewest: boolean } | null;
}): Promise<PreTurnOutcome> {
  const { host, session, config, modules, presetVars, messages, context } = input;
  const effectiveUserId =
    input.userId?.trim() ||
    (typeof context.userId === "string" && context.userId.trim() ? context.userId.trim() : undefined);

  if (!config.enabled) {
    return {
      result: { messages },
      skippedReason: "DISABLED",
      isOoc: false,
      sceneMode: null,
      injectedModules: [],
      proposedCooldowns: {},
      proposedWorldTickCooldowns: {},
      consumedDirectorNoteIds: [],
      recalledCount: 0,
      worldTickCount: 0,
      diceRoll: null,
      surpriseSource: null,
    };
  }

  const genType = context.generationType ?? "normal";
  if (!isStoryGeneration(genType)) {
    return {
      result: { messages },
      skippedReason: "NON_STORY_GENERATION",
      isOoc: false,
      sceneMode: null,
      injectedModules: [],
      proposedCooldowns: {},
      proposedWorldTickCooldowns: {},
      consumedDirectorNoteIds: [],
      recalledCount: 0,
      worldTickCount: 0,
      diceRoll: null,
      surpriseSource: null,
    };
  }

  const latestUser = findLatestUserInput(messages);
  const userText = latestUser ? extractMessageText(latestUser.content) : "";

  // Deterministic fast OOC bypass
  if (userText && isOocText(userText)) {
    return {
      result: { messages },
      skippedReason: "OOC_BYPASS",
      isOoc: true,
      sceneMode: null,
      injectedModules: [],
      proposedCooldowns: {},
      proposedWorldTickCooldowns: {},
      consumedDirectorNoteIds: [],
      recalledCount: 0,
      worldTickCount: 0,
      diceRoll: null,
      surpriseSource: null,
    };
  }

  const directiveLines: string[] = [];
  const injectedModules: string[] = [];
  const proposedCooldowns: Record<string, number> = {};
  let proposedWorldTickCooldowns: Record<string, number> = {};
  const consumedDirectorNoteIds: string[] = [];
  let worldTickCount = 0;
  let isOoc = false;
  let sceneMode: string | null = null;
  let diceRoll: ChoiceRollResult | null = null;
  let surpriseSource: SurpriseSourceKey | null = null;

  // 1. Strict verified tap-only dice:
  //    - only on normal generations (never regen/swipe/continue)
  //    - must match the tapped choice's [roll:<kind>] tag or exact normalized text
  //    - never double-roll when Weft's own dice_mode="choices" owns rolls under non-managed ownership
  const tap = session.meta.verifiedChoiceTap;
  const stored = input.storedUser ?? null;
  const weftOwnsChoiceDice =
    String(presetVars.dice_mode ?? "off").toLowerCase() === "choices" &&
    config.ownership.dice !== "managed";
  const companionMayRoll = config.ownership.dice !== "disabled" && !weftOwnsChoiceDice;
  const chatTagKind = stored ? findChoiceTag(stored.content) : null;
  const previousRoll = session.meta.lastChoiceRoll ?? null;

  if (tap) {
    const isFresh = Date.now() - tap.tappedAt < 180_000;
    const normUser = userText.replace(/\s*\[roll\s*:\s*[a-z_]+\s*\]/gi, "").trim().toLowerCase();
    const normTap = tap.text.trim().toLowerCase();
    const hasRollTag = new RegExp(`\\[roll\\s*:\\s*${tap.kind}\\s*\\]`, "i").test(userText);
    const matchesTap = hasRollTag || (normTap.length > 0 && normUser === normTap);

    if (genType === "normal" && isFresh && matchesTap && companionMayRoll) {
      diceRoll = rollVerifiedChoice(tap.actionId, tap.kind);
      // Consume one-shot tap so a retry/regenerate never double-rolls
      session.meta.verifiedChoiceTap = null;
    } else if (!isFresh || genType === "normal") {
      // Clear stale or mismatched tap so it never fires on a later typed message
      session.meta.verifiedChoiceTap = null;
    }
  }

  // Choice cards in chat send through Lumiverse itself, so the tag is the only trace of the tap
  if (!diceRoll && companionMayRoll && stored && chatTagKind && genType !== "continue") {
    if (previousRoll?.messageId === stored.id && previousRoll.result.kind === chatTagKind) {
      diceRoll = previousRoll.result;
    } else if (
      genType === "normal" &&
      stored.isNewest &&
      (config.ownership.dice === "managed" || config.ownership.dice === "assisted")
    ) {
      diceRoll = rollVerifiedChoice(`chat:${stored.id}`, chatTagKind);
    }
  }

  if (diceRoll) {
    if (stored) session.meta.lastChoiceRoll = { messageId: stored.id, result: diceRoll };
    const theme = String(presetVars.card_theme ?? "");
    directiveLines.push(
      theme ? `${diceRoll.directive}\n${diceCardInstruction(diceRoll, theme)}` : diceRoll.directive,
    );
  }

  // 1b. Gather Contextual Memory Recall candidates (zero-permission dedup vs recent history & World Info)
  const historyForRecall = collectStoryHistory(messages, 2, 3200);
  const rawWorldInfoText = extractWorldInfoText(messages, context.activatedWorldInfo);
  const linkedDedupeText =
    config.worldBookContext.enabled && config.worldBookContext.dedupeRecall
      ? input.worldBookContext?.dedupeText ?? ""
      : "";
  const worldInfoText = [rawWorldInfoText, linkedDedupeText].filter(Boolean).join("\n");
  const recallPool =
    config.features.memoryRecall && session.story.turn > 0
      ? buildRecallCandidates(session.story, {
          userText,
          recentHistoryText: historyForRecall.map(h => h.text).join("\n"),
          worldInfoText,
          mode: config.memoryRecallMode,
          includeSecrets: config.memoryRecallIncludeSecrets,
          maxCandidates: 8,
        })
      : { items: [] as RecallCandidate[], dedupSkipped: 0, totalCandidates: 0, trace: [] as RecallTraceEntry[] };
  let promotedRecallId: string | null = null;
  let recallSource: "deterministic" | "decision" = "deterministic";

  // 1c. Director's Queue (supports scheduled `whenTurn` + `ttl` + `status`; consumed on successful GENERATION_ENDED)
  if (
    (genType === "normal" || genType === "regenerate") &&
    Array.isArray(session.meta.directorQueue) &&
    session.meta.directorQueue.length > 0
  ) {
    const queueLines: string[] = [];
    let allOneShot = true;
    for (const note of session.meta.directorQueue) {
      if (queueLines.length >= 5) break;
      if (note.status === "done") continue;
      if (typeof note.whenTurn === "number" && (session.story.turn + 1) < note.whenTurn) {
        note.status = "dormant";
        continue;
      }
      if (note.status === "dormant") {
        note.status = "armed";
      }
      const clean = note.text.trim();
      if (!clean) continue;
      if (note.ttl !== undefined && note.ttl !== 1) allOneShot = false;
      queueLines.push(`- ${clean}`);
      consumedDirectorNoteIds.push(note.id);
    }
    if (queueLines.length > 0) {
      const header = allOneShot ? "[Director Queue · This Turn Only]" : "[Director Queue]";
      directiveLines.push(`${header}\n${queueLines.join("\n")}`);
    }
  }

  // On regenerate or swipe, set aside what the replaced reply changed automatically
  const view = { ...session.meta };
  if (genType === "regenerate" || genType === "swipe") rollBack(view, source => source.turn >= session.story.turn);

  // Secrets that someone in the room must not know
  const knowledge = knowledgeDirective(session.meta.knowledge, session.story.cast.characters);
  if (knowledge) directiveLines.push(knowledge);
  const growth = growthDirective(view.growth, session.story.cast.characters);
  if (growth) directiveLines.push(growth);
  const beats = planDirective(view.plans);
  if (beats) directiveLines.push(beats);
  const replacing = genType === "regenerate" || genType === "swipe";
  const intentionArgs = [session.meta.intentions, session.story.cast.characters, session.story.turn, replacing] as const;
  const intentions = config.features.intentions ? intentionDirective(...intentionArgs) : null;
  if (intentions) directiveLines.push(intentions);
  // Companion's values can differ from earlier tracker blocks, so restate them.
  if (config.ownership.relations === "managed") {
    const values = session.story.cast.characters
      .filter(c => c.presence === "present")
      .slice(0, 4)
      .map(c => {
        const parts = (["bond", "spark", "heat"] as const)
          .filter(m => c.meters[m])
          .map(m => `${m} ${c.meters[m]!.value}`);
        return parts.length ? `${c.name}: ${parts.join(", ")}` : "";
      })
      .filter(Boolean);
    if (values.length) {
      directiveLines.push(`[Relationship Values] These are current and override older tracker blocks. ${values.join("; ")}.`);
    }
  }

  const promises = promiseDirective(session.meta.promises, session.story.cast.characters, session.story.turn);
  if (promises) directiveLines.push(promises);

  // 1d. Correct what went wrong in the last reply without waiting for a tap
  if (
    config.features.autoCorrect &&
    config.ownership.audits !== "disabled" &&
    genType !== "continue"
  ) {
    const eligibleFlags = session.auditFlags.filter(f => isAuditFlagEnabled(f, config.features));
    const fixes = selectAutoCorrections(eligibleFlags, session.story.turn, {
      expectedClock: session.story.world.clock?.raw ?? null,
    });
    if (fixes.length > 0) {
      directiveLines.push(`[Auto-Correction · This Turn Only]\n${fixes.map(f => `- ${f.note}`).join("\n")}`);
    }
  }

  // Modules the preset marked as movable (companion_route on)
  const movable = extractMovableModules(messages);
  const movedTriggers = new Set<string>([
    ...(movable.modules.intimate ? ["intimate"] : []),
    ...(movable.modules.social ? ["social_media"] : []),
  ]);
  let sceneConfidence: number | null = null;
  let intimacyProbability: number | null = null;

  // 2. Single batched Decision evaluation (optional, budgeted, AbortSignal safe)
  const budgets = effectiveDecisionBudgets(config);
  const canEvaluate =
    budgets.enablePre &&
    Boolean(host.decisions?.evaluate) &&
    Boolean(userText.trim());

  const turn = session.story.turn + 1;

  if (canEvaluate && host.decisions?.evaluate) {
    const history = collectStoryHistory(messages, 6, 4000);
    const questions: Record<string, SpindleDecisionQuestion> = {
      is_ooc: {
        type: "noul",
        instructions: "Is the latest player message an out-of-character note or system question rather than in-character story action?",
        criteria: {
          true: "The player message is an out-of-character note or question about the system rather than story action.",
          false: "The player message is in-character story action or dialogue.",
        },
      },
    };

    if (config.features.dynamicModuleRouter) {
      questions.scene_mode = {
        type: "choice",
        instructions: "Select the primary scene mode that best fits the upcoming turn.",
        criteria: {
          dialogue: "In-person conversation or quiet scene",
          action: "Physical movement, tension, conflict, or chase",
          intimate: "Romantic or sexual escalation",
          phone_text: "Text messages or phone screen exchange",
          social_media: "Discord, Twitter, Instagram, Tumblr, or Twitch feed",
          document: "Written record, letter, log, archive, or dossier",
        },
      };
      questions.needs_prop = {
        type: "noul",
        instructions: "Should a tangible physical object or visual artifact be highlighted in this turn?",
        criteria: {
          true: "A tangible physical object or visual artifact should be highlighted this turn.",
          false: "No special visual prop is needed this turn.",
        },
      };
      questions.pacing_nudge = {
        type: "choice",
        instructions: "What pacing adjustment would make the upcoming turn feel strongest?",
        criteria: {
          steady: "Current pacing is right; continue naturally.",
          linger: "Slow down and savor this beat or emotional tension.",
          advance: "The scene is stalling; push forward with a concrete beat or shift.",
          breather: "Tension just peaked; give a quiet moment to decompress.",
        },
      };
    }

    if (config.features.slowBurnGatekeeper) {
      questions.pushing_intimacy = {
        type: "noul",
        instructions: "Is the player actively escalating the scene toward physical intimacy?",
        criteria: {
          true: "The player is actively escalating toward physical intimacy.",
          false: "The player is not escalating toward physical intimacy.",
        },
      };
    }

    const focusKeyMap = new Map<string, string>();
    const focusCandidates = session.story.cast.characters.filter(c => c.presence === "present").slice(0, 5);
    if (focusCandidates.length >= 2) {
      const criteria: Record<string, string> = {
        unclear: "No single character, or it cannot be told.",
      };
      focusCandidates.forEach((char, idx) => {
        const key = `c${idx + 1}`;
        focusKeyMap.set(key, char.id);
        criteria[key] = char.name.slice(0, 80);
      });
      questions.focus_npc = {
        type: "choice",
        instructions: "Which present character is the player mainly engaging with in their latest message?",
        criteria,
      };
    }

    if (session.story.world.activeTimers.length > 0 || session.story.world.activeSeeds.length > 0) {
      questions.fire_timer_or_seed = {
        type: "noul",
        instructions: "Does this beat naturally support paying off an active plot timer or narrative seed?",
        criteria: {
          true: "This beat naturally supports paying off an active plot timer or narrative seed.",
          false: "Hold timers and seeds for a later beat.",
        },
      };
    }

    const offscreenCandidates = session.story.cast.characters
      .filter(c => c.presence === "offscreen")
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (a.lastPresentTurn ?? 0) - (b.lastPresentTurn ?? 0));
    const interruptCandidate = offscreenCandidates[0] ?? null;
    if (interruptCandidate && config.features.worldTick) {
      questions.interrupt_now = {
        type: "noul",
        instructions: "Would a brief offscreen NPC interruption (text message, call, or sudden arrival) sharpen this beat right now?",
        criteria: {
          true: "An offscreen character texting, calling, or arriving would add natural tension or life right now.",
          false: "Keep the focus on the current scene without an outside interruption.",
        },
      };
    }

    if (config.features.surpriseRoller && config.ownership.surprise === "managed") {
      questions.surprise_worthy = {
        type: "noul",
        instructions: "Is this scene becoming predictable enough that a small, grounded surprise beat would elevate it?",
        criteria: {
          true: "A small grounded surprise or unexpected detail would wake up this beat.",
          false: "The scene already has strong momentum; no extra surprise needed.",
        },
      };
    }

    const recallChoiceIds = recallPool.items.slice(0, 5);
    const recallKeyMap = new Map<string, string>();
    if (config.features.memoryRecall && recallChoiceIds.length >= 2) {
      const criteria: Record<string, string> = {
        none: "No extra past memory is especially crucial right now.",
      };
      recallChoiceIds.forEach((item, idx) => {
        const key = `m${idx + 1}`;
        recallKeyMap.set(key, item.id);
        criteria[key] = `${item.kind}: ${item.label}`.slice(0, 80);
      });
      questions.recall_focus = {
        type: "choice",
        instructions: "Which single past memory card is most important to keep consistent for this beat?",
        criteria,
      };
    }

    const presentCastState = session.story.cast.characters
      .filter(c => c.presence === "present")
      .slice(0, 3)
      .map(c => ({
        name: c.name,
        role: c.roles[0] ?? null,
        mood: c.mood,
        want: c.want,
        bond: c.meters.bond?.value ?? null,
        spark: c.meters.spark?.value ?? null,
      }));
    const offscreenCastState = offscreenCandidates.slice(0, 3).map(c => ({
      name: c.name,
      activity: c.activity,
      want: c.want,
    }));
    const activeTimersState = session.story.world.timers
      .filter(t => t.status === "active")
      .slice(0, 3)
      .map(t => ({ label: t.label, remainingTurns: t.remainingTurns }));
    const activeSeedsState = session.story.world.seeds
      .filter(s => s.status === "active")
      .sort((a, b) => (b.ageTurns ?? 0) - (a.ageTurns ?? 0))
      .slice(0, 3)
      .map(s => ({ label: s.label, ageTurns: s.ageTurns }));
    const activeThreadsState = session.story.world.threads
      .filter(t => t.status === "active")
      .slice(0, 3)
      .map(t => t.text);

    // Relevance questions ride along in the same call. Anything unanswered is still sent.
    const fitKeys = new Map<string, string>();
    const askFit = (id: string, key: string, instructions: string, yes: string, no: string) => {
      fitKeys.set(key, id);
      questions[key] = { type: "noul", instructions, criteria: { true: yes, false: no } };
    };
    if (config.features.intentions) {
      eligibleIntentions(...intentionArgs).slice(0, 8).forEach((i, n) =>
        askFit(i.id, `fit_int_${n}`,
          `${i.who} privately plans: "${i.plan}"${i.trigger ? ` (when: ${i.trigger})` : ""}. Is this relevant to the next reply?`.slice(0, 400),
          "The character is involved in the scene and the plan or its condition could matter now.",
          "The character is not involved, or nothing in this scene relates to the plan."));
    }
    eligibleArcs(view.plans).slice(0, 5).forEach((a, n) =>
      askFit(a.id, `fit_beat_${n}`,
        `Could this happen naturally in the next reply: "${currentBeat(a)!.text}"?`.slice(0, 400),
        "It fits the current place, people and mood.",
        "It would feel forced or impossible right now."));

    let decisionSurpriseAllowed: boolean | null = null;
    let decisionRetries = 0;
    const started = Date.now();
    try {
      const response = await evaluateWithBudget(
        (req, opts) => host.decisions!.evaluate(req, opts),
        {
          ...(effectiveUserId ? { userId: effectiveUserId } : {}),
          connection_id: config.decisionConnectionId || undefined,
          model: config.decisionModel || undefined,
          state: {
            latestUser: userText.slice(0, 1200),
            recent: history.map(h => ({ role: h.role, text: h.text.slice(0, 600) })),
            compactState: buildCompactStateLine(session),
            presentCast: presentCastState,
            offscreenCast: offscreenCastState,
            activeTimers: activeTimersState,
            activeSeeds: activeSeedsState,
            activeThreads: activeThreadsState,
            directorQueueCount: consumedDirectorNoteIds.length,
            ...(config.worldBookContext.enabled &&
            config.worldBookContext.feedPreTurn &&
            input.worldBookContext?.summaryText
              ? { worldBookContext: input.worldBookContext.summaryText }
              : {}),
            ...(config.cortexMemory?.enabled && input.cortexContext
              ? { cortexContext: input.cortexContext }
              : {}),
          },
          questions,
        },
        {
          timeoutMs: budgets.preTurnMs,
          signal: context.signal,
          maxRetries: 1,
          retryDelayMs: 350,
          retryOnTimeout: false,
          onRetry: attempt => {
            decisionRetries = attempt;
          },
        },
      );

      const answers = response?.answers ?? {};
      const oocAns = readNoulAnswer(answers.is_ooc);
      const unfit = new Set<string>();
      for (const [key, id] of fitKeys) {
        const fit = readNoulAnswer(answers[key]);
        if (fit && fit.probability < 0.4) unfit.add(id);
      }
      if (unfit.size) {
        const swap = (before: string | null, after: string | null) => {
          const at = before ? directiveLines.indexOf(before) : -1;
          if (at >= 0) directiveLines.splice(at, 1, ...(after ? [after] : []));
        };
        swap(intentions, intentionDirective(...intentionArgs, unfit));
        swap(beats, planDirective(view.plans, unfit));
      }
      if (oocAns && oocAns.probability >= config.thresholds.ooc) {
        isOoc = true;
        appendDecisionLog(session, {
          id: `dec_${Date.now()}_pre`,
          at: new Date().toISOString(),
          turn,
          phase: "pre",
          model: response?.model ?? null,
          durationMs: Date.now() - started,
          ok: true,
          summary: `OOC detected (${oocAns.probability.toFixed(2)})`,
          errorCode: null,
        });
        return {
          result: { messages },
          skippedReason: "OOC_CLASSIFIED",
          isOoc: true,
          sceneMode: null,
          injectedModules: [],
          proposedCooldowns: {},
          proposedWorldTickCooldowns: {},
          consumedDirectorNoteIds: [],
          recalledCount: 0,
          worldTickCount: 0,
          diceRoll,
          surpriseSource: null,
        };
      }

      const modeAns = readChoiceAnswer(answers.scene_mode, [
        "dialogue",
        "action",
        "intimate",
        "phone_text",
        "social_media",
        "document",
      ]);
      sceneMode = modeAns?.choice ?? null;
      sceneConfidence = modeAns?.confidence ?? null;

      const propAns = readNoulAnswer(answers.needs_prop);
      const intimacyAns = readNoulAnswer(answers.pushing_intimacy);
      intimacyProbability = intimacyAns?.probability ?? null;
      const timerAns = readNoulAnswer(answers.fire_timer_or_seed);
      const pacingAns = readChoiceAnswer(answers.pacing_nudge, ["steady", "linger", "advance", "breather"]);
      const interruptAns = readNoulAnswer(answers.interrupt_now);
      const surpriseAns = readNoulAnswer(answers.surprise_worthy);
      if (surpriseAns) {
        decisionSurpriseAllowed = surpriseAns.probability >= 0.72;
      }

      if (recallKeyMap.size > 0 && answers.recall_focus) {
        const recallAns = readChoiceAnswer(answers.recall_focus, ["none", ...recallKeyMap.keys()]);
        if (recallAns && recallAns.choice !== "none" && recallAns.confidence >= 0.45) {
          promotedRecallId = recallKeyMap.get(recallAns.choice) ?? null;
          if (promotedRecallId) recallSource = "decision";
        }
      }

      let pickedFocusId: string | null = null;
      if (focusKeyMap.size > 0 && answers.focus_npc) {
        const focusAns = readChoiceAnswer(answers.focus_npc, ["unclear", ...focusKeyMap.keys()]);
        if (focusAns && focusAns.choice !== "unclear" && focusAns.confidence >= 0.5) {
          pickedFocusId = focusKeyMap.get(focusAns.choice) ?? null;
        }
      }
      const focusChar = resolveFocusCharacter({
        characters: session.story.cast.characters,
        userText,
        recentTexts: history.map(h => h.text),
        pickedId: pickedFocusId,
      });

      // Module routing with priority, cooldown & confidence gate
      // Cooldowns are returned as proposals and only committed on successful GENERATION_ENDED.
      if (config.features.dynamicModuleRouter) {
        const sorted = [...modules]
          // A moved module carries its full rules, so the short stub for it is redundant
          .filter(m => m.enabled && m.mode === "dynamic" && m.content.trim() && !movedTriggers.has(m.trigger))
          .sort((a, b) => b.priority - a.priority);

        for (const mod of sorted) {
          const lastUsed = session.meta.moduleCooldowns[mod.id] ?? -999;
          if (turn - lastUsed < mod.cooldownTurns) continue;

          let matched = false;
          if (mod.trigger === "needs_prop") {
            matched = Boolean(propAns && propAns.probability >= Math.max(config.thresholds.moduleRoute, mod.minConfidence));
          } else if (sceneMode && mod.trigger === sceneMode) {
            matched = !modeAns || modeAns.confidence >= Math.max(config.thresholds.moduleRoute, mod.minConfidence);
          }

          if (matched) {
            directiveLines.push(mod.content.slice(0, mod.maxChars));
            injectedModules.push(mod.id);
            proposedCooldowns[mod.id] = turn;
            if (injectedModules.length >= 2) break;
          }
        }
      }

      // Slow-burn intimacy gatekeeper
      if (
        config.features.slowBurnGatekeeper &&
        intimacyAns &&
        intimacyAns.probability >= config.thresholds.intimacyGate &&
        String(presetVars.intimacy_gate ?? "earned") === "earned"
      ) {
        const sexPace = String(presetVars.sex_pace ?? "normal");
        const minTurns = SEX_PACE_MIN_TURNS[sexPace] ?? 4;
        const gateCue = buildIntimacyGateCue(focusChar, session.story.cast.characters, config.intimacyThresholds);

        if (gateCue) {
          directiveLines.push(gateCue);
        } else if (session.meta.intimacyTurnCount > 0 && session.meta.intimacyTurnCount < minTurns) {
          directiveLines.push(
            `[Slow-Burn Pacing] Active sex_pace is '${sexPace}'. Linger on the current stage${focusChar ? ` with ${focusChar.name}` : ""} without rushing ahead.`,
          );
        }
      }

      // Timer or seed nudge (handles both activeTimers and ripening seeds)
      if (timerAns && timerAns.probability >= config.thresholds.timerTrigger) {
        const topTimer = session.story.world.activeTimers[0];
        if (topTimer) {
          directiveLines.push(
            `[World Momentum] This beat can naturally advance the timer: "${topTimer.label}".`,
          );
        } else {
          const topSeed = [...session.story.world.seeds]
            .filter(s => s.status === "active")
            .sort((a, b) => (b.ageTurns ?? 0) - (a.ageTurns ?? 0))[0];
          if (topSeed) {
            directiveLines.push(
              `[World Momentum] This beat can naturally echo or pay off the seed: "${topSeed.label}".`,
            );
          }
        }
      }

      // Smart pacing nudge (only when confidently non-steady)
      let appliedPacing: string | null = null;
      if (pacingAns && pacingAns.choice !== "steady" && pacingAns.confidence >= 0.72) {
        const pace = pacingAns.choice as PacingChoice;
        directiveLines.push(buildPacingCue(pace, focusChar));
        appliedPacing = pace;
      }

      // Smart offscreen interruption (uses previously unused thresholds.interruptTrigger)
      let interruptedBy: string | null = null;
      if (
        interruptCandidate &&
        interruptAns &&
        interruptAns.probability >= config.thresholds.interruptTrigger
      ) {
        const actBit = interruptCandidate.activity ? ` (last: ${interruptCandidate.activity})` : "";
        directiveLines.push(
          `[Offscreen Interruption] Consider a brief, grounded text, call, or sudden interruption from ${interruptCandidate.name}${actBit}.`,
        );
        interruptedBy = interruptCandidate.name;
      }

      // Decision-guided surprise beat when enabled (replaces blind RNG when model answered)
      if (decisionSurpriseAllowed === true) {
        surpriseSource = pickSurpriseSource({ ...config, surpriseChance: 1 }, input.random);
        if (surpriseSource) {
          directiveLines.push(
            `[Surprise Beat · ${surpriseSource}] ${SURPRISE_PROMPTS[surpriseSource]}`,
          );
        }
      } else if (decisionSurpriseAllowed === false) {
        surpriseSource = null;
      }

      const logBits = [
        `mode=${sceneMode ?? "none"}`,
        `mods=[${injectedModules.join(",")}]`,
        ...(appliedPacing ? [`pace=${appliedPacing}`] : []),
        ...(interruptedBy ? [`int=${interruptedBy}`] : []),
        ...(promotedRecallId ? [`recall=${promotedRecallId}`] : []),
        ...(decisionRetries > 0 ? [`retry=${decisionRetries}`] : []),
        ...(fitKeys.size ? [`held=${[...fitKeys].filter(([k]) => (readNoulAnswer(answers[k])?.probability ?? 1) < 0.4).length}/${fitKeys.size}`] : []),
      ];
      session.meta.lastError = null;
      appendDecisionLog(session, {
        id: `dec_${Date.now()}_pre`,
        at: new Date().toISOString(),
        turn,
        phase: "pre",
        model: response?.model ?? null,
        durationMs: Date.now() - started,
        ok: true,
        summary: logBits.join(", "),
        errorCode: null,
      });
    } catch (err) {
      const code = err instanceof Error ? err.name || "ERROR" : "ERROR";
      const reason = sanitizeErrorMessage(err);
      session.meta.lastError = `Pre-turn Decision (${code}): ${reason}`;
      appendDecisionLog(session, {
        id: `dec_${Date.now()}_pre_err`,
        at: new Date().toISOString(),
        turn,
        phase: "pre",
        model: null,
        durationMs: Date.now() - started,
        ok: false,
        summary: `Pre-turn failed${decisionRetries > 0 ? ` (after ${decisionRetries} retry)` : ""}: ${reason}`,
        errorCode: code,
      });
    }
  }

  // 2b. Inject budgeted Contextual Memory Recall items + record retrieval diagnostics
  const recallSel = config.features.memoryRecall
    ? selectRecallItemsWithTrace(recallPool.items, {
        maxItems: 5,
        maxChars: 620,
        promotedId: promotedRecallId,
      })
    : { picked: [] as RecallCandidate[], trace: [] as RecallTraceEntry[], totalChars: 0 };
  const recalledItems = recallSel.picked;
  if (recalledItems.length > 0) {
    directiveLines.push(formatRecallBlock(recalledItems));
  }
  if (session.story.turn > 0 && config.features.memoryRecall) {
    session.meta.lastRecall = {
      turn,
      mode: config.memoryRecallMode,
      items: recalledItems.map(item => ({
        id: item.id,
        kind: item.kind,
        label: item.label,
        text: item.text,
        turn: item.turn,
        score: Number(item.score.toFixed(1)),
        source: recallSource,
      })),
      dedupSkipped: recallPool.dedupSkipped,
      totalCandidates: recallPool.totalCandidates,
      source: recallSource,
    };
    const logEntry = buildRecallLogEntry({
      turn,
      mode: config.memoryRecallMode,
      source: recallSource,
      selectionTrace: recallSel.trace,
      candidateTrace: recallPool.trace,
      totalChars: recallSel.totalChars,
    });
    const nextLog = [logEntry, ...(session.meta.recallLog ?? [])].slice(0, 20);
    session.meta.recallLog = nextLog;
  } else if (session.story.turn > 0 && !config.features.memoryRecall) {
    const disabledEntry = buildRecallLogEntry({
      turn,
      mode: config.memoryRecallMode,
      source: "deterministic",
      selectionTrace: [],
      candidateTrace: [{
        id: "recall:disabled",
        kind: "world",
        label: "Contextual Memory Recall disabled",
        chars: 0,
        score: 0,
        status: "skipped",
        reason: "disabled",
      }],
      totalChars: 0,
    });
    session.meta.recallLog = [disabledEntry, ...(session.meta.recallLog ?? [])].slice(0, 20);
  }

  // 2c. Living Offscreen Cast & World Tick (deferred cooldowns, zero extra Decision calls)
  if (
    config.features.worldTick &&
    (genType === "normal" || genType === "regenerate") &&
    session.story.turn > 0
  ) {
    const npcLivesActive = Number(presetVars.npc_lives ?? 0) === 1;
    const tickPlan = planWorldTick({
      story: session.story,
      cooldowns: session.meta.worldTickCooldowns ?? {},
      nextTurn: turn,
      npcLivesActive,
    });
    if (tickPlan.directive && tickPlan.items.length > 0) {
      directiveLines.push(tickPlan.directive);
      proposedWorldTickCooldowns = tickPlan.proposedCooldowns;
      worldTickCount = tickPlan.items.length;
      session.meta.lastWorldTick = {
        turn,
        npcLivesActive: tickPlan.npcLivesActive,
        timeskipTriggered: tickPlan.timeskipTriggered,
        items: tickPlan.items.map(item => ({
          id: item.id,
          kind: item.kind,
          label: item.label,
          summary: item.summary,
        })),
      };
    }
  }

  // 3. Optional surprise nudge (deterministic RNG fallback only when Decision didn't already decide)
  if (
    !surpriseSource &&
    config.features.surpriseRoller &&
    config.ownership.surprise === "managed" &&
    !(canEvaluate && host.decisions?.evaluate)
  ) {
    const presetPct = typeof presetVars.surprise_chance === "number" && Number.isFinite(presetVars.surprise_chance)
      ? Math.max(0, Math.min(1, presetVars.surprise_chance / 100))
      : config.surpriseChance;
    surpriseSource = pickSurpriseSource({ ...config, surpriseChance: presetPct }, input.random);
    if (surpriseSource) {
      directiveLines.push(
        `[Surprise Beat · ${surpriseSource}] ${SURPRISE_PROMPTS[surpriseSource]}`,
      );
    }
  }

  const compactState = buildCompactStateLine(session);
  const blockText = directiveLines.length
    ? ["[Weft Companion Director]", ...(compactState ? [compactState] : []), ...directiveLines].join("\n")
    : "";
  if (blockText) {
    session.meta.lastDirectorBlock = { turn, at: new Date().toISOString(), text: blockText };
  }

  let outgoing = movable.messages as SpindleLlmMessage[];
  let directorMessage: SpindleLlmMessage | null = null;

  if (blockText) {
    // Use the preset's slot in Macro Mode, and also when the placement was never customised
    const { delivery, placement } = config.promptDelivery;
    const untouched =
      placement.role === "system" && placement.position === "post_history" && placement.depth === 0;
    const filled = delivery === "macros" || untouched ? fillDirectorSlot(outgoing, blockText) : null;
    if (filled) {
      outgoing = filled.messages;
      directorMessage = outgoing[filled.index];
    } else if (delivery !== "macros") {
      const insertion = insertDirectorBlock(outgoing, blockText, placement);
      outgoing = insertion.messages as SpindleLlmMessage[];
      if (insertion.inserted && insertion.messageIndex !== null) {
        directorMessage = outgoing[insertion.messageIndex];
      }
    }
  }
  outgoing = stripDirectorSlot(outgoing);
  if (directorMessage && !outgoing.includes(directorMessage)) directorMessage = null;

  let movedMessage: SpindleLlmMessage | null = null;
  const need = neededModules({
    sceneMode,
    sceneConfidence,
    minConfidence: config.thresholds.moduleRoute,
    intimacyProbability,
    intimacyTurnCount: session.meta.intimacyTurnCount,
    recentText: `${userText}\n${latestAssistantText(messages)}`,
  });
  const movedNames = (["intimate", "social"] as const).filter(name => need[name] && movable.modules[name]);
  if (movedNames.length) {
    const before = new Set(outgoing);
    outgoing = insertAfterHistory(outgoing, movedNames.map(name => movable.modules[name]).join("\n\n"));
    movedMessage = outgoing.find(m => !before.has(m)) ?? null;
    injectedModules.push(...movedNames.map(name => `preset_${name}`));
  }

  const breakdown = [
    ...(movedMessage ? [{ messageIndex: outgoing.indexOf(movedMessage), name: "Weft Routed Modules" }] : []),
    ...(directorMessage ? [{ messageIndex: outgoing.indexOf(directorMessage), name: "Weft Companion Director" }] : []),
  ];

  return {
    result: { messages: outgoing, breakdown: breakdown.length ? breakdown : undefined },
    // Macro Mode with no slot in the preset means nothing was placed
    skippedReason: blockText && !directorMessage && config.promptDelivery.delivery === "macros" ? "MACRO_DELIVERY" : null,
    isOoc,
    sceneMode,
    injectedModules,
    proposedCooldowns,
    proposedWorldTickCooldowns,
    consumedDirectorNoteIds,
    recalledCount: recalledItems.length,
    worldTickCount,
    diceRoll,
    surpriseSource,
  };
}

export interface DirectorPromptPreview {
  createdAt: string;
  delivery: "injection" | "macros";
  placement: CompanionConfig["promptDelivery"]["placement"];
  macro: "{{weft_director}}";
  chars: number;
  approxTokens: number;
  text: string;
  notes: string[];
  sections: { name: string; chars: number; conditional: boolean }[];
}

/**
 * Pure, read-only serializer matching the pre-turn director block shape.
 * Never mutates session state, consumes queue notes, rolls dice, or calls AI.
 */
export function buildDirectorPreview(
  session: ChatSessionRecord,
  config: CompanionConfig,
  presetVars: Record<string, string | number> = {},
): DirectorPromptPreview {
  const sections: { name: string; chars: number; conditional: boolean }[] = [];
  const directiveLines: string[] = [];
  const notes: string[] = [];

  const compactState = buildCompactStateLine(session);
  if (compactState) {
    sections.push({ name: "Scene state header", chars: compactState.length, conditional: false });
  }

  if (Array.isArray(session.meta.directorQueue) && session.meta.directorQueue.length > 0) {
    const nextTurn = session.story.turn + 1;
    const eligible = session.meta.directorQueue
      .filter(n => n.status !== "done" && (typeof n.whenTurn !== "number" || nextTurn >= n.whenTurn) && n.text.trim())
      .slice(0, 5);
    if (eligible.length > 0) {
      const allOneShot = eligible.every(n => n.ttl === undefined || n.ttl === 1);
      const header = allOneShot ? "[Director Queue · This Turn Only]" : "[Director Queue]";
      const qBlock = `${header}\n${eligible.map(n => `- ${n.text.trim()}`).join("\n")}`;
      directiveLines.push(qBlock);
      sections.push({ name: `Director Queue (${eligible.length})`, chars: qBlock.length, conditional: false });
    }
  }

  if (config.features.autoCorrect && config.ownership.audits !== "disabled") {
    const pendingFixes = session.auditFlags.filter(f => !f.dismissed && f.suggestedFix);
    if (pendingFixes.length > 0) {
      const fixBlock = `[Auto-Correct]\n- ${pendingFixes.slice(0, 3).map(f => f.suggestedFix).join("\n- ")}`;
      directiveLines.push(fixBlock);
      sections.push({ name: `Auto-Correct hints (${Math.min(3, pendingFixes.length)})`, chars: fixBlock.length, conditional: true });
    }
  }

  if (config.features.memoryRecall && session.story.turn > 0) {
    const recallPool = buildRecallCandidates(session.story, {
      userText: "",
      recentHistoryText: "",
      worldInfoText: "",
      mode: config.memoryRecallMode,
      includeSecrets: config.memoryRecallIncludeSecrets,
      maxCandidates: 8,
    });
    const sel = selectRecallItemsWithTrace(recallPool.items, { maxItems: 5, maxChars: 620 });
    if (sel.picked.length > 0) {
      const rBlock = formatRecallBlock(sel.picked);
      directiveLines.push(rBlock);
      sections.push({ name: `Memory Recall (${sel.picked.length}, ${config.memoryRecallMode})`, chars: rBlock.length, conditional: true });
    } else {
      notes.push("No passive memory recall items matched without current user input.");
    }
  } else if (!config.features.memoryRecall) {
    notes.push("Contextual Memory Recall is disabled.");
  }

  if (config.features.worldTick && session.story.turn > 0) {
    const npcLivesActive = Number(presetVars.npc_lives ?? 0) === 1;
    const tickPlan = planWorldTick({
      story: session.story,
      cooldowns: session.meta.worldTickCooldowns ?? {},
      nextTurn: session.story.turn + 1,
      npcLivesActive,
    });
    if (tickPlan.directive) {
      directiveLines.push(tickPlan.directive);
      sections.push({ name: `World Tick (${tickPlan.items.length})`, chars: tickPlan.directive.length, conditional: true });
    }
  }

  const cast = session.story.cast.characters;
  const extra: [string, string | null][] = [
    ["Who knows what", knowledgeDirective(session.meta.knowledge, cast)],
    ["Character growth", growthDirective(session.meta.growth, cast)],
    ["Story plan beats", planDirective(session.meta.plans)],
    ["NPC intentions", config.features.intentions ? intentionDirective(session.meta.intentions, cast, session.story.turn, false) : null],
    ["Promise threads", promiseDirective(session.meta.promises, cast, session.story.turn)],
  ];
  for (const [name, block] of extra) {
    if (!block) continue;
    directiveLines.push(block);
    sections.push({ name, chars: block.length, conditional: true });
  }

  if (config.features.preTurnDirector && config.decisionProfile !== "deterministic") {
    notes.push("Live turn will also append Decision-routed modules, pacing cues, and optional surprise/interrupt nudges.");
  }
  if (config.promptDelivery.delivery === "macros") {
    notes.push("Macro mode active — add {{weft_director}} once in your preset where you want this block placed.");
  } else if (config.promptDelivery.placement.position === "in_history") {
    notes.push(`Depth ${config.promptDelivery.placement.depth} counts only host-tagged chat history turns.`);
  }

  const text = directiveLines.length > 0 || compactState
    ? [
        "[Weft Companion Director]",
        ...(compactState ? [compactState] : []),
        ...directiveLines,
      ].join("\n")
    : "";

  return {
    createdAt: new Date().toISOString(),
    delivery: config.promptDelivery.delivery,
    placement: { ...config.promptDelivery.placement },
    macro: "{{weft_director}}",
    chars: text.length,
    approxTokens: Math.ceil(text.length / 4),
    text,
    notes,
    sections,
  };
}
