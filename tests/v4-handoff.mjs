import assert from "node:assert/strict";

import { attachWeftV4Backend } from "../src/v4/backendApp";
import { detectPresetConflicts } from "../src/v4/bridge/conflicts";
import { snapshotFromPresetDTO } from "../src/v4/bridge/presetBridge";
import { DIRECTOR_SLOT, isOocText, neededModules } from "../src/v4/director/handoff";
import { createDefaultConfig } from "../src/v4/runtime/config";

let failed = 0;
async function test(name, fn) {
  try {
    await fn();
    console.log(`ok - ${name}`);
  } catch (err) {
    failed++;
    console.error(`not ok - ${name}\n${err.stack}`);
  }
}

const preset = await Bun.file("presets/Weft-Slow-Burn-v1.4.3-companion.json").json();

function dto(blocks = preset.blocks, vars = {}) {
  const promptVariables = JSON.parse(JSON.stringify(preset.promptVariables));
  for (const block of blocks) {
    for (const v of block.variables ?? []) {
      if (v.name in vars) (promptVariables[block.id] ??= {})[v.name] = vars[v.name];
    }
  }
  return {
    id: "p1",
    name: preset.name,
    cache_revision: 1,
    prompt_order: blocks,
    metadata: { promptVariables },
  };
}

/** A host with the same call shapes as Lumiverse's Spindle runtime. */
async function boot({ config = {}, vars = {}, stored = [] } = {}) {
  const mem = new Map();
  const macros = new Map();
  let intercept;
  let onMsg;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: {
      async getJson(path, opts) { return mem.has(path) ? mem.get(path) : opts?.fallback; },
      async setJson(path, val) { mem.set(path, JSON.parse(JSON.stringify(val))); },
    },
    presets: {
      async getActive() { return { preset_id: "p1" }; },
      async get() { return dto(preset.blocks, vars); },
      async update() { return dto(preset.blocks, vars); },
    },
    chat: { async getMessages() { return stored; } },
    registerInterceptor(fn) { intercept = fn; },
    registerMacro(def) {
      assert.equal(typeof def, "object");
      assert.ok(def.name && typeof def.handler === "function");
      macros.set(def.name, def.handler);
    },
    sendToFrontend() {},
    onFrontendMessage(fn) { onMsg = fn; },
  };
  attachWeftV4Backend(host);
  await onMsg({ type: "update_config", config: { ...createDefaultConfig(), decisionProfile: "deterministic", ...config } });
  return {
    macros,
    run: (messages, genType = "normal") => intercept(messages, { chatId: "c1", generationType: genType }),
  };
}

const userTurn = text => ({ role: "user", content: text, __isChatHistory: true, sourceMessageId: "u1" });
const allText = result => result.messages.map(m => m.content).join("\n");
const managedDice = { ownership: { ...createDefaultConfig().ownership, dice: "managed" } };
const stored = text => [
  { id: "a0", role: "assistant", content: "The door waits." },
  { id: "u1", role: "user", content: text },
];

await test("macros register and weft_director returns the slot", async () => {
  const app = await boot();
  assert.ok(app.macros.has("weft_state"));
  assert.equal(await app.macros.get("weft_director")({}), DIRECTOR_SLOT);
});

await test("a chat card tap rolls from the stored message, and regenerate keeps the roll", async () => {
  const app = await boot({ config: managedDice, stored: stored("*Open the door* [roll:careful]") });
  // Lumiverse's prompt regex has already stripped the tag from the assembled prompt
  const prompt = () => [userTurn("*Open the door*")];
  const first = allText(await app.run(prompt()));
  const line = first.match(/<Dice th="[a-z]+">.*<\/Dice>/)?.[0];
  assert.ok(line, first);
  assert.match(line, /<mod>\+2<\/mod><dc>12<\/dc>/);
  const again = allText(await app.run(prompt(), "regenerate"));
  assert.ok(again.includes(line));
  assert.ok(allText(await app.run(prompt(), "swipe")).includes(line));
});

await test("typed messages, native ownership and already-answered taps never roll", async () => {
  const typed = await boot({ config: managedDice, stored: stored("I open the door.") });
  assert.ok(!allText(await typed.run([userTurn("I open the door.")])).includes("Dice Result"));
  const native = await boot({ stored: stored("*Open* [roll:careful]") });
  assert.ok(!allText(await native.run([userTurn("*Open*")])).includes("Dice Result"));
  const answered = await boot({
    config: managedDice,
    stored: [...stored("*Open* [roll:careful]"), { id: "a1", role: "assistant", content: "It opened." }],
  });
  assert.ok(!allText(await answered.run([userTurn("*Open*")])).includes("Dice Result"));
});

await test("Weft's own choice dice are never doubled", async () => {
  const app = await boot({ vars: { dice_mode: "choices" }, stored: stored("*Open* [roll:wild]") });
  assert.ok(!allText(await app.run([userTurn("*Open* [roll:wild]")])).includes("Dice Result"));
});

const slotted = text => [
  { role: "system", content: "Rules." },
  userTurn(text),
  { role: "system", content: `Format rules.\n\n${DIRECTOR_SLOT}\n\nClosing contract.` },
];
const note = { ownership: { ...createDefaultConfig().ownership, dice: "managed" } };

for (const delivery of ["injection", "macros"]) {
  await test(`director block lands in the preset slot (${delivery})`, async () => {
    const app = await boot({
      config: { ...note, promptDelivery: { delivery, placement: { role: "system", position: "post_history", depth: 0 } } },
      stored: stored("*Open* [roll:social]"),
    });
    const result = await app.run(slotted("*Open*"));
    assert.equal(result.messages.length, 3);
    assert.match(result.messages[2].content, /^Format rules\.\n\n\[Weft Companion Director\][\s\S]*Closing contract\.$/);
    assert.equal(result.breakdown[0].messageIndex, 2);
  });
}

await test("a custom placement is respected and the slot is removed", async () => {
  const app = await boot({
    config: { ...note, promptDelivery: { delivery: "injection", placement: { role: "user", position: "post_history", depth: 0 } } },
    stored: stored("*Open* [roll:social]"),
  });
  const result = await app.run(slotted("*Open*"));
  assert.ok(result.messages.some(m => m.role === "user" && String(m.content).startsWith("[Weft Companion Director]")));
  assert.ok(!allText(result).includes("weft:director"));
});

await test("no skip path leaks the slot or the raw macro", async () => {
  for (const config of [{}, { enabled: false }]) {
    const app = await boot({ config });
    for (const slot of [DIRECTOR_SLOT, "{{weft_director}}"]) {
      const result = await app.run([userTurn("(OOC: pause)"), { role: "system", content: `A\n${slot}\nB` }]);
      assert.equal(result.messages[1].content, "A\n\nB");
    }
  }
});

await test("OOC detection matches the preset's pattern", async () => {
  for (const t of ["(OOC: hi)", "((wait))", "ooc: hi", "[OOC] hi", "*ooc hi", "Out of character, why?"]) assert.ok(isOocText(t), t);
  for (const t of ["(I nod)", "The oocyte", "I say ooc"]) assert.ok(!isOocText(t), t);
});

await test("marked modules move after history with their full text", async () => {
  const app = await boot();
  const result = await app.run([
    { role: "system", content: "Core.\n<!--wc:move:intimate-->\nFULL INTIMATE RULES\n<!--/wc:move:intimate-->\n<!--wc:move:social-->\n[dcmsg] FULL SOCIAL RULES\n<!--/wc:move:social-->\nMore." },
    userTurn("Hello."),
    { role: "system", content: "Format rules." },
  ]);
  assert.ok(!result.messages[0].content.includes("RULES"));
  assert.match(result.messages[2].content, /FULL INTIMATE RULES[\s\S]*FULL SOCIAL RULES/);
});

await test("modules are left out only on a confident read of another scene", async () => {
  const base = { sceneMode: "action", sceneConfidence: 0.9, minConfidence: 0.65, intimacyProbability: 0.1, intimacyTurnCount: 0, recentText: "I run." };
  assert.deepEqual(neededModules(base), { intimate: false, social: false });
  assert.deepEqual(neededModules({ ...base, sceneMode: null }), { intimate: true, social: true });
  assert.deepEqual(neededModules({ ...base, sceneConfidence: 0.3 }), { intimate: true, social: true });
  assert.equal(neededModules({ ...base, intimacyTurnCount: 2 }).intimate, true);
  assert.equal(neededModules({ ...base, recentText: "I check Instagram." }).social, true);
});

await test("routing on a preset without markers is flagged and reverted, never auto-enabled", async () => {
  const oldBlocks = preset.blocks.map(b => ({ ...b, content: String(b.content ?? "").replaceAll("<!--wc:move:", "<!--x:").replaceAll("<!--/wc:move:", "<!--/x:") }));
  const cfg = createDefaultConfig();
  const bad = detectPresetConflicts(snapshotFromPresetDTO(dto(oldBlocks, { companion_route: 1 }), "t"), cfg);
  assert.ok(bad.proposedFixes.some(f => f.name === "companion_route" && f.value === 0));
  const good = detectPresetConflicts(snapshotFromPresetDTO(dto(preset.blocks, { companion_route: 0 }), "t"), cfg);
  assert.ok(!good.proposedFixes.some(f => f.name === "companion_route"));
});

if (failed) process.exit(1);
