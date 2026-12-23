/**
 * Extension-owned Gemini Decisions connections.
 *
 * Lumiverse's Decision connections do not support Google, so these sit beside
 * them behind the same `decisions` interface. Connection IDs start with
 * "gemini:"; every other ID is passed through to Lumiverse untouched.
 */
import type {
  SpindleBackendHost,
  SpindleDecisionConnection,
  SpindleDecisionModel,
  SpindleDecisionQuestion,
  SpindleDecisionRequest,
  SpindleDecisionResponse,
} from "../runtime/hostTypes";

export const GEMINI_ID_PREFIX = "gemini:";
export const GEMINI_DEFAULT_URL = "https://generativelanguage.googleapis.com/v1beta";
export const GEMINI_DEFAULT_MODEL = "gemini-decision-1";
const PATH = "gemini-decision-connections.json";

interface StoredConnection {
  id: string;
  name: string;
  model: string;
  apiUrl: string;
}

export interface GeminiConnectionInput {
  id?: unknown;
  name?: unknown;
  model?: unknown;
  apiUrl?: unknown;
  apiKey?: unknown;
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const asText = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));
const secretName = (id: string) => `gemini_key_${id.slice(GEMINI_ID_PREFIX.length)}`;

function toGeminiQuestion(q: SpindleDecisionQuestion): Record<string, unknown> {
  const out: Record<string, unknown> = { type: q.type, instructions: asText(q.instructions) };
  const c = q.criteria as unknown;
  if (!c) return out;
  if (q.type === "noul") {
    const n = c as { true?: unknown; false?: unknown };
    out.criteria = {
      ...(n.true !== undefined ? { true_description: asText(n.true) } : {}),
      ...(n.false !== undefined ? { false_description: asText(n.false) } : {}),
    };
  } else if (q.type === "score") {
    out.criteria = Object.values(c as Record<string, unknown>).map(asText);
  } else {
    out.criteria = Object.fromEntries(
      Object.entries(c as Record<string, unknown>).map(([k, v]) => [k, v === null ? "" : asText(v)]),
    );
  }
  return out;
}

export function createGeminiDecisions(host: SpindleBackendHost) {
  const storage = host.userStorage ?? host.storage;
  const enclave = host.enclave!;

  async function load(userId?: string): Promise<StoredConnection[]> {
    const list = await storage.getJson<StoredConnection[]>(PATH, { fallback: [], userId });
    return Array.isArray(list) ? list : [];
  }

  const persist = (list: StoredConnection[], userId?: string) =>
    storage.setJson(PATH, list, { indent: 2, userId });

  async function find(id: string, userId?: string): Promise<StoredConnection> {
    const conn = (await load(userId)).find(c => c.id === id);
    if (!conn) throw new Error("Gemini connection not found. Pick another connection.");
    return conn;
  }

  async function call(
    conn: StoredConnection,
    path: string,
    userId: string | undefined,
    body?: unknown,
  ): Promise<any> {
    const key = await enclave.get(secretName(conn.id), userId);
    if (!key) throw new Error("Gemini connection has no API key (401).");
    const res = (await host.cors!(`${conn.apiUrl}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })) as { status?: number; statusText?: string; body?: string };

    let data: any = null;
    try {
      data = JSON.parse(res?.body ?? "");
    } catch {
      // Handled below.
    }
    const status = res?.status ?? 0;
    if (status < 200 || status >= 300) {
      const detail = String(data?.error?.message ?? res?.statusText ?? "request failed")
        .split(key).join("[key]")
        .slice(0, 300);
      throw new Error(`Gemini HTTP ${status}: ${detail}`);
    }
    if (!data) throw new Error("Gemini returned a response that was not JSON.");
    return data;
  }

  async function list(userId?: string): Promise<SpindleDecisionConnection[]> {
    return Promise.all(
      (await load(userId)).map(async c => ({
        id: c.id,
        name: c.name,
        provider: "google",
        model: c.model,
        api_url: c.apiUrl,
        is_default: false,
        has_api_key: await enclave.has(secretName(c.id), userId),
      })),
    );
  }

  async function models(id: string, userId?: string): Promise<SpindleDecisionModel[]> {
    const conn = await find(id, userId);
    const data = await call(conn, "/models?pageSize=1000", userId);
    const ids = new Set<string>([GEMINI_DEFAULT_MODEL, conn.model]);
    for (const m of Array.isArray(data.models) ? data.models : []) {
      const name = text(m?.name).replace(/^models\//, "");
      if (/decision/i.test(name)) ids.add(name);
    }
    return [...ids].map(m => ({ id: m, label: m }));
  }

  async function evaluate(
    request: SpindleDecisionRequest,
    opts?: { signal?: AbortSignal },
  ): Promise<SpindleDecisionResponse> {
    const conn = await find(request.connection_id ?? "", request.userId);
    // Gemini limits question keys to 64 safe characters, so send short aliases.
    const keys = Object.keys(request.questions);
    const questions = Object.fromEntries(
      keys.map((k, i) => [`q${i}`, toGeminiQuestion(request.questions[k])]),
    );
    const model = request.model || conn.model;
    if (opts?.signal?.aborted) throw new Error("Decision evaluation cancelled");
    const data = await call(conn, "/decisions", request.userId, {
      model,
      input: asText(request.state),
      questions,
    });
    const answers: Record<string, unknown> = {};
    keys.forEach((k, i) => {
      if (data.answers?.[`q${i}`] !== undefined) answers[k] = data.answers[`q${i}`];
    });
    const usage = data.usage && {
      ...data.usage,
      input_tokens: data.usage.total_input_tokens,
      output_tokens: data.usage.total_output_tokens,
    };
    return { model: data.model ?? model, provider: "google", id: data.id, answers, usage };
  }

  /** Creates or updates a connection. A blank key keeps the saved one. */
  async function save(input: GeminiConnectionInput, userId?: string): Promise<string> {
    const all = await load(userId);
    const existing = all.find(c => c.id === text(input.id));
    const name = text(input.name);
    const apiKey = text(input.apiKey);
    const apiUrl = (text(input.apiUrl) || GEMINI_DEFAULT_URL)
      .replace(/\/+$/, "")
      .replace(/\/decisions$/, "");
    if (!name) throw new Error("Give the connection a name.");
    if (!existing && !apiKey) throw new Error("Enter a Gemini API key.");
    if (!/^https?:\/\//i.test(apiUrl)) throw new Error("API URL must start with http:// or https://");

    const conn: StoredConnection = {
      id: existing?.id ?? `${GEMINI_ID_PREFIX}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      name: name.slice(0, 80),
      model: text(input.model) || GEMINI_DEFAULT_MODEL,
      apiUrl,
    };
    if (apiKey) await enclave.put(secretName(conn.id), apiKey, userId);
    await persist(existing ? all.map(c => (c.id === conn.id ? conn : c)) : [...all, conn], userId);
    return conn.id;
  }

  async function remove(id: string, userId?: string): Promise<void> {
    await persist((await load(userId)).filter(c => c.id !== id), userId);
    await enclave.delete(secretName(id), userId);
  }

  return { list, models, evaluate, save, remove };
}

export type GeminiDecisions = ReturnType<typeof createGeminiDecisions>;

/** Returns a host whose `decisions` API also serves the Gemini connections. */
export function withGeminiDecisions(host: SpindleBackendHost): {
  host: SpindleBackendHost;
  gemini: GeminiDecisions | null;
} {
  if (!host.cors || !host.enclave) return { host, gemini: null };
  const gemini = createGeminiDecisions(host);
  const isGemini = (id?: string) => Boolean(id?.startsWith(GEMINI_ID_PREFIX));
  // Read lazily: the host may expose `decisions` only after a permission grant.
  const native = () => host.decisions;

  const decisions: NonNullable<SpindleBackendHost["decisions"]> = {
    async evaluate(request, opts) {
      if (isGemini(request.connection_id)) return gemini.evaluate(request, opts);
      const api = native();
      if (!api?.evaluate) throw new Error("Lumiverse Decisions API is unavailable. Select a Gemini connection.");
      return api.evaluate(request, opts);
    },
    async listConnections(opts) {
      const own = await gemini.list(opts?.userId);
      try {
        const raw: any = await native()?.listConnections?.(opts);
        const rest = Array.isArray(raw) ? raw : raw?.connections ?? raw?.data ?? [];
        return [...rest, ...own];
      } catch (err) {
        if (own.length === 0) throw err;
        return own;
      }
    },
    async getModels(id, opts) {
      if (isGemini(id)) return gemini.models(id, opts?.userId);
      return (await native()?.getModels?.(id, opts)) ?? [];
    },
  };

  // Host members are forwarded live, so only `decisions` differs.
  const wrapped = new Proxy({} as SpindleBackendHost, {
    get: (_t, prop) => (prop === "decisions" ? decisions : (host as any)[prop]),
    has: (_t, prop) => prop === "decisions" || prop in (host as object),
  });
  return { host: wrapped, gemini };
}
