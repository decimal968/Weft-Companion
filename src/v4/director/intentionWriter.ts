/** One batched writer call after a reply, using the host's quiet generation. */
import { runQuietGeneration, type QuietGenHostLike } from "../foundation/async";
import { applyIntentionReply, intentionPrompt, withoutReply, textHash, INTENTION_SYSTEM, type IntentionPerson } from "../engine/intentions";
import type { ChatSessionRecord } from "../storage/store";

export interface StoryLine { id: string; role: string; text: string }

const stripTrackers = (t: string) => t.replace(/<(World_State|Relations|details)\b[\s\S]*?<\/\1>/gi, "").trim();

export async function writeIntentions(opts: {
  host: QuietGenHostLike;
  session: ChatSessionRecord;
  messageId: string;
  /** Story turn of that reply, taken when the job was queued. */
  turn: number;
  readMessages: () => Promise<StoryLine[]>;
  userId?: string;
  connectionId?: string;
}): Promise<"applied" | "skipped" | "failed"> {
  const { session, messageId } = opts;
  const before = await opts.readMessages();
  const at = before.findIndex(m => m.id === messageId);
  if (at < 0) return "skipped";
  const hash = textHash(before[at].text);
  const { turn } = opts;
  const people: IntentionPerson[] = session.story.cast.characters.filter(c => c.presence === "present").slice(0, 4);
  if (!people.length) return "skipped";
  const history = before
    .slice(Math.max(0, at - 5), at + 1)
    .map(m => `${m.role === "user" ? "PLAYER" : "REPLY"}: ${stripTrackers(m.text).slice(-2500)}`)
    .join("\n\n");

  // Second try has far more room: thinking models can spend the whole limit before answering
  let next: ReturnType<typeof applyIntentionReply> = null;
  let problem = "";
  for (const maxTokens of [3000, 8000]) {
    const result = await runQuietGeneration(opts.host, {
      system: INTENTION_SYSTEM,
      user: intentionPrompt(withoutReply(session.meta.intentions ?? [], messageId), people, session.meta.knowledge, history),
      maxTokens,
      temperature: 0.5,
      timeoutMs: 60_000,
      userId: opts.userId,
      chatId: session.chatId,
      connectionId: opts.connectionId,
    });
    if (!result.ok) {
      problem = result.error ?? "Generation failed";
      break;
    }

    // The reply may have been swiped, edited or deleted while the writer worked
    const after = (await opts.readMessages()).find(m => m.id === messageId);
    if (!after || textHash(after.text) !== hash) return "skipped";
    // Read the list again so edits made during the call are kept
    next = applyIntentionReply(withoutReply(session.meta.intentions ?? [], messageId), result.text, people, { messageId, hash, turn });
    if (next) break;
    const seen = result.text.replace(/\s+/g, " ").trim();
    problem = seen ? `Unreadable reply: ${seen.slice(0, 100)}` : "The model returned an empty reply.";
  }
  if (!next) {
    session.meta.intentionError = problem.slice(0, 160);
    return "failed";
  }
  session.meta.intentions = next;
  session.meta.intentionError = null;
  return "applied";
}
