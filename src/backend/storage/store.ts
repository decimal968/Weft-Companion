import {
  DEFAULT_CONFIG,
  DEFAULT_MODULES,
  SCHEMA_VERSION,
  createEmptyChatState,
} from '../../shared/constants';
import type { SpindleBackendAPI } from '../../shared/spindle';
import type { ChatState, DynamicModule, WeftConfig } from '../../shared/types';

const CONFIG_PATH = 'config.json';
const MODULES_PATH = 'modules.json';

function statePath(chatId: string): string {
  const safe = chatId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `states/chat_${safe}.json`;
}

function mergeConfig(raw: unknown): WeftConfig {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_CONFIG);
  }
  const r = raw as Record<string, any>;
  return {
    schemaVersion: SCHEMA_VERSION,
    ownership: { ...DEFAULT_CONFIG.ownership, ...(r.ownership ?? {}) },
    decisionDirector: { ...DEFAULT_CONFIG.decisionDirector, ...(r.decisionDirector ?? {}) },
    guardrails: { ...DEFAULT_CONFIG.guardrails, ...(r.guardrails ?? {}) },
    ui: { ...DEFAULT_CONFIG.ui, ...(r.ui ?? {}) },
  };
}

function migrateChatState(chatId: string, raw: unknown): ChatState {
  const base = createEmptyChatState(chatId);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, any>;

  if (r.schemaVersion === SCHEMA_VERSION) {
    return {
      ...base,
      ...r,
      scene: { ...base.scene, ...(r.scene ?? {}), clock: { ...base.scene.clock, ...(r.scene?.clock ?? {}) } },
      player: { ...base.player, ...(r.player ?? {}) },
      world: { ...base.world, ...(r.world ?? {}) },
      codex: { ...base.codex, ...(r.codex ?? {}) },
      diagnostics: { ...base.diagnostics, ...(r.diagnostics ?? {}) },
      processedMessages: r.processedMessages ?? {},
      cast: r.cast ?? {},
      choices: Array.isArray(r.choices) ? r.choices : [],
    };
  }

  // Graceful v3.x -> v4 migration preserving turn count and scene/world basics
  base.turnCount = typeof r.turnCount === 'number' ? r.turnCount : 0;
  if (r.scene && typeof r.scene === 'object') {
    base.scene.location = String(r.scene.location ?? '');
    base.scene.mood = String(r.scene.mood ?? '');
  }
  return base;
}

export class WeftStore {
  private readonly spindle: SpindleBackendAPI;
  private configCache: WeftConfig | null = null;
  private modulesCache: DynamicModule[] | null = null;
  private readonly stateCache = new Map<string, ChatState>();

  constructor(spindle: SpindleBackendAPI) {
    this.spindle = spindle;
  }

  async getConfig(): Promise<WeftConfig> {
    if (this.configCache) return this.configCache;
    try {
      const raw = await this.spindle.storage.read(CONFIG_PATH);
      this.configCache = raw ? mergeConfig(JSON.parse(raw)) : structuredClone(DEFAULT_CONFIG);
    } catch {
      this.configCache = structuredClone(DEFAULT_CONFIG);
    }
    return this.configCache;
  }

  async saveConfig(patch: Partial<WeftConfig>): Promise<WeftConfig> {
    const current = await this.getConfig();
    const next = mergeConfig({
      ...current,
      ...patch,
      ownership: { ...current.ownership, ...(patch.ownership ?? {}) },
      decisionDirector: { ...current.decisionDirector, ...(patch.decisionDirector ?? {}) },
      guardrails: { ...current.guardrails, ...(patch.guardrails ?? {}) },
      ui: { ...current.ui, ...(patch.ui ?? {}) },
    });
    this.configCache = next;
    await this.spindle.storage.write(CONFIG_PATH, JSON.stringify(next, null, 2));
    return next;
  }

  async getModules(): Promise<DynamicModule[]> {
    if (this.modulesCache) return this.modulesCache;
    try {
      const raw = await this.spindle.storage.read(MODULES_PATH);
      const parsed = raw ? JSON.parse(raw) : null;
      this.modulesCache = Array.isArray(parsed) ? parsed : structuredClone(DEFAULT_MODULES);
    } catch {
      this.modulesCache = structuredClone(DEFAULT_MODULES);
    }
    return this.modulesCache;
  }

  async saveModules(modules: DynamicModule[]): Promise<DynamicModule[]> {
    this.modulesCache = modules;
    await this.spindle.storage.write(MODULES_PATH, JSON.stringify(modules, null, 2));
    return modules;
  }

  async getChatState(chatId: string): Promise<ChatState> {
    const cached = this.stateCache.get(chatId);
    if (cached) return cached;
    try {
      const raw = await this.spindle.storage.read(statePath(chatId));
      const state = raw ? migrateChatState(chatId, JSON.parse(raw)) : createEmptyChatState(chatId);
      this.stateCache.set(chatId, state);
      return state;
    } catch {
      const fresh = createEmptyChatState(chatId);
      this.stateCache.set(chatId, fresh);
      return fresh;
    }
  }

  async saveChatState(state: ChatState): Promise<void> {
    state.updatedAt = Date.now();
    this.stateCache.set(state.chatId, state);
    await this.spindle.storage.write(statePath(state.chatId), JSON.stringify(state, null, 2));
  }

  setCachedChatState(state: ChatState): void {
    this.stateCache.set(state.chatId, state);
  }
}
