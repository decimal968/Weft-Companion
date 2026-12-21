/**
 * Weft Companion v4
 * RPG, equipment, inventory and quest extraction.
 */

import {
  elements,
  field,
  fields,
  firstElement,
  lastElement,
  inlineText,
  parseInteger,
} from "./markup";

export const STAT_KEYS = [
  "str", "dex", "int", "cha", "con", "wis",
] as const;

export type StatKey = typeof STAT_KEYS[number];

export type PlayerStats = Record<
  StatKey,
  number | null
>;

export interface ResourceValue {
  raw: string;
  current: number;
  maximum: number | null;
}

export interface EquipmentEntry {
  raw: string;
  name: string;
  rarity: string | null;
}

export interface InventoryEntry {
  name: string;
  type: string | null;
  rarity: string | null;
  quantity: number | null;
}

export interface StatusEffect {
  raw: string;
  name: string;
  durationMinutes: number | null;
}

export interface CashValue {
  raw: string;
  amount: number | null;
  currency: string | null;
}

export interface QuestObjective {
  text: string;
  completed: boolean | null;
  progress: number | null;
  target: number | null;
  deadline: string | null;
}

export interface QuestEntry {
  title: string;
  status: string | null;
  kind: string | null;
  objectives: QuestObjective[];
  rewards: string[];
  penalties: string[];
}

export interface ParsedStatus {
  theme: string | null;

  name: string | null;
  level: number | null;
  race: string | null;
  rank: string | null;
  playerClass: string | null;
  subclass: string | null;
  guild: string | null;
  title: string | null;

  hp: ResourceValue | null;
  mp: ResourceValue | null;
  sp: ResourceValue | null;
  xp: ResourceValue | null;

  stats: PlayerStats;
  points: number | null;

  weapons: EquipmentEntry[] | null;
  armor: EquipmentEntry[] | null;
  accessories: EquipmentEntry[] | null;

  skills: string[] | null;
  effects: StatusEffect[] | null;

  inventory: InventoryEntry[] | null;
  quests: QuestEntry[] | null;

  cash: CashValue | null;
  log: string[];

  labels: Record<string, string>;
  warnings: string[];
}

function integer(
  value: string | null,
): number | null {
  return parseInteger(
    value,
    0,
    Number.MAX_SAFE_INTEGER,
  );
}

export function parseResource(
  input: string | null,
): ResourceValue | null {
  if (!input) return null;

  const raw = inlineText(input);

  const match =
    /^(\d+)(?:\s*\/\s*(\d+))?$/.exec(raw);

  if (!match) return null;

  const current = integer(match[1]);

  const maximum = match[2] !== undefined
    ? integer(match[2])
    : null;

  if (current === null) return null;

  if (match[2] !== undefined && maximum === null) {
    return null;
  }

  return {
    raw,
    current,
    maximum,
  };
}

export function parseEquipment(
  input: string,
): EquipmentEntry {
  const raw = inlineText(input);

  const match =
    /^(.*?)\s*\((common|uncommon|rare|epic|legendary|mythic|unique|artifact)\)\s*$/i
      .exec(raw);

  return {
    raw,
    name: match ? match[1].trim() : raw,
    rarity: match ? match[2].toLowerCase() : null,
  };
}

function readList(
  body: string,
  tag: string,
): string[] | null {
  const nodes = elements(body, tag);

  if (!nodes.length) return null;

  const result: string[] = [];

  for (const node of nodes) {
    const items = fields(node.body, "it");

    if (items.length > 0) {
      result.push(...items);
    } else if (
      node.body.trim() &&
      !node.body.includes("<")
    ) {
      result.push(inlineText(node.body));
    }
  }

  return result;
}

export function parseEffect(
  input: string,
): StatusEffect {
  const raw = inlineText(input);

  const match =
    /^(.*?)\s*:\s*(\d+)\s*(m|min|mins|minutes?|h|hrs?|hours?)$/i
      .exec(raw) ??
    /^(.*?)\s*\(\s*(\d+)\s*(m|min|mins|minutes?|h|hrs?|hours?)\s*\)$/i
      .exec(raw);

  if (!match) {
    return {
      raw,
      name: raw,
      durationMinutes: null,
    };
  }

  const count = Number(match[2]);

  const minutes =
    /^h/i.test(match[3])
      ? count * 60
      : count;

  return {
    raw,
    name: match[1].trim(),
    durationMinutes:
      Number.isSafeInteger(minutes)
        ? minutes
        : null,
  };
}

export function parseCash(
  input: string | null,
): CashValue | null {
  if (!input) return null;

  const raw = inlineText(input);

  const match =
    /^(?:([A-Za-z]{3}|[₹$€£¥])\s*)?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?:\s*([A-Za-z]{3}|[₹$€£¥]))?$/
      .exec(raw);

  if (!match || (match[1] && match[4])) {
    return {
      raw,
      amount: null,
      currency: null,
    };
  }

  const amount = Number(
    match[2].replace(/,/g, "") +
    (match[3] ? `.${match[3]}` : ""),
  );

  return {
    raw,
    amount:
      Number.isFinite(amount) &&
      amount <= Number.MAX_SAFE_INTEGER
        ? amount
        : null,

    currency: match[1] ?? match[4] ?? null,
  };
}

function parseInventory(
  body: string,
  warnings: string[],
): InventoryEntry[] | null {
  const bag = lastElement(body, "bag");

  if (!bag) return null;

  const inventory: InventoryEntry[] = [];

  for (const item of elements(bag.body, "itm")) {
    const name = inlineText(item.body);

    if (!name) continue;

    const rawQuantity = item.attributes.n;

    const quantity = rawQuantity === undefined
      ? 1
      : integer(rawQuantity);

    if (quantity === null) {
      warnings.push("INVALID_ITEM_QUANTITY");
    }

    inventory.push({
      name,
      type: item.attributes.t || null,
      rarity: item.attributes.r || null,
      quantity,
    });
  }

  return inventory;
}

export function parseObjective(
  input: string,
  flag?: string,
): QuestObjective {
  const text = inlineText(input);

  const progress =
    /\((\d+)\s*\/\s*(\d+)\)/.exec(text);

  const deadline =
    /\b(?:before|by|until)\s+([01]?\d|2[0-3]):([0-5]\d)\b/i
      .exec(text);

  return {
    text,

    completed:
      flag === "1"
        ? true
        : flag === "0"
          ? false
          : null,

    progress: progress ? integer(progress[1]) : null,
    target: progress ? integer(progress[2]) : null,

    deadline: deadline
      ? `${deadline[1].padStart(2, "0")}:${deadline[2]}`
      : null,
  };
}

function parseQuests(
  body: string,
  warnings: string[],
): QuestEntry[] | null {
  const block = lastElement(body, "quests");

  if (!block) return null;

  const quests: QuestEntry[] = [];

  for (const quest of elements(block.body, "quest")) {
    const title = field(quest.body, "qt");

    if (!title) {
      warnings.push("QUEST_WITHOUT_TITLE");
      continue;
    }

    const objectives = elements(
      quest.body,
      "ob",
    ).map(node =>
      parseObjective(
        node.body,
        node.attributes.x,
      ),
    );

    quests.push({
      title,
      status: quest.attributes.s || null,
      kind: quest.attributes.k || null,
      objectives,
      rewards: fields(quest.body, "rw"),
      penalties: fields(quest.body, "pn"),
    });
  }

  return quests;
}

export function parseStatusWindow(
  input: string,
): ParsedStatus | null {
  const status = lastElement(input, "Status");

  if (!status) return null;

  const body = status.body;

  const warnings: string[] = [];

  const labels: Record<string, string> =
    Object.create(null);

  const stats: PlayerStats = {
    str: null,
    dex: null,
    int: null,
    cha: null,
    con: null,
    wis: null,
  };

  function readInteger(tag: string): number | null {
    const raw = field(body, tag);

    const value = integer(raw);

    if (raw !== null && value === null) {
      warnings.push(
        `INVALID_${tag.toUpperCase()}_VALUE`,
      );
    }

    return value;
  }

  function readResource(
    tag: string,
  ): ResourceValue | null {
    const raw = field(body, tag);

    const value = parseResource(raw);

    if (raw && !value) {
      warnings.push(
        `INVALID_${tag.toUpperCase()}_RESOURCE`,
      );
    }

    return value;
  }

  for (const key of STAT_KEYS) {
    stats[key] = readInteger(key);
  }

  const labeled = [
    "hp", "mp", "sp", "xp",
    "lv", "pts", "cash",
    ...STAT_KEYS,
  ];

  for (const key of labeled) {
    const node = firstElement(body, key);

    const label = node?.attributes.l;

    if (label) {
      labels[key] = inlineText(label);
    }
  }

  const weapons = readList(body, "wpn");
  const armor = readList(body, "arm");
  const accessories = readList(body, "acc");
  const effects = readList(body, "fx");

  return {
    theme: status.attributes.th || null,

    name: field(body, "nm"),
    level: readInteger("lv"),
    race: field(body, "race"),
    rank: field(body, "rank"),
    playerClass: field(body, "cls"),
    subclass: field(body, "subcls"),
    guild: field(body, "guild"),
    title: field(body, "ttl"),

    hp: readResource("hp"),
    mp: readResource("mp"),
    sp: readResource("sp"),
    xp: readResource("xp"),

    stats,
    points: readInteger("pts"),

    weapons: weapons?.map(parseEquipment) ?? null,
    armor: armor?.map(parseEquipment) ?? null,

    accessories:
      accessories?.map(parseEquipment) ?? null,

    skills: readList(body, "skl"),
    effects: effects?.map(parseEffect) ?? null,

    inventory: parseInventory(body, warnings),
    quests: parseQuests(body, warnings),

    cash: parseCash(field(body, "cash")),

    log: fields(body, "log"),

    labels,
    warnings,
  };
}
