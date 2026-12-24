/** After a reply: the writer proposes, the Decision model judges. Doubt or failure changes nothing. */
import { evaluateWithBudget, readNoulAnswer } from "../foundation/decisions";
import type { QuietGenHostLike } from "../foundation/async";
import { eligibleArcs, currentBeat } from "../engine/plans";
import { textHash, stripTrackers, type SourceRef } from "../engine/intentions";
import { logChange, rejectKey } from "../engine/autopilot";
import { writePlans } from "./planWriter";
import { writeGrowth } from "./growthWriter";
import type { StoryLine } from "./intentionWriter";
import type { ChatSessionRecord } from "../storage/store";
import type { CompanionConfig } from "../runtime/config";
import type { SpindleBackendHost, SpindleDecisionQuestion } from "../runtime/hostTypes";

const BEAT_LIMIT = 15; // turns a beat may wait before it is skipped
const PLAN_GAP = 10;
const GROWTH_GAP = 20;

export async function runAutopilot(opts: {
  host: SpindleBackendHost;
  session: ChatSessionRecord;
  config: CompanionConfig;
  messageId: string;
  turn: number;
  readMessages: () => Promise<StoryLine[]>;
  userId?: string;
}): Promise<boolean> {
  const { host, session, config, messageId, turn, userId } = opts;
  if (!host.decisions?.evaluate || config.decisionProfile === "deterministic") return false;
  const messages = await opts.readMessages();
  const latest = messages.find(m => m.id === messageId);
  if (!latest) return false;
  const source: SourceRef = { messageId, hash: textHash(latest.text), turn };
  const stillCurrent = async () => {
    const now = (await opts.readMessages()).find(m => m.id === messageId);
    return Boolean(now) && textHash(now!.text) === source.hash;
  };
  let changed = false;

  /** Probability per question, or nothing at all if the call fails. */
  const judge = async (state: Record<string, unknown>, asks: Record<string, [string, string, string]>) => {
    const questions: Record<string, SpindleDecisionQuestion> = {};
    for (const [key, [instructions, yes, no]] of Object.entries(asks)) {
      questions[key] = { type: "noul", instructions, criteria: { true: yes, false: no } };
    }
    try {
      const response = await evaluateWithBudget(
        (req, o) => host.decisions!.evaluate(req, o),
        { ...(userId ? { userId } : {}), connection_id: config.decisionConnectionId || undefined, model: config.decisionModel || undefined, state, questions },
        { timeoutMs: 20_000, maxRetries: 1, retryDelayMs: 500, retryOnTimeout: false },
      );
      return (key: string) => readNoulAnswer(response?.answers?.[key])?.probability ?? 0;
    } catch {
      return () => 0;
    }
  };

  // 1. Did the current beats happen?
  const waiting = eligibleArcs(session.meta.plans).slice(0, 3);
  if (waiting.length) {
    const asks: Record<string, [string, string, string]> = {};
    waiting.forEach((a, n) => {
      asks[`done_${n}`] = [`Did this clearly happen in the latest reply: "${currentBeat(a)!.text}"?`, "It visibly happened.", "It did not happen, or only partly."];
    });
    const score = await judge({ latestReply: stripTrackers(latest.text).slice(-6000) }, asks);
    if (!(await stillCurrent())) return changed;
    waiting.forEach((before, n) => {
      const arc = session.meta.plans?.find(a => a.id === before.id);
      const beat = arc && currentBeat(arc);
      if (!arc || !beat || beat.text !== currentBeat(before)!.text) return;
      const index = arc.beats.indexOf(beat);
      const happened = score(`done_${n}`) >= 0.8 && !session.meta.autoRejected?.includes(rejectKey("beat", beat.text));
      const since = arc.since ?? turn;
      const state = happened ? "planted" : turn - since >= BEAT_LIMIT ? "skipped" : null;
      const next: typeof arc = state
        ? { ...arc, since: turn, beats: arc.beats.map((b, i) => (i === index ? { ...b, state } : b)) }
        : { ...arc, since };
      session.meta.plans = session.meta.plans!.map(a => (a.id === arc.id ? next : a));
      if (state) logChange(session.meta, { kind: "beat", arcId: arc.id, index, state }, source);
      changed = true;
    });
  }

  const writerArgs = {
    host: host as unknown as QuietGenHostLike,
    messages,
    userId,
    connectionId: config.intentionConnectionId || undefined,
  };

  // 2. Nothing left to plant: draft plans and keep the ones the judge accepts
  if (!eligibleArcs(session.meta.plans).length && turn - (session.meta.autoPlanTurn ?? -PLAN_GAP) >= PLAN_GAP) {
    session.meta.autoPlanTurn = turn;
    changed = true;
    const active = (session.meta.plans ?? []).filter(a => a.status === "active");
    const scratch: ChatSessionRecord = { ...session, meta: { ...session.meta, plans: active } };
    const error = await writePlans({ ...writerArgs, session: scratch });
    const drafts = error ? [] : (scratch.meta.plans ?? []).filter(a => a.status === "draft" && !session.meta.autoRejected?.includes(rejectKey("plan", a.title)));
    if (drafts.length) {
      const asks: Record<string, [string, string, string]> = {};
      drafts.forEach((a, n) => {
        asks[`fit_${n}`] = [`Is this a good next storyline: "${a.title}": ${a.beats.map(b => b.text).join(" / ")}`.slice(0, 900),
          "It grows naturally out of the story and leaves the player free.",
          "It contradicts the story, forces events or decides things for the player character."];
      });
      const score = await judge({ recentStory: messages.slice(-10).map(m => stripTrackers(m.text).slice(-1200)) }, asks);
      if (!(await stillCurrent())) return changed;
      const picked = drafts
        .map((arc, n) => ({ arc, p: score(`fit_${n}`) }))
        .filter(x => x.p >= 0.7)
        .sort((a, b) => b.p - a.p)
        .slice(0, 2);
      for (const { arc } of picked) {
        // Finished plans make room for new ones
        const kept = (session.meta.plans ?? []).filter(a => a.status === "draft" || currentBeat(a));
        session.meta.plans = [...kept, { ...arc, status: "active", since: turn }];
        logChange(session.meta, { kind: "plan", arcId: arc.id }, source);
      }
    }
  }

  // 3. Periodic growth review
  if (turn - (session.meta.autoGrowthTurn ?? 0) >= GROWTH_GAP) {
    session.meta.autoGrowthTurn = turn;
    changed = true;
    const scratch: ChatSessionRecord = { ...session, meta: { ...session.meta, growth: (session.meta.growth ?? []).filter(g => g.status === "active") } };
    const error = await writeGrowth({ ...writerArgs, session: scratch });
    const drafts = error ? [] : (scratch.meta.growth ?? []).filter(g => g.status === "draft" && !session.meta.autoRejected?.includes(rejectKey("growth", g.note)));
    if (drafts.length) {
      const asks: Record<string, [string, string, string]> = {};
      drafts.forEach((g, n) => {
        asks[`true_${n}`] = [`Do these quotes support this change in ${g.who}: "${g.note}"? Quotes: ${g.quotes.map(q => `"${q}"`).join(" ")}`.slice(0, 900),
          "The quotes clearly show this change.", "The quotes are unrelated, too thin or show something else."];
      });
      const score = await judge({ recentStory: messages.slice(-10).map(m => stripTrackers(m.text).slice(-1200)) }, asks);
      if (!(await stillCurrent())) return changed;
      drafts.forEach((note, n) => {
        if (score(`true_${n}`) < 0.7) return;
        const previous = session.meta.growth?.find(g => g.status === "active" && g.who === note.who);
        session.meta.growth = [...(session.meta.growth ?? []).filter(g => g !== previous), { ...note, status: "active" }];
        logChange(session.meta, { kind: "growth", noteId: note.id, who: note.who, previous }, source);
      });
    }
  }
  return changed;
}
