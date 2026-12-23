/** Remembers Decision-model meter changes per reply so a rebuild can replay them. */
import { extractVisibleProse } from "../director/guardrails";
import { relationshipStage } from "./meters";
import type { StoryMemory } from "./reconcile";

export interface AiMeterChange {
  name: string;
  meter: "bond" | "spark" | "heat";
  delta: number;
  state: any;
  /** Use `state` as is, overriding the tracker value recovered for this reply. */
  absolute?: boolean;
}
export interface AiMeterRecord { fp: string; changes: AiMeterChange[] }
export type AiMeterLog = Record<string, AiMeterRecord[]>;

function fingerprint(content: string): string {
  const text = extractVisibleProse(content).replace(/\s+/g, " ").trim();
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `${text.length}:${h >>> 0}`;
}

export function recordAiMeters(log: AiMeterLog, messageId: string, content: string, changes: AiMeterChange[]): void {
  if (!messageId || !changes.length) return;
  const fp = fingerprint(content);
  log[messageId] = [...(log[messageId] ?? []).filter(r => r.fp !== fp), { fp, changes }].slice(-8);
  const ids = Object.keys(log);
  for (const old of ids.slice(0, Math.max(0, ids.length - 400))) delete log[old];
}

export function replayAiMeters(
  story: StoryMemory,
  log: AiMeterLog | undefined,
  msg: { id: string; swipes?: string[] },
  content: string,
): void {
  const records = log?.[msg.id];
  if (!records?.length) return;
  const fp = fingerprint(content);
  // An edited reply with no alternate swipes keeps its latest record
  const record = records.find(r => r.fp === fp) ?? ((msg.swipes?.length ?? 0) <= 1 ? records[records.length - 1] : undefined);
  for (const change of record?.changes ?? []) {
    const who = change.name.toLowerCase();
    const char = story.cast.characters.find(
      c => c.name.toLowerCase() === who || c.aliases.some(a => a.toLowerCase() === who),
    );
    if (!char) continue;
    const current = char.meters[change.meter];
    if (change.absolute || !current || current.value === null) {
      char.meters[change.meter] = { ...change.state };
      continue;
    }
    const value = Math.min(100, Math.max(0, current.value + change.delta));
    char.meters[change.meter] = { ...current, value, stage: relationshipStage(change.meter, value) };
  }
}
