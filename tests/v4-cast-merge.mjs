import assert from "node:assert/strict";

import {
  autoMergeDuplicateCast,
  mergeCharacters,
} from "../src/v4/engine/castMerge.ts";
import { createStoryMemory } from "../src/v4/engine/reconcile.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS ${name}`);
}

function makeChar(overrides) {
  return {
    id: overrides.id,
    name: overrides.name,
    aliases: overrides.aliases ?? [],
    roles: overrides.roles ?? [],
    addresses: overrides.addresses ?? [],
    rawAddresses: overrides.rawAddresses ?? [],
    presence: overrides.presence ?? "offscreen",
    mood: overrides.mood ?? null,
    outfit: overrides.outfit ?? null,
    position: overrides.position ?? null,
    want: overrides.want ?? null,
    thought: overrides.thought ?? null,
    secret: overrides.secret ?? null,
    activity: overrides.activity ?? null,
    meters: overrides.meters ?? { bond: null, spark: null, heat: null },
    locks: overrides.locks ?? {},
    pinned: overrides.pinned ?? false,
    manual: overrides.manual ?? false,
    firstSeenTurn: overrides.firstSeenTurn ?? 1,
    lastUpdatedTurn: overrides.lastUpdatedTurn ?? 1,
    lastPresentTurn: overrides.lastPresentTurn ?? null,
    lastOffscreenTurn: overrides.lastOffscreenTurn ?? 1,
  };
}

console.log("Running v4-cast-merge tests...");

await test("autoMergeDuplicateCast merges Papa into Mahesh ji via unique kinship role", () => {
  const story = createStoryMemory();
  story.turn = 100;
  story.cast.characters = [
    makeChar({ id: "c_papa", name: "Papa", roles: ["Your father"], firstSeenTurn: 1 }),
    makeChar({
      id: "c_mahesh",
      name: "Mahesh ji",
      roles: ["Your father"],
      meters: { bond: { value: 82, stage: "close", source: "weft", turn: 100 }, spark: null, heat: null },
      firstSeenTurn: 10,
    }),
    makeChar({
      id: "c_rajesh",
      name: "Rajesh Ji",
      roles: ["Devangi's father"],
      meters: { bond: { value: 78, stage: "warm", source: "weft", turn: 100 }, spark: null, heat: null },
    }),
    makeChar({
      id: "c_maa",
      name: "Maa",
      roles: ["Your mother"],
      meters: { bond: { value: 78, stage: "close", source: "weft", turn: 100 }, spark: null, heat: null },
    }),
    makeChar({
      id: "c_maa_indore",
      name: "Maa Indore",
      roles: ["Devangi's mother"],
      meters: { bond: { value: 62, stage: "warm", source: "weft", turn: 100 }, spark: null, heat: null },
    }),
  ];

  const res = autoMergeDuplicateCast(story);
  assert.equal(res.merged.length, 1);
  assert.equal(res.merged[0].sourceName, "Papa");
  assert.equal(res.merged[0].targetName, "Mahesh ji");
  assert.equal(res.story.cast.characters.length, 4);

  const mahesh = res.story.cast.characters.find(c => c.id === "c_mahesh");
  assert.ok(mahesh.aliases.includes("Papa"));
  assert.equal(mahesh.meters.bond.value, 82);
  assert.equal(mahesh.firstSeenTurn, 1);
  // Unrelated parents stay completely separate
  assert.ok(res.story.cast.characters.find(c => c.id === "c_rajesh"));
  assert.ok(res.story.cast.characters.find(c => c.id === "c_maa"));
  assert.ok(res.story.cast.characters.find(c => c.id === "c_maa_indore"));
});

await test("autoMergeDuplicateCast merges honorific variants like Mahesh and Mahesh ji", () => {
  const story = createStoryMemory();
  story.cast.characters = [
    makeChar({ id: "a", name: "Mahesh", roles: ["Your father"] }),
    makeChar({
      id: "b",
      name: "Mahesh ji",
      roles: ["Your father"],
      meters: { bond: { value: 82, stage: "close", source: "weft", turn: 5 }, spark: null, heat: null },
    }),
  ];
  const res = autoMergeDuplicateCast(story);
  assert.equal(res.merged.length, 1);
  assert.equal(res.story.cast.characters.length, 1);
  assert.equal(res.story.cast.characters[0].name, "Mahesh ji");
  assert.ok(res.story.cast.characters[0].aliases.includes("Mahesh"));
});

await test("autoMergeDuplicateCast refuses to merge two different proper-named people with same role", () => {
  const story = createStoryMemory();
  story.cast.characters = [
    makeChar({ id: "a", name: "Asha", roles: ["Your father"] }),
    makeChar({ id: "b", name: "Vikram", roles: ["Your father"] }),
  ];
  const res = autoMergeDuplicateCast(story);
  assert.equal(res.merged.length, 0);
  assert.equal(res.story.cast.characters.length, 2);
});

await test("manual mergeCharacters & backend get_state auto-merge work cleanly", async () => {
  const story = createStoryMemory();
  story.cast.characters = [
    makeChar({ id: "c1", name: "Sunny", roles: ["Friend"], pinned: true, secret: "Owes money" }),
    makeChar({ id: "c2", name: "Sandeep", roles: ["Coworker"], meters: { bond: { value: 50, stage: "warm", source: "weft", turn: 2 }, spark: null, heat: null } }),
  ];
  const merged = mergeCharacters(story.cast, "c1", "c2");
  assert.equal(merged.characters.length, 1);
  assert.ok(merged.characters[0].aliases.includes("Sunny"));
  assert.equal(merged.characters[0].pinned, true);
  assert.equal(merged.characters[0].secret, "Owes money");
  assert.equal(merged.characters[0].meters.bond.value, 50);

  // Verify backend get_state cleans Papa + Mahesh ji automatically
  const storageMap = new Map();
  const sent = [];
  let onMsg = null;
  const host = {
    log: { info() {}, warn() {}, error() {} },
    storage: {
      async getJson(k, o) {
        return storageMap.has(k) ? storageMap.get(k) : o?.fallback;
      },
      async setJson(k, v) {
        storageMap.set(k, structuredClone(v));
      },
    },
    registerInterceptor() {},
    sendToFrontend(p) {
      sent.push(p);
    },
    onFrontendMessage(fn) {
      onMsg = fn;
    },
  };

  attachWeftV4Backend(host);
  await onMsg({ type: "add_character", chatId: "chat_dup", name: "Papa", patch: { roles: ["Your father"] } });
  await onMsg({ type: "add_character", chatId: "chat_dup", name: "Mahesh ji", patch: { roles: ["Your father"] } });
  await onMsg({ type: "get_state", chatId: "chat_dup" });

  const latest = [...sent].reverse().find(m => m.type === "init_state");
  assert.equal(latest.rawCast.characters.length, 1);
  assert.equal(latest.rawCast.characters[0].name, "Mahesh ji");
  assert.ok(latest.rawCast.characters[0].aliases.includes("Papa"));
});

console.log(`v4-cast-merge: ${passed} passed`);
