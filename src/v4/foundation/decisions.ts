/**
 * Weft Companion v4
 * Decision response interpretation and cancellation.
 */

import {
  finiteNumber,
  isRecord,
  nonEmptyString,
  probability,
  throwIfAborted,
} from "./common";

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

/**
 * Calls the official two-argument evaluate interface.
 * Cancellation is NOT placed inside the request.
 *
 * Aborting also releases the caller if an evaluator
 * fails to settle its promise promptly.
 */
export async function evaluateWithBudget<Request, Result>(
  evaluate: DecisionEvaluator<Request, Result>,
  request: Request,
  options: {
    timeoutMs: number;
    signal?: AbortSignal;
  },
): Promise<Result> {
  throwIfAborted(options.signal);

  if (
    !Number.isFinite(options.timeoutMs) ||
    options.timeoutMs <= 0
  ) {
    throw new Error("Invalid Decision time budget");
  }

  const controller = new AbortController();

  let removeAbortListener = (): void => {};
  let timedOut = false;

  const cancelled = new Promise<never>((_, reject) => {
    const onAbort = (): void => {
      const error = new Error(
        timedOut
          ? "Decision time budget exceeded"
          : "Decision evaluation cancelled",
      );

      error.name = timedOut
        ? "TimeoutError"
        : "AbortError";

      reject(error);
    };

    controller.signal.addEventListener(
      "abort",
      onAbort,
      { once: true },
    );

    removeAbortListener = () => {
      controller.signal.removeEventListener(
        "abort",
        onAbort,
      );
    };
  });

  const onParentAbort = (): void => {
    controller.abort();
  };

  options.signal?.addEventListener(
    "abort",
    onParentAbort,
    { once: true },
  );

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs);

  try {
    throwIfAborted(options.signal);

    const evaluation = evaluate(
      request,
      { signal: controller.signal },
    );

    const result = await Promise.race([
      evaluation,
      cancelled,
    ]);

    throwIfAborted(controller.signal);

    return result;
  } finally {
    clearTimeout(timeout);

    removeAbortListener();

    options.signal?.removeEventListener(
      "abort",
      onParentAbort,
    );
  }
}
