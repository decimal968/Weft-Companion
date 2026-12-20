// src/shared/constants.ts
var SCHEMA_VERSION = 4;
var RPC_METHODS = {
  GET_STATE: "weft.getState",
  GET_CONFIG: "weft.getConfig",
  SAVE_CONFIG: "weft.saveConfig",
  GET_MODULES: "weft.getModules",
  SAVE_MODULES: "weft.saveModules",
  REBUILD_CHAT: "weft.rebuildChat",
  QUEUE_ROLL: "weft.queueRoll",
  QUEUE_TIMESKIP: "weft.queueTimeskip",
  CLEAR_PENDING: "weft.clearPending",
  GET_PRESET_SNAPSHOT: "weft.getPresetSnapshot",
  SET_PRESET_VARIABLE: "weft.setPresetVariable",
  LIST_DECISION_CONNECTIONS: "weft.listDecisionConnections",
  LIST_DECISION_MODELS: "weft.listDecisionModels",
  TEST_DECISION_MODEL: "weft.testDecisionModel"
};
var RPC_EVENTS = {
  STATE_UPDATED: "weft.stateUpdated",
  CONFIG_UPDATED: "weft.configUpdated",
  PRESET_UPDATED: "weft.presetUpdated"
};
var DEFAULT_CONFIG = {
  schemaVersion: 4,
  ownership: {
    sceneClock: "assisted",
    worldState: "assisted",
    relations: "assisted",
    status: "assisted",
    choices: "assisted",
    dice: "assisted",
    timeskip: "assisted"
  },
  decisionDirector: {
    enabled: true,
    preTurnEnabled: true,
    postTurnEnabled: false,
    connectionId: "",
    model: "",
    timeoutMs: 12e3,
    confidenceThreshold: 0.55,
    maxInjectedModules: 2
  },
  guardrails: {
    healUnclosedTags: true,
    enforceClockContinuity: true,
    preserveLoreDefinitions: true,
    stripRollTagsFromHistory: true,
    cacheSafeInjection: true
  },
  ui: {
    theme: "crimson",
    compactCards: true,
    showDiagnostics: false,
    showSecretsByDefault: false
  }
};
var DEFAULT_MODULES = [
  {
    id: "slow_burn_tension",
    name: "Slow-Burn Tension",
    category: "pacing",
    enabled: true,
    threshold: 0.6,
    question: "Is there unresolved interpersonal tension, subtext, or emotional restraint in this scene?",
    directive: "Hold the tension rather than resolving it early; favor physical subtext, pauses, and unfinished thoughts over overt declarations."
  },
  {
    id: "offscreen_ripple",
    name: "Offscreen World Ripple",
    category: "world",
    enabled: true,
    threshold: 0.65,
    question: "Has enough narrative time passed or a faction/NPC agenda escalated enough to warrant an offscreen development?",
    directive: "Advance one offscreen thread or NPC agenda subtly through an environmental cue, message, or rumor rather than an info-dump."
  },
  {
    id: "investigation_clue",
    name: "Clue & Evidence Discipline",
    category: "mystery",
    enabled: true,
    threshold: 0.6,
    question: "Is the player actively investigating, inspecting, or questioning something that could yield concrete evidence?",
    directive: "Reward concrete observation with specific, grounded physical details or an <item> clue; keep red herrings plausible and avoid handing out full answers."
  },
  {
    id: "friction_and_cost",
    name: "Friction & Consequence",
    category: "realism",
    enabled: true,
    threshold: 0.62,
    question: "Is the player attempting a risky, socially delicate, or resource-constrained action?",
    directive: "Introduce natural friction, partial success, or a tangible cost; NPCs protect their own interests and remember slights."
  },
  {
    id: "sensory_grounding",
    name: "Sensory Grounding",
    category: "craft",
    enabled: true,
    threshold: 0.58,
    question: "Has the scene shifted location, time of day, or emotional register?",
    directive: "Anchor the transition in two crisp sensory details (sound, humidity, light, or posture) without stalling momentum."
  }
];
var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function createEmptyChatState(chatId) {
  return {
    schemaVersion: SCHEMA_VERSION,
    chatId,
    turnCount: 0,
    scene: {
      location: "",
      mood: "",
      style: "slim",
      theme: "crimson",
      raw: "",
      clock: {
        weekday: "",
        day: null,
        month: "",
        time24: "",
        minutesOfDay: null,
        rawDateLabel: "",
        dayIndex: 0
      },
      updatedAtTurn: 0
    },
    player: {
      name: "",
      level: null,
      hp: "",
      mp: "",
      sp: "",
      xp: "",
      stats: {},
      points: null,
      cash: "",
      weapons: [],
      bag: [],
      effects: [],
      quests: [],
      location: "",
      appearance: "",
      extraFields: {}
    },
    cast: {},
    world: {
      arc: "",
      phase: "",
      threads: [],
      seeds: [],
      timers: [],
      timeskips: []
    },
    codex: {
      lore: {},
      items: [],
      notices: [],
      artifacts: [],
      comms: [],
      diceLog: [],
      chatter: []
    },
    choices: [],
    processedMessages: {},
    pendingRoll: null,
    pendingTimeskip: null,
    diagnostics: {
      lastPreTurnAt: null,
      lastPostTurnAt: null,
      lastGenerationType: "",
      decisionCapabilityAvailable: false,
      lastDecisionLatencyMs: null,
      lastDecisionMode: "skipped",
      lastDecisionError: null,
      lastInjectedModules: [],
      lastPresetId: null,
      lastPresetSyncError: null,
      healedTagCount: 0,
      clockRolloverWarnings: []
    },
    updatedAt: Date.now()
  };
}

// src/backend/runtime/spindleAdapters.ts
function hasDecisionsCapability(spindle) {
  const cap = spindle.host?.capabilities?.["decisions-v1"];
  if (typeof cap === "number") {
    return cap >= 1 && Boolean(spindle.decisions?.evaluate);
  }
  return Boolean(spindle.decisions?.evaluate);
}
function extractMessageText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((part) => part && typeof part.text === "string" ? part.text : "").filter(Boolean).join("\n");
}
function setMessageText(msg, nextText) {
  if (typeof msg.content === "string") {
    return { ...msg, content: nextText };
  }
  if (Array.isArray(msg.content)) {
    let replaced = false;
    const parts = msg.content.map((part) => {
      if (!replaced && part.type === "text") {
        replaced = true;
        return { ...part, text: nextText };
      }
      return part;
    });
    if (!replaced) {
      parts.push({ type: "text", text: nextText });
    }
    return { ...msg, content: parts };
  }
  return { ...msg, content: nextText };
}
function findLatestPlayerMessageIndex(messages) {
  const hasHistoryFlag = messages.some((m) => m.__isChatHistory === true);
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    if (hasHistoryFlag && m.__isChatHistory !== true) continue;
    return i;
  }
  return -1;
}
function extractNoulScore(answer) {
  if (!answer || typeof answer !== "object") {
    return { probability: 0, confidence: 0 };
  }
  const rawNoul = answer.noul;
  const rawConf = answer.confidence;
  const probability = typeof rawNoul === "number" && Number.isFinite(rawNoul) ? Math.max(0, Math.min(1, rawNoul)) : 0;
  const confidence = typeof rawConf === "number" && Number.isFinite(rawConf) ? Math.max(0, Math.min(1, rawConf)) : 0;
  return { probability, confidence };
}
function extractChoiceAnswer(answer) {
  if (!answer || typeof answer !== "object") {
    return { choice: null, confidence: 0 };
  }
  const rawChoice = answer.choice;
  const rawConf = answer.confidence;
  return {
    choice: typeof rawChoice === "string" && rawChoice.trim() ? rawChoice.trim() : null,
    confidence: typeof rawConf === "number" && Number.isFinite(rawConf) ? Math.max(0, Math.min(1, rawConf)) : 0
  };
}
function extractScoreAnswer(answer) {
  if (!answer || typeof answer !== "object") {
    return { score: null, confidence: 0 };
  }
  const rawScore = answer.score;
  const rawConf = answer.confidence;
  return {
    score: typeof rawScore === "number" && Number.isFinite(rawScore) ? rawScore : null,
    confidence: typeof rawConf === "number" && Number.isFinite(rawConf) ? Math.max(0, Math.min(1, rawConf)) : 0
  };
}
function computeContentHash(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

// src/backend/director/decisionDirector.ts
function buildDeterministicFallback(playerText, state, modules, maxModules, latencyMs, error) {
  const lower = playerText.toLowerCase();
  const enabled = modules.filter((m) => m.enabled);
  const scored = [];
  for (const mod of enabled) {
    let score = 0.35;
    if (mod.id === "investigation_clue" && /\b(inspect|check|look|search|examine|read|ask|question|clue)\b/.test(lower)) {
      score = 0.78;
    } else if (mod.id === "friction_and_cost" && /\b(lie|bluff|threaten|force|steal|sneak|bribe|attack|confront)\b/.test(lower)) {
      score = 0.75;
    } else if (mod.id === "offscreen_ripple" && state.world.timers.some((t) => !t.expired && t.remaining <= 2)) {
      score = 0.72;
    } else if (mod.id === "slow_burn_tension" && Object.keys(state.cast).length > 0) {
      score = 0.62;
    }
    if (score >= mod.threshold) {
      scored.push({ mod, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return {
    mode: "fallback",
    latencyMs,
    activatedModules: scored.slice(0, maxModules).map((s) => s.mod),
    pacingCue: "",
    tensionScore: null,
    error
  };
}
async function runPreTurnDecisionDirector(spindle, state, config, modules, playerText, parentSignal) {
  const start = Date.now();
  const dd = config.decisionDirector;
  if (!dd.enabled || !dd.preTurnEnabled) {
    return {
      mode: "skipped",
      latencyMs: 0,
      activatedModules: [],
      pacingCue: "",
      tensionScore: null
    };
  }
  const capable = hasDecisionsCapability(spindle);
  if (!capable || !spindle.decisions?.evaluate) {
    return buildDeterministicFallback(
      playerText,
      state,
      modules,
      dd.maxInjectedModules,
      Date.now() - start,
      "decisions-v1 capability unavailable"
    );
  }
  const enabledModules = modules.filter((m) => m.enabled);
  const questions = {
    pacing_mode: {
      type: "choice",
      question: "What narrative pacing best fits the upcoming turn?",
      criteria: {
        linger: "Slow down and savor subtext, atmosphere, or emotional beats.",
        steady: "Advance the scene naturally with balanced dialogue and action.",
        escalate: "Raise stakes, introduce friction, or trigger an active complication."
      }
    },
    scene_tension: {
      type: "score",
      question: "Rate current interpersonal or dramatic tension from 0 (calm) to 10 (volatile).",
      min: 0,
      max: 10,
      legends: {
        "0": "Calm and routine",
        "5": "Noticeable undercurrent or pressure",
        "10": "Immediate crisis or confrontation"
      }
    }
  };
  for (const mod of enabledModules) {
    questions[`mod_${mod.id}`] = {
      type: "noul",
      question: mod.question
    };
  }
  const decisionState = {
    turn: state.turnCount + 1,
    location: state.scene.location,
    mood: state.scene.mood,
    clock: state.scene.clock.rawDateLabel,
    arc: state.world.arc,
    phase: state.world.phase,
    activeTimers: state.world.timers.filter((t) => !t.expired).slice(0, 5).map((t) => t.raw),
    activeThreads: state.world.threads.slice(0, 5).map((t) => t.text),
    presentCast: Object.values(state.cast).slice(0, 6).map((c) => ({
      name: c.name,
      mood: c.mood,
      bond: c.bond,
      spark: c.spark,
      heat: c.heat
    })),
    playerInput: playerText.slice(0, 1200)
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(2e3, dd.timeoutMs || 12e3));
  const onParentAbort = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort();
    else parentSignal.addEventListener("abort", onParentAbort, { once: true });
  }
  try {
    const reqPayload = {
      state: decisionState,
      questions
    };
    if (dd.connectionId) reqPayload.connection_id = dd.connectionId;
    if (dd.model) reqPayload.model = dd.model;
    const response = await spindle.decisions.evaluate(reqPayload, {
      signal: controller.signal
    });
    const answers = response?.answers ?? {};
    const pacingAns = extractChoiceAnswer(answers.pacing_mode);
    const tensionAns = extractScoreAnswer(answers.scene_tension);
    const activated = [];
    for (const mod of enabledModules) {
      const noul = extractNoulScore(answers[`mod_${mod.id}`]);
      if (noul.probability >= mod.threshold && (noul.confidence === 0 || noul.confidence >= dd.confidenceThreshold)) {
        activated.push({ mod, score: noul.probability });
      }
    }
    activated.sort((a, b) => b.score - a.score);
    const pacingMap = {
      linger: "Hold the beat; let silence, posture, and subtext carry the scene.",
      steady: "Keep balanced momentum between dialogue, action, and consequence.",
      escalate: "Heighten pressure; let stakes, friction, or an active thread bite."
    };
    return {
      mode: "model",
      latencyMs: Date.now() - start,
      activatedModules: activated.slice(0, dd.maxInjectedModules).map((x) => x.mod),
      pacingCue: pacingAns.choice ? pacingMap[pacingAns.choice] ?? "" : "",
      tensionScore: tensionAns.score
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return buildDeterministicFallback(
      playerText,
      state,
      modules,
      dd.maxInjectedModules,
      Date.now() - start,
      msg
    );
  } finally {
    clearTimeout(timer);
    if (parentSignal) {
      parentSignal.removeEventListener("abort", onParentAbort);
    }
  }
}
async function runPostTurnDecisionDirector(spindle, state, config, assistantText) {
  const start = Date.now();
  const dd = config.decisionDirector;
  if (!dd.enabled || !dd.postTurnEnabled || !hasDecisionsCapability(spindle) || !spindle.decisions?.evaluate) {
    return {
      mode: "skipped",
      latencyMs: 0,
      salienceScore: null,
      relationshipShift: null,
      unresolvedPressure: false
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(2e3, dd.timeoutMs || 12e3));
  try {
    const reqPayload = {
      state: {
        turn: state.turnCount,
        location: state.scene.location,
        arc: state.world.arc,
        castNames: Object.values(state.cast).slice(0, 6).map((c) => c.name),
        excerpt: assistantText.slice(0, 1800)
      },
      questions: {
        turn_salience: {
          type: "score",
          question: "How narratively significant was this turn (0 = routine, 10 = major turning point)?",
          min: 0,
          max: 10
        },
        rel_shift: {
          type: "choice",
          question: "Did interpersonal trust or warmth shift meaningfully in this turn?",
          criteria: {
            warmer: "Trust, rapport, or attraction noticeably increased.",
            steady: "Relationship balance stayed largely unchanged.",
            cooler: "Friction, suspicion, or distance increased."
          }
        },
        unresolved_pressure: {
          type: "noul",
          question: "Did this turn leave an immediate unresolved threat, secret, or cliffhanger?"
        }
      }
    };
    if (dd.connectionId) reqPayload.connection_id = dd.connectionId;
    if (dd.model) reqPayload.model = dd.model;
    const response = await spindle.decisions.evaluate(reqPayload, { signal: controller.signal });
    const answers = response?.answers ?? {};
    const salience = extractScoreAnswer(answers.turn_salience).score;
    const shift = extractChoiceAnswer(answers.rel_shift).choice;
    const pressure = extractNoulScore(answers.unresolved_pressure).probability >= 0.65;
    return {
      mode: "model",
      latencyMs: Date.now() - start,
      salienceScore: salience,
      relationshipShift: shift,
      unresolvedPressure: pressure
    };
  } catch (err) {
    return {
      mode: "error",
      latencyMs: Date.now() - start,
      salienceScore: null,
      relationshipShift: null,
      unresolvedPressure: false,
      error: err instanceof Error ? err.message : String(err)
    };
  } finally {
    clearTimeout(timer);
  }
}
async function testDecisionModelConnection(spindle, config) {
  const start = Date.now();
  if (!hasDecisionsCapability(spindle) || !spindle.decisions?.evaluate) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: "Host does not expose decisions-v1 capability."
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8e3);
  try {
    const req = {
      state: { ping: "Weft Companion v4 health check" },
      questions: {
        ping_check: {
          type: "noul",
          question: "Is this a health-check ping?"
        }
      }
    };
    if (config.decisionDirector.connectionId) req.connection_id = config.decisionDirector.connectionId;
    if (config.decisionDirector.model) req.model = config.decisionDirector.model;
    const res = await spindle.decisions.evaluate(req, { signal: controller.signal });
    const noul = extractNoulScore(res?.answers?.ping_check);
    return {
      ok: true,
      latencyMs: Date.now() - start,
      model: res?.model || config.decisionDirector.model || "connection-default",
      message: `Connected (${Date.now() - start}ms \xB7 noul=${noul.probability.toFixed(2)})`
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err)
    };
  } finally {
    clearTimeout(timer);
  }
}

// src/backend/parsers/xmlHealer.ts
var BLOCK_TAGS_TO_HEAL = [
  "World_State",
  "Status",
  "Relations",
  "choices",
  "NPC_Inner_Chatter",
  "scene"
];
function healWeftXml(rawText) {
  let text = rawText;
  const healedTags = [];
  for (const tag of BLOCK_TAGS_TO_HEAL) {
    const openRe = new RegExp(`<${tag}(?:\\s[^>]*)?>`, "gi");
    const closeRe = new RegExp(`</${tag}\\s*>`, "gi");
    const openMatches = text.match(openRe)?.length ?? 0;
    const closeMatches = text.match(closeRe)?.length ?? 0;
    if (openMatches > closeMatches) {
      const missing = openMatches - closeMatches;
      for (let i = 0; i < missing; i++) {
        text += `
</${tag}>`;
        healedTags.push(tag);
      }
    }
  }
  return {
    text,
    healed: healedTags.length > 0,
    healedTags
  };
}
function parseTagAttributes(attrString) {
  const attrs = {};
  if (!attrString) return attrs;
  const attrRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match;
  while ((match = attrRe.exec(attrString)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "true";
    attrs[key] = val.trim();
  }
  return attrs;
}
function stripHtmlTags(input) {
  return input.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

// src/backend/parsers/choicesParser.ts
function parseChoices(text) {
  const choicesBlockRe = /<choices[^>]*>([\s\S]*?)<\/choices>/gi;
  let lastBlock = null;
  let bm;
  while ((bm = choicesBlockRe.exec(text)) !== null) {
    lastBlock = bm[1];
  }
  if (!lastBlock) return [];
  const options = [];
  const cRe = /<c([^>]*)>([\s\S]*?)<\/c>/gi;
  let cm;
  let idx = 1;
  while ((cm = cRe.exec(lastBlock)) !== null) {
    const attrs = parseTagAttributes(cm[1]);
    const raw = cm[2].replace(/\s+/g, " ").trim();
    if (!raw) continue;
    const segments = raw.split("||").map((s) => s.trim());
    const main = segments[0] ?? "";
    const stakes = segments[1] ?? "";
    const requirement = segments[2] ?? "";
    const actionMatch = main.match(/\*([^*]+)\*/);
    const speechMatch = main.match(/"([^"]+)"/);
    const action = actionMatch ? actionMatch[1].trim() : main.replace(/"[^"]+"/g, "").trim();
    const speech = speechMatch ? speechMatch[1].trim() : "";
    options.push({
      index: idx++,
      kind: attrs.k || attrs.kind || "neutral",
      action,
      speech,
      stakes,
      requirement,
      raw
    });
  }
  return options;
}
function extractPlayerRollCommand(playerText) {
  const m = playerText.match(/\[roll:([a-zA-Z0-9_\-\s]+)\]/i);
  if (!m) return null;
  return {
    kind: m[1].trim().toLowerCase(),
    raw: m[0]
  };
}
function stripPlayerRollTags(playerText) {
  return playerText.replace(/\s*\[roll:[a-zA-Z0-9_\-\s]+\]\s*/gi, " ").trim();
}
function extractPlayerTimeskipCommand(playerText) {
  const m = playerText.match(/\[Skip:\s*([^\]]+)\]/i);
  return m ? m[1].trim() : null;
}

// src/backend/engine/promptBuilder.ts
function rollDiceForKind(kind, turn) {
  const d20 = Math.floor(Math.random() * 20) + 1;
  let outcome = "Mixed / Partial";
  if (d20 === 20) outcome = "Critical Success";
  else if (d20 >= 15) outcome = "Strong Success";
  else if (d20 >= 10) outcome = "Partial Success";
  else if (d20 >= 5) outcome = "Complication";
  else if (d20 > 1) outcome = "Failure";
  else outcome = "Critical Failure";
  return {
    id: `roll_${Date.now()}_${d20}`,
    source: "player",
    kind: kind || "check",
    expression: "1d20",
    roll: d20,
    total: d20,
    outcome,
    raw: `[${kind}] 1d20 -> ${d20} (${outcome})`,
    turn
  };
}
function processPlayerCommandsInMessages(messages, state, config) {
  const latestIdx = findLatestPlayerMessageIndex(messages);
  let latestPlayerText = "";
  let triggeredRoll = state.pendingRoll;
  let triggeredTimeskip = state.pendingTimeskip;
  const updated = messages.map((msg, idx) => {
    if (msg.role !== "user") return msg;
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
    triggeredTimeskip
  };
}
function buildPostHistoryDirectorBlock(state, config, decisionResult, activeRoll, activeTimeskip) {
  const lines = [];
  if (config.ownership.sceneClock !== "preset" && state.scene.location) {
    const clk = state.scene.clock;
    const timeStr = [clk.weekday, clk.day && clk.month ? `${clk.day} ${clk.month}` : "", clk.time24].filter(Boolean).join(", ");
    lines.push(
      `Scene Anchor: ${state.scene.location}${timeStr ? ` | ${timeStr}` : ""}${state.scene.mood ? ` | ${state.scene.mood}` : ""}. Maintain clock continuity.`
    );
  }
  if (config.ownership.worldState !== "preset") {
    const activeTimers = state.world.timers.filter((t) => !t.expired && t.remaining > 0);
    if (activeTimers.length > 0) {
      lines.push(
        `Active Timers (count DOWN): ${activeTimers.slice(0, 4).map((t) => `${t.label} (${t.remaining} ${t.unit})`).join("; ")}.`
      );
    }
    const activeSeeds = state.world.seeds.slice(0, 4);
    if (activeSeeds.length > 0) {
      lines.push(
        `Active Seeds (count UP): ${activeSeeds.map((s) => `${s.label} (${s.count}${s.max ? `/${s.max}` : ""})`).join("; ")}.`
      );
    }
  }
  if (config.ownership.dice !== "preset" && activeRoll) {
    lines.push(
      `Verified Dice Roll: ${activeRoll.kind} rolled ${activeRoll.total} on ${activeRoll.expression} (${activeRoll.outcome}). Honor this outcome directly in prose and emit a matching <Dice> block.`
    );
  }
  if (config.ownership.timeskip !== "preset" && activeTimeskip) {
    lines.push(
      `Requested Timeskip: "${activeTimeskip}". Advance the scene clock accurately and include a <Timeskip> summary block.`
    );
  }
  if (decisionResult.pacingCue) {
    lines.push(`Pacing Cue: ${decisionResult.pacingCue}`);
  }
  for (const mod of decisionResult.activatedModules) {
    lines.push(`Directive [${mod.name}]: ${mod.directive}`);
  }
  if (lines.length === 0) return null;
  return `[WEFT COMPANION DIRECTOR \u2014 POST-HISTORY GUIDANCE]
${lines.join("\n")}
[/WEFT COMPANION DIRECTOR]`;
}
function appendPostHistoryDirectorMessage(messages, directorText) {
  if (!directorText) return messages;
  return [
    ...messages,
    {
      role: "system",
      content: directorText
    }
  ];
}

// src/backend/parsers/sceneParser.ts
var WEEKDAY_MAP = {
  sun: "Sunday",
  sunday: "Sunday",
  mon: "Monday",
  monday: "Monday",
  tue: "Tuesday",
  tues: "Tuesday",
  tuesday: "Tuesday",
  wed: "Wednesday",
  wednesday: "Wednesday",
  thu: "Thursday",
  thur: "Thursday",
  thurs: "Thursday",
  thursday: "Thursday",
  fri: "Friday",
  friday: "Friday",
  sat: "Saturday",
  saturday: "Saturday"
};
function parseClockSegment(raw) {
  const cleaned = raw.trim();
  let weekday = "";
  let day = null;
  let month = "";
  let time24 = "";
  let minutesOfDay = null;
  const weekdayMatch = cleaned.match(/\b(Sun(?:day)?|Mon(?:day)?|Tue(?:s(?:day)?)?|Wed(?:nesday)?|Thu(?:r(?:s(?:day)?)?)?|Fri(?:day)?|Sat(?:urday)?)\b/i);
  if (weekdayMatch) {
    weekday = WEEKDAY_MAP[weekdayMatch[1].toLowerCase()] ?? weekdayMatch[1];
  }
  const dayMonthMatch = cleaned.match(/\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b/i) ?? cleaned.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})\b/i);
  if (dayMonthMatch) {
    if (/^\d+$/.test(dayMonthMatch[1])) {
      day = Number.parseInt(dayMonthMatch[1], 10);
      month = dayMonthMatch[2];
    } else {
      month = dayMonthMatch[1];
      day = Number.parseInt(dayMonthMatch[2], 10);
    }
  }
  const time12Match = cleaned.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)\b/i);
  const time24Match = cleaned.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (time12Match) {
    let h = Number.parseInt(time12Match[1], 10);
    const m = Number.parseInt(time12Match[2], 10);
    const mer = time12Match[3].toLowerCase();
    if (mer === "pm" && h < 12) h += 12;
    if (mer === "am" && h === 12) h = 0;
    time24 = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    minutesOfDay = h * 60 + m;
  } else if (time24Match) {
    const h = Number.parseInt(time24Match[1], 10);
    const m = Number.parseInt(time24Match[2], 10);
    time24 = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    minutesOfDay = h * 60 + m;
  }
  return {
    weekday,
    day,
    month,
    time24,
    minutesOfDay,
    rawDateLabel: cleaned,
    dayIndex: 0
  };
}
function nextWeekday(weekday) {
  const idx = WEEKDAYS.findIndex((w) => w.toLowerCase() === weekday.toLowerCase());
  if (idx < 0) return weekday;
  return WEEKDAYS[(idx + 1) % WEEKDAYS.length];
}
function validateClockTransition(prev, next, hasTimeskip) {
  const merged = {
    weekday: next.weekday || prev.weekday,
    day: next.day ?? prev.day,
    month: next.month || prev.month,
    time24: next.time24 || prev.time24,
    minutesOfDay: next.minutesOfDay ?? prev.minutesOfDay,
    rawDateLabel: next.rawDateLabel || prev.rawDateLabel,
    dayIndex: prev.dayIndex
  };
  let warning = null;
  if (!hasTimeskip && prev.minutesOfDay !== null && next.minutesOfDay !== null && next.minutesOfDay < prev.minutesOfDay) {
    const crossedMidnight = prev.minutesOfDay >= 18 * 60 && next.minutesOfDay <= 6 * 60;
    if (crossedMidnight) {
      merged.dayIndex = prev.dayIndex + 1;
      if (prev.weekday && next.weekday && prev.weekday.toLowerCase() === next.weekday.toLowerCase()) {
        const expected = nextWeekday(prev.weekday);
        merged.weekday = expected;
        if (prev.day !== null && next.day === prev.day) {
          merged.day = prev.day + 1;
        }
        warning = `Midnight rollover auto-advanced weekday from ${prev.weekday} to ${expected}.`;
      }
    }
  } else if (prev.day !== null && next.day !== null && next.day > prev.day) {
    merged.dayIndex = prev.dayIndex + (next.day - prev.day);
  }
  return { clock: merged, warning };
}
function parseSceneTag(text) {
  const sceneRe = /<scene([^>]*)>([\s\S]*?)<\/scene>/gi;
  let lastMatch = null;
  let m;
  while ((m = sceneRe.exec(text)) !== null) {
    lastMatch = m;
  }
  if (!lastMatch) return null;
  const attrs = parseTagAttributes(lastMatch[1]);
  const inner = lastMatch[2].replace(/\s+/g, " ").trim();
  const parts = inner.split("|").map((p) => p.trim()).filter(Boolean);
  const location = parts[0] ?? "";
  const datePart = parts[1] ?? "";
  const mood = parts.slice(2).join(" | ");
  const style = "cine" in attrs ? "cine" : "slim" in attrs ? "slim" : "plain";
  const theme = attrs.th || attrs.theme || "crimson";
  return {
    location,
    mood,
    style,
    theme,
    raw: inner,
    clock: parseClockSegment(datePart)
  };
}

// src/backend/parsers/worldStateParser.ts
function parseKeyValueLines(block) {
  const out = {};
  const lines = block.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const colonIdx = line.indexOf(":");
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
function parseNumberOrNull(raw) {
  if (!raw) return null;
  const m = raw.match(/-?\d+/);
  return m ? Number.parseInt(m[0], 10) : null;
}
function parseWorldState(text) {
  const result = {
    pcFields: {},
    npcs: [],
    offscreen: [],
    threads: [],
    seeds: [],
    timers: [],
    arc: null,
    phase: null
  };
  const wsRe = /<World_State[^>]*>([\s\S]*?)<\/World_State>/gi;
  let wsMatch;
  while ((wsMatch = wsRe.exec(text)) !== null) {
    const body = wsMatch[1];
    const pcRe = /<pc[^>]*>([\s\S]*?)<\/pc>/gi;
    let pcMatch;
    while ((pcMatch = pcRe.exec(body)) !== null) {
      Object.assign(result.pcFields, parseKeyValueLines(pcMatch[1]));
    }
    const npcRe = /<npc([^>]*)>([\s\S]*?)<\/npc>/gi;
    let npcMatch;
    while ((npcMatch = npcRe.exec(body)) !== null) {
      const attrs = parseTagAttributes(npcMatch[1]);
      const fields = parseKeyValueLines(npcMatch[2]);
      const name = attrs.name || attrs.n || fields.name || fields.npc || "";
      if (name) {
        result.npcs.push({ name: name.trim(), fields });
      }
    }
    const offRe = /<off[^>]*>([\s\S]*?)<\/off>/gi;
    let offMatch;
    while ((offMatch = offRe.exec(body)) !== null) {
      const lines = offMatch[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      for (const line of lines) {
        const parts = line.split("|").map((p) => p.trim());
        const head = parts[0] ?? "";
        const colonIdx = head.indexOf(":");
        if (colonIdx <= 0) continue;
        const name = head.slice(0, colonIdx).trim();
        const activity = head.slice(colonIdx + 1).trim();
        let bond = null;
        let spark = null;
        for (const p of parts.slice(1)) {
          if (/^bond\b/i.test(p)) bond = parseNumberOrNull(p);
          else if (/^spark\b/i.test(p)) spark = parseNumberOrNull(p);
        }
        if (name) {
          result.offscreen.push({ name, activity, bond, spark });
        }
      }
    }
    const threadRe = /<thread[^>]*>([\s\S]*?)<\/thread>/gi;
    let tMatch;
    while ((tMatch = threadRe.exec(body)) !== null) {
      const val = tMatch[1].replace(/\s+/g, " ").trim();
      if (val) result.threads.push(val);
    }
    const seedRe = /<seed[^>]*>([\s\S]*?)<\/seed>/gi;
    let sMatch;
    while ((sMatch = seedRe.exec(body)) !== null) {
      const raw = sMatch[1].replace(/\s+/g, " ").trim();
      if (!raw) continue;
      const fracMatch = raw.match(/^(.*?)\s*(?:\(|\||:|—|-)?\s*(\d+)\s*\/\s*(\d+)\)?$/);
      const countMatch = raw.match(/^(.*?)\s*(?:\||:|—)\s*(\d+)$/);
      if (fracMatch) {
        result.seeds.push({
          label: fracMatch[1].trim(),
          count: Number.parseInt(fracMatch[2], 10),
          max: Number.parseInt(fracMatch[3], 10),
          raw
        });
      } else if (countMatch) {
        result.seeds.push({
          label: countMatch[1].trim(),
          count: Number.parseInt(countMatch[2], 10),
          max: null,
          raw
        });
      } else {
        result.seeds.push({ label: raw, count: 1, max: null, raw });
      }
    }
    const timerRe = /<timer[^>]*>([\s\S]*?)<\/timer>/gi;
    let tmMatch;
    while ((tmMatch = timerRe.exec(body)) !== null) {
      const raw = tmMatch[1].replace(/\s+/g, " ").trim();
      if (!raw) continue;
      const m = raw.match(/^(.*?)\s*(?::|\||—|-)\s*(\d+)\s*([a-zA-Z]*)$/);
      if (m) {
        result.timers.push({
          label: m[1].trim(),
          remaining: Number.parseInt(m[2], 10),
          unit: m[3].trim() || "turns",
          raw
        });
      } else {
        result.timers.push({
          label: raw,
          remaining: 1,
          unit: "turns",
          raw
        });
      }
    }
    const arcMatch = body.match(/<arc[^>]*>([\s\S]*?)<\/arc>/i);
    if (arcMatch) result.arc = arcMatch[1].replace(/\s+/g, " ").trim();
    const phaseMatch = body.match(/<phase[^>]*>([\s\S]*?)<\/phase>/i);
    if (phaseMatch) result.phase = phaseMatch[1].replace(/\s+/g, " ").trim();
  }
  return result;
}

// src/backend/parsers/relationsParser.ts
function parseRelations(text) {
  const results = [];
  const blockRe = /<Relations[^>]*>([\s\S]*?)<\/Relations>/gi;
  let blockMatch;
  while ((blockMatch = blockRe.exec(text)) !== null) {
    const body = blockMatch[1];
    const rpRe = /<rp([^>]*)>([\s\S]*?)<\/rp>/gi;
    let rpMatch;
    while ((rpMatch = rpRe.exec(body)) !== null) {
      const attrs = parseTagAttributes(rpMatch[1]);
      const name = (attrs.n || attrs.name || "").trim();
      if (!name) continue;
      const inner = rpMatch[2];
      const links = [];
      const rrRe = /<rr([^>]*)>([\s\S]*?)<\/rr>/gi;
      let rrMatch;
      while ((rrMatch = rrRe.exec(inner)) !== null) {
        const rrAttrs = parseTagAttributes(rrMatch[1]);
        const raw = rrMatch[2].replace(/\s+/g, " ").trim();
        if (!raw) continue;
        const parts = raw.split("|").map((p) => p.trim()).filter(Boolean);
        let target = rrAttrs.to || rrAttrs.t || "";
        let label = "";
        let attitude = "";
        if (!target && parts.length > 0) {
          const arrowParts = parts[0].split(/->|→|:/).map((p) => p.trim());
          if (arrowParts.length >= 2) {
            target = arrowParts[0];
            label = arrowParts.slice(1).join(": ");
          } else {
            target = parts[0];
          }
        }
        if (parts.length >= 2 && !label) {
          label = parts[1];
        } else if (parts.length >= 2) {
          attitude = parts.slice(1).join(" | ");
        }
        if (parts.length >= 3 && !attitude) {
          attitude = parts.slice(2).join(" | ");
        }
        if (target) {
          links.push({ target, label, attitude, raw });
        }
      }
      const attributes = [];
      const raRe = /<ra[^>]*>([\s\S]*?)<\/ra>/gi;
      let raMatch;
      while ((raMatch = raRe.exec(inner)) !== null) {
        const pieces = raMatch[1].split("|").map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
        attributes.push(...pieces);
      }
      results.push({ name, links, attributes });
    }
  }
  return results;
}

// src/backend/parsers/statusParser.ts
function extractTagValue(body, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i");
  const m = body.match(re);
  return m ? m[1].replace(/\s+/g, " ").trim() : null;
}
function extractAllTagValues(body, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "gi");
  const out = [];
  let m;
  while ((m = re.exec(body)) !== null) {
    const val = m[1].replace(/\s+/g, " ").trim();
    if (val) out.push(val);
  }
  return out;
}
function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}
var STAT_TAGS = ["str", "dex", "agi", "con", "vit", "int", "wis", "cha", "lck", "per", "end"];
function parseStatusBlock(text) {
  const statusRe = /<Status[^>]*>([\s\S]*?)<\/Status>/gi;
  let lastMatch = null;
  let m;
  while ((m = statusRe.exec(text)) !== null) {
    lastMatch = m;
  }
  if (!lastMatch) return null;
  const body = lastMatch[1];
  const parsed = {};
  const nm = extractTagValue(body, "nm") ?? extractTagValue(body, "name");
  if (nm !== null) parsed.name = nm;
  const lv = extractTagValue(body, "lv") ?? extractTagValue(body, "level");
  if (lv !== null) {
    const num = Number.parseInt(lv.replace(/[^\d-]/g, ""), 10);
    if (Number.isFinite(num)) parsed.level = num;
  }
  const hp = extractTagValue(body, "hp");
  if (hp !== null) parsed.hp = hp;
  const mp = extractTagValue(body, "mp");
  if (mp !== null) parsed.mp = mp;
  const sp = extractTagValue(body, "sp");
  if (sp !== null) parsed.sp = sp;
  const xp = extractTagValue(body, "xp");
  if (xp !== null) parsed.xp = xp;
  const pts = extractTagValue(body, "pts");
  if (pts !== null) {
    const num = Number.parseInt(pts.replace(/[^\d-]/g, ""), 10);
    if (Number.isFinite(num)) parsed.points = num;
  }
  const cash = extractTagValue(body, "cash");
  if (cash !== null) parsed.cash = cash;
  const stats = {};
  for (const st of STAT_TAGS) {
    const val = extractTagValue(body, st);
    if (val !== null) {
      stats[st.toUpperCase()] = val;
    }
  }
  if (Object.keys(stats).length > 0) {
    parsed.stats = stats;
  }
  const wpnBlock = extractTagValue(body, "wpn");
  if (wpnBlock !== null) {
    const items = extractAllTagValues(body.match(/<wpn[^>]*>([\s\S]*?)<\/wpn>/i)?.[1] ?? "", "it");
    parsed.weapons = items.length > 0 ? items : wpnBlock ? [wpnBlock] : [];
  }
  const bagBlockMatch = body.match(/<bag[^>]*>([\s\S]*?)<\/bag>/i);
  if (bagBlockMatch) {
    const items = extractAllTagValues(bagBlockMatch[1], "itm");
    const altItems = items.length > 0 ? items : extractAllTagValues(bagBlockMatch[1], "it");
    parsed.bag = altItems;
  }
  const fxList = extractAllTagValues(body, "fx");
  if (fxList.length > 0) {
    parsed.effects = fxList.map((raw) => {
      const turnMatch = raw.match(/\((\d+)\s*(?:t|turn|turns)\)/i);
      const remainingTurns = turnMatch ? Number.parseInt(turnMatch[1], 10) : null;
      const name = raw.replace(/\(\d+\s*(?:t|turn|turns)\)/i, "").trim();
      return { name: name || raw, remainingTurns, raw };
    });
  }
  const questsBlockMatch = body.match(/<quests[^>]*>([\s\S]*?)<\/quests>/i);
  if (questsBlockMatch) {
    const quests = [];
    const qRe = /<quest([^>]*)>([\s\S]*?)<\/quest>/gi;
    let qm;
    while ((qm = qRe.exec(questsBlockMatch[1])) !== null) {
      const qAttrs = parseTagAttributes(qm[1]);
      const qBody = qm[2];
      const title = extractTagValue(qBody, "qt") ?? qAttrs.title ?? qAttrs.n ?? "";
      if (!title) continue;
      const objectives = [];
      const obRe = /<ob([^>]*)>([\s\S]*?)<\/ob>/gi;
      let obm;
      while ((obm = obRe.exec(qBody)) !== null) {
        const obAttrs = parseTagAttributes(obm[1]);
        const done = obAttrs.x === "1" || obAttrs.done === "true" || obAttrs.checked === "1";
        const obText = obm[2].replace(/\s+/g, " ").trim();
        if (obText) objectives.push({ text: obText, done });
      }
      const reward = extractTagValue(qBody, "rw") ?? "";
      const penalty = extractTagValue(qBody, "pn") ?? "";
      const allDone = objectives.length > 0 && objectives.every((o) => o.done);
      const status = qAttrs.status === "failed" ? "failed" : qAttrs.status === "completed" || allDone ? "completed" : "active";
      quests.push({
        id: slugify(title),
        title,
        objectives,
        reward,
        penalty,
        status,
        updatedAtTurn: 0
      });
    }
    parsed.quests = quests;
  }
  return parsed;
}

// src/backend/parsers/codexParser.ts
function parseCodexElements(text) {
  const out = {
    lore: [],
    items: [],
    notices: [],
    artifacts: [],
    dice: [],
    timeskips: [],
    chatter: []
  };
  const itemRe = /<item([^>]*)>([\s\S]*?)<\/item>/gi;
  let im;
  while ((im = itemRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(im[1]);
    const inner = stripHtmlTags(im[2]);
    const parts = inner.split("|").map((p) => p.trim());
    const title = parts[0] ?? "";
    if (!title) continue;
    out.items.push({
      title,
      kind: attrs.k || attrs.kind || "item",
      theme: attrs.th || attrs.theme || "crimson",
      description: parts[1] ?? "",
      detail: parts.slice(2).join(" | ")
    });
  }
  const noticeRe = /<Notice([^>]*)>([\s\S]*?)<\/Notice>/gi;
  let nm;
  while ((nm = noticeRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(nm[1]);
    const body = stripHtmlTags(nm[2]);
    if (body) {
      out.notices.push({
        kind: attrs.k || attrs.kind || "info",
        text: body
      });
    }
  }
  const loreRe = /<lore([^>]*)>([\s\S]*?)<\/lore>/gi;
  let lm;
  while ((lm = loreRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(lm[1]);
    const term = (attrs.term || attrs.t || "").trim();
    const def = stripHtmlTags(lm[2]);
    if (term) {
      out.lore.push({ term, definition: def });
    }
  }
  const noteRe = /<note([^>]*)>([\s\S]*?)<\/note>/gi;
  let noteM;
  while ((noteM = noteRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(noteM[1]);
    const body = noteM[2].trim();
    if (body) {
      out.artifacts.push({
        kind: "note",
        title: attrs.title || (attrs.from ? `Note from ${attrs.from}` : "Note"),
        from: attrs.from,
        theme: attrs.th || attrs.theme,
        body
      });
    }
  }
  const signRe = /<sign([^>]*)>([\s\S]*?)<\/sign>/gi;
  let signM;
  while ((signM = signRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(signM[1]);
    const body = signM[2].trim();
    if (body) {
      out.artifacts.push({
        kind: "sign",
        title: attrs.title || "Sign",
        theme: attrs.th || attrs.theme,
        body
      });
    }
  }
  const screenRe = /<screen([^>]*)>([\s\S]*?)<\/screen>/gi;
  let scrM;
  while ((scrM = screenRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(scrM[1]);
    const body = scrM[2].trim();
    if (body) {
      out.artifacts.push({
        kind: "screen",
        title: attrs.title || "Screen",
        theme: attrs.th || attrs.theme,
        body
      });
    }
  }
  const recRe = /\[RECORD:\s*([^\]]+)\]([\s\S]*?)\[\/RECORD\]/gi;
  let recM;
  while ((recM = recRe.exec(text)) !== null) {
    const title = recM[1].trim();
    const body = recM[2].trim();
    if (title || body) {
      out.artifacts.push({
        kind: "record",
        title: title || "Record",
        body
      });
    }
  }
  const diceRe = /<Dice([^>]*)>([\s\S]*?)<\/Dice>/gi;
  let dm;
  while ((dm = diceRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(dm[1]);
    const raw = stripHtmlTags(dm[2]);
    if (!raw) continue;
    const exprMatch = raw.match(/\b(\d*d\d+(?:\s*[+-]\s*\d+)?)\b/i);
    const totalMatch = raw.match(/(?:=|total[:\s]*|->|→)\s*(\d+)/i);
    const rollMatch = raw.match(/\[(\d+)\]|\((\d+)\)/);
    const parts = raw.split("|").map((p) => p.trim());
    out.dice.push({
      source: "model",
      kind: attrs.k || attrs.kind || parts[0] || "check",
      expression: exprMatch ? exprMatch[1] : "",
      roll: rollMatch ? Number.parseInt(rollMatch[1] ?? rollMatch[2], 10) : null,
      total: totalMatch ? Number.parseInt(totalMatch[1], 10) : null,
      outcome: parts.length > 1 ? parts[parts.length - 1] : raw,
      raw
    });
  }
  const tsRe = /<Timeskip([^>]*)>([\s\S]*?)<\/Timeskip>/gi;
  let tsm;
  while ((tsm = tsRe.exec(text)) !== null) {
    const attrs = parseTagAttributes(tsm[1]);
    const raw = stripHtmlTags(tsm[2]);
    if (!raw) continue;
    const parts = raw.split("|").map((p) => p.trim());
    out.timeskips.push({
      duration: attrs.d || attrs.duration || parts[0] || "Timeskip",
      summary: parts.length > 1 ? parts.slice(1).join(" | ") : raw,
      raw
    });
  }
  const chatterRe = /<NPC_Inner_Chatter[^>]*>([\s\S]*?)<\/NPC_Inner_Chatter>/gi;
  let chm;
  while ((chm = chatterRe.exec(text)) !== null) {
    const lines = chm[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const clean = stripHtmlTags(line);
      const colonIdx = clean.indexOf(":");
      if (colonIdx > 0) {
        out.chatter.push({
          speaker: clean.slice(0, colonIdx).trim(),
          text: clean.slice(colonIdx + 1).trim()
        });
      } else if (clean) {
        out.chatter.push({ speaker: "Overheard", text: clean });
      }
    }
  }
  return out;
}

// src/backend/parsers/commsParser.ts
function extractBlocks(text, startMarker, endMarker) {
  const escapedStart = startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const escapedEnd = endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${escapedStart}([\\s\\S]*?)${escapedEnd}`, "gi");
  const blocks = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    blocks.push(m[1]);
  }
  return blocks;
}
function parseCommsBlocks(text) {
  const threads = [];
  const phoneBlocks = extractBlocks(text, "<!-- PHONE_MESSAGES_START -->", "<!-- PHONE_MESSAGES_END -->");
  for (const block of phoneBlocks) {
    let title = "Phone Messages";
    const messages = [];
    const replies = [];
    const participants = /* @__PURE__ */ new Set();
    const phoneMatch = block.match(/\[phone\]([\s\S]*?)\[\/phone\]/i);
    if (phoneMatch) {
      title = phoneMatch[1].split("|")[0].trim() || title;
    }
    const msgRe = /\[imsg([^\]]*)\]([\s\S]*?)\[\/imsg\]/gi;
    let mm;
    while ((mm = msgRe.exec(block)) !== null) {
      const meta = mm[1].trim();
      const body = mm[2].trim();
      const parts = body.split("|").map((p) => p.trim());
      let sender = meta.replace(/^[:=\s]+/, "") || "";
      let msgText = body;
      let timestamp;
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
        messages.push({ sender: sender || "Contact", text: msgText, timestamp, isSelf });
      }
    }
    const repMatch = block.match(/\[imreplies\]([\s\S]*?)\[\/imreplies\]/i);
    if (repMatch) {
      replies.push(
        ...repMatch[1].split(/\||\r?\n/).map((r) => r.trim()).filter(Boolean)
      );
    }
    if (messages.length > 0 || replies.length > 0) {
      threads.push({
        platform: "phone",
        title,
        participants: Array.from(participants),
        messages,
        replies
      });
    }
  }
  const dcBlocks = extractBlocks(text, "<!-- DC_START -->", "<!-- DC_END -->");
  for (const block of dcBlocks) {
    let title = "#general";
    const participants = [];
    const messages = [];
    const replies = [];
    const chMatch = block.match(/\[dcchannel\]([\s\S]*?)\[\/dcchannel\]/i);
    if (chMatch) title = chMatch[1].trim();
    const memMatch = block.match(/\[dcmembers\]([\s\S]*?)\[\/dcmembers\]/i);
    if (memMatch) {
      participants.push(
        ...memMatch[1].split(/[,|]/).map((s) => s.trim()).filter(Boolean)
      );
    }
    const msgRe = /\[dcmsg\]([\s\S]*?)\[\/dcmsg\]/gi;
    let mm;
    while ((mm = msgRe.exec(block)) !== null) {
      const parts = mm[1].split("|").map((p) => p.trim());
      const sender = parts[0] || "User";
      const msgText = parts[1] ?? parts[0] ?? "";
      const timestamp = parts[2];
      if (msgText) messages.push({ sender, text: msgText, timestamp });
    }
    const repMatch = block.match(/\[dcreplies\]([\s\S]*?)\[\/dcreplies\]/i);
    if (repMatch) {
      replies.push(
        ...repMatch[1].split(/\||\r?\n/).map((r) => r.trim()).filter(Boolean)
      );
    }
    if (messages.length > 0 || replies.length > 0) {
      threads.push({ platform: "discord", title, participants, messages, replies });
    }
  }
  const twBlocks = extractBlocks(text, "<!-- TW_START -->", "<!-- TW_END -->");
  for (const block of twBlocks) {
    let title = "Social Feed";
    const participants = /* @__PURE__ */ new Set();
    const messages = [];
    const replies = [];
    const postRe = /\[twpost\]([\s\S]*?)\[\/twpost\]/gi;
    let pm;
    while ((pm = postRe.exec(block)) !== null) {
      const parts = pm[1].split("|").map((p) => p.trim());
      const sender = parts[0] || "@user";
      const msgText = parts[1] ?? parts[0] ?? "";
      const timestamp = parts[2];
      participants.add(sender);
      title = sender;
      if (msgText) messages.push({ sender, text: msgText, timestamp });
    }
    const repRe = /\[twreply\]([\s\S]*?)\[\/twreply\]/gi;
    let rm;
    while ((rm = repRe.exec(block)) !== null) {
      const parts = rm[1].split("|").map((p) => p.trim());
      const sender = parts[0] || "@reply";
      const msgText = parts[1] ?? parts[0] ?? "";
      participants.add(sender);
      if (msgText) messages.push({ sender, text: msgText });
    }
    const actMatch = block.match(/\[twactions\]([\s\S]*?)\[\/twactions\]/i);
    if (actMatch) {
      replies.push(
        ...actMatch[1].split(/\||\r?\n/).map((r) => r.trim()).filter(Boolean)
      );
    }
    if (messages.length > 0 || replies.length > 0) {
      threads.push({
        platform: "twitter",
        title,
        participants: Array.from(participants),
        messages,
        replies
      });
    }
  }
  return threads;
}

// src/backend/parsers/index.ts
function parseTurnOutput(rawText, healUnclosed = true) {
  const healed = healUnclosed ? healWeftXml(rawText) : { text: rawText, healed: false, healedTags: [] };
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
    chatter: codex.chatter
  };
}

// src/backend/engine/reconciler.ts
function normalizeKey(input) {
  return input.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}
function parseIntField(val) {
  if (!val) return null;
  const m = val.match(/-?\d+/);
  return m ? Number.parseInt(m[0], 10) : null;
}
function ensureCastMember(state, name, turn) {
  const key = normalizeKey(name);
  let member = state.cast[key];
  if (!member) {
    member = {
      id: key,
      name: name.trim(),
      isPc: false,
      location: "",
      mood: "",
      bond: null,
      spark: null,
      heat: null,
      thinking: "",
      want: "",
      secret: "",
      offscreen: "",
      relations: [],
      attributes: [],
      extraFields: {},
      lastSeenTurn: turn
    };
    state.cast[key] = member;
  } else {
    member.lastSeenTurn = turn;
  }
  return member;
}
function reconcileTurn(state, opts) {
  const swipeId = opts.swipeId || "default";
  const contentHash = computeContentHash(opts.rawContent);
  const existing = state.processedMessages[opts.messageId];
  if (existing && existing.swipeId === swipeId && existing.contentHash === contentHash) {
    return { applied: false, reason: "duplicate", turnNumber: existing.turnNumber };
  }
  const isReplacement = Boolean(existing);
  const turnNumber = existing ? existing.turnNumber : state.turnCount + 1;
  if (!existing) {
    state.turnCount = turnNumber;
  }
  state.processedMessages[opts.messageId] = {
    messageId: opts.messageId,
    swipeId,
    contentHash,
    turnNumber,
    processedAt: Date.now()
  };
  const { parsed, config } = opts;
  if (parsed.healed) {
    state.diagnostics.healedTagCount += parsed.healedTags.length;
  }
  if (parsed.scene) {
    const hasTimeskip = parsed.timeskips.length > 0;
    const { clock, warning } = config.guardrails.enforceClockContinuity ? validateClockTransition(state.scene.clock, parsed.scene.clock, hasTimeskip) : { clock: parsed.scene.clock, warning: null };
    if (warning) {
      state.diagnostics.clockRolloverWarnings = [
        ...state.diagnostics.clockRolloverWarnings.slice(-9),
        `Turn ${turnNumber}: ${warning}`
      ];
    }
    state.scene = {
      location: parsed.scene.location || state.scene.location,
      mood: parsed.scene.mood || state.scene.mood,
      style: parsed.scene.style,
      theme: parsed.scene.theme || state.scene.theme,
      raw: parsed.scene.raw || state.scene.raw,
      clock,
      updatedAtTurn: turnNumber
    };
  }
  if (Object.keys(parsed.pcFields).length > 0) {
    const pf = parsed.pcFields;
    if (pf.name) state.player.name = pf.name;
    if (pf.location || pf.loc) state.player.location = pf.location || pf.loc;
    if (pf.appearance || pf.look) state.player.appearance = pf.appearance || pf.look;
    for (const [k, v] of Object.entries(pf)) {
      if (!["name", "location", "loc", "appearance", "look"].includes(k)) {
        state.player.extraFields[k] = v;
      }
    }
  }
  if (parsed.status) {
    const st = parsed.status;
    if (st.name) state.player.name = st.name;
    if (st.level !== void 0 && st.level !== null) state.player.level = st.level;
    if (st.hp) state.player.hp = st.hp;
    if (st.mp) state.player.mp = st.mp;
    if (st.sp) state.player.sp = st.sp;
    if (st.xp) state.player.xp = st.xp;
    if (st.points !== void 0 && st.points !== null) state.player.points = st.points;
    if (st.cash) state.player.cash = st.cash;
    if (st.stats) state.player.stats = { ...state.player.stats, ...st.stats };
    if (st.weapons) state.player.weapons = st.weapons;
    if (st.bag) state.player.bag = st.bag;
    if (st.effects) {
      state.player.effects = st.effects.filter(
        (fx) => fx.remainingTurns === null || fx.remainingTurns > 0
      );
    } else if (!isReplacement && state.player.effects.length > 0) {
      state.player.effects = state.player.effects.map(
        (fx) => fx.remainingTurns !== null ? { ...fx, remainingTurns: fx.remainingTurns - 1 } : fx
      ).filter((fx) => fx.remainingTurns === null || fx.remainingTurns > 0);
    }
    if (st.quests) {
      for (const q of st.quests) {
        const idx = state.player.quests.findIndex((existingQ) => existingQ.id === q.id);
        const updatedQ = { ...q, updatedAtTurn: turnNumber };
        if (idx >= 0) {
          state.player.quests[idx] = updatedQ;
        } else {
          state.player.quests.push(updatedQ);
        }
      }
    }
  }
  for (const npc of parsed.npcs) {
    const member = ensureCastMember(state, npc.name, turnNumber);
    const f = npc.fields;
    if (f.location || f.loc) member.location = f.location || f.loc;
    if (f.mood || f.state) member.mood = f.mood || f.state;
    const bond = parseIntField(f.bond);
    if (bond !== null) member.bond = bond;
    const spark = parseIntField(f.spark);
    if (spark !== null) member.spark = spark;
    const heat = parseIntField(f.heat);
    if (heat !== null) member.heat = heat;
    if (f.thinking || f.think) member.thinking = f.thinking || f.think;
    if (f.want || f.wants) member.want = f.want || f.wants;
    if (f.secret) member.secret = f.secret;
    for (const [k, v] of Object.entries(f)) {
      if (![
        "name",
        "npc",
        "location",
        "loc",
        "mood",
        "state",
        "bond",
        "spark",
        "heat",
        "thinking",
        "think",
        "want",
        "wants",
        "secret"
      ].includes(k)) {
        member.extraFields[k] = v;
      }
    }
  }
  for (const off of parsed.offscreen) {
    const member = ensureCastMember(state, off.name, turnNumber);
    if (off.activity) member.offscreen = off.activity;
    if (off.bond !== null) member.bond = off.bond;
    if (off.spark !== null) member.spark = off.spark;
  }
  for (const rel of parsed.relations) {
    const member = ensureCastMember(state, rel.name, turnNumber);
    if (state.player.name && normalizeKey(rel.name) === normalizeKey(state.player.name)) {
      member.isPc = true;
    }
    if (rel.links.length > 0) {
      for (const link of rel.links) {
        const idx = member.relations.findIndex(
          (r) => normalizeKey(r.target) === normalizeKey(link.target)
        );
        if (idx >= 0) {
          member.relations[idx] = link;
        } else {
          member.relations.push(link);
        }
      }
    }
    if (rel.attributes.length > 0) {
      const merged = /* @__PURE__ */ new Set([...member.attributes, ...rel.attributes]);
      member.attributes = Array.from(merged);
    }
  }
  if (parsed.arc) state.world.arc = parsed.arc;
  if (parsed.phase) state.world.phase = parsed.phase;
  for (const tText of parsed.threads) {
    const id = normalizeKey(tText.slice(0, 48));
    const idx = state.world.threads.findIndex((t) => t.id === id);
    if (idx >= 0) {
      state.world.threads[idx] = { id, text: tText, status: "active", updatedAtTurn: turnNumber };
    } else {
      state.world.threads.push({ id, text: tText, status: "active", updatedAtTurn: turnNumber });
    }
  }
  for (const s of parsed.seeds) {
    const id = normalizeKey(s.label);
    const idx = state.world.seeds.findIndex((e) => e.id === id);
    if (idx >= 0) {
      const prev = state.world.seeds[idx];
      state.world.seeds[idx] = {
        id,
        label: s.label,
        count: Math.max(prev.count, s.count),
        max: s.max ?? prev.max,
        raw: s.raw,
        updatedAtTurn: turnNumber
      };
    } else {
      state.world.seeds.push({
        id,
        label: s.label,
        count: s.count,
        max: s.max,
        raw: s.raw,
        updatedAtTurn: turnNumber
      });
    }
  }
  for (const tm of parsed.timers) {
    const id = normalizeKey(tm.label);
    const idx = state.world.timers.findIndex((e) => e.id === id);
    const entry = {
      id,
      label: tm.label,
      remaining: tm.remaining,
      unit: tm.unit,
      expired: tm.remaining <= 0,
      raw: tm.raw,
      updatedAtTurn: turnNumber
    };
    if (idx >= 0) {
      state.world.timers[idx] = entry;
    } else {
      state.world.timers.push(entry);
    }
  }
  for (const ts of parsed.timeskips) {
    const dup = state.world.timeskips.some(
      (e) => e.turn === turnNumber && e.raw === ts.raw
    );
    if (!dup) {
      state.world.timeskips.push({
        turn: turnNumber,
        duration: ts.duration,
        summary: ts.summary,
        raw: ts.raw
      });
    }
  }
  for (const l of parsed.lore) {
    const key = normalizeKey(l.term);
    const existingLore = state.codex.lore[key];
    const isStub = !l.definition || l.definition.trim().toLowerCase() === l.term.trim().toLowerCase();
    if (!existingLore) {
      state.codex.lore[key] = {
        term: l.term,
        definition: isStub ? "" : l.definition,
        firstSeenTurn: turnNumber,
        lastSeenTurn: turnNumber
      };
    } else {
      existingLore.lastSeenTurn = turnNumber;
      if (!isStub && (!config.guardrails.preserveLoreDefinitions || !existingLore.definition || l.definition.length > existingLore.definition.length)) {
        existingLore.definition = l.definition;
      }
    }
  }
  for (const item of parsed.items) {
    const id = `${turnNumber}_${normalizeKey(item.title)}`;
    if (!state.codex.items.some((e) => e.id === id)) {
      state.codex.items.push({ ...item, id, turn: turnNumber });
    }
  }
  for (const notice of parsed.notices) {
    const id = `${turnNumber}_${computeContentHash(`${notice.kind}:${notice.text}`)}`;
    if (!state.codex.notices.some((e) => e.id === id)) {
      state.codex.notices.push({ id, kind: notice.kind, text: notice.text, turn: turnNumber });
    }
  }
  for (const art of parsed.artifacts) {
    const id = `${turnNumber}_${art.kind}_${computeContentHash(`${art.title}:${art.body}`)}`;
    if (!state.codex.artifacts.some((e) => e.id === id)) {
      state.codex.artifacts.push({ ...art, id, turn: turnNumber });
    }
  }
  for (const thread of parsed.comms) {
    const id = `${turnNumber}_${thread.platform}_${computeContentHash(
      `${thread.title}:${thread.messages.length}`
    )}`;
    if (!state.codex.comms.some((e) => e.id === id)) {
      state.codex.comms.push({ ...thread, id, turn: turnNumber });
    }
  }
  for (const d of parsed.dice) {
    const id = `${turnNumber}_dice_${computeContentHash(d.raw)}`;
    if (!state.codex.diceLog.some((e) => e.id === id)) {
      state.codex.diceLog.push({ ...d, id, turn: turnNumber });
    }
  }
  for (const ch of parsed.chatter) {
    const id = `${turnNumber}_ch_${computeContentHash(`${ch.speaker}:${ch.text}`)}`;
    if (!state.codex.chatter.some((e) => e.id === id)) {
      state.codex.chatter.push({ id, speaker: ch.speaker, text: ch.text, turn: turnNumber });
    }
  }
  if (parsed.choices.length > 0) {
    state.choices = parsed.choices;
  }
  state.pendingRoll = null;
  state.pendingTimeskip = null;
  state.diagnostics.lastPostTurnAt = Date.now();
  state.updatedAt = Date.now();
  return {
    applied: true,
    reason: isReplacement ? "replaced_swipe" : "applied",
    turnNumber
  };
}

// src/backend/engine/rebuild.ts
function getActiveMessageContent(msg) {
  if (Array.isArray(msg.swipes) && msg.swipes.length > 0 && typeof msg.activeSwipeIndex === "number" && msg.swipes[msg.activeSwipeIndex]) {
    const active = msg.swipes[msg.activeSwipeIndex];
    return {
      content: active.content ?? msg.content ?? "",
      swipeId: active.id ?? msg.swipeId ?? `swipe_${msg.activeSwipeIndex}`
    };
  }
  return {
    content: msg.content ?? "",
    swipeId: msg.swipeId ?? "default"
  };
}
function rebuildStateFromMessages(chatId, messages, config) {
  const fresh = createEmptyChatState(chatId);
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    if (!msg || msg.isHidden || msg.role !== "assistant") continue;
    const { content, swipeId } = getActiveMessageContent(msg);
    if (!content.trim()) continue;
    const parsed = parseTurnOutput(content, config.guardrails.healUnclosedTags);
    reconcileTurn(fresh, {
      messageId: msg.id || `msg_${i}`,
      swipeId,
      rawContent: content,
      parsed,
      config
    });
  }
  return fresh;
}

// src/backend/preset/schema.ts
function coercePresetVariableValue(def, rawValue) {
  switch (def.type) {
    case "switch": {
      if (typeof rawValue === "boolean") return rawValue ? 1 : 0;
      if (typeof rawValue === "number") return rawValue > 0 ? 1 : 0;
      if (typeof rawValue === "string") {
        const lower = rawValue.trim().toLowerCase();
        return lower === "1" || lower === "true" || lower === "on" ? 1 : 0;
      }
      return 0;
    }
    case "slider": {
      let num = typeof rawValue === "number" ? rawValue : Number(rawValue);
      if (!Number.isFinite(num)) {
        num = typeof def.default === "number" ? def.default : def.min ?? 0;
      }
      if (typeof def.min === "number") num = Math.max(def.min, num);
      if (typeof def.max === "number") num = Math.min(def.max, num);
      if (typeof def.step === "number" && def.step > 0) {
        const base = typeof def.min === "number" ? def.min : 0;
        num = base + Math.round((num - base) / def.step) * def.step;
      }
      return num;
    }
    case "select": {
      const str = String(rawValue ?? "");
      if (Array.isArray(def.options) && def.options.length > 0) {
        const exact = def.options.find((o) => o.id === str);
        if (exact) return exact.id;
        return def.options[0].id;
      }
      return str;
    }
    case "text":
    case "textarea":
    default:
      return rawValue === null || rawValue === void 0 ? "" : String(rawValue);
  }
}
function extractPresetVariables(preset) {
  const out = [];
  const pv = preset.metadata?.promptVariables ?? {};
  const blocks = Array.isArray(preset.prompt_order) ? preset.prompt_order : [];
  for (const block of blocks) {
    if (!Array.isArray(block.variables) || block.variables.length === 0) continue;
    const blockVals = pv[block.id] ?? {};
    for (const def of block.variables) {
      const rawVal = def.name in blockVals ? blockVals[def.name] : def.default ?? (def.type === "switch" ? 0 : def.type === "slider" ? def.min ?? 0 : "");
      out.push({
        blockId: block.id,
        blockName: block.name,
        name: def.name,
        label: def.label || def.name.replace(/_/g, " "),
        type: def.type,
        value: coercePresetVariableValue(def, rawVal),
        options: def.options,
        min: def.min,
        max: def.max,
        step: def.step
      });
    }
  }
  return out;
}

// src/backend/preset/bridge.ts
async function getActivePresetSnapshot(spindle, chatId) {
  if (!spindle.presets?.getActive || !spindle.presets?.get) {
    return {
      presetId: null,
      presetName: "",
      source: "none",
      cacheRevision: null,
      variables: [],
      error: "presets permission or API unavailable"
    };
  }
  try {
    const active = await spindle.presets.getActive(chatId);
    const presetId = active?.preset_id ?? null;
    if (!presetId) {
      return {
        presetId: null,
        presetName: "",
        source: active?.source ?? "none",
        cacheRevision: null,
        variables: []
      };
    }
    const preset = await spindle.presets.get(presetId);
    if (!preset) {
      return {
        presetId,
        presetName: "",
        source: active?.source ?? "none",
        cacheRevision: null,
        variables: [],
        error: `Preset ${presetId} not found`
      };
    }
    return {
      presetId: preset.id,
      presetName: preset.name,
      source: active?.source ?? "chat",
      cacheRevision: preset.cache_revision,
      variables: extractPresetVariables(preset)
    };
  } catch (err) {
    return {
      presetId: null,
      presetName: "",
      source: "none",
      cacheRevision: null,
      variables: [],
      error: err instanceof Error ? err.message : String(err)
    };
  }
}
async function updatePresetVariable(spindle, presetId, blockId, varName, rawValue) {
  if (!spindle.presets?.get || !spindle.presets?.update) {
    return { ok: false, error: "presets API unavailable" };
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const preset = await spindle.presets.get(presetId);
    if (!preset) return { ok: false, error: `Preset ${presetId} not found` };
    const block = preset.prompt_order?.find((b) => b.id === blockId);
    const varDef = block?.variables?.find((v) => v.name === varName);
    if (!block || !varDef) {
      return { ok: false, error: `Variable ${varName} not found on block ${blockId}` };
    }
    const coerced = coercePresetVariableValue(varDef, rawValue);
    const prevPv = preset.metadata?.promptVariables ?? {};
    const nextPv = {
      ...prevPv,
      [blockId]: {
        ...prevPv[blockId] ?? {},
        [varName]: coerced
      }
    };
    try {
      const updated = await spindle.presets.update(presetId, {
        expected_cache_revision: preset.cache_revision,
        metadata: {
          ...preset.metadata ?? {},
          promptVariables: nextPv
        }
      });
      return { ok: true, preset: updated };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isRevisionConflict = /revision|conflict|409/i.test(msg);
      if (isRevisionConflict && attempt === 0) {
        continue;
      }
      return { ok: false, error: msg };
    }
  }
  return { ok: false, error: "Failed to update preset after retry" };
}

// src/backend/runtime/correlation.ts
var DEFAULT_TTL_MS = 9e4;
var GenerationCoordinator = class {
  pendingByChat = /* @__PURE__ */ new Map();
  activeByGenId = /* @__PURE__ */ new Map();
  ttlMs;
  constructor(ttlMs = DEFAULT_TTL_MS) {
    this.ttlMs = ttlMs;
  }
  registerInterception(entry, signal) {
    this.pruneExpired();
    const record = {
      ...entry,
      startedAt: Date.now()
    };
    this.pendingByChat.set(entry.chatId, record);
    if (signal) {
      const onAbort = () => {
        const current = this.pendingByChat.get(entry.chatId);
        if (current === record) {
          this.pendingByChat.delete(entry.chatId);
        }
        if (record.generationId) {
          this.activeByGenId.delete(record.generationId);
        }
      };
      if (signal.aborted) {
        onAbort();
      } else {
        signal.addEventListener("abort", onAbort, { once: true });
      }
    }
    return record;
  }
  bindGenerationStarted(chatId, generationId) {
    this.pruneExpired();
    const pending = this.pendingByChat.get(chatId);
    if (!pending) return null;
    pending.generationId = generationId;
    this.activeByGenId.set(generationId, pending);
    return pending;
  }
  consumeGenerationEnded(chatId, generationId) {
    this.pruneExpired();
    if (generationId && this.activeByGenId.has(generationId)) {
      const rec = this.activeByGenId.get(generationId);
      this.activeByGenId.delete(generationId);
      if (this.pendingByChat.get(chatId) === rec) {
        this.pendingByChat.delete(chatId);
      }
      return rec;
    }
    const pending = this.pendingByChat.get(chatId) ?? null;
    if (pending) {
      this.pendingByChat.delete(chatId);
      if (pending.generationId) {
        this.activeByGenId.delete(pending.generationId);
      }
    }
    return pending;
  }
  clearStopped(chatId, generationId) {
    this.consumeGenerationEnded(chatId, generationId);
  }
  peek(chatId) {
    this.pruneExpired();
    return this.pendingByChat.get(chatId) ?? null;
  }
  pruneExpired() {
    const now = Date.now();
    for (const [chatId, rec] of this.pendingByChat.entries()) {
      if (now - rec.startedAt > this.ttlMs) {
        this.pendingByChat.delete(chatId);
        if (rec.generationId) {
          this.activeByGenId.delete(rec.generationId);
        }
      }
    }
    for (const [genId, rec] of this.activeByGenId.entries()) {
      if (now - rec.startedAt > this.ttlMs) {
        this.activeByGenId.delete(genId);
      }
    }
  }
};

// src/backend/storage/store.ts
var CONFIG_PATH = "config.json";
var MODULES_PATH = "modules.json";
function statePath(chatId) {
  const safe = chatId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `states/chat_${safe}.json`;
}
function mergeConfig(raw) {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_CONFIG);
  }
  const r = raw;
  return {
    schemaVersion: SCHEMA_VERSION,
    ownership: { ...DEFAULT_CONFIG.ownership, ...r.ownership ?? {} },
    decisionDirector: { ...DEFAULT_CONFIG.decisionDirector, ...r.decisionDirector ?? {} },
    guardrails: { ...DEFAULT_CONFIG.guardrails, ...r.guardrails ?? {} },
    ui: { ...DEFAULT_CONFIG.ui, ...r.ui ?? {} }
  };
}
function migrateChatState(chatId, raw) {
  const base = createEmptyChatState(chatId);
  if (!raw || typeof raw !== "object") return base;
  const r = raw;
  if (r.schemaVersion === SCHEMA_VERSION) {
    return {
      ...base,
      ...r,
      scene: { ...base.scene, ...r.scene ?? {}, clock: { ...base.scene.clock, ...r.scene?.clock ?? {} } },
      player: { ...base.player, ...r.player ?? {} },
      world: { ...base.world, ...r.world ?? {} },
      codex: { ...base.codex, ...r.codex ?? {} },
      diagnostics: { ...base.diagnostics, ...r.diagnostics ?? {} },
      processedMessages: r.processedMessages ?? {},
      cast: r.cast ?? {},
      choices: Array.isArray(r.choices) ? r.choices : []
    };
  }
  base.turnCount = typeof r.turnCount === "number" ? r.turnCount : 0;
  if (r.scene && typeof r.scene === "object") {
    base.scene.location = String(r.scene.location ?? "");
    base.scene.mood = String(r.scene.mood ?? "");
  }
  return base;
}
var WeftStore = class {
  spindle;
  configCache = null;
  modulesCache = null;
  stateCache = /* @__PURE__ */ new Map();
  constructor(spindle) {
    this.spindle = spindle;
  }
  async getConfig() {
    if (this.configCache) return this.configCache;
    try {
      const raw = await this.spindle.storage.read(CONFIG_PATH);
      this.configCache = raw ? mergeConfig(JSON.parse(raw)) : structuredClone(DEFAULT_CONFIG);
    } catch {
      this.configCache = structuredClone(DEFAULT_CONFIG);
    }
    return this.configCache;
  }
  async saveConfig(patch) {
    const current = await this.getConfig();
    const next = mergeConfig({
      ...current,
      ...patch,
      ownership: { ...current.ownership, ...patch.ownership ?? {} },
      decisionDirector: { ...current.decisionDirector, ...patch.decisionDirector ?? {} },
      guardrails: { ...current.guardrails, ...patch.guardrails ?? {} },
      ui: { ...current.ui, ...patch.ui ?? {} }
    });
    this.configCache = next;
    await this.spindle.storage.write(CONFIG_PATH, JSON.stringify(next, null, 2));
    return next;
  }
  async getModules() {
    if (this.modulesCache) return this.modulesCache;
    try {
      const raw = await this.spindle.storage.read(MODULES_PATH);
      const parsed = raw ? JSON.parse(raw) : null;
      this.modulesCache = Array.isArray(parsed) ? parsed : structuredClone(DEFAULT_MODULES);
    } catch {
      this.modulesCache = structuredClone(DEFAULT_MODULES);
    }
    return this.modulesCache;
  }
  async saveModules(modules) {
    this.modulesCache = modules;
    await this.spindle.storage.write(MODULES_PATH, JSON.stringify(modules, null, 2));
    return modules;
  }
  async getChatState(chatId) {
    const cached = this.stateCache.get(chatId);
    if (cached) return cached;
    try {
      const raw = await this.spindle.storage.read(statePath(chatId));
      const state = raw ? migrateChatState(chatId, JSON.parse(raw)) : createEmptyChatState(chatId);
      this.stateCache.set(chatId, state);
      return state;
    } catch {
      const fresh = createEmptyChatState(chatId);
      this.stateCache.set(chatId, fresh);
      return fresh;
    }
  }
  async saveChatState(state) {
    state.updatedAt = Date.now();
    this.stateCache.set(state.chatId, state);
    await this.spindle.storage.write(statePath(state.chatId), JSON.stringify(state, null, 2));
  }
  setCachedChatState(state) {
    this.stateCache.set(state.chatId, state);
  }
};

// src/backend.ts
function registerWeftBackend(spindle) {
  const store = new WeftStore(spindle);
  const coordinator = new GenerationCoordinator();
  const unsubscribers = [];
  let activeChatId = null;
  const broadcastState = (state) => {
    spindle.rpc.broadcast?.(RPC_EVENTS.STATE_UPDATED, state);
  };
  const resolveChatId = async (chatId) => {
    if (chatId) {
      activeChatId = chatId;
      return chatId;
    }
    if (activeChatId) return activeChatId;
    const fromHost = await spindle.chats?.getActiveChatId?.();
    if (fromHost) {
      activeChatId = fromHost;
      return fromHost;
    }
    return "default_chat";
  };
  const unsubInterceptor = spindle.registerInterceptor(
    async (messages, context) => {
      if (context.generationType === "quiet" || context.generationType === "impersonate") {
        return messages;
      }
      const chatId = context.chatId || await resolveChatId();
      activeChatId = chatId;
      const [config, modules, state] = await Promise.all([
        store.getConfig(),
        store.getModules(),
        store.getChatState(chatId)
      ]);
      const {
        messages: sanitizedMessages,
        latestPlayerText,
        triggeredRoll,
        triggeredTimeskip
      } = processPlayerCommandsInMessages(messages, state, config);
      if (triggeredRoll) {
        state.pendingRoll = triggeredRoll;
      }
      if (triggeredTimeskip) {
        state.pendingTimeskip = triggeredTimeskip;
      }
      const decisionResult = await runPreTurnDecisionDirector(
        spindle,
        state,
        config,
        modules,
        latestPlayerText,
        context.signal
      );
      state.diagnostics.lastPreTurnAt = Date.now();
      state.diagnostics.lastGenerationType = context.generationType;
      state.diagnostics.decisionCapabilityAvailable = hasDecisionsCapability(spindle);
      state.diagnostics.lastDecisionLatencyMs = decisionResult.latencyMs;
      state.diagnostics.lastDecisionMode = decisionResult.mode;
      state.diagnostics.lastDecisionError = decisionResult.error ?? null;
      state.diagnostics.lastInjectedModules = decisionResult.activatedModules.map((m) => m.id);
      state.diagnostics.lastPresetId = context.presetId;
      coordinator.registerInterception(
        {
          chatId,
          generationType: context.generationType,
          presetId: context.presetId,
          playerMessage: latestPlayerText,
          injectedModules: state.diagnostics.lastInjectedModules
        },
        context.signal
      );
      await store.saveChatState(state);
      const directorBlock = buildPostHistoryDirectorBlock(
        state,
        config,
        decisionResult,
        triggeredRoll,
        triggeredTimeskip
      );
      const finalMessages = appendPostHistoryDirectorMessage(sanitizedMessages, directorBlock);
      return {
        messages: finalMessages,
        breakdown: directorBlock ? [{ messageIndex: finalMessages.length - 1, name: "Weft Companion Director" }] : void 0
      };
    },
    { priority: 50, name: "Weft Companion Director" }
  );
  unsubscribers.push(unsubInterceptor);
  unsubscribers.push(
    spindle.events.on("GENERATION_STARTED", (payload) => {
      if (!payload?.chatId || !payload?.generationId) return;
      activeChatId = payload.chatId;
      coordinator.bindGenerationStarted(payload.chatId, payload.generationId);
    })
  );
  unsubscribers.push(
    spindle.events.on("GENERATION_STOPPED", (payload) => {
      if (!payload?.chatId) return;
      coordinator.clearStopped(payload.chatId, payload.generationId);
    })
  );
  unsubscribers.push(
    spindle.events.on("GENERATION_ENDED", async (payload) => {
      if (!payload?.chatId || payload.error) return;
      activeChatId = payload.chatId;
      coordinator.consumeGenerationEnded(payload.chatId, payload.generationId);
      const content = payload.content ?? "";
      if (!content.trim()) return;
      const [config, state] = await Promise.all([
        store.getConfig(),
        store.getChatState(payload.chatId)
      ]);
      const parsed = parseTurnOutput(content, config.guardrails.healUnclosedTags);
      const res = reconcileTurn(state, {
        messageId: payload.messageId || `gen_${payload.generationId || Date.now()}`,
        rawContent: content,
        parsed,
        config
      });
      if (res.applied) {
        await store.saveChatState(state);
        broadcastState(state);
        if (config.decisionDirector.enabled && config.decisionDirector.postTurnEnabled) {
          void runPostTurnDecisionDirector(spindle, state, config, content).then(async (postRes) => {
            if (postRes.mode !== "model") return;
            const latest = await store.getChatState(payload.chatId);
            const noteParts = [];
            if (postRes.salienceScore !== null) noteParts.push(`Salience ${postRes.salienceScore.toFixed(1)}/10`);
            if (postRes.relationshipShift) noteParts.push(`Shift: ${postRes.relationshipShift}`);
            if (postRes.unresolvedPressure) noteParts.push("Unresolved pressure");
            if (noteParts.length > 0) {
              latest.codex.notices.push({
                id: `post_dd_${latest.turnCount}_${Date.now()}`,
                kind: "director",
                text: noteParts.join(" \xB7 "),
                turn: latest.turnCount
              });
              await store.saveChatState(latest);
              broadcastState(latest);
            }
          });
        }
      }
    })
  );
  const handleFullRebuild = async (chatId) => {
    if (!spindle.chats?.getMessages) return null;
    const [config, messages] = await Promise.all([
      store.getConfig(),
      spindle.chats.getMessages(chatId)
    ]);
    const rebuilt = rebuildStateFromMessages(chatId, messages ?? [], config);
    await store.saveChatState(rebuilt);
    broadcastState(rebuilt);
    return rebuilt;
  };
  unsubscribers.push(
    spindle.events.on("MESSAGE_SWIPED", async (payload) => {
      if (!payload?.chatId) return;
      if (payload.action === "navigated" || payload.action === "deleted") {
        await handleFullRebuild(payload.chatId);
      }
    })
  );
  unsubscribers.push(
    spindle.events.on("MESSAGE_EDITED", async (payload) => {
      if (payload?.chatId) await handleFullRebuild(payload.chatId);
    })
  );
  unsubscribers.push(
    spindle.events.on("MESSAGE_DELETED", async (payload) => {
      if (payload?.chatId) await handleFullRebuild(payload.chatId);
    })
  );
  unsubscribers.push(
    spindle.events.on("CHAT_SWITCHED", async (payload) => {
      if (!payload?.chatId) return;
      activeChatId = payload.chatId;
      const state = await store.getChatState(payload.chatId);
      broadcastState(state);
    })
  );
  unsubscribers.push(
    spindle.events.on("PRESET_CHANGED", async (payload) => {
      spindle.rpc.broadcast?.(RPC_EVENTS.PRESET_UPDATED, { presetId: payload?.presetId ?? null });
    })
  );
  spindle.rpc.handle(RPC_METHODS.GET_STATE, async (params) => {
    const chatId = await resolveChatId(params?.chatId);
    return store.getChatState(chatId);
  });
  spindle.rpc.handle(RPC_METHODS.GET_CONFIG, async () => store.getConfig());
  spindle.rpc.handle(RPC_METHODS.SAVE_CONFIG, async (patch) => {
    const updated = await store.saveConfig(patch);
    spindle.rpc.broadcast?.(RPC_EVENTS.CONFIG_UPDATED, updated);
    return updated;
  });
  spindle.rpc.handle(RPC_METHODS.GET_MODULES, async () => store.getModules());
  spindle.rpc.handle(RPC_METHODS.SAVE_MODULES, async (modules) => {
    return store.saveModules(modules);
  });
  spindle.rpc.handle(RPC_METHODS.REBUILD_CHAT, async (params) => {
    const chatId = await resolveChatId(params?.chatId);
    const rebuilt = await handleFullRebuild(chatId);
    if (rebuilt) return rebuilt;
    return store.getChatState(chatId);
  });
  spindle.rpc.handle(
    RPC_METHODS.QUEUE_ROLL,
    async (params) => {
      const chatId = await resolveChatId(params?.chatId);
      const state = await store.getChatState(chatId);
      const roll = rollDiceForKind(params?.kind || "check", state.turnCount + 1);
      state.pendingRoll = roll;
      state.codex.diceLog.push(roll);
      await store.saveChatState(state);
      broadcastState(state);
      return roll;
    }
  );
  spindle.rpc.handle(
    RPC_METHODS.QUEUE_TIMESKIP,
    async (params) => {
      const chatId = await resolveChatId(params?.chatId);
      const state = await store.getChatState(chatId);
      state.pendingTimeskip = (params?.duration || "").trim() || null;
      await store.saveChatState(state);
      broadcastState(state);
      return { ok: true, pendingTimeskip: state.pendingTimeskip };
    }
  );
  spindle.rpc.handle(RPC_METHODS.CLEAR_PENDING, async (params) => {
    const chatId = await resolveChatId(params?.chatId);
    const state = await store.getChatState(chatId);
    state.pendingRoll = null;
    state.pendingTimeskip = null;
    await store.saveChatState(state);
    broadcastState(state);
    return { ok: true };
  });
  spindle.rpc.handle(RPC_METHODS.GET_PRESET_SNAPSHOT, async (params) => {
    const chatId = await resolveChatId(params?.chatId);
    return getActivePresetSnapshot(spindle, chatId);
  });
  spindle.rpc.handle(
    RPC_METHODS.SET_PRESET_VARIABLE,
    async (params) => {
      const res = await updatePresetVariable(
        spindle,
        params.presetId,
        params.blockId,
        params.varName,
        params.value
      );
      if (res.ok) {
        spindle.rpc.broadcast?.(RPC_EVENTS.PRESET_UPDATED, { presetId: params.presetId });
      }
      return res;
    }
  );
  spindle.rpc.handle(RPC_METHODS.LIST_DECISION_CONNECTIONS, async () => {
    if (!spindle.decisions?.listConnections) return [];
    return spindle.decisions.listConnections();
  });
  spindle.rpc.handle(
    RPC_METHODS.LIST_DECISION_MODELS,
    async (params) => {
      if (!spindle.decisions?.getModels || !params?.connectionId) return [];
      return spindle.decisions.getModels(params.connectionId);
    }
  );
  spindle.rpc.handle(RPC_METHODS.TEST_DECISION_MODEL, async () => {
    const config = await store.getConfig();
    return testDecisionModelConnection(spindle, config);
  });
  return {
    store,
    coordinator,
    destroy: () => {
      for (const unsub of unsubscribers) {
        try {
          unsub();
        } catch {
        }
      }
    }
  };
}
function activate(spindle) {
  return registerWeftBackend(spindle);
}
export {
  activate as default,
  registerWeftBackend
};
