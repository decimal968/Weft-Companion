import assert from "node:assert/strict";

import {
  resolveActivePresetReference,
  discoverPresetSchema,
  findVariable,
  readVariable,
  preparePresetUpdate,
  percentageToProbability,
  normalizeVariableValue,
  readNoulAnswer,
  readChoiceAnswer,
  readScoreAnswer,
  meetsNoulThreshold,
  evaluateWithBudget,
  extractMessageText,
  findLatestUserInput,
  findLastHistoryIndex,
  collectStoryHistory,
  insertDirectorBlock,
  isStoryGeneration,
  ChatContext,
  OperationTracker,
  Diagnostics,
  createEnvelope,
  isStorageEnvelope,
  chatStoragePath,
  detectCapabilities,
} from "../src/v4/foundation/index.ts";

let passed = 0;

async function check(name, test) {
  try {
    await test();

    passed++;

    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);

    throw error;
  }
}

const MASTER =
  "86f5642d-cd73-51da-b061-7d035f66d0f4";

const PROSE =
  "53ae87a2-32f3-58c0-adcf-9f160dea87bf";

const PACING =
  "75a0fd07-3b1e-5722-9ec9-13f47b9d9be8";

const STORY =
  "3f7a0f4d-e5df-5889-9b12-d0455465b21b";

const preset = {
  id: "weft-test",
  name: "Weft Slow Burn",
  cache_revision: 4,

  metadata: {
    untouched: {
      preserve: true,
    },

    promptVariables: {
      [MASTER]: {
        content_mode: "fade",
        card_theme: "crimson",
      },

      [PROSE]: {
        paragraph_cap: 3,
      },

      [PACING]: {
        opening_variety: 0,
      },

      [STORY]: {
        genre_custom: "",
        story_extra: "Original instructions",
      },
    },
  },

  prompt_order: [
    {
      id: MASTER,
      name: "Global Master Settings",

      variables: [
        {
          id: "mode",
          name: "content_mode",
          label: "Content mode",
          type: "select",
          defaultValue: "explicit",

          options: [
            {
              id: "explicit",
              label: "Explicit",
              value: "Expanded prompt text",
            },

            {
              id: "fade",
              label: "Fade",
              value: "Fade the scene",
            },

            {
              id: "clean",
              label: "Clean",
              value: "Use clean content",
            },
          ],
        },

        {
          id: "theme",
          name: "card_theme",
          type: "select",
          defaultValue: "crimson",

          options: [
            {
              id: "crimson",
              label: "Crimson",
              value: "crimson",
            },
          ],
        },
      ],
    },

    {
      id: PROSE,
      name: "Prose",

      variables: [
        {
          id: "paragraph",
          name: "paragraph_cap",
          type: "slider",
          defaultValue: 3,
          min: 1,
          max: 6,
          step: 1,
        },
      ],
    },

    {
      id: PACING,
      name: "Pacing",

      variables: [
        {
          id: "variety",
          name: "opening_variety",
          type: "switch",
          defaultValue: 1,
        },
      ],
    },

    {
      id: STORY,
      name: "Story",

      variables: [
        {
          id: "genre",
          name: "genre_custom",
          type: "text",
          defaultValue: "",
        },

        {
          id: "extra",
          name: "story_extra",
          type: "textarea",
          defaultValue: "",
        },
      ],
    },
  ],
};

const schema = discoverPresetSchema(preset);

const content = findVariable(schema, "content_mode");
const paragraph = findVariable(schema, "paragraph_cap");
const variety = findVariable(schema, "opening_variety");
const genre = findVariable(schema, "genre_custom");
const extra = findVariable(schema, "story_extra");

await check("Active preset uses preset_id", () => {
  const active = resolveActivePresetReference({
    preset_id: "correct-id",
    presetId: "incorrect-id",
    source: "chat",
  });

  assert.equal(active.presetId, "correct-id");
  assert.equal(active.source, "chat");
});

await check("Missing preset remains unlinked", () => {
  assert.equal(
    resolveActivePresetReference({
      preset_id: null,
    }).presetId,
    null,
  );
});

await check("All five variable types discovered", () => {
  assert.equal(schema.variables.length, 6);

  assert.equal(
    new Set(schema.variables.map(item => item.type)).size,
    5,
  );

  assert.equal(schema.warnings.length, 0);
});

await check("Nested select value is read", () => {
  assert.equal(readVariable(preset, content).value, "fade");
});

await check("Select uses option ID", () => {
  assert.equal(
    normalizeVariableValue(content, "explicit"),
    "explicit",
  );

  assert.throws(() =>
    normalizeVariableValue(content, "Expanded prompt text"),
  );
});

await check("Numeric switch zero is preserved", () => {
  const result = readVariable(preset, variety);

  assert.equal(result.source, "saved");
  assert.equal(result.value, 0);
});

await check("UI booleans become numeric switches", () => {
  assert.equal(normalizeVariableValue(variety, true), 1);
  assert.equal(normalizeVariableValue(variety, false), 0);
});

await check("Invalid switch strings are rejected", () => {
  assert.throws(() =>
    normalizeVariableValue(variety, "on"),
  );
});

await check("Slider bounds are enforced", () => {
  assert.equal(normalizeVariableValue(paragraph, 6), 6);

  assert.throws(() =>
    normalizeVariableValue(paragraph, 7),
  );

  assert.throws(() =>
    normalizeVariableValue(paragraph, 0),
  );
});

await check("Slider step is enforced", () => {
  assert.throws(() =>
    normalizeVariableValue(paragraph, 2.5),
  );
});

await check("Empty text is preserved", () => {
  const result = readVariable(preset, genre);

  assert.equal(result.source, "saved");
  assert.equal(result.value, "");
});

await check("Multiline text remains unchanged", () => {
  const text = "First line\nSecond line\n";

  assert.equal(normalizeVariableValue(extra, text), text);
});

await check("Missing values inherit defaults", () => {
  const missing = structuredClone(preset);

  delete missing.metadata.promptVariables[PROSE];

  const result = readVariable(missing, paragraph);

  assert.equal(result.source, "default");
  assert.equal(result.value, 3);
});

await check("Invalid saved value is reported", () => {
  const invalid = structuredClone(preset);

  invalid.metadata.promptVariables[PROSE].paragraph_cap = 99;

  const result = readVariable(invalid, paragraph);

  assert.equal(result.source, "invalid");
  assert.equal(result.rawValue, 99);
  assert.equal(result.value, 3);
});

await check("Preset patch preserves unrelated metadata", () => {
  const original = structuredClone(preset);

  const patch = preparePresetUpdate(
    preset,
    "weft-test",
    4,
    [
      {
        blockId: MASTER,
        name: "content_mode",
        value: "clean",
      },

      {
        blockId: PACING,
        name: "opening_variety",
        value: true,
      },
    ],
  );

  assert.equal(patch.expected_cache_revision, 4);

  assert.equal(
    patch.metadata.promptVariables[MASTER].content_mode,
    "clean",
  );

  assert.equal(
    patch.metadata.promptVariables[MASTER].card_theme,
    "crimson",
  );

  assert.equal(
    patch.metadata.promptVariables[PACING].opening_variety,
    1,
  );

  assert.equal(
    patch.metadata.promptVariables[PROSE].paragraph_cap,
    3,
  );

  assert.deepEqual(
    patch.metadata.untouched,
    { preserve: true },
  );

  assert.deepEqual(preset, original);
});

await check("Old revision is rejected", () => {
  assert.throws(() =>
    preparePresetUpdate(
      preset,
      "weft-test",
      3,
      [
        {
          blockId: PROSE,
          name: "paragraph_cap",
          value: 4,
        },
      ],
    ),
  );
});

await check("Wrong preset is rejected", () => {
  assert.throws(() =>
    preparePresetUpdate(
      preset,
      "another-preset",
      4,
      [
        {
          blockId: PROSE,
          name: "paragraph_cap",
          value: 4,
        },
      ],
    ),
  );
});

await check("Unknown variables cannot be written", () => {
  assert.throws(() =>
    preparePresetUpdate(
      preset,
      "weft-test",
      4,
      [
        {
          blockId: PROSE,
          name: "invented_variable",
          value: 123,
        },
      ],
    ),
  );
});

await check("Percentage conversion has explicit units", () => {
  assert.equal(percentageToProbability(35), 0.35);
  assert.equal(percentageToProbability(1), 0.01);
  assert.equal(percentageToProbability(0), 0);
  assert.equal(percentageToProbability(100), 1);
});

await check("Numeric noul is interpreted correctly", () => {
  const answer = readNoulAnswer({
    noul: 0.93,
    confidence: 0.72,
  });

  assert.equal(answer.probability, 0.93);
  assert.equal(answer.confidence, 0.72);

  assert.equal(meetsNoulThreshold(answer, 0.9), true);

  assert.equal(
    meetsNoulThreshold(answer, 0.9, 0.8),
    false,
  );
});

await check("Noul without separate confidence derives binary certainty", () => {
  const high = readNoulAnswer({ noul: 0.92 });
  assert.equal(high.probability, 0.92);
  assert.equal(high.confidence, 0.92);

  const low = readNoulAnswer({ noul: 0.05 });
  assert.equal(low.probability, 0.05);
  assert.ok(Math.abs(low.confidence - 0.95) < 1e-9);

  assert.equal(readNoulAnswer({ noul: 0.8, confidence: 1.5 }), null);
});

await check("Zero-valued noul is valid", () => {
  assert.equal(
    readNoulAnswer({
      noul: 0,
      confidence: 1,
    }).probability,
    0,
  );
});

await check("Boolean noul is rejected", () => {
  assert.equal(
    readNoulAnswer({
      noul: true,
      confidence: 0.9,
    }),
    null,
  );
});

await check("Out-of-range probability is rejected", () => {
  assert.equal(
    readNoulAnswer({
      noul: 1.2,
      confidence: 0.9,
    }),
    null,
  );
});

await check("Fractional Decision scores are preserved", () => {
  const answer = readScoreAnswer({
    score: 2.65,
    confidence: 0.9,
  });

  assert.equal(answer.score, 2.65);
});

await check("Score and choice answers handle omitted confidence and reject invalid confidence", () => {
  const scoreNoConf = readScoreAnswer({ score: 3 });
  assert.deepEqual(scoreNoConf, { score: 3, confidence: 0.8 });
  assert.equal(readScoreAnswer({ score: 3, confidence: 1.5 }), null);

  const choiceNoConf = readChoiceAnswer({ choice: "dialogue" }, ["dialogue", "action"]);
  assert.deepEqual(choiceNoConf, { choice: "dialogue", confidence: 0.8 });

  const choiceWithProbs = readChoiceAnswer(
    { choice: "action", probabilities: { dialogue: 0.25, action: 0.75 } },
    ["dialogue", "action"],
  );
  assert.deepEqual(choiceWithProbs, { choice: "action", confidence: 0.75 });
  assert.equal(readChoiceAnswer({ choice: "dialogue", confidence: -0.1 }, ["dialogue"]), null);
});

await check("Choice response must match criteria", () => {
  assert.equal(
    readChoiceAnswer(
      {
        choice: "invalid",
        confidence: 0.9,
      },
      ["dialogue", "action"],
    ),
    null,
  );
});

await check("Decision signal uses second argument", async () => {
  let observed = false;

  const result = await evaluateWithBudget(
    async (request, options) => {
      assert.equal("signal" in request, false);

      assert.ok(options.signal instanceof AbortSignal);

      observed = true;

      return { ok: true };
    },

    {
      state: "example",
      questions: [],
    },

    {
      timeoutMs: 1000,
    },
  );

  assert.equal(result.ok, true);
  assert.equal(observed, true);
});

await check("Decision timeout releases caller", async () => {
  await assert.rejects(
    evaluateWithBudget(
      () => new Promise(() => {}),
      {},
      { timeoutMs: 20 },
    ),

    error => error.name === "TimeoutError",
  );
});

await check("Aborted Decisions do not start", async () => {
  const controller = new AbortController();

  controller.abort();

  let started = false;

  await assert.rejects(
    evaluateWithBudget(
      async () => {
        started = true;
      },

      {},

      {
        timeoutMs: 1000,
        signal: controller.signal,
      },
    ),

    error => error.name === "AbortError",
  );

  assert.equal(started, false);
});

const prompt = [
  {
    role: "system",
    content: "Static Weft system prompt.",
  },

  {
    role: "user",
    content: "I board the local.",
    __isChatHistory: true,
    sourceMessageId: "u1",
  },

  {
    role: "assistant",
    content: "The train begins to move.",
    __isChatHistory: true,
    sourceMessageId: "a1",
  },

  {
    role: "user",
    content: "I check my phone.",
    __isChatHistory: true,
    sourceMessageId: "u2",
  },

  {
    role: "system",
    content: "Post-history thinking guide.",
  },

  {
    role: "user",
    content: "Closing contract. Follow all card rules.",
  },
];

await check("Preset closing nudge is not player input", () => {
  const user = findLatestUserInput(prompt);

  assert.equal(user.sourceMessageId, "u2");
  assert.equal(user.content, "I check my phone.");
});

await check("History boundary is correct", () => {
  assert.equal(findLastHistoryIndex(prompt), 3);
});

await check("Decision history excludes prompt nudges", () => {
  const history = collectStoryHistory(prompt);

  assert.equal(history.length, 3);

  assert.equal(
    history.some(item =>
      item.text.includes("Closing contract"),
    ),
    false,
  );
});

await check("Multimodal content extracts only text", () => {
  const result = extractMessageText([
    {
      type: "text",
      text: "First line",
    },

    {
      type: "image",
      data: "not-text",
      mime_type: "image/png",
    },

    {
      type: "text",
      text: "Second line",
    },
  ]);

  assert.equal(result, "First line\nSecond line");
});

await check("Director preserves original prompt prefix", () => {
  const original = structuredClone(prompt);

  const result = insertDirectorBlock(
    prompt,
    "Current time: 19:16.",
  );

  assert.equal(result.inserted, true);
  assert.equal(result.messageIndex, 4);
  assert.equal(result.messages.length, 7);

  assert.deepEqual(
    result.messages.slice(0, 4),
    original.slice(0, 4),
  );

  assert.deepEqual(
    result.messages.slice(5),
    original.slice(4),
  );

  assert.equal(result.messages[0], prompt[0]);

  assert.deepEqual(prompt, original);

  assert.equal(
    result.breakdown[0].messageIndex,
    4,
  );
});

await check("No history means no guessed injection", () => {
  const result = insertDirectorBlock(
    [
      {
        role: "user",
        content: "Preset instruction",
      },
    ],
    "Director",
  );

  assert.equal(result.inserted, false);
});

await check("Quiet and impersonation are excluded", () => {
  assert.equal(isStoryGeneration("quiet"), false);
  assert.equal(isStoryGeneration("impersonate"), false);
  assert.equal(isStoryGeneration("normal"), true);
  assert.equal(isStoryGeneration("continue"), true);
});

await check("Chat context starts unbound", () => {
  const context = new ChatContext();

  assert.equal(context.chatId, null);
  assert.equal(context.capture(), null);
});

await check("Chat switching invalidates stale responses", () => {
  const context = new ChatContext();

  context.select("chat-a");

  const old = context.capture();

  assert.equal(context.isCurrent(old), true);

  context.select("chat-b");

  assert.equal(context.isCurrent(old), false);

  context.select("chat-a");

  assert.equal(context.isCurrent(old), false);
});

await check("Local revisions invalidate older operations", () => {
  const context = new ChatContext();

  context.select("chat-a");

  const old = context.capture();

  context.invalidate();

  assert.equal(context.isCurrent(old), false);
});

await check("Independent operations do not cancel each other", () => {
  const tracker = new OperationTracker();

  const first = tracker.begin("turn-1");
  const second = tracker.begin("turn-2");

  assert.equal(tracker.isLatest("turn-1", first), true);
  assert.equal(tracker.isLatest("turn-2", second), true);

  tracker.begin("turn-1");

  assert.equal(tracker.isLatest("turn-1", first), false);
  assert.equal(tracker.isLatest("turn-2", second), true);
});

await check("Diagnostics retain bounded history", () => {
  const diagnostics = new Diagnostics(2);

  diagnostics.record("chat", "ready", "CHAT_READY");
  diagnostics.record("preset", "ready", "PRESET_READY");
  diagnostics.record("storage", "connected", "STORAGE_OK");

  const snapshot = diagnostics.snapshot();

  assert.equal(snapshot.recent.length, 2);
  assert.equal(snapshot.current.length, 3);
});

await check("Diagnostic codes exclude story text", () => {
  const diagnostics = new Diagnostics();

  diagnostics.record(
    "parser",
    "failed",
    "Private story content should not appear.",
  );

  assert.equal(
    diagnostics.get("parser").code,
    "UNCLASSIFIED",
  );
});

await check("Capability detection uses numeric versions", () => {
  const capabilities = detectCapabilities({
    "decisions-v1": 1,
    "composer-v1": 2,
  });

  assert.equal(capabilities.decisions, true);
  assert.equal(capabilities.composer, true);

  assert.equal(
    detectCapabilities({}).decisions,
    false,
  );
});

await check("Storage envelope is chat-specific", () => {
  const envelope = createEnvelope(
    "chat-a",
    { turn: 3 },
    5,
  );

  assert.equal(
    isStorageEnvelope(envelope, "chat-a"),
    true,
  );

  assert.equal(
    isStorageEnvelope(envelope, "chat-b"),
    false,
  );
});

await check("Chat storage filenames avoid common collisions", () => {
  assert.notEqual(
    chatStoragePath("chat/a"),
    chatStoragePath("chat_a"),
  );

  assert.notEqual(
    chatStoragePath("chat:a"),
    chatStoragePath("chat/a"),
  );

  assert.throws(() => chatStoragePath(""));
});

await check("evaluateWithBudget retries transient failures once and never retries auth errors", async () => {
  let calls = 0;
  let retriesSeen = 0;
  const ok = await evaluateWithBudget(
    async () => {
      calls++;
      if (calls === 1) throw new Error("503 Service Unavailable");
      return { answers: { ok: true } };
    },
    {},
    {
      timeoutMs: 3000,
      maxRetries: 1,
      retryDelayMs: 10,
      onRetry: a => {
        retriesSeen = a;
      },
    },
  );
  assert.equal(calls, 2);
  assert.equal(retriesSeen, 1);
  assert.equal(ok.answers.ok, true);

  let authCalls = 0;
  await assert.rejects(
    evaluateWithBudget(
      async () => {
        authCalls++;
        throw new Error("401 Unauthorized");
      },
      {},
      { timeoutMs: 3000, maxRetries: 1, retryDelayMs: 10 },
    ),
    /401/,
  );
  assert.equal(authCalls, 1);

  let timeoutCalls = 0;
  const recovered = await evaluateWithBudget(
    async () => {
      timeoutCalls++;
      if (timeoutCalls === 1) throw new Error("Decision time budget exceeded");
      return { ok: 1 };
    },
    {},
    { timeoutMs: 500, maxRetries: 1, retryDelayMs: 10, retryOnTimeout: true },
  );
  assert.equal(timeoutCalls, 2);
  assert.equal(recovered.ok, 1);
});

console.log("");
console.log("============================================");
console.log(`WEFT V4 FOUNDATION: ${passed} TESTS PASSED`);
console.log("============================================");
