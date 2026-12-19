import { DICE_DC, DICE_MODIFIERS, SEX_PACE_MIN_TURNS } from '../shared/constants';
import type {
  InterceptorContext,
  InterceptorResultDTO,
  LlmMessageDTO,
  SpindleBackendAPI
} from '../shared/spindle';
import { buildCompactDecisionContext, buildPreTurnQuestions, readChoice, readNoulProb, runDecisionBatch } from './decisions';
import { parseTimeskipCommand } from './deterministic';
import type { WeftStore } from './store';

function extractText(content: LlmMessageDTO['content']): string {
  if (typeof content === 'string') return content;
  return content
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join('\n');
}

function isOocHeuristic(text: string): boolean {
  const trimmed = text.trim();
  return /^\(\([\s\S]*\)\)$/.test(trimmed) || /^[\(\[]\s*OOC\b/i.test(trimmed);
}

/**
 * Cache-safe pre-turn prompt interceptor.
 * Never modifies pre-history system prompts; appends a single compact director block at post-history.
 */
export async function handlePreTurnIntercept(
  spindle: SpindleBackendAPI,
  store: WeftStore,
  messages: LlmMessageDTO[],
  context: InterceptorContext
): Promise<LlmMessageDTO[] | InterceptorResultDTO> {
  const config = store.getConfig();
  if (!config.enabled) return messages;
  if (context.generationType === 'quiet') return messages;

  const chatId = context.chatId ?? 'default';
  const state = await store.getChatState(chatId);

  const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user');
  const latestUserMsg = lastUserIdx >= 0 ? extractText(messages[messages.length - 1 - lastUserIdx].content) : '';
  if (!latestUserMsg || isOocHeuristic(latestUserMsg)) return messages;

  const directives: string[] = [];

  // 1. Deterministic [Skip:] calculation
  const skipCmd = parseTimeskipCommand(latestUserMsg, state.clock);
  if (skipCmd) {
    const landing = skipCmd.expectedClock ? ` Expected landing clock: ${skipCmd.expectedClock.raw}.` : '';
    const openTimers = state.timers.filter((t) => !t.resolved).map((t) => t.label);
    const timerNote = openTimers.length > 0 ? ` Evaluate pending timers during this skip: ${openTimers.join('; ')}.` : '';
    directives.push(`[Timeskip Guidance] Span="${skipCmd.span}" Activity="${skipCmd.activity || 'unspecified'}".${landing}${timerNote}`);
  }

  // 2. Deterministic 1-in-4 question-ending enforcer
  const recentQuestions = state.recentEndings.slice(-3).filter((e) => e === 'question_or_offer').length;
  if (recentQuestions >= 1) {
    directives.push('[Ending Variety] A recent reply already ended with a question or offer. End this reply on an action beat, dialogue line, or atmospheric image instead.');
  }

  // 3. Deterministic length nudge only after 2 consecutive overshoots
  if (config.features.slopTelemetry && state.consecutiveLengthOvershoots >= 2) {
    directives.push(
      `[Length Guard] Recent replies exceeded reply_length="${state.weftVars.reply_length}" / paragraph_cap=${state.weftVars.paragraph_cap}. Keep this reply crisp and within cap.`
    );
  }

  // 4. Batched Pre-Turn Decision Model call
  if (config.features.preTurnDirector) {
    const recentTurns = messages.slice(-6).map((m) => ({
      role: m.role,
      text: extractText(m.content).slice(0, 600)
    }));

    const pre = await runDecisionBatch(
      spindle,
      config,
      {
        userMessage: latestUserMsg,
        recentTurns,
        ...buildCompactDecisionContext(state)
      },
      buildPreTurnQuestions(),
      context.signal
    );

    if (pre) {
      if (readNoulProb(pre, 'is_ooc') >= config.thresholds.ooc) {
        return messages;
      }

      const modules = store.getModules();
      const sceneMode = readChoice(pre, 'scene_mode');

      // Dynamic Module Router
      if (config.features.dynamicModuleRouter && sceneMode.confidence >= config.thresholds.moduleRoute) {
        if (sceneMode.choice === 'phone_text' && modules.phone_text) directives.push(modules.phone_text);
        if (sceneMode.choice === 'social_media' && modules.social_media) directives.push(modules.social_media);
        if (sceneMode.choice === 'document' && modules.document) directives.push(modules.document);
        if (sceneMode.choice === 'intimate' && modules.intimate_guide) directives.push(modules.intimate_guide);
      }
      if (config.features.dynamicModuleRouter && readNoulProb(pre, 'needs_prop') >= config.thresholds.moduleRoute && modules.prop) {
        directives.push(modules.prop);
      }

      // Slow-Burn Intimacy Gatekeeper & Sex Pace Enforcer
      if (config.features.slowBurnGatekeeper) {
        const presentNpcs = Object.values(state.npcs).filter((n) => n.present);
        const pushing = readNoulProb(pre, 'pushing_intimacy') >= config.thresholds.intimacyGate;
        if (pushing && state.weftVars.intimacy_gate === 'earned' && presentNpcs.length > 0) {
          const gated = presentNpcs.filter(
            (n) => n.bond < config.intimacyThresholds.minBond || n.spark < config.intimacyThresholds.minSpark
          );
          if (gated.length > 0) {
            directives.push(
              `[Intimacy Gate · Earned] ${gated.map((n) => n.name).join(', ')} has not yet crossed earned intimacy thresholds (backbone=${state.weftVars.backbone}). Hold realistic emotional boundaries, deflect or slow escalation in character.`
            );
          }
        }

        if (sceneMode.choice === 'intimate' && sceneMode.confidence >= config.thresholds.moduleRoute) {
          state.intimacyTurnCount += 1;
          const minTurns = SEX_PACE_MIN_TURNS[state.weftVars.sex_pace] ?? 4;
          if (state.intimacyTurnCount < minTurns) {
            directives.push(
              `[Sex Pace · ${state.weftVars.sex_pace}] Intimate turn ${state.intimacyTurnCount}/${minTurns}. Savor buildup, tactile detail, and character reactions; do not rush to climax yet.`
            );
          }

          if (config.features.surpriseRoller && Math.random() < (state.weftVars.surprise_chance ?? 0.35)) {
            const surprise = readChoice(pre, 'surprise_source');
            if (surprise.choice) {
              directives.push(
                `[Surprise Element · ${surprise.choice}] Weave one grounded, character-true surprise beat from the "${surprise.choice}" category naturally into this turn.`
              );
            }
          }
        } else {
          state.intimacyTurnCount = 0;
        }
      }

      // Smart Dice Arbiter
      if (config.features.diceArbiter && state.weftVars.dice_mode !== 'off') {
        const risk = readChoice(pre, 'risk_category');
        if (risk.choice && risk.choice !== 'none' && risk.confidence >= config.thresholds.diceTrigger) {
          const mod = DICE_MODIFIERS[risk.choice] ?? 0;
          const roll = Math.floor(Math.random() * 20) + 1;
          const total = roll + mod;
          const outcome = roll === 20 ? 'CRITICAL SUCCESS' : roll === 1 ? 'CRITICAL FAILURE' : total >= DICE_DC ? 'SUCCESS' : 'FAILURE';
          directives.push(
            `[Weft Dice Roll] Approach=${risk.choice} (${mod >= 0 ? '+' : ''}${mod}) | 1d20=${roll} -> Total ${total} vs DC ${DICE_DC} => ${outcome}. Reflect this outcome naturally in the prose.`
          );
        }
      }

      // Offscreen Timers & Motivated Interruptions
      const openTimers = state.timers.filter((t) => !t.resolved);
      if (openTimers.length > 0 && readNoulProb(pre, 'fire_timer_or_seed') >= config.thresholds.timerTrigger) {
        directives.push(`[World Moves] Advance or trigger this pending thread/timer naturally now: "${openTimers[0].label}".`);
      }
      if (state.weftVars.interrupt_rate !== 'never' && readNoulProb(pre, 'motivated_interrupt') >= config.thresholds.interruptTrigger) {
        directives.push('[Interrupt Cue] A motivated interruption, arrival, message ping, or environmental shift fits this beat.');
      }

      await store.saveChatState(state);
    }
  }

  // Always include compact active-cast & address snapshot when NPCs/clock exist
  const compactState = store.formatCompactState(state);
  if (compactState) {
    directives.unshift(`[Weft State Snapshot]\n${compactState}`);
  }

  if (directives.length === 0) return messages;

  const injected: LlmMessageDTO = {
    role: 'system',
    content: directives.join('\n\n')
  };

  // Append at post-history (just before any trailing assistant prefill) to preserve pre-history prompt cache
  const nextMessages = [...messages];
  const insertAt = nextMessages.length > 0 && nextMessages[nextMessages.length - 1].role === 'assistant'
    ? nextMessages.length - 1
    : nextMessages.length;
  nextMessages.splice(insertAt, 0, injected);

  return {
    messages: nextMessages,
    breakdown: [{ messageIndex: insertAt, name: 'Weft Companion Director (Post-History)' }]
  };
}
