/**
 * Weft Companion v4
 * Persistent-ready communications archive (Phone, Discord, Twitter).
 *
 * Keeps historical messages archived while keeping quick-reply suggestions
 * strictly scoped to the current turn.
 *
 * Participants are NEVER auto-added to Cast memory.
 */

import type { SuggestedReply } from "../parsers/brackets";

import type {
  DiscordMember,
  DiscordMessage,
  ParsedCommunications,
  PhoneHeader,
  PhoneMessage,
  TwitterPost,
  TwitterReply,
} from "../parsers/communications";

import { characterKey } from "./identity";

export interface ArchivedPhoneMessage extends PhoneMessage {
  turn: number;
  key: string;
}

export interface ArchivedPhoneThread {
  key: string;
  contact: string;
  subtitle: string | null;
  deviceTime: string | null;
  battery: number | null;
  messages: ArchivedPhoneMessage[];
  lastTurn: number;
}

export interface ArchivedDiscordMessage extends DiscordMessage {
  turn: number;
  key: string;
}

export interface ArchivedDiscordChannel {
  key: string;
  server: string | null;
  name: string;
  topic: string | null;
  status: string | null;
  onlineCount: number | null;
  members: DiscordMember[];
  messages: ArchivedDiscordMessage[];
  lastTurn: number;
}

export interface ArchivedTwitterReply extends TwitterReply {
  turn: number;
  key: string;
}

export interface ArchivedTwitterPost {
  key: string;
  author: string | null;
  handle: string | null;
  time: string | null;
  text: string;
  metrics: string | null;
  replyCount: number | null;
  repostCount: number | null;
  likeCount: number | null;
  replies: ArchivedTwitterReply[];
  firstSeenTurn: number;
  lastTurn: number;
}

export interface ActiveSuggestedReplies {
  phone: SuggestedReply[];
  discord: SuggestedReply[];
  twitter: SuggestedReply[];
}

export interface CommunicationsMemory {
  turn: number;
  phoneThreads: ArchivedPhoneThread[];
  discordChannels: ArchivedDiscordChannel[];
  twitterPosts: ArchivedTwitterPost[];
  /** Current turn only — never carried over from older replies. */
  latestSuggestedReplies: ActiveSuggestedReplies;
}

export interface CommsReconciliationOptions {
  maxMessagesPerThread?: number;
  maxTwitterPosts?: number;
}

export interface CommsUpdate {
  state: CommunicationsMemory;
  phoneMessagesAdded: number;
  discordMessagesAdded: number;
  twitterPostsAdded: number;
}

const DEFAULT_MAX_MESSAGES = 120;
const DEFAULT_MAX_POSTS = 60;

function cloneComms(state: CommunicationsMemory): CommunicationsMemory {
  return {
    turn: state.turn,
    phoneThreads: state.phoneThreads.map(thread => ({
      ...thread,
      messages: thread.messages.map(msg => ({
        ...msg,
        reactions: [...msg.reactions],
      })),
    })),
    discordChannels: state.discordChannels.map(channel => ({
      ...channel,
      members: channel.members.map(member => ({ ...member })),
      messages: channel.messages.map(msg => ({
        ...msg,
        reactions: [...msg.reactions],
      })),
    })),
    twitterPosts: state.twitterPosts.map(post => ({
      ...post,
      replies: post.replies.map(reply => ({ ...reply })),
    })),
    latestSuggestedReplies: {
      phone: state.latestSuggestedReplies.phone.map(r => ({ ...r })),
      discord: state.latestSuggestedReplies.discord.map(r => ({ ...r })),
      twitter: state.latestSuggestedReplies.twitter.map(r => ({ ...r })),
    },
  };
}

function phoneMessageKey(msg: PhoneMessage): string {
  return characterKey(
    `${msg.direction}|${msg.time ?? ""}|${msg.text}`,
  );
}

function discordMessageKey(msg: DiscordMessage): string {
  return characterKey(
    `${msg.author ?? ""}|${msg.time ?? ""}|${msg.text}`,
  );
}

function twitterPostKey(post: TwitterPost): string {
  return characterKey(
    `${post.handle ?? post.author ?? ""}|${post.text}`,
  );
}

function twitterReplyKey(reply: TwitterReply): string {
  return characterKey(
    `${reply.handle ?? reply.author ?? ""}|${reply.time ?? ""}|${reply.text}`,
  );
}

function upsertPhoneThread(
  threads: ArchivedPhoneThread[],
  contact: string,
  turn: number,
  header: PhoneHeader | null,
): ArchivedPhoneThread {
  const key = characterKey(contact);
  let thread = threads.find(t => t.key === key);
  if (!thread) {
    thread = {
      key,
      contact,
      subtitle: header?.subtitle ?? null,
      deviceTime: header?.deviceTime ?? null,
      battery: header?.battery ?? null,
      messages: [],
      lastTurn: turn,
    };
    threads.push(thread);
  } else {
    thread.lastTurn = turn;
    if (header?.subtitle) thread.subtitle = header.subtitle;
    if (header?.deviceTime) thread.deviceTime = header.deviceTime;
    if (header?.battery !== null && header?.battery !== undefined) {
      thread.battery = header.battery;
    }
  }
  return thread;
}

export function createCommunicationsMemory(): CommunicationsMemory {
  return {
    turn: 0,
    phoneThreads: [],
    discordChannels: [],
    twitterPosts: [],
    latestSuggestedReplies: {
      phone: [],
      discord: [],
      twitter: [],
    },
  };
}

export function reconcileCommunications(
  previous: CommunicationsMemory,
  comms: ParsedCommunications,
  turn: number,
  options: CommsReconciliationOptions = {},
): CommsUpdate {
  if (!Number.isSafeInteger(turn) || turn <= previous.turn) {
    throw new RangeError("Communications reconciliation requires a newer turn");
  }

  const state = cloneComms(previous);
  state.turn = turn;

  const maxMessages = options.maxMessagesPerThread ?? DEFAULT_MAX_MESSAGES;
  const maxPosts = options.maxTwitterPosts ?? DEFAULT_MAX_POSTS;

  let phoneMessagesAdded = 0;
  let discordMessagesAdded = 0;
  let twitterPostsAdded = 0;

  // Always replace active quick replies with current turn only
  state.latestSuggestedReplies = {
    phone: comms.phone.suggestedReplies.map(r => ({ ...r })),
    discord: comms.discord.suggestedReplies.map(r => ({ ...r })),
    twitter: comms.twitter.suggestedActions.map(r => ({ ...r })),
  };

  // Phone headers + messages
  const headerByKey = new Map<string, PhoneHeader>();
  for (const header of comms.phone.headers) {
    if (!header.contact) continue;
    const key = characterKey(header.contact);
    headerByKey.set(key, header);
    upsertPhoneThread(state.phoneThreads, header.contact, turn, header);
  }

  const fallbackPhoneContact =
    comms.phone.headers.length === 1
      ? comms.phone.headers[0].contact
      : null;

  for (const msg of comms.phone.messages) {
    const contact = msg.contact ?? fallbackPhoneContact ?? "Unknown contact";
    const key = characterKey(contact);
    const thread = upsertPhoneThread(
      state.phoneThreads,
      contact,
      turn,
      headerByKey.get(key) ?? null,
    );
    const msgKey = phoneMessageKey(msg);
    if (!thread.messages.some(existing => existing.key === msgKey)) {
      thread.messages.push({
        ...msg,
        contact,
        reactions: [...msg.reactions],
        turn,
        key: msgKey,
      });
      phoneMessagesAdded++;
      if (thread.messages.length > maxMessages) {
        thread.messages = thread.messages.slice(thread.messages.length - maxMessages);
      }
    }
  }

  // Discord channels + messages
  const soleChannel =
    comms.discord.channels.length === 1
      ? comms.discord.channels[0]
      : null;

  let activeDiscordTarget: ArchivedDiscordChannel | null = null;
  for (const ch of comms.discord.channels) {
    const name = ch.name ?? "general";
    const key = characterKey(`${ch.server ?? ""}|${name}`);
    let archived = state.discordChannels.find(existing => existing.key === key);
    if (!archived) {
      archived = {
        key,
        server: ch.server,
        name,
        topic: ch.topic,
        status: ch.status,
        onlineCount: ch.onlineCount,
        members: [],
        messages: [],
        lastTurn: turn,
      };
      state.discordChannels.push(archived);
    } else {
      archived.lastTurn = turn;
      if (ch.topic) archived.topic = ch.topic;
      if (ch.status) archived.status = ch.status;
      if (ch.onlineCount !== null) archived.onlineCount = ch.onlineCount;
    }
    if (soleChannel) activeDiscordTarget = archived;
  }

  if (activeDiscordTarget && comms.discord.members.length) {
    activeDiscordTarget.members = comms.discord.members.map(m => ({ ...m }));
  }

  if (comms.discord.messages.length) {
    if (!activeDiscordTarget) {
      const key = characterKey("|unknown-channel");
      activeDiscordTarget = state.discordChannels.find(c => c.key === key) ?? null;
      if (!activeDiscordTarget) {
        activeDiscordTarget = {
          key,
          server: null,
          name: "unknown-channel",
          topic: null,
          status: null,
          onlineCount: null,
          members: comms.discord.members.map(m => ({ ...m })),
          messages: [],
          lastTurn: turn,
        };
        state.discordChannels.push(activeDiscordTarget);
      }
    }

    for (const msg of comms.discord.messages) {
      const msgKey = discordMessageKey(msg);
      if (!activeDiscordTarget.messages.some(existing => existing.key === msgKey)) {
        activeDiscordTarget.messages.push({
          ...msg,
          reactions: [...msg.reactions],
          turn,
          key: msgKey,
        });
        discordMessagesAdded++;
        if (activeDiscordTarget.messages.length > maxMessages) {
          activeDiscordTarget.messages = activeDiscordTarget.messages.slice(
            activeDiscordTarget.messages.length - maxMessages,
          );
        }
      }
    }
  }

  // Twitter posts + replies
  for (const post of comms.twitter.posts) {
    const key = twitterPostKey(post);
    let archived = state.twitterPosts.find(existing => existing.key === key);
    if (!archived) {
      archived = {
        key,
        author: post.author,
        handle: post.handle,
        time: post.time,
        text: post.text,
        metrics: post.metrics,
        replyCount: post.replyCount,
        repostCount: post.repostCount,
        likeCount: post.likeCount,
        replies: [],
        firstSeenTurn: turn,
        lastTurn: turn,
      };
      state.twitterPosts.push(archived);
      twitterPostsAdded++;
    } else {
      archived.lastTurn = turn;
      if (post.metrics) archived.metrics = post.metrics;
      if (post.replyCount !== null) archived.replyCount = post.replyCount;
      if (post.repostCount !== null) archived.repostCount = post.repostCount;
      if (post.likeCount !== null) archived.likeCount = post.likeCount;
    }

    for (const reply of post.replies) {
      const rKey = twitterReplyKey(reply);
      if (!archived.replies.some(existing => existing.key === rKey)) {
        archived.replies.push({
          ...reply,
          turn,
          key: rKey,
        });
      }
    }
  }

  if (state.twitterPosts.length > maxPosts) {
    state.twitterPosts = state.twitterPosts.slice(state.twitterPosts.length - maxPosts);
  }

  return {
    state,
    phoneMessagesAdded,
    discordMessagesAdded,
    twitterPostsAdded,
  };
}

export function publicCommunicationsView(state: CommunicationsMemory) {
  return {
    turn: state.turn,
    phoneThreadCount: state.phoneThreads.length,
    phoneMessageCount: state.phoneThreads.reduce((sum, t) => sum + t.messages.length, 0),
    discordChannelCount: state.discordChannels.length,
    discordMessageCount: state.discordChannels.reduce((sum, c) => sum + c.messages.length, 0),
    twitterPostCount: state.twitterPosts.length,
    activeQuickReplyCounts: {
      phone: state.latestSuggestedReplies.phone.length,
      discord: state.latestSuggestedReplies.discord.length,
      twitter: state.latestSuggestedReplies.twitter.length,
    },
  };
}

export type PublicCommunicationsView = ReturnType<typeof publicCommunicationsView>;
