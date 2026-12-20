import { parseTagAttributes } from './xmlHealer';

export interface WorldStateParseResult {
  pcFields: Record<string, string>;
  npcs: Array<{ name: string; fields: Record<string, string> }>;
  offscreen: Array<{ name: string; activity: string; bond: number | null; spark: number | null }>;
  threads: string[];
  seeds: Array<{ label: string; count: number; max: number | null; raw: string }>;
  timers: Array<{ label: string; remaining: number; unit: string; raw: string }>;
  arc: string | null;
  phase: string | null;
}

function parseKeyValueLines(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  const lines = block.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim().toLowerCase();
      const val = line.slice(colonIdx + 1).trim();
      if (key && val) {
        out[key] = val;
      }
    }
  }
  return out;
}

function parseNumberOrNull(raw: string | undefined): number | null {
  if (!raw) return null;
  const m = raw.match(/-?\d+/);
  return m ? Number.parseInt(m[0], 10) : null;
}

/**
 * Parses multiline `<World_State>` blocks:
 * `<pc>`, `<npc>`, `<off>Name: activity | bond N | spark N</off>`,
 * `<thread>`, `<seed>` (counting UP), `<timer>` (counting DOWN), `<arc>`, `<phase>`.
 */
export function parseWorldState(text: string): WorldStateParseResult {
  const result: WorldStateParseResult = {
    pcFields: {},
    npcs: [],
    offscreen: [],
    threads: [],
    seeds: [],
    timers: [],
    arc: null,
    phase: null,
  };

  const wsRe = /<World_State[^>]*>([\s\S]*?)<\/World_State>/gi;
  let wsMatch: RegExpExecArray | null;
  while ((wsMatch = wsRe.exec(text)) !== null) {
    const body = wsMatch[1];

    // <pc>...</pc>
    const pcRe = /<pc[^>]*>([\s\S]*?)<\/pc>/gi;
    let pcMatch: RegExpExecArray | null;
    while ((pcMatch = pcRe.exec(body)) !== null) {
      Object.assign(result.pcFields, parseKeyValueLines(pcMatch[1]));
    }

    // <npc name="...">...</npc> or <npc>name: ...\n...</npc>
    const npcRe = /<npc([^>]*)>([\s\S]*?)<\/npc>/gi;
    let npcMatch: RegExpExecArray | null;
    while ((npcMatch = npcRe.exec(body)) !== null) {
      const attrs = parseTagAttributes(npcMatch[1]);
      const fields = parseKeyValueLines(npcMatch[2]);
      const name = attrs.name || attrs.n || fields.name || fields.npc || '';
      if (name) {
        result.npcs.push({ name: name.trim(), fields });
      }
    }

    // <off>Name: activity | bond N | spark N</off>
    const offRe = /<off[^>]*>([\s\S]*?)<\/off>/gi;
    let offMatch: RegExpExecArray | null;
    while ((offMatch = offRe.exec(body)) !== null) {
      const lines = offMatch[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      for (const line of lines) {
        const parts = line.split('|').map((p) => p.trim());
        const head = parts[0] ?? '';
        const colonIdx = head.indexOf(':');
        if (colonIdx <= 0) continue;
        const name = head.slice(0, colonIdx).trim();
        const activity = head.slice(colonIdx + 1).trim();
        let bond: number | null = null;
        let spark: number | null = null;
        for (const p of parts.slice(1)) {
          if (/^bond\b/i.test(p)) bond = parseNumberOrNull(p);
          else if (/^spark\b/i.test(p)) spark = parseNumberOrNull(p);
        }
        if (name) {
          result.offscreen.push({ name, activity, bond, spark });
        }
      }
    }

    // <thread>...</thread>
    const threadRe = /<thread[^>]*>([\s\S]*?)<\/thread>/gi;
    let tMatch: RegExpExecArray | null;
    while ((tMatch = threadRe.exec(body)) !== null) {
      const val = tMatch[1].replace(/\s+/g, ' ').trim();
      if (val) result.threads.push(val);
    }

    // <seed>Label (2/5)</seed> or <seed>Label: 2</seed> (counts UP)
    const seedRe = /<seed[^>]*>([\s\S]*?)<\/seed>/gi;
    let sMatch: RegExpExecArray | null;
    while ((sMatch = seedRe.exec(body)) !== null) {
      const raw = sMatch[1].replace(/\s+/g, ' ').trim();
      if (!raw) continue;
      const fracMatch = raw.match(/^(.*?)\s*(?:\(|\||:|—|-)?\s*(\d+)\s*\/\s*(\d+)\)?$/);
      const countMatch = raw.match(/^(.*?)\s*(?:\||:|—)\s*(\d+)$/);
      if (fracMatch) {
        result.seeds.push({
          label: fracMatch[1].trim(),
          count: Number.parseInt(fracMatch[2], 10),
          max: Number.parseInt(fracMatch[3], 10),
          raw,
        });
      } else if (countMatch) {
        result.seeds.push({
          label: countMatch[1].trim(),
          count: Number.parseInt(countMatch[2], 10),
          max: null,
          raw,
        });
      } else {
        result.seeds.push({ label: raw, count: 1, max: null, raw });
      }
    }

    // <timer>Label: 3 turns</timer> or <timer>Label | 2h</timer> (counts DOWN)
    const timerRe = /<timer[^>]*>([\s\S]*?)<\/timer>/gi;
    let tmMatch: RegExpExecArray | null;
    while ((tmMatch = timerRe.exec(body)) !== null) {
      const raw = tmMatch[1].replace(/\s+/g, ' ').trim();
      if (!raw) continue;
      const m = raw.match(/^(.*?)\s*(?::|\||—|-)\s*(\d+)\s*([a-zA-Z]*)$/);
      if (m) {
        result.timers.push({
          label: m[1].trim(),
          remaining: Number.parseInt(m[2], 10),
          unit: m[3].trim() || 'turns',
          raw,
        });
      } else {
        result.timers.push({
          label: raw,
          remaining: 1,
          unit: 'turns',
          raw,
        });
      }
    }

    // <arc>...</arc> & <phase>...</phase>
    const arcMatch = body.match(/<arc[^>]*>([\s\S]*?)<\/arc>/i);
    if (arcMatch) result.arc = arcMatch[1].replace(/\s+/g, ' ').trim();

    const phaseMatch = body.match(/<phase[^>]*>([\s\S]*?)<\/phase>/i);
    if (phaseMatch) result.phase = phaseMatch[1].replace(/\s+/g, ' ').trim();
  }

  return result;
}
