import type { SpindleBackendAPI } from '../shared/spindle';
import type { AuditFlag, EndingType, StoryArc } from '../shared/types';
import {
  buildCompactDecisionContext,
  buildPostTurnQuestions,
  readChoice,
  readNoulProb,
  readScore,
  runDecisionBatch
} from './decisions';
import {
  clampMeter,
  computeClampedMeterDelta,
  computeTelemetry,
  parseSceneClock,
  scrapeWeftTags,
  validateClockProgression
} from './deterministic';
import type { WeftStore } from './store';

/**
 * Runs asynchronously after the assistant reply finishes streaming (zero perceived reading latency).
 * Updates deterministic codex/clock/telemetry first, then runs the batched post-turn Decision Model.
 */
export async function handlePostTurn(
  spindle: SpindleBackendAPI,
  store: WeftStore,
  payload: { chatId?: string; messageId?: string; content?: string; userMessage?: string; userId?: string }
): Promise<void> {
  const config = store.getConfig();
  if (!config.enabled) return;

  const content = payload.content ?? '';
  if (!content.trim()) return;

  const chatId = payload.chatId ?? 'default';
  const state = await store.getChatState(chatId);
  state.turnCount += 1;

  // 1. Deterministic clock validation & XML tag scraping
  let clockWarning: string | undefined;
  if (config.features.clockValidator) {
    const parsedClock = parseSceneClock(content);
    const check = validateClockProgression(state.clock, parsedClock);
    state.clock = check.resolved;
    clockWarning = check.warning;
  }
  scrapeWeftTags(content, state);

  // 2. Deterministic word/paragraph/slop telemetry
  const telemetry = computeTelemetry(content, state, payload.messageId, clockWarning);
  state.lastTelemetry = telemetry;

  await store.saveChatState(state);
  spindle.sendToFrontend({ type: 'state_updated', chatId, state }, payload.userId);

  // 3. Async Post-Turn Decision Model batch (meters + arc + semantic guardrail audit)
  if (!config.features.postTurnStateEngine && !config.features.semanticAuditor) return;

  const relationsMap: Record<string, string> = {};
  for (const npc of Object.values(state.npcs)) {
    relationsMap[npc.name] = `${npc.role} (address: ${npc.address})`;
  }

  const post = await runDecisionBatch(
    spindle,
    config,
    {
      userMessage: payload.userMessage ?? '',
      assistantReply: content.slice(0, 3500),
      relationsMap,
      ...buildCompactDecisionContext(state)
    },
    buildPostTurnQuestions()
  );

  if (!post) return;

  if (config.features.postTurnStateEngine) {
    const isMilestone = readNoulProb(post, 'is_milestone') >= config.thresholds.milestone;
    const dBond = computeClampedMeterDelta(readScore(post, 'bond_shift'), state.weftVars.fall_speed, isMilestone);
    const dSpark = computeClampedMeterDelta(readScore(post, 'spark_shift'), state.weftVars.fall_speed, isMilestone);
    const dHeat = computeClampedMeterDelta(readScore(post, 'heat_shift'), state.weftVars.fall_speed, isMilestone);

    for (const npc of Object.values(state.npcs)) {
      if (!npc.present) continue;
      npc.bond = clampMeter(npc.bond + dBond);
      npc.spark = clampMeter(npc.spark + dSpark);
      npc.heat = clampMeter(npc.heat + dHeat);
      npc.lastUpdatedTurn = state.turnCount;
    }

    const ending = readChoice(post, 'ending_type');
    if (ending.choice && ending.confidence >= 0.55) {
      state.recentEndings = [...state.recentEndings.slice(-7), ending.choice as EndingType];
    }

    const arc = readChoice(post, 'story_arc');
    if (arc.choice && arc.confidence >= 0.6) {
      state.arc = arc.choice as StoryArc;
    }
  }

  if (config.features.semanticAuditor) {
    const checks: Array<{ key: string; code: AuditFlag['code']; label: string; detail: string }> = [
      {
        key: 'audit_godmode',
        code: 'godmode',
        label: 'User Control / Godmode Risk',
        detail: 'Reply may have spoken, acted, or decided on behalf of your character.'
      },
      {
        key: 'audit_omniscience',
        code: 'omniscience',
        label: 'Anti-Omniscience Leak',
        detail: 'An NPC may have reacted to private thoughts or offscreen facts.'
      },
      {
        key: 'audit_address_slip',
        code: 'address_slip',
        label: 'Form of Address Slip',
        detail: 'An NPC used an address form inconsistent with your Relations ledger.'
      },
      {
        key: 'audit_backbone_fold',
        code: 'backbone_fold',
        label: 'Backbone Fold Warning',
        detail: 'Character may have conceded or forgiven too fast for their backbone setting.'
      }
    ];

    for (const chk of checks) {
      const prob = readNoulProb(post, chk.key);
      if (prob >= config.thresholds.auditFlag) {
        telemetry.auditFlags.push({
          code: chk.code,
          label: chk.label,
          confidence: Number(prob.toFixed(2)),
          detail: chk.detail
        });
      }
    }
  }

  state.lastTelemetry = telemetry;
  await store.saveChatState(state);
  spindle.sendToFrontend({ type: 'state_updated', chatId, state }, payload.userId);
}
