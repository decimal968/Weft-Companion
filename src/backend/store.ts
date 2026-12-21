import { DEFAULT_CONFIG, DEFAULT_WEFT_VARS, STATE_CAPS } from '../shared/constants';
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

/** Fill any missing/ill-typed section of a (possibly hand-edited or frontend-supplied) config with defaults. */
export function normalizeConfig(raw: unknown): ExtensionConfig {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<ExtensionConfig>;
  const d = structuredClone(DEFAULT_CONFIG);
  const obj = <T extends object>(v: unknown): Partial<T> => (v && typeof v === 'object' ? (v as Partial<T>) : {});

  const thresholds = { ...d.thresholds, ...obj<ExtensionConfig['thresholds']>(p.thresholds) };
  for (const k of Object.keys(thresholds) as Array<keyof typeof thresholds>) {
    const n = Number(thresholds[k]);
    thresholds[k] = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : d.thresholds[k];
  }
  const intimacy = { ...d.intimacyThresholds, ...obj<ExtensionConfig['intimacyThresholds']>(p.intimacyThresholds) };
  for (const k of Object.keys(intimacy) as Array<keyof typeof intimacy>) {
    const n = Number(intimacy[k]);
    intimacy[k] = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : d.intimacyThresholds[k];
  }

  return {
    enabled: typeof p.enabled === 'boolean' ? p.enabled : d.enabled,
    decisionConnectionId: typeof p.decisionConnectionId === 'string' ? p.decisionConnectionId : '',
    decisionModel: typeof p.decisionModel === 'string' ? p.decisionModel : '',
    defaultsSaved: p.defaultsSaved === true,
    features: { ...d.features, ...obj<ExtensionConfig['features']>(p.features) },
    surpriseSources: { ...d.surpriseSources, ...obj<ExtensionConfig['surpriseSources']>(p.surpriseSources) },
    thresholds,
    intimacyThresholds: intimacy,
    defaultWeftVars: { ...DEFAULT_WEFT_VARS, ...obj<ExtensionConfig['defaultWeftVars']>(p.defaultWeftVars) }
  };
}

function safeChatKey(chatId: string): string {
  return chatId.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export class WeftStore {
  private config: ExtensionConfig = structuredClone(DEFAULT_CONFIG);
  private modules: DynamicModulesMap = { ...DEFAULT_MODULES };
  private chats = new Map<string, ChatState>();
  private writeChain: Promise<void> = Promise.resolve();
  /** Resolves once config/modules are loaded. Handlers should `await store.ready` before touching state. */
  readonly ready: Promise<void>;

  constructor(private readonly spindle: SpindleBackendAPI) {
    this.ready = this.init();
  }

  private async init(): Promise<void> {
    try {
      this.config = normalizeConfig(JSON.parse(await this.spindle.storage.read('config.json')));
    } catch {
      // First run (or unreadable file): seed from defaults.
      await this.saveConfig(this.config);
    }

    try {
      const rawMods = JSON.parse(await this.spindle.storage.read('modules.json')) as DynamicModulesMap;
      const clean: DynamicModulesMap = {};
      for (const [k, v] of Object.entries(rawMods ?? {})) if (typeof v === 'string') clean[k] = v;
      this.modules = { ...DEFAULT_MODULES, ...clean };
    } catch {
      await this.saveModules(this.modules);
    }
  }

  getConfig(): ExtensionConfig {
    return this.config;
  }

  async saveConfig(next: ExtensionConfig): Promise<void> {
    this.config = normalizeConfig(next);
    await this.enqueueWrite('config.json', JSON.stringify(this.config, null, 2));
  }

  getModules(): DynamicModulesMap {
    return this.modules;
  }

  async saveModules(next: DynamicModulesMap): Promise<void> {
    const clean: DynamicModulesMap = {};
    for (const [k, v] of Object.entries(next ?? {})) if (typeof v === 'string') clean[k] = v;
    this.modules = clean;
    await this.enqueueWrite('modules.json', JSON.stringify(this.modules, null, 2));
  }

  /** Writes are serialized and the JSON is captured at call time, so the newest state always lands last. */
  private enqueueWrite(path: string, body: string): Promise<void> {
    this.writeChain = this.writeChain
      .catch(() => {})
      .then(() => this.spindle.storage.write(path, body))
      .catch((err) => {
        this.spindle.log.warn(`[Weft Companion] Could not write ${path}:`, err);
      });
    return this.writeChain;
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
    const key = safeChatKey(chatId);
    const cached = this.chats.get(key);
    if (cached) return cached;

    let state: ChatState;
    try {
      const raw = await this.spindle.storage.read(`chats/${key}.json`);
      const parsed = JSON.parse(raw) as Partial<ChatState>;
      const base = this.createEmptyChatState(chatId);
      // Spread defaults first so older state files missing newer collections can't crash a handler.
      state = {
        ...base,
        ...parsed,
        chatId,
        recentEndings: parsed.recentEndings ?? [],
        npcs: parsed.npcs ?? {},
        timers: parsed.timers ?? [],
        timeskips: parsed.timeskips ?? [],
        items: parsed.items ?? [],
        lore: parsed.lore ?? [],
        props: parsed.props ?? [],
        lastChoices: parsed.lastChoices ?? [],
        decisionLog: parsed.decisionLog ?? [],
        statusWindow: parsed.statusWindow ?? null,
        weftVars: { ...this.config.defaultWeftVars, ...(parsed.weftVars ?? {}) }
      };
    } catch (err) {
      // Missing file is normal for a new chat; anything else is worth a warning.
      if (!/ENOENT|not found|no such file/i.test(String((err as Error)?.message ?? err))) {
        this.spindle.log.warn(`[Weft Companion] Starting fresh state for ${chatId}:`, err);
      }
      state = this.createEmptyChatState(chatId);
    }
    this.chats.set(key, state);
    return state;
  }

  async saveChatState(state: ChatState): Promise<void> {
    const key = safeChatKey(state.chatId);
    this.trimState(state);
    this.chats.set(key, state);
    await this.enqueueWrite(`chats/${key}.json`, JSON.stringify(state));
  }

  private trimState(state: ChatState): void {
    state.items.length = Math.min(state.items.length, STATE_CAPS.items);
    state.lore.length = Math.min(state.lore.length, STATE_CAPS.lore);
    state.props.length = Math.min(state.props.length, STATE_CAPS.props);
    state.timeskips.length = Math.min(state.timeskips.length, STATE_CAPS.timeskips);
    state.decisionLog.length = Math.min(state.decisionLog.length, STATE_CAPS.decisionLog);
    state.recentEndings = state.recentEndings.slice(-8);
    if (state.timers.length > STATE_CAPS.timers) {
      // Drop the oldest resolved ones first; never silently discard an open thread if a resolved one can go instead.
      const open = state.timers.filter((t) => !t.resolved);
      const done = state.timers.filter((t) => t.resolved);
      state.timers = [...open, ...done].slice(0, STATE_CAPS.timers);
    }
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
