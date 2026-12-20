import type {
  DecisionQuestionDTO,
  SpindleBackendAPI,
} from '../../shared/spindle';
import type {
  ChatState,
  DecisionPreTurnResult,
  DynamicModule,
  WeftConfig,
} from '../../shared/types';
import {
  extractChoiceAnswer,
  extractNoulScore,
  extractScoreAnswer,
  hasDecisionsCapability,
} from '../runtime/spindleAdapters';

function buildDeterministicFallback(
  playerText: string,
  state: ChatState,
  modules: DynamicModule[],
  maxModules: number,
  latencyMs: number,
  error?: string,
): DecisionPreTurnResult {
  const lower = playerText.toLowerCase();
  const enabled = modules.filter((m) => m.enabled);
  const scored: Array<{ mod: DynamicModule; score: number }> = [];

  for (const mod of enabled) {
    let score = 0.35;
    if (mod.id === 'investigation_clue' && /\b(inspect|check|look|search|examine|read|ask|question|clue)\b/.test(lower)) {
      score = 0.78;
    } else if (mod.id === 'friction_and_cost' && /\b(lie|bluff|threaten|force|steal|sneak|bribe|attack|confront)\b/.test(lower)) {
      score = 0.75;
    } else if (mod.id === 'offscreen_ripple' && state.world.timers.some((t) => !t.expired && t.remaining <= 2)) {
      score = 0.72;
    } else if (mod.id === 'slow_burn_tension' && Object.keys(state.cast).length > 0) {
      score = 0.62;
    }
    if (score >= mod.threshold) {
      scored.push({ mod, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return {
    mode: 'fallback',
    latencyMs,
    activatedModules: scored.slice(0, maxModules).map((s) => s.mod),
    pacingCue: '',
    tensionScore: null,
    error,
  };
}

/**
 * Runs a single batched pre-turn Decision Model evaluation (max 1 call per turn).
 * Passes `{ signal }` as the 2nd argument to `spindle.decisions.evaluate()` per Spindle docs,
 * reads numeric `answer.noul`, `answer.choice`, and `answer.score`, and falls back gracefully.
 */
export async function runPreTurnDecisionDirector(
  spindle: SpindleBackendAPI,
  state: ChatState,
  config: WeftConfig,
  modules: DynamicModule[],
  playerText: string,
  parentSignal?: AbortSignal,
): Promise<DecisionPreTurnResult> {
  const start = Date.now();
  const dd = config.decisionDirector;

  if (!dd.enabled || !dd.preTurnEnabled) {
    return {
      mode: 'skipped',
      latencyMs: 0,
      activatedModules: [],
      pacingCue: '',
      tensionScore: null,
    };
  }

  const capable = hasDecisionsCapability(spindle);
  if (!capable || !spindle.decisions?.evaluate) {
    return buildDeterministicFallback(
      playerText,
      state,
      modules,
      dd.maxInjectedModules,
      Date.now() - start,
      'decisions-v1 capability unavailable',
    );
  }

  const enabledModules = modules.filter((m) => m.enabled);
  const questions: Record<string, DecisionQuestionDTO> = {
    pacing_mode: {
      type: 'choice',
      question: 'What narrative pacing best fits the upcoming turn?',
      criteria: {
        linger: 'Slow down and savor subtext, atmosphere, or emotional beats.',
        steady: 'Advance the scene naturally with balanced dialogue and action.',
        escalate: 'Raise stakes, introduce friction, or trigger an active complication.',
      },
    },
    scene_tension: {
      type: 'score',
      question: 'Rate current interpersonal or dramatic tension from 0 (calm) to 10 (volatile).',
      min: 0,
      max: 10,
      legends: {
        '0': 'Calm and routine',
        '5': 'Noticeable undercurrent or pressure',
        '10': 'Immediate crisis or confrontation',
      },
    },
  };

  for (const mod of enabledModules) {
    questions[`mod_${mod.id}`] = {
      type: 'noul',
      question: mod.question,
    };
  }

  const decisionState = {
    turn: state.turnCount + 1,
    location: state.scene.location,
    mood: state.scene.mood,
    clock: state.scene.clock.rawDateLabel,
    arc: state.world.arc,
    phase: state.world.phase,
    activeTimers: state.world.timers.filter((t) => !t.expired).slice(0, 5).map((t) => t.raw),
    activeThreads: state.world.threads.slice(0, 5).map((t) => t.text),
    presentCast: Object.values(state.cast)
      .slice(0, 6)
      .map((c) => ({
        name: c.name,
        mood: c.mood,
        bond: c.bond,
        spark: c.spark,
        heat: c.heat,
      })),
    playerInput: playerText.slice(0, 1200),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(2000, dd.timeoutMs || 12000));
  const onParentAbort = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort();
    else parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }

  try {
    const reqPayload: {
      connection_id?: string;
      model?: string;
      state: Record<string, unknown>;
      questions: Record<string, DecisionQuestionDTO>;
    } = {
      state: decisionState,
      questions,
    };
    if (dd.connectionId) reqPayload.connection_id = dd.connectionId;
    if (dd.model) reqPayload.model = dd.model;

    const response = await spindle.decisions.evaluate(reqPayload, {
      signal: controller.signal,
    });

    const answers = response?.answers ?? {};
    const pacingAns = extractChoiceAnswer(answers.pacing_mode);
    const tensionAns = extractScoreAnswer(answers.scene_tension);

    const activated: Array<{ mod: DynamicModule; score: number }> = [];
    for (const mod of enabledModules) {
      const noul = extractNoulScore(answers[`mod_${mod.id}`]);
      if (
        noul.probability >= mod.threshold &&
        (noul.confidence === 0 || noul.confidence >= dd.confidenceThreshold)
      ) {
        activated.push({ mod, score: noul.probability });
      }
    }

    activated.sort((a, b) => b.score - a.score);

    const pacingMap: Record<string, string> = {
      linger: 'Hold the beat; let silence, posture, and subtext carry the scene.',
      steady: 'Keep balanced momentum between dialogue, action, and consequence.',
      escalate: 'Heighten pressure; let stakes, friction, or an active thread bite.',
    };

    return {
      mode: 'model',
      latencyMs: Date.now() - start,
      activatedModules: activated.slice(0, dd.maxInjectedModules).map((x) => x.mod),
      pacingCue: pacingAns.choice ? pacingMap[pacingAns.choice] ?? '' : '',
      tensionScore: tensionAns.score,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return buildDeterministicFallback(
      playerText,
      state,
      modules,
      dd.maxInjectedModules,
      Date.now() - start,
      msg,
    );
  } finally {
    clearTimeout(timer);
    if (parentSignal) {
      parentSignal.removeEventListener('abort', onParentAbort);
    }
  }
}

export interface DecisionPostTurnResult {
  mode: 'model' | 'skipped' | 'error';
  latencyMs: number;
  salienceScore: number | null;
  relationshipShift: string | null;
  unresolvedPressure: boolean;
  error?: string;
}

/**
 * Optional single async post-turn batched Decision Model pass.
 * Never blocks generation; evaluates narrative salience & implicit relationship shifts
 * when `config.decisionDirector.postTurnEnabled` is enabled.
 */
export async function runPostTurnDecisionDirector(
  spindle: SpindleBackendAPI,
  state: ChatState,
  config: WeftConfig,
  assistantText: string,
): Promise<DecisionPostTurnResult> {
  const start = Date.now();
  const dd = config.decisionDirector;
  if (!dd.enabled || !dd.postTurnEnabled || !hasDecisionsCapability(spindle) || !spindle.decisions?.evaluate) {
    return {
      mode: 'skipped',
      latencyMs: 0,
      salienceScore: null,
      relationshipShift: null,
      unresolvedPressure: false,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(2000, dd.timeoutMs || 12000));

  try {
    const reqPayload: {
      connection_id?: string;
      model?: string;
      state: Record<string, unknown>;
      questions: Record<string, DecisionQuestionDTO>;
    } = {
      state: {
        turn: state.turnCount,
        location: state.scene.location,
        arc: state.world.arc,
        castNames: Object.values(state.cast).slice(0, 6).map((c) => c.name),
        excerpt: assistantText.slice(0, 1800),
      },
      questions: {
        turn_salience: {
          type: 'score',
          question: 'How narratively significant was this turn (0 = routine, 10 = major turning point)?',
          min: 0,
          max: 10,
        },
        rel_shift: {
          type: 'choice',
          question: 'Did interpersonal trust or warmth shift meaningfully in this turn?',
          criteria: {
            warmer: 'Trust, rapport, or attraction noticeably increased.',
            steady: 'Relationship balance stayed largely unchanged.',
            cooler: 'Friction, suspicion, or distance increased.',
          },
        },
        unresolved_pressure: {
          type: 'noul',
          question: 'Did this turn leave an immediate unresolved threat, secret, or cliffhanger?',
        },
      },
    };
    if (dd.connectionId) reqPayload.connection_id = dd.connectionId;
    if (dd.model) reqPayload.model = dd.model;

    const response = await spindle.decisions.evaluate(reqPayload, { signal: controller.signal });
    const answers = response?.answers ?? {};
    const salience = extractScoreAnswer(answers.turn_salience).score;
    const shift = extractChoiceAnswer(answers.rel_shift).choice;
    const pressure = extractNoulScore(answers.unresolved_pressure).probability >= 0.65;

    return {
      mode: 'model',
      latencyMs: Date.now() - start,
      salienceScore: salience,
      relationshipShift: shift,
      unresolvedPressure: pressure,
    };
  } catch (err) {
    return {
      mode: 'error',
      latencyMs: Date.now() - start,
      salienceScore: null,
      relationshipShift: null,
      unresolvedPressure: false,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function testDecisionModelConnection(
  spindle: SpindleBackendAPI,
  config: WeftConfig,
): Promise<{ ok: boolean; latencyMs: number; model?: string; message: string }> {
  const start = Date.now();
  if (!hasDecisionsCapability(spindle) || !spindle.decisions?.evaluate) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: 'Host does not expose decisions-v1 capability.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const req: {
      connection_id?: string;
      model?: string;
      state: Record<string, unknown>;
      questions: Record<string, DecisionQuestionDTO>;
    } = {
      state: { ping: 'Weft Companion v4 health check' },
      questions: {
        ping_check: {
          type: 'noul',
          question: 'Is this a health-check ping?',
        },
      },
    };
    if (config.decisionDirector.connectionId) req.connection_id = config.decisionDirector.connectionId;
    if (config.decisionDirector.model) req.model = config.decisionDirector.model;

    const res = await spindle.decisions.evaluate(req, { signal: controller.signal });
    const noul = extractNoulScore(res?.answers?.ping_check);
    return {
      ok: true,
      latencyMs: Date.now() - start,
      model: res?.model || config.decisionDirector.model || 'connection-default',
      message: `Connected (${Date.now() - start}ms · noul=${noul.probability.toFixed(2)})`,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}
