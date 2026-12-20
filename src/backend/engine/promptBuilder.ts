import type { LlmMessageDTO } from '../../shared/spindle';
import type {
  ChatState,
  DecisionPreTurnResult,
  DiceRollEntry,
  WeftConfig,
} from '../../shared/types';
import {
  extractPlayerRollCommand,
  extractPlayerTimeskipCommand,
  stripPlayerRollTags,
} from '../parsers/choicesParser';
import {
  extractMessageText,
  findLatestPlayerMessageIndex,
  setMessageText,
} from '../runtime/spindleAdapters';

export function rollDiceForKind(kind: string, turn: number): DiceRollEntry {
  const d20 = Math.floor(Math.random() * 20) + 1;
  let outcome = 'Mixed / Partial';
  if (d20 === 20) outcome = 'Critical Success';
  else if (d20 >= 15) outcome = 'Strong Success';
  else if (d20 >= 10) outcome = 'Partial Success';
  else if (d20 >= 5) outcome = 'Complication';
  else if (d20 > 1) outcome = 'Failure';
  else outcome = 'Critical Failure';

  return {
    id: `roll_${Date.now()}_${d20}`,
    source: 'player',
    kind: kind || 'check',
    expression: '1d20',
    roll: d20,
    total: d20,
    outcome,
    raw: `[${kind}] 1d20 -> ${d20} (${outcome})`,
    turn,
  };
}

export interface PreTurnSanitizeResult {
  messages: LlmMessageDTO[];
  latestPlayerText: string;
  triggeredRoll: DiceRollEntry | null;
  triggeredTimeskip: string | null;
}

/**
 * Strips `[roll:<kind>]` commands from player history (preserving prompt cache on
 * static pre-history system prompts) and extracts active roll/timeskip commands
 * from the latest real `__isChatHistory === true` player message.
 */
export function processPlayerCommandsInMessages(
  messages: LlmMessageDTO[],
  state: ChatState,
  config: WeftConfig,
): PreTurnSanitizeResult {
  const latestIdx = findLatestPlayerMessageIndex(messages);
  let latestPlayerText = '';
  let triggeredRoll: DiceRollEntry | null = state.pendingRoll;
  let triggeredTimeskip: string | null = state.pendingTimeskip;

  const updated = messages.map((msg, idx) => {
    if (msg.role !== 'user') return msg;
    const isHistory = msg.__isChatHistory !== false;
    if (!isHistory) return msg;

    const text = extractMessageText(msg.content);
    if (idx === latestIdx) {
      latestPlayerText = text;
      const rollCmd = extractPlayerRollCommand(text);
      if (rollCmd && !triggeredRoll) {
        triggeredRoll = rollDiceForKind(rollCmd.kind, state.turnCount + 1);
      }
      const skipCmd = extractPlayerTimeskipCommand(text);
      if (skipCmd && !triggeredTimeskip) {
        triggeredTimeskip = skipCmd;
      }
    }

    if (config.guardrails.stripRollTagsFromHistory && /\[roll:[^\]]+\]/i.test(text)) {
      return setMessageText(msg, stripPlayerRollTags(text));
    }
    return msg;
  });

  return {
    messages: updated,
    latestPlayerText,
    triggeredRoll,
    triggeredTimeskip,
  };
}

/**
 * Builds a single concise, cache-safe post-history director note.
 * Respects mechanic ownership (`preset` skips injection for that mechanic).
 */
export function buildPostHistoryDirectorBlock(
  state: ChatState,
  config: WeftConfig,
  decisionResult: DecisionPreTurnResult,
  activeRoll: DiceRollEntry | null,
  activeTimeskip: string | null,
): string | null {
  const lines: string[] = [];

  if (config.ownership.sceneClock !== 'preset' && state.scene.location) {
    const clk = state.scene.clock;
    const timeStr = [clk.weekday, clk.day && clk.month ? `${clk.day} ${clk.month}` : '', clk.time24]
      .filter(Boolean)
      .join(', ');
    lines.push(
      `Scene Anchor: ${state.scene.location}${timeStr ? ` | ${timeStr}` : ''}${state.scene.mood ? ` | ${state.scene.mood}` : ''}. Maintain clock continuity.`,
    );
  }

  if (config.ownership.worldState !== 'preset') {
    const activeTimers = state.world.timers.filter((t) => !t.expired && t.remaining > 0);
    if (activeTimers.length > 0) {
      lines.push(
        `Active Timers (count DOWN): ${activeTimers
          .slice(0, 4)
          .map((t) => `${t.label} (${t.remaining} ${t.unit})`)
          .join('; ')}.`,
      );
    }
    const activeSeeds = state.world.seeds.slice(0, 4);
    if (activeSeeds.length > 0) {
      lines.push(
        `Active Seeds (count UP): ${activeSeeds
          .map((s) => `${s.label} (${s.count}${s.max ? `/${s.max}` : ''})`)
          .join('; ')}.`,
      );
    }
  }

  if (config.ownership.dice !== 'preset' && activeRoll) {
    lines.push(
      `Verified Dice Roll: ${activeRoll.kind} rolled ${activeRoll.total} on ${activeRoll.expression} (${activeRoll.outcome}). Honor this outcome directly in prose and emit a matching <Dice> block.`,
    );
  }

  if (config.ownership.timeskip !== 'preset' && activeTimeskip) {
    lines.push(
      `Requested Timeskip: "${activeTimeskip}". Advance the scene clock accurately and include a <Timeskip> summary block.`,
    );
  }

  if (decisionResult.pacingCue) {
    lines.push(`Pacing Cue: ${decisionResult.pacingCue}`);
  }

  for (const mod of decisionResult.activatedModules) {
    lines.push(`Directive [${mod.name}]: ${mod.directive}`);
  }

  if (lines.length === 0) return null;

  return `[WEFT COMPANION DIRECTOR — POST-HISTORY GUIDANCE]\n${lines.join('\n')}\n[/WEFT COMPANION DIRECTOR]`;
}

export function appendPostHistoryDirectorMessage(
  messages: LlmMessageDTO[],
  directorText: string | null,
): LlmMessageDTO[] {
  if (!directorText) return messages;
  return [
    ...messages,
    {
      role: 'system',
      content: directorText,
    },
  ];
}
