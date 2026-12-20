/**
 * Weft Companion v4
 * Bracket markup extraction.
 */

import {
  cleanText,
  inlineText,
} from "./markup";

export interface BracketBlock {
  tag: string;
  title: string | null;
  body: string;
  raw: string;
  index: number;
}

function validateTag(tag: string): void {
  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(tag)) {
    throw new Error("Invalid bracket tag");
  }
}

export function bracketBlocks(
  input: string,
  tag: string,
): BracketBlock[] {
  validateTag(tag);

  const pattern = new RegExp(
    `\\[${tag}(?:\\s*:\\s*([^\\]\\r\\n]*))?\\]` +
    `([\\s\\S]*?)\\[\\/${tag}\\]`,
    "gi",
  );

  const result: BracketBlock[] = [];

  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    result.push({
      tag: tag.toLowerCase(),
      title: match[1]?.trim() || null,
      body: cleanText(match[2]),
      raw: match[0],
      index: match.index,
    });
  }

  return result;
}

export function bracketField(
  input: string,
  tag: string,
): string | null {
  const block = bracketBlocks(input, tag)[0];

  return block ? inlineText(block.body) || null : null;
}

export function bracketText(
  input: string,
  tag: string,
): string | null {
  return bracketBlocks(input, tag)[0]?.body || null;
}

export function bracketFields(
  input: string,
  tag: string,
): string[] {
  return bracketBlocks(input, tag)
    .map(block => inlineText(block.body))
    .filter(Boolean);
}

export function removeBracketBlocks(
  input: string,
  tags: readonly string[],
): string {
  let result = input;

  for (const tag of tags) {
    validateTag(tag);

    const pattern = new RegExp(
      `\\[${tag}(?:\\s*:[^\\]\\r\\n]*)?\\]` +
      `[\\s\\S]*?\\[\\/${tag}\\]`,
      "gi",
    );

    result = result.replace(pattern, "\n");
  }

  return result;
}

export interface SuggestedReply {
  index: number;
  text: string;
}

export function parseNumberedReplies(
  input: string,
): SuggestedReply[] {
  const result: SuggestedReply[] = [];

  const seen = new Set<number>();

  for (const raw of cleanText(input).split("\n")) {
    const line = raw.trim();

    if (!line) continue;

    const match = /^(\d+)\s*\|\s*(.+)$/.exec(line);

    if (!match) continue;

    const index = Number(match[1]);

    const text = match[2].trim();

    if (
      !Number.isSafeInteger(index) ||
      index < 1 ||
      !text ||
      seen.has(index)
    ) {
      continue;
    }

    seen.add(index);

    result.push({
      index,
      text,
    });
  }

  return result;
}

export function readSuggestedReplies(
  input: string,
  tag: string,
): SuggestedReply[] {
  return bracketBlocks(input, tag)
    .flatMap(block => parseNumberedReplies(block.body));
}
