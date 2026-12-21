/**
 * Weft Companion v4
 * Safe migration from v3.2.0 ChatState to v4 StoryMemory.
 * Preserves manual character entries, meters, clock/place/arc/phase,
 * threads/seeds/timers, lore, items, props and timeskips.
 */

import { isRecord, nonEmptyString } from "../foundation/common";
import { characterKey, createCharacterId } from "../engine/identity";
import { createRememberedMeter, emptyMeterMemory, isValidMeterValue } from "../engine/meters";
import { createStoryMemory, type StoryMemory } from "../engine/reconcile";
import type { CharacterMemory } from "../engine/castMemory";
import { parseStoryClock } from "../parsers/scene";
import { parseLocation, SCENE_PHASES, STORY_ARCS, type ScenePhase, type StoryArc } from "../parsers/world";

export interface MigrationResult {
  migrated: boolean;
  story: StoryMemory;
  summary: {
    npcs: number;
    threads: number;
    seeds: number;
    timers: number;
    lore: number;
    items: number;
    props: number;
    timeskips: number;
  };
}

function matchArc(raw: unknown): StoryArc | null {
  const s = nonEmptyString(raw);
  if (!s) return null;
  return STORY_ARCS.find(a => a.toLowerCase() === s.toLowerCase()) ?? null;
}

function matchPhase(raw: unknown): ScenePhase | null {
  const s = nonEmptyString(raw);
  if (!s) return null;
  return SCENE_PHASES.find(p => p.toLowerCase() === s.toLowerCase()) ?? null;
}

export function migrateV3ChatState(raw: unknown): MigrationResult {
  const story = createStoryMemory();
  const summary = {
    npcs: 0,
    threads: 0,
    seeds: 0,
    timers: 0,
    lore: 0,
    items: 0,
    props: 0,
    timeskips: 0,
  };

  if (!isRecord(raw) || typeof raw.chatId !== "string") {
    return { migrated: false, story, summary };
  }

  const turn =
    typeof raw.turnCount === "number" && Number.isSafeInteger(raw.turnCount) && raw.turnCount >= 0
      ? raw.turnCount
      : 0;
  story.turn = turn;
  story.cast.turn = turn;
  story.world.turn = turn;
  story.rpg.turn = turn;
  story.codex.turn = turn;
  story.communications.turn = turn;

  // World
  story.world.clock = parseStoryClock(typeof raw.clock === "string" ? raw.clock : null);
  story.world.place = parseLocation(typeof raw.place === "string" ? raw.place : null);
  story.world.weather = nonEmptyString(raw.weather);
  story.world.arc = matchArc(raw.arc);
  story.world.rawArc = nonEmptyString(raw.arc);
  story.world.phase = matchPhase(raw.phase);
  story.world.rawPhase = nonEmptyString(raw.phase);

  // NPCs
  if (isRecord(raw.npcs)) {
    for (const [fallbackName, entry] of Object.entries(raw.npcs)) {
      if (!isRecord(entry)) continue;
      const name = nonEmptyString(entry.name) ?? nonEmptyString(fallbackName);
      if (!name) continue;

      const id = createCharacterId(name, story.cast.characters);
      const meters = emptyMeterMemory();
      for (const key of ["bond", "spark", "heat"] as const) {
        const val = entry[key];
        if (typeof val === "number" && isValidMeterValue(Math.round(val))) {
          meters[key] = createRememberedMeter(key, Math.round(val), "migration", turn, null);
        }
      }

      const role = nonEmptyString(entry.role);
      const address = nonEmptyString(entry.address);
      const npc: CharacterMemory = {
        id,
        name,
        aliases: [],
        roles: role ? [role] : [],
        addresses: address ? [{ speaker: "You", term: address }] : [],
        rawAddresses: address ? [address] : [],
        presence: entry.present === true ? "present" : entry.present === false ? "offscreen" : "unknown",
        mood: nonEmptyString(entry.mood),
        outfit: null,
        position: null,
        want: nonEmptyString(entry.want),
        thought: null,
        secret: nonEmptyString(entry.secret),
        activity: null,
        meters,
        locks: {},
        pinned: false,
        manual: false,
        firstSeenTurn: turn,
        lastUpdatedTurn: typeof entry.lastUpdatedTurn === "number" ? entry.lastUpdatedTurn : turn,
        lastPresentTurn: entry.present === true ? turn : null,
        lastOffscreenTurn: entry.present === false ? turn : null,
      };
      story.cast.characters.push(npc);
      summary.npcs++;
    }
  }

  // Threads, seeds, timers
  if (Array.isArray(raw.timers)) {
    for (const t of raw.timers) {
      if (!isRecord(t)) continue;
      const label = nonEmptyString(t.label);
      if (!label) continue;
      const key = characterKey(label);
      const status = t.resolved === true ? "resolved" : "active";
      if (t.kind === "thread") {
        story.world.threads.push({
          id: `thread:${key}`,
          key,
          text: label,
          status,
          activeInLatest: status === "active",
          manual: false,
          locked: false,
          firstSeenTurn: typeof t.createdAtTurn === "number" ? t.createdAtTurn : turn,
          lastSeenTurn: turn,
        });
        summary.threads++;
      } else if (t.kind === "seed") {
        story.world.seeds.push({
          id: `seed:${key}`,
          key,
          label,
          detail: nonEmptyString(t.dueHint),
          raw: label,
          ageTurns: null,
          status,
          activeInLatest: status === "active",
          manual: false,
          locked: false,
          firstSeenTurn: typeof t.createdAtTurn === "number" ? t.createdAtTurn : turn,
          lastSeenTurn: turn,
        });
        summary.seeds++;
      } else {
        story.world.timers.push({
          id: `timer:${key}`,
          key,
          label,
          detail: nonEmptyString(t.dueHint),
          raw: label,
          remainingTurns: null,
          status,
          activeInLatest: status === "active",
          manual: false,
          locked: false,
          firstSeenTurn: typeof t.createdAtTurn === "number" ? t.createdAtTurn : turn,
          lastSeenTurn: turn,
          lastReportedTurn: turn,
        });
        summary.timers++;
      }
    }
  }

  // Timeskips
  if (Array.isArray(raw.timeskips)) {
    for (const sk of raw.timeskips) {
      if (!isRecord(sk)) continue;
      const sum = nonEmptyString(sk.summary);
      story.world.timeskips.push({
        turn: typeof sk.turn === "number" ? sk.turn : turn,
        from: nonEmptyString(sk.from),
        length: nonEmptyString(sk.length),
        to: nonEmptyString(sk.to),
        events: sum ? [sum] : [],
        changes: [],
        interrupted: false,
        haltReason: null,
      });
      summary.timeskips++;
    }
  }

  // Lore
  if (Array.isArray(raw.lore)) {
    for (const l of raw.lore) {
      if (!isRecord(l)) continue;
      const term = nonEmptyString(l.term);
      if (!term) continue;
      const key = characterKey(term);
      if (story.codex.lore.some(e => e.key === key)) continue;
      story.codex.lore.push({
        term,
        key,
        definition: nonEmptyString(l.definition),
        alternatives: [],
        mentions: 1,
        firstSeenTurn: typeof l.turn === "number" ? l.turn : turn,
        lastSeenTurn: typeof l.turn === "number" ? l.turn : turn,
      });
      summary.lore++;
    }
  }

  // Items -> discoveries
  if (Array.isArray(raw.items)) {
    for (const it of raw.items) {
      if (!isRecord(it)) continue;
      const text = nonEmptyString(it.text);
      if (!text) continue;
      const [name, desc, ...details] = text.split("|").map(s => s.trim());
      if (!name) continue;
      story.rpg.discoveries.push({
        kind: nonEmptyString(it.kind) ?? "item",
        theme: null,
        name,
        description: desc || null,
        details: details.filter(Boolean),
        raw: text,
        firstSeenTurn: typeof it.turn === "number" ? it.turn : turn,
        lastSeenTurn: typeof it.turn === "number" ? it.turn : turn,
        alreadyInBagOrGear: false,
      });
      summary.items++;
    }
  }

  // Props -> inert artifacts
  if (Array.isArray(raw.props)) {
    for (const p of raw.props) {
      if (!isRecord(p)) continue;
      const content = typeof p.content === "string" ? p.content : "";
      if (!content) continue;
      const kind =
        p.tag === "note" || p.tag === "sign" || p.tag === "screen" || p.tag === "prop"
          ? p.tag
          : "prop";
      story.codex.artifacts.push({
        id: `art:mig:${summary.props + 1}`,
        key: characterKey(`${kind}|${nonEmptyString(p.title) ?? ""}|${content.slice(0, 80)}`),
        kind,
        title: nonEmptyString(p.title),
        sender: null,
        theme: null,
        content,
        containsMarkup: kind === "prop" || /<[A-Za-z][^>]*>/.test(content),
        firstSeenTurn: typeof p.turn === "number" ? p.turn : turn,
        lastSeenTurn: typeof p.turn === "number" ? p.turn : turn,
      });
      summary.props++;
    }
  }

  return { migrated: true, story, summary };
}
