export type FallSpeed = 'realistic' | 'slow' | 'moderate' | 'fast';
export type SexPace = 'quick' | 'normal' | 'linger' | 'drawn';
export type IntimacyGate = 'earned' | 'open' | 'override';
export type DiceMode = 'off' | 'choices' | 'player' | 'everyone';
export type ReplyLength = 'short' | 'medium' | 'long' | 'brief';
export type EndingType = 'question_or_offer' | 'action_beat' | 'dialogue' | 'atmosphere';
export type StoryArc = 'setup' | 'escalation' | 'complication' | 'crisis' | 'resolution';
export type StoryPhase = 'Early Simmer' | 'Building' | 'Midpoint Tension' | 'Climax' | 'Breather';
export type SurpriseSource = 'anatomy' | 'powers' | 'personality' | 'initiative' | 'setting' | 'mishap';

export interface WeftVars {
  content_mode: 'explicit' | 'fade' | 'clean';
  card_theme: string;
  bubble_style: 'off' | 'card' | 'rail' | 'novel' | 'letter';
  pace: 'slow' | 'steady' | 'brisk';
  reply_length: ReplyLength;
  paragraph_cap: number;
  fall_speed: FallSpeed;
  intimacy_gate: IntimacyGate;
  sex_pace: SexPace;
  surprise_chance: number;
  dice_mode: DiceMode;
  interrupt_rate: 'never' | 'rare' | 'normal' | 'often';
  backbone: 'standard' | 'strong' | 'unyielding';
  address_culture: 'auto' | 'indian' | 'western';
  language: string;
  system_mode: 'off' | 'on';
  anti_slop: 'off' | 'standard' | 'strict';
}

export interface ExtensionConfig {
  enabled: boolean;
  decisionConnectionId: string;
  decisionModel: string;
  /** True once the user has pressed "Save Default"; Reset is disabled until then so it can never overwrite the preset with built-in guesses. */
  defaultsSaved: boolean;
  features: {
    preTurnDirector: boolean;
    dynamicModuleRouter: boolean;
    slowBurnGatekeeper: boolean;
    surpriseRoller: boolean;
    diceArbiter: boolean;
    postTurnStateEngine: boolean;
    semanticAuditor: boolean;
    clockValidator: boolean;
    xmlAutoHealer: boolean;
    slopTelemetry: boolean;
  };
  surpriseSources: Record<SurpriseSource, boolean>;
  thresholds: {
    ooc: number;
    moduleRoute: number;
    intimacyGate: number;
    diceTrigger: number;
    timerTrigger: number;
    interruptTrigger: number;
    milestone: number;
    auditFlag: number;
  };
  intimacyThresholds: {
    minBond: number;
    minSpark: number;
  };
  defaultWeftVars: WeftVars;
}

export interface NpcRecord {
  name: string;
  role: string;
  address: string;
  mood: string;
  want: string;
  secret?: string;
  bond: number;
  spark: number;
  heat: number;
  color: string;
  present: boolean;
  lastUpdatedTurn: number;
}

export interface StoryTimer {
  id: string;
  label: string;
  kind: 'thread' | 'seed' | 'timer';
  dueHint?: string;
  resolved: boolean;
  createdAtTurn: number;
  lastFiredTurn?: number;
}

export interface CodexItem {
  id: string;
  kind: 'got' | 'found' | 'clue' | 'lost';
  text: string;
  turn: number;
}

export interface LoreEntry {
  term: string;
  definition: string;
  turn: number;
}

export interface PropEntry {
  id: string;
  tag: string;
  title: string;
  content: string;
  turn: number;
}

export interface TimeskipRecord {
  id: string;
  from: string;
  length: string;
  to: string;
  summary: string;
  turn: number;
}

export interface CyoaChoice {
  index: number;
  kind: string;
  heat: number;
  text: string;
  stakes: string;
  requirement: string;
  modifier: number;
}

export interface StatusWindowData {
  hp?: string;
  mp?: string;
  sp?: string;
  xp?: string;
  points: number;
  stats: Record<string, number>;
  gear: string[];
  skills: string[];
  effects: string[];
  quests: string[];
  cash?: string;
  updatedTurn: number;
}

export interface SceneClock {
  weekday: string;
  day: number;
  month: string;
  hour: number;
  minute: number;
  raw: string;
}

export interface AuditFlag {
  code: 'godmode' | 'omniscience' | 'address_slip' | 'backbone_fold' | 'clock_drift' | 'length_overshoot';
  label: string;
  confidence: number;
  detail: string;
  dismissed?: boolean;
}

export interface TurnTelemetry {
  turn: number;
  messageId?: string;
  words: number;
  paragraphs: number;
  wordCap: number;
  paragraphCap: number;
  slopHits: string[];
  clockWarning?: string;
  auditFlags: AuditFlag[];
}

export interface DecisionLogEntry {
  phase: 'pre' | 'post';
  turn: number;
  model?: string;
  summary: string;
  injectedModules?: string[];
  diceRoll?: string;
  meterDeltas?: { bond: number; spark: number; heat: number; milestone: boolean; focus?: string };
  timestamp: string;
}


export interface PresetSyncInfo {
  connected: boolean;
  presetId: string | null;
  presetName: string;
  isWeftPreset: boolean;
  presetVars: Record<string, unknown>;
  /** Read-only notes about how the companion cooperates with the preset's own features. */
  notes: string[];
}

export interface ChatState {
  chatId: string;
  turnCount: number;
  intimacyTurnCount: number;
  consecutiveLengthOvershoots: number;
  clock: SceneClock | null;
  place: string;
  weather: string;
  arc: StoryArc;
  phase: StoryPhase;
  recentEndings: EndingType[];
  npcs: Record<string, NpcRecord>;
  timers: StoryTimer[];
  timeskips: TimeskipRecord[];
  items: CodexItem[];
  lore: LoreEntry[];
  props: PropEntry[];
  lastChoices: CyoaChoice[];
  statusWindow: StatusWindowData | null;
  decisionLog: DecisionLogEntry[];
  weftVars: WeftVars;
  lastTelemetry: TurnTelemetry | null;
  presetSync?: PresetSyncInfo;
  /** State as it was before the last reply was processed, so a swipe/regenerate of the same message can be undone first. */
  turnSnapshot?: { messageId: string; data: string };
}
