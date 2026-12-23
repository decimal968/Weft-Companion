/**
 * Weft Companion v4
 * Authoritative host API type subset aligned with Lumiverse Spindle docs.
 * All host capabilities are treated as optional and checked defensively.
 */

export interface SpindleStorageAPI {
  getJson<T>(path: string, opts?: { fallback?: T; userId?: string }): Promise<T>;
  setJson(path: string, value: unknown, opts?: { indent?: number; userId?: string }): Promise<void>;
  read?(path: string): Promise<string>;
  write?(path: string, content: string): Promise<void>;
  delete?(path: string): Promise<void>;
  list?(path?: string): Promise<string[]>;
  exists?(path: string): Promise<boolean>;
  mkdir?(path: string): Promise<void>;
}

export interface SpindleLlmMessagePart {
  type: string;
  text?: string;
  data?: string;
  mime_type?: string;
  id?: string;
  name?: string;
  input?: unknown;
  tool_use_id?: string;
  content?: unknown;
  is_error?: boolean;
}

export interface SpindleLlmMessage {
  role: "system" | "user" | "assistant";
  content: string | SpindleLlmMessagePart[];
  name?: string;
  __isChatHistory?: boolean;
  __isWorldInfoEntry?: boolean;
  sourceMessageId?: string;
  sourceIndexInChat?: number;
  [key: string]: unknown;
}

export interface SpindleMacroContext {
  env?: { chat?: { id?: string } };
}

export interface SpindleChatMessage {
  id: string;
  role: "system" | "user" | "assistant";
  content: string;
  name?: string;
  reasoning?: string;
  metadata?: Record<string, unknown>;
  swipes?: string[];
  swipe_id?: number;
  swipe_dates?: (string | number)[];
}

export interface SpindleActivePresetRef {
  preset_id: string | null;
  source: string;
  source_id: string | null;
  block_states?: Record<string, boolean>;
}

export interface SpindlePresetDTO {
  id: string;
  name: string;
  provider?: string;
  engine?: string;
  parameters?: Record<string, unknown>;
  prompt_order?: unknown[];
  prompts?: unknown[];
  metadata?: Record<string, unknown>;
  cache_revision: number;
  created_at?: string | number;
  updated_at?: string | number;
}

export interface SpindleDecisionQuestion {
  type: "choice" | "score" | "noul";
  instructions: string;
  criteria?: Record<string, string | null> | string[] | { true?: string; false?: string };
  [key: string]: unknown;
}

export interface SpindleDecisionRequest {
  userId?: string;
  connection_id?: string;
  model?: string;
  state: unknown;
  questions: Record<string, SpindleDecisionQuestion>;
}

export interface SpindleDecisionResponse {
  model?: string;
  provider?: string;
  request_id?: string;
  id?: string;
  answers: Record<string, unknown>;
  usage?: unknown;
}

export interface SpindleDecisionConnection {
  id: string;
  name: string;
  provider: string;
  model: string;
  is_default?: boolean;
  isDefault?: boolean;
  has_api_key?: boolean;
  hasApiKey?: boolean;
}

export interface SpindleDecisionModel {
  id: string;
  label?: string;
  name?: string;
  protocol?: string;
}

export interface SpindleWorldBook {
  id: string;
  name: string;
  description?: string;
  entry_count?: number;
  entryCount?: number;
  [key: string]: unknown;
}

export interface SpindleWorldBookEntry {
  id: string;
  world_book_id?: string;
  worldBookId?: string;
  comment?: string;
  keys?: string[];
  secondary_keys?: string[];
  content?: string;
  enabled?: boolean;
  constant?: boolean;
  order?: number;
  [key: string]: unknown;
}

export interface SpindleActivatedWorldBookEntry {
  id?: string;
  bookId?: string;
  world_book_id?: string;
  bookSource?: "character" | "persona" | "chat" | "global" | string;
  comment?: string;
  keys?: string[];
  content?: string;
  [key: string]: unknown;
}

export interface SpindleChatDTO {
  id: string;
  name?: string;
  character_id?: string;
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface SpindleCortexMemoryItem {
  content?: string;
  finalScore?: number;
  score?: number;
  type?: string;
  kind?: string;
  label?: string;
  [key: string]: unknown;
}

export interface SpindleInterceptorContext {
  chatId?: string | null;
  connectionId?: string | null;
  personaId?: string | null;
  generationType?: "normal" | "continue" | "regenerate" | "swipe" | "impersonate" | "quiet" | string;
  activatedWorldInfo?: unknown[];
  presetId?: string | null;
  presetMetadata?: unknown;
  userId?: string | null;
  signal?: AbortSignal;
}

export interface SpindleInterceptorResult {
  messages: SpindleLlmMessage[];
  parameters?: Record<string, unknown>;
  breakdown?: { messageIndex: number; name?: string }[];
}

export interface SpindleBackendHost {
  log: {
    info(...args: unknown[]): void;
    warn(...args: unknown[]): void;
    error(...args: unknown[]): void;
  };
  host?: {
    capabilities?: Record<string, number | boolean | undefined>;
  };
  storage: SpindleStorageAPI;
  userStorage?: SpindleStorageAPI;
  cors?(url: string, options?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<unknown>;
  enclave?: {
    put(key: string, value: string, userId?: string): Promise<void>;
    get(key: string, userId?: string): Promise<string | null>;
    delete(key: string, userId?: string): Promise<unknown>;
    has(key: string, userId?: string): Promise<boolean>;
  };
  decisions?: {
    evaluate(
      request: SpindleDecisionRequest,
      opts?: { signal?: AbortSignal },
    ): Promise<SpindleDecisionResponse>;
    listProviders?(): Promise<unknown[]>;
    listConnections?(opts?: { userId?: string }): Promise<
      | SpindleDecisionConnection[]
      | { data?: SpindleDecisionConnection[]; connections?: SpindleDecisionConnection[] }
    >;
    getConnection?(id: string, opts?: { userId?: string }): Promise<SpindleDecisionConnection | null>;
    getModels?(id: string, opts?: { userId?: string }): Promise<
      | (SpindleDecisionModel | string)[]
      | { data?: (SpindleDecisionModel | string)[]; models?: (SpindleDecisionModel | string)[] }
    >;
  };
  presets?: {
    getActive(chatId?: string, userId?: string): Promise<SpindleActivePresetRef | null>;
    get(id: string, userId?: string): Promise<SpindlePresetDTO | null>;
    list?(opts?: { limit?: number; offset?: number; userId?: string }): Promise<{ data: SpindlePresetDTO[]; total?: number }>;
    update(
      presetId: string,
      patch: {
        expected_cache_revision: number;
        name?: string;
        parameters?: Record<string, unknown>;
        prompt_order?: unknown[];
        prompts?: unknown[];
        metadata?: Record<string, unknown>;
      },
      userId?: string,
    ): Promise<SpindlePresetDTO>;
  };
  chat?: {
    getMessages(
      chatId: string,
      options?: { tail?: number; includeExtra?: boolean },
    ): Promise<SpindleChatMessage[]>;
    updateMessage?(chatId: string, messageId: string, patch: Partial<SpindleChatMessage>, userId?: string): Promise<unknown>;
  };
  chats?: {
    get?(chatId: string, userId?: string): Promise<SpindleChatDTO | null>;
  };
  memories?: {
    cortex?: {
      query?(opts: {
        chatId: string;
        queryText: string;
        topK?: number;
        includeConsolidations?: boolean;
        includeRelationships?: boolean;
        userId?: string;
      }): Promise<{ memories?: SpindleCortexMemoryItem[] } | SpindleCortexMemoryItem[]>;
      getCached?(
        chatId: string,
        userId?: string,
      ): Promise<{ memories?: SpindleCortexMemoryItem[] } | SpindleCortexMemoryItem[] | null>;
    };
  };
  world_books?: {
    list?(opts?: { limit?: number; offset?: number; userId?: string }): Promise<
      | SpindleWorldBook[]
      | { data?: SpindleWorldBook[]; world_books?: SpindleWorldBook[]; total?: number }
    >;
    get?(id: string, userId?: string): Promise<SpindleWorldBook | null>;
    entries?: {
      list?(
        worldBookId: string,
        opts?: { limit?: number; offset?: number; userId?: string },
      ): Promise<
        | SpindleWorldBookEntry[]
        | { data?: SpindleWorldBookEntry[]; entries?: SpindleWorldBookEntry[]; total?: number }
      >;
    };
    getActivated?(
      chatId: string,
      userId?: string,
    ): Promise<
      | SpindleActivatedWorldBookEntry[]
      | { data?: SpindleActivatedWorldBookEntry[]; entries?: SpindleActivatedWorldBookEntry[] }
    >;
  };
  /** LLM connection profiles (generation permission). */
  connections?: {
    list?(userId?: string): Promise<unknown>;
  };
  generate?: {
    quietStream?(request: {
      messages: SpindleLlmMessage[];
      parameters?: Record<string, unknown>;
      userId?: string;
      chatId?: string;
      connection_id?: string;
      signal?: AbortSignal;
    }): AsyncIterable<unknown>;
    quiet?(
      request: {
        messages: SpindleLlmMessage[];
        parameters?: Record<string, unknown>;
        userId?: string;
        chatId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
    raw?(
      request: {
        provider?: string;
        model?: string;
        messages: SpindleLlmMessage[];
        parameters?: Record<string, unknown>;
        userId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
  };
  generation?: {
    generate?(
      request: {
        type?: "quiet" | string;
        messages: SpindleLlmMessage[];
        parameters?: Record<string, unknown>;
        userId?: string;
        chatId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
    generateQuiet?(
      request: {
        messages: SpindleLlmMessage[];
        parameters?: Record<string, unknown>;
        userId?: string;
        chatId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
  };
  registerInterceptor(
    handler: (
      messages: SpindleLlmMessage[],
      context: SpindleInterceptorContext,
    ) => Promise<SpindleLlmMessage[] | SpindleInterceptorResult> | SpindleLlmMessage[] | SpindleInterceptorResult,
    options?: number | { priority?: number; required?: boolean; match?: Record<string, unknown> },
  ): void;
  registerMacro?(definition: {
    name: string;
    category: string;
    description: string;
    volatile?: boolean;
    handler: (ctx?: SpindleMacroContext) => Promise<string> | string;
  }): void;
  registerMessageContentProcessor?(
    handler: (content: string, ctx?: { role?: string }) => Promise<string> | string,
  ): void;
  on?(eventName: string, handler: (payload: Record<string, unknown>) => void | Promise<void>): (() => void) | void;
  events?: {
    on(eventName: string, handler: (payload: Record<string, unknown>) => void | Promise<void>): (() => void) | void;
  };
  sendToFrontend(payload: unknown, userId?: string): void;
  onFrontendMessage(handler: (payload: Record<string, unknown>, userId?: string) => void | Promise<void>): void;
}

export interface SpindleComponentHandle<T = unknown> {
  componentId?: string;
  element?: HTMLElement;
  update?(patch: Record<string, unknown>): void;
  getValue?(): T;
  destroy(): void;
}

export interface SpindleFloatWidgetHandle {
  root: HTMLElement;
  setVisible?(visible: boolean): void;
  isVisible?(): boolean;
  setSize?(width: number, height: number): void;
  setFullscreen?(fullscreen: boolean): void;
  isFullscreen?(): boolean;
  moveTo?(x: number, y: number): void;
  getPosition?(): { x: number; y: number } | null;
  onDragEnd?(fn: () => void): () => void;
  setTouchScrollMode?(mode: "guarded" | "native"): void;
  destroy?(): void;
}

export interface SpindleFrontendHost {
  host?: {
    capabilities?: Record<string, number | boolean | undefined>;
  };
  permissions?: {
    getGranted?(): Promise<string[]>;
  };
  deferReady?(): void;
  ready?(): void;
  sendToBackend(payload: unknown): void;
  onBackendMessage(handler: (payload: Record<string, unknown>) => void): () => void;
  events?: {
    on(eventName: string, handler: (payload: Record<string, unknown>) => void): (() => void) | void;
  };
  connections?: {
    list?(opts?: { kind?: string }): Promise<SpindleDecisionConnection[]>;
    getActive?(kind: string): Promise<{ activeProfileId?: string; provider?: string; model?: string } | null>;
  };
  composer?: {
    getState(): { mounted?: boolean; chatId: string | null; text: string };
    onChange?(handler: (state: { mounted?: boolean; chatId: string | null; text: string }) => void): () => void;
    setText?(text: string): void;
    insertText?(text: string, opts?: { at?: "caret" | "end" }): void;
    focus?(): void;
    send?(): Promise<void>;
  };
  ui?: {
    geometry?: {
      layoutViewportSize?(): { width: number; height: number };
      toLayoutPx?(pixels: number): number;
    };
    createFloatWidget?(opts: {
      width: number;
      height: number;
      initialPosition?: { x: number; y: number };
      snapToEdge?: boolean;
      tooltip?: string;
      chromeless?: boolean;
      resizable?: boolean;
      fullscreen?: boolean;
      persistGeometry?: boolean;
      touchScrollMode?: "guarded" | "native";
    }): SpindleFloatWidgetHandle;
    registerDrawerTab?(opts: {
      id: string;
      title: string;
      shortName?: string;
      description?: string;
      keywords?: string[];
      headerTitle?: string;
      iconSvg?: string;
    }): {
      root?: HTMLElement;
      element?: HTMLElement;
      tabId?: string;
      setTitle?(title: string): void;
      setBadge?(text: string | null): void;
      activate?(): void;
      onActivate?(fn: () => void): () => void;
      destroy?(): void;
    };
    registerInputBarAction?(opts: {
      id: string;
      label: string;
      iconSvg?: string;
      enabled?: boolean;
    }): {
      actionId?: string;
      setLabel?(label: string): void;
      setEnabled?(enabled: boolean): void;
      onClick?(fn: () => void): () => void;
      destroy?(): void;
    };
    registerPresetEditorTab?(opts: {
      id: string;
      title: string;
      guide?: string;
    }): {
      root?: HTMLElement;
      tabId?: string;
      setTitle?(title: string): void;
      activate?(): void;
      onActivate?(fn: () => void): () => void;
      destroy?(): void;
    };
    showConfirm?(opts: {
      title: string;
      message: string;
      variant?: "info" | "warning" | "danger" | "success";
      confirmLabel?: string;
      cancelLabel?: string;
    }): Promise<{ confirmed: boolean }>;
    showModal?(opts: {
      title: string;
      width?: number;
      maxHeight?: number;
      persistent?: boolean;
    }): {
      root: HTMLElement;
      modalId?: string;
      dismiss(): void;
      setTitle?(title: string): void;
      onDismiss?(fn: () => void): () => void;
    };
    presetEditor?: {
      getState(): {
        open: boolean;
        presetId: string | null;
        activeTabId: string | null;
        preset: SpindlePresetDTO | null;
      };
      onChange?(fn: (state: unknown) => void): () => void;
      updatePreset?(mutator: (preset: SpindlePresetDTO) => SpindlePresetDTO, opts?: { immediate?: boolean }): Promise<void>;
      flush?(): Promise<void>;
    };
  };
  components?: {
    mountSwitch?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<boolean>;
    mountRangeSlider?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<number>;
    mountSelect?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<string>;
    mountTextInput?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<string>;
    mountTextArea?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<string>;
    mountBadge?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<void>;
    mountCollapsibleSection?(target: HTMLElement, opts: Record<string, unknown>): SpindleComponentHandle<void> & { body?: HTMLElement };
  };
  dom?: {
    cleanup?(): void;
  };
}
