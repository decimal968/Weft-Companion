/** Plain-language differences between two story states (rollback preview and forked loom). */
import type { StoryMemory } from "./reconcile";

export function diffStories(from: StoryMemory, to: StoryMemory): string[] {
  const lines: string[] = [];
  if (from.turn !== to.turn) lines.push(`Turn ${from.turn} → ${to.turn}`);
  const key = (s: string) => s.trim().toLowerCase();
  const before = new Map(from.cast.characters.map(c => [key(c.name), c]));
  for (const c of to.cast.characters) {
    const old = before.get(key(c.name));
    before.delete(key(c.name));
    if (!old) {
      lines.push(`${c.name}: added`);
      continue;
    }
    const changes: string[] = [];
    for (const meter of ["bond", "spark", "heat"] as const) {
      const a = old.meters[meter]?.value ?? null;
      const b = c.meters[meter]?.value ?? null;
      if (a !== b) changes.push(`${meter} ${a ?? "—"} → ${b ?? "—"}`);
    }
    if ((old.secret ?? "") !== (c.secret ?? "")) changes.push("private notes differ");
    if (changes.length) lines.push(`${c.name}: ${changes.join(", ")}`);
  }
  for (const c of before.values()) lines.push(`${c.name}: removed`);
  const items = (label: string, a: { key: string; status: string }[], b: { key: string; status: string }[]) => {
    const old = new Map(a.map(i => [i.key, i.status]));
    for (const i of b) {
      const status = old.get(i.key);
      old.delete(i.key);
      if (status === undefined) lines.push(`${label} added: ${i.key}`);
      else if (status !== i.status) lines.push(`${label} ${i.key}: ${status} → ${i.status}`);
    }
    for (const k of old.keys()) lines.push(`${label} removed: ${k}`);
  };
  items("Thread", from.world.threads, to.world.threads);
  items("Timer", from.world.timers, to.world.timers);
  return lines.slice(0, 30);
}
