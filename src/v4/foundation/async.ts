/**
 * Weft Companion v4
 * Request deadline and coalesced work utilities.
 *
 * - withDeadline(): aborts and rejects late results even if a host/provider
 *   ignores AbortSignal cancellation.
 * - CoalescedWork<T>: keeps at most one active flight and one latest queued
 *   replacement per key, preventing refresh stampedes during rapid swipes.
 */

import { throwIfAborted } from "./common";

export interface DeadlineOptions {
  timeoutMs: number;
  signal?: AbortSignal;
  timeoutMessage?: string;
  abortMessage?: string;
}

export async function withDeadline<T>(
  work: (signal: AbortSignal) => Promise<T>,
  options: DeadlineOptions,
): Promise<T> {
  throwIfAborted(options.signal);

  if (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0) {
    throw new Error("Invalid time budget");
  }

  const controller = new AbortController();
  let timedOut = false;
  let removeAbortListener = (): void => {};

  const cancelled = new Promise<never>((_, reject) => {
    const onAbort = (): void => {
      const error = new Error(
        timedOut
          ? (options.timeoutMessage ?? "Operation time budget exceeded")
          : (options.abortMessage ?? "Operation cancelled"),
      );
      error.name = timedOut ? "TimeoutError" : "AbortError";
      reject(error);
    };

    controller.signal.addEventListener("abort", onAbort, { once: true });
    removeAbortListener = () => {
      controller.signal.removeEventListener("abort", onAbort);
    };
  });

  const onParentAbort = (): void => {
    controller.abort();
  };

  options.signal?.addEventListener("abort", onParentAbort, { once: true });

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs);

  try {
    throwIfAborted(options.signal);
    const task = work(controller.signal);
    const result = await Promise.race([task, cancelled]);
    throwIfAborted(controller.signal);
    return result;
  } finally {
    clearTimeout(timeout);
    removeAbortListener();
    options.signal?.removeEventListener("abort", onParentAbort);
    controller.abort();
  }
}

/**
 * Keeps at most one running task and one latest pending replacement per key.
 * Earlier queued tasks that never started are superseded by the newest one.
 */
export class CoalescedWork<T> {
  private readonly flights = new Map<
    string,
    { next?: () => Promise<T>; promise: Promise<T> }
  >();

  run(key: string, work: () => Promise<T>): Promise<T> {
    const existing = this.flights.get(key);
    if (existing) {
      existing.next = work;
      return existing.promise;
    }

    const flight: { next?: () => Promise<T>; promise: Promise<T> } = {
      next: work,
      promise: Promise.resolve(undefined as T),
    };

    flight.promise = Promise.resolve().then(async () => {
      try {
        let result!: T;
        while (flight.next) {
          const next = flight.next;
          flight.next = undefined;
          result = await next();
        }
        return result;
      } finally {
        if (this.flights.get(key) === flight) {
          this.flights.delete(key);
        }
      }
    });

    this.flights.set(key, flight);
    return flight.promise;
  }

  hasPending(key: string): boolean {
    return this.flights.has(key);
  }
}

export interface QuietGenerationResult {
  ok: boolean;
  text: string;
  info?: string;
  error: string | null;
}

export interface QuietGenHostLike {
  generate?: {
    quietStream?(request: {
      messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
      parameters?: Record<string, unknown>;
      userId?: string;
      chatId?: string;
      connection_id?: string;
      signal?: AbortSignal;
    }): AsyncIterable<unknown>;
    quiet?(
      request: {
        messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
        parameters?: Record<string, unknown>;
        userId?: string;
        chatId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
  };
  generation?: {
    generate?(
      request: {
        type?: "quiet" | string;
        messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
        parameters?: Record<string, unknown>;
        userId?: string;
        chatId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
    generateQuiet?(
      request: {
        messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
        parameters?: Record<string, unknown>;
        userId?: string;
        chatId?: string;
      },
      opts?: { signal?: AbortSignal },
    ): Promise<unknown>;
  };
}

function extractGenText(raw: unknown): string {
  if (typeof raw === "string") return raw;
  if (!raw || typeof raw !== "object") return "";
  const rec = raw as Record<string, unknown>;
  for (const key of ["content", "text", "response", "output", "message"]) {
    const val = rec[key];
    if (typeof val === "string" && val.trim()) return val;
    if (val && typeof val === "object" && typeof (val as { content?: unknown }).content === "string") {
      return (val as { content: string }).content;
    }
  }
  return "";
}

/**
 * Shared timeout-bounded quiet generation helper.
 * Gracefully degrades when the host does not expose `generation`.
 */
/** The final chunk carries the whole reply; join the tokens if a provider leaves it blank. */
async function collectStream(chunks: AsyncIterable<unknown>): Promise<unknown> {
  let text = "";
  let done: Record<string, unknown> = {};
  for await (const chunk of chunks) {
    const c = chunk as Record<string, unknown>;
    if (c.type === "token" && typeof c.token === "string") text += c.token;
    else if (c.type === "done") done = c;
  }
  return { ...done, content: (typeof done.content === "string" && done.content) || text };
}

/** Why a reply stopped and what it spent, for error messages. Never includes story text. */
function describeReply(raw: unknown): string {
  if (!raw || typeof raw !== "object") return "";
  const r = raw as { finish_reason?: unknown; reasoning?: unknown; usage?: { completion_tokens?: unknown } };
  return [
    typeof r.finish_reason === "string" ? `stop: ${r.finish_reason}` : "",
    typeof r.usage?.completion_tokens === "number" ? `output tokens: ${r.usage.completion_tokens}` : "",
    typeof r.reasoning === "string" && r.reasoning ? "thinking returned" : "",
  ].filter(Boolean).join(", ");
}

export async function runQuietGeneration(
  host: QuietGenHostLike,
  opts: {
    system: string;
    user: string;
    maxTokens?: number;
    temperature?: number;
    timeoutMs?: number;
    userId?: string;
    chatId?: string;
    /** Connection profile to use instead of the active one. */
    connectionId?: string;
    signal?: AbortSignal;
    /** Ask the host to switch extended thinking off for this call. */
    /** Collect a streamed reply; some endpoints only answer properly when streaming. */
    stream?: boolean;
    extraParameters?: Record<string, unknown>;
  },
): Promise<QuietGenerationResult> {
  const officialQuiet = host.generate?.quiet;
  const gen = host.generation;
  if (
    typeof officialQuiet !== "function" &&
    (!gen || (typeof gen.generate !== "function" && typeof gen.generateQuiet !== "function"))
  ) {
    return { ok: false, text: "", error: "GENERATION_UNAVAILABLE" };
  }

  const messages = [
    { role: "system" as const, content: opts.system },
    { role: "user" as const, content: opts.user },
  ];
  const parameters: Record<string, unknown> = {
    max_tokens: opts.maxTokens ?? 1024,
    temperature: opts.temperature ?? 0.2,
    ...(opts.extraParameters ?? {}),
  };

  try {
    const raw = await withDeadline(
      signal => {
        const streamed = opts.stream ? host.generate?.quietStream : undefined;
        if (streamed) {
          return collectStream(streamed({
            messages,
            parameters,
            signal,
            ...(opts.userId ? { userId: opts.userId } : {}),
            ...(opts.chatId ? { chatId: opts.chatId } : {}),
            ...(opts.connectionId ? { connection_id: opts.connectionId } : {}),
          }));
        }
        if (typeof officialQuiet === "function") {
          return officialQuiet(
            {
              messages,
              parameters,
              ...(opts.userId ? { userId: opts.userId } : {}),
              ...(opts.chatId ? { chatId: opts.chatId } : {}),
              ...(opts.connectionId ? { connection_id: opts.connectionId } : {}),
            },
            { signal },
          );
        }
        if (typeof gen?.generate === "function") {
          return gen.generate(
            {
              type: "quiet",
              messages,
              parameters,
              ...(opts.userId ? { userId: opts.userId } : {}),
              ...(opts.chatId ? { chatId: opts.chatId } : {}),
              ...(opts.connectionId ? { connection_id: opts.connectionId } : {}),
            },
            { signal },
          );
        }
        return gen!.generateQuiet!(
          {
            messages,
            parameters,
            ...(opts.userId ? { userId: opts.userId } : {}),
            ...(opts.chatId ? { chatId: opts.chatId } : {}),
              ...(opts.connectionId ? { connection_id: opts.connectionId } : {}),
          },
          { signal },
        );
      },
      {
        timeoutMs: opts.timeoutMs ?? 25_000,
        signal: opts.signal,
        timeoutMessage: "Generation timed out",
      },
    );
    return { ok: true, text: extractGenText(raw), error: null, info: describeReply(raw) };
  } catch (err) {
    return {
      ok: false,
      text: "",
      error: err instanceof Error ? err.message : "GENERATION_FAILED",
    };
  }
}
