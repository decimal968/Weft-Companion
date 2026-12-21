/**
 * Weft Companion v4
 *
 * Tolerant extraction of known Weft markup.
 * No DOM manipulation or execution of generated HTML.
 *
 * Supports bare attributes, attribute reordering,
 * single/double quoted attributes and multiline bodies.
 */

export interface WeftElement {
  tag: string;
  attributes: Record<string, string>;
  body: string;
  raw: string;
  index: number;
}

export interface OpeningElement {
  tag: string;
  attributes: Record<string, string>;
  raw: string;
  index: number;
}

const VALID_TAG = /^[A-Za-z][A-Za-z0-9_-]*$/;

function validateTag(tag: string): void {
  if (!VALID_TAG.test(tag)) {
    throw new Error("Invalid markup tag");
  }
}

export function cleanText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .trim();
}

export function inlineText(value: string): string {
  return cleanText(value)
    .replace(/\s+/g, " ")
    .trim();
}

export function parseAttributes(
  source: string,
): Record<string, string> {
  const result: Record<string, string> =
    Object.create(null);

  const pattern =
    /([A-Za-z_][A-Za-z0-9_:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    const name = match[1].toLowerCase();

    if (
      name === "__proto__" ||
      name === "prototype" ||
      name === "constructor"
    ) {
      continue;
    }

    result[name] =
      match[2] ??
      match[3] ??
      match[4] ??
      "";
  }

  return result;
}

export function hasAttribute(
  attributes: Record<string, string>,
  key: string,
): boolean {
  return Object.prototype.hasOwnProperty.call(
    attributes,
    key.toLowerCase(),
  );
}

export function opening(
  input: string,
  tag: string,
): OpeningElement | null {
  validateTag(tag);

  const pattern = new RegExp(
    `<${tag}(?=[\\s/>])((?:"[^"]*"|'[^']*'|[^<>"'])*)>`,
    "i",
  );

  const match = pattern.exec(input);

  if (!match) return null;

  return {
    tag,
    attributes: parseAttributes(match[1]),
    raw: match[0],
    index: match.index,
  };
}

/**
 * Matches complete, non-self-nested Weft elements.
 * Same-tag recursive structures require a dedicated
 * parser rather than this extraction helper.
 */
export function elements(
  input: string,
  tag: string,
): WeftElement[] {
  validateTag(tag);

  const start = new RegExp(
    `<${tag}(?=[\\s/>])((?:"[^"]*"|'[^']*'|[^<>"'])*)>`,
    "gi",
  );

  const end = new RegExp(
    `<\\/${tag}\\s*>`,
    "gi",
  );

  const result: WeftElement[] = [];

  let match: RegExpExecArray | null;

  while ((match = start.exec(input)) !== null) {
    if (/\/\s*>$/.test(match[0])) continue;

    const bodyStart = start.lastIndex;

    end.lastIndex = bodyStart;

    const closing = end.exec(input);

    if (!closing) break;

    const candidate = input.slice(
      bodyStart,
      closing.index,
    );

    // If a second opening appears before a closing,
    // do not merge two corrupted sibling entries.
    const nested = opening(candidate, tag);

    if (nested) {
      start.lastIndex = bodyStart + nested.index;
      continue;
    }

    result.push({
      tag,
      attributes: parseAttributes(match[1]),
      body: cleanText(candidate),
      raw: input.slice(match.index, end.lastIndex),
      index: match.index,
    });

    start.lastIndex = end.lastIndex;
  }

  return result;
}

export function firstElement(
  input: string,
  tag: string,
): WeftElement | null {
  return elements(input, tag)[0] ?? null;
}

export function lastElement(
  input: string,
  tag: string,
): WeftElement | null {
  const found = elements(input, tag);

  return found[found.length - 1] ?? null;
}

export function field(
  input: string,
  tag: string,
): string | null {
  const node = firstElement(input, tag);

  if (!node) return null;

  return inlineText(node.body) || null;
}

export function fields(
  input: string,
  tag: string,
): string[] {
  return elements(input, tag)
    .map(node => inlineText(node.body))
    .filter(Boolean);
}

export function uniqueText(
  values: readonly string[],
): string[] {
  const result: string[] = [];

  const seen = new Set<string>();

  for (const raw of values) {
    const text = inlineText(raw);

    const key = text
      .normalize("NFKC")
      .toLowerCase();

    if (!key || seen.has(key)) continue;

    seen.add(key);
    result.push(text);
  }

  return result;
}

export function parseInteger(
  value: string | null | undefined,
  min: number,
  max: number,
): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  const cleaned = value.trim();

  if (!/^[+-]?\d+$/.test(cleaned)) {
    return null;
  }

  const parsed = Number(cleaned);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed < min ||
    parsed > max
  ) {
    return null;
  }

  return parsed;
}

/**
 * Exclude comment bodies, code fences and complete
 * custom props before interpreting tracking markup.
 *
 * Raw content remains available to document parsers.
 */
export function trackingSource(
  input: string,
): string {
  return input
    .replace(/<!--[\s\S]*?-->/g, "\n")
    .replace(/```[\s\S]*?```/g, "\n")
    .replace(
      /<prop(?=[\s>])[^>]*>[\s\S]*?<\/prop\s*>/gi,
      "\n",
    );
}

export function parseLineFields(
  input: string,
): Record<string, string> {
  const result: Record<string, string> =
    Object.create(null);

  let current = "";

  for (const raw of cleanText(input).split("\n")) {
    const line = raw.trim();

    if (!line) continue;

    const match =
      /^([A-Za-z][A-Za-z0-9_ -]{0,30})\s*:\s*(.*)$/
        .exec(line);

    if (match) {
      const key = match[1]
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_");

      if (
        key === "__proto__" ||
        key === "constructor" ||
        key === "prototype"
      ) {
        current = "";
        continue;
      }

      current = key;
      result[key] = match[2].trim();
    } else if (current) {
      result[current] = inlineText(
        `${result[current]} ${line}`,
      );
    }
  }

  return result;
}
