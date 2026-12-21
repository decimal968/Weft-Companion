import { runPostTurnPipeline, type PostTurnInput, type PostTurnOutcome } from "./director";

export async function runPostTurnDirectorSafe(input: PostTurnInput): Promise<PostTurnOutcome> {
  try {
    return await runPostTurnPipeline(input);
  } catch (err) {
    input.host.log.error("[Weft Companion v4] Post-turn pipeline error:", err);
    return {
      applied: false,
      warnings: ["POST_TURN_ERROR"],
      deterministicTurn: input.session.story.turn,
      auditsAdded: 0,
      metersAdjusted: 0,
    };
  }
}
