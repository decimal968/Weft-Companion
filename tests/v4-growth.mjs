import assert from "node:assert/strict";
import * as G from "../src/v4/engine/growth.ts";
import { writeGrowth } from "../src/v4/director/growthWriter.ts";
import { createChatSession } from "../src/v4/storage/store.ts";

const mira = { name: "Mira", aliases: [], presence: "present" };
const session = createChatSession("c1");
session.story.cast.characters.push(mira);
const messages = [{ id: "a", role: "assistant", text: '“Stay away from me,” Mira said. Later: "I saved you a seat."' }];
const answer = quotes => ({ generate: { quiet: async () => ({ content: JSON.stringify({ notes: [{ who: "mira", note: "Warmer now", quotes }] }) }) } });

assert.equal(await writeGrowth({ host: answer(["Stay away from me", "invented line here"]), session, messages }), null);
assert.equal(session.meta.growth.length, 0, "unverified quotes are rejected");
await writeGrowth({ host: answer(['"Stay away from me,"', "I saved you a seat."]), session, messages });
let list = session.meta.growth;
assert.equal(list.length, 1);
assert.equal(G.growthDirective(list, [mira]), null, "drafts are never injected");
list = G.editGrowth(list, "approve", { id: list[0].id, note: "Trusts a little" });
assert.match(G.growthDirective(list, [mira]), /Mira: Trusts a little/);
assert.equal(G.growthDirective(list, [{ ...mira, presence: "absent" }]), null);
console.log("v4-growth: ok");
