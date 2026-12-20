import type {
  CastMemberState,
  ChatState,
  ParsedTurn,
  WeftConfig,
} from '../../shared/types';
import { computeContentHash } from '../runtime/spindleAdapters';
import { validateClockTransition } from '../parsers/sceneParser';

function normalizeKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function parseIntField(val: string | undefined): number | null {
  if (!val) return null;
  const m = val.match(/-?\d+/);
  return m ? Number.parseInt(m[0], 10) : null;
}

function ensureCastMember(state: ChatState, name: string, turn: number): CastMemberState {
  const key = normalizeKey(name);
  let member = state.cast[key];
  if (!member) {
    member = {
      id: key,
      name: name.trim(),
      isPc: false,
      location: '',
      mood: '',
      bond: null,
      spark: null,
      heat: null,
      thinking: '',
      want: '',
      secret: '',
      offscreen: '',
      relations: [],
      attributes: [],
      extraFields: {},
      lastSeenTurn: turn,
    };
    state.cast[key] = member;
  } else {
    member.lastSeenTurn = turn;
  }
  return member;
}

export interface ReconcileOptions {
  messageId: string;
  swipeId?: string;
  rawContent: string;
  parsed: ParsedTurn;
  config: WeftConfig;
}

export interface ReconcileResult {
  applied: boolean;
  reason: 'applied' | 'duplicate' | 'replaced_swipe';
  turnNumber: number;
}

/**
 * Applies a parsed assistant turn into ChatState deterministically and idempotently.
 * - Identical `(messageId, swipeId, contentHash)` is skipped with zero double-counting.
 * - New `messageId` increments `turnCount`.
 * - Updated `swipeId` or edited content on the same `messageId` reuses its turn number.
 */
export function reconcileTurn(state: ChatState, opts: ReconcileOptions): ReconcileResult {
  const swipeId = opts.swipeId || 'default';
  const contentHash = computeContentHash(opts.rawContent);
  const existing = state.processedMessages[opts.messageId];

  if (existing && existing.swipeId === swipeId && existing.contentHash === contentHash) {
    return { applied: false, reason: 'duplicate', turnNumber: existing.turnNumber };
  }

  const isReplacement = Boolean(existing);
  const turnNumber = existing ? existing.turnNumber : state.turnCount + 1;
  if (!existing) {
    state.turnCount = turnNumber;
  }

  state.processedMessages[opts.messageId] = {
    messageId: opts.messageId,
    swipeId,
    contentHash,
    turnNumber,
    processedAt: Date.now(),
  };

  const { parsed, config } = opts;

  if (parsed.healed) {
    state.diagnostics.healedTagCount += parsed.healedTags.length;
  }

  // 1. Scene & Clock continuity
  if (parsed.scene) {
    const hasTimeskip = parsed.timeskips.length > 0;
    const { clock, warning } = config.guardrails.enforceClockContinuity
      ? validateClockTransition(state.scene.clock, parsed.scene.clock, hasTimeskip)
      : { clock: parsed.scene.clock, warning: null };

    if (warning) {
      state.diagnostics.clockRolloverWarnings = [
        ...state.diagnostics.clockRolloverWarnings.slice(-9),
        `Turn ${turnNumber}: ${warning}`,
      ];
    }

    state.scene = {
      location: parsed.scene.location || state.scene.location,
      mood: parsed.scene.mood || state.scene.mood,
      style: parsed.scene.style,
      theme: parsed.scene.theme || state.scene.theme,
      raw: parsed.scene.raw || state.scene.raw,
      clock,
      updatedAtTurn: turnNumber,
    };
  }

  // 2. Player fields from <World_State><pc> and <Status>
  if (Object.keys(parsed.pcFields).length > 0) {
    const pf = parsed.pcFields;
    if (pf.name) state.player.name = pf.name;
    if (pf.location || pf.loc) state.player.location = pf.location || pf.loc;
    if (pf.appearance || pf.look) state.player.appearance = pf.appearance || pf.look;
    for (const [k, v] of Object.entries(pf)) {
      if (!['name', 'location', 'loc', 'appearance', 'look'].includes(k)) {
        state.player.extraFields[k] = v;
      }
    }
  }

  if (parsed.status) {
    const st = parsed.status;
    if (st.name) state.player.name = st.name;
    if (st.level !== undefined && st.level !== null) state.player.level = st.level;
    if (st.hp) state.player.hp = st.hp;
    if (st.mp) state.player.mp = st.mp;
    if (st.sp) state.player.sp = st.sp;
    if (st.xp) state.player.xp = st.xp;
    if (st.points !== undefined && st.points !== null) state.player.points = st.points;
    if (st.cash) state.player.cash = st.cash;
    if (st.stats) state.player.stats = { ...state.player.stats, ...st.stats };
    if (st.weapons) state.player.weapons = st.weapons;
    if (st.bag) state.player.bag = st.bag;
    if (st.effects) {
      state.player.effects = st.effects.filter(
        (fx) => fx.remainingTurns === null || fx.remainingTurns > 0,
      );
    } else if (!isReplacement && state.player.effects.length > 0) {
      // Decrement active timed effects on new turns and drop expired ones
      state.player.effects = state.player.effects
        .map((fx) =>
          fx.remainingTurns !== null
            ? { ...fx, remainingTurns: fx.remainingTurns - 1 }
            : fx,
        )
        .filter((fx) => fx.remainingTurns === null || fx.remainingTurns > 0);
    }
    if (st.quests) {
      for (const q of st.quests) {
        const idx = state.player.quests.findIndex((existingQ) => existingQ.id === q.id);
        const updatedQ = { ...q, updatedAtTurn: turnNumber };
        if (idx >= 0) {
          state.player.quests[idx] = updatedQ;
        } else {
          state.player.quests.push(updatedQ);
        }
      }
    }
  }

  // 3. Cast from <npc>, <off>, and <Relations>
  for (const npc of parsed.npcs) {
    const member = ensureCastMember(state, npc.name, turnNumber);
    const f = npc.fields;
    if (f.location || f.loc) member.location = f.location || f.loc;
    if (f.mood || f.state) member.mood = f.mood || f.state;
    const bond = parseIntField(f.bond);
    if (bond !== null) member.bond = bond;
    const spark = parseIntField(f.spark);
    if (spark !== null) member.spark = spark;
    const heat = parseIntField(f.heat);
    if (heat !== null) member.heat = heat;
    if (f.thinking || f.think) member.thinking = f.thinking || f.think;
    if (f.want || f.wants) member.want = f.want || f.wants;
    if (f.secret) member.secret = f.secret;
    for (const [k, v] of Object.entries(f)) {
      if (
        ![
          'name',
          'npc',
          'location',
          'loc',
          'mood',
          'state',
          'bond',
          'spark',
          'heat',
          'thinking',
          'think',
          'want',
          'wants',
          'secret',
        ].includes(k)
      ) {
        member.extraFields[k] = v;
      }
    }
  }

  for (const off of parsed.offscreen) {
    const member = ensureCastMember(state, off.name, turnNumber);
    if (off.activity) member.offscreen = off.activity;
    if (off.bond !== null) member.bond = off.bond;
    if (off.spark !== null) member.spark = off.spark;
  }

  for (const rel of parsed.relations) {
    const member = ensureCastMember(state, rel.name, turnNumber);
    if (
      state.player.name &&
      normalizeKey(rel.name) === normalizeKey(state.player.name)
    ) {
      member.isPc = true;
    }
    if (rel.links.length > 0) {
      for (const link of rel.links) {
        const idx = member.relations.findIndex(
          (r) => normalizeKey(r.target) === normalizeKey(link.target),
        );
        if (idx >= 0) {
          member.relations[idx] = link;
        } else {
          member.relations.push(link);
        }
      }
    }
    if (rel.attributes.length > 0) {
      const merged = new Set([...member.attributes, ...rel.attributes]);
      member.attributes = Array.from(merged);
    }
  }

  // 4. World Ledger: Arc, Phase, Threads, Seeds (UP), Timers (DOWN), Timeskips
  if (parsed.arc) state.world.arc = parsed.arc;
  if (parsed.phase) state.world.phase = parsed.phase;

  for (const tText of parsed.threads) {
    const id = normalizeKey(tText.slice(0, 48));
    const idx = state.world.threads.findIndex((t) => t.id === id);
    if (idx >= 0) {
      state.world.threads[idx] = { id, text: tText, status: 'active', updatedAtTurn: turnNumber };
    } else {
      state.world.threads.push({ id, text: tText, status: 'active', updatedAtTurn: turnNumber });
    }
  }

  // Seeds count UP: never regress a seed's count unless explicitly reset
  for (const s of parsed.seeds) {
    const id = normalizeKey(s.label);
    const idx = state.world.seeds.findIndex((e) => e.id === id);
    if (idx >= 0) {
      const prev = state.world.seeds[idx];
      state.world.seeds[idx] = {
        id,
        label: s.label,
        count: Math.max(prev.count, s.count),
        max: s.max ?? prev.max,
        raw: s.raw,
        updatedAtTurn: turnNumber,
      };
    } else {
      state.world.seeds.push({
        id,
        label: s.label,
        count: s.count,
        max: s.max,
        raw: s.raw,
        updatedAtTurn: turnNumber,
      });
    }
  }

  // Timers count DOWN
  for (const tm of parsed.timers) {
    const id = normalizeKey(tm.label);
    const idx = state.world.timers.findIndex((e) => e.id === id);
    const entry = {
      id,
      label: tm.label,
      remaining: tm.remaining,
      unit: tm.unit,
      expired: tm.remaining <= 0,
      raw: tm.raw,
      updatedAtTurn: turnNumber,
    };
    if (idx >= 0) {
      state.world.timers[idx] = entry;
    } else {
      state.world.timers.push(entry);
    }
  }

  for (const ts of parsed.timeskips) {
    const dup = state.world.timeskips.some(
      (e) => e.turn === turnNumber && e.raw === ts.raw,
    );
    if (!dup) {
      state.world.timeskips.push({
        turn: turnNumber,
        duration: ts.duration,
        summary: ts.summary,
        raw: ts.raw,
      });
    }
  }

  // 5. Codex: Lore (non-overwriting stub protection), Items, Notices, Artifacts, Comms, Dice, Chatter
  for (const l of parsed.lore) {
    const key = normalizeKey(l.term);
    const existingLore = state.codex.lore[key];
    const isStub =
      !l.definition ||
      l.definition.trim().toLowerCase() === l.term.trim().toLowerCase();

    if (!existingLore) {
      state.codex.lore[key] = {
        term: l.term,
        definition: isStub ? '' : l.definition,
        firstSeenTurn: turnNumber,
        lastSeenTurn: turnNumber,
      };
    } else {
      existingLore.lastSeenTurn = turnNumber;
      // Preserve real definitions against repeated stub tags like <lore term="X">X</lore>
      if (
        !isStub &&
        (!config.guardrails.preserveLoreDefinitions ||
          !existingLore.definition ||
          l.definition.length > existingLore.definition.length)
      ) {
        existingLore.definition = l.definition;
      }
    }
  }

  for (const item of parsed.items) {
    const id = `${turnNumber}_${normalizeKey(item.title)}`;
    if (!state.codex.items.some((e) => e.id === id)) {
      state.codex.items.push({ ...item, id, turn: turnNumber });
    }
  }

  for (const notice of parsed.notices) {
    const id = `${turnNumber}_${computeContentHash(`${notice.kind}:${notice.text}`)}`;
    if (!state.codex.notices.some((e) => e.id === id)) {
      state.codex.notices.push({ id, kind: notice.kind, text: notice.text, turn: turnNumber });
    }
  }

  for (const art of parsed.artifacts) {
    const id = `${turnNumber}_${art.kind}_${computeContentHash(`${art.title}:${art.body}`)}`;
    if (!state.codex.artifacts.some((e) => e.id === id)) {
      state.codex.artifacts.push({ ...art, id, turn: turnNumber });
    }
  }

  for (const thread of parsed.comms) {
    const id = `${turnNumber}_${thread.platform}_${computeContentHash(
      `${thread.title}:${thread.messages.length}`,
    )}`;
    if (!state.codex.comms.some((e) => e.id === id)) {
      state.codex.comms.push({ ...thread, id, turn: turnNumber });
    }
  }

  for (const d of parsed.dice) {
    const id = `${turnNumber}_dice_${computeContentHash(d.raw)}`;
    if (!state.codex.diceLog.some((e) => e.id === id)) {
      state.codex.diceLog.push({ ...d, id, turn: turnNumber });
    }
  }

  for (const ch of parsed.chatter) {
    const id = `${turnNumber}_ch_${computeContentHash(`${ch.speaker}:${ch.text}`)}`;
    if (!state.codex.chatter.some((e) => e.id === id)) {
      state.codex.chatter.push({ id, speaker: ch.speaker, text: ch.text, turn: turnNumber });
    }
  }

  // 6. Active Choices (replace with latest turn's choices when present)
  if (parsed.choices.length > 0) {
    state.choices = parsed.choices;
  }

  // Clear one-shot pending player actions once a turn completes
  state.pendingRoll = null;
  state.pendingTimeskip = null;
  state.diagnostics.lastPostTurnAt = Date.now();
  state.updatedAt = Date.now();

  return {
    applied: true,
    reason: isReplacement ? 'replaced_swipe' : 'applied',
    turnNumber,
  };
}
