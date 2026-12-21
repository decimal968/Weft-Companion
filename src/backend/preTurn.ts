import { SEX_PACE_MIN_TURNS, STATE_CAPS } from '../shared/constants';
import type {
  InterceptorContext,
  InterceptorResultDTO,
  LlmMessageDTO,
  SpindleBackendAPI
} from '../shared/spindle';
import type { SurpriseSource } from '../shared/types';
import { buildCompactDecisionContext, buildPreTurnQuestions, readChoice, readNoulProb, runDecisionBatch } from './decisions';
import {
  extractRollTag,
  matchTappedChoice,
  parseTimeskipCommand,
  resolveRoll,
  stripRollTags
} from './deterministic';
import { syncFromActivePreset } from './presetSync';
import type { WeftStore } from './store';

const INTERRUPT_RATE_SHIFT: Record<string, number> = { rare: 0.1, normal: 0, often: -0.1 };
const TIMER_REFIRE_GAP_TURNS = 3;

function extractText(content: LlmMessageDTO['content']): string {
  if (typeof content === 'string') return content;
  return content
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join('\n');
}

/** Remove `[roll:kind]` from a message's text (string or multipart) without touching anything else. */
function withoutRollTag(m: LlmMessageDTO): LlmMessageDTO {
  if (typeof m.content === 'string') {
    const next = stripRollTags(m.content);
    return next === m.content ? m : { ...m, content: next };
  }
  let changed = false;
  const parts = m.content.map((p) => {
    if (typeof p.text !== 'string') return p;
    const next = stripRollTags(p.text);
    if (next === p.text) return p;
    changed = true;
    return { ...p, text: next };
  });
  return changed ? { ...m, content: parts } : m;
}

function isOocHeuristic(text: string): boolean {
  const trimmed = text.trim();
  return /^\(\([\s\S]*\)\)$/.test(trimmed) || /^[\(\[]\s*OOC\b/i.test(trimmed);
}

export async function handlePreTurnIntercept(
  spindle: SpindleBackendAPI,
  store: WeftStore,
  rawMessages: LlmMessageDTO[],
  context: InterceptorContext
): Promise<LlmMessageDTO[] | InterceptorResultDTO> {
  await store.ready;
  const config = store.getConfig();
  if (!config.enabled) return rawMessages;
  if (context.generationType === 'quiet') return rawMessages;

  // The drawer's CYOA buttons add `[roll:kind]` to the composer; the model must never see it.
  // Stripped from every user message (history included) so older turns stay clean and the prompt prefix stays stable.
  const lastUserIdxRaw = rawMessages.map((m) => m.role).lastIndexOf('user');
  const rollTag = lastUserIdxRaw >= 0 ? extractRollTag(extractText(rawMessages[lastUserIdxRaw].content)) : null;
  const messages = rawMessages.map((m) => (m.role === 'user' ? withoutRollTag(m) : m));

  const chatId = context.chatId ?? 'default';
  const state = await store.getChatState(chatId);

  // Always pull live values from the active Weft preset before evaluating
  const syncInfo = await syncFromActivePreset(spindle, state, config, context.presetId);
  const pVars = syncInfo.presetVars ?? {};

  // Zero-conflict auto-guards: if the preset is already running a static feature, don't double-inject it
  const presetHandlesTracker = String(pVars.tracker_mode ?? 'off').toLowerCase() !== 'off';
  const presetHandlesSurprise = String(pVars.surprise ?? 'off').toLowerCase() === 'on';

  const lastUserIdx = messages.map((m) => m.role).lastIndexOf('user');
  const latestUserMsg = lastUserIdx >= 0 ? extractText(messages[lastUserIdx].content) : '';
  if (!latestUserMsg || isOocHeuristic(latestUserMsg)) return messages;

  const directives: string[] = [];
  const injectedModules: string[] = [];
  let diceSummary: string | undefined;

  // 1. Deterministic [Skip:] calculation
  const skipCmd = parseTimeskipCommand(latestUserMsg, state.clock);
  if (skipCmd) {
    const landing = skipCmd.expectedClock ? ` Expected landing clock: ${skipCmd.expectedClock.raw}.` : '';
    const openTimers = state.timers.filter((t) => !t.resolved).map((t) => t.label);
    const timerNote = openTimers.length > 0 ? ` Evaluate pending timers during this skip: ${openTimers.join('; ')}.` : '';
    directives.push(`[Timeskip Guidance] Span="${skipCmd.span}" Activity="${skipCmd.activity || 'unspecified'}".${landing}${timerNote}`);
    injectedModules.push('timeskip_math');
  }

  // 2. Dice: ONLY when the user tapped a CYOA choice (drawer button => [roll:kind], or a reply that is exactly a
  //    choice card's text). Typed replies never roll. Fixed DC; only the modifier varies by choice kind. No LLM call.
  if (config.features.diceArbiter && state.weftVars.dice_mode === 'choices') {
    let kind: string | null = null;
    if (rollTag) {
      kind = rollTag === 'none' ? null : rollTag;
    } else {
      kind = matchTappedChoice(latestUserMsg, state.lastChoices)?.kind ?? null;
    }
    if (kind) {
      const r = resolveRoll(kind);
      diceSummary = r.summary;
      directives.push(
        `[Weft Dice Roll] Approach=${r.kind} (${r.modifier >= 0 ? '+' : ''}${r.modifier}) | 1d20=${r.roll} -> Total ${r.total} vs DC 12 => ${r.outcome}. Reflect this outcome naturally in the prose; do not mention dice or numbers.`
      );
      injectedModules.push('dice_roll');
    }
  }

  // 3. Deterministic 1-in-4 question-ending enforcer
  const recentQuestions = state.recentEndings.slice(-3).filter((e) => e === 'question_or_offer').length;
  if (recentQuestions >= 1) {
    directives.push('[Ending Variety] A recent reply already ended with a question or offer. End this reply on an action beat, dialogue line, or atmospheric image instead.');
    injectedModules.push('ending_variety');
  }

  // 4. Deterministic length nudge only after 2 consecutive overshoots
  if (config.features.slopTelemetry && state.consecutiveLengthOvershoots >= 2) {
    directives.push(
      `[Length Guard] Recent replies exceeded reply_length="${state.weftVars.reply_length}" / paragraph_cap=${state.weftVars.paragraph_cap}. Keep this reply crisp and within cap.`
    );
    injectedModules.push('length_guard');
  }

  // 5. Batched pre-turn Decision Model call (degrades to deterministic-only on timeout/error/no connection)
  let model: string | undefined;
  let sceneSummary = 'Deterministic only';
  if (config.features.preTurnDirector) {
    const recentTurns = messages
      .filter((m) => m.role !== 'system')
      .slice(-6)
      .map((m) => ({ role: m.role, text: extractText(m.content).slice(0, 600) }));

    const pre = await runDecisionBatch(
      spindle,
      config,
      { userMessage: latestUserMsg, recentTurns, ...buildCompactDecisionContext(state) },
      buildPreTurnQuestions(),
      context.signal
    );

    if (pre) {
      if (readNoulProb(pre, 'is_ooc') >= config.thresholds.ooc) {
        return messages;
      }

      model = pre.model;
      const modules = store.getModules();
      const sceneMode = readChoice(pre, 'scene_mode');
      sceneSummary = `Scene: ${sceneMode.choice || 'dialogue'} (${Math.round(sceneMode.confidence * 100)}%)`;

      // Dynamic Module Router
      if (config.features.dynamicModuleRouter && sceneMode.confidence >= config.thresholds.moduleRoute) {
        const routed: Record<string, string> = {
          phone_text: 'phone_text',
          social_media: 'social_media',
          document: 'document',
          intimate: 'intimate_guide'
        };
        const key = routed[sceneMode.choice];
        if (key && modules[key]) {
          directives.push(modules[key]);
          injectedModules.push(key);
        }
      }
      if (config.features.dynamicModuleRouter && readNoulProb(pre, 'needs_prop') >= config.thresholds.moduleRoute && modules.prop) {
        directives.push(modules.prop);
        injectedModules.push('prop');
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
            injectedModules.push('intimacy_gate');
          }
        }

        if (sceneMode.choice === 'intimate' && sceneMode.confidence >= config.thresholds.moduleRoute) {
          state.intimacyTurnCount += 1;
          const minTurns = SEX_PACE_MIN_TURNS[state.weftVars.sex_pace] ?? 4;
          if (state.intimacyTurnCount < minTurns) {
            directives.push(
              `[Sex Pace · ${state.weftVars.sex_pace}] Intimate turn ${state.intimacyTurnCount}/${minTurns}. Savor buildup, tactile detail, and character reactions; do not rush to climax yet.`
            );
            injectedModules.push(`sex_pace(${state.intimacyTurnCount}/${minTurns})`);
          }

          // Skip the extension's surprise roll if the preset's static surprise is enabled
          if (!presetHandlesSurprise && config.features.surpriseRoller && Math.random() < (state.weftVars.surprise_chance ?? 0.35)) {
            const enabledSources = (Object.keys(config.surpriseSources) as SurpriseSource[]).filter(
              (k) => config.surpriseSources[k]
            );
            const surprise = readChoice(pre, 'surprise_source');
            const chosenSource =
              surprise.choice && enabledSources.includes(surprise.choice as SurpriseSource)
                ? surprise.choice
                : enabledSources[Math.floor(Math.random() * enabledSources.length)];

            if (chosenSource) {
              directives.push(
                `[Surprise Element · ${chosenSource}] Weave one grounded, character-true surprise beat from the "${chosenSource}" category naturally into this turn.`
              );
              injectedModules.push(`surprise:${chosenSource}`);
            }
          }
        } else {
          state.intimacyTurnCount = 0;
        }
      }

      // Offscreen timers: fire one at a time, and not the same one every turn
      const dueTimer = state.timers.find(
        (t) => !t.resolved && state.turnCount - (t.lastFiredTurn ?? -99) >= TIMER_REFIRE_GAP_TURNS
      );
      if (dueTimer && readNoulProb(pre, 'fire_timer_or_seed') >= config.thresholds.timerTrigger) {
        directives.push(`[World Moves] Advance or trigger this pending thread/timer naturally now: "${dueTimer.label}".`);
        dueTimer.lastFiredTurn = state.turnCount;
        injectedModules.push('world_moves');
      }

      // Motivated interruptions (interrupt_rate shifts the confidence floor)
      const rate = state.weftVars.interrupt_rate;
      if (rate !== 'never') {
        const floor = Math.min(0.98, Math.max(0.3, config.thresholds.interruptTrigger + (INTERRUPT_RATE_SHIFT[rate] ?? 0)));
        if (readNoulProb(pre, 'motivated_interrupt') >= floor) {
          directives.push('[Interrupt Cue] A motivated interruption, arrival, message ping, or environmental shift fits this beat.');
          injectedModules.push('interrupt_cue');
        }
      }
    }
  }

  if (injectedModules.length > 0) {
    state.decisionLog.unshift({
      phase: 'pre',
      turn: state.turnCount + 1,
      model,
      summary: sceneSummary,
      injectedModules,
      diceRoll: diceSummary,
      timestamp: new Date().toISOString()
    });
    if (state.decisionLog.length > STATE_CAPS.decisionLog) state.decisionLog.length = STATE_CAPS.decisionLog;
  }
  await store.saveChatState(state);

  // Skip the duplicate state snapshot if the preset's tracker_mode is already active
  if (!presetHandlesTracker) {
    const compactState = store.formatCompactState(state);
    if (compactState) {
      directives.unshift(`[Weft State Snapshot]\n${compactState}`);
    }
  }

  if (directives.length === 0) return messages;

  const injected: LlmMessageDTO = {
    role: 'system',
    content: directives.join('\n\n')
  };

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
