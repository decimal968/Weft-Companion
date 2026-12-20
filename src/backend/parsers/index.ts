import type { ParsedTurn } from '../../shared/types';
import { healWeftXml } from './xmlHealer';
import { parseSceneTag } from './sceneParser';
import { parseWorldState } from './worldStateParser';
import { parseRelations } from './relationsParser';
import { parseStatusBlock } from './statusParser';
import { parseChoices } from './choicesParser';
import { parseCodexElements } from './codexParser';
import { parseCommsBlocks } from './commsParser';

export function parseTurnOutput(rawText: string, healUnclosed = true): ParsedTurn {
  const healed = healUnclosed
    ? healWeftXml(rawText)
    : { text: rawText, healed: false, healedTags: [] as string[] };
  const text = healed.text;

  const scene = parseSceneTag(text);
  const ws = parseWorldState(text);
  const relations = parseRelations(text);
  const status = parseStatusBlock(text);
  const choices = parseChoices(text);
  const codex = parseCodexElements(text);
  const comms = parseCommsBlocks(text);

  return {
    healed: healed.healed,
    healedTags: healed.healedTags,
    scene,
    pcFields: ws.pcFields,
    npcs: ws.npcs,
    offscreen: ws.offscreen,
    relations,
    status,
    threads: ws.threads,
    seeds: ws.seeds,
    timers: ws.timers,
    arc: ws.arc,
    phase: ws.phase,
    timeskips: codex.timeskips,
    choices,
    lore: codex.lore,
    items: codex.items,
    notices: codex.notices,
    artifacts: codex.artifacts,
    comms,
    dice: codex.dice,
    chatter: codex.chatter,
  };
}

export * from './xmlHealer';
export * from './sceneParser';
export * from './worldStateParser';
export * from './relationsParser';
export * from './statusParser';
export * from './choicesParser';
export * from './codexParser';
export * from './commsParser';
