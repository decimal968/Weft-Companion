/** "Who knows what": player-curated secrets and which characters are in on them. */
export type KnowState = "knows" | "suspects";
export interface SecretEntry {
  id: string;
  text: string;
  /** Character name → state. Absent means unaware. */
  states: Record<string, KnowState>;
  /** Imported from private tracker notes: masked in the UI until revealed. */
  hidden?: boolean;
}
interface Person { name: string; aliases: string[]; presence: string }

export function stateFor(entry: SecretEntry, person: { name: string; aliases: string[] }): KnowState | undefined {
  const names = [person.name, ...person.aliases].map(n => n.toLowerCase());
  return Object.entries(entry.states).find(([n]) => names.includes(n.toLowerCase()))?.[1];
}

export function cycleState(entry: SecretEntry, person: { name: string; aliases: string[] }): void {
  const current = stateFor(entry, person);
  const names = [person.name, ...person.aliases].map(n => n.toLowerCase());
  for (const key of Object.keys(entry.states)) if (names.includes(key.toLowerCase())) delete entry.states[key];
  if (!current) entry.states[person.name] = "suspects";
  else if (current === "suspects") entry.states[person.name] = "knows";
}

/** Prompt lines for secrets that someone in the room must not know. */
export function knowledgeDirective(secrets: SecretEntry[] | undefined, cast: Person[]): string | null {
  const present = cast.filter(c => c.presence === "present");
  const lines: string[] = [];
  for (const s of secrets ?? []) {
    const unaware = present.filter(c => !stateFor(s, c)).map(c => c.name);
    if (present.length && !stateFor(s, { name: "{{user}}", aliases: [] })) unaware.push("the player character");
    if (!unaware.length) continue;
    const by = (k: KnowState) => Object.keys(s.states).filter(n => s.states[n] === k).map(n => n === "{{user}}" ? "the player character" : n).join(", ");
    lines.push(
      `- Secret: ${s.text} | Knows: ${by("knows") || "no character"}${by("suspects") ? ` | Suspects only: ${by("suspects")}` : ""} | Unaware: ${unaware.join(", ")}`,
    );
    if (lines.length >= 5) break;
  }
  return lines.length
    ? `[Who Knows What] Unaware characters must not act on, mention or hint that they know these. Nobody blurts one out in front of an unaware player character without a concrete story reason; foreshadow only rarely and when it fits naturally, never as a trail of hints building to a reveal.\n${lines.join("\n")}`
    : null;
}

export interface KnowSuggestion {
  id: string;
  secretId: string;
  name: string;
  state: KnowState;
  messageId: string;
  confidence?: number;
}

/** One Decision question per present character who could still learn something (max 4). */
export function knowledgeQuestions(secrets: SecretEntry[] | undefined, cast: Person[]) {
  const asks: { key: string; secretId: string; name: string; current?: KnowState; instructions: string }[] = [];
  for (const s of secrets ?? []) {
    for (const person of [{ name: "{{user}}", aliases: [], presence: "present" }, ...cast.filter(c => c.presence === "present")]) {
      const current = stateFor(s, person);
      if (current === "knows" || asks.length >= 4) continue;
      asks.push({
        key: `know_${asks.length}`,
        secretId: s.id,
        name: person.name,
        current,
        instructions: `Secret: "${s.text}". Going only by what happens in this reply and the player input, did ${person.name === "{{user}}" ? "the player character" : person.name} find out about it?`,
      });
    }
  }
  return asks;
}

export const KNOW_CRITERIA = {
  no: "Nothing shown that would reveal it to this character.",
  suspects: "The character noticed a clue and plausibly suspects it.",
  knows: "The character was told it or plainly witnessed it.",
};
