import type {
  DecisionChoiceAnswer,
  DecisionEvaluateResult,
  DecisionNoulAnswer,
  DecisionQuestion,
  DecisionScoreAnswer,
  SpindleBackendAPI
} from '../shared/spindle';
import type { ChatState, ExtensionConfig } from '../shared/types';

export function hasDecisionsSupport(spindle: SpindleBackendAPI): boolean {
  const cap = spindle.host?.capabilities?.['decisions-v1'];
  return Boolean(spindle.decisions?.evaluate) && (cap === undefined || cap >= 1);
}

export function readNoulProb(result: DecisionEvaluateResult | null, key: string): number {
  const ans = result?.answers?.[key];
  if (typeof ans === 'number') return ans;
  if (ans && typeof ans === 'object') {
    const a = ans as DecisionNoulAnswer;
    if (typeof a.probability === 'number') return a.probability;
    if (typeof a.confidence === 'number' && a.value === true) return a.confidence;
    if (typeof a.value === 'boolean') return a.value ? 1 : 0;
  }
  return 0;
}

export function readChoice(
  result: DecisionEvaluateResult | null,
  key: string
): { choice: string; confidence: number } {
  const ans = result?.answers?.[key];
  if (typeof ans === 'string') return { choice: ans, confidence: 1 };
  if (ans && typeof ans === 'object') {
    const a = ans as DecisionChoiceAnswer;
    const choice = a.choice ?? a.value ?? '';
    const prob = choice && a.probabilities ? a.probabilities[choice] : undefined;
    const confidence = typeof a.confidence === 'number' ? a.confidence : typeof prob === 'number' ? prob : 0;
    return { choice, confidence };
  }
  return { choice: '', confidence: 0 };
}

export function readScore(result: DecisionEvaluateResult | null, key: string): number {
  const ans = result?.answers?.[key];
  if (typeof ans === 'number') return ans;
  if (ans && typeof ans === 'object') {
    const a = ans as DecisionScoreAnswer;
    if (typeof a.score === 'number') return a.score;
    if (typeof a.value === 'number') return a.value;
  }
  return 1; // rubric neutral default
}

export function buildPreTurnQuestions(): Record<string, DecisionQuestion> {
  return {
    is_ooc: {
      type: 'noul',
      instructions: 'Is the user message purely out-of-character (OOC) instructions or meta discussion?'
    },
    is_timeskip: {
      type: 'noul',
      instructions: 'Is the user requesting a timeskip or jump forward in time?'
    },
    scene_mode: {
      type: 'choice',
      instructions: 'Select the primary scene type for the upcoming reply.',
      criteria: {
        dialogue: 'In-person conversation or quiet character beat.',
        action: 'Physical risk, conflict, investigation, or tense action.',
        intimate: 'Explicit or escalating romantic/sexual intimacy.',
        phone_text: 'Texting, messaging apps, or reading/sending phone messages.',
        social_media: 'Posting, browsing, or reacting on social media or livestreams.',
        document: 'Reading or inspecting a letter, record, log, archive, or clipping.'
      }
    },
    needs_prop: {
      type: 'noul',
      instructions: 'Would a visual prop or physical item/clue card meaningfully enhance this beat?'
    },
    pushing_intimacy: {
      type: 'noul',
      instructions: 'Is the user actively initiating or escalating toward sexual intimacy right now?'
    },
    risk_category: {
      type: 'choice',
      instructions: 'If the user attempts a risky action with meaningful failure stakes, classify the approach.',
      criteria: {
        none: 'No meaningful failure stakes; no dice roll needed.',
        careful: 'Measured, cautious, methodical (+2).',
        investigate: 'Searching, noticing, deducing (+1).',
        social: 'Persuading, lying, reading someone (+0).',
        action: 'Quick physical move under pressure (-1).',
        direct: 'Bold, forceful, confrontational (-2).',
        wild: 'Reckless, improvised, long-shot (-3).'
      }
    },
    fire_timer_or_seed: {
      type: 'noul',
      instructions: 'Has enough in-scene time or tension passed to trigger a pending offscreen timer or seed now?'
    },
    motivated_interrupt: {
      type: 'noul',
      instructions: 'Would an NPC interruption or arrival feel naturally motivated right now?'
    },
    surprise_source: {
      type: 'choice',
      instructions: 'If an intimate surprise beat fires, which Weft source fits the current scene best?',
      criteria: {
        anatomy: 'Unexpected physical sensitivity or bodily reaction.',
        powers: 'Setting-specific ability or supernatural quirk.',
        personality: 'Sudden character-true shift in demeanor or vulnerability.',
        initiative: 'Partner unexpectedly takes the lead or flips dynamics.',
        setting: 'Environmental detail, sound, or interruption risk.',
        mishap: 'Awkward, grounded, human fumble or timing slip.'
      }
    }
  };
}

export function buildPostTurnQuestions(): Record<string, DecisionQuestion> {
  return {
    bond_shift: {
      type: 'score',
      instructions: 'How much did genuine trust, closeness, or emotional bond shift in this exchange?',
      criteria: [
        'Damaged trust or emotional pullback',
        'No meaningful change',
        'Subtle warmth or small moment of understanding',
        'Clear emotional opening or vulnerability',
        'Major turning point or breakthrough'
      ]
    },
    spark_shift: {
      type: 'score',
      instructions: 'How much did romantic tension, longing, or attraction shift?',
      criteria: [
        'Tension cooled or deflected',
        'Neutral / platonic beat',
        'Faint charged moment or lingering glance',
        'Undeniable romantic pull or subtext',
        'Electric romantic escalation'
      ]
    },
    heat_shift: {
      type: 'score',
      instructions: 'How much did physical desire or sensual intensity shift?',
      criteria: [
        'Physical distance or cooldown',
        'Non-physical beat',
        'Light touch or physical awareness',
        'Charged physical closeness',
        'Intense explicit/physical escalation'
      ]
    },
    is_milestone: {
      type: 'noul',
      instructions: 'Was this a rare, genuine relationship milestone warranting up to a 3x progression multiplier?'
    },
    ending_type: {
      type: 'choice',
      instructions: 'How did the assistant reply end?',
      criteria: {
        question_or_offer: 'Ended with a question, prompt, or offer to the user.',
        action_beat: 'Ended on a physical action or movement.',
        dialogue: 'Ended on a spoken line (non-question).',
        atmosphere: 'Ended on sensory detail, silence, or internal impression.'
      }
    },
    story_arc: {
      type: 'choice',
      instructions: 'Current narrative arc stage.',
      criteria: {
        setup: 'Setup',
        escalation: 'Escalation',
        complication: 'Complication',
        crisis: 'Crisis',
        resolution: 'Resolution'
      }
    },
    audit_godmode: {
      type: 'noul',
      instructions: 'Did the assistant speak, act, think, or decide on behalf of the user character?'
    },
    audit_omniscience: {
      type: 'noul',
      instructions: 'Did an NPC react to private thoughts or offscreen facts they could not know?'
    },
    audit_address_slip: {
      type: 'noul',
      instructions: 'Did any NPC use a form of address that contradicts relationsMap?'
    },
    audit_backbone_fold: {
      type: 'noul',
      instructions: 'Did a character with strong/unyielding backbone fold or forgive implausibly fast?'
    }
  };
}

export async function runDecisionBatch(
  spindle: SpindleBackendAPI,
  config: ExtensionConfig,
  statePayload: unknown,
  questions: Record<string, DecisionQuestion>,
  signal?: AbortSignal
): Promise<DecisionEvaluateResult | null> {
  if (!hasDecisionsSupport(spindle)) return null;
  try {
    return await spindle.decisions!.evaluate({
      state: statePayload,
      questions,
      ...(config.decisionConnectionId ? { connection_id: config.decisionConnectionId } : {}),
      ...(config.decisionModel ? { model: config.decisionModel } : {}),
      ...(signal ? { signal } : {})
    });
  } catch (err) {
    spindle.log.warn('[Weft Companion] Decision evaluation skipped:', err);
    return null;
  }
}

export function buildCompactDecisionContext(state: ChatState): Record<string, unknown> {
  return {
    clock: state.clock?.raw ?? null,
    place: state.place,
    arc: state.arc,
    phase: state.phase,
    intimacyTurnCount: state.intimacyTurnCount,
    recentEndings: state.recentEndings.slice(-4),
    activeNpcs: Object.values(state.npcs)
      .filter((n) => n.present)
      .slice(0, 6)
      .map((n) => ({
        name: n.name,
        role: n.role,
        address: n.address,
        bond: n.bond,
        spark: n.spark,
        heat: n.heat
      })),
    activeTimers: state.timers
      .filter((t) => !t.resolved)
      .slice(0, 6)
      .map((t) => ({ kind: t.kind, label: t.label })),
    settings: {
      intimacy_gate: state.weftVars.intimacy_gate,
      sex_pace: state.weftVars.sex_pace,
      dice_mode: state.weftVars.dice_mode,
      interrupt_rate: state.weftVars.interrupt_rate,
      backbone: state.weftVars.backbone,
      fall_speed: state.weftVars.fall_speed
    }
  };
}
