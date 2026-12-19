import { DEFAULT_CONFIG, DEFAULT_WEFT_VARS } from '../shared/constants';
import type { SpindleBackendAPI } from '../shared/spindle';
import type { ChatState, ExtensionConfig } from '../shared/types';

export type DynamicModulesMap = Record<string, string>;

const DEFAULT_MODULES: DynamicModulesMap = {
  phone_text:
    '[Weft Dynamic Module · Texting] Render phone messages using [imsg]/[imreplies]. Keep texts short and authentic to each character.',
  social_media:
    '[Weft Dynamic Module · Social Media] Format social posts/comments with the matching Weft platform template.',
  document:
    '[Weft Dynamic Module · Textual Forms] Use the matching Weft block tag ([DOCUMENT], [LETTER], [RECORD], [TRANSCRIPT], [LOG], [ARCHIVE], [CLIPPING], [ANNOTATION]).',
  prop:
    '[Weft Dynamic Module · Visual Prop] Include a compact <prop> or <item k="got|found|clue|lost"> tag when a focal object appears.',
  intimate_guide:
    '[Weft Dynamic Module · Intimacy Register] Honor sex_pace, explicit_vocab, partner_agency, <vox>, and <sfx> without rushing escalation.'
};

export class WeftStore {
  private config: ExtensionConfig = structuredClone(DEFAULT_CONFIG);
  private modules: DynamicModulesMap = { ...DEFAULT_MODULES };
  private chats = new Map<string, ChatState>();

  constructor(private readonly spindle: SpindleBackendAPI) {}

  async init(): Promise<void> {
    try {
      const rawCfg = await this.spindle.storage.read('config.json');
      const parsed = JSON.parse(rawCfg) as Partial<ExtensionConfig>;
      this.config = {
        ...structuredClone(DEFAULT_CONFIG),
        ...parsed,
        features: { ...DEFAULT_CONFIG.features, ...(parsed.features ?? {}) },
        surpriseSources: { ...DEFAULT_CONFIG.surpriseSources, ...(parsed.surpriseSources ?? {}) },
        thresholds: { ...DEFAULT_CONFIG.thresholds, ...(parsed.thresholds ?? {}) },
        intimacyThresholds: { ...DEFAULT_CONFIG.intimacyThresholds, ...(parsed.intimacyThresholds ?? {}) },
        defaultWeftVars: { ...DEFAULT_WEFT_VARS, ...(parsed.defaultWeftVars ?? {}) }
      };
    } catch {
      await this.saveConfig(this.config);
    }

    try {
      const rawMods = await this.spindle.storage.read('modules.json');
      this.modules = { ...DEFAULT_MODULES, ...(JSON.parse(rawMods) as DynamicModulesMap) };
    } catch {
      await this.saveModules(this.modules);
    }
  }

  getConfig(): ExtensionConfig {
    return this.config;
  }

  async saveConfig(next: ExtensionConfig): Promise<void> {
    this.config = next;
    await this.spindle.storage.write('config.json', JSON.stringify(next, null, 2));
  }

  getModules(): DynamicModulesMap {
    return this.modules;
  }

  async saveModules(next: DynamicModulesMap): Promise<void> {
    this.modules = { ...next };
    await this.spindle.storage.write('modules.json', JSON.stringify(this.modules, null, 2));
  }

  createEmptyChatState(chatId: string): ChatState {
    return {
      chatId,
      turnCount: 0,
      intimacyTurnCount: 0,
      consecutiveLengthOvershoots: 0,
      clock: null,
      place: '',
      weather: '',
      arc: 'setup',
      phase: 'Early Simmer',
      recentEndings: [],
      npcs: {},
      timers: [],
      timeskips: [],
      items: [],
      lore: [],
      props: [],
      lastChoices: [],
      statusWindow: null,
      decisionLog: [],
      weftVars: { ...this.config.defaultWeftVars },
      lastTelemetry: null
    };
  }

  async getChatState(chatId: string): Promise<ChatState> {
    const safeId = chatId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const cached = this.chats.get(safeId);
    if (cached) return cached;

    try {
      const raw = await this.spindle.storage.read(`chats/${safeId}.json`);
      const parsed = JSON.parse(raw) as Partial<ChatState>;
      const merged: ChatState = {
        ...this.createEmptyChatState(chatId),
        ...parsed,
        timeskips: parsed.timeskips ?? [],
        lastChoices: parsed.lastChoices ?? [],
        decisionLog: parsed.decisionLog ?? [],
        statusWindow: parsed.statusWindow ?? null,
        weftVars: { ...this.config.defaultWeftVars, ...(parsed.weftVars ?? {}) }
      };
      this.chats.set(safeId, merged);
      return merged;
    } catch {
      const fresh = this.createEmptyChatState(chatId);
      this.chats.set(safeId, fresh);
      return fresh;
    }
  }

  async saveChatState(state: ChatState): Promise<void> {
    const safeId = state.chatId.replace(/[^a-zA-Z0-9_-]/g, '_');
    this.chats.set(safeId, state);
    await this.spindle.storage.write(`chats/${safeId}.json`, JSON.stringify(state, null, 2));
  }

  formatCompactState(state: ChatState): string {
    const lines: string[] = [];
    if (state.clock || state.place) {
      const bits = [state.clock?.raw, state.place, state.weather].filter(Boolean);
      lines.push(`Scene: ${bits.join(' | ')}`);
    }
    lines.push(`Arc: ${state.arc} · Phase: ${state.phase}`);

    const presentNpcs = Object.values(state.npcs).filter((n) => n.present);
    if (presentNpcs.length > 0) {
      const npcSummary = presentNpcs
        .slice(0, 5)
        .map((n) => `${n.name} (${n.role}; address="${n.address}"; bond=${n.bond}, spark=${n.spark}, heat=${n.heat}; color=${n.color})`)
        .join(' | ');
      lines.push(`Active Cast: ${npcSummary}`);
    }

    const openTimers = state.timers.filter((t) => !t.resolved).slice(0, 4);
    if (openTimers.length > 0) {
      lines.push(`Open Threads/Timers: ${openTimers.map((t) => `[${t.kind}] ${t.label}`).join('; ')}`);
    }

    return lines.join('\n');
  }
}
