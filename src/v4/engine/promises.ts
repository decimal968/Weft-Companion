/** Promise threads: debts and "I'll tell you later" moments the player wants remembered. */
export interface PromiseThread { id: string; who: string; text: string; turn: number; done: boolean }

export function promiseDirective(
  list: PromiseThread[] | undefined,
  cast: { name: string; aliases: string[]; presence: string }[],
  turn: number,
): string | null {
  const here = new Set(
    cast.filter(c => c.presence === "present").flatMap(c => [c.name, ...c.aliases].map(n => n.toLowerCase())),
  );
  const lines = (list ?? [])
    .filter(p => !p.done && here.has(p.who.toLowerCase()))
    .slice(0, 3)
    .map(p => `- ${p.who}: ${p.text} (open for ${Math.max(0, turn - p.turn)} turns)`);
  return lines.length ? `[Open Promises] Let these weigh on the scene only where it feels natural.\n${lines.join("\n")}` : null;
}
