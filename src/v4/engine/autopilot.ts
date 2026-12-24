/** Automatic changes: each one is logged so it can be undone, or rolled back with its reply. */
import type { GrowthNote } from "./growth";
import type { PlotArc } from "./plans";
import type { SourceRef } from "./intentions";

export type AutoChange =
  | { kind: "plan"; arcId: string }
  | { kind: "beat"; arcId: string; index: number; state: "planted" | "skipped" }
  | { kind: "growth"; noteId: string; who: string; previous?: GrowthNote };

export type AutoEntry = AutoChange & { id: string; source: SourceRef };

export interface AutoMeta {
  plans?: PlotArc[];
  growth?: GrowthNote[];
  autoLog?: AutoEntry[];
  /** Things the player undid; they are not applied again. */
  autoRejected?: string[];
  autoPlanTurn?: number;
  autoGrowthTurn?: number;
}

const plain = (t: string) => t.toLowerCase().replace(/\s+/g, " ").trim();
export const rejectKey = (kind: "plan" | "beat" | "growth", text: string) => `${kind}:${plain(text)}`;

export function logChange(meta: AutoMeta, change: AutoChange, source: SourceRef): void {
  const log = meta.autoLog ?? [];
  meta.autoLog = [...log, { ...change, id: `auto_${source.turn}_${Date.now()}_${log.length}`, source }].slice(-40);
}

function revert(meta: AutoMeta, e: AutoEntry): string | null {
  if (e.kind === "plan") {
    const arc = meta.plans?.find(a => a.id === e.arcId);
    meta.plans = (meta.plans ?? []).filter(a => a.id !== e.arcId);
    return arc ? rejectKey("plan", arc.title) : null;
  }
  if (e.kind === "beat") {
    const beat = meta.plans?.find(a => a.id === e.arcId)?.beats[e.index];
    if (beat?.state !== e.state) return null;
    meta.plans = meta.plans!.map(a =>
      a.id === e.arcId ? { ...a, since: undefined, beats: a.beats.map((b, i) => (i === e.index ? { ...b, state: "pending" as const } : b)) } : a,
    );
    return rejectKey("beat", beat.text);
  }
  const note = meta.growth?.find(g => g.id === e.noteId);
  // A note the player has since removed stays removed
  if (!note) return null;
  meta.growth = [...meta.growth!.filter(g => g !== note), ...(e.previous ? [e.previous] : [])];
  return rejectKey("growth", note.note);
}

/** The player's Undo: revert and remember not to do it again. */
export function undoChange(meta: AutoMeta, id: unknown): void {
  const entry = meta.autoLog?.find(e => e.id === id);
  if (!entry) return;
  const key = revert(meta, entry);
  if (key) meta.autoRejected = [...(meta.autoRejected ?? []), key].slice(-60);
  meta.autoLog = meta.autoLog!.filter(e => e !== entry);
}

/** Revert, newest first, everything whose reply matches. Nothing is marked as rejected. */
export function rollBack(meta: AutoMeta, stale: (source: SourceRef) => boolean): void {
  const log = meta.autoLog ?? [];
  for (const entry of [...log].reverse()) {
    if (!stale(entry.source)) continue;
    revert(meta, entry);
    // Let the replacement reply trigger the same work again
    if (entry.kind === "plan") meta.autoPlanTurn = undefined;
    if (entry.kind === "growth") meta.autoGrowthTurn = undefined;
  }
  meta.autoLog = log.filter(e => !stale(e.source));
}
