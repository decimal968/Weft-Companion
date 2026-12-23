import { knowledgeQuestions, KNOW_CRITERIA } from "../engine/knowledge";
import { recordAiMeters, type AiMeterChange } from "../engine/aiMeters";
/**
 * Weft Companion v4
 * Post-turn pipeline:
 * 1. Deterministic parse -> pure StoryMemory reconciliation -> checkpoint -> UI update FIRST.
 * 2. Optional adaptive Decision pass for relationship meter shifts & semantic audits
 *    (never double-counting meters already explicitly reported by Weft).
 */

import { sanitizeErrorMessage } from "../foundation/common";
import {
  evaluateWithBudget,
  readChoiceAnswer,
  readNoulAnswer,
  readScoreAnswer,
} from "../foundation/decisions";

import { parseWeftTurn } from "../parsers/turn";

import {
  evaluateMeterProposal,
  relationshipStage,
  type FallSpeed,
} from "../engine/meters";

import { sweepProvisionalCast } from "../engine/castHygiene";
import { autoMergeDuplicateCast } from "../engine/castMerge";
import { reconcileStoryTurn } from "../engine/reconcile";

import {
  effectiveDecisionBudgets,
  type CompanionConfig,
} from "../runtime/config";

import type {
  SpindleBackendHost,
  SpindleDecisionQuestion,
} from "../runtime/hostTypes";

import {
  appendAuditFlag,
  appendDecisionLog,
  recordCheckpoint,
  type ChatSessionRecord,
} from "../storage/store";

import {
  appendMeterHistory,
  diffCharacterMeters,
  snapshotCharacterMeters,
} from "./chronicle";
import {
  analyzeProseGuardrails,
  buildAuditFixNote,
  extractVisibleProse,
} from "./guardrails";

export interface PostTurnInput {
  host: SpindleBackendHost;
  session: ChatSessionRecord;
  config: CompanionConfig;
  presetVars: Record<string, string | number>;
  sourceId: string;
  messageId?: string;
  content: string;
  userMessage: string;
  sceneMode?: string | null;
  proposedCooldowns?: Record<string, number>;
  proposedWorldTickCooldowns?: Record<string, number>;
  consumedDirectorNoteIds?: string[];
  worldBookContext?: string | null;
  cortexContext?: string | null;
  userId?: string;
  onImmediateUpdate?: () => void;
}

export interface PostTurnOutcome {
  applied: boolean;
  warnings: string[];
  deterministicTurn: number;
  auditsAdded: number;
  metersAdjusted: number;
}

function readFallSpeed(presetVars: Record<string, string | number>): FallSpeed {
  const raw = String(presetVars.fall_speed ?? "slow").toLowerCase();
  if (raw === "realistic" || raw === "slow" || raw === "moderate" || raw === "fast") {
    return raw;
  }
  return "slow";
}

export async function runPostTurnPipeline(
  input: PostTurnInput,
): Promise<PostTurnOutcome> {
  const { host, session, config, presetVars, sourceId, messageId, content, userMessage } = input;

  if (!config.enabled || !content.trim()) {
    return {
      applied: false,
      warnings: [],
      deterministicTurn: session.story.turn,
      auditsAdded: 0,
      metersAdjusted: 0,
    };
  }

  // Clear one-shot tap after reply arrives
  session.meta.verifiedChoiceTap = null;

  // Phase 1: Deterministic parse & reconcile FIRST
  const previousClockRaw = session.story.world.clock?.raw ?? null;
  const previousProseForAudit = session.meta.lastAssistantProse ?? null;
  const metersBeforeWeft = snapshotCharacterMeters(session.story);
  const parsed = parseWeftTurn(content);
  const nextTurn = session.story.turn + 1;
  const reconciled = reconcileStoryTurn(session.story, parsed, nextTurn, {
    sourceId,
  });

  if (!reconciled.applied) {
    return {
      applied: false,
      warnings: reconciled.warnings,
      deterministicTurn: session.story.turn,
      auditsAdded: 0,
      metersAdjusted: 0,
    };
  }

  session.story = autoMergeDuplicateCast(sweepProvisionalCast(reconciled.state).story).story;

  // Promise lines from the tracker. A regenerated reply replaces what it added before.
  const promiseList = (session.meta.promises ??= []);
  const prefix = `pr_auto_${messageId ?? `t${session.story.turn}`}_`;
  const seenPromises = (session.meta.autoPromises ??= []).filter(k => !k.startsWith(prefix));
  session.meta.promises = promiseList.filter(p => !p.id.startsWith(prefix) || p.done);
  let added = 0;
  for (const m of String(content).matchAll(/<promise>([^<:]{1,60}):\s*([^<]{1,200})<\/promise>/g)) {
    const raw = m[1].trim();
    const person = session.story.cast.characters.find(c => [c.name, ...c.aliases].some(x => x.toLowerCase() === raw.toLowerCase()));
    const who = person?.name ?? raw;
    const text = m[2].trim().slice(0, 160);
    const key = `${who}|${text}`.toLowerCase();
    if (session.meta.promises.length >= 40 || seenPromises.some(k => k.endsWith(`#${key}`))) continue;
    seenPromises.push(`${prefix}#${key}`);
    session.meta.promises.push({ id: `${prefix}${added++}`, who, text, turn: session.story.turn, done: false });
  }
  session.meta.autoPromises = seenPromises.slice(-80);

  // Import each character's tracker secret once, masked. Removed ones are not re-added.
  const seenSecrets = (session.meta.autoSecrets ??= []);
  const ledger = (session.meta.knowledge ??= []);
  for (const c of session.story.cast.characters) {
    const text = c.secret?.trim().slice(0, 300);
    if (!text || seenSecrets.includes(c.id) || ledger.length >= 40) continue;
    seenSecrets.push(c.id);
    if (!ledger.some(s => s.text === text)) ledger.push({ id: `sec_auto_${c.id}`, text, states: { [c.name]: "knows" }, hidden: true });
  }

  session.meta.rollback = null;

  // Suggestions from a replaced version of this reply no longer apply
  session.meta.knowSuggestions = (session.meta.knowSuggestions ?? []).filter(k => k.messageId !== messageId);

  // Flags at or after this turn belong to a reply that has been replaced
  session.auditFlags = session.auditFlags.filter(f => f.turn < nextTurn);

  // Record explicit Weft relationship meter deltas
  const weftDeltas = diffCharacterMeters(metersBeforeWeft, session.story, nextTurn, "weft");
  if (weftDeltas.length > 0) {
    session.meta.meterHistory = appendMeterHistory(session.meta.meterHistory, weftDeltas);
  }

  // Commit deferred module cooldowns, consume one-shot director notes, and update slow-burn counter
  if (input.proposedCooldowns) {
    for (const [modId, usedTurn] of Object.entries(input.proposedCooldowns)) {
      session.meta.moduleCooldowns[modId] = usedTurn;
    }
  }
  if (input.proposedWorldTickCooldowns) {
    if (!session.meta.worldTickCooldowns || typeof session.meta.worldTickCooldowns !== "object") {
      session.meta.worldTickCooldowns = {};
    }
    for (const [tickKey, usedTurn] of Object.entries(input.proposedWorldTickCooldowns)) {
      session.meta.worldTickCooldowns[tickKey] = usedTurn;
    }
  }
  if (
    input.consumedDirectorNoteIds &&
    input.consumedDirectorNoteIds.length > 0 &&
    Array.isArray(session.meta.directorQueue)
  ) {
    const consumedSet = new Set(input.consumedDirectorNoteIds);
    const nextQueue: typeof session.meta.directorQueue = [];
    for (const note of session.meta.directorQueue) {
      if (!consumedSet.has(note.id)) {
        nextQueue.push(note);
        continue;
      }
      // Sticky note (ttl === 0) stays armed until cleared
      if (note.ttl === 0) {
        nextQueue.push({ ...note, status: "armed" });
        continue;
      }
      if (messageId && note.lastUsedMessageId === messageId) {
        nextQueue.push(note);
        continue;
      }
      const remaining = (typeof note.remainingTurns === "number" ? note.remainingTurns : (note.ttl ?? 1)) - 1;
      if (remaining > 0) {
        nextQueue.push({ ...note, status: "armed", remainingTurns: remaining, lastUsedMessageId: messageId });
      }
      // remaining <= 0 => completed & removed
    }
    session.meta.directorQueue = nextQueue;
  }
  if (input.sceneMode === "intimate") {
    session.meta.intimacyTurnCount = (session.meta.intimacyTurnCount ?? 0) + 1;
  } else if (input.sceneMode && input.sceneMode !== "dialogue") {
    session.meta.intimacyTurnCount = 0;
  }

  // Record deterministic audits (dice arithmetic + RPG formula + clock + prose guardrails)
  let auditsAdded = 0;
  for (const roll of parsed.rpg.dice) {
    if (roll.arithmeticValid === false) {
      const msg = `${roll.who ?? "Roll"}: ${roll.roll ?? "?"} + ${roll.modifier ?? "?"} != ${roll.total ?? "?"}`;
      appendAuditFlag(session, {
        id: `aud_${nextTurn}_dice_${auditsAdded}`,
        turn: nextTurn,
        kind: "dice_arithmetic",
        message: msg,
        confidence: 1,
        dismissed: false,
        suggestedFix: buildAuditFixNote({ kind: "dice_arithmetic", message: msg, suggestedFix: null }),
      });
      auditsAdded++;
    }
  }
  for (const disc of session.story.rpg.formulaDiscrepancies) {
    const msg = `${disc.resource.toUpperCase()} max reported ${disc.reported}, expected ${disc.expected}`;
    appendAuditFlag(session, {
      id: `aud_${nextTurn}_formula_${disc.resource}`,
      turn: nextTurn,
      kind: "formula",
      message: msg,
      confidence: 1,
      dismissed: false,
      suggestedFix: buildAuditFixNote({ kind: "formula", message: msg, suggestedFix: null }),
    });
    auditsAdded++;
  }
  if (config.features.clockValidator && reconciled.warnings.includes("CLOCK_MOVED_BACKWARD")) {
    const clockMsg = previousClockRaw
      ? `Scene clock moved backward from ${previousClockRaw}.`
      : "Scene clock moved backward relative to the previous turn.";
    appendAuditFlag(session, {
      id: `aud_${nextTurn}_clock_back`,
      turn: nextTurn,
      kind: "clock",
      message: clockMsg,
      confidence: 1,
      dismissed: false,
      suggestedFix: buildAuditFixNote(
        { kind: "clock", message: clockMsg, suggestedFix: null },
        { expectedClock: previousClockRaw },
      ),
    });
    auditsAdded++;
  }
  if (config.features.slopTelemetry) {
    const analysis = analyzeProseGuardrails({
      content,
      previousProse: session.meta.lastAssistantProse ?? null,
      replyLengthKey: String(presetVars.reply_length ?? "off"),
      antiSlopLevel: String(presetVars.anti_slop ?? ""),
      checkLength: config.features.lengthGuardrail !== false,
    });
    for (const finding of analysis.findings) {
      appendAuditFlag(session, {
        id: `aud_${nextTurn}_slop_${finding.code}`,
        turn: nextTurn,
        kind: "slop",
        message: finding.message,
        confidence: null,
        dismissed: false,
        excerpt: finding.excerpt,
        suggestedFix: finding.suggestedFix,
      });
      auditsAdded++;
    }
    session.meta.lastAssistantProse = analysis.prose.slice(0, 1200) || null;
  } else {
    session.meta.lastAssistantProse = extractVisibleProse(content).slice(0, 1200) || null;
  }

  if (messageId) {
    recordCheckpoint(session, messageId, session.story);
  }

  // Notify UI immediately before optional async Decision pass
  input.onImmediateUpdate?.();

  // Phase 2: Optional adaptive Decision pass for meters & semantic audits
  const budgets = effectiveDecisionBudgets(config);
  const canEvaluate =
    budgets.enablePost &&
    Boolean(host.decisions?.evaluate) &&
    (config.ownership.relations === "assisted" || config.ownership.relations === "managed" || budgets.enableAudits);

  let metersAdjusted = 0;

  if (canEvaluate && host.decisions?.evaluate) {
    const present = session.story.cast.characters.filter(c => c.presence === "present");
    const primaryNpc = present[0] ?? null;
    const secondaryNpc = present[1] ?? null;
    const observedKeys = new Set(
      (reconciled.changes?.observedMeters ?? []).map(o => `${o.characterId}:${o.meter}`),
    );
    const relationsActive =
      config.ownership.relations === "assisted" || config.ownership.relations === "managed";

    const questions: Record<string, SpindleDecisionQuestion> = {};

    if (primaryNpc && relationsActive) {
      if (!observedKeys.has(`${primaryNpc.id}:bond`) && !primaryNpc.locks.bond) {
        questions.bond_shift = {
          type: "score",
          instructions: `How did trust and emotional bond with ${primaryNpc.name} shift this turn?`,
          criteria: ["Strong setback", "No real shift", "Small warmth", "Noticeable trust", "Deep connection"],
        };
      }
      if (!observedKeys.has(`${primaryNpc.id}:spark`) && !primaryNpc.locks.spark) {
        questions.spark_shift = {
          type: "score",
          instructions: `How did romantic chemistry or tension (Spark) with ${primaryNpc.name} shift this turn?`,
          criteria: ["Cold", "No spark shift", "Slight tension", "Clear pull", "Charged"],
        };
      }
      if (
        (input.sceneMode === "intimate" || primaryNpc.meters.heat !== null) &&
        !observedKeys.has(`${primaryNpc.id}:heat`) &&
        !primaryNpc.locks.heat
      ) {
        questions.heat_shift = {
          type: "score",
          instructions: `How did physical intensity (Heat) with ${primaryNpc.name} shift this turn?`,
          criteria: ["Cooling off", "Steady", "Simmering", "Rising fast", "Boiling over"],
        };
      }
      questions.is_milestone = {
        type: "noul",
        instructions: `Does this turn mark a major relationship turning point or milestone with ${primaryNpc.name}?`,
        criteria: {
          true: "This turn marks a major turning point or milestone between the player and the focus character.",
          false: "This is an ordinary incremental scene beat.",
        },
      };
    }

    if (secondaryNpc && relationsActive) {
      if (!observedKeys.has(`${secondaryNpc.id}:bond`) && !secondaryNpc.locks.bond) {
        questions.npc2_bond_shift = {
          type: "score",
          instructions: `How did trust and bond with ${secondaryNpc.name} shift this turn?`,
          criteria: ["Strong setback", "No real shift", "Small warmth", "Noticeable trust", "Deep connection"],
        };
      }
      if (!observedKeys.has(`${secondaryNpc.id}:spark`) && !secondaryNpc.locks.spark) {
        questions.npc2_spark_shift = {
          type: "score",
          instructions: `How did chemistry or tension (Spark) with ${secondaryNpc.name} shift this turn?`,
          criteria: ["Cold", "No spark shift", "Slight tension", "Clear pull", "Charged"],
        };
      }
    }

    const payoffKeyMap = new Map<string, string>();
    const activeTimersForCheck = session.story.world.timers.filter(t => t.status === "active").slice(0, 2);
    const activeSeedsForCheck = session.story.world.seeds.filter(s => s.status === "active").slice(0, 2);
    if (activeTimersForCheck.length > 0 || activeSeedsForCheck.length > 0) {
      const criteria: Record<string, string> = {
        none: "No active timer or plot seed resolved or paid off in this turn.",
      };
      activeTimersForCheck.forEach((t, i) => {
        const key = `t${i + 1}`;
        payoffKeyMap.set(key, `timer:${t.label}`);
        criteria[key] = `Timer resolved: ${t.label}`.slice(0, 80);
      });
      activeSeedsForCheck.forEach((s, i) => {
        const key = `s${i + 1}`;
        payoffKeyMap.set(key, `seed:${s.label}`);
        criteria[key] = `Seed paid off: ${s.label}`.slice(0, 80);
      });
      questions.timer_paid_off = {
        type: "choice",
        instructions: "Did any active plot timer or narrative seed clearly resolve or pay off in this reply?",
        criteria,
      };
    }

    if (budgets.enableAudits) {
      questions.audit_godmode = {
        type: "noul",
        instructions: "Did the assistant invent unprompted dialogue, choices, or internal decisions for the player?",
        criteria: {
          true: "The assistant invented unprompted dialogue, choices, or internal decisions for the player.",
          false: "The assistant respected player agency.",
        },
      };
      questions.audit_omniscience = {
        type: "noul",
        instructions: "Did an NPC speak or act on any unrevealed secret or knowledge they could not plausibly have learned?",
        criteria: {
          true: "An NPC spoke or acted on secret knowledge they could not plausibly have learned.",
          false: "NPC knowledge stayed plausible.",
        },
      };
      const secretsFromPlayer = (session.meta.knowledge ?? []).filter(s => s.states["{{user}}"] !== "knows").slice(0, 5);
      if (secretsFromPlayer.length) {
        questions.audit_secret_blurt = {
          type: "noul",
          instructions: `The player does not know these secrets: ${secretsFromPlayer.map(s => `"${s.text.slice(0, 140)}"`).join("; ")}. Did this reply plainly reveal one to the player with no story reason? Hints and foreshadowing do not count.`,
          criteria: {
            true: "A secret was blurted out plainly with no story reason.",
            false: "Nothing revealed, only hinted, or the reveal was earned.",
          },
        };
      }
      questions.audit_address_slip = {
        type: "noul",
        instructions: "Did a character use an inconsistent or prematurely intimate name or honorific?",
        criteria: {
          true: "A character used an inconsistent or prematurely intimate name/honorific.",
          false: "Forms of address stayed consistent.",
        },
      };
      questions.audit_backbone_fold = {
        type: "noul",
        instructions: "Did a stubborn or guarded NPC fold unrealistically fast to please the player?",
        criteria: {
          true: "A stubborn or guarded NPC folded unrealistically fast to please the player.",
          false: "NPC temperament stayed grounded.",
        },
      };
      if (previousProseForAudit) {
        questions.audit_semantic_loop = {
          type: "noul",
          instructions: "Does this reply mostly rephrase, repeat, or loop the same beats/emotions as previousProseTail instead of moving forward?",
          criteria: {
            true: "This reply semantically loops or rephrases the previous turn without advancing the scene.",
            false: "This reply moves the scene forward with fresh beats.",
          },
        };
      }
    }

    const knowAsks = messageId ? knowledgeQuestions(session.meta.knowledge, session.story.cast.characters) : [];
    for (const ask of knowAsks) {
      questions[ask.key] = { type: "choice", instructions: ask.instructions, criteria: KNOW_CRITERIA };
    }

    if (Object.keys(questions).length > 0) {
      let postRetries = 0;
      const started = Date.now();
      try {
        const effectiveUserId = input.userId?.trim() || undefined;
        const unrevealedSecrets = session.story.cast.characters
          .filter(c => c.secret && c.secret.trim())
          .slice(0, 5)
          .map(c => ({ npc: c.name, secret: c.secret!.slice(0, 140) }));

        const response = await evaluateWithBudget(
          (req, opts) => host.decisions!.evaluate(req, opts),
          {
            ...(effectiveUserId ? { userId: effectiveUserId } : {}),
            connection_id: config.decisionConnectionId || undefined,
            model: config.decisionModel || undefined,
            state: {
              playerInput: userMessage.slice(0, 800),
              assistantTail: content.slice(-2400),
              focusNpc: primaryNpc?.name ?? null,
              presentCast: present.slice(0, 3).map(c => ({
                name: c.name,
                mood: c.mood,
                role: c.roles[0] ?? null,
                addresses: c.addresses.slice(0, 2).map(a => `${a.speaker}->${a.term}`),
                bond: c.meters.bond?.value ?? null,
                spark: c.meters.spark?.value ?? null,
              })),
              unrevealedSecrets,
              ...(previousProseForAudit ? { previousProseTail: previousProseForAudit.slice(-500) } : {}),
              activeTimers: activeTimersForCheck.map(t => t.label),
              activeSeeds: activeSeedsForCheck.map(s => s.label),
              ...(config.worldBookContext.enabled &&
              config.worldBookContext.feedPostTurn &&
              input.worldBookContext
                ? { worldBookContext: input.worldBookContext }
                : {}),
              ...(config.cortexMemory?.enabled && input.cortexContext
                ? { cortexContext: input.cortexContext }
                : {}),
            },
            questions,
          },
          {
            timeoutMs: budgets.postTurnMs,
            maxRetries: 1,
            retryDelayMs: 400,
            retryOnTimeout: true,
            onRetry: attempt => {
              postRetries = attempt;
            },
          },
        );

        const answers = response?.answers ?? {};
        const fallSpeed = readFallSpeed(presetVars);
        const milestoneAns = readNoulAnswer(answers.is_milestone);
        const milestone = Boolean(milestoneAns && milestoneAns.probability >= config.thresholds.milestone);
        const rawScores: string[] = [];

        const aiChanges: AiMeterChange[] = [];

        const applyNpcScores = (
          npc: typeof primaryNpc,
          mapping: readonly [string, "bond" | "spark" | "heat"][],
          allowMilestone: boolean,
        ) => {
          if (!npc) return;
          const liveNpc = session.story.cast.characters.find(c => c.id === npc.id);
          if (!liveNpc) return;
          const beforeSnap = snapshotCharacterMeters(session.story);
          let localAdjusted = 0;
          for (const [qKey, meter] of mapping) {
            if (!questions[qKey]) continue;
            const scoreAns = readScoreAnswer(answers[qKey]);
            if (!scoreAns) continue;
            rawScores.push(`${npc.name[0]}${meter[0]}=${scoreAns.score}`);
            const rawDelta = Math.max(-1, Math.min(3, Math.round(scoreAns.score - 1)));
            if (rawDelta === 0) continue;

            const decision = evaluateMeterProposal({
              meter,
              previous: liveNpc.meters[meter],
              turn: nextTurn,
              ownership: config.ownership.relations,
              locked: Boolean(liveNpc.locks[meter]),
              speed: fallSpeed,
              delta: rawDelta,
              milestone: allowMilestone && milestone,
              explicitReadingThisTurn: observedKeys.has(`${liveNpc.id}:${meter}`),
            });

            if (decision.appliedDelta !== 0 && decision.next !== null) {
              liveNpc.meters[meter] = {
                ...decision.next,
                stage: relationshipStage(meter, decision.next.value),
              };
              liveNpc.lastUpdatedTurn = nextTurn;
              aiChanges.push({ name: liveNpc.name, meter, delta: decision.appliedDelta, state: { ...liveNpc.meters[meter]! } });
              metersAdjusted++;
              localAdjusted++;
            }
          }
          if (localAdjusted > 0) {
            const decDeltas = diffCharacterMeters(
              beforeSnap,
              session.story,
              nextTurn,
              "decision",
              { milestoneCharacterIds: allowMilestone && milestone ? new Set([liveNpc.id]) : undefined },
            );
            if (decDeltas.length > 0) {
              session.meta.meterHistory = appendMeterHistory(session.meta.meterHistory, decDeltas);
            }
          }
        };

        applyNpcScores(
          primaryNpc,
          [
            ["bond_shift", "bond"],
            ["spark_shift", "spark"],
            ["heat_shift", "heat"],
          ],
          true,
        );
        applyNpcScores(
          secondaryNpc,
          [
            ["npc2_bond_shift", "bond"],
            ["npc2_spark_shift", "spark"],
          ],
          false,
        );

        if (messageId) recordAiMeters((session.meta.aiMeters ??= {}), messageId, content, aiChanges);

        for (const ask of knowAsks) {
          const found = readChoiceAnswer(answers[ask.key], ["no", "suspects", "knows"]);
          if (!found || found.confidence < 0.7) continue;
          const state: "knows" | "suspects" | null = found.choice === "knows" ? "knows" : found.choice === "suspects" && !ask.current ? "suspects" : null;
          if (!state || !messageId) continue;
          const others: NonNullable<typeof session.meta.knowSuggestions> = (session.meta.knowSuggestions ?? []).filter(k => !(k.secretId === ask.secretId && k.name === ask.name));
          session.meta.knowSuggestions = [
            ...others,
            { id: `ks_${messageId}_${ask.key}`, secretId: ask.secretId, name: ask.name, state, messageId } as const,
          ].slice(-10);
        }

        let paidOffLabel: string | null = null;
        if (payoffKeyMap.size > 0 && answers.timer_paid_off) {
          const payAns = readChoiceAnswer(answers.timer_paid_off, ["none", ...payoffKeyMap.keys()]);
          if (payAns && payAns.choice !== "none" && payAns.confidence >= 0.8) {
            paidOffLabel = payoffKeyMap.get(payAns.choice) ?? null;
          }
        }

        const auditMap = [
          ["audit_godmode", "godmode", "Possible player agency override"],
          ["audit_omniscience", "omniscience", "Possible NPC omniscience slip"],
          ["audit_secret_blurt", "secret_blurt", "Possible secret blurted out"],
          ["audit_address_slip", "address_slip", "Possible form-of-address slip"],
          ["audit_backbone_fold", "backbone_fold", "Possible NPC backbone fold"],
          ["audit_semantic_loop", "semantic_loop", "Possible paraphrased loop / stalled beat"],
        ] as const;

        for (const [qKey, kind, label] of auditMap) {
          if (!questions[qKey]) continue;
          const ans = readNoulAnswer(answers[qKey]);
          if (ans && ans.probability >= config.thresholds.auditFlag) {
            appendAuditFlag(session, {
              id: `aud_${nextTurn}_${kind}`,
              turn: nextTurn,
              kind,
              message: label,
              confidence: Number(ans.probability.toFixed(2)),
              dismissed: false,
              suggestedFix: buildAuditFixNote({ kind, message: label, suggestedFix: null }),
            });
            auditsAdded++;
          }
        }

        session.meta.lastError = null;
        appendDecisionLog(session, {
          id: `dec_${Date.now()}_post`,
          at: new Date().toISOString(),
          turn: nextTurn,
          phase: "post",
          model: response?.model ?? null,
          durationMs: Date.now() - started,
          ok: true,
          summary: `meters=${metersAdjusted}, audits=${auditsAdded}${rawScores.length ? ` (${rawScores.join(" ")})` : ""}${paidOffLabel ? `, payoff=${paidOffLabel}` : ""}${postRetries > 0 ? `, retry=${postRetries}` : ""}`,
          errorCode: null,
        });
      } catch (err) {
        const code = err instanceof Error ? err.name || "ERROR" : "ERROR";
        const reason = sanitizeErrorMessage(err);
        session.meta.lastError = `Post-turn Decision (${code}): ${reason}`;
        appendDecisionLog(session, {
          id: `dec_${Date.now()}_post_err`,
          at: new Date().toISOString(),
          turn: nextTurn,
          phase: "post",
          model: null,
          durationMs: Date.now() - started,
          ok: false,
          summary: `Post-turn failed${postRetries > 0 ? ` (after ${postRetries} retry)` : ""}: ${reason}`,
          errorCode: code,
        });
      }
    }
  }

  if (messageId) {
    recordCheckpoint(session, messageId, session.story);
  }

  return {
    applied: true,
    warnings: reconciled.warnings,
    deterministicTurn: nextTurn,
    auditsAdded,
    metersAdjusted,
  };
}
