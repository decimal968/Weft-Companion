// @bun
// src/shared/constants.ts
var FALL_SPEED_MAX_DELTA = {
  realistic: 2,
  slow: 3,
  moderate: 6,
  fast: 10
};
var SEX_PACE_MIN_TURNS = {
  quick: 1,
  normal: 4,
  linger: 6,
  drawn: 10
};
var DICE_MODIFIERS = {
  careful: 2,
  investigate: 1,
  social: 0,
  action: -1,
  direct: -2,
  wild: -3
};
var DICE_DC = 12;
var STATE_CAPS = { items: 200, lore: 200, props: 60, timers: 60, timeskips: 20, decisionLog: 16 };
var REPLY_LENGTH_WORD_CAPS = {
  brief: 150,
  short: 250,
  medium: 420,
  long: 650
};
var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var MONTH_DAYS = {
  Jan: 31,
  Feb: 28,
  Mar: 31,
  Apr: 30,
  May: 31,
  Jun: 30,
  Jul: 31,
  Aug: 31,
  Sep: 30,
  Oct: 31,
  Nov: 30,
  Dec: 31
};
var NPC_COLOR_POOL = [
  "#e06c75",
  "#61afef",
  "#e5c07b",
  "#98c379",
  "#c678dd",
  "#56b6c2",
  "#d19a66",
  "#f08a9d",
  "#7ec8e3",
  "#b8a9f5"
];
var ANTI_SLOP_PATTERNS = [
  { label: "contrastive-negation", strictOnly: true, regex: /\bnot\s+[a-z]+(?:\s+[a-z]+){0,3},\s*(?:but|just|only)\s+[a-z]+/i },
  { label: "ozone-cliche", regex: /\b(?:smell|scent)\s+of\s+ozone\b/i },
  { label: "breath-didnt-know", regex: /\bbreath\s+(?:he|she|they|you)\s+didn['\u2019]t\s+(?:know|realize)\b/i },
  { label: "shiver-spine", regex: /\bsends?\s+a\s+shiver\s+down\b/i },
  { label: "testament-to", regex: /\ba\s+testament\s+to\b/i },
  { label: "unspoken-understanding", regex: /\bunspoken\s+(?:understanding|agreement|promise)\b/i },
  { label: "electricity-air", regex: /\belectricity\s+(?:crackl|hum|arc)/i },
  { label: "ministry-of-cliche", regex: /\b(?:moth\s+to\s+a\s+flame|cat\s+that\s+got\s+the\s+cream|predatory\s+grin)\b/i }
];
var DEFAULT_WEFT_VARS = {
  content_mode: "explicit",
  card_theme: "crimson",
  bubble_style: "card",
  pace: "slow",
  reply_length: "short",
  paragraph_cap: 3,
  fall_speed: "slow",
  intimacy_gate: "earned",
  sex_pace: "linger",
  surprise_chance: 0.35,
  dice_mode: "off",
  interrupt_rate: "normal",
  backbone: "strong",
  address_culture: "auto",
  language: "english",
  system_mode: "off",
  anti_slop: "strict"
};
var DEFAULT_CONFIG = {
  enabled: true,
  decisionConnectionId: "",
  decisionModel: "",
  defaultsSaved: false,
  features: {
    preTurnDirector: true,
    dynamicModuleRouter: true,
    slowBurnGatekeeper: true,
    surpriseRoller: true,
    diceArbiter: true,
    postTurnStateEngine: true,
    semanticAuditor: true,
    clockValidator: true,
    xmlAutoHealer: true,
    slopTelemetry: true
  },
  surpriseSources: {
    anatomy: true,
    powers: true,
    personality: true,
    initiative: true,
    setting: true,
    mishap: true
  },
  thresholds: {
    ooc: 0.75,
    moduleRoute: 0.65,
    intimacyGate: 0.7,
    diceTrigger: 0.7,
    timerTrigger: 0.72,
    interruptTrigger: 0.72,
    milestone: 0.78,
    auditFlag: 0.8
  },
  intimacyThresholds: {
    minBond: 45,
    minSpark: 40
  },
  defaultWeftVars: { ...DEFAULT_WEFT_VARS }
};

// src/backend/deterministic.ts
var uidSeq = 0;
function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${(uidSeq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}
function pickNpcColor(name) {
  let hash = 0;
  for (let i = 0;i < name.length; i++) {
    hash = hash * 31 + name.charCodeAt(i) >>> 0;
  }
  return NPC_COLOR_POOL[hash % NPC_COLOR_POOL.length];
}
function mkClock(weekday, day, month, hour, minute) {
  return {
    weekday,
    day,
    month,
    hour,
    minute,
    raw: `${weekday}, ${day} ${month}, ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
  };
}
function parseSceneClock(text) {
  const block = text.match(/<scene\b[^>]*>([\s\S]*?)<\/scene>/i)?.[1] ?? text.match(/<World_State\b[^>]*>([\s\S]*?)<\/World_State>/i)?.[1];
  if (!block)
    return null;
  const m = block.match(/\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\s+(\d{1,2})(?:st|nd|rd|th)?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,?\s+(\d{1,2}):(\d{2})\b/i);
  if (!m)
    return null;
  const weekday = WEEKDAYS.find((w) => w.toLowerCase() === m[1].toLowerCase()) ?? m[1];
  const day = Number(m[2]);
  const month = MONTHS.find((mo) => mo.toLowerCase() === m[3].slice(0, 3).toLowerCase()) ?? m[3];
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  if (hour > 23 || minute > 59 || day < 1 || day > 31)
    return null;
  return mkClock(weekday, day, month, hour, minute);
}
function advanceClock(clock, deltaMinutes) {
  const totalMins = clock.hour * 60 + clock.minute + Math.round(deltaMinutes);
  const dayShift = Math.floor(totalMins / 1440);
  const remMins = (totalMins % 1440 + 1440) % 1440;
  const hour = Math.floor(remMins / 60);
  const minute = remMins % 60;
  let day = clock.day + dayShift;
  let monthIdx = MONTHS.indexOf(clock.month);
  if (monthIdx < 0)
    monthIdx = 0;
  while (day > (MONTH_DAYS[MONTHS[monthIdx]] ?? 30)) {
    day -= MONTH_DAYS[MONTHS[monthIdx]] ?? 30;
    monthIdx = (monthIdx + 1) % 12;
  }
  while (day < 1) {
    monthIdx = (monthIdx + 11) % 12;
    day += MONTH_DAYS[MONTHS[monthIdx]] ?? 30;
  }
  const wdIdx = WEEKDAYS.indexOf(clock.weekday);
  const nextWeekday = WEEKDAYS[(((wdIdx >= 0 ? wdIdx : 0) + dayShift) % 7 + 7) % 7];
  return mkClock(nextWeekday, day, MONTHS[monthIdx], hour, minute);
}
function dayOrdinal(c) {
  let ord = c.day;
  for (const mo of MONTHS) {
    if (mo === c.month)
      break;
    ord += MONTH_DAYS[mo];
  }
  return ord;
}
function dayDiff(prev, next) {
  let d = dayOrdinal(next) - dayOrdinal(prev);
  if (d < -183)
    d += 365;
  return d;
}
function validateClockProgression(prev, next) {
  if (!next)
    return { resolved: prev };
  if (!prev)
    return { resolved: next };
  const d = dayDiff(prev, next);
  if (d === 0 && prev.hour >= 21 && next.hour <= 5) {
    const fixed = advanceClock({ ...prev, hour: 0, minute: 0 }, 1440 + next.hour * 60 + next.minute);
    return {
      resolved: fixed,
      autoCorrected: true,
      warning: `Midnight rollover fix: ${next.raw} -> ${fixed.raw}`
    };
  }
  const prevWd = WEEKDAYS.indexOf(prev.weekday);
  if (prevWd >= 0 && d >= 0 && d <= 14) {
    const expected = WEEKDAYS[(prevWd + d) % 7];
    if (expected !== next.weekday) {
      const fixed = mkClock(expected, next.day, next.month, next.hour, next.minute);
      return {
        resolved: fixed,
        autoCorrected: true,
        warning: `Weekday mismatch fix: ${next.weekday} -> ${expected}`
      };
    }
  }
  return { resolved: next };
}
var WORD_NUM = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twelve: 12,
  half: 0.5,
  "half a": 0.5,
  "half an": 0.5
};
var DURATION_RE = /\b(\d+(?:\.\d+)?|half\s+an?|half|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s*-?\s*(minutes?|mins?|hours?|hrs?|days?|weeks?)\b/gi;
var TIME_OF_DAY = [
  [/morning/i, 8],
  [/noon|midday/i, 12],
  [/afternoon/i, 15],
  [/evening/i, 19],
  [/night/i, 22]
];
function minutesUntilNext(clock, hour) {
  const now = clock.hour * 60 + clock.minute;
  const target = hour * 60;
  return target > now ? target - now : target + 1440 - now;
}
function parseSpanMinutes(span, clock) {
  let total = 0;
  let hit = false;
  for (const m of span.matchAll(DURATION_RE)) {
    const key = m[1].toLowerCase().replace(/\s+/g, " ");
    const qty = WORD_NUM[key] ?? Number(key);
    if (!Number.isFinite(qty))
      continue;
    const u = m[2].toLowerCase();
    const per = u.startsWith("m") ? 1 : u.startsWith("h") ? 60 : u.startsWith("d") ? 1440 : 10080;
    total += qty * per;
    hit = true;
  }
  if (hit)
    return total;
  const todHour = TIME_OF_DAY.find(([rx]) => rx.test(span))?.[1];
  const wd = span.match(new RegExp(`\\b(${WEEKDAYS.join("|")})\\b`, "i"))?.[1];
  if (wd) {
    const target = WEEKDAYS.findIndex((w) => w.toLowerCase() === wd.toLowerCase());
    const cur = Math.max(0, WEEKDAYS.indexOf(clock.weekday));
    let days = (target - cur + 7) % 7;
    if (days === 0)
      days = 7;
    return days * 1440 + (todHour ?? 8) * 60 - (clock.hour * 60 + clock.minute);
  }
  if (/overnight/i.test(span))
    return minutesUntilNext(clock, 7);
  if (/tonight|this\s+evening/i.test(span))
    return minutesUntilNext(clock, todHour ?? 21);
  if (todHour !== undefined)
    return minutesUntilNext(clock, todHour);
  return null;
}
function parseTimeskipCommand(userMessage, currentClock) {
  const m = userMessage.match(/\[Skip:\s*([^|\]]+?)(?:\s*\|\s*([^\]]+))?\]/i);
  if (!m)
    return null;
  const span = m[1].trim();
  const activity = (m[2] ?? "").trim();
  if (!currentClock)
    return { span, activity, expectedClock: null };
  const mins = parseSpanMinutes(span, currentClock);
  return { span, activity, expectedClock: mins === null ? null : advanceClock(currentClock, mins) };
}
function healWeftXml(content) {
  let out = content;
  const healedTags = [];
  const pairedTags = ["scene", "choices", "prop", "World_State", "Relations", "Timeskip", "Status", "NPC_Inner_Chatter"];
  for (const tag of pairedTags) {
    const openRegex = new RegExp(`<${tag}\\b[^>]*>`, "gi");
    const closeRegex = new RegExp(`</${tag}>`, "gi");
    const opens = (out.match(openRegex) ?? []).filter((t) => !t.endsWith("/>")).length;
    const closes = (out.match(closeRegex) ?? []).length;
    for (let i = 0;i < opens - closes; i++) {
      out += `
</${tag}>`;
      healedTags.push(tag);
    }
  }
  return { text: out, healedTags };
}
function extractRollTag(text) {
  const m = /\[roll\s*:\s*([a-z_]+)\s*\]/i.exec(text);
  return m ? m[1].toLowerCase() : null;
}
function stripRollTags(text) {
  if (!/\[roll\s*:/i.test(text))
    return text;
  return text.replace(/\s*\[roll\s*:\s*[a-z_]+\s*\]/gi, "").trim();
}
function normChoiceText(s) {
  return s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function matchTappedChoice(text, choices) {
  const n = normChoiceText(text);
  if (!n)
    return null;
  return choices.find((c) => normChoiceText(c.text) === n) ?? null;
}
function resolveRoll(kind, rng = Math.random) {
  const modifier = DICE_MODIFIERS[kind] ?? 0;
  const roll = Math.floor(rng() * 20) + 1;
  const total = roll + modifier;
  const outcome = roll === 20 ? "CRITICAL SUCCESS" : roll === 1 ? "CRITICAL FAILURE" : total >= DICE_DC ? "SUCCESS" : "FAILURE";
  const sign = modifier >= 0 ? "+" : "";
  return {
    kind,
    modifier,
    roll,
    total,
    outcome,
    summary: `${kind} (${sign}${modifier}): 1d20=${roll} \u2192 ${total} vs DC ${DICE_DC} (${outcome})`
  };
}
function parseCyoaChoices(content) {
  const block = content.match(/<choices\b[^>]*>([\s\S]*?)<\/choices>/i)?.[1];
  if (!block)
    return [];
  const choices = [];
  const cRegex = /<c\b([^>]*)>([\s\S]*?)<\/c>/gi;
  let m;
  let idx = 1;
  while ((m = cRegex.exec(block)) !== null) {
    const attrs = m[1] ?? "";
    const kind = (attrs.match(/\bk="([^"]+)"/i)?.[1] ?? "social").toLowerCase();
    const heat = Number(attrs.match(/\bh="(\d+)"/i)?.[1] ?? 1);
    const parts = m[2].split("||").map((s) => s.trim());
    choices.push({
      index: idx++,
      kind,
      heat: Math.max(1, Math.min(3, heat || 1)),
      text: parts[0] ?? "",
      stakes: parts[1] ?? "",
      requirement: parts[2] ?? "",
      modifier: DICE_MODIFIERS[kind] ?? 0
    });
  }
  return choices;
}
function parseStatusWindow(content, turn) {
  const block = content.match(/<Status\b[^>]*>([\s\S]*?)<\/Status>/i)?.[1];
  if (!block)
    return null;
  const grab = (tag) => block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"))?.[1]?.trim();
  const grabAll = (tag) => {
    const out = [];
    const rx = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "gi");
    let m;
    while ((m = rx.exec(block)) !== null) {
      const val = m[1].replace(/<[^>]+>/g, "").trim();
      if (val)
        out.push(val);
    }
    return out;
  };
  const stats = {};
  const statRx = /\b(STR|DEX|CON|INT|WIS|CHA|AGI|VIT|PER|LCK|END)\s*[:=]\s*(\d+)/gi;
  let sm;
  while ((sm = statRx.exec(block)) !== null) {
    stats[sm[1].toUpperCase()] = Number(sm[2]);
  }
  const ptsRaw = grab("pts") ?? block.match(/\b(?:unspent|points|pts)\s*[:=]\s*(\d+)/i)?.[1] ?? "0";
  const points = Number(ptsRaw.match(/\d+/)?.[0] ?? 0);
  return {
    hp: block.match(/\bHP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    mp: block.match(/\bMP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    sp: block.match(/\bSP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    xp: block.match(/\bXP\s*[:=]\s*([^\n|<]+)/i)?.[1]?.trim(),
    points,
    stats,
    gear: [...grabAll("wpn"), ...grabAll("arm"), ...grabAll("acc")],
    skills: grabAll("skl"),
    effects: grabAll("fx"),
    quests: grabAll("quests"),
    cash: grab("cash"),
    updatedTurn: turn
  };
}
function scrapeWeftTags(content, state) {
  const turn = state.turnCount;
  const itemRegex = /<item\s+k="(got|found|clue|lost)"[^>]*>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRegex.exec(content)) !== null) {
    const kind = m[1].toLowerCase();
    const text = m[2].replace(/<[^>]+>/g, "").trim();
    if (text && !state.items.some((it) => it.kind === kind && it.text === text)) {
      state.items.unshift({ id: uid("item"), kind, text, turn });
    }
  }
  const loreRegex = /<lore\s+term="([^"]+)"[^>]*>([\s\S]*?)<\/lore>/gi;
  while ((m = loreRegex.exec(content)) !== null) {
    const term = m[1].trim();
    const definition = m[2].replace(/<[^>]+>/g, "").trim();
    if (term) {
      const existing = state.lore.find((l) => l.term.toLowerCase() === term.toLowerCase());
      if (existing) {
        if (definition)
          existing.definition = definition;
        existing.turn = turn;
      } else {
        state.lore.unshift({ term, definition, turn });
      }
    }
  }
  const docRegex = /\[(DOCUMENT|RECORD|TRANSCRIPT|LETTER|LOG|ARCHIVE|CLIPPING|ANNOTATION)\]([\s\S]*?)(?:\[\/\1\]|(?=\n\n<|\n\n\[|$))/gi;
  while ((m = docRegex.exec(content)) !== null) {
    const tag = m[1].toUpperCase();
    const body = m[2].trim();
    if (body.length >= 12 && !state.props.some((p) => p.content === body)) {
      const firstLine = body.split(`
`)[0].slice(0, 60).trim();
      const entry = { id: uid("prop"), tag, title: firstLine || tag, content: body, turn };
      state.props.unshift(entry);
    }
  }
  const relRegex = /<rp\s+n="([^"]+)"[^>]*>([\s\S]*?)<\/rp>/gi;
  while ((m = relRegex.exec(content)) !== null) {
    const name = m[1].trim();
    const inner = m[2];
    const role = inner.match(/<rr>([\s\S]*?)<\/rr>/i)?.[1]?.trim();
    const address = inner.match(/<ra>([\s\S]*?)<\/ra>/i)?.[1]?.trim();
    if (!state.npcs[name]) {
      state.npcs[name] = {
        name,
        role: role ?? "Cast",
        address: address ?? name,
        mood: "Neutral",
        want: "",
        bond: 20,
        spark: 10,
        heat: 0,
        color: pickNpcColor(name),
        present: true,
        lastUpdatedTurn: turn
      };
    } else {
      if (role)
        state.npcs[name].role = role;
      if (address)
        state.npcs[name].address = address;
      state.npcs[name].lastUpdatedTurn = turn;
    }
  }
  const npcTagRx = /<(npc|off)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  while ((m = npcTagRx.exec(content)) !== null) {
    const isPresent = m[1].toLowerCase() === "npc";
    const attrs = m[2] ?? "";
    const inner = m[3] ?? "";
    const name = (attrs.match(/\b(?:n|name)="([^"]+)"/i)?.[1] ?? inner.match(/^([^|\n:]{2,32})/)?.[1] ?? "").trim();
    if (!name)
      continue;
    const bond = inner.match(/\bbond\s*[:=]\s*(\d+)/i)?.[1];
    const spark = inner.match(/\bspark\s*[:=]\s*(\d+)/i)?.[1];
    const heat = inner.match(/\bheat\s*[:=]\s*(\d+)/i)?.[1];
    const mood = inner.match(/\bmood\s*[:=]\s*([^|\n<]+)/i)?.[1]?.trim();
    const want = inner.match(/\bwant\s*[:=]\s*([^|\n<]+)/i)?.[1]?.trim();
    const secret = inner.match(/\bsecret\s*[:=]\s*([^|\n<]+)/i)?.[1]?.trim();
    if (!state.npcs[name]) {
      state.npcs[name] = {
        name,
        role: "Cast",
        address: name,
        mood: mood ?? "Neutral",
        want: want ?? "",
        secret,
        bond: bond ? clampMeter(Number(bond)) : 20,
        spark: spark ? clampMeter(Number(spark)) : 10,
        heat: heat ? clampMeter(Number(heat)) : 0,
        color: pickNpcColor(name),
        present: isPresent,
        lastUpdatedTurn: turn
      };
    } else {
      state.npcs[name].present = isPresent;
      if (bond)
        state.npcs[name].bond = clampMeter(Number(bond));
      if (spark)
        state.npcs[name].spark = clampMeter(Number(spark));
      if (heat)
        state.npcs[name].heat = clampMeter(Number(heat));
      if (mood)
        state.npcs[name].mood = mood;
      if (want)
        state.npcs[name].want = want;
      if (secret)
        state.npcs[name].secret = secret;
      state.npcs[name].lastUpdatedTurn = turn;
    }
  }
  const tsBlock = content.match(/<Timeskip\b[^>]*>([\s\S]*?)<\/Timeskip>/i)?.[1];
  if (tsBlock) {
    const fr = tsBlock.match(/<fr>([\s\S]*?)<\/fr>/i)?.[1]?.trim() ?? "";
    const len = tsBlock.match(/<len>([\s\S]*?)<\/len>/i)?.[1]?.trim() ?? "";
    const to = tsBlock.match(/<to>([\s\S]*?)<\/to>/i)?.[1]?.trim() ?? "";
    const ev = tsBlock.match(/<ev>([\s\S]*?)<\/ev>/i)?.[1]?.trim() ?? "";
    const chg = tsBlock.match(/<chg>([\s\S]*?)<\/chg>/i)?.[1]?.trim() ?? "";
    const summary = [ev, chg].filter(Boolean).join(" \xB7 ");
    if (len || to || summary) {
      state.timeskips.unshift({ id: uid("ts"), from: fr, length: len, to, summary, turn });
    }
  }
  const place = content.match(/<place>([\s\S]*?)<\/place>/i)?.[1]?.trim();
  if (place)
    state.place = place;
  const weather = content.match(/<weather>([\s\S]*?)<\/weather>/i)?.[1]?.trim();
  if (weather)
    state.weather = weather;
  for (const kind of ["timer", "seed", "thread"]) {
    const tagRegex = new RegExp(`<${kind}\\b[^>]*>([\\s\\S]*?)</${kind}>`, "gi");
    while ((m = tagRegex.exec(content)) !== null) {
      const label = m[1].replace(/<[^>]+>/g, "").trim();
      if (label && !state.timers.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
        state.timers.unshift({ id: uid(kind), label, kind, resolved: false, createdAtTurn: turn });
      }
    }
  }
  const parsedChoices = parseCyoaChoices(content);
  if (parsedChoices.length > 0)
    state.lastChoices = parsedChoices;
  const parsedStatus = parseStatusWindow(content, turn);
  if (parsedStatus)
    state.statusWindow = parsedStatus;
}
var PROSE_STRIP_BLOCKS = "World_State|Relations|choices|Status|NPC_Inner_Chatter|Timeskip|scene|prop|item|lore|think|thinking|details";
function extractProse(content) {
  return content.replace(new RegExp(`<(${PROSE_STRIP_BLOCKS})\\b[^>]*>[\\s\\S]*?<\\/\\1>`, "gi"), "").replace(/<(place|weather|timer|seed|thread)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, "").trim();
}
function detectEnding(prose) {
  const last = prose.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean).pop();
  if (!last)
    return null;
  if (/\?[*_~`"'\u201D\u2019)\]\s]*$/.test(last))
    return "question_or_offer";
  if (/["\u201D]$/.test(last))
    return "dialogue";
  return "action_beat";
}
function computeTelemetry(content, state, messageId, clockWarning) {
  const proseOnly = extractProse(healWeftXml(content).text);
  const words = proseOnly ? proseOnly.split(/\s+/).filter(Boolean).length : 0;
  const paragraphs = proseOnly ? proseOnly.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
  const wordCap = REPLY_LENGTH_WORD_CAPS[state.weftVars.reply_length] ?? 250;
  const paragraphCap = state.weftVars.paragraph_cap ?? 3;
  const slopHits = [];
  const level = state.weftVars.anti_slop;
  if (level !== "off") {
    for (const { label, regex, strictOnly } of ANTI_SLOP_PATTERNS) {
      if (strictOnly && level !== "strict")
        continue;
      if (regex.test(proseOnly))
        slopHits.push(label);
    }
  }
  const auditFlags = [];
  if (clockWarning) {
    auditFlags.push({
      code: "clock_drift",
      label: "Clock Rollover Fixed",
      confidence: 1,
      detail: clockWarning
    });
  }
  if (words > Math.round(wordCap * 1.25)) {
    state.consecutiveLengthOvershoots += 1;
    auditFlags.push({
      code: "length_overshoot",
      label: `Over Length (${words}w / ${wordCap}w)`,
      confidence: 1,
      detail: `Reply had ${words} words across ${paragraphs} paragraphs.`
    });
  } else {
    state.consecutiveLengthOvershoots = 0;
  }
  return {
    turn: state.turnCount,
    messageId,
    words,
    paragraphs,
    wordCap,
    paragraphCap,
    slopHits,
    clockWarning,
    auditFlags
  };
}
function computeClampedMeterDelta(rawScore, fallSpeed, isMilestone) {
  const maxStep = FALL_SPEED_MAX_DELTA[fallSpeed] ?? 3;
  const centered = rawScore - 1;
  if (Math.abs(centered) < 0.35)
    return 0;
  let scaled;
  if (centered < 0) {
    scaled = -Math.max(1, Math.round(Math.abs(centered) * (maxStep * 0.6)));
  } else {
    const normalized = Math.min(1, centered / 3);
    scaled = Math.max(1, Math.round(normalized * maxStep));
  }
  if (isMilestone && scaled > 0) {
    scaled = Math.min(maxStep * 3, scaled * 3);
  } else if (scaled > maxStep) {
    scaled = maxStep;
  }
  return scaled;
}
function clampMeter(val) {
  return Math.max(0, Math.min(100, Math.round(val)));
}

// src/backend/decisions.ts
function hasDecisionsSupport(spindle2) {
  const cap = spindle2.host?.capabilities?.["decisions-v1"];
  return Boolean(spindle2.decisions?.evaluate) && (cap === undefined || cap >= 1);
}
function readNoulProb(result, key) {
  const ans = result?.answers?.[key];
  if (typeof ans === "number")
    return ans;
  if (ans && typeof ans === "object") {
    const a = ans;
    if (typeof a.probability === "number")
      return a.probability;
    if (typeof a.confidence === "number" && a.value === true)
      return a.confidence;
    if (typeof a.value === "boolean")
      return a.value ? 1 : 0;
  }
  return 0;
}
function readChoice(result, key) {
  const ans = result?.answers?.[key];
  if (typeof ans === "string")
    return { choice: ans, confidence: 1 };
  if (ans && typeof ans === "object") {
    const a = ans;
    const choice = a.choice ?? a.value ?? "";
    const prob = choice && a.probabilities ? a.probabilities[choice] : undefined;
    const confidence = typeof a.confidence === "number" ? a.confidence : typeof prob === "number" ? prob : choice ? 1 : 0;
    return { choice, confidence };
  }
  return { choice: "", confidence: 0 };
}
function readScore(result, key) {
  const ans = result?.answers?.[key];
  if (typeof ans === "number")
    return ans;
  if (ans && typeof ans === "object") {
    const a = ans;
    if (typeof a.score === "number")
      return a.score;
    if (typeof a.value === "number")
      return a.value;
  }
  return 1;
}
function buildPreTurnQuestions() {
  return {
    is_ooc: {
      type: "noul",
      instructions: "Is the user message purely out-of-character (OOC) instructions or meta discussion?"
    },
    scene_mode: {
      type: "choice",
      instructions: "Select the primary scene type for the upcoming reply.",
      criteria: {
        dialogue: "In-person conversation or quiet character beat.",
        action: "Physical risk, conflict, investigation, or tense action.",
        intimate: "Explicit or escalating romantic/sexual intimacy.",
        phone_text: "Texting, messaging apps, or reading/sending phone messages.",
        social_media: "Posting, browsing, or reacting on social media or livestreams.",
        document: "Reading or inspecting a letter, record, log, archive, or clipping."
      }
    },
    needs_prop: {
      type: "noul",
      instructions: "Would a visual prop or physical item/clue card meaningfully enhance this beat?"
    },
    pushing_intimacy: {
      type: "noul",
      instructions: "Is the user actively initiating or escalating toward sexual intimacy right now?"
    },
    fire_timer_or_seed: {
      type: "noul",
      instructions: "Has enough in-scene time or tension passed to trigger a pending offscreen timer or seed now?"
    },
    motivated_interrupt: {
      type: "noul",
      instructions: "Would an NPC interruption or arrival feel naturally motivated right now?"
    },
    surprise_source: {
      type: "choice",
      instructions: "If an intimate surprise beat fires, which Weft source fits the current scene best?",
      criteria: {
        anatomy: "Unexpected physical sensitivity or bodily reaction.",
        powers: "Setting-specific ability or supernatural quirk.",
        personality: "Sudden character-true shift in demeanor or vulnerability.",
        initiative: "Partner unexpectedly takes the lead or flips dynamics.",
        setting: "Environmental detail, sound, or interruption risk.",
        mishap: "Awkward, grounded, human fumble or timing slip."
      }
    }
  };
}
function buildPostTurnQuestions(presentNpcNames = []) {
  const questions = {
    bond_shift: {
      type: "score",
      instructions: "How much did genuine trust, closeness, or emotional bond shift in this exchange?",
      criteria: [
        "Damaged trust or emotional pullback",
        "No meaningful change",
        "Subtle warmth or small moment of understanding",
        "Clear emotional opening or vulnerability",
        "Major turning point or breakthrough"
      ]
    },
    spark_shift: {
      type: "score",
      instructions: "How much did romantic tension, longing, or attraction shift?",
      criteria: [
        "Tension cooled or deflected",
        "Neutral / platonic beat",
        "Faint charged moment or lingering glance",
        "Undeniable romantic pull or subtext",
        "Electric romantic escalation"
      ]
    },
    heat_shift: {
      type: "score",
      instructions: "How much did physical desire or sensual intensity shift?",
      criteria: [
        "Physical distance or cooldown",
        "Non-physical beat",
        "Light touch or physical awareness",
        "Charged physical closeness",
        "Intense explicit/physical escalation"
      ]
    },
    is_milestone: {
      type: "noul",
      instructions: "Was this a rare, genuine relationship milestone warranting up to a 3x progression multiplier?"
    },
    ending_type: {
      type: "choice",
      instructions: "How did the assistant reply end?",
      criteria: {
        question_or_offer: "Ended with a question, prompt, or offer to the user.",
        action_beat: "Ended on a physical action or movement.",
        dialogue: "Ended on a spoken line (non-question).",
        atmosphere: "Ended on sensory detail, silence, or internal impression."
      }
    },
    story_arc: {
      type: "choice",
      instructions: "Current narrative arc stage.",
      criteria: {
        setup: "Establishing people, place and wants; low stakes.",
        escalation: "Tension, attraction or stakes are rising.",
        complication: "A new obstacle, secret or reversal has disrupted the direction.",
        crisis: "Peak confrontation or decision point.",
        resolution: "Aftermath; consequences settling, emotional landing."
      }
    },
    audit_godmode: {
      type: "noul",
      instructions: "Did the assistant speak, act, think, or decide on behalf of the user character?"
    },
    audit_omniscience: {
      type: "noul",
      instructions: "Did an NPC react to private thoughts or offscreen facts they could not know?"
    },
    audit_address_slip: {
      type: "noul",
      instructions: "Did any NPC use a form of address that contradicts relationsMap?"
    },
    audit_backbone_fold: {
      type: "noul",
      instructions: "Did a character with strong/unyielding backbone fold or forgive implausibly fast?"
    }
  };
  if (presentNpcNames.length > 1) {
    const criteria = { none: "No single character; background or group beat." };
    for (const name of presentNpcNames)
      criteria[name] = `The exchange was mainly between the user and ${name}.`;
    questions.focus_npc = {
      type: "choice",
      instructions: "Which character did the relationship shift in this exchange mainly involve?",
      criteria
    };
  }
  return questions;
}
async function runDecisionBatch(spindle2, config, statePayload, questions, signal, timeoutMs = 15000) {
  if (!hasDecisionsSupport(spindle2))
    return null;
  const ctrl = new AbortController;
  const onOuterAbort = () => ctrl.abort();
  if (signal) {
    if (signal.aborted)
      return null;
    signal.addEventListener("abort", onOuterAbort, { once: true });
  }
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => {
      ctrl.abort();
      resolve(null);
    }, timeoutMs);
  });
  try {
    const call = spindle2.decisions.evaluate({
      state: statePayload,
      questions,
      ...config.decisionConnectionId ? { connection_id: config.decisionConnectionId } : {},
      ...config.decisionModel ? { model: config.decisionModel } : {},
      signal: ctrl.signal
    });
    call.catch(() => {});
    const res = await Promise.race([call, timeout]);
    if (res === null)
      spindle2.log.warn(`[Weft Companion] Decision evaluation timed out after ${timeoutMs}ms; continuing deterministically.`);
    return res;
  } catch (err) {
    spindle2.log.warn("[Weft Companion] Decision evaluation skipped:", err);
    return null;
  } finally {
    if (timer)
      clearTimeout(timer);
    signal?.removeEventListener("abort", onOuterAbort);
  }
}
async function testDecision(spindle2, config) {
  if (!hasDecisionsSupport(spindle2)) {
    return { ok: false, supported: false, ms: 0, error: 'This Lumiverse build exposes no Decisions API (or the "decisions" permission was not granted).' };
  }
  const t0 = Date.now();
  let timer;
  try {
    const call = spindle2.decisions.evaluate({
      state: { message: "connection test" },
      questions: { is_test: { type: "noul", instructions: "This is a connection test. Answer true." } },
      ...config.decisionConnectionId ? { connection_id: config.decisionConnectionId } : {},
      ...config.decisionModel ? { model: config.decisionModel } : {}
    });
    call.catch(() => {});
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Timed out after 20s")), 20000);
    });
    const res = await Promise.race([call, timeout]);
    return { ok: true, supported: true, ms: Date.now() - t0, model: res?.model };
  } catch (err) {
    return { ok: false, supported: true, ms: Date.now() - t0, error: String(err?.message ?? err) };
  } finally {
    if (timer)
      clearTimeout(timer);
  }
}
function buildCompactDecisionContext(state) {
  return {
    clock: state.clock?.raw ?? null,
    place: state.place,
    arc: state.arc,
    phase: state.phase,
    intimacyTurnCount: state.intimacyTurnCount,
    recentEndings: state.recentEndings.slice(-4),
    activeNpcs: Object.values(state.npcs).filter((n) => n.present).slice(0, 6).map((n) => ({
      name: n.name,
      role: n.role,
      address: n.address,
      bond: n.bond,
      spark: n.spark,
      heat: n.heat
    })),
    activeTimers: state.timers.filter((t) => !t.resolved).slice(0, 6).map((t) => ({ kind: t.kind, label: t.label })),
    settings: {
      intimacy_gate: state.weftVars.intimacy_gate,
      sex_pace: state.weftVars.sex_pace,
      dice_mode: state.weftVars.dice_mode,
      interrupt_rate: state.weftVars.interrupt_rate,
      backbone: state.weftVars.backbone,
      fall_speed: state.weftVars.fall_speed
    }
  };
}

// src/backend/postTurn.ts
var SNAPSHOT_KEYS = [
  "turnCount",
  "intimacyTurnCount",
  "consecutiveLengthOvershoots",
  "clock",
  "place",
  "weather",
  "arc",
  "phase",
  "recentEndings",
  "npcs",
  "timers",
  "timeskips",
  "items",
  "lore",
  "props",
  "lastChoices",
  "statusWindow",
  "lastTelemetry"
];
function takeSnapshot(state) {
  const slice = {};
  for (const k of SNAPSHOT_KEYS)
    slice[k] = state[k];
  return JSON.stringify(slice);
}
function restoreSnapshot(state, data) {
  Object.assign(state, JSON.parse(data));
}
var postSeq = new Map;
async function handlePostTurn(spindle2, store, payload) {
  await store.ready;
  const config = store.getConfig();
  if (!config.enabled)
    return;
  const content = payload.content ?? "";
  if (!content.trim())
    return;
  const chatId = payload.chatId ?? "default";
  const state = await store.getChatState(chatId);
  const mySeq = (postSeq.get(chatId) ?? 0) + 1;
  postSeq.set(chatId, mySeq);
  if (payload.messageId && state.turnSnapshot?.messageId === payload.messageId) {
    restoreSnapshot(state, state.turnSnapshot.data);
  }
  state.turnSnapshot = payload.messageId ? { messageId: payload.messageId, data: takeSnapshot(state) } : undefined;
  state.turnCount += 1;
  const healed = healWeftXml(content).text;
  let clockWarning;
  if (config.features.clockValidator) {
    const parsedClock = parseSceneClock(healed);
    const check = validateClockProgression(state.clock, parsedClock);
    state.clock = check.resolved;
    clockWarning = check.warning;
  }
  scrapeWeftTags(healed, state);
  const telemetry = computeTelemetry(content, state, payload.messageId, clockWarning);
  state.lastTelemetry = telemetry;
  const detectedEnding = detectEnding(extractProse(healed));
  if (detectedEnding)
    state.recentEndings = [...state.recentEndings.slice(-7), detectedEnding];
  await store.saveChatState(state);
  spindle2.sendToFrontend({ type: "state_updated", chatId, state }, payload.userId);
  if (!config.features.postTurnStateEngine && !config.features.semanticAuditor)
    return;
  const presentNpcs = Object.values(state.npcs).filter((n) => n.present).slice(0, 6);
  const relationsMap = {};
  for (const npc of Object.values(state.npcs)) {
    relationsMap[npc.name] = `${npc.role} (address: ${npc.address})`;
  }
  const post = await runDecisionBatch(spindle2, config, {
    userMessage: payload.userMessage ?? "",
    assistantReply: content.slice(0, 3500),
    relationsMap,
    ...buildCompactDecisionContext(state)
  }, buildPostTurnQuestions(presentNpcs.map((n) => n.name)), undefined, 30000);
  if (!post)
    return;
  if (postSeq.get(chatId) !== mySeq)
    return;
  let meterDeltas;
  if (config.features.postTurnStateEngine) {
    const isMilestone = readNoulProb(post, "is_milestone") >= config.thresholds.milestone;
    const dBond = computeClampedMeterDelta(readScore(post, "bond_shift"), state.weftVars.fall_speed, isMilestone);
    const dSpark = computeClampedMeterDelta(readScore(post, "spark_shift"), state.weftVars.fall_speed, isMilestone);
    const dHeat = computeClampedMeterDelta(readScore(post, "heat_shift"), state.weftVars.fall_speed, isMilestone);
    let targets = presentNpcs;
    let focusName;
    if (presentNpcs.length > 1) {
      const focus = readChoice(post, "focus_npc");
      const hit = presentNpcs.find((n) => n.name === focus.choice);
      targets = hit && focus.confidence >= 0.5 ? [hit] : [];
      focusName = hit && focus.confidence >= 0.5 ? hit.name : undefined;
    } else if (presentNpcs.length === 1) {
      focusName = presentNpcs[0].name;
    }
    meterDeltas = { bond: dBond, spark: dSpark, heat: dHeat, milestone: isMilestone, focus: focusName };
    for (const npc of targets) {
      npc.bond = clampMeter(npc.bond + dBond);
      npc.spark = clampMeter(npc.spark + dSpark);
      npc.heat = clampMeter(npc.heat + dHeat);
      npc.lastUpdatedTurn = state.turnCount;
    }
    const ending = readChoice(post, "ending_type");
    if (ending.choice && ending.confidence >= 0.55) {
      const kept = detectedEnding ? state.recentEndings.slice(0, -1) : state.recentEndings;
      state.recentEndings = [...kept.slice(-7), ending.choice];
    }
    const arc = readChoice(post, "story_arc");
    if (arc.choice && arc.confidence >= 0.6) {
      state.arc = arc.choice;
    }
  }
  const flaggedCodes = [];
  if (config.features.semanticAuditor) {
    const checks = [
      {
        key: "audit_godmode",
        code: "godmode",
        label: "User Control / Godmode Risk",
        detail: "Reply may have spoken, acted, or decided on behalf of your character."
      },
      {
        key: "audit_omniscience",
        code: "omniscience",
        label: "Anti-Omniscience Leak",
        detail: "An NPC may have reacted to private thoughts or offscreen facts."
      },
      {
        key: "audit_address_slip",
        code: "address_slip",
        label: "Form of Address Slip",
        detail: "An NPC used an address form inconsistent with your Relations ledger."
      },
      {
        key: "audit_backbone_fold",
        code: "backbone_fold",
        label: "Backbone Fold Warning",
        detail: "Character may have conceded or forgiven too fast for their backbone setting."
      }
    ];
    for (const chk of checks) {
      const prob = readNoulProb(post, chk.key);
      if (prob >= config.thresholds.auditFlag) {
        flaggedCodes.push(chk.code);
        telemetry.auditFlags.push({
          code: chk.code,
          label: chk.label,
          confidence: Number(prob.toFixed(2)),
          detail: chk.detail
        });
      }
    }
  }
  state.decisionLog.unshift({
    phase: "post",
    turn: state.turnCount,
    model: post.model,
    summary: flaggedCodes.length > 0 ? `Flags: ${flaggedCodes.join(", ")}` : `Arc: ${state.arc} \xB7 Clean audit`,
    meterDeltas,
    timestamp: new Date().toISOString()
  });
  if (state.decisionLog.length > STATE_CAPS.decisionLog)
    state.decisionLog.length = STATE_CAPS.decisionLog;
  state.lastTelemetry = telemetry;
  await store.saveChatState(state);
  spindle2.sendToFrontend({ type: "state_updated", chatId, state }, payload.userId);
}

// src/backend/presetSync.ts
var SYNCABLE_WEFT_KEYS = [
  "content_mode",
  "card_theme",
  "bubble_style",
  "pace",
  "reply_length",
  "paragraph_cap",
  "fall_speed",
  "intimacy_gate",
  "sex_pace",
  "surprise_chance",
  "dice_mode",
  "interrupt_rate",
  "backbone",
  "address_culture",
  "language",
  "system_mode",
  "anti_slop"
];
function isWeftVarKey(key) {
  return SYNCABLE_WEFT_KEYS.includes(key);
}
function looksLikeWeft(preset) {
  const vars = preset.metadata?.promptVariables ?? {};
  return /weft/i.test(preset.name ?? "") || "fall_speed" in vars || "intimacy_gate" in vars || "card_theme" in vars;
}
async function resolveActivePreset(spindle2, chatId, explicitPresetId) {
  if (!spindle2.presets)
    return null;
  try {
    if (explicitPresetId && spindle2.presets.get) {
      const p = await spindle2.presets.get(explicitPresetId);
      if (p)
        return p;
    }
    if (spindle2.presets.getActive) {
      let active = null;
      try {
        active = await spindle2.presets.getActive(chatId && chatId !== "default" ? chatId : undefined);
      } catch {
        active = await spindle2.presets.getActive();
      }
      if (!active)
        return null;
      const presetId = active.preset?.id ?? active.presetId ?? active.id;
      if (presetId && spindle2.presets.get) {
        const full = await spindle2.presets.get(presetId);
        if (full)
          return full;
      }
      if (active.preset)
        return active.preset;
      if (active.id && active.name)
        return active;
    }
  } catch (err) {
    spindle2.log.warn("[Weft Companion] Could not resolve active preset:", err);
  }
  return null;
}
function describePresetOverlaps(presetVars, config) {
  const notes = [];
  const v = (k) => String(presetVars[k] ?? "off").toLowerCase();
  if (v("tracker_mode") !== "off" && v("tracker_mode") !== "") {
    notes.push("tracker_mode is on: cast and clock are read from the reply, and the companion skips its own state snapshot.");
  } else if (config.features.postTurnStateEngine) {
    notes.push("tracker_mode is off: the cast only fills from <Relations> or manual entry, so add characters in the Cast tab.");
  }
  if (v("surprise") === "on" || v("surprise") === "true") {
    notes.push("Preset surprise is on: the companion does not roll its own Surprise Elements.");
  }
  if (v("dice_mode") === "player" || v("dice_mode") === "everyone") {
    notes.push(`Preset dice_mode=${v("dice_mode")}: the preset owns dice; the companion rolls nothing.`);
  } else if (v("dice_mode") === "choices" && config.features.diceArbiter) {
    notes.push('dice_mode=choices: the companion rolls 1d20 when you tap a CYOA choice. If the preset already rolls for choices, turn off "Dice on tapped choices" in Director.');
  }
  return notes;
}
async function syncFromActivePreset(spindle2, state, config, explicitPresetId) {
  const preset = await resolveActivePreset(spindle2, state.chatId, explicitPresetId);
  if (!preset) {
    const info = {
      connected: false,
      presetId: null,
      presetName: "No active preset detected",
      isWeftPreset: false,
      presetVars: {},
      notes: []
    };
    state.presetSync = info;
    return info;
  }
  const rawVars = preset.metadata?.promptVariables ?? {};
  const isWeftPreset = looksLikeWeft(preset);
  if (isWeftPreset) {
    const target = state.weftVars;
    for (const key of SYNCABLE_WEFT_KEYS) {
      const val = rawVars[key];
      if (val === undefined || val === null || val === "")
        continue;
      if (key === "paragraph_cap") {
        const n = Number(val);
        if (Number.isFinite(n) && n > 0)
          target[key] = n;
      } else if (key === "surprise_chance") {
        const n = Number(val);
        if (Number.isFinite(n))
          target[key] = n > 1 ? n / 100 : n;
      } else {
        target[key] = String(val);
      }
    }
  }
  const info = {
    connected: true,
    presetId: preset.id,
    presetName: preset.name,
    isWeftPreset,
    presetVars: rawVars,
    notes: isWeftPreset ? describePresetOverlaps(rawVars, config) : []
  };
  state.presetSync = info;
  return info;
}
async function pushVarsToActivePreset(spindle2, state, patch) {
  if (!spindle2.presets?.update)
    return { ok: false, error: "Presets update API unavailable" };
  const safePatch = {};
  for (const [k, v] of Object.entries(patch))
    if (isWeftVarKey(k))
      safePatch[k] = v;
  if (Object.keys(safePatch).length === 0)
    return { ok: true };
  let lastErr = "unknown error";
  for (let attempt = 0;attempt < 2; attempt++) {
    const preset = await resolveActivePreset(spindle2, state.chatId, state.presetSync?.presetId);
    if (!preset)
      return { ok: false, error: "Active preset not found" };
    if (!looksLikeWeft(preset))
      return { ok: false, error: "Active preset is not a Weft preset" };
    const currentMeta = preset.metadata ?? {};
    const currentVars = { ...currentMeta.promptVariables ?? {} };
    const nextVars = { ...currentVars };
    for (const [k, v] of Object.entries(safePatch)) {
      if (k === "surprise_chance" && typeof v === "number" && Number(currentVars[k]) > 1) {
        nextVars[k] = Math.round(v * 100);
      } else {
        nextVars[k] = v;
      }
    }
    try {
      await spindle2.presets.update(preset.id, {
        expected_cache_revision: preset.cache_revision,
        metadata: { ...currentMeta, promptVariables: nextVars }
      });
      return { ok: true };
    } catch (err) {
      lastErr = String(err?.message ?? err);
      spindle2.log.warn("[Weft Companion] Failed to update preset variables:", err);
    }
  }
  return { ok: false, error: lastErr };
}

// src/backend/preTurn.ts
var INTERRUPT_RATE_SHIFT = { rare: 0.1, normal: 0, often: -0.1 };
var TIMER_REFIRE_GAP_TURNS = 3;
function extractText(content) {
  if (typeof content === "string")
    return content;
  return content.map((part) => typeof part.text === "string" ? part.text : "").filter(Boolean).join(`
`);
}
function withoutRollTag(m) {
  if (typeof m.content === "string") {
    const next = stripRollTags(m.content);
    return next === m.content ? m : { ...m, content: next };
  }
  let changed = false;
  const parts = m.content.map((p) => {
    if (typeof p.text !== "string")
      return p;
    const next = stripRollTags(p.text);
    if (next === p.text)
      return p;
    changed = true;
    return { ...p, text: next };
  });
  return changed ? { ...m, content: parts } : m;
}
function isOocHeuristic(text) {
  const trimmed = text.trim();
  return /^\(\([\s\S]*\)\)$/.test(trimmed) || /^[\(\[]\s*OOC\b/i.test(trimmed);
}
async function handlePreTurnIntercept(spindle2, store, rawMessages, context) {
  await store.ready;
  const config = store.getConfig();
  if (!config.enabled)
    return rawMessages;
  if (context.generationType === "quiet")
    return rawMessages;
  const lastUserIdxRaw = rawMessages.map((m) => m.role).lastIndexOf("user");
  const rollTag = lastUserIdxRaw >= 0 ? extractRollTag(extractText(rawMessages[lastUserIdxRaw].content)) : null;
  const messages = rawMessages.map((m) => m.role === "user" ? withoutRollTag(m) : m);
  const chatId = context.chatId ?? "default";
  const state = await store.getChatState(chatId);
  const syncInfo = await syncFromActivePreset(spindle2, state, config, context.presetId);
  const pVars = syncInfo.presetVars ?? {};
  const presetHandlesTracker = String(pVars.tracker_mode ?? "off").toLowerCase() !== "off";
  const presetHandlesSurprise = String(pVars.surprise ?? "off").toLowerCase() === "on";
  const lastUserIdx = messages.map((m) => m.role).lastIndexOf("user");
  const latestUserMsg = lastUserIdx >= 0 ? extractText(messages[lastUserIdx].content) : "";
  if (!latestUserMsg || isOocHeuristic(latestUserMsg))
    return messages;
  const directives = [];
  const injectedModules = [];
  let diceSummary;
  const skipCmd = parseTimeskipCommand(latestUserMsg, state.clock);
  if (skipCmd) {
    const landing = skipCmd.expectedClock ? ` Expected landing clock: ${skipCmd.expectedClock.raw}.` : "";
    const openTimers = state.timers.filter((t) => !t.resolved).map((t) => t.label);
    const timerNote = openTimers.length > 0 ? ` Evaluate pending timers during this skip: ${openTimers.join("; ")}.` : "";
    directives.push(`[Timeskip Guidance] Span="${skipCmd.span}" Activity="${skipCmd.activity || "unspecified"}".${landing}${timerNote}`);
    injectedModules.push("timeskip_math");
  }
  if (config.features.diceArbiter && state.weftVars.dice_mode === "choices") {
    let kind = null;
    if (rollTag) {
      kind = rollTag === "none" ? null : rollTag;
    } else {
      kind = matchTappedChoice(latestUserMsg, state.lastChoices)?.kind ?? null;
    }
    if (kind) {
      const r = resolveRoll(kind);
      diceSummary = r.summary;
      directives.push(`[Weft Dice Roll] Approach=${r.kind} (${r.modifier >= 0 ? "+" : ""}${r.modifier}) | 1d20=${r.roll} -> Total ${r.total} vs DC 12 => ${r.outcome}. Reflect this outcome naturally in the prose; do not mention dice or numbers.`);
      injectedModules.push("dice_roll");
    }
  }
  const recentQuestions = state.recentEndings.slice(-3).filter((e) => e === "question_or_offer").length;
  if (recentQuestions >= 1) {
    directives.push("[Ending Variety] A recent reply already ended with a question or offer. End this reply on an action beat, dialogue line, or atmospheric image instead.");
    injectedModules.push("ending_variety");
  }
  if (config.features.slopTelemetry && state.consecutiveLengthOvershoots >= 2) {
    directives.push(`[Length Guard] Recent replies exceeded reply_length="${state.weftVars.reply_length}" / paragraph_cap=${state.weftVars.paragraph_cap}. Keep this reply crisp and within cap.`);
    injectedModules.push("length_guard");
  }
  let model;
  let sceneSummary = "Deterministic only";
  if (config.features.preTurnDirector) {
    const recentTurns = messages.filter((m) => m.role !== "system").slice(-6).map((m) => ({ role: m.role, text: extractText(m.content).slice(0, 600) }));
    const pre = await runDecisionBatch(spindle2, config, { userMessage: latestUserMsg, recentTurns, ...buildCompactDecisionContext(state) }, buildPreTurnQuestions(), context.signal);
    if (pre) {
      if (readNoulProb(pre, "is_ooc") >= config.thresholds.ooc) {
        return messages;
      }
      model = pre.model;
      const modules = store.getModules();
      const sceneMode = readChoice(pre, "scene_mode");
      sceneSummary = `Scene: ${sceneMode.choice || "dialogue"} (${Math.round(sceneMode.confidence * 100)}%)`;
      if (config.features.dynamicModuleRouter && sceneMode.confidence >= config.thresholds.moduleRoute) {
        const routed = {
          phone_text: "phone_text",
          social_media: "social_media",
          document: "document",
          intimate: "intimate_guide"
        };
        const key = routed[sceneMode.choice];
        if (key && modules[key]) {
          directives.push(modules[key]);
          injectedModules.push(key);
        }
      }
      if (config.features.dynamicModuleRouter && readNoulProb(pre, "needs_prop") >= config.thresholds.moduleRoute && modules.prop) {
        directives.push(modules.prop);
        injectedModules.push("prop");
      }
      if (config.features.slowBurnGatekeeper) {
        const presentNpcs = Object.values(state.npcs).filter((n) => n.present);
        const pushing = readNoulProb(pre, "pushing_intimacy") >= config.thresholds.intimacyGate;
        if (pushing && state.weftVars.intimacy_gate === "earned" && presentNpcs.length > 0) {
          const gated = presentNpcs.filter((n) => n.bond < config.intimacyThresholds.minBond || n.spark < config.intimacyThresholds.minSpark);
          if (gated.length > 0) {
            directives.push(`[Intimacy Gate \xB7 Earned] ${gated.map((n) => n.name).join(", ")} has not yet crossed earned intimacy thresholds (backbone=${state.weftVars.backbone}). Hold realistic emotional boundaries, deflect or slow escalation in character.`);
            injectedModules.push("intimacy_gate");
          }
        }
        if (sceneMode.choice === "intimate" && sceneMode.confidence >= config.thresholds.moduleRoute) {
          state.intimacyTurnCount += 1;
          const minTurns = SEX_PACE_MIN_TURNS[state.weftVars.sex_pace] ?? 4;
          if (state.intimacyTurnCount < minTurns) {
            directives.push(`[Sex Pace \xB7 ${state.weftVars.sex_pace}] Intimate turn ${state.intimacyTurnCount}/${minTurns}. Savor buildup, tactile detail, and character reactions; do not rush to climax yet.`);
            injectedModules.push(`sex_pace(${state.intimacyTurnCount}/${minTurns})`);
          }
          if (!presetHandlesSurprise && config.features.surpriseRoller && Math.random() < (state.weftVars.surprise_chance ?? 0.35)) {
            const enabledSources = Object.keys(config.surpriseSources).filter((k) => config.surpriseSources[k]);
            const surprise = readChoice(pre, "surprise_source");
            const chosenSource = surprise.choice && enabledSources.includes(surprise.choice) ? surprise.choice : enabledSources[Math.floor(Math.random() * enabledSources.length)];
            if (chosenSource) {
              directives.push(`[Surprise Element \xB7 ${chosenSource}] Weave one grounded, character-true surprise beat from the "${chosenSource}" category naturally into this turn.`);
              injectedModules.push(`surprise:${chosenSource}`);
            }
          }
        } else {
          state.intimacyTurnCount = 0;
        }
      }
      const dueTimer = state.timers.find((t) => !t.resolved && state.turnCount - (t.lastFiredTurn ?? -99) >= TIMER_REFIRE_GAP_TURNS);
      if (dueTimer && readNoulProb(pre, "fire_timer_or_seed") >= config.thresholds.timerTrigger) {
        directives.push(`[World Moves] Advance or trigger this pending thread/timer naturally now: "${dueTimer.label}".`);
        dueTimer.lastFiredTurn = state.turnCount;
        injectedModules.push("world_moves");
      }
      const rate = state.weftVars.interrupt_rate;
      if (rate !== "never") {
        const floor = Math.min(0.98, Math.max(0.3, config.thresholds.interruptTrigger + (INTERRUPT_RATE_SHIFT[rate] ?? 0)));
        if (readNoulProb(pre, "motivated_interrupt") >= floor) {
          directives.push("[Interrupt Cue] A motivated interruption, arrival, message ping, or environmental shift fits this beat.");
          injectedModules.push("interrupt_cue");
        }
      }
    }
  }
  if (injectedModules.length > 0) {
    state.decisionLog.unshift({
      phase: "pre",
      turn: state.turnCount + 1,
      model,
      summary: sceneSummary,
      injectedModules,
      diceRoll: diceSummary,
      timestamp: new Date().toISOString()
    });
    if (state.decisionLog.length > STATE_CAPS.decisionLog)
      state.decisionLog.length = STATE_CAPS.decisionLog;
  }
  await store.saveChatState(state);
  if (!presetHandlesTracker) {
    const compactState = store.formatCompactState(state);
    if (compactState) {
      directives.unshift(`[Weft State Snapshot]
${compactState}`);
    }
  }
  if (directives.length === 0)
    return messages;
  const injected = {
    role: "system",
    content: directives.join(`

`)
  };
  const nextMessages = [...messages];
  const insertAt = nextMessages.length > 0 && nextMessages[nextMessages.length - 1].role === "assistant" ? nextMessages.length - 1 : nextMessages.length;
  nextMessages.splice(insertAt, 0, injected);
  return {
    messages: nextMessages,
    breakdown: [{ messageIndex: insertAt, name: "Weft Companion Director (Post-History)" }]
  };
}

// src/backend/store.ts
var DEFAULT_MODULES = {
  phone_text: "[Weft Dynamic Module \xB7 Texting] Render phone messages using [imsg]/[imreplies]. Keep texts short and authentic to each character.",
  social_media: "[Weft Dynamic Module \xB7 Social Media] Format social posts/comments with the matching Weft platform template.",
  document: "[Weft Dynamic Module \xB7 Textual Forms] Use the matching Weft block tag ([DOCUMENT], [LETTER], [RECORD], [TRANSCRIPT], [LOG], [ARCHIVE], [CLIPPING], [ANNOTATION]).",
  prop: '[Weft Dynamic Module \xB7 Visual Prop] Include a compact <prop> or <item k="got|found|clue|lost"> tag when a focal object appears.',
  intimate_guide: "[Weft Dynamic Module \xB7 Intimacy Register] Honor sex_pace, explicit_vocab, partner_agency, <vox>, and <sfx> without rushing escalation."
};
function normalizeConfig(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const d = structuredClone(DEFAULT_CONFIG);
  const obj = (v) => v && typeof v === "object" ? v : {};
  const thresholds = { ...d.thresholds, ...obj(p.thresholds) };
  for (const k of Object.keys(thresholds)) {
    const n = Number(thresholds[k]);
    thresholds[k] = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : d.thresholds[k];
  }
  const intimacy = { ...d.intimacyThresholds, ...obj(p.intimacyThresholds) };
  for (const k of Object.keys(intimacy)) {
    const n = Number(intimacy[k]);
    intimacy[k] = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : d.intimacyThresholds[k];
  }
  return {
    enabled: typeof p.enabled === "boolean" ? p.enabled : d.enabled,
    decisionConnectionId: typeof p.decisionConnectionId === "string" ? p.decisionConnectionId : "",
    decisionModel: typeof p.decisionModel === "string" ? p.decisionModel : "",
    defaultsSaved: p.defaultsSaved === true,
    features: { ...d.features, ...obj(p.features) },
    surpriseSources: { ...d.surpriseSources, ...obj(p.surpriseSources) },
    thresholds,
    intimacyThresholds: intimacy,
    defaultWeftVars: { ...DEFAULT_WEFT_VARS, ...obj(p.defaultWeftVars) }
  };
}
function safeChatKey(chatId) {
  return chatId.replace(/[^a-zA-Z0-9_-]/g, "_");
}

class WeftStore {
  spindle;
  config = structuredClone(DEFAULT_CONFIG);
  modules = { ...DEFAULT_MODULES };
  chats = new Map;
  writeChain = Promise.resolve();
  ready;
  constructor(spindle2) {
    this.spindle = spindle2;
    this.ready = this.init();
  }
  async init() {
    try {
      this.config = normalizeConfig(JSON.parse(await this.spindle.storage.read("config.json")));
    } catch {
      await this.saveConfig(this.config);
    }
    try {
      const rawMods = JSON.parse(await this.spindle.storage.read("modules.json"));
      const clean = {};
      for (const [k, v] of Object.entries(rawMods ?? {}))
        if (typeof v === "string")
          clean[k] = v;
      this.modules = { ...DEFAULT_MODULES, ...clean };
    } catch {
      await this.saveModules(this.modules);
    }
  }
  getConfig() {
    return this.config;
  }
  async saveConfig(next) {
    this.config = normalizeConfig(next);
    await this.enqueueWrite("config.json", JSON.stringify(this.config, null, 2));
  }
  getModules() {
    return this.modules;
  }
  async saveModules(next) {
    const clean = {};
    for (const [k, v] of Object.entries(next ?? {}))
      if (typeof v === "string")
        clean[k] = v;
    this.modules = clean;
    await this.enqueueWrite("modules.json", JSON.stringify(this.modules, null, 2));
  }
  enqueueWrite(path, body) {
    this.writeChain = this.writeChain.catch(() => {}).then(() => this.spindle.storage.write(path, body)).catch((err) => {
      this.spindle.log.warn(`[Weft Companion] Could not write ${path}:`, err);
    });
    return this.writeChain;
  }
  createEmptyChatState(chatId) {
    return {
      chatId,
      turnCount: 0,
      intimacyTurnCount: 0,
      consecutiveLengthOvershoots: 0,
      clock: null,
      place: "",
      weather: "",
      arc: "setup",
      phase: "Early Simmer",
      recentEndings: [],
      npcs: {},
      timers: [],
      timeskips: [],
      items: [],
      lore: [],
      props: [],
      lastChoices: [],
      statusWindow: null,
      decisionLog: [],
      weftVars: { ...this.config.defaultWeftVars },
      lastTelemetry: null
    };
  }
  async getChatState(chatId) {
    const key = safeChatKey(chatId);
    const cached = this.chats.get(key);
    if (cached)
      return cached;
    let state;
    try {
      const raw = await this.spindle.storage.read(`chats/${key}.json`);
      const parsed = JSON.parse(raw);
      const base = this.createEmptyChatState(chatId);
      state = {
        ...base,
        ...parsed,
        chatId,
        recentEndings: parsed.recentEndings ?? [],
        npcs: parsed.npcs ?? {},
        timers: parsed.timers ?? [],
        timeskips: parsed.timeskips ?? [],
        items: parsed.items ?? [],
        lore: parsed.lore ?? [],
        props: parsed.props ?? [],
        lastChoices: parsed.lastChoices ?? [],
        decisionLog: parsed.decisionLog ?? [],
        statusWindow: parsed.statusWindow ?? null,
        weftVars: { ...this.config.defaultWeftVars, ...parsed.weftVars ?? {} }
      };
    } catch (err) {
      if (!/ENOENT|not found|no such file/i.test(String(err?.message ?? err))) {
        this.spindle.log.warn(`[Weft Companion] Starting fresh state for ${chatId}:`, err);
      }
      state = this.createEmptyChatState(chatId);
    }
    this.chats.set(key, state);
    return state;
  }
  async saveChatState(state) {
    const key = safeChatKey(state.chatId);
    this.trimState(state);
    this.chats.set(key, state);
    await this.enqueueWrite(`chats/${key}.json`, JSON.stringify(state));
  }
  trimState(state) {
    state.items.length = Math.min(state.items.length, STATE_CAPS.items);
    state.lore.length = Math.min(state.lore.length, STATE_CAPS.lore);
    state.props.length = Math.min(state.props.length, STATE_CAPS.props);
    state.timeskips.length = Math.min(state.timeskips.length, STATE_CAPS.timeskips);
    state.decisionLog.length = Math.min(state.decisionLog.length, STATE_CAPS.decisionLog);
    state.recentEndings = state.recentEndings.slice(-8);
    if (state.timers.length > STATE_CAPS.timers) {
      const open = state.timers.filter((t) => !t.resolved);
      const done = state.timers.filter((t) => t.resolved);
      state.timers = [...open, ...done].slice(0, STATE_CAPS.timers);
    }
  }
  formatCompactState(state) {
    const lines = [];
    if (state.clock || state.place) {
      const bits = [state.clock?.raw, state.place, state.weather].filter(Boolean);
      lines.push(`Scene: ${bits.join(" | ")}`);
    }
    lines.push(`Arc: ${state.arc} \xB7 Phase: ${state.phase}`);
    const presentNpcs = Object.values(state.npcs).filter((n) => n.present);
    if (presentNpcs.length > 0) {
      const npcSummary = presentNpcs.slice(0, 5).map((n) => `${n.name} (${n.role}; address="${n.address}"; bond=${n.bond}, spark=${n.spark}, heat=${n.heat}; color=${n.color})`).join(" | ");
      lines.push(`Active Cast: ${npcSummary}`);
    }
    const openTimers = state.timers.filter((t) => !t.resolved).slice(0, 4);
    if (openTimers.length > 0) {
      lines.push(`Open Threads/Timers: ${openTimers.map((t) => `[${t.kind}] ${t.label}`).join("; ")}`);
    }
    return lines.join(`
`);
  }
}

// src/backend.ts
var ARCS = ["setup", "escalation", "complication", "crisis", "resolution"];
var PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"];
var TIMER_KINDS = ["thread", "seed", "timer"];
var store = new WeftStore(spindle);
var activeChatId = "";
var lastUserMessage = new Map;
var warnedEmptyPayload = false;
store.ready.then(() => spindle.log.info("[Weft Companion] Loaded and initialized."));
if (typeof spindle.registerMacro === "function") {
  spindle.registerMacro("weft_state", async (ctx) => {
    await store.ready;
    const id = ctx?.chatId ?? activeChatId;
    if (!id)
      return "";
    return store.formatCompactState(await store.getChatState(id));
  });
}
spindle.registerInterceptor(async (messages, context) => {
  if (context.chatId)
    activeChatId = context.chatId;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (context.chatId && lastUser && typeof lastUser.content === "string") {
    lastUserMessage.set(context.chatId, lastUser.content.replace(/\s*\[roll\s*:\s*[a-z_]+\s*\]/gi, "").trim());
  }
  return handlePreTurnIntercept(spindle, store, messages, context);
}, 50);
if (typeof spindle.registerMessageContentProcessor === "function") {
  spindle.registerMessageContentProcessor(async (content, ctx) => {
    const cfg = store.getConfig();
    if (!cfg.enabled || !cfg.features.xmlAutoHealer || ctx?.role === "user")
      return content;
    const { text } = healWeftXml(content);
    return text;
  });
}
var subscribeEvent = (eventName, handler) => {
  if (spindle.events?.on)
    return spindle.events.on(eventName, handler);
  if (spindle.on)
    return spindle.on(eventName, handler);
  return;
};
subscribeEvent("GENERATION_ENDED", async (payload) => {
  await store.ready;
  const kind = String(payload?.generationType ?? payload?.type ?? "").toLowerCase();
  if (payload?.quiet === true || kind === "quiet" || kind === "impersonate")
    return;
  const chatId = payload?.chatId ?? activeChatId;
  if (!chatId)
    return;
  activeChatId = chatId;
  const content = payload?.content ?? payload?.text ?? "";
  if (!content.trim() && !warnedEmptyPayload) {
    warnedEmptyPayload = true;
    spindle.log.warn("[Weft Companion] GENERATION_ENDED carried no message text, so state tracking is idle. Payload keys:", Object.keys(payload ?? {}));
  }
  await handlePostTurn(spindle, store, {
    chatId,
    messageId: payload?.messageId,
    content,
    userMessage: lastUserMessage.get(chatId) ?? "",
    userId: payload?.userId
  });
});
subscribeEvent("PRESET_CHANGED", async (payload) => {
  await store.ready;
  if (!activeChatId)
    return;
  const state = await store.getChatState(activeChatId);
  await syncFromActivePreset(spindle, state, store.getConfig(), payload?.presetId);
  await store.saveChatState(state);
  spindle.sendToFrontend({ type: "state_updated", chatId: activeChatId, state });
});
spindle.onFrontendMessage(async (payload, userId) => {
  if (!payload || typeof payload !== "object")
    return;
  await store.ready;
  const placeholder = payload.type === "get_state" && !payload.chatId && !activeChatId;
  const chatId = payload.chatId || activeChatId || (placeholder ? "default" : "");
  const chatless = payload.type === "update_config" || payload.type === "save_modules" || payload.type === "test_decision";
  if (!chatId && !chatless)
    return;
  if (chatId && !placeholder)
    activeChatId = chatId;
  switch (payload.type) {
    case "get_state": {
      const state = await store.getChatState(chatId);
      await syncFromActivePreset(spindle, state, store.getConfig());
      if (!placeholder)
        await store.saveChatState(state);
      spindle.sendToFrontend({
        type: "init_state",
        chatId,
        state,
        config: store.getConfig(),
        modules: store.getModules(),
        decisionsSupported: Boolean(spindle.decisions?.evaluate)
      }, userId);
      break;
    }
    case "test_decision": {
      spindle.sendToFrontend({ type: "decision_test", result: await testDecision(spindle, store.getConfig()) }, userId);
      break;
    }
    case "sync_preset": {
      const state = await store.getChatState(chatId);
      const info = await syncFromActivePreset(spindle, state, store.getConfig());
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      if (info.connected)
        spindle.toast?.(`Synced with "${info.presetName}"`, "success", userId);
      else
        spindle.toast?.("No active preset found", "warning", userId);
      break;
    }
    case "update_config": {
      const next = normalizeConfig(payload.config);
      await store.saveConfig(next);
      spindle.sendToFrontend({ type: "config_updated", config: store.getConfig() }, userId);
      if (chatId) {
        const state = await store.getChatState(chatId);
        await syncFromActivePreset(spindle, state, store.getConfig());
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      }
      break;
    }
    case "save_modules": {
      await store.saveModules(payload.modules);
      spindle.sendToFrontend({ type: "modules_updated", modules: store.getModules() }, userId);
      spindle.toast?.("Saved dynamic modules", "success", userId);
      break;
    }
    case "set_weft_vars": {
      const state = await store.getChatState(chatId);
      const patch = {};
      for (const [k, v] of Object.entries(payload.vars ?? {})) {
        if (isWeftVarKey(k))
          patch[k] = v;
      }
      if (Object.keys(patch).length === 0)
        break;
      state.weftVars = { ...state.weftVars, ...patch };
      const res = await pushVarsToActivePreset(spindle, state, patch);
      if (res.ok)
        await syncFromActivePreset(spindle, state, store.getConfig());
      else
        spindle.toast?.(`Not written to preset (${res.error}); applied to Companion only until the next sync.`, "warning", userId);
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      break;
    }
    case "save_vars_as_default": {
      const state = await store.getChatState(chatId);
      const cfg = store.getConfig();
      await store.saveConfig({ ...cfg, defaultWeftVars: { ...state.weftVars }, defaultsSaved: true });
      spindle.sendToFrontend({ type: "config_updated", config: store.getConfig() }, userId);
      spindle.toast?.("Saved current Weft vars as default", "success", userId);
      break;
    }
    case "reset_chat_vars": {
      const cfg = store.getConfig();
      if (!cfg.defaultsSaved) {
        spindle.toast?.('Press "Save Default" first so Reset knows what to restore.', "warning", userId);
        break;
      }
      const state = await store.getChatState(chatId);
      state.weftVars = { ...cfg.defaultWeftVars };
      const res = await pushVarsToActivePreset(spindle, state, state.weftVars);
      if (res.ok)
        await syncFromActivePreset(spindle, state, cfg);
      else
        spindle.toast?.(`Not written to preset (${res.error})`, "warning", userId);
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      break;
    }
    case "set_arc_phase": {
      const state = await store.getChatState(chatId);
      if (ARCS.includes(payload.arc))
        state.arc = payload.arc;
      if (PHASES.includes(payload.phase))
        state.phase = payload.phase;
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      break;
    }
    case "upsert_npc": {
      const state = await store.getChatState(chatId);
      const name = String(payload.name ?? "").trim();
      if (!name)
        break;
      const str = (v) => typeof v === "string" ? v : undefined;
      const existing = state.npcs[name];
      state.npcs[name] = {
        name,
        role: str(payload.role) ?? existing?.role ?? "Cast",
        address: str(payload.address) ?? existing?.address ?? name,
        mood: str(payload.mood) ?? existing?.mood ?? "Neutral",
        want: str(payload.want) ?? existing?.want ?? "",
        secret: str(payload.secret) ?? existing?.secret,
        bond: typeof payload.bond === "number" ? clampMeter(payload.bond) : existing?.bond ?? 20,
        spark: typeof payload.spark === "number" ? clampMeter(payload.spark) : existing?.spark ?? 10,
        heat: typeof payload.heat === "number" ? clampMeter(payload.heat) : existing?.heat ?? 0,
        color: str(payload.color) ?? existing?.color ?? pickNpcColor(name),
        present: typeof payload.present === "boolean" ? payload.present : existing?.present ?? true,
        lastUpdatedTurn: state.turnCount
      };
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      break;
    }
    case "nudge_npc_meter": {
      const state = await store.getChatState(chatId);
      const npc = state.npcs[String(payload.name ?? "")];
      const field = payload.field;
      const delta = Number(payload.delta ?? 0);
      if (npc && (field === "bond" || field === "spark" || field === "heat") && Number.isFinite(delta)) {
        npc[field] = clampMeter(npc[field] + delta);
        npc.lastUpdatedTurn = state.turnCount;
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      }
      break;
    }
    case "delete_npc": {
      const state = await store.getChatState(chatId);
      const name = String(payload.name ?? "");
      if (state.npcs[name]) {
        delete state.npcs[name];
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      }
      break;
    }
    case "add_timer": {
      const state = await store.getChatState(chatId);
      const label = String(payload.label ?? "").trim();
      if (!label)
        break;
      const kind = TIMER_KINDS.includes(payload.kind) ? payload.kind : "timer";
      state.timers.unshift({ id: uid(kind), label, kind, resolved: false, createdAtTurn: state.turnCount });
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      break;
    }
    case "toggle_timer": {
      const state = await store.getChatState(chatId);
      const timer = state.timers.find((t) => t.id === payload.id);
      if (timer) {
        timer.resolved = !timer.resolved;
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      }
      break;
    }
    case "delete_codex_entry": {
      const state = await store.getChatState(chatId);
      if (payload.collection === "items")
        state.items = state.items.filter((i) => i.id !== payload.id);
      if (payload.collection === "props")
        state.props = state.props.filter((p) => p.id !== payload.id);
      if (payload.collection === "lore")
        state.lore = state.lore.filter((l) => l.term !== payload.id);
      await store.saveChatState(state);
      spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      break;
    }
    case "dismiss_flag": {
      const state = await store.getChatState(chatId);
      const flag = state.lastTelemetry?.auditFlags.find((f) => f.code === payload.code);
      if (flag) {
        flag.dismissed = true;
        await store.saveChatState(state);
        spindle.sendToFrontend({ type: "state_updated", chatId, state }, userId);
      }
      break;
    }
    default:
      break;
  }
});
