/**
 * Weft Companion v4
 * Decision response interpretation and cancellation.
 */

import {
  finiteNumber,
  isRecord,
  nonEmptyString,
  probability,
} from "./common";
import { withDeadline } from "./async";

export interface NoulReading {
  probability: number;
  confidence: number;
}

export interface ChoiceReading {
  choice: string;
  confidence: number;
}

export interface ScoreReading {
  score: number;
  confidence: number;
}

export function readNoulAnswer(
  answer: unknown,
): NoulReading | null {
  if (!isRecord(answer)) return null;

  const value = probability(answer.noul);
  if (value === null) {
    return null;
  }

  let confidence: number;
  if (answer.confidence === undefined || answer.confidence === null) {
    // Per Lumiverse/TypeSafe Decision API, noul returns probability without a separate confidence field.
    confidence = Math.max(value, 1 - value);
  } else {
    const parsedConfidence = probability(answer.confidence);
    if (parsedConfidence === null) {
      return null;
    }
    confidence = parsedConfidence;
  }

  return {
    probability: value,
    confidence,
  };
}

export function readChoiceAnswer(
  answer: unknown,
  validChoices?: readonly string[],
): ChoiceReading | null {
  if (!isRecord(answer)) return null;

  const choice = nonEmptyString(answer.choice);
  if (!choice) {
    return null;
  }

  let confidence: number;
  if (answer.confidence === undefined || answer.confidence === null) {
    // Some Decision providers omit separate confidence on choice answers.
    // Use the highest reported choice probability when present; otherwise default to 0.8.
    let bestProb: number | null = null;
    if (isRecord(answer.probabilities)) {
      for (const val of Object.values(answer.probabilities)) {
        const p = probability(val);
        if (p !== null && (bestProb === null || p > bestProb)) bestProb = p;
      }
    }
    confidence = bestProb ?? 0.8;
  } else {
    const parsedConfidence = probability(answer.confidence);
    if (parsedConfidence === null) {
      return null;
    }
    confidence = parsedConfidence;
  }

  if (
    validChoices &&
    !validChoices.includes(choice)
  ) {
    return null;
  }

  return {
    choice,
    confidence,
  };
}

export function readScoreAnswer(
  answer: unknown,
): ScoreReading | null {
  if (!isRecord(answer)) return null;

  const score = finiteNumber(answer.score);
  if (score === null) {
    return null;
  }

  let confidence: number;
  if (answer.confidence === undefined || answer.confidence === null) {
    // Some Decision providers omit separate confidence on score answers.
    confidence = 0.8;
  } else {
    const parsedConfidence = probability(answer.confidence);
    if (parsedConfidence === null) {
      return null;
    }
    confidence = parsedConfidence;
  }

  // Preserve fractional scores exactly.
  // Progression mapping requires a verified score scale.
  return {
    score,
    confidence,
  };
}

export function meetsNoulThreshold(
  answer: NoulReading | null,
  minimumProbability: number,
  minimumConfidence?: number,
): boolean {
  if (!answer) return false;

  if (probability(minimumProbability) === null) {
    return false;
  }

  if (
    minimumConfidence !== undefined &&
    probability(minimumConfidence) === null
  ) {
    return false;
  }

  return (
    answer.probability >= minimumProbability &&
    (
      minimumConfidence === undefined ||
      answer.confidence >= minimumConfidence
    )
  );
}

export type DecisionEvaluator<Request, Result> = (
  request: Request,
  options?: {
    signal?: AbortSignal;
  },
) => Promise<Result>;

const NON_RETRYABLE_RE =
  /\b(400|401|403|404|422|unauthoriz|forbidden|invalid\s+api\s+key|bad\s+request|model\s+not\s+found|requires\s+valid\s+instructions|cancelled|aborted)\b/i;
const TRANSIENT_ERROR_RE =
  /\b(429|500|502|503|504|rate[\s_-]*limit|too\s+many\s+requests|overloaded|temporarily\s+unavailable|service\s+unavailable|bad\s+gateway|gateway\s+timeout|fetch\s+failed|network|econnreset|etimedout|eai_again|socket\s+hang\s+up|terminated)\b/i;
const TIMEOUT_ERROR_RE = /\b(time\s+budget\s+exceeded|timeout|timed\s+out)\b/i;

export function isTransientDecisionError(
  err: unknown,
  opts?: { retryOnTimeout?: boolean; signal?: AbortSignal },
): boolean {
  if (opts?.signal?.aborted) return false;
  const name = err instanceof Error ? err.name : "";
  const msg = err instanceof Error ? err.message : String(err ?? "");
  if (name === "AbortError" || msg.includes("Decision evaluation cancelled")) return false;
  if (TIMEOUT_ERROR_RE.test(msg) || name === "TimeoutError") {
    return opts?.retryOnTimeout === true;
  }
  if (NON_RETRYABLE_RE.test(msg)) return false;
  return TRANSIENT_ERROR_RE.test(msg);
}

function waitMs(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error("Decision evaluation cancelled"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error("Decision evaluation cancelled"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Calls the official two-argument evaluate interface.
 * Cancellation is NOT placed inside the request.
 *
 * Aborting also releases the caller if an evaluator
 * fails to settle its promise promptly.
 *
 * Supports smart transient retries (`maxRetries`, default `0`).
 * Auth/client errors and user aborts are never retried.
 */
export async function evaluateWithBudget<Request, Result>(
  evaluate: DecisionEvaluator<Request, Result>,
  request: Request,
  options: {
    timeoutMs: number;
    signal?: AbortSignal;
    maxRetries?: number;
    retryDelayMs?: number;
    retryOnTimeout?: boolean;
    minRemainingMsForRetry?: number;
    onRetry?: (attempt: number, err: unknown) => void;
  },
): Promise<Result> {
  if (
    !Number.isFinite(options.timeoutMs) ||
    options.timeoutMs <= 0
  ) {
    throw new Error("Invalid Decision time budget");
  }

  const maxRetries = Math.max(0, Math.min(2, Math.floor(options.maxRetries ?? 0)));
  const retryDelayMs = Math.max(0, Math.min(2000, Math.round(options.retryDelayMs ?? 350)));
  const minRemainingMs = options.minRemainingMsForRetry ?? 1200;
  const startedAt = Date.now();

  let attempt = 0;
  while (true) {
    const remaining = options.timeoutMs - (Date.now() - startedAt);
    const attemptTimeout = options.retryOnTimeout
      ? options.timeoutMs
      : Math.max(400, remaining);

    try {
      return await withDeadline(
        signal => evaluate(request, { signal }),
        {
          timeoutMs: attemptTimeout,
          signal: options.signal,
          timeoutMessage: "Decision time budget exceeded",
          abortMessage: "Decision evaluation cancelled",
        },
      );
    } catch (err) {
      const canRetry =
        attempt < maxRetries &&
        isTransientDecisionError(err, {
          retryOnTimeout: options.retryOnTimeout,
          signal: options.signal,
        });
      const leftAfterDelay = options.timeoutMs - (Date.now() - startedAt) - retryDelayMs;
      const hasBudget = options.retryOnTimeout || leftAfterDelay >= minRemainingMs;

      if (!canRetry || !hasBudget) {
        throw err;
      }

      attempt++;
      options.onRetry?.(attempt, err);
      await waitMs(retryDelayMs, options.signal);
    }
  }
}
