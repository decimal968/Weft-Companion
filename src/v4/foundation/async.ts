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
