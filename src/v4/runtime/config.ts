/**
 * Weft Companion v4
 * Configuration, mechanic ownership, Decision profiles, themes,
 * Home layout presets and custom dynamic modules.
 */

import { clamp, isRecord, nonEmptyString, probability } from "../foundation/common";
import type { MechanicOwnership } from "../engine/meters";

export const COMPANION_VERSION = "4.9.0";

export const COMPANION_THEMES = [
  "nocturne",
  "aurora",
  "terracotta",
  "paper",
  "obsidian",
  "cobalt",
  "emerald",
  "violet",
  "amber",
  "slate",
  "rose",
  "crimson",
  "ivory",
] as const;

export type CompanionTheme = typeof COMPANION_THEMES[number];

export const DECISION_PROFILES = [
  "deterministic",
  "fast",
  "balanced",
  "thorough",
  "custom",
] as const;

export type DecisionProfile = typeof DECISION_PROFILES[number];

export const HOME_PRESETS = [
  "adaptive",
  "relationship",
  "adventure",
  "minimal",
] as const;

export type HomePreset = typeof HOME_PRESETS[number];

export const HOME_CARD_IDS = [
  "scene",
  "turn_changes",
  "actions",
  "cast",
  "rpg",
  "quests",
  "events",
] as const;

export type HomeCardId = typeof HOME_CARD_IDS[number];

export const SURPRISE_SOURCE_KEYS = [
  "anatomy",
  "powers",
  "personality",
  "initiative",
  "setting",
  "mishap",
] as const;

export type SurpriseSourceKey = typeof SURPRISE_SOURCE_KEYS[number];

export const FLOATING_TAB_IDS = [
  "home",
  "cast",
  "threads",
  "world",
  "codex",
  "more",
] as const;

export type FloatingTabId = typeof FLOATING_TAB_IDS[number];

export type ComposerSendMode = "insert" | "send" | "preview";
export type MemoryRecallMode = "full" | "state_only";
export type TouchScrollMode = "auto" | "native" | "guarded";
export type DirectorPromptDelivery = "injection" | "macros";
export type DirectorPromptRole = "system" | "user" | "assistant";
export type DirectorPromptPosition = "post_history" | "pre_history" | "prompt_end" | "in_history";

export interface DirectorPromptPlacement {
  role: DirectorPromptRole;
  position: DirectorPromptPosition;
  depth: number;
}

export interface PromptDeliveryConfig {
  delivery: DirectorPromptDelivery;
  placement: DirectorPromptPlacement;
}

export type WorldBookSelectionMode = "auto" | "manual";

export interface WorldBookContextConfig {
  enabled: boolean;
  mode: WorldBookSelectionMode;
  bookIds: string[];
  maxChars: number;
  feedPreTurn: boolean;
  feedPostTurn: boolean;
  dedupeRecall: boolean;
}

export function normalizeWorldBookContext(raw: unknown): WorldBookContextConfig {
  const rec = isRecord(raw) ? raw : {};
  const seen = new Set<string>();
  const bookIds: string[] = [];
  if (Array.isArray(rec.bookIds)) {
    for (const id of rec.bookIds) {
      if (typeof id !== "string") continue;
      const trimmed = id.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      bookIds.push(trimmed);
      if (bookIds.length >= 12) break;
    }
  }
  const maxRaw = typeof rec.maxChars === "number" && Number.isFinite(rec.maxChars) ? rec.maxChars : 900;
  const mode: WorldBookSelectionMode = rec.mode === "manual" ? "manual" : "auto";
  return {
    enabled: typeof rec.enabled === "boolean" ? rec.enabled : true,
    mode,
    bookIds,
    maxChars: clamp(Math.round(maxRaw), 200, 2400),
    feedPreTurn: typeof rec.feedPreTurn === "boolean" ? rec.feedPreTurn : true,
    feedPostTurn: typeof rec.feedPostTurn === "boolean" ? rec.feedPostTurn : true,
    dedupeRecall: typeof rec.dedupeRecall === "boolean" ? rec.dedupeRecall : true,
  };
}

export interface CortexMemoryConfig {
  enabled: boolean;
  topK: number;
  maxChars: number;
}

export function normalizeCortexMemory(raw: unknown): CortexMemoryConfig {
  const rec = isRecord(raw) ? raw : {};
  const topK = typeof rec.topK === "number" && Number.isFinite(rec.topK) ? rec.topK : 6;
  const maxChars = typeof rec.maxChars === "number" && Number.isFinite(rec.maxChars) ? rec.maxChars : 600;
  return {
    enabled: typeof rec.enabled === "boolean" ? rec.enabled : false,
    topK: clamp(Math.round(topK), 1, 15),
    maxChars: clamp(Math.round(maxChars), 180, 1600),
  };
}

export function normalizePromptPlacement(raw: unknown): DirectorPromptPlacement {
  const rec = isRecord(raw) ? raw : {};
  const role: DirectorPromptRole =
    rec.role === "user" || rec.role === "assistant" ? rec.role : "system";
  const position: DirectorPromptPosition =
    rec.position === "pre_history" ||
    rec.position === "prompt_end" ||
    rec.position === "in_history"
      ? rec.position
      : "post_history";
  const depthRaw = typeof rec.depth === "number" && Number.isFinite(rec.depth) ? rec.depth : 0;
  return {
    role,
    position,
    depth: clamp(Math.floor(depthRaw), 0, 100),
  };
}

export function normalizePromptDelivery(raw: unknown): PromptDeliveryConfig {
  const rec = isRecord(raw) ? raw : {};
  return {
    delivery: rec.delivery === "macros" ? "macros" : "injection",
    placement: normalizePromptPlacement(rec.placement),
  };
}

export function formatPromptPlacementLabel(placement: DirectorPromptPlacement): string {
  const pos =
    placement.position === "pre_history"
      ? "before chat history"
      : placement.position === "prompt_end"
        ? "after prompt"
        : placement.position === "in_history"
          ? `at depth ${placement.depth}`
          : "after chat history";
  return `${placement.role} · ${pos}`;
}

export interface MechanicOwnershipMap {
  relations: MechanicOwnership;
  world: MechanicOwnership;
  dice: MechanicOwnership;
  surprise: MechanicOwnership;
  rpg: MechanicOwnership;
  audits: MechanicOwnership;
  memory: MechanicOwnership;
  presetSync: MechanicOwnership;
}

export interface CompanionThresholds {
  ooc: number;
  moduleRoute: number;
  intimacyGate: number;
  timerTrigger: number;
  interruptTrigger: number;
  milestone: number;
  auditFlag: number;
}

export interface DynamicModuleDefinition {
  id: string;
  title: string;
  enabled: boolean;
  mode: "native" | "assist" | "dynamic";
  trigger: string;
  priority: number;
  cooldownTurns: number;
  minConfidence: number;
  maxChars: number;
  content: string;
}

export interface CompanionFeatures {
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
  lengthGuardrail: boolean;
  autoCorrect: boolean;
  memoryRecall: boolean;
  intentions: boolean;
  autopilot: boolean;
  seasonalSky: boolean;
  worldTick: boolean;
}

export interface HomeLayoutConfig {
  preset: HomePreset;
  order: HomeCardId[];
  hidden: HomeCardId[];
}

export interface CompanionConfig {
  schemaVersion: number;
  enabled: boolean;

  theme: CompanionTheme;
  decisionProfile: DecisionProfile;
  decisionConnectionId: string;
  /** LLM profile for the NPC intention writer. Empty = the active connection. */
  intentionConnectionId: string;
  decisionModel: string;
  preTurnTimeoutMs: number;
  postTurnTimeoutMs: number;

  composerSendMode: ComposerSendMode;
  autoRevealSpoilers: boolean;
  floatingButton: boolean;
  floatingTabs: FloatingTabId[];
  /** Set once the Threads tab has been offered to a saved tab order. */
  threadsTabAdded: boolean;
  dialogueColors: boolean;
  touchScrollMode: TouchScrollMode;
  promptDelivery: PromptDeliveryConfig;
  worldBookContext: WorldBookContextConfig;
  cortexMemory: CortexMemoryConfig;
  memoryRecallMode: MemoryRecallMode;
  memoryRecallIncludeSecrets: boolean;

  features: CompanionFeatures;
  ownership: MechanicOwnershipMap;
  surpriseSources: Record<SurpriseSourceKey, boolean>;
  surpriseChance: number;
  thresholds: CompanionThresholds;
  intimacyThresholds: {
    minBond: number;
    minSpark: number;
  };
  homeLayout: HomeLayoutConfig;
}

export const DECISION_PROFILE_TIMEOUTS: Record<
  Exclude<DecisionProfile, "custom">,
  { preTurnMs: number; postTurnMs: number; enablePre: boolean; enablePost: boolean; enableAudits: boolean }
> = {
  deterministic: { preTurnMs: 0, postTurnMs: 0, enablePre: false, enablePost: false, enableAudits: false },
  fast: { preTurnMs: 3000, postTurnMs: 5000, enablePre: true, enablePost: true, enableAudits: false },
  balanced: { preTurnMs: 5500, postTurnMs: 8000, enablePre: true, enablePost: true, enableAudits: true },
  thorough: { preTurnMs: 9000, postTurnMs: 14000, enablePre: true, enablePost: true, enableAudits: true },
};

export const HOME_LAYOUT_PRESETS: Record<HomePreset, HomeLayoutConfig> = {
  adaptive: {
    preset: "adaptive",
    order: ["scene", "cast", "events", "quests", "rpg", "turn_changes", "actions"],
    hidden: ["actions"],
  },
  relationship: {
    preset: "relationship",
    order: ["scene", "cast", "events", "quests", "turn_changes", "rpg", "actions"],
    hidden: ["rpg", "actions"],
  },
  adventure: {
    preset: "adventure",
    order: ["scene", "rpg", "quests", "events", "cast", "turn_changes", "actions"],
    hidden: ["actions"],
  },
  minimal: {
    preset: "minimal",
    order: ["scene", "cast", "events", "quests", "turn_changes", "rpg", "actions"],
    hidden: ["events", "quests", "turn_changes", "actions"],
  },
};

export function createDefaultConfig(): CompanionConfig {
  return {
    schemaVersion: 4,
    enabled: true,
    theme: "nocturne",
    decisionProfile: "balanced",
    decisionConnectionId: "",
  intentionConnectionId: "",
    decisionModel: "",
    preTurnTimeoutMs: 5500,
    postTurnTimeoutMs: 8000,
    composerSendMode: "insert",
    autoRevealSpoilers: false,
    floatingButton: true,
    floatingTabs: [...FLOATING_TAB_IDS],
    threadsTabAdded: true,
    dialogueColors: true,
    touchScrollMode: "auto",
    promptDelivery: {
      delivery: "injection",
      placement: {
        role: "system",
        position: "post_history",
        depth: 0,
      },
    },
    worldBookContext: {
      enabled: true,
      mode: "auto",
      bookIds: [],
      maxChars: 900,
      feedPreTurn: true,
      feedPostTurn: true,
      dedupeRecall: true,
    },
    cortexMemory: {
      enabled: false,
      topK: 6,
      maxChars: 600,
    },
    memoryRecallMode: "full",
    memoryRecallIncludeSecrets: true,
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
      slopTelemetry: true,
      lengthGuardrail: true,
      autoCorrect: true,
      memoryRecall: true,
      intentions: false,
      autopilot: false,
      seasonalSky: false,
      worldTick: true,
    },
    ownership: {
      relations: "assisted",
      world: "assisted",
      dice: "native",
      surprise: "native",
      rpg: "native",
      audits: "assisted",
      memory: "managed",
      presetSync: "managed",
    },
    surpriseSources: {
      anatomy: true,
      powers: true,
      personality: true,
      initiative: true,
      setting: true,
      mishap: true,
    },
    surpriseChance: 0.35,
    thresholds: {
      ooc: 0.75,
      moduleRoute: 0.65,
      intimacyGate: 0.7,
      timerTrigger: 0.72,
      interruptTrigger: 0.72,
      milestone: 0.78,
      auditFlag: 0.8,
    },
    intimacyThresholds: {
      minBond: 45,
      minSpark: 40,
    },
    homeLayout: {
      preset: "adaptive",
      order: [...HOME_LAYOUT_PRESETS.adaptive.order],
      hidden: [...HOME_LAYOUT_PRESETS.adaptive.hidden],
    },
  };
}

export function createDefaultModules(): DynamicModuleDefinition[] {
  return [
    {
      id: "phone_text",
      title: "Texting & Phone",
      enabled: true,
      mode: "dynamic",
      trigger: "phone_text",
      priority: 80,
      cooldownTurns: 0,
      minConfidence: 0.65,
      maxChars: 520,
      content:
        "[Weft Dynamic Module · Texting]\nRender phone messages using Weft's [imsg] / [imreplies] texting format. Keep texts short, realistic, and true to each character's texting habits, punctuation, and timing. Do not narrate duplicate dialogue outside the message bubbles.",
    },
    {
      id: "social_media",
      title: "Social Feeds",
      enabled: true,
      mode: "dynamic",
      trigger: "social_media",
      priority: 75,
      cooldownTurns: 0,
      minConfidence: 0.65,
      maxChars: 520,
      content:
        "[Weft Dynamic Module · Social Media]\nFormat social posts, comments, or live chats using Weft's native platform tags (Discord, Twitter Classic, Instagram, Tumblr, or Twitch) matching the platform in scene. Keep handles, timestamps, and replies grounded and brief.",
    },
    {
      id: "document",
      title: "Textual Forms",
      enabled: true,
      mode: "dynamic",
      trigger: "document",
      priority: 70,
      cooldownTurns: 0,
      minConfidence: 0.65,
      maxChars: 520,
      content:
        "[Weft Dynamic Module · Textual Forms]\nFormat in-world written artifacts inside the appropriate Weft block tag ([DOCUMENT], [RECORD], [TRANSCRIPT], [LETTER], [LOG], [ARCHIVE], [CLIPPING], or [ANNOTATION]) with authentic voice and setting details.",
    },
    {
      id: "prop",
      title: "Visual Prop",
      enabled: true,
      mode: "dynamic",
      trigger: "needs_prop",
      priority: 60,
      cooldownTurns: 2,
      minConfidence: 0.65,
      maxChars: 420,
      content:
        "[Weft Dynamic Module · Visual Prop]\nWhen a tangible physical object is focal to this beat, include a compact <prop> block or <item k=\"got|found|clue|lost\"> tag so it registers in the story codex.",
    },
    {
      id: "intimate_guide",
      title: "Intimacy Register",
      enabled: true,
      mode: "dynamic",
      trigger: "intimate",
      priority: 90,
      cooldownTurns: 0,
      minConfidence: 0.7,
      maxChars: 520,
      content:
        "[Weft Dynamic Module · Intimacy Register]\nHonor the active sex_pace, explicit_vocab, sex_register, and partner_agency settings. Use grounded sensory detail, character-specific voice (<vox>) and body sounds (<sfx>) naturally without rushing escalation.",
    },
  ];
}

const VALID_OWNERSHIP = new Set<MechanicOwnership>([
  "native",
  "assisted",
  "managed",
  "disabled",
]);

function normOwnership(value: unknown, fallback: MechanicOwnership): MechanicOwnership {
  return typeof value === "string" && VALID_OWNERSHIP.has(value as MechanicOwnership)
    ? (value as MechanicOwnership)
    : fallback;
}

export function normalizeConfig(raw: unknown): CompanionConfig {
  const base = createDefaultConfig();
  if (!isRecord(raw)) return base;

  if (typeof raw.enabled === "boolean") base.enabled = raw.enabled;
  if (typeof raw.theme === "string" && (COMPANION_THEMES as readonly string[]).includes(raw.theme)) {
    base.theme = raw.theme as CompanionTheme;
  }
  if (typeof raw.decisionProfile === "string" && (DECISION_PROFILES as readonly string[]).includes(raw.decisionProfile)) {
    base.decisionProfile = raw.decisionProfile as DecisionProfile;
  }
  if (typeof raw.intentionConnectionId === "string") base.intentionConnectionId = raw.intentionConnectionId.trim();
  if (typeof raw.decisionConnectionId === "string") base.decisionConnectionId = raw.decisionConnectionId.trim();
  if (typeof raw.decisionModel === "string") base.decisionModel = raw.decisionModel.trim();
  if (typeof raw.preTurnTimeoutMs === "number" && Number.isFinite(raw.preTurnTimeoutMs)) {
    base.preTurnTimeoutMs = clamp(Math.round(raw.preTurnTimeoutMs), 0, 18000);
  }
  if (typeof raw.postTurnTimeoutMs === "number" && Number.isFinite(raw.postTurnTimeoutMs)) {
    base.postTurnTimeoutMs = clamp(Math.round(raw.postTurnTimeoutMs), 0, 25000);
  }
  if (raw.composerSendMode === "insert" || raw.composerSendMode === "send" || raw.composerSendMode === "preview") {
    base.composerSendMode = raw.composerSendMode;
  }
  if (typeof raw.autoRevealSpoilers === "boolean") base.autoRevealSpoilers = raw.autoRevealSpoilers;
  if (typeof raw.floatingButton === "boolean") base.floatingButton = raw.floatingButton;
  if (typeof raw.dialogueColors === "boolean") base.dialogueColors = raw.dialogueColors;
  if (Array.isArray(raw.floatingTabs)) {
    const valid = new Set<string>(FLOATING_TAB_IDS);
    const seen = new Set<FloatingTabId>();
    const next: FloatingTabId[] = [];
    for (const item of raw.floatingTabs) {
      if (typeof item === "string" && valid.has(item) && !seen.has(item as FloatingTabId)) {
        seen.add(item as FloatingTabId);
        next.push(item as FloatingTabId);
      }
    }
    // Orders saved before the Threads tab existed get it once, next to Cast
    if (raw.threadsTabAdded !== true && next.includes("cast") && !next.includes("threads")) {
      next.splice(next.indexOf("cast") + 1, 0, "threads");
    }
    if (next.length > 0) base.floatingTabs = next;
  }
  if (raw.touchScrollMode === "auto" || raw.touchScrollMode === "native" || raw.touchScrollMode === "guarded") {
    base.touchScrollMode = raw.touchScrollMode;
  }
  if (isRecord(raw.promptDelivery)) {
    base.promptDelivery = normalizePromptDelivery(raw.promptDelivery);
  }
  if (isRecord(raw.worldBookContext)) {
    base.worldBookContext = normalizeWorldBookContext(raw.worldBookContext);
  }
  if (isRecord(raw.cortexMemory)) {
    base.cortexMemory = normalizeCortexMemory(raw.cortexMemory);
  }
  if (raw.memoryRecallMode === "full" || raw.memoryRecallMode === "state_only") {
    base.memoryRecallMode = raw.memoryRecallMode;
  }
  if (typeof raw.memoryRecallIncludeSecrets === "boolean") {
    base.memoryRecallIncludeSecrets = raw.memoryRecallIncludeSecrets;
  }

  if (isRecord(raw.features)) {
    for (const key of Object.keys(base.features) as (keyof CompanionFeatures)[]) {
      if (typeof raw.features[key] === "boolean") {
        base.features[key] = raw.features[key] as boolean;
      }
    }
  }

  if (isRecord(raw.ownership)) {
    for (const key of Object.keys(base.ownership) as (keyof MechanicOwnershipMap)[]) {
      base.ownership[key] = normOwnership(raw.ownership[key], base.ownership[key]);
    }
  }

  if (isRecord(raw.surpriseSources)) {
    for (const key of SURPRISE_SOURCE_KEYS) {
      if (typeof raw.surpriseSources[key] === "boolean") {
        base.surpriseSources[key] = raw.surpriseSources[key] as boolean;
      }
    }
  }

  const sc = probability(raw.surpriseChance);
  if (sc !== null) base.surpriseChance = sc;

  if (isRecord(raw.thresholds)) {
    for (const key of Object.keys(base.thresholds) as (keyof CompanionThresholds)[]) {
      const p = probability(raw.thresholds[key]);
      if (p !== null) base.thresholds[key] = p;
    }
  }

  if (isRecord(raw.intimacyThresholds)) {
    if (typeof raw.intimacyThresholds.minBond === "number" && Number.isFinite(raw.intimacyThresholds.minBond)) {
      base.intimacyThresholds.minBond = clamp(Math.round(raw.intimacyThresholds.minBond), 0, 100);
    }
    if (typeof raw.intimacyThresholds.minSpark === "number" && Number.isFinite(raw.intimacyThresholds.minSpark)) {
      base.intimacyThresholds.minSpark = clamp(Math.round(raw.intimacyThresholds.minSpark), 0, 100);
    }
  }

  if (isRecord(raw.homeLayout)) {
    const preset =
      typeof raw.homeLayout.preset === "string" && (HOME_PRESETS as readonly string[]).includes(raw.homeLayout.preset)
        ? (raw.homeLayout.preset as HomePreset)
        : base.homeLayout.preset;
    base.homeLayout.preset = preset;
    if (Array.isArray(raw.homeLayout.order)) {
      const valid = raw.homeLayout.order.filter(
        (id): id is HomeCardId => typeof id === "string" && (HOME_CARD_IDS as readonly string[]).includes(id),
      );
      const unique = [...new Set(valid)];
      for (const id of HOME_CARD_IDS) {
        if (!unique.includes(id)) unique.push(id);
      }
      base.homeLayout.order = unique;
    }
    if (Array.isArray(raw.homeLayout.hidden)) {
      base.homeLayout.hidden = [
        ...new Set(
          raw.homeLayout.hidden.filter(
            (id): id is HomeCardId => typeof id === "string" && (HOME_CARD_IDS as readonly string[]).includes(id),
          ),
        ),
      ];
    }
  }

  return base;
}

export function normalizeModules(raw: unknown): DynamicModuleDefinition[] {
  const defaults = createDefaultModules();
  if (!raw) return defaults;

  // Support v3 flat Record<string, string> format seamlessly
  if (isRecord(raw) && !Array.isArray(raw)) {
    const byId = new Map(defaults.map(m => [m.id, { ...m }]));
    for (const [id, text] of Object.entries(raw)) {
      if (typeof text !== "string" || !text.trim()) continue;
      const existing = byId.get(id);
      if (existing) {
        existing.content = text;
      } else {
        byId.set(id, {
          id,
          title: id.replace(/_/g, " "),
          enabled: true,
          mode: "dynamic",
          trigger: id,
          priority: 50,
          cooldownTurns: 0,
          minConfidence: 0.65,
          maxChars: 520,
          content: text,
        });
      }
    }
    return [...byId.values()];
  }

  if (!Array.isArray(raw)) return defaults;

  const result: DynamicModuleDefinition[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = nonEmptyString(item.id);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const content = typeof item.content === "string" ? item.content : "";
    const mode = item.mode === "native" || item.mode === "assist" || item.mode === "dynamic"
      ? item.mode
      : "dynamic";
    result.push({
      id,
      title: nonEmptyString(item.title) ?? id,
      enabled: typeof item.enabled === "boolean" ? item.enabled : true,
      mode,
      trigger: nonEmptyString(item.trigger) ?? id,
      priority: typeof item.priority === "number" && Number.isFinite(item.priority)
        ? clamp(Math.round(item.priority), 0, 100)
        : 50,
      cooldownTurns: typeof item.cooldownTurns === "number" && Number.isFinite(item.cooldownTurns)
        ? clamp(Math.round(item.cooldownTurns), 0, 20)
        : 0,
      minConfidence: probability(item.minConfidence) ?? 0.65,
      maxChars: typeof item.maxChars === "number" && Number.isFinite(item.maxChars)
        ? clamp(Math.round(item.maxChars), 100, 1200)
        : 520,
      content,
    });
  }

  return result.length ? result : defaults;
}

export function effectiveDecisionBudgets(config: CompanionConfig): {
  preTurnMs: number;
  postTurnMs: number;
  enablePre: boolean;
  enablePost: boolean;
  enableAudits: boolean;
} {
  if (config.decisionProfile === "custom") {
    return {
      preTurnMs: config.preTurnTimeoutMs,
      postTurnMs: config.postTurnTimeoutMs,
      enablePre: config.features.preTurnDirector && config.preTurnTimeoutMs > 0,
      enablePost: config.features.postTurnStateEngine && config.postTurnTimeoutMs > 0,
      enableAudits: config.features.semanticAuditor,
    };
  }
  const profile = DECISION_PROFILE_TIMEOUTS[config.decisionProfile];
  return {
    preTurnMs: profile.preTurnMs,
    postTurnMs: profile.postTurnMs,
    enablePre: profile.enablePre && config.features.preTurnDirector,
    enablePost: profile.enablePost && config.features.postTurnStateEngine,
    enableAudits: profile.enableAudits && config.features.semanticAuditor,
  };
}
