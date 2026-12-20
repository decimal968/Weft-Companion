import type { WeftConfig, ChatState, DynamicModule } from './types';

export const EXTENSION_ID = 'weft_companion';
export const SCHEMA_VERSION = 4 as const;

export const RPC_METHODS = {
  GET_STATE: 'weft.getState',
  GET_CONFIG: 'weft.getConfig',
  SAVE_CONFIG: 'weft.saveConfig',
  GET_MODULES: 'weft.getModules',
  SAVE_MODULES: 'weft.saveModules',
  REBUILD_CHAT: 'weft.rebuildChat',
  QUEUE_ROLL: 'weft.queueRoll',
  QUEUE_TIMESKIP: 'weft.queueTimeskip',
  CLEAR_PENDING: 'weft.clearPending',
  GET_PRESET_SNAPSHOT: 'weft.getPresetSnapshot',
  SET_PRESET_VARIABLE: 'weft.setPresetVariable',
  LIST_DECISION_CONNECTIONS: 'weft.listDecisionConnections',
  LIST_DECISION_MODELS: 'weft.listDecisionModels',
  TEST_DECISION_MODEL: 'weft.testDecisionModel',
} as const;

export const RPC_EVENTS = {
  STATE_UPDATED: 'weft.stateUpdated',
  CONFIG_UPDATED: 'weft.configUpdated',
  PRESET_UPDATED: 'weft.presetUpdated',
} as const;

export const DEFAULT_CONFIG: WeftConfig = {
  schemaVersion: 4,
  ownership: {
    sceneClock: 'assisted',
    worldState: 'assisted',
    relations: 'assisted',
    status: 'assisted',
    choices: 'assisted',
    dice: 'assisted',
    timeskip: 'assisted',
  },
  decisionDirector: {
    enabled: true,
    preTurnEnabled: true,
    postTurnEnabled: false,
    connectionId: '',
    model: '',
    timeoutMs: 12000,
    confidenceThreshold: 0.55,
    maxInjectedModules: 2,
  },
  guardrails: {
    healUnclosedTags: true,
    enforceClockContinuity: true,
    preserveLoreDefinitions: true,
    stripRollTagsFromHistory: true,
    cacheSafeInjection: true,
  },
  ui: {
    theme: 'crimson',
    compactCards: true,
    showDiagnostics: false,
    showSecretsByDefault: false,
  },
};

export const DEFAULT_MODULES: DynamicModule[] = [
  {
    id: 'slow_burn_tension',
    name: 'Slow-Burn Tension',
    category: 'pacing',
    enabled: true,
    threshold: 0.6,
    question: 'Is there unresolved interpersonal tension, subtext, or emotional restraint in this scene?',
    directive:
      'Hold the tension rather than resolving it early; favor physical subtext, pauses, and unfinished thoughts over overt declarations.',
  },
  {
    id: 'offscreen_ripple',
    name: 'Offscreen World Ripple',
    category: 'world',
    enabled: true,
    threshold: 0.65,
    question:
      'Has enough narrative time passed or a faction/NPC agenda escalated enough to warrant an offscreen development?',
    directive:
      'Advance one offscreen thread or NPC agenda subtly through an environmental cue, message, or rumor rather than an info-dump.',
  },
  {
    id: 'investigation_clue',
    name: 'Clue & Evidence Discipline',
    category: 'mystery',
    enabled: true,
    threshold: 0.6,
    question:
      'Is the player actively investigating, inspecting, or questioning something that could yield concrete evidence?',
    directive:
      'Reward concrete observation with specific, grounded physical details or an <item> clue; keep red herrings plausible and avoid handing out full answers.',
  },
  {
    id: 'friction_and_cost',
    name: 'Friction & Consequence',
    category: 'realism',
    enabled: true,
    threshold: 0.62,
    question: 'Is the player attempting a risky, socially delicate, or resource-constrained action?',
    directive:
      'Introduce natural friction, partial success, or a tangible cost; NPCs protect their own interests and remember slights.',
  },
  {
    id: 'sensory_grounding',
    name: 'Sensory Grounding',
    category: 'craft',
    enabled: true,
    threshold: 0.58,
    question: 'Has the scene shifted location, time of day, or emotional register?',
    directive:
      'Anchor the transition in two crisp sensory details (sound, humidity, light, or posture) without stalling momentum.',
  },
];

// Verified Weft Slow Burn v1.3.0 high-value control keys for quick-sync UI
export const WEFT_KEY_VARIABLES = [
  'card_theme',
  'content_mode',
  'reply_length',
  'pace',
  'difficulty',
  'dice_mode',
  'timeskip',
  'relations',
  'tracker_mode',
  'system_mode',
  'chatter_mode',
  'cyoa',
  'cyoa_count',
  'scene_header_mode',
  'paragraph_cap',
  'surprise',
  'surprise_chance',
] as const;

export const WEFT_THEME_ACCENTS: Record<string, { accent: string; soft: string; label: string }> = {
  crimson: { accent: '#c0394d', soft: 'rgba(192, 57, 77, 0.14)', label: 'Crimson Journal' },
  sakura: { accent: '#d96b8a', soft: 'rgba(217, 107, 138, 0.14)', label: 'Sakura' },
  ocean: { accent: '#2f7fb8', soft: 'rgba(47, 127, 184, 0.14)', label: 'Ocean' },
  ember: { accent: '#d96b27', soft: 'rgba(217, 107, 39, 0.14)', label: 'Ember' },
  forest: { accent: '#2e8b57', soft: 'rgba(46, 139, 87, 0.14)', label: 'Forest' },
  violet: { accent: '#8358c7', soft: 'rgba(131, 88, 199, 0.14)', label: 'Violet' },
  gold: { accent: '#c4962c', soft: 'rgba(196, 150, 44, 0.14)', label: 'Gold' },
  teal: { accent: '#1f8a8a', soft: 'rgba(31, 138, 138, 0.14)', label: 'Teal' },
  mono: { accent: '#8e95a2', soft: 'rgba(142, 149, 162, 0.14)', label: 'Mono' },
};

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

export function createEmptyChatState(chatId: string): ChatState {
  return {
    schemaVersion: SCHEMA_VERSION,
    chatId,
    turnCount: 0,
    scene: {
      location: '',
      mood: '',
      style: 'slim',
      theme: 'crimson',
      raw: '',
      clock: {
        weekday: '',
        day: null,
        month: '',
        time24: '',
        minutesOfDay: null,
        rawDateLabel: '',
        dayIndex: 0,
      },
      updatedAtTurn: 0,
    },
    player: {
      name: '',
      level: null,
      hp: '',
      mp: '',
      sp: '',
      xp: '',
      stats: {},
      points: null,
      cash: '',
      weapons: [],
      bag: [],
      effects: [],
      quests: [],
      location: '',
      appearance: '',
      extraFields: {},
    },
    cast: {},
    world: {
      arc: '',
      phase: '',
      threads: [],
      seeds: [],
      timers: [],
      timeskips: [],
    },
    codex: {
      lore: {},
      items: [],
      notices: [],
      artifacts: [],
      comms: [],
      diceLog: [],
      chatter: [],
    },
    choices: [],
    processedMessages: {},
    pendingRoll: null,
    pendingTimeskip: null,
    diagnostics: {
      lastPreTurnAt: null,
      lastPostTurnAt: null,
      lastGenerationType: '',
      decisionCapabilityAvailable: false,
      lastDecisionLatencyMs: null,
      lastDecisionMode: 'skipped',
      lastDecisionError: null,
      lastInjectedModules: [],
      lastPresetId: null,
      lastPresetSyncError: null,
      healedTagCount: 0,
      clockRolloverWarnings: [],
    },
    updatedAt: Date.now(),
  };
}
