/**
 * Weft Companion v4
 * Shared narrowers and validation helpers.
 */

export type UnknownRecord = Record<string, unknown>;

export function isRecord(
  value: unknown,
): value is UnknownRecord {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

export function owns(
  object: unknown,
  key: string,
): boolean {
  return (
    isRecord(object) &&
    Object.prototype.hasOwnProperty.call(object, key)
  );
}

export function nonEmptyString(
  value: unknown,
): string | null {
  if (typeof value !== "string") return null;

  const text = value.trim();

  return text.length > 0 ? text : null;
}

export function finiteNumber(
  value: unknown,
): number | null {
  return typeof value === "number" &&
    Number.isFinite(value)
    ? value
    : null;
}

export function probability(
  value: unknown,
): number | null {
  const number = finiteNumber(value);

  if (number === null) return null;

  return number >= 0 && number <= 1
    ? number
    : null;
}

export function clamp(
  value: number,
  min: number,
  max: number,
): number {
  return Math.min(max, Math.max(min, value));
}

export function safeIdentifier(
  value: unknown,
): string | null {
  const id = nonEmptyString(value);

  if (!id) return null;

  if (
    id === "__proto__" ||
    id === "constructor" ||
    id === "prototype"
  ) {
    return null;
  }

  return id;
}

export function errorMessage(
  error: unknown,
): string {
  if (error instanceof Error) return error.message;

  if (typeof error === "string") return error;

  return "Unknown operation error";
}

export function hasCapability(
  capabilities: unknown,
  name: string,
  minimum = 1,
): boolean {
  if (!isRecord(capabilities)) return false;

  const value = finiteNumber(capabilities[name]);

  return value !== null && value >= minimum;
}

export function throwIfAborted(
  signal?: AbortSignal,
): void {
  if (!signal?.aborted) return;

  const error = new Error("Operation cancelled");

  error.name = "AbortError";

  throw error;
}

/**
 * Formats an arbitrary error into a concise, secret-redacted message safe
 * for UI banners, logs, and toasts.
 */
export function sanitizeErrorMessage(err: unknown, maxLen = 160): string {
  const raw =
    err instanceof Error
      ? (err.message || err.name || "Unknown error")
      : typeof err === "string"
        ? err
        : "Unknown error";

  const redacted = raw
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]")
    .replace(/\b(?:sk|pk|key|rk)-[A-Za-z0-9_-]{12,}\b/g, "[redacted-key]")
    .replace(/(api[_-]?key|token|authorization)\s*[:=]\s*[^\s,;]+/gi, "$1=[redacted]")
    .replace(/\s+/g, " ")
    .trim();

  if (!redacted) return "Unknown error";
  return redacted.length > maxLen
    ? `${redacted.slice(0, maxLen - 1)}…`
    : redacted;
}
