import assert from "node:assert/strict";
import { withGeminiDecisions } from "../src/v4/foundation/geminiDecisions.ts";
import { attachWeftV4Backend } from "../src/v4/backendApp.ts";

const files = new Map(), secrets = new Map(), calls = [], sent = [];
let receive, status = 200;
const raw = {
  log: { info() {}, warn() {}, error() {} },
  storage: {
    async getJson(p, o) { return files.has(p) ? structuredClone(files.get(p)) : o?.fallback; },
    async setJson(p, v) { files.set(p, structuredClone(v)); },
  },
  enclave: {
    async put(k, v) { secrets.set(k, v); },
    async get(k) { return secrets.get(k) ?? null; },
    async has(k) { return secrets.has(k); },
    async delete(k) { return secrets.delete(k); },
  },
  decisions: {
    async evaluate() { return { answers: { native: true } }; },
    async listConnections() { return [{ id: "n1", name: "Native", provider: "typesafe", model: "jev" }]; },
  },
  async cors(url, init) {
    calls.push({ url, init });
    if (status !== 200) return { status, body: JSON.stringify({ error: { message: "bad SECRET" } }) };
    if (url.includes("/models")) return { status, body: JSON.stringify({ models: [{ name: "models/gemini-decision-2" }, { name: "models/gemini-pro" }] }) };
    const q = JSON.parse(init.body).questions;
    const answers = Object.fromEntries(Object.keys(q).map(k => [k, { type: "noul", noul: 0.9, confidence: 0.9 }]));
    return { status, body: JSON.stringify({ answers }) };
  },
  registerInterceptor() {},
  sendToFrontend(p) { sent.push(p); },
  onFrontendMessage(h) { receive = h; },
};

attachWeftV4Backend(raw);
await receive({ type: "save_gemini_connection", connection: { name: "G", apiKey: "SECRET" } });
const state = sent.findLast(p => p.config);
const id = state.config.decisionConnectionId;
assert.match(id, /^gemini:/);
assert.deepEqual(state.decisionCatalog.connections.map(c => c.name), ["Native", "G"]);
assert.ok(!JSON.stringify([...files.values(), sent]).includes("SECRET"), "key leaked");

await receive({ type: "test_decision" });
assert.equal(sent.findLast(p => p.type === "decision_test").ok, true);
const call = calls.at(-1);
assert.equal(call.url, "https://generativelanguage.googleapis.com/v1beta/decisions");
assert.equal(call.init.headers["x-goog-api-key"], "SECRET");
assert.ok(JSON.parse(call.init.body).questions.q0.criteria.true_description);

const { host, gemini } = withGeminiDecisions(raw);
assert.deepEqual((await host.decisions.getModels(id)).map(m => m.id), ["gemini-decision-1", "gemini-decision-2"]);
assert.equal((await host.decisions.evaluate({ connection_id: "n1", state: "", questions: {} })).answers.native, true);
const res = await host.decisions.evaluate({
  connection_id: id, state: { a: 1 },
  questions: { "a very:long key": { type: "choice", instructions: "x", criteria: { a: null, b: "B" } } },
});
assert.ok(res.answers["a very:long key"]);
status = 429;
await assert.rejects(host.decisions.evaluate({ connection_id: id, state: "", questions: {} }), e => /HTTP 429/.test(e.message) && !e.message.includes("SECRET"));

await gemini.save({ id, name: "Renamed", apiKey: "" });
assert.equal(secrets.size, 1, "blank key keeps the saved one");
await receive({ type: "delete_gemini_connection", id });
assert.equal(secrets.size, 0);
assert.equal(sent.findLast(p => p.config).config.decisionConnectionId, "");
console.log("gemini decision connections: ok");
process.exit(0);
