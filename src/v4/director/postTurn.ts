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

export interface PostTurnInput {
  host: SpindleBackendHost;
  session: ChatSessionRecord;
  config: CompanionConfig;
  presetVars: Record<string, string | number>;
  sourceId: string;
  messageId?: string;
  content: string;
  userMessage: string;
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

  // Record deterministic audits (dice arithmetic + RPG formula checks)
  let auditsAdded = 0;
  for (const roll of parsed.rpg.dice) {
    if (roll.arithmeticValid === false) {
      appendAuditFlag(session, {
        id: `aud_${nextTurn}_dice_${auditsAdded}`,
        turn: nextTurn,
        kind: "dice_arithmetic",
        message: `${roll.who ?? "Roll"}: ${roll.roll ?? "?"} + ${roll.modifier ?? "?"} != ${roll.total ?? "?"}`,
        confidence: 1,
        dismissed: false,
      });
      auditsAdded++;
    }
  }
  for (const disc of session.story.rpg.formulaDiscrepancies) {
    appendAuditFlag(session, {
      id: `aud_${nextTurn}_formula_${disc.resource}`,
      turn: nextTurn,
      kind: "formula",
      message: `${disc.resource.toUpperCase()} max reported ${disc.reported}, expected ${disc.expected}`,
      confidence: 1,
      dismissed: false,
    });
    auditsAdded++;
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
          criteria: ["Strong setback", "No real shift", "Small warmth", "Noticeable trust", "Deep connection"],
        };
      }
      if (!observedKeys.has(`${primaryNpc.id}:spark`) && !primaryNpc.locks.spark) {
        questions.spark_shift = {
          type: "score",
          criteria: ["Cold", "No spark shift", "Slight tension", "Clear pull", "Charged"],
        };
      }
      questions.is_milestone = {
        type: "noul",
        criteria: {
          true: "This turn marks a major turning point or milestone between the player and the focus character.",
          false: "This is an ordinary incremental scene beat.",
        },
      };
    }

    if (budgets.enableAudits) {
      questions.audit_godmode = {
        type: "noul",
        criteria: {
          true: "The assistant invented unprompted dialogue, choices, or internal decisions for the player.",
          false: "The assistant respected player agency.",
        },
      };
      questions.audit_omniscience = {
        type: "noul",
        criteria: {
          true: "An NPC spoke or acted on secret knowledge they could not plausibly have learned.",
          false: "NPC knowledge stayed plausible.",
        },
      };
      questions.audit_address_slip = {
        type: "noul",
        criteria: {
          true: "A character used an inconsistent or prematurely intimate name/honorific.",
          false: "Forms of address stayed consistent.",
        },
      };
      questions.audit_backbone_fold = {
        type: "noul",
        criteria: {
          true: "A stubborn or guarded NPC folded unrealistically fast to please the player.",
          false: "NPC temperament stayed grounded.",
        },
      };
    }

    if (Object.keys(questions).length > 0) {
      const started = Date.now();
      try {
        const response = await evaluateWithBudget(
          (req, opts) => host.decisions!.evaluate(req, opts),
          {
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

        if (primaryNpc) {
          for (const [qKey, meter] of [
            ["bond_shift", "bond"],
            ["spark_shift", "spark"],
          ] as const) {
            if (!questions[qKey]) continue;
            const scoreAns = readScoreAnswer(answers[qKey]);
            if (!scoreAns) continue;
            const rawDelta = Math.round(scoreAns.score - 1);
            if (rawDelta === 0) continue;

            const currentMeter = primaryNpc.meters[meter];
            const decision = evaluateMeterProposal({
              meter,
              previous: currentMeter,
              turn: nextTurn,
              ownership: config.ownership.relations,
              locked: Boolean(primaryNpc.locks[meter]),
              speed: fallSpeed,
              delta: rawDelta,
              milestone,
              explicitReadingThisTurn: observedKeys.has(`${primaryNpc.id}:${meter}`),
            });

            if (decision.appliedDelta !== 0 && decision.next !== null) {
              primaryNpc.meters[meter] = {
                ...decision.next,
                stage: relationshipStage(meter, decision.next.value),
              };
              primaryNpc.lastUpdatedTurn = nextTurn;
              metersAdjusted++;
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
          summary: `meters=${metersAdjusted}, audits=${auditsAdded}`,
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
