/**
 * Weft Companion v4
 * Persistent-ready RPG status, inventory, quests, effects, dice and notices memory.
 *
 * All updates are pure.
 * No host APIs, storage writes or Decision calls.
 */

import {
  auditMaximums,
  sameDayDeadlineMinutes,
  type ResourceDiscrepancy,
} from "../parsers/mechanics";

import type {
  CashValue,
  EquipmentEntry,
  InventoryEntry,
  ParsedStatus,
  PlayerStats,
  QuestEntry,
  ResourceValue,
  StatKey,
  StatusEffect,
} from "../parsers/rpg";

import { STAT_KEYS } from "../parsers/rpg";

import type {
  ItemDiscovery,
  ParsedNotice,
  ParsedRpgStructure,
  ReportedDice,
} from "../parsers/events";

import { characterKey } from "./identity";

export const RPG_LOCKS = [
  "identity",
  "resources",
  "stats",
  "equipment",
  "skills",
  "effects",
  "inventory",
  "quests",
  "cash",
] as const;

export type RpgLock = typeof RPG_LOCKS[number];

export type RpgLockMap = Partial<Record<RpgLock, boolean>>;

export interface RememberedEffect extends StatusEffect {
  firstSeenTurn: number;
  lastSeenTurn: number;
  reportedInLatestStatus: boolean;
}

export interface ExpiredEffectRecord {
  name: string;
  turn: number;
  evidence: string;
}

export interface RememberedDiscovery extends ItemDiscovery {
  firstSeenTurn: number;
  lastSeenTurn: number;
  alreadyInBagOrGear: boolean;
}

export interface RememberedNotice extends ParsedNotice {
  turn: number;
  key: string;
}

export interface RememberedDice extends ReportedDice {
  turn: number;
}

export interface RpgMemory {
  turn: number;
  hasStatus: boolean;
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

  weapons: EquipmentEntry[];
  armor: EquipmentEntry[];
  accessories: EquipmentEntry[];
  skills: string[];
  effects: RememberedEffect[];
  expiredEffects: ExpiredEffectRecord[];

  inventory: InventoryEntry[];
  quests: QuestEntry[];
  cash: CashValue | null;
  labels: Record<string, string>;
  recentLog: string[];

  discoveries: RememberedDiscovery[];
  notices: RememberedNotice[];
  diceHistory: RememberedDice[];
  formulaDiscrepancies: ResourceDiscrepancy[];

  locks: RpgLockMap;
}

export interface RpgReconciliationOptions {
  magicEnabled?: boolean;
  maxDiscoveries?: number;
  maxNotices?: number;
  maxDiceHistory?: number;
  maxLogEntries?: number;
  maxExpiredEffects?: number;
}

export interface RpgUpdate {
  state: RpgMemory;
  statusUpdated: boolean;
  newDiscoveries: string[];
  expiredEffects: string[];
  newDiceCount: number;
  newNoticesCount: number;
  warnings: string[];
}

export interface ManualRpgPatch {
  level?: number | null;
  points?: number | null;
  hp?: ResourceValue | null;
  mp?: ResourceValue | null;
  sp?: ResourceValue | null;
  xp?: ResourceValue | null;
  stats?: Partial<PlayerStats>;
  cash?: CashValue | null;
  locks?: RpgLockMap;
}

const DEFAULT_MAX_DISCOVERIES = 120;
const DEFAULT_MAX_NOTICES = 80;
const DEFAULT_MAX_DICE = 80;
const DEFAULT_MAX_LOG = 40;
const DEFAULT_MAX_EXPIRED = 40;

function emptyStats(): PlayerStats {
  return {
    str: null,
    dex: null,
    int: null,
    cha: null,
    con: null,
    wis: null,
  };
}

function cloneResource(value: ResourceValue | null): ResourceValue | null {
  return value ? { ...value } : null;
}

function cloneQuest(quest: QuestEntry): QuestEntry {
  return {
    ...quest,
    objectives: quest.objectives.map(obj => ({ ...obj })),
    rewards: [...quest.rewards],
    penalties: [...quest.penalties],
  };
}

function cloneRpg(state: RpgMemory): RpgMemory {
  return {
    turn: state.turn,
    hasStatus: state.hasStatus,
    theme: state.theme,
    name: state.name,
    level: state.level,
    race: state.race,
    rank: state.rank,
    playerClass: state.playerClass,
    subclass: state.subclass,
    guild: state.guild,
    title: state.title,
    hp: cloneResource(state.hp),
    mp: cloneResource(state.mp),
    sp: cloneResource(state.sp),
    xp: cloneResource(state.xp),
    stats: { ...state.stats },
    points: state.points,
    weapons: state.weapons.map(item => ({ ...item })),
    armor: state.armor.map(item => ({ ...item })),
    accessories: state.accessories.map(item => ({ ...item })),
    skills: [...state.skills],
    effects: state.effects.map(effect => ({ ...effect })),
    expiredEffects: state.expiredEffects.map(item => ({ ...item })),
    inventory: state.inventory.map(item => ({ ...item })),
    quests: state.quests.map(cloneQuest),
    cash: state.cash ? { ...state.cash } : null,
    labels: { ...state.labels },
    recentLog: [...state.recentLog],
    discoveries: state.discoveries.map(item => ({
      ...item,
      details: [...item.details],
    })),
    notices: state.notices.map(notice => ({
      ...notice,
      lines: [...notice.lines],
      items: [...notice.items],
    })),
    diceHistory: state.diceHistory.map(roll => ({ ...roll })),
    formulaDiscrepancies: state.formulaDiscrepancies.map(d => ({ ...d })),
    locks: { ...state.locks },
  };
}

function buildOwnedItemKeySet(state: RpgMemory): Set<string> {
  const keys = new Set<string>();
  for (const item of state.inventory) {
    const k = characterKey(item.name);
    if (k) keys.add(k);
  }
  for (const gear of [...state.weapons, ...state.armor, ...state.accessories]) {
    const k = characterKey(gear.name);
    if (k) keys.add(k);
  }
  return keys;
}

function findExpirationEvidence(
  effectName: string,
  logLines: readonly string[],
  notices: readonly ParsedNotice[],
): string | null {
  const key = characterKey(effectName);
  if (!key) return null;

  const expiryPattern = /\b(expired?|ends?|ended|worn off|faded?|cleared?|removed?|dispelled?)\b/i;

  for (const line of logLines) {
    const normalized = characterKey(line);
    if (normalized.includes(key) && expiryPattern.test(line)) {
      return line;
    }
  }

  for (const notice of notices) {
    for (const line of [...notice.lines, ...notice.items]) {
      const normalized = characterKey(line);
      if (normalized.includes(key) && expiryPattern.test(line)) {
        return line;
      }
    }
  }

  return null;
}

function noticeFingerprint(notice: ParsedNotice): string {
  return characterKey([
    notice.kind,
    notice.previous ?? "",
    notice.current ?? "",
    ...notice.lines,
    ...notice.items,
  ].join("|"));
}

function buildEffectiveStatusForAudit(state: RpgMemory): ParsedStatus {
  return {
    theme: state.theme,
    name: state.name,
    level: state.level,
    race: state.race,
    rank: state.rank,
    playerClass: state.playerClass,
    subclass: state.subclass,
    guild: state.guild,
    title: state.title,
    hp: state.hp,
    mp: state.mp,
    sp: state.sp,
    xp: state.xp,
    stats: state.stats,
    points: state.points,
    weapons: state.weapons,
    armor: state.armor,
    accessories: state.accessories,
    skills: state.skills,
    effects: state.effects,
    inventory: state.inventory,
    quests: state.quests,
    cash: state.cash,
    log: state.recentLog,
    labels: state.labels,
    warnings: [],
  };
}

export function createRpgMemory(): RpgMemory {
  return {
    turn: 0,
    hasStatus: false,
    theme: null,
    name: null,
    level: null,
    race: null,
    rank: null,
    playerClass: null,
    subclass: null,
    guild: null,
    title: null,
    hp: null,
    mp: null,
    sp: null,
    xp: null,
    stats: emptyStats(),
    points: null,
    weapons: [],
    armor: [],
    accessories: [],
    skills: [],
    effects: [],
    expiredEffects: [],
    inventory: [],
    quests: [],
    cash: null,
    labels: {},
    recentLog: [],
    discoveries: [],
    notices: [],
    diceHistory: [],
    formulaDiscrepancies: [],
    locks: {},
  };
}

export function reconcileRpg(
  previous: RpgMemory,
  rpg: ParsedRpgStructure,
  turn: number,
  options: RpgReconciliationOptions = {},
): RpgUpdate {
  if (!Number.isSafeInteger(turn) || turn <= previous.turn) {
    throw new RangeError("RPG reconciliation requires a newer turn");
  }

  const state = cloneRpg(previous);
  state.turn = turn;

  const warnings = new Set<string>();
  const newDiscoveries: string[] = [];
  const expiredEffects: string[] = [];
  let statusUpdated = false;

  const status = rpg.status;
  if (status) {
    statusUpdated = true;
    state.hasStatus = true;
    if (status.theme) state.theme = status.theme;

    if (!state.locks.identity) {
      if (status.name) state.name = status.name;
      if (status.level !== null) state.level = status.level;
      if (status.race) state.race = status.race;
      if (status.rank) state.rank = status.rank;
      if (status.playerClass) state.playerClass = status.playerClass;
      if (status.subclass) state.subclass = status.subclass;
      if (status.guild) state.guild = status.guild;
      if (status.title) state.title = status.title;
    }

    if (!state.locks.resources) {
      if (status.hp) state.hp = cloneResource(status.hp);
      if (status.mp) state.mp = cloneResource(status.mp);
      if (status.sp) state.sp = cloneResource(status.sp);
      if (status.xp) state.xp = cloneResource(status.xp);
    }

    if (!state.locks.stats) {
      for (const key of STAT_KEYS) {
        if (status.stats[key] !== null) {
          state.stats[key] = status.stats[key];
        }
      }
      if (status.points !== null) state.points = status.points;
    }

    // Distinguish omitted (null) vs explicitly empty ([]) lists
    if (!state.locks.equipment) {
      if (status.weapons !== null) {
        state.weapons = status.weapons.map(item => ({ ...item }));
      }
      if (status.armor !== null) {
        state.armor = status.armor.map(item => ({ ...item }));
      }
      if (status.accessories !== null) {
        state.accessories = status.accessories.map(item => ({ ...item }));
      }
    }

    if (!state.locks.skills && status.skills !== null) {
      state.skills = [...status.skills];
    }

    if (!state.locks.inventory && status.inventory !== null) {
      state.inventory = status.inventory.map(item => ({ ...item }));
    }

    if (!state.locks.quests && status.quests !== null) {
      state.quests = status.quests.map(cloneQuest);
    }

    if (!state.locks.cash && status.cash !== null) {
      state.cash = { ...status.cash };
    }

    if (Object.keys(status.labels).length) {
      state.labels = { ...state.labels, ...status.labels };
    }

    // Log lines
    if (status.log.length) {
      state.recentLog = [...state.recentLog, ...status.log];
      const maxLog = options.maxLogEntries ?? DEFAULT_MAX_LOG;
      if (state.recentLog.length > maxLog) {
        state.recentLog = state.recentLog.slice(state.recentLog.length - maxLog);
      }
    }

    // Effects reconciliation with explicit expiration evidence check
    if (!state.locks.effects) {
      if (status.effects !== null) {
        const incomingByKey = new Map<string, StatusEffect>();
        for (const effect of status.effects) {
          const key = characterKey(effect.name);
          if (key) incomingByKey.set(key, effect);
        }

        const nextEffects: RememberedEffect[] = [];

        for (const existing of state.effects) {
          const key = characterKey(existing.name);
          const incoming = incomingByKey.get(key);
          if (incoming) {
            nextEffects.push({
              ...incoming,
              firstSeenTurn: existing.firstSeenTurn,
              lastSeenTurn: turn,
              reportedInLatestStatus: true,
            });
            incomingByKey.delete(key);
            continue;
          }

          const evidence = findExpirationEvidence(
            existing.name,
            status.log,
            rpg.notices,
          );
          if (evidence) {
            state.expiredEffects.push({
              name: existing.name,
              turn,
              evidence,
            });
            expiredEffects.push(existing.name);
          } else if (status.effects.length === 0) {
            // Explicitly empty <effects/> clears prior effects
            state.expiredEffects.push({
              name: existing.name,
              turn,
              evidence: "Status effects list cleared",
            });
            expiredEffects.push(existing.name);
          } else {
            nextEffects.push({
              ...existing,
              reportedInLatestStatus: false,
            });
            warnings.add("EFFECT_MISSING_WITHOUT_EXPIRATION");
          }
        }

        for (const incoming of incomingByKey.values()) {
          nextEffects.push({
            ...incoming,
            firstSeenTurn: turn,
            lastSeenTurn: turn,
            reportedInLatestStatus: true,
          });
        }

        state.effects = nextEffects;
      } else if (state.effects.length && (status.log.length || rpg.notices.length)) {
        // Even when <effects> is omitted, honor explicit expiration lines in <log>
        const nextEffects: RememberedEffect[] = [];
        for (const existing of state.effects) {
          const evidence = findExpirationEvidence(
            existing.name,
            status.log,
            rpg.notices,
          );
          if (evidence) {
            state.expiredEffects.push({
              name: existing.name,
              turn,
              evidence,
            });
            expiredEffects.push(existing.name);
          } else {
            nextEffects.push(existing);
          }
        }
        state.effects = nextEffects;
      }
    }

    // Formula discrepancy audit (never rewrites reported values)
    const magicEnabled = options.magicEnabled ?? state.mp !== null;
    state.formulaDiscrepancies = auditMaximums(
      buildEffectiveStatusForAudit(state),
      magicEnabled,
    );
    if (state.formulaDiscrepancies.length > 0) {
      warnings.add("STATUS_FORMULA_DISCREPANCY");
    }
  } else if (state.effects.length && rpg.notices.length) {
    // Allow explicit notice expiration even on non-Status turns
    if (!state.locks.effects) {
      const nextEffects: RememberedEffect[] = [];
      for (const existing of state.effects) {
        const evidence = findExpirationEvidence(
          existing.name,
          [],
          rpg.notices,
        );
        if (evidence) {
          state.expiredEffects.push({
            name: existing.name,
            turn,
            evidence,
          });
          expiredEffects.push(existing.name);
        } else {
          nextEffects.push(existing);
        }
      }
      state.effects = nextEffects;
    }
  }

  // Reconcile item discoveries and deduplicate against bag & equipment
  const ownedKeys = buildOwnedItemKeySet(state);
  for (const discovery of state.discoveries) {
    discovery.alreadyInBagOrGear = ownedKeys.has(characterKey(discovery.name));
  }

  for (const item of rpg.items) {
    const key = characterKey(item.name);
    if (!key) continue;

    const alreadyOwned = ownedKeys.has(key);
    const existing = state.discoveries.find(
      entry => characterKey(entry.name) === key,
    );

    if (existing) {
      existing.lastSeenTurn = turn;
      existing.alreadyInBagOrGear = alreadyOwned;
      if (!existing.description && item.description) {
        existing.description = item.description;
      }
    } else {
      state.discoveries.push({
        ...item,
        details: [...item.details],
        firstSeenTurn: turn,
        lastSeenTurn: turn,
        alreadyInBagOrGear: alreadyOwned,
      });
      newDiscoveries.push(item.name);
    }
  }

  // Notices (never double-apply Notice XP onto Status XP)
  let newNoticesCount = 0;
  for (const notice of rpg.notices) {
    const key = noticeFingerprint(notice);
    if (!key) continue;
    // Skip exact duplicate on the same turn
    if (state.notices.some(n => n.turn === turn && n.key === key)) {
      continue;
    }
    state.notices.push({
      ...notice,
      lines: [...notice.lines],
      items: [...notice.items],
      turn,
      key,
    });
    newNoticesCount++;
  }

  // Dice roll history
  let newDiceCount = 0;
  for (const roll of rpg.dice) {
    state.diceHistory.push({
      ...roll,
      turn,
    });
    newDiceCount++;
  }

  // Enforce bounded histories
  const maxDiscoveries = options.maxDiscoveries ?? DEFAULT_MAX_DISCOVERIES;
  const maxNotices = options.maxNotices ?? DEFAULT_MAX_NOTICES;
  const maxDice = options.maxDiceHistory ?? DEFAULT_MAX_DICE;
  const maxExpired = options.maxExpiredEffects ?? DEFAULT_MAX_EXPIRED;

  if (state.discoveries.length > maxDiscoveries) {
    state.discoveries = state.discoveries.slice(state.discoveries.length - maxDiscoveries);
  }
  if (state.notices.length > maxNotices) {
    state.notices = state.notices.slice(state.notices.length - maxNotices);
  }
  if (state.diceHistory.length > maxDice) {
    state.diceHistory = state.diceHistory.slice(state.diceHistory.length - maxDice);
  }
  if (state.expiredEffects.length > maxExpired) {
    state.expiredEffects = state.expiredEffects.slice(state.expiredEffects.length - maxExpired);
  }

  return {
    state,
    statusUpdated,
    newDiscoveries,
    expiredEffects,
    newDiceCount,
    newNoticesCount,
    warnings: [...warnings],
  };
}

export function editManualRpg(
  previous: RpgMemory,
  patch: ManualRpgPatch,
): RpgMemory {
  const state = cloneRpg(previous);
  if ("level" in patch) state.level = patch.level ?? null;
  if ("points" in patch) state.points = patch.points ?? null;
  if ("hp" in patch) state.hp = cloneResource(patch.hp ?? null);
  if ("mp" in patch) state.mp = cloneResource(patch.mp ?? null);
  if ("sp" in patch) state.sp = cloneResource(patch.sp ?? null);
  if ("xp" in patch) state.xp = cloneResource(patch.xp ?? null);
  if (patch.stats) {
    for (const key of Object.keys(patch.stats) as StatKey[]) {
      const val = patch.stats[key];
      if (val !== undefined) state.stats[key] = val;
    }
  }
  if ("cash" in patch) state.cash = patch.cash ? { ...patch.cash } : null;
  if (patch.locks) state.locks = { ...state.locks, ...patch.locks };
  return state;
}

export function questDeadlines(
  state: RpgMemory,
  currentMinuteOfDay: number,
): {
  questTitle: string;
  objectiveText: string;
  deadline: string;
  minutesRemaining: number | null;
}[] {
  const results: {
    questTitle: string;
    objectiveText: string;
    deadline: string;
    minutesRemaining: number | null;
  }[] = [];

  for (const quest of state.quests) {
    if (quest.status && quest.status !== "active" && quest.status !== "available") {
      continue;
    }
    for (const obj of quest.objectives) {
      if (!obj.deadline || obj.completed === true) continue;
      results.push({
        questTitle: quest.title,
        objectiveText: obj.text,
        deadline: obj.deadline,
        minutesRemaining: sameDayDeadlineMinutes(currentMinuteOfDay, obj.deadline),
      });
    }
  }

  return results;
}

export function publicRpgView(state: RpgMemory) {
  return {
    turn: state.turn,
    hasStatus: state.hasStatus,
    name: state.name,
    level: state.level,
    rank: state.rank,
    playerClass: state.playerClass,
    hp: cloneResource(state.hp),
    mp: cloneResource(state.mp),
    sp: cloneResource(state.sp),
    xp: cloneResource(state.xp),
    points: state.points,
    stats: { ...state.stats },
    cash: state.cash ? { ...state.cash } : null,
    activeQuestCount: state.quests.filter(q => q.status === "active").length,
    inventoryCount: state.inventory.length,
    activeEffectCount: state.effects.length,
    diceCount: state.diceHistory.length,
    discrepancyCount: state.formulaDiscrepancies.length,
  };
}

export type PublicRpgView = ReturnType<typeof publicRpgView>;
