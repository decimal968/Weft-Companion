import type { CommsMessage, CommsThread } from '../../shared/types';

function extractBlocks(text: string, startMarker: string, endMarker: string): string[] {
  const escapedStart = startMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedEnd = endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${escapedStart}([\\s\\S]*?)${escapedEnd}`, 'gi');
  const blocks: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    blocks.push(m[1]);
  }
  return blocks;
}

/**
 * Parses Weft Phone/iMessage (`<!-- PHONE_MESSAGES_START -->`),
 * Discord (`<!-- DC_START -->`), and Twitter (`<!-- TW_START -->`) blocks.
 */
export function parseCommsBlocks(text: string): Array<Omit<CommsThread, 'id' | 'turn'>> {
  const threads: Array<Omit<CommsThread, 'id' | 'turn'>> = [];

  // 1. Phone / iMessage
  const phoneBlocks = extractBlocks(text, '<!-- PHONE_MESSAGES_START -->', '<!-- PHONE_MESSAGES_END -->');
  for (const block of phoneBlocks) {
    let title = 'Phone Messages';
    const messages: CommsMessage[] = [];
    const replies: string[] = [];
    const participants = new Set<string>();

    const phoneMatch = block.match(/\[phone\]([\s\S]*?)\[\/phone\]/i);
    if (phoneMatch) {
      title = phoneMatch[1].split('|')[0].trim() || title;
    }

    const msgRe = /\[imsg([^\]]*)\]([\s\S]*?)\[\/imsg\]/gi;
    let mm: RegExpExecArray | null;
    while ((mm = msgRe.exec(block)) !== null) {
      const meta = mm[1].trim();
      const body = mm[2].trim();
      const parts = body.split('|').map((p) => p.trim());
      let sender = meta.replace(/^[:=\s]+/, '') || '';
      let msgText = body;
      let timestamp: string | undefined;

      if (!sender && parts.length >= 2) {
        sender = parts[0];
        msgText = parts[1];
        timestamp = parts[2];
      } else if (parts.length >= 2 && sender) {
        msgText = parts[0];
        timestamp = parts[1];
      }

      const isSelf = /^(me|you|self|pc|sent)$/i.test(sender);
      if (sender) participants.add(sender);
      if (msgText) {
        messages.push({ sender: sender || 'Contact', text: msgText, timestamp, isSelf });
      }
    }

    const repMatch = block.match(/\[imreplies\]([\s\S]*?)\[\/imreplies\]/i);
    if (repMatch) {
      replies.push(
        ...repMatch[1]
          .split(/\||\r?\n/)
          .map((r) => r.trim())
          .filter(Boolean),
      );
    }

    if (messages.length > 0 || replies.length > 0) {
      threads.push({
        platform: 'phone',
        title,
        participants: Array.from(participants),
        messages,
        replies,
      });
    }
  }

  // 2. Discord
  const dcBlocks = extractBlocks(text, '<!-- DC_START -->', '<!-- DC_END -->');
  for (const block of dcBlocks) {
    let title = '#general';
    const participants: string[] = [];
    const messages: CommsMessage[] = [];
    const replies: string[] = [];

    const chMatch = block.match(/\[dcchannel\]([\s\S]*?)\[\/dcchannel\]/i);
    if (chMatch) title = chMatch[1].trim();

    const memMatch = block.match(/\[dcmembers\]([\s\S]*?)\[\/dcmembers\]/i);
    if (memMatch) {
      participants.push(
        ...memMatch[1]
          .split(/[,|]/)
          .map((s) => s.trim())
          .filter(Boolean),
      );
    }

    const msgRe = /\[dcmsg\]([\s\S]*?)\[\/dcmsg\]/gi;
    let mm: RegExpExecArray | null;
    while ((mm = msgRe.exec(block)) !== null) {
      const parts = mm[1].split('|').map((p) => p.trim());
      const sender = parts[0] || 'User';
      const msgText = parts[1] ?? parts[0] ?? '';
      const timestamp = parts[2];
      if (msgText) messages.push({ sender, text: msgText, timestamp });
    }

    const repMatch = block.match(/\[dcreplies\]([\s\S]*?)\[\/dcreplies\]/i);
    if (repMatch) {
      replies.push(
        ...repMatch[1]
          .split(/\||\r?\n/)
          .map((r) => r.trim())
          .filter(Boolean),
      );
    }

    if (messages.length > 0 || replies.length > 0) {
      threads.push({ platform: 'discord', title, participants, messages, replies });
    }
  }

  // 3. Twitter
  const twBlocks = extractBlocks(text, '<!-- TW_START -->', '<!-- TW_END -->');
  for (const block of twBlocks) {
    let title = 'Social Feed';
    const participants = new Set<string>();
    const messages: CommsMessage[] = [];
    const replies: string[] = [];

    const postRe = /\[twpost\]([\s\S]*?)\[\/twpost\]/gi;
    let pm: RegExpExecArray | null;
    while ((pm = postRe.exec(block)) !== null) {
      const parts = pm[1].split('|').map((p) => p.trim());
      const sender = parts[0] || '@user';
      const msgText = parts[1] ?? parts[0] ?? '';
      const timestamp = parts[2];
      participants.add(sender);
      title = sender;
      if (msgText) messages.push({ sender, text: msgText, timestamp });
    }

    const repRe = /\[twreply\]([\s\S]*?)\[\/twreply\]/gi;
    let rm: RegExpExecArray | null;
    while ((rm = repRe.exec(block)) !== null) {
      const parts = rm[1].split('|').map((p) => p.trim());
      const sender = parts[0] || '@reply';
      const msgText = parts[1] ?? parts[0] ?? '';
      participants.add(sender);
      if (msgText) messages.push({ sender, text: msgText });
    }

    const actMatch = block.match(/\[twactions\]([\s\S]*?)\[\/twactions\]/i);
    if (actMatch) {
      replies.push(
        ...actMatch[1]
          .split(/\||\r?\n/)
          .map((r) => r.trim())
          .filter(Boolean),
      );
    }

    if (messages.length > 0 || replies.length > 0) {
      threads.push({
        platform: 'twitter',
        title,
        participants: Array.from(participants),
        messages,
        replies,
      });
    }
  }

  return threads;
}
