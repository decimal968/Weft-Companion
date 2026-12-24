/** On-demand growth review with the writer connection. */
import { runQuietGeneration, type QuietGenHostLike } from "../foundation/async";
import { applyGrowthReply, GROWTH_SYSTEM } from "../engine/growth";
import type { ChatSessionRecord } from "../storage/store";
import type { StoryLine } from "./intentionWriter";

export async function writeGrowth(opts: {
  host: QuietGenHostLike;
  session: ChatSessionRecord;
  messages: StoryLine[];
  userId?: string;
  connectionId?: string;
}): Promise<string | null> {
  const { session } = opts;
  const people = session.story.cast.characters.slice(0, 8);
  if (!people.length) return "No characters are tracked yet.";
  // The opening shows where characters started; the tail shows where they are
  const lines = opts.messages.length > 46 ? [...opts.messages.slice(0, 6), ...opts.messages.slice(-40)] : opts.messages;
  const story = lines
    .map(m => `${m.role === "user" ? "PLAYER" : "REPLY"}: ${m.text.replace(/<(World_State|Relations|details)\b[\s\S]*?<\/\1>/gi, "").trim().slice(0, 2000)}`)
    .join("\n\n");
  const user = JSON.stringify({
    characters: people.map(c => ({ name: c.name, earlierNote: (session.meta.growth ?? []).find(g => g.status === "active" && g.who === c.name)?.note })),
  }) + `\n\nSTORY:\n${story}`;

  let problem = "";
  for (const [maxTokens, stream] of [[4000, false], [8000, true]] as const) {
    const result = await runQuietGeneration(opts.host, {
      system: GROWTH_SYSTEM,
      user,
      maxTokens,
      stream,
      temperature: 0.4,
      timeoutMs: 90_000,
      userId: opts.userId,
      chatId: session.chatId,
      connectionId: opts.connectionId,
    });
    if (!result.ok) return result.error ?? "Generation failed";
    const next = applyGrowthReply(session.meta.growth ?? [], result.text, people.map(c => c.name), story);
    if (next) {
      session.meta.growth = next;
      return null;
    }
    problem = result.text.trim() ? "The model's reply could not be read." : "The model returned an empty reply.";
  }
  return problem;
}
