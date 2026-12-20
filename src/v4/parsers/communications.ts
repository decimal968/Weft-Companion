/**
 * Weft Companion v4
 * Phone, Discord and Twitter extraction.
 *
 * Participants are contacts, not automatically NPCs.
 */

import {
  inlineText,
  parseInteger,
  trackingSource,
} from "./markup";

import {
  bracketBlocks,
  bracketField,
  bracketFields,
  bracketText,
  readSuggestedReplies,
  removeBracketBlocks,
} from "./brackets";

import {
  DOCUMENT_TAGS,
} from "./codex";

export interface PhoneHeader {
  contact: string | null;
  subtitle: string | null;
  deviceTime: string | null;
  battery: number | null;
  batteryRaw: string | null;
}

export interface PhoneMessage {
  contact: string | null;
  direction: "in" | "out" | "unknown";
  time: string | null;
  text: string;
  status: string | null;
  replyTo: string | null;
  reactions: string[];
}

export interface DiscordChannel {
  server: string | null;
  name: string | null;
  topic: string | null;
  status: string | null;
  onlineCount: number | null;
}

export interface DiscordMember {
  name: string;
  status: string | null;
  activity: string | null;
  raw: string;
}

export interface DiscordMessage {
  author: string | null;
  color: string | null;
  time: string | null;
  text: string;
  replyTo: string | null;
  reactions: string[];
}

export interface TwitterReply {
  author: string | null;
  handle: string | null;
  time: string | null;
  text: string;
}

export interface TwitterPost {
  author: string | null;
  handle: string | null;
  time: string | null;
  text: string;
  metrics: string | null;
  replyCount: number | null;
  repostCount: number | null;
  likeCount: number | null;
  replies: TwitterReply[];
}

function parseBattery(
  input: string | null,
): number | null {
  if (!input) return null;

  const match = /^(\d{1,3})\s*%?$/.exec(
    input.trim(),
  );

  return match
    ? parseInteger(match[1], 0, 100)
    : null;
}

function parseCount(
  input: string | null,
): number | null {
  if (!input) return null;

  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(input)) {
    return null;
  }

  return parseInteger(
    input.replace(/,/g, ""),
    0,
    Number.MAX_SAFE_INTEGER,
  );
}

export function parsePhone(
  input: string,
) {
  const headers: PhoneHeader[] = [];

  for (const phone of bracketBlocks(input, "phone")) {
    const batteryRaw = bracketField(
      phone.body,
      "battery",
    );

    headers.push({
      contact: bracketField(phone.body, "contact"),
      subtitle: bracketField(phone.body, "subtitle"),

      deviceTime: bracketField(
        phone.body,
        "device_time",
      ),

      battery: parseBattery(batteryRaw),
      batteryRaw,
    });
  }

  const messages: PhoneMessage[] = [];

  const headerContacts = new Set(
    headers
      .map(header => header.contact)
      .filter(
        (value): value is string => Boolean(value),
      ),
  );

  const fallbackContact =
    headerContacts.size === 1
      ? [...headerContacts][0]
      : null;

  for (const node of bracketBlocks(input, "imsg")) {
    const body = node.body;

    const direction = bracketField(
      body,
      "side",
    )?.toLowerCase();

    const text = bracketText(body, "text");

    if (!text) continue;

    messages.push({
      contact:
        bracketField(body, "contact") ??
        fallbackContact,

      direction:
        direction === "in" || direction === "out"
          ? direction
          : "unknown",

      time: bracketField(body, "time"),
      text,
      status: bracketField(body, "status"),
      replyTo: bracketText(body, "reply_to"),
      reactions: bracketFields(body, "reaction"),
    });
  }

  const typing: string[] = [];

  for (const block of bracketBlocks(
    input,
    "ityping",
  )) {
    const contact = bracketField(
      block.body,
      "contact",
    );

    if (contact) typing.push(contact);
  }

  return {
    headers,
    messages,
    typing,

    suggestedReplies:
      readSuggestedReplies(input, "imreplies"),
  };
}

export function parseDiscordMember(
  line: string,
): DiscordMember | null {
  const raw = inlineText(line);

  if (!raw) return null;

  const match =
    /^(.*?)\s+(?:—|–|-)\s+(.+)$/.exec(raw);

  if (!match) {
    return {
      name: raw,
      status: null,
      activity: null,
      raw,
    };
  }

  const details = match[2]
    .split(/\s*·\s*/)
    .map(inlineText);

  return {
    name: match[1].trim(),
    status: details[0] || null,
    activity:
      details.slice(1).join(" · ") || null,
    raw,
  };
}

export function parseDiscord(
  input: string,
) {
  const channels: DiscordChannel[] = [];

  for (const block of bracketBlocks(
    input,
    "dcchannel",
  )) {
    const body = block.body;

    const status = bracketField(body, "status");

    const online =
      status?.match(/\b(\d+)\s+online\b/i);

    channels.push({
      server: bracketField(body, "server"),
      name: bracketField(body, "name"),
      topic: bracketField(body, "topic"),
      status,

      onlineCount: online
        ? parseCount(online[1])
        : null,
    });
  }

  const members: DiscordMember[] = [];

  for (const block of bracketBlocks(
    input,
    "dcmembers",
  )) {
    for (const line of block.body.split("\n")) {
      const member = parseDiscordMember(line);

      if (member) members.push(member);
    }
  }

  const messages: DiscordMessage[] = [];

  for (const block of bracketBlocks(
    input,
    "dcmsg",
  )) {
    const body = block.body;

    const text = bracketText(body, "text");

    if (!text) continue;

    const color = bracketField(body, "color");

    messages.push({
      author: bracketField(body, "author"),

      color:
        color &&
        /^#[0-9a-f]{6}$/i.test(color)
          ? color
          : null,

      time: bracketField(body, "time"),
      text,

      replyTo: bracketText(body, "reply_to"),

      reactions: bracketFields(body, "reaction"),
    });
  }

  return {
    channels,
    members,
    messages,

    suggestedReplies:
      readSuggestedReplies(input, "dcreplies"),
  };
}

export function parseTwitter(
  input: string,
) {
  const posts: TwitterPost[] = [];

  for (const block of bracketBlocks(
    input,
    "twpost",
  )) {
    const replies: TwitterReply[] = [];

    for (const reply of bracketBlocks(
      block.body,
      "twreply",
    )) {
      const text = bracketText(
        reply.body,
        "text",
      );

      if (!text) continue;

      replies.push({
        author: bracketField(
          reply.body,
          "author",
        ),

        handle: bracketField(
          reply.body,
          "handle",
        ),

        time: bracketField(reply.body, "time"),

        text,
      });
    }

    // Remove nested replies before extracting the
    // parent author's fields.
    const parent = removeBracketBlocks(
      block.body,
      ["replies", "twreply"],
    );

    const text = bracketText(parent, "text");

    if (!text) continue;

    posts.push({
      author: bracketField(parent, "author"),
      handle: bracketField(parent, "handle"),
      time: bracketField(parent, "time"),

      text,

      metrics: bracketField(parent, "metrics"),

      replyCount: parseCount(
        bracketField(parent, "reply_count"),
      ),

      repostCount: parseCount(
        bracketField(parent, "retweet_count"),
      ),

      likeCount: parseCount(
        bracketField(parent, "like_count"),
      ),

      replies,
    });
  }

  return {
    posts,

    suggestedActions:
      readSuggestedReplies(input, "twactions"),
  };
}

export const COMMUNICATION_TAGS = [
  "phone",
  "imsg",
  "ityping",
  "imreplies",
  "dcchannel",
  "dcmembers",
  "dcmsg",
  "dcreplies",
  "twpost",
  "twactions",
  "twreply",
] as const;

export function parseCommunications(
  input: string,
) {
  const source = removeBracketBlocks(
    trackingSource(input),
    DOCUMENT_TAGS,
  );

  const phone = parsePhone(source);

  const discord = parseDiscord(source);

  const twitter = parseTwitter(source);

  const warnings: string[] = [];

  if (
    phone.headers.length > 1 &&
    phone.suggestedReplies.length
  ) {
    warnings.push("MULTIPLE_PHONE_CONTEXTS");
  }

  if (
    discord.channels.length > 1 &&
    discord.suggestedReplies.length
  ) {
    warnings.push("MULTIPLE_DISCORD_CONTEXTS");
  }

  for (const tag of COMMUNICATION_TAGS) {
    const starts = new RegExp(
      `\\[${tag}\\]`,
      "gi",
    );

    const count = source.match(starts)?.length ?? 0;

    if (count > bracketBlocks(source, tag).length) {
      warnings.push(
        `INCOMPLETE_${tag.toUpperCase()}_BLOCK`,
      );
    }
  }

  return {
    phone,
    discord,
    twitter,
    warnings,
  };
}

export type ParsedCommunications =
  ReturnType<typeof parseCommunications>;
