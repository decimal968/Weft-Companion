/**
 * Weft Companion v4
 * Generated event and mechanic extraction.
 */

import {
  elements,
  field,
  fields,
  inlineText,
  opening,
  parseInteger,
  trackingSource,
} from "./markup";

import {
  parseStatusWindow,
} from "./rpg";

export interface ItemDiscovery {
  kind: string;
  theme: string | null;
  name: string;
  description: string | null;
  details: string[];
  raw: string;
}

export interface ParsedNotice {
  kind: string;
  theme: string | null;
  lines: string[];
  previous: string | null;
  current: string | null;
  items: string[];
}

export interface ReportedDice {
  who: string | null;
  action: string | null;
  roll: number | null;
  modifier: number | null;
  dc: number | null;
  total: number | null;
  expectedTotal: number | null;
  arithmeticValid: boolean | null;
  meetsDC: boolean | null;
  verdict: string | null;
  natural: "critical" | "fumble" | null;
  theme: string | null;
}

export interface ParsedTimeskip {
  from: string | null;
  length: string | null;
  to: string | null;
  events: string[];
  changes: string[];
  interrupted: boolean;
  haltReason: string | null;
}

export function parseItemDiscoveries(
  input: string,
): ItemDiscovery[] {
  const result: ItemDiscovery[] = [];

  for (const node of elements(input, "item")) {
    const raw = inlineText(node.body);

    const parts = raw
      .split("|")
      .map(inlineText);

    if (!parts[0]) continue;

    result.push({
      kind: node.attributes.k || "unknown",
      theme: node.attributes.th || null,
      name: parts[0],
      description: parts[1] || null,
      details: parts.slice(2).filter(Boolean),
      raw,
    });
  }

  return result;
}

export function parseNotices(
  input: string,
): ParsedNotice[] {
  return elements(input, "Notice").map(node => ({
    kind: node.attributes.k || "unknown",
    theme: node.attributes.th || null,
    lines: fields(node.body, "ln"),
    previous: field(node.body, "was"),
    current: field(node.body, "now"),
    items: fields(node.body, "it"),
  }));
}

export function parseReportedDice(
  input: string,
): ReportedDice[] {
  return elements(input, "Dice").map(node => {
    const body = node.body;

    const roll = parseInteger(
      field(body, "roll"),
      1,
      20,
    );

    const modifier = parseInteger(
      field(body, "mod")?.replace("−", "-"),
      -10000,
      10000,
    );

    const dc = parseInteger(
      field(body, "dc"),
      0,
      10000,
    );

    const total = parseInteger(
      field(body, "total")?.replace("−", "-"),
      -10000,
      10020,
    );

    const expectedTotal =
      roll !== null && modifier !== null
        ? roll + modifier
        : null;

    return {
      who: field(body, "who"),
      action: field(body, "act"),
      roll,
      modifier,
      dc,
      total,
      expectedTotal,

      arithmeticValid:
        total !== null && expectedTotal !== null
          ? total === expectedTotal
          : null,

      meetsDC:
        expectedTotal !== null && dc !== null
          ? expectedTotal >= dc
          : null,

      verdict: field(body, "verdict"),

      natural:
        roll === 20
          ? "critical" as const
          : roll === 1
            ? "fumble" as const
            : null,

      theme: node.attributes.th || null,
    };
  });
}

export function parseTimeskips(
  input: string,
): ParsedTimeskip[] {
  return elements(input, "Timeskip").map(node => ({
    from: field(node.body, "fr"),
    length: field(node.body, "len"),
    to: field(node.body, "to"),
    events: fields(node.body, "ev"),
    changes: fields(node.body, "chg"),

    interrupted: Boolean(
      opening(node.body, "halt"),
    ),

    haltReason: field(node.body, "halt"),
  }));
}

export type ChoiceOutcome =
  | "success"
  | "success_at_cost"
  | "failure";

/**
 * Only used for Weft's documented story-choice rules.
 * Not applied to player/everyone mode automatically.
 */
export function resolveChoiceOutcome(
  roll: number,
  modifier: number,
): {
  roll: number;
  modifier: number;
  total: number;
  dc: number;
  outcome: ChoiceOutcome;
  natural: "critical" | "fumble" | null;
} {
  if (
    !Number.isInteger(roll) ||
    roll < 1 ||
    roll > 20
  ) {
    throw new Error("Invalid d20 result");
  }

  if (
    !Number.isInteger(modifier) ||
    modifier < -3 ||
    modifier > 2
  ) {
    throw new Error("Unsupported choice modifier");
  }

  const total = roll + modifier;

  return {
    roll,
    modifier,
    total,
    dc: 12,

    outcome:
      total >= 12
        ? "success"
        : total >= 10
          ? "success_at_cost"
          : "failure",

    natural:
      roll === 20
        ? "critical"
        : roll === 1
          ? "fumble"
          : null,
  };
}

export function parseRpgStructure(
  input: string,
) {
  const source = trackingSource(input);

  const status = parseStatusWindow(source);

  const notices = parseNotices(source);

  const items = parseItemDiscoveries(source);

  const dice = parseReportedDice(source);

  const timeskips = parseTimeskips(source);

  const warnings = [...(status?.warnings ?? [])];

  if (opening(source, "Status") && !status) {
    warnings.push("INCOMPLETE_STATUS_BLOCK");
  }

  for (const entry of dice) {
    if (entry.roll === null) {
      warnings.push("INVALID_D20_ROLL");
    }

    if (entry.arithmeticValid === false) {
      warnings.push("DICE_ARITHMETIC_MISMATCH");
    }
  }

  for (const tag of [
    "Notice",
    "Dice",
    "Timeskip",
    "item",
  ]) {
    if (
      opening(source, tag) &&
      elements(source, tag).length === 0
    ) {
      warnings.push(
        `INCOMPLETE_${tag.toUpperCase()}_BLOCK`,
      );
    }
  }

  return {
    status,
    notices,
    items,
    dice,
    timeskips,
    warnings,
  };
}

export type ParsedRpgStructure =
  ReturnType<typeof parseRpgStructure>;
