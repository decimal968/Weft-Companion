import type { DiceMode, ExtensionConfig, FallSpeed, ReplyLength, SexPace, WeftVars } from './types';

export const FALL_SPEED_MAX_DELTA: Record<FallSpeed, number> = {
  realistic: 2,
  slow: 3,
  moderate: 6,
  fast: 10
};

export const SEX_PACE_MIN_TURNS: Record<SexPace, number> = {
  quick: 1,
  normal: 4,
  linger: 6,
  drawn: 10
};

export const DICE_MODIFIERS: Record<string, number> = {
  careful: 2,
  investigate: 1,
  social: 0,
  action: -1,
  direct: -2,
  wild: -3
};

export const DICE_DC = 12;

/** Hard caps so a long chat can't grow its state file without bound. */
export const STATE_CAPS = { items: 200, lore: 200, props: 60, timers: 60, timeskips: 20, decisionLog: 16 } as const;

export const REPLY_LENGTH_WORD_CAPS: Record<ReplyLength, number> = {
  brief: 150,
  short: 250,
  medium: 420,
  long: 650
};

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export const MONTH_DAYS: Record<string, number> = {
  Jan: 31, Feb: 28, Mar: 31, Apr: 30, May: 31, Jun: 30,
  Jul: 31, Aug: 31, Sep: 30, Oct: 31, Nov: 30, Dec: 31
};

export const CARD_THEME_PALETTES: Record<string, { accent: string; accentSoft: string; bg: string; border: string; text: string }> = {
  crimson: { accent: '#c93b52', accentSoft: 'rgba(201, 59, 82, 0.16)', bg: '#161114', border: 'rgba(201, 59, 82, 0.35)', text: '#f4e9ec' },
  obsidian: { accent: '#9aa4b2', accentSoft: 'rgba(154, 164, 178, 0.14)', bg: '#111317', border: 'rgba(154, 164, 178, 0.3)', text: '#ebeff5' },
  amber: { accent: '#d99038', accentSoft: 'rgba(217, 144, 56, 0.16)', bg: '#171410', border: 'rgba(217, 144, 56, 0.35)', text: '#f7efe3' },
  emerald: { accent: '#3ba578', accentSoft: 'rgba(59, 165, 120, 0.16)', bg: '#101714', border: 'rgba(59, 165, 120, 0.35)', text: '#e8f5ef' },
  cobalt: { accent: '#4d82d6', accentSoft: 'rgba(77, 130, 214, 0.16)', bg: '#10141c', border: 'rgba(77, 130, 214, 0.35)', text: '#e8effa' },
  violet: { accent: '#9966d6', accentSoft: 'rgba(153, 102, 214, 0.16)', bg: '#15111c', border: 'rgba(153, 102, 214, 0.35)', text: '#f0e9fa' },
  rose: { accent: '#d66b8c', accentSoft: 'rgba(214, 107, 140, 0.16)', bg: '#181215', border: 'rgba(214, 107, 140, 0.35)', text: '#f9ebf0' },
  slate: { accent: '#7591a8', accentSoft: 'rgba(117, 145, 168, 0.16)', bg: '#121619', border: 'rgba(117, 145, 168, 0.32)', text: '#ebf1f5' },
  ivory: { accent: '#8c6d46', accentSoft: 'rgba(140, 109, 70, 0.14)', bg: '#1a1815', border: 'rgba(140, 109, 70, 0.35)', text: '#f5f0e6' }
};

export const NPC_COLOR_POOL = [
  '#e06c75', '#61afef', '#e5c07b', '#98c379', '#c678dd',
  '#56b6c2', '#d19a66', '#f08a9d', '#7ec8e3', '#b8a9f5'
];

/** `strictOnly` patterns are only checked when anti_slop = strict (they have the most false positives). */
export const ANTI_SLOP_PATTERNS: Array<{ label: string; regex: RegExp; strictOnly?: boolean }> = [
  { label: 'contrastive-negation', strictOnly: true, regex: /\bnot\s+[a-z]+(?:\s+[a-z]+){0,3},\s*(?:but|just|only)\s+[a-z]+/i },
  { label: 'ozone-cliche', regex: /\b(?:smell|scent)\s+of\s+ozone\b/i },
  { label: 'breath-didnt-know', regex: /\bbreath\s+(?:he|she|they|you)\s+didn['’]t\s+(?:know|realize)\b/i },
  { label: 'shiver-spine', regex: /\bsends?\s+a\s+shiver\s+down\b/i },
  { label: 'testament-to', regex: /\ba\s+testament\s+to\b/i },
  { label: 'unspoken-understanding', regex: /\bunspoken\s+(?:understanding|agreement|promise)\b/i },
  { label: 'electricity-air', regex: /\belectricity\s+(?:crackl|hum|arc)/i },
  { label: 'ministry-of-cliche', regex: /\b(?:moth\s+to\s+a\s+flame|cat\s+that\s+got\s+the\s+cream|predatory\s+grin)\b/i }
];

export const DEFAULT_WEFT_VARS: WeftVars = {
  content_mode: 'explicit',
  card_theme: 'crimson',
  bubble_style: 'card',
  pace: 'slow',
  reply_length: 'short',
  paragraph_cap: 3,
  fall_speed: 'slow',
  intimacy_gate: 'earned',
  sex_pace: 'linger',
  surprise_chance: 0.35,
  dice_mode: 'off' as DiceMode,
  interrupt_rate: 'normal',
  backbone: 'strong',
  address_culture: 'auto',
  language: 'english',
  system_mode: 'off',
  anti_slop: 'strict'
};

export const DEFAULT_CONFIG: ExtensionConfig = {
  enabled: true,
  decisionConnectionId: '',
  decisionModel: '',
  defaultsSaved: false,
  features: {
    preTurnDirector: true,
    dynamicModuleRouter: true,
    slowBurnGatekeeper: true,
    surpriseRoller: true,
    diceArbiter: true,
    postTurnStateEngine: true,
    semanticAuditor: true,
    clockValidator: true,
    xmlAutoHealer: true,
    slopTelemetry: true
  },
  surpriseSources: {
    anatomy: true,
    powers: true,
    personality: true,
    initiative: true,
    setting: true,
    mishap: true
  },
  thresholds: {
    ooc: 0.75,
    moduleRoute: 0.65,
    intimacyGate: 0.70,
    diceTrigger: 0.70,
    timerTrigger: 0.72,
    interruptTrigger: 0.72,
    milestone: 0.78,
    auditFlag: 0.80
  },
  intimacyThresholds: {
    minBond: 45,
    minSpark: 40
  },
  defaultWeftVars: { ...DEFAULT_WEFT_VARS }
};
