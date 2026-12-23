import assert from "node:assert/strict";

import {
  extractWeftBlocks,
  repairTurnStateBlock,
  stripReasoningAndFences,
} from "../src/v4/director/blockRepair.ts";
import {
  isProvisionalCharacter,
  sweepProvisionalCast,
} from "../src/v4/engine/castHygiene.ts";
import {
  applyCatchupUpdates,
  findLaggingItems,
  parseCatchupReply,
} from "../src/v4/director/threadCatchup.ts";
import {
  applyLoreMerges,
  applySeedMerges,
  parseFactMergeReply,
  validateFactMerges,
} from "../src/v4/director/factMerge.ts";
import {
  assembleWeftSampleSystemPrompt,
  evalWeftTemplate,
} from "../src/v4/bridge/samplePreview.ts";
import {
  buildDialogueColorCss,
  deterministicSpeakerColor,
} from "../src/v4/ui/dialogueColors.ts";
import { detectPresetConflicts } from "../src/v4/bridge/conflicts.ts";
import { snapshotFromPresetDTO } from "../src/v4/bridge/presetBridge.ts";
import { runPreTurnDirector } from "../src/v4/director/interceptor.ts";
import { runPostTurnPipeline } from "../src/v4/director/postTurn.ts";
import { createDefaultConfig, normalizeConfig } from "../src/v4/runtime/config.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS ${name}`);
}

console.log("Running v4-vellum tests...");

await test("stripReasoningAndFences + extractWeftBlocks handle DeepSeek <think> and code fences", () => {
  const raw = `<think>Need to emit { "not": "json" } and think carefully.</think>
\`\`\`xml
<World_State th="crimson" st="card">
<clock>Tuesday, 24 Nov, 11:00</clock>
<place>Cafe | Window Table</place>
<npc>
name: Devangi
mood: guarded
bond: 40 | warm
</npc>
</World_State>
\`\`\``;
  assert.ok(!stripReasoningAndFences(raw).includes("Need to emit"));
  const out = extractWeftBlocks(raw);
  assert.ok(out.worldState?.includes("Devangi"));
  assert.equal(out.relations, null);
});

await test("repairTurnStateBlock retries once on empty first pass and reconciles state", async () => {
  let calls = 0;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson() {}, async setJson() {} },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
    generation: {
      async generate() {
        calls++;
        if (calls === 1) return "<think>forgot block</think>";
        return `<World_State th="crimson" st="card"><clock>Tuesday, 24 Nov, 11:15</clock><place>Indore | Balcony</place><npc>\nname: Rhea\nmood: tense\nbond: 32 | cautious\n</npc></World_State>`;
      },
    },
  };
  const session = createChatSession("c_rep");
  const res = await repairTurnStateBlock({
    host,
    story: session.story,
    prose: "Rhea stepped onto the balcony, arms folded against the drizzle.",
    sourceId: "msg_1",
  });
  assert.equal(res.ok, true);
  assert.equal(res.attempts, 2);
  assert.equal(res.story.world.place?.raw, "Indore | Balcony");
  assert.ok(res.story.cast.characters.some(c => c.name === "Rhea"));
});

await test("scheduled whenTurn & TTL directives arm, persist, and expire properly", async () => {
  const cfg = createDefaultConfig();
  cfg.decisionProfile = "deterministic";
  const session = createChatSession("c_dir");
  session.story.turn = 1;
  session.meta.directorQueue = [
    { id: "d_future", text: "Drop the letter.", kind: "custom", createdAt: "", status: "dormant", whenTurn: 4, ttl: 1, remainingTurns: 1 },
    { id: "d_multi", text: "Keep rain heavy.", kind: "atmosphere", createdAt: "", status: "armed", ttl: 2, remainingTurns: 2 },
    { id: "d_sticky", text: "Always speak softly.", kind: "pace", createdAt: "", status: "armed", ttl: 0 },
  ];

  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: { async getJson() {}, async setJson() {} },
    registerInterceptor() {},
    sendToFrontend() {},
    onFrontendMessage() {},
  };
  const pre = await runPreTurnDirector({
    host,
    session,
    config: cfg,
    modules: [],
    presetVars: {},
    messages: [{ role: "user", content: "Hello", __isChatHistory: true }],
    context: { chatId: "c_dir", generationType: "normal" },
  });
  assert.deepEqual(pre.consumedDirectorNoteIds.sort(), ["d_multi", "d_sticky"]);

  await runPostTurnPipeline({
    host,
    session,
    config: cfg,
    presetVars: {},
    sourceId: "s_2",
    content: "She spoke softly in the heavy rain.",
    userMessage: "Hello",
    consumedDirectorNoteIds: pre.consumedDirectorNoteIds,
  });
  assert.equal(session.meta.directorQueue.find(n => n.id === "d_future")?.status, "dormant");
  assert.equal(session.meta.directorQueue.find(n => n.id === "d_multi")?.remainingTurns, 1);
  assert.equal(session.meta.directorQueue.find(n => n.id === "d_sticky")?.ttl, 0);
});

await test("provisional cast hygiene quarantines single-mention noise and sweeps after grace window", () => {
  const session = createChatSession("c_hyg");
  session.story.turn = 6;
  session.story.cast.characters = [
    {
      id: "noise", name: "Waiter", aliases: [], roles: [], presence: "offscreen",
      pinned: false, firstSeenTurn: 1, lastUpdatedTurn: 1, lastPresentTurn: null,
      mood: null, activity: null, outfit: null, position: null, want: null, secret: null, thought: null,
      meters: { bond: null, spark: null, heat: null },
      locks: { bond: false, spark: false, heat: false },
      addresses: [], rawAddresses: [],
    },
    {
      id: "real", name: "Kabir", aliases: [], roles: ["brother"], presence: "offscreen",
      pinned: false, firstSeenTurn: 1, lastUpdatedTurn: 1, lastPresentTurn: null,
      mood: null, activity: null, outfit: null, position: null, want: null, secret: null, thought: null,
      meters: { bond: null, spark: null, heat: null },
      locks: { bond: false, spark: false, heat: false },
      addresses: [], rawAddresses: [],
    },
  ];
  assert.equal(isProvisionalCharacter(session.story, session.story.cast.characters[0]), true);
  assert.equal(isProvisionalCharacter(session.story, session.story.cast.characters[1]), false);

  const swept = sweepProvisionalCast(session.story, 3);
  assert.deepEqual(swept.removed, ["Waiter"]);
  assert.equal(swept.story.cast.characters.length, 1);
  assert.equal(swept.story.cast.characters[0].name, "Kabir");
});

await test("threadCatchup finds lagging items and validates reply IDs strictly", () => {
  const session = createChatSession("c_cu");
  session.story.turn = 8;
  session.story.world.threads.push(
    { id: "th_old", key: "th_old", text: "Missing key", status: "active", activeInLatest: false, firstSeenTurn: 1, lastSeenTurn: 3 },
  );
  const lagging = findLaggingItems(session.story, 2);
  assert.equal(lagging.length, 1);
  const parsed = parseCatchupReply('{"updates":[{"id":"th_old","note":"Security swapped the lock."},{"id":"fake","note":"Drop me."}]}', lagging);
  assert.equal(parsed.length, 1);
  const next = applyCatchupUpdates(session.story, parsed);
  assert.equal(next.applied, 1);
  assert.ok(next.story.world.threads[0].text.includes("Security swapped the lock."));
  assert.equal(next.story.world.threads[0].lastSeenTurn, 8);
});

await test("factMerge validates merge IDs and merges lore & seeds cleanly", () => {
  const raw = parseFactMergeReply('{"merge":[{"into":"l1","from":["l2","l1","missing"]}]}');
  const valid = validateFactMerges(raw, ["l1", "l2"]);
  assert.deepEqual(valid, [{ into: "l1", from: ["l2"] }]);

  const session = createChatSession("c_fm");
  session.story.codex.lore.push(
    { key: "l1", term: "East Wing", definition: "Closed since 1998", alternatives: [], mentions: 2, firstSeenTurn: 1, lastSeenTurn: 2 },
    { key: "l2", term: "Old East Wing", definition: "Closed wing", alternatives: [], mentions: 1, firstSeenTurn: 3, lastSeenTurn: 3 },
  );
  const loreRes = applyLoreMerges(session.story, valid);
  assert.equal(loreRes.merged, 1);
  assert.equal(loreRes.story.codex.lore[0].mentions, 3);
  assert.ok(loreRes.story.codex.lore[0].alternatives.includes("Old East Wing"));

  session.story.world.seeds.push(
    { id: "s1", key: "s1", label: "Brass ring", detail: "Engraved M", status: "active", firstSeenTurn: 1, lastSeenTurn: 2, age: 1 },
    { id: "s2", key: "s2", label: "Signet ring", detail: "Found in drawer", status: "active", firstSeenTurn: 3, lastSeenTurn: 3, age: 1 },
  );
  const seedRes = applySeedMerges(session.story, [{ into: "s1", from: ["s2"] }]);
  assert.equal(seedRes.merged, 1);
  assert.ok(seedRes.story.world.seeds[0].detail.includes("Found in drawer"));
});

await test("samplePreview assembles exact Weft v1.4.1 prose blocks & config normalizes floatingTabs", () => {
  const prompt = assembleWeftSampleSystemPrompt(
    {
      id: "p1",
      name: "Weft Slow Burn v1.4.1",
      cache_revision: 1,
      prompt_order: [],
      blocks: [
        { id: "b5d3a2e7-5ecc-5fa2-bd26-e212654d6cdd", name: "Story Dials", content: "POV: {{var::pov}}", enabled: true },
        { id: "ignore-me", name: "Tracker", content: "<World_State>SECRET</World_State>", enabled: true },
      ],
    },
    { pov: "second person" },
  );
  assert.ok(prompt.includes("POV: second person"));
  assert.ok(!prompt.includes("SECRET"));

  const cfg = normalizeConfig({ floatingTabs: ["world", "bad", "home", "world"] });
  assert.deepEqual(cfg.floatingTabs, ["world", "home"]);
});

await test("conflicts reports informational token tip when Tracker strip min_depth >= 5", () => {
  const snap = snapshotFromPresetDTO(
    {
      id: "p1",
      name: "Weft Slow Burn v1.4.1",
      cache_revision: 1,
      prompt_order: [],
      blocks: [
        { id: "b1", name: "Global · Master Settings", content: "", variables: [{ name: "tracker_mode", type: "select", default: "full", options: [{ id: "full", label: "Full" }] }] },
      ],
      prompts: [
        { id: "b2", name: "Tracker", content: "{{var::relations}} {{var::tracker_mode}} {{var::cyoa}} {{var::dice_mode}} {{var::npc_lives}}" },
      ],
      extensions: {
        regex_scripts: [
          { name: "Tracker (strip older from AI context)", min_depth: 5, disabled: false },
        ],
      },
    },
    "test",
  );
  snap.isWeft = true;
  const report = detectPresetConflicts(snap, createDefaultConfig());
  assert.ok(report.conflicts.some(c => c.id === "tracker_min_depth_tip"));
});

await test("evalWeftTemplate evaluates nested if/else, eq/ne/len/or/and accurately", () => {
  const tmpl = "{{if::{{len::{{var::genre_custom}}}} > 0}}Custom: {{var::genre_custom}}{{else}}{{if::{{eq::{{var::genre}}::noir}}}}Noir mode{{else}}Default{{/if}}{{/if}}{{if::{{ne::{{var::companion_route}}::1}}}} · FULL{{/if}}";
  assert.equal(evalWeftTemplate(tmpl, { genre_custom: "Gothic", genre: "noir", companion_route: 0 }), "Custom: Gothic · FULL");
  assert.equal(evalWeftTemplate(tmpl, { genre_custom: "", genre: "noir", companion_route: 1 }), "Noir mode");
  assert.equal(evalWeftTemplate(tmpl, { genre_custom: "", genre: "romance", companion_route: 0 }), "Default · FULL");
});

await test("dialogueColors emits escaped case-insensitive CSS targeting nested proseDialogue spans", () => {
  const css = buildDialogueColorCss([
    { id: "c1", name: 'Mara "M"', aliases: ["M"] },
    { id: "c2", name: "Kabir", aliases: [] },
  ]);
  assert.ok(css.includes('.wc-spk[data-spk="Mara \\"M\\"" i]'));
  assert.ok(css.includes('.wc-spk[data-spk="M" i] *'));
  assert.ok(css.includes(deterministicSpeakerColor("c1")));
  assert.ok(css.includes(deterministicSpeakerColor("c2")));
});

await test("Weft v1.4.3 Companion preset includes all co-design hooks & stays balanced", async () => {
  const json = await Bun.file("presets/Weft-Slow-Burn-v1.4.3-companion.json").json();
  assert.equal(json.presetVersion, "1.4.3");
  const names = new Set(json.blocks.map(b => b.name));
  assert.ok(names.has("Weft Companion Director"));
  assert.ok(names.has("Weft · Model Errata"));
  const macroBlock = json.blocks.find(b => b.name === "Weft Companion Director");
  assert.equal(macroBlock.content, "{{weft_director}}");
  const trackerStrip = json.extensions.regex_scripts.find(r => r.name === "Tracker (strip older from AI context)");
  const relStrip = json.extensions.regex_scripts.find(r => r.name === "Relations (strip older from AI context)");
  assert.equal(trackerStrip.min_depth, 2);
  assert.equal(relStrip.min_depth, 2);
  assert.ok(json.extensions.regex_scripts.some(r => r.name === "Weft · Speaker Dialogue Color Hook (display)"));
  for (const b of json.blocks) {
    const c = String(b.content ?? "");
    assert.equal((c.match(/\{\{if::/g) ?? []).length, (c.match(/\{\{\/if\}\}/g) ?? []).length, `Unbalanced if in ${b.name}`);
    for (const v of b.variables ?? []) {
      if (v.type === "select") {
        for (const opt of v.options ?? []) {
          assert.equal(typeof opt.id, "string", `Missing opt.id in ${v.name}`);
          assert.equal(typeof opt.label, "string", `Missing opt.label in ${v.name}`);
          assert.equal(typeof opt.value, "string", `Missing opt.value in ${v.name}`);
        }
      }
    }
  }
});

console.log(`v4-vellum: ${passed} passed`);
