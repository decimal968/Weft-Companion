import type { PromptVariableType, PromptVariableOptionDTO } from './spindle';

export type OwnershipMode = 'preset' | 'assisted' | 'extension';

export interface OwnershipConfig {
  sceneClock: OwnershipMode;
  worldState: OwnershipMode;
  relations: OwnershipMode;
  status: OwnershipMode;
  choices: OwnershipMode;
  dice: OwnershipMode;
  timeskip: OwnershipMode;
}

export interface DecisionDirectorConfig {
  enabled: boolean;
  preTurnEnabled: boolean;
  postTurnEnabled: boolean;
  connectionId: string;
  model: string;
  timeoutMs: number;
  confidenceThreshold: number;
  maxInjectedModules: number;
}

export interface GuardrailsConfig {
  healUnclosedTags: boolean;
  enforceClockContinuity: boolean;
  preserveLoreDefinitions: boolean;
  stripRollTagsFromHistory: boolean;
  cacheSafeInjection: boolean;
}

export interface UiConfig {
  theme: string;
  compactCards: boolean;
  showDiagnostics: boolean;
  showSecretsByDefault: boolean;
}

export interface WeftConfig {
  schemaVersion: 4;
  ownership: OwnershipConfig;
  decisionDirector: DecisionDirectorConfig;
  guardrails: GuardrailsConfig;
  ui: UiConfig;
}

export interface DynamicModule {
  id: string;
  name: string;
  category: string;
  enabled: boolean;
  threshold: number;
  question: string;
  directive: string;
}

export interface ClockState {
  weekday: string;
  day: number | null;
  month: string;
  time24: string;
  minutesOfDay: number | null;
  rawDateLabel: string;
  dayIndex: number;
}

export interface SceneState {
  location: string;
  mood: string;
  style: 'cine' | 'slim' | 'plain';
  theme: string;
  raw: string;
  clock: ClockState;
  updatedAtTurn: number;
}

export interface QuestObjective {
  text: string;
  done: boolean;
}

export interface QuestEntry {
  id: string;
  title: string;
  objectives: QuestObjective[];
  reward: string;
  penalty: string;
  status: 'active' | 'completed' | 'failed';
  updatedAtTurn: number;
}

export interface PlayerStatusState {
  name: string;
  level: number | null;
  hp: string;
  mp: string;
  sp: string;
  xp: string;
  stats: Record<string, string>;
  points: number | null;
  cash: string;
  weapons: string[];
  bag: string[];
  effects: Array<{ name: string; remainingTurns: number | null; raw: string }>;
  quests: QuestEntry[];
  location: string;
  appearance: string;
  extraFields: Record<string, string>;
}

export interface RelationLink {
  target: string;
  label: string;
  attitude: string;
  raw: string;
}

export interface CastMemberState {
  id: string;
  name: string;
  isPc: boolean;
  location: string;
  mood: string;
  bond: number | null;
  spark: number | null;
  heat: number | null;
  thinking: string;
  want: string;
  secret: string;
  offscreen: string;
  relations: RelationLink[];
  attributes: string[];
  extraFields: Record<string, string>;
  lastSeenTurn: number;
}

export interface WorldThread {
  id: string;
  text: string;
  status: 'active' | 'resolved';
  updatedAtTurn: number;
}

export interface WorldSeed {
  id: string;
  label: string;
  count: number;
  max: number | null;
  raw: string;
  updatedAtTurn: number;
}

export interface WorldTimer {
  id: string;
  label: string;
  remaining: number;
  unit: string;
  expired: boolean;
  raw: string;
  updatedAtTurn: number;
}

export interface TimeskipRecord {
  turn: number;
  duration: string;
  summary: string;
  raw: string;
}

export interface WorldLedgerState {
  arc: string;
  phase: string;
  threads: WorldThread[];
  seeds: WorldSeed[];
  timers: WorldTimer[];
  timeskips: TimeskipRecord[];
}

export interface LoreEntry {
  term: string;
  definition: string;
  firstSeenTurn: number;
  lastSeenTurn: number;
}

export interface ItemCardEntry {
  id: string;
  title: string;
  kind: string;
  theme: string;
  description: string;
  detail: string;
  turn: number;
}

export interface NoticeEntry {
  id: string;
  kind: string;
  text: string;
  turn: number;
}

export interface DocumentArtifact {
  id: string;
  kind: 'note' | 'sign' | 'screen' | 'record';
  title: string;
  from?: string;
  theme?: string;
  body: string;
  turn: number;
}

export interface CommsMessage {
  sender: string;
  text: string;
  timestamp?: string;
  isSelf?: boolean;
}

export interface CommsThread {
  id: string;
  platform: 'phone' | 'discord' | 'twitter';
  title: string;
  participants: string[];
  messages: CommsMessage[];
  replies: string[];
  turn: number;
}

export interface DiceRollEntry {
  id: string;
  source: 'player' | 'model';
  kind: string;
  expression: string;
  roll: number | null;
  total: number | null;
  outcome: string;
  raw: string;
  turn: number;
}

export interface InnerChatterEntry {
  id: string;
  speaker: string;
  text: string;
  turn: number;
}

export interface ChoiceOption {
  index: number;
  kind: string;
  action: string;
  speech: string;
  stakes: string;
  requirement: string;
  raw: string;
}

export interface CodexState {
  lore: Record<string, LoreEntry>;
  items: ItemCardEntry[];
  notices: NoticeEntry[];
  artifacts: DocumentArtifact[];
  comms: CommsThread[];
  diceLog: DiceRollEntry[];
  chatter: InnerChatterEntry[];
}

export interface ProcessedMessageStamp {
  messageId: string;
  swipeId: string;
  contentHash: string;
  turnNumber: number;
  processedAt: number;
}

export interface DiagnosticsSnapshot {
  lastPreTurnAt: number | null;
  lastPostTurnAt: number | null;
  lastGenerationType: string;
  decisionCapabilityAvailable: boolean;
  lastDecisionLatencyMs: number | null;
  lastDecisionMode: 'model' | 'fallback' | 'skipped';
  lastDecisionError: string | null;
  lastInjectedModules: string[];
  lastPresetId: string | null;
  lastPresetSyncError: string | null;
  healedTagCount: number;
  clockRolloverWarnings: string[];
}

export interface ChatState {
  schemaVersion: 4;
  chatId: string;
  turnCount: number;
  scene: SceneState;
  player: PlayerStatusState;
  cast: Record<string, CastMemberState>;
  world: WorldLedgerState;
  codex: CodexState;
  choices: ChoiceOption[];
  processedMessages: Record<string, ProcessedMessageStamp>;
  pendingRoll: DiceRollEntry | null;
  pendingTimeskip: string | null;
  diagnostics: DiagnosticsSnapshot;
  updatedAt: number;
}

export interface ParsedTurn {
  healed: boolean;
  healedTags: string[];
  scene: Omit<SceneState, 'updatedAtTurn'> | null;
  pcFields: Record<string, string>;
  npcs: Array<{
    name: string;
    fields: Record<string, string>;
  }>;
  offscreen: Array<{
    name: string;
    activity: string;
    bond: number | null;
    spark: number | null;
  }>;
  relations: Array<{
    name: string;
    links: RelationLink[];
    attributes: string[];
  }>;
  status: Partial<PlayerStatusState> | null;
  threads: string[];
  seeds: Array<{ label: string; count: number; max: number | null; raw: string }>;
  timers: Array<{ label: string; remaining: number; unit: string; raw: string }>;
  arc: string | null;
  phase: string | null;
  timeskips: Array<{ duration: string; summary: string; raw: string }>;
  choices: ChoiceOption[];
  lore: Array<{ term: string; definition: string }>;
  items: Array<Omit<ItemCardEntry, 'id' | 'turn'>>;
  notices: Array<{ kind: string; text: string }>;
  artifacts: Array<Omit<DocumentArtifact, 'id' | 'turn'>>;
  comms: Array<Omit<CommsThread, 'id' | 'turn'>>;
  dice: Array<Omit<DiceRollEntry, 'id' | 'turn'>>;
  chatter: Array<{ speaker: string; text: string }>;
}

export interface PresetVariableInfo {
  blockId: string;
  blockName: string;
  name: string;
  label: string;
  type: PromptVariableType;
  value: unknown;
  options?: PromptVariableOptionDTO[];
  min?: number;
  max?: number;
  step?: number;
}

export interface PresetBridgeSnapshot {
  presetId: string | null;
  presetName: string;
  source: string;
  cacheRevision: number | null;
  variables: PresetVariableInfo[];
  error?: string;
}

export interface DecisionPreTurnResult {
  mode: 'model' | 'fallback' | 'skipped';
  latencyMs: number;
  activatedModules: DynamicModule[];
  pacingCue: string;
  tensionScore: number | null;
  error?: string;
}
