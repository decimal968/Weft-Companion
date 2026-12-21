/**
 * Weft Companion v4
 * Post-turn pipeline:
 * 1. Deterministic parse -> pure StoryMemory reconciliation -> checkpoint -> UI update FIRST.
 * 2. Optional adaptive Decision pass for relationship meter shifts & semantic audits
 *    (never double-counting meters already explicitly reported by Weft).
 */

import {
  evaluateWithBudget,
  readNoulAnswer,
  readScoreAnswer,
} from "../foundation/decisions";

import { parseWeftTurn } from "../parsers/turn";

import {
  evaluateMeterProposal,
  relationshipStage,
  type FallSpeed,
} from "../engine/meters";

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

  session.story = reconciled.state;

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
    session.meta.directorQueue = session.meta.directorQueue.filter(n => !consumedSet.has(n.id));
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
    const observedKeys = new Set(
      (reconciled.changes?.observedMeters ?? []).map(o => `${o.characterId}:${o.meter}`),
    );

    const questions: Record<string, SpindleDecisionQuestion> = {};

    if (
      primaryNpc &&
      (config.ownership.relations === "assisted" || config.ownership.relations === "managed")
    ) {
      if (!observedKeys.has(`${primaryNpc.id}:bond`) && !primaryNpc.locks.bond) {
        questions.bond_shift = {
          type: "score",
          instructions: "How did the trust and emotional bond between the player and focus NPC shift this turn?",
          criteria: ["Strong setback", "No real shift", "Small warmth", "Noticeable trust", "Deep connection"],
        };
      }
      if (!observedKeys.has(`${primaryNpc.id}:spark`) && !primaryNpc.locks.spark) {
        questions.spark_shift = {
          type: "score",
          instructions: "How did the romantic chemistry or tension (Spark) shift this turn?",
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
          instructions: "How did the physical intensity (Heat) shift this turn?",
          criteria: ["Cooling off", "Steady", "Simmering", "Rising fast", "Boiling over"],
        };
      }
      questions.is_milestone = {
        type: "noul",
        instructions: "Does this turn mark a major relationship turning point or milestone with the focus NPC?",
        criteria: {
          true: "This turn marks a major turning point or milestone between the player and the focus character.",
          false: "This is an ordinary incremental scene beat.",
        },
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
        instructions: "Did an NPC speak or act on secret knowledge they could not plausibly have learned?",
        criteria: {
          true: "An NPC spoke or acted on secret knowledge they could not plausibly have learned.",
          false: "NPC knowledge stayed plausible.",
        },
      };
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
    }

    if (Object.keys(questions).length > 0) {
      const started = Date.now();
      try {
        const effectiveUserId = input.userId?.trim() || undefined;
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
            },
            questions,
          },
          { timeoutMs: budgets.postTurnMs },
        );

        const answers = response?.answers ?? {};
        const fallSpeed = readFallSpeed(presetVars);
        const milestoneAns = readNoulAnswer(answers.is_milestone);
        const milestone = Boolean(milestoneAns && milestoneAns.probability >= config.thresholds.milestone);
        const rawScores: string[] = [];

        if (primaryNpc) {
          const liveNpc = session.story.cast.characters.find(c => c.id === primaryNpc.id);
          if (liveNpc) {
            const metersBeforeDecision = snapshotCharacterMeters(session.story);
            for (const [qKey, meter] of [
              ["bond_shift", "bond"],
              ["spark_shift", "spark"],
              ["heat_shift", "heat"],
            ] as const) {
              if (!questions[qKey]) continue;
              const scoreAns = readScoreAnswer(answers[qKey]);
              if (!scoreAns) continue;
              rawScores.push(`${meter[0]}=${scoreAns.score}`);
              // 5-criteria index 0..4 where 1 is neutral; clamp defensively in case provider scales differently.
              const rawDelta = Math.max(-1, Math.min(3, Math.round(scoreAns.score - 1)));
              if (rawDelta === 0) continue;

              const currentMeter = liveNpc.meters[meter];
              const decision = evaluateMeterProposal({
                meter,
                previous: currentMeter,
                turn: nextTurn,
                ownership: config.ownership.relations,
                locked: Boolean(liveNpc.locks[meter]),
                speed: fallSpeed,
                delta: rawDelta,
                milestone,
                explicitReadingThisTurn: observedKeys.has(`${liveNpc.id}:${meter}`),
              });

              if (decision.appliedDelta !== 0 && decision.next !== null) {
                liveNpc.meters[meter] = {
                  ...decision.next,
                  stage: relationshipStage(meter, decision.next.value),
                };
                liveNpc.lastUpdatedTurn = nextTurn;
                metersAdjusted++;
              }
            }
            if (metersAdjusted > 0) {
              const decDeltas = diffCharacterMeters(
                metersBeforeDecision,
                session.story,
                nextTurn,
                "decision",
                { milestoneCharacterIds: milestone ? new Set([liveNpc.id]) : undefined },
              );
              if (decDeltas.length > 0) {
                session.meta.meterHistory = appendMeterHistory(session.meta.meterHistory, decDeltas);
              }
            }
          }
        }

        const auditMap = [
          ["audit_godmode", "godmode", "Possible player agency override"],
          ["audit_omniscience", "omniscience", "Possible NPC omniscience slip"],
          ["audit_address_slip", "address_slip", "Possible form-of-address slip"],
          ["audit_backbone_fold", "backbone_fold", "Possible NPC backbone fold"],
        ] as const;

        for (const [qKey, kind, label] of auditMap) {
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

        appendDecisionLog(session, {
          id: `dec_${Date.now()}_post`,
          at: new Date().toISOString(),
          turn: nextTurn,
          phase: "post",
          model: response?.model ?? null,
          durationMs: Date.now() - started,
          ok: true,
          summary: `meters=${metersAdjusted}, audits=${auditsAdded}${rawScores.length ? ` (${rawScores.join(" ")})` : ""}`,
          errorCode: null,
        });
      } catch (err) {
        appendDecisionLog(session, {
          id: `dec_${Date.now()}_post_err`,
          at: new Date().toISOString(),
          turn: nextTurn,
          phase: "post",
          model: null,
          durationMs: Date.now() - started,
          ok: false,
          summary: "Post-turn Decision skipped",
          errorCode: err instanceof Error ? err.name || "ERROR" : "ERROR",
        });
      }
    }
  }

  return {
    applied: true,
    warnings: reconciled.warnings,
    deterministicTurn: nextTurn,
    auditsAdded,
    metersAdjusted,
  };
}
