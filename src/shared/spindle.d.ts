// Verified Lumiverse Spindle TypeScript declarations (lumiverse-spindle-types >= 0.6.45)

export type LlmRole = 'system' | 'user' | 'assistant' | 'user_append' | 'assistant_append';

export interface LlmMessagePartDTO {
  type: 'text' | 'image_url' | string;
  text?: string;
  image_url?: { url: string };
}

export interface LlmMessageDTO {
  role: LlmRole;
  content: string | LlmMessagePartDTO[];
  name?: string;
  __isChatHistory?: boolean;
  __isWorldInfoEntry?: boolean;
  sourceMessageId?: string;
  sourceIndexInChat?: number;
}

export type GenerationType =
  | 'normal'
  | 'continue'
  | 'regenerate'
  | 'swipe'
  | 'impersonate'
  | 'quiet';

export interface InterceptorContext {
  chatId: string;
  connectionId?: string;
  personaId?: string | null;
  generationType: GenerationType;
  activatedWorldInfo?: unknown[];
  presetId: string | null;
  presetMetadata?: unknown;
  signal: AbortSignal;
}

export interface InterceptorBreakdownEntry {
  messageIndex: number;
  name?: string;
}

export interface InterceptorResultDTO {
  messages: LlmMessageDTO[];
  parameters?: Record<string, unknown>;
  breakdown?: InterceptorBreakdownEntry[];
}

export type InterceptorFn = (
  messages: LlmMessageDTO[],
  context: InterceptorContext,
) => Promise<LlmMessageDTO[] | InterceptorResultDTO> | LlmMessageDTO[] | InterceptorResultDTO;

export interface ActivePresetDTO {
  preset_id: string | null;
  source: 'chat' | 'persona' | 'character' | 'connection' | 'defaults' | 'none';
  source_id: string | null;
  block_states: Record<string, boolean>;
}

export interface PromptVariableOptionDTO {
  id: string;
  label?: string;
  value?: string;
  description?: string;
}

export type PromptVariableType = 'select' | 'slider' | 'switch' | 'text' | 'textarea';

export interface PromptVariableDefDTO {
  name: string;
  label?: string;
  description?: string;
  type: PromptVariableType;
  default?: unknown;
  options?: PromptVariableOptionDTO[];
  min?: number;
  max?: number;
  step?: number;
}

export interface PromptBlockDTO {
  id: string;
  name: string;
  content: string;
  role: LlmRole;
  enabled: boolean;
  position: 'pre_history' | 'post_history' | 'in_history';
  depth?: number;
  marker: string | null;
  isLocked?: boolean;
  color?: string;
  injectionTrigger?: string[];
  group?: string;
  categoryMode?: 'radio' | 'checkbox' | null;
  variables?: PromptVariableDefDTO[];
}

export interface UserPresetDTO {
  id: string;
  name: string;
  provider?: string;
  engine?: string;
  parameters?: Record<string, unknown>;
  prompt_order: PromptBlockDTO[];
  prompts?: Record<string, unknown>;
  metadata?: {
    promptVariables?: Record<string, Record<string, unknown>>;
    [key: string]: unknown;
  };
  cache_revision: number;
  created_at?: string;
  updated_at?: string;
}

export interface DecisionQuestionNoul {
  type: 'noul';
  question: string;
  criteria?: Record<string, string>;
}

export interface DecisionQuestionChoice {
  type: 'choice';
  question: string;
  criteria: Record<string, string>;
}

export interface DecisionQuestionScore {
  type: 'score';
  question: string;
  min?: number;
  max?: number;
  legends?: Record<string, string>;
}

export type DecisionQuestionDTO =
  | DecisionQuestionNoul
  | DecisionQuestionChoice
  | DecisionQuestionScore;

export interface DecisionAnswerNoul {
  noul: number;
  confidence: number;
}

export interface DecisionAnswerChoice {
  choice: string;
  confidence: number;
  [key: string]: unknown;
}

export interface DecisionAnswerScore {
  score: number;
  confidence: number;
  [key: string]: unknown;
}

export type DecisionAnswerDTO =
  | DecisionAnswerNoul
  | DecisionAnswerChoice
  | DecisionAnswerScore;

export interface DecisionEvaluateRequest {
  connection_id?: string;
  model?: string;
  state: Record<string, unknown>;
  questions: Record<string, DecisionQuestionDTO>;
}

export interface DecisionEvaluateResponse {
  answers: Record<string, DecisionAnswerDTO>;
  model?: string;
  connection_id?: string;
  usage?: Record<string, unknown>;
}

export interface DecisionConnectionDTO {
  id: string;
  name: string;
  provider?: string;
  model?: string;
  isActive?: boolean;
}

export interface DecisionModelDTO {
  id: string;
  label?: string;
  protocol?: 'supported' | 'unsupported' | 'unverified';
}

export interface GenerationStartedPayloadDTO {
  generationId: string;
  chatId: string;
  model?: string;
  targetMessageId?: string;
  targetSwipeId?: string;
  backgroundSwipe?: boolean;
  characterId?: string;
  characterName?: string;
}

export interface GenerationEndedPayloadDTO {
  generationId: string;
  chatId: string;
  messageId?: string;
  content?: string;
  error?: string;
}

export interface GenerationStoppedPayloadDTO {
  generationId: string;
  chatId: string;
  content?: string;
}

export interface MessageSwipedPayloadDTO {
  chatId: string;
  messageId: string;
  action: 'added' | 'updated' | 'deleted' | 'navigated';
  swipeId: string;
  previousSwipeId?: string;
}

export interface ChatMessageDTO {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  swipeId?: string;
  swipes?: Array<{ id?: string; content: string }>;
  activeSwipeIndex?: number;
  createdAt?: string;
  isHidden?: boolean;
}

export interface SpindleBackendAPI {
  host?: {
    capabilities?: Record<string, number>;
    version?: string;
  };
  storage: {
    read(path: string): Promise<string | null>;
    write(path: string, content: string): Promise<void>;
    delete?(path: string): Promise<void>;
    list?(prefix?: string): Promise<string[]>;
  };
  events: {
    on(event: string, handler: (payload: any) => void | Promise<void>): () => void;
    emit?(event: string, payload: unknown): void;
  };
  rpc: {
    handle(method: string, handler: (params: any) => Promise<any> | any): void;
    broadcast?(event: string, payload: unknown): void;
  };
  registerInterceptor(
    fn: InterceptorFn,
    priorityOrOpts?: number | { priority?: number; name?: string },
  ): () => void;
  presets?: {
    getActive(chatId?: string): Promise<ActivePresetDTO | null>;
    get(presetId: string): Promise<UserPresetDTO | null>;
    update(
      presetId: string,
      patch: { expected_cache_revision: number; [key: string]: unknown },
    ): Promise<UserPresetDTO>;
  };
  decisions?: {
    evaluate(
      request: DecisionEvaluateRequest,
      options?: { signal?: AbortSignal },
    ): Promise<DecisionEvaluateResponse>;
    listConnections?(): Promise<DecisionConnectionDTO[]>;
    getModels?(connectionId: string): Promise<DecisionModelDTO[]>;
    listProviders?(): Promise<unknown[]>;
  };
  chats?: {
    getActiveChatId?(): Promise<string | null>;
    getMessages?(chatId: string): Promise<ChatMessageDTO[]>;
    getMessage?(chatId: string, messageId: string): Promise<ChatMessageDTO | null>;
    editMessage?(chatId: string, messageId: string, content: string): Promise<void>;
  };
  log?: {
    info?(...args: unknown[]): void;
    warn?(...args: unknown[]): void;
    error?(...args: unknown[]): void;
    debug?(...args: unknown[]): void;
  };
}

export interface MountedComponentHandle {
  update?(props: Record<string, unknown>): void;
  destroy(): void;
}

export interface DrawerTabHandle {
  root: HTMLElement;
  tabId: string;
  setTitle(title: string): void;
  setShortName(name: string): void;
  setBadge(badge: string | number | null): void;
  activate(): void;
  destroy(): void;
  onActivate(cb: () => void): () => void;
}

export interface PresetEditorState {
  preset: UserPresetDTO | null;
  dirty?: boolean;
}

export interface SpindleFrontendContext {
  host?: {
    capabilities?: Record<string, number>;
    version?: string;
  };
  rpc: {
    call<T = any>(method: string, params?: unknown): Promise<T>;
    on?(event: string, handler: (payload: any) => void): () => void;
  };
  events?: {
    on(event: string, handler: (payload: any) => void): () => void;
  };
  ui: {
    registerDrawerTab(opts: {
      id: string;
      title: string;
      shortName?: string;
      icon?: string;
    }): DrawerTabHandle;
    registerInputBarAction?(opts: {
      id: string;
      label: string;
      icon?: string;
      onClick: () => void;
    }): { destroy(): void };
    registerPresetEditorTab?(opts: {
      id: string;
      title: string;
      icon?: string;
      render: (container: HTMLElement) => void | (() => void);
    }): { destroy(): void };
    presetEditor?: {
      getState(): PresetEditorState;
      onChange(cb: (state: PresetEditorState) => void): () => void;
      updatePreset(updater: (preset: UserPresetDTO) => UserPresetDTO): void;
      flush?(): Promise<void>;
    };
    showModal?(opts: {
      title: string;
      size?: 'sm' | 'md' | 'lg';
      render: (container: HTMLElement, close: () => void) => void | (() => void);
    }): { close(): void };
    showConfirm?(opts: {
      title: string;
      message: string;
      confirmLabel?: string;
      cancelLabel?: string;
      destructive?: boolean;
    }): Promise<boolean>;
    toast?(message: string, kind?: 'info' | 'success' | 'warning' | 'error'): void;
  };
  components?: {
    mountTextInput?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountTextArea?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountNumericInput?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountNumberStepper?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountRangeSlider?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountCheckbox?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountSwitch?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountSelect?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountModelCombobox?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountCollapsibleSection?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountBadge?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
    mountSpinner?(target: HTMLElement, props: Record<string, unknown>): MountedComponentHandle;
  };
  composer?: {
    getState?(): { text: string };
    setText?(text: string): void;
    insertText?(text: string, opts?: { at?: 'cursor' | 'end' | 'start' }): void;
    focus?(): void;
    send?(): Promise<void>;
  };
  connections?: {
    list?(opts?: { kind?: string }): Promise<DecisionConnectionDTO[]>;
    getActive?(kind: string): Promise<DecisionConnectionDTO | null>;
  };
}
