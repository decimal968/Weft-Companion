import { STATE_CAPS } from '../shared/constants';
import type { SpindleBackendAPI } from '../shared/spindle';
import type { AuditFlag, ChatState, EndingType, StoryArc } from '../shared/types';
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
  detectEnding,
  extractProse,
  healWeftXml,
  parseSceneClock,
  scrapeWeftTags,
  validateClockProgression
} from './deterministic';
import type { WeftStore } from './store';

/** Everything a processed reply can change. Used to undo a reply before re-processing a swipe/regenerate of it. */
const SNAPSHOT_KEYS = [
  'turnCount',
  'intimacyTurnCount',
  'consecutiveLengthOvershoots',
  'clock',
  'place',
  'weather',
  'arc',
  'phase',
  'recentEndings',
  'npcs',
  'timers',
  'timeskips',
  'items',
  'lore',
  'props',
  'lastChoices',
  'statusWindow',
  'lastTelemetry'
] as const satisfies ReadonlyArray<keyof ChatState>;

function takeSnapshot(state: ChatState): string {
  const slice: Record<string, unknown> = {};
  for (const k of SNAPSHOT_KEYS) slice[k] = state[k];
  return JSON.stringify(slice);
}

function restoreSnapshot(state: ChatState, data: string): void {
  Object.assign(state, JSON.parse(data));
}

/** Per-chat counter so a slow Decision result can tell it has been superseded by a newer reply. */
const postSeq = new Map<string, number>();

export async function handlePostTurn(
  spindle: SpindleBackendAPI,
  store: WeftStore,
  payload: { chatId?: string; messageId?: string; content?: string; userMessage?: string; userId?: string }
): Promise<void> {
  await store.ready;
  const config = store.getConfig();
  if (!config.enabled) return;

  const content = payload.content ?? '';
  if (!content.trim()) return;

  const chatId = payload.chatId ?? 'default';
  const state = await store.getChatState(chatId);
  const mySeq = (postSeq.get(chatId) ?? 0) + 1;
  postSeq.set(chatId, mySeq);

  // Swipe / regenerate / continue of the message we already processed: undo it first so meters,
  // turn count and codex don't double-apply.
  if (payload.messageId && state.turnSnapshot?.messageId === payload.messageId) {
    restoreSnapshot(state, state.turnSnapshot.data);
  }
  state.turnSnapshot = payload.messageId ? { messageId: payload.messageId, data: takeSnapshot(state) } : undefined;

  state.turnCount += 1;

  // 1. Deterministic clock validation & full XML tag scraping (on the healed text)
  const healed = healWeftXml(content).text;
  let clockWarning: string | undefined;
  if (config.features.clockValidator) {
    const parsedClock = parseSceneClock(healed);
    const check = validateClockProgression(state.clock, parsedClock);
    state.clock = check.resolved;
    clockWarning = check.warning;
  }
  scrapeWeftTags(healed, state);

  // 2. Deterministic word/paragraph/slop telemetry + question-ending tracking (works with no Decision model)
  const telemetry = computeTelemetry(content, state, payload.messageId, clockWarning);
  state.lastTelemetry = telemetry;
  const detectedEnding = detectEnding(extractProse(healed));
  if (detectedEnding) state.recentEndings = [...state.recentEndings.slice(-7), detectedEnding];

  await store.saveChatState(state);
  spindle.sendToFrontend({ type: 'state_updated', chatId, state }, payload.userId);

  // 3. Async Post-Turn Decision Model batch
  if (!config.features.postTurnStateEngine && !config.features.semanticAuditor) return;

  const presentNpcs = Object.values(state.npcs)
    .filter((n) => n.present)
    .slice(0, 6);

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
    buildPostTurnQuestions(presentNpcs.map((n) => n.name)),
    undefined,
    30000
  );

  if (!post) return;

  // A newer reply (swipe/continue/next turn) was processed while the model was thinking: drop this stale result.
  if (postSeq.get(chatId) !== mySeq) return;

  let meterDeltas: { bond: number; spark: number; heat: number; milestone: boolean; focus?: string } | undefined;

  if (config.features.postTurnStateEngine) {
    const isMilestone = readNoulProb(post, 'is_milestone') >= config.thresholds.milestone;
    const dBond = computeClampedMeterDelta(readScore(post, 'bond_shift'), state.weftVars.fall_speed, isMilestone);
    const dSpark = computeClampedMeterDelta(readScore(post, 'spark_shift'), state.weftVars.fall_speed, isMilestone);
    const dHeat = computeClampedMeterDelta(readScore(post, 'heat_shift'), state.weftVars.fall_speed, isMilestone);

    // Shifts go to the character the exchange was about, not to everyone standing in the room.
    let targets = presentNpcs;
    let focusName: string | undefined;
    if (presentNpcs.length > 1) {
      const focus = readChoice(post, 'focus_npc');
      const hit = presentNpcs.find((n) => n.name === focus.choice);
      targets = hit && focus.confidence >= 0.5 ? [hit] : [];
      focusName = hit && focus.confidence >= 0.5 ? hit.name : undefined;
    } else if (presentNpcs.length === 1) {
      focusName = presentNpcs[0].name;
    }

    meterDeltas = { bond: dBond, spark: dSpark, heat: dHeat, milestone: isMilestone, focus: focusName };

    for (const npc of targets) {
      npc.bond = clampMeter(npc.bond + dBond);
      npc.spark = clampMeter(npc.spark + dSpark);
      npc.heat = clampMeter(npc.heat + dHeat);
      npc.lastUpdatedTurn = state.turnCount;
    }

    const ending = readChoice(post, 'ending_type');
    if (ending.choice && ending.confidence >= 0.55) {
      // The model's read replaces the heuristic guess for this turn.
      const kept = detectedEnding ? state.recentEndings.slice(0, -1) : state.recentEndings;
      state.recentEndings = [...kept.slice(-7), ending.choice as EndingType];
    }

    const arc = readChoice(post, 'story_arc');
    if (arc.choice && arc.confidence >= 0.6) {
      state.arc = arc.choice as StoryArc;
    }
  }

  const flaggedCodes: string[] = [];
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
        flaggedCodes.push(chk.code);
        telemetry.auditFlags.push({
          code: chk.code,
          label: chk.label,
          confidence: Number(prob.toFixed(2)),
          detail: chk.detail
        });
      }
    }
  }

  state.decisionLog.unshift({
    phase: 'post',
    turn: state.turnCount,
    model: post.model,
    summary: flaggedCodes.length > 0 ? `Flags: ${flaggedCodes.join(', ')}` : `Arc: ${state.arc} · Clean audit`,
    meterDeltas,
    timestamp: new Date().toISOString()
  });
  if (state.decisionLog.length > STATE_CAPS.decisionLog) state.decisionLog.length = STATE_CAPS.decisionLog;

  state.lastTelemetry = telemetry;
  await store.saveChatState(state);
  spindle.sendToFrontend({ type: 'state_updated', chatId, state }, payload.userId);
}
