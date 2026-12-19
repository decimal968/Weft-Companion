export interface LlmMessageDTO {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<{ type: string; text?: string; [key: string]: unknown }>;
  name?: string;
  __isChatHistory?: boolean;
  __isWorldInfoEntry?: boolean;
  sourceMessageId?: string;
}

export interface InterceptorBreakdownEntryDTO {
  messageIndex: number;
  name?: string;
}

export interface InterceptorResultDTO {
  messages: LlmMessageDTO[];
  parameters?: Record<string, unknown>;
  breakdown?: InterceptorBreakdownEntryDTO[];
}

export interface InterceptorContext {
  chatId?: string;
  connectionId?: string;
  personaId?: string;
  generationType?: string;
  presetId?: string | null;
  presetMetadata?: unknown;
  signal?: AbortSignal;
}

export interface UserPresetDTO {
  id: string;
  name: string;
  provider?: string;
  cache_revision?: string | number;
  metadata?: {
    promptVariables?: Record<string, unknown>;
    [key: string]: unknown;
  };
  prompts?: Record<string, unknown>;
  prompt_order?: unknown[];
}

export interface ActivePresetDTO {
  preset?: UserPresetDTO;
  id?: string;
  presetId?: string;
  name?: string;
  source?: string;
  block_states?: Record<string, boolean>;
}

export type DecisionQuestion =
  | { type: 'noul'; instructions: string; criteria?: { true: string; false: string } }
  | { type: 'choice'; instructions: string; criteria: Record<string, string | null> }
  | { type: 'score'; instructions: string; criteria: string[] };

export interface DecisionNoulAnswer {
  type?: 'noul';
  value?: boolean;
  probability?: number;
  confidence?: number;
}

export interface DecisionChoiceAnswer {
  type?: 'choice';
  choice?: string;
  value?: string;
  probabilities?: Record<string, number>;
  confidence?: number;
}

export interface DecisionScoreAnswer {
  type?: 'score';
  score?: number;
  value?: number;
  probabilities?: number[];
  confidence?: number;
}

export interface DecisionEvaluateResult {
  model?: string;
  answers: Record<string, DecisionNoulAnswer | DecisionChoiceAnswer | DecisionScoreAnswer | number | string>;
  usage?: Record<string, unknown>;
}

export interface SpindleBackendAPI {
  host?: { capabilities?: Record<string, number> };
  log: {
    info: (...args: unknown[]) => void;
    warn: (...args: unknown[]) => void;
    error: (...args: unknown[]) => void;
    debug?: (...args: unknown[]) => void;
  };
  storage: {
    read: (path: string) => Promise<string>;
    write: (path: string, content: string) => Promise<void>;
    delete?: (path: string) => Promise<void>;
    list?: (prefix?: string) => Promise<string[]>;
  };
  variables?: {
    getLocal?: (chatId: string, key: string) => Promise<unknown>;
    setLocal?: (chatId: string, key: string, value: unknown) => Promise<void>;
    getGlobal?: (key: string) => Promise<unknown>;
    setGlobal?: (key: string, value: unknown) => Promise<void>;
  };
  presets?: {
    getActive?: (chatId?: string) => Promise<ActivePresetDTO | UserPresetDTO | null>;
    get?: (presetId: string) => Promise<UserPresetDTO | null>;
    list?: (opts?: Record<string, unknown>) => Promise<{ data?: UserPresetDTO[] } | UserPresetDTO[]>;
    update?: (
      presetId: string,
      input: { expected_cache_revision?: string | number; metadata?: Record<string, unknown>; [key: string]: unknown }
    ) => Promise<UserPresetDTO>;
  };
  decisions?: {
    evaluate: (req: {
      state: unknown;
      questions: Record<string, DecisionQuestion>;
      connection_id?: string;
      model?: string;
      signal?: AbortSignal;
    }) => Promise<DecisionEvaluateResult>;
  };
  registerInterceptor: (
    handler: (
      messages: LlmMessageDTO[],
      context: InterceptorContext
    ) => Promise<LlmMessageDTO[] | InterceptorResultDTO>,
    priorityOrOpts?: number | { priority?: number; required?: boolean }
  ) => void;
  registerMacro?: (name: string, handler?: (context?: { chatId?: string }) => Promise<string> | string) => void;
  registerMessageContentProcessor?: (
    handler: (content: string, context?: { chatId?: string; role?: string; messageId?: string }) => Promise<string> | string
  ) => void;
  on?: (event: string, handler: (payload: any) => void | Promise<void>) => () => void;
  events?: {
    on?: (event: string, handler: (payload: any) => void | Promise<void>) => () => void;
  };
  onFrontendMessage: (handler: (payload: any, userId?: string) => void | Promise<void>) => void;
  sendToFrontend: (payload: unknown, userId?: string) => void;
  toast?: (message: string, level?: 'info' | 'success' | 'warning' | 'error', userId?: string) => void;
}

export interface SpindleFrontendContext {
  host?: { capabilities?: Record<string, number> };
  deferReady?: () => void;
  ready?: () => void;
  sendToBackend: (payload: unknown) => void;
  onBackendMessage: (handler: (payload: any) => void) => () => void;
  events?: {
    on: (event: string, handler: (payload: any) => void) => () => void;
    emit: (event: string, payload?: unknown) => void;
  };
  composer?: {
    getState: () => { mounted: boolean; chatId: string | null; text: string };
    onChange: (handler: (state: { mounted: boolean; chatId: string | null; text: string }) => void) => () => void;
    setText: (text: string) => void;
    insertText: (text: string, opts?: { at?: 'caret' | 'end' }) => void;
    focus: () => void;
    send?: () => Promise<void>;
  };
  ui?: {
    registerDrawerTab?: (opts: {
      id: string;
      title: string;
      shortName: string;
      description?: string;
      keywords?: string[];
      iconSvg?: string;
    }) => {
      root?: HTMLElement;
      element?: HTMLElement;
      activate?: () => void;
      destroy?: () => void;
      onActivate?: (handler: () => void) => () => void;
    };
  };
  dom?: {
    addStyle?: (css: string) => () => void;
    injectCss?: (css: string, id?: string) => void;
    injectHtml?: (target: string | HTMLElement, html: string) => HTMLElement | null;
    query?: (selector: string) => HTMLElement | null;
    cleanup?: () => void;
  };
}
