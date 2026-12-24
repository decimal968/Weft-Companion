/** On-demand arc drafting with the writer connection. */
import { runQuietGeneration, type QuietGenHostLike } from "../foundation/async";
import { applyPlanReply, PLAN_SYSTEM } from "../engine/plans";
import type { ChatSessionRecord } from "../storage/store";
import type { StoryLine } from "./intentionWriter";

export async function writePlans(opts: {
  host: QuietGenHostLike;
  session: ChatSessionRecord;
  messages: StoryLine[];
  userId?: string;
  connectionId?: string;
}): Promise<string | null> {
  const { session } = opts;
  const user = JSON.stringify({
    currentStoryStage: session.story.world.arc || undefined,
    currentScenePhase: session.story.world.phase || undefined,
    characters: session.story.cast.characters.slice(0, 8).map(c => ({ name: c.name, want: c.want || undefined, secret: c.secret || undefined })),
    intentions: (session.meta.intentions ?? []).filter(i => !i.done).map(i => `${i.who}: ${i.plan}`),
    openThreads: session.story.world.threads.slice(0, 10),
    seeds: session.story.world.seeds.slice(0, 10),
    existingArcs: (session.meta.plans ?? []).filter(a => a.status === "active").map(a => a.title),
    recentStory: opts.messages
      .slice(-16)
      .map(m => `${m.role === "user" ? "PLAYER" : "REPLY"}: ${m.text.replace(/<(World_State|Relations|details)\b[\s\S]*?<\/\1>/gi, "").trim().slice(-2000)}`)
      .join("\n\n"),
  });

  let problem = "";
  // Same two tries as the intention writer: the second streams and has more room
  for (const [maxTokens, stream] of [[4000, false], [8000, true]] as const) {
    const result = await runQuietGeneration(opts.host, {
      system: PLAN_SYSTEM,
      user,
      maxTokens,
      stream,
      temperature: 0.8,
      timeoutMs: 90_000,
      userId: opts.userId,
      chatId: session.chatId,
      connectionId: opts.connectionId,
    });
    if (!result.ok) return result.error ?? "Generation failed";
    const next = applyPlanReply(session.meta.plans ?? [], result.text);
    if (next) {
      session.meta.plans = next;
      return null;
    }
    problem = result.text.trim() ? "The model's reply could not be read." : "The model returned an empty reply.";
  }
  return problem;
}
