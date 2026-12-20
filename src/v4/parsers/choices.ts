/**
 * Weft Companion v4
 * Story choices and action extraction.
 */

import {
  elements,
  lastElement,
  parseInteger,
} from "./markup";

export const CHOICE_MODIFIERS = {
  careful: 2,
  investigate: 1,
  social: 0,
  action: -1,
  direct: -2,
  wild: -3,
} as const;

export interface StoryChoice {
  index: number;
  kind: string;
  heat: 1 | 2 | 3 | null;
  text: string;
  stakes: string | null;
  requirement: string | null;
  modifier: number | null;
  raw: string;
}

export interface ChoiceBlock {
  theme: string | null;
  choices: StoryChoice[];
  warnings: string[];
}

export function choiceModifier(
  kind: string,
): number | null {
  const key = kind.trim().toLowerCase();

  if (
    !Object.prototype.hasOwnProperty.call(
      CHOICE_MODIFIERS,
      key,
    )
  ) {
    return null;
  }

  return CHOICE_MODIFIERS[
    key as keyof typeof CHOICE_MODIFIERS
  ];
}

export function parseChoiceBlock(
  input: string,
): ChoiceBlock | null {
  const block = lastElement(input, "choices");

  if (!block) return null;

  const choices: StoryChoice[] = [];

  const warnings: string[] = [];

  for (const node of elements(block.body, "c")) {
    const kind = (
      node.attributes.k ?? "unknown"
    ).trim().toLowerCase();

    const parts = node.body
      .split("||")
      .map(value => value.trim());

    const text = parts[0];

    if (!text) {
      warnings.push("EMPTY_STORY_CHOICE");
      continue;
    }

    const heatValue = parseInteger(
      node.attributes.h,
      1,
      3,
    );

    if (
      node.attributes.h !== undefined &&
      heatValue === null
    ) {
      warnings.push("INVALID_CHOICE_HEAT");
    }

    const heat = (
      heatValue === 1 ||
      heatValue === 2 ||
      heatValue === 3
    )
      ? heatValue
      : null;

    choices.push({
      index: choices.length + 1,
      kind,
      heat,

      // Preserve the exact action text.
      // Stakes and requirements never enter
      // the composer automatically.
      text,

      stakes: parts[1] || null,

      requirement:
        parts.slice(2).join(" || ") || null,

      modifier: choiceModifier(kind),

      raw: node.body,
    });
  }

  return {
    theme: block.attributes.th || null,
    choices,
    warnings,
  };
}
