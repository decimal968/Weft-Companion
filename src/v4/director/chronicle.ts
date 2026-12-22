/**
 * Weft Companion v4
 * Story Chronicle & "Previously On…" Recap.
 *
 * Tracks compact relationship Bond/Spark/Heat delta history and builds a
 * spoiler-safe, player-facing recap card for resuming long stories.
 *
 * Pure module — zero host APIs, zero storage writes, zero Decision calls.
 * Private NPC thoughts and secrets are never included in recaps.
 */

import type { StoryMemory, TurnChangeSummary } from "../engine/reconcile";
import type { RelationshipMeter } from "../engine/meters";

export type MeterDeltaSource = "weft" | "decision" | "manual";

export interface MeterDeltaEntry {
  id: string;
  turn: number;
  characterId: string;
  characterName: string;
  meter: RelationshipMeter;
  before: number | null;
  after: number;
  delta: number | null;
  stage: string;
  stageChanged: boolean;
  source: MeterDeltaSource;
  milestone: boolean;
}

export interface MeterSnapshotValue {
  value: number;
  stage: string;
}

export type CharacterMeterSnapshot = Map<
  string,
  {
    name: string;
    bond: MeterSnapshotValue | null;
    spark: MeterSnapshotValue | null;
    heat: MeterSnapshotValue | null;
  }
>;

export interface PreviouslyOnRecap {
  turn: number;
  headline: string;
  settingLine: string;
  presentNames: string[];
  chapterSummary?: { label: string; text: string } | null;
  recentBeats: string[];
  meterShifts: string[];
  openHooks: string[];
  plainText: string;
}

export const MAX_METER_HISTORY = 400;

const METER_KEYS: readonly RelationshipMeter[] = ["bond", "spark", "heat"];

export function snapshotCharacterMeters(story: StoryMemory): CharacterMeterSnapshot {
  const map: CharacterMeterSnapshot = new Map();
  for (const char of story.cast.characters) {
    map.set(char.id, {
      name: char.name,
      bond: char.meters.bond ? { value: char.meters.bond.value, stage: char.meters.bond.stage } : null,
      spark: char.meters.spark ? { value: char.meters.spark.value, stage: char.meters.spark.stage } : null,
      heat: char.meters.heat ? { value: char.meters.heat.value, stage: char.meters.heat.stage } : null,
    });
  }
  return map;
}

export function diffCharacterMeters(
  before: CharacterMeterSnapshot,
  story: StoryMemory,
  turn: number,
  source: MeterDeltaSource,
  opts?: { milestoneCharacterIds?: Set<string> },
): MeterDeltaEntry[] {
  const entries: MeterDeltaEntry[] = [];
  for (const char of story.cast.characters) {
    const prevChar = before.get(char.id);
    for (const meter of METER_KEYS) {
      const next = char.meters[meter];
      if (!next) continue;
      const prev = prevChar?.[meter] ?? null;
      if (prev && prev.value === next.value && prev.stage === next.stage) continue;
      // Ignore uninitialized first appearance? Actually skip initial baseline only if prevChar didn't exist at all.
      if (!prev && !prevChar) continue;
      const delta = prev ? next.value - prev.value : null;
      if (delta === 0 && prev?.stage === next.stage) continue;
      entries.push({
        id: `md_${turn}_${char.id}_${meter}_${source}`,
        turn,
        characterId: char.id,
        characterName: char.name,
        meter,
        before: prev?.value ?? null,
        after: next.value,
        delta,
        stage: next.stage,
        stageChanged: Boolean(prev && prev.stage !== next.stage),
        source,
        milestone: Boolean(opts?.milestoneCharacterIds?.has(char.id)),
      });
    }
  }
  return entries;
}

export function appendMeterHistory(
  existing: MeterDeltaEntry[] | undefined,
  incoming: MeterDeltaEntry[],
  maxEntries = MAX_METER_HISTORY,
): MeterDeltaEntry[] {
  const base = Array.isArray(existing) ? [...existing] : [];
  if (incoming.length === 0) return base;
  for (const entry of incoming) {
    const dupIdx = base.findIndex(
      e =>
        e.turn === entry.turn &&
        e.characterId === entry.characterId &&
        e.meter === entry.meter &&
        e.source === entry.source,
    );
    if (dupIdx >= 0) {
      base[dupIdx] = entry;
    } else {
      base.unshift(entry);
    }
  }
  return base.slice(0, maxEntries);
}

export function computeMeterTrends(
  meterHistory: readonly MeterDeltaEntry[] | undefined,
  currentTurn: number,
  windowTurns = 10,
): Record<string, Partial<Record<"bond" | "spark" | "heat", number>>> {
  const out: Record<string, Partial<Record<"bond" | "spark" | "heat", number>>> = {};
  if (!Array.isArray(meterHistory) || meterHistory.length === 0) return out;
  const minTurn = currentTurn - Math.max(1, windowTurns);
  for (const entry of meterHistory) {
    if (entry.delta === null || entry.delta === 0) continue;
    if (entry.turn < minTurn) continue;
    const rawMeter = String(entry.meter);
    if (rawMeter !== "bond" && rawMeter !== "spark" && rawMeter !== "heat") continue;
    const key: "bond" | "spark" | "heat" = rawMeter;
    const bucket = out[entry.characterId] ?? (out[entry.characterId] = {});
    bucket[key] = (bucket[key] ?? 0) + entry.delta;
  }
  return out;
}

export function formatMeterDelta(entry: MeterDeltaEntry): string {
  const label = entry.meter[0].toUpperCase() + entry.meter.slice(1);
  const deltaStr =
    entry.delta === null
      ? `set ${entry.after}`
      : `${entry.delta > 0 ? "+" : ""}${entry.delta} (${entry.after})`;
  const stageBit = entry.stageChanged ? ` → ${entry.stage}` : "";
  const msBit = entry.milestone ? " ★" : "";
  return `${entry.characterName} · ${label} ${deltaStr}${stageBit}${msBit}`;
}

export function formatTurnBeat(change: TurnChangeSummary): string {
  const parts: string[] = [];
  if (change.locationChanged) parts.push("moved scene");
  if (change.elapsedMinutes !== null && change.elapsedMinutes > 0) parts.push(`+${change.elapsedMinutes}m`);
  if (change.timeskipsAdded > 0) parts.push("timeskip");
  if (change.castAdded.length > 0) parts.push(`+${change.castAdded.length} cast`);
  if (change.becamePresent.length > 0 && change.castAdded.length === 0) {
    parts.push(`${change.becamePresent.length} arrived`);
  }
  if (change.threadsAdded.length > 0) parts.push(`+${change.threadsAdded.length} thread`);
  if (change.timersAdded.length > 0) parts.push(`+${change.timersAdded.length} timer`);
  if (change.seedsAdded.length > 0) parts.push(`+${change.seedsAdded.length} seed`);
  if (change.newLore.length > 0) parts.push(`+${change.newLore.length} lore`);
  if (change.newDocuments > 0) parts.push(`+${change.newDocuments} doc`);
  if (change.newArtifacts > 0) parts.push(`+${change.newArtifacts} prop`);
  if (change.newDiceCount > 0) parts.push(`${change.newDiceCount} roll${change.newDiceCount === 1 ? "" : "s"}`);
  const commsCount = change.phoneMessagesAdded + change.discordMessagesAdded + change.twitterPostsAdded;
  if (commsCount > 0) parts.push(`+${commsCount} msg`);
  return parts.length > 0 ? `T${change.turn}: ${parts.join(", ")}` : `T${change.turn}: scene beat`;
}

export function buildPreviouslyOnRecap(
  story: StoryMemory,
  meterHistory: MeterDeltaEntry[] | undefined,
  opts?: {
    deadlines?: { questTitle: string; objectiveText: string; deadline: string; minutesRemaining: number | null }[];
    chapterSummary?: { label: string; text: string } | null;
  },
): PreviouslyOnRecap | null {
  if (story.turn <= 0) return null;

  const w = story.world;
  const arcLabel = w.arc ?? "Ongoing";
  const phaseLabel = w.phase ? ` · ${w.phase}` : "";
  const headline = `Turn ${story.turn} · ${arcLabel}${phaseLabel}`;

  const settingParts: string[] = [];
  if (w.place?.raw) settingParts.push(w.place.raw);
  if (w.clock?.raw) settingParts.push(w.clock.raw);
  if (w.weather) settingParts.push(w.weather);
  const settingLine = settingParts.join(" — ") || "Scene location not yet recorded.";

  const presentNames = story.cast.characters
    .filter(c => c.presence === "present")
    .slice(0, 6)
    .map(c => c.name);

  const recentBeats = [...story.turnHistory]
    .slice(-4)
    .reverse()
    .map(formatTurnBeat);

  const meterShifts = (Array.isArray(meterHistory) ? meterHistory : [])
    .slice(0, 4)
    .map(entry => `T${entry.turn} · ${formatMeterDelta(entry)}`);

  const openHooks: string[] = [];
  for (const timer of w.timers.filter(t => t.status === "active").slice(0, 3)) {
    openHooks.push(
      timer.remainingTurns !== null
        ? `Timer: ${timer.label} (${timer.remainingTurns}t left)`
        : `Timer: ${timer.label}`,
    );
  }
  for (const dl of (opts?.deadlines ?? []).slice(0, 2)) {
    openHooks.push(`Deadline: ${dl.objectiveText} (by ${dl.deadline})`);
  }
  for (const thread of w.threads.filter(t => t.status === "active").slice(0, 2)) {
    openHooks.push(`Thread: ${thread.text}`);
  }

  const chapterSummary = opts?.chapterSummary && opts.chapterSummary.text.trim()
    ? { label: opts.chapterSummary.label, text: opts.chapterSummary.text.trim() }
    : null;

  const lines: string[] = [
    `Previously on… (${headline})`,
    `Scene: ${settingLine}`,
  ];
  if (presentNames.length > 0) lines.push(`Present: ${presentNames.join(", ")}`);
  if (chapterSummary) lines.push(`Latest (${chapterSummary.label}): ${chapterSummary.text}`);
  if (meterShifts.length > 0) {
    lines.push("Relationship shifts:");
    for (const s of meterShifts) lines.push(`- ${s}`);
  }
  if (openHooks.length > 0) {
    lines.push("Open hooks:");
    for (const h of openHooks) lines.push(`- ${h}`);
  }
  if (recentBeats.length > 0) {
    lines.push("Recent beats:");
    for (const b of recentBeats) lines.push(`- ${b}`);
  }

  return {
    turn: story.turn,
    headline,
    settingLine,
    presentNames,
    chapterSummary,
    recentBeats,
    meterShifts,
    openHooks,
    plainText: lines.join("\n"),
  };
}
