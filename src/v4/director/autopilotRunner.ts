/** After a reply: the writer proposes, the Decision model judges. Doubt or failure changes nothing. */
import { evaluateWithBudget, readNoulAnswer } from "../foundation/decisions";
import type { QuietGenHostLike } from "../foundation/async";
import { eligibleArcs, currentBeat } from "../engine/plans";
import { textHash, stripTrackers, type SourceRef } from "../engine/intentions";
import { logChange, rejectKey } from "../engine/autopilot";
import { writePlans } from "./planWriter";
import { writeGrowth } from "./growthWriter";
import { runThreadCatchup } from "./threadCatchup";
import type { ResolvedWorldSuggestion } from "./worldBookContext";
import type { ThreadNote } from "../engine/autopilot";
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
  /** Threads and timers LumiBooks chapters appear to have closed. */
  resolved?: ResolvedWorldSuggestion[];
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

  const rejected = (key: string) => session.meta.autoRejected?.includes(key);

  // Who knows what: accept only confident suggestions, drop the rest
  const ideas = (session.meta.knowSuggestions ?? []).filter(k => k.messageId === messageId);
  if (ideas.length) {
    for (const idea of ideas) {
      const secret = session.meta.knowledge?.find(s => s.id === idea.secretId);
      if (!secret || (idea.confidence ?? 0) < 0.85 || rejected(rejectKey("knows", `${idea.secretId}:${idea.name}`))) continue;
      const previous = secret.states[idea.name];
      if (previous === idea.state || previous === "knows") continue;
      secret.states[idea.name] = idea.state;
      logChange(session.meta, { kind: "knows", secretId: secret.id, name: idea.name, state: idea.state, previous }, source);
    }
    session.meta.knowSuggestions = session.meta.knowSuggestions!.filter(k => k.messageId !== messageId);
    changed = true;
  }

  // Resolved threads: the keyword match is only a hint, so the judge has to agree
  const open = (opts.resolved ?? [])
    .filter(r => (r.kind === "timer" ? session.story.world.timers : session.story.world.threads).some(i => i.id === r.targetId && i.status === "active"))
    .filter(r => !rejected(rejectKey("resolved", r.targetId)))
    .slice(0, 4);
  if (open.length) {
    const asks: Record<string, [string, string, string]> = {};
    open.forEach((r, n) => {
      asks[`closed_${n}`] = [`Is "${r.label}" finished, going by this summary line: "${r.evidence}"?`.slice(0, 600),
        "The line clearly says this exact matter is over.", "It is about something else, or the matter is still open."];
    });
    const score = await judge({ recentStory: messages.slice(-6).map(m => stripTrackers(m.text).slice(-1200)) }, asks);
    if (!(await stillCurrent())) return changed;
    open.forEach((r, n) => {
      if (score(`closed_${n}`) < 0.85) return;
      const list: { id: string; status: string }[] = r.kind === "timer" ? session.story.world.timers : session.story.world.threads;
      const item = list.find(i => i.id === r.targetId);
      if (item?.status !== "active") return;
      item.status = "resolved";
      logChange(session.meta, { kind: "resolved", itemKind: r.kind, targetId: r.targetId }, source);
      changed = true;
    });
  }

  // Catch lagging threads up after a new time skip
  const skips = session.story.world.timeskips;
  const skipKey = skips.length ? JSON.stringify(skips[skips.length - 1]) : "";
  if (session.meta.autoCatchupKey !== skipKey) {
    // The first look only records what is already there
    const isNew = session.meta.autoCatchupKey !== undefined && skipKey !== "";
    session.meta.autoCatchupKey = skipKey;
    changed = true;
    if (isNew) {
      const story = session.story;
      const res = await runThreadCatchup({
        host, story, spanLabel: skips[skips.length - 1]?.length ?? null, userId, chatId: session.chatId,
        connectionId: config.intentionConnectionId || undefined,
      });
      // A newer turn replaces the story object; never write an older one over it
      if (res.ok && res.applied && session.story === story && (await stillCurrent())) {
        const items: ThreadNote[] = [];
        for (const t of res.story.world.threads) {
          const before = story.world.threads.find(x => x.id === t.id);
          if (before && before.text !== t.text) items.push({ id: t.id, list: "threads", before: before.text, after: t.text });
        }
        for (const s of res.story.world.seeds) {
          const before = story.world.seeds.find(x => x.id === s.id);
          if (before && before.detail !== s.detail) items.push({ id: s.id, list: "seeds", before: before.detail, after: s.detail });
        }
        session.story = res.story;
        logChange(session.meta, { kind: "catchup", items }, source);
      }
    }
  }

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
