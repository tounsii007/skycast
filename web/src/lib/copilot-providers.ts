// Multi-provider LLM transport for the weather copilot, with automatic failover
// and a rate-limit COOLDOWN registry.
//
// The route owns the tool LOOP and the tools themselves (geocode → forecast →
// air, over Open-Meteo); this module owns the wire I/O to each LLM provider and
// keeps a neutral, provider-independent conversation model so a single tool loop
// can switch providers mid-flight (and across requests) without reformatting.
//
// Providers (priority order is env-configurable via COPILOT_PROVIDER_ORDER):
//   - gemini      Google AI Studio  (generativelanguage.googleapis.com)
//   - groq        OpenAI-compatible  (api.groq.com/openai/v1)
//   - openrouter  OpenAI-compatible  (openrouter.ai/api/v1)
//   - anthropic   Claude Messages API (streaming) — the existing path
//
// Failover contract (see route.ts): on a 429 the route marks that provider as
// cooling down (honouring the provider's retry hint) and RETRIES the same turn
// on the next configured provider; future requests skip a cooling provider until
// its cooldown expires. Only providers with a configured API key participate.
//
// Adapters fully resolve a turn before returning its text (no incremental
// streaming). The route emits the text only when the turn is the terminal answer
// — so a mid-turn failure can fail over WITHOUT leaking partial or pre-tool text.
//
// NOTE: the cooldown map is per-instance in-memory (like the route's other
// limiters) — a multi-instance/serverless deploy needs a shared store (Redis)
// so the cooldown is observed fleet-wide.

/* ------------------------------ neutral model ----------------------------- */

export type J = Record<string, unknown>;

export interface ToolCall {
  /** Stable id used to correlate the result (synthesised for providers, like
   *  Gemini, that don't supply one). */
  id: string;
  name: string;
  args: J;
}

export interface ToolResult {
  id: string;
  name: string;
  /** JSON string of the tool output. */
  content: string;
  isError?: boolean;
}

/** Provider-independent conversation turn. The route builds these; each adapter
 *  converts them to its provider's wire format on every call (stateless REST). */
export type NeutralMessage =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string; toolCalls: ToolCall[] }
  | { role: "tool"; results: ToolResult[] };

export interface ToolSpec {
  name: string;
  description: string;
  /** JSON-Schema object describing the arguments. */
  parameters: J;
}

export interface TurnResult {
  /** Assistant text produced this turn. Adapters DO NOT stream it — they return
   *  it here and the caller emits it only on the terminal turn. This keeps a
   *  failover (or a pre-tool "thinking" preamble) from leaking partial text to
   *  the client: nothing reaches the user until a turn completes as the answer. */
  text: string;
  toolCalls: ToolCall[];
  /** True when the model finished (no tool call) — the loop can stop. */
  done: boolean;
  /** Native finish/stop signal as reported by the provider (Anthropic
   *  stop_reason, OpenAI finish_reason, Gemini finishReason), lower-cased.
   *  Undefined if the provider omitted it. */
  stopReason?: string;
  /** True when the model hit its OUTPUT TOKEN cap (Anthropic "max_tokens",
   *  OpenAI "length", Gemini "MAX_TOKENS") — i.e. the text is TRUNCATED, not a
   *  natural end of turn. The caller still returns the partial text but can log
   *  it so a silently cut-off final answer is observable (C3). */
  truncated?: boolean;
}

export type ProviderKind = "anthropic" | "openai" | "gemini";

export interface Provider {
  name: string; // "anthropic" | "groq" | "openrouter" | "gemini"
  kind: ProviderKind;
  endpoint: string;
  model: string;
  apiKey: string;
  /** Extra request headers (e.g. OpenRouter ranking headers). */
  extraHeaders?: Record<string, string>;
  /** OpenAI token-cap field name (Groq wants max_completion_tokens). */
  tokenField?: "max_tokens" | "max_completion_tokens";
}

/** Thrown when a provider reports a rate limit / quota exhaustion (HTTP 429 or
 *  Gemini RESOURCE_EXHAUSTED). Carries the provider's retry hint if available. */
export class RateLimitError extends Error {
  retryAfterMs?: number;
  constructor(message: string, retryAfterMs?: number) {
    super(message);
    this.name = "RateLimitError";
    this.retryAfterMs = retryAfterMs;
  }
}

/** Any other non-OK provider response (auth, billing, bad model, 5xx, network). */
export class ProviderError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ProviderError";
    this.status = status;
  }
}

/* ------------------------------- constants -------------------------------- */

// Output token caps. The FINAL answer gets the full budget; INTERMEDIATE
// tool-selection turns only need to emit a short function-call JSON, so they use
// a much smaller cap to cut token spend on paid providers (C5). The caller picks
// which cap to pass per turn (see route.ts); adapters default to the full budget.
export const MAX_TOKENS = 2048; // terminal-answer budget (the default).
export const INTERMEDIATE_MAX_TOKENS = envInt("COPILOT_INTERMEDIATE_MAX_TOKENS", 512);
const MAX_RETRIES = 2; // same-provider retries for TRANSIENT (5xx/529) errors only
const RETRY_BASE_MS = 350;
const PER_CALL_TIMEOUT_MS = 40_000;
const ANTHROPIC_VERSION = "2023-06-01";

const DEFAULT_COOLDOWN_MS = envInt("COPILOT_PROVIDER_COOLDOWN_MS", 60_000);
const MAX_COOLDOWN_MS = 15 * 60_000; // cap a provider's retry hint at 15 min.
// How long to skip a provider that failed with a PERSISTENT config/auth/billing
// error (a dead/unfunded key). Short enough that a fixed key is retried soon.
const UNAVAILABLE_COOLDOWN_MS = envInt("COPILOT_PROVIDER_UNAVAILABLE_MS", 60_000);

function envInt(name: string, dflt: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : dflt;
}

/* --------------------------- cooldown registry ---------------------------- */

// providerName → when it becomes usable again + WHY it's down. `recoverable`
// separates a rate limit (will free up on its own → drives the chat countdown)
// from a persistent config/auth failure (a dead key → waiting won't help, so it
// never drives a countdown; we skip it but fall back to the on-device engine).
interface Cooldown {
  until: number;
  recoverable: boolean;
}
const cooldownUntil = new Map<string, Cooldown>();

/** Mark a provider rate-limited; future `activeProviders()` calls skip it until
 *  the cooldown expires. Honours the provider's retry hint, capped. Recoverable:
 *  the provider WILL free up, so it drives the chat countdown. */
export function markRateLimited(name: string, retryAfterMs?: number, now = Date.now()): void {
  const ms = Math.min(retryAfterMs && retryAfterMs > 0 ? retryAfterMs : DEFAULT_COOLDOWN_MS, MAX_COOLDOWN_MS);
  cooldownUntil.set(name, { until: now + ms, recoverable: true });
}

/** Mark a provider UNAVAILABLE due to a persistent config/auth/billing failure
 *  (dead/unfunded key). Skipped like a cooldown so it isn't hammered every request
 *  and doesn't mask an all-down state — but NOT recoverable, so it never drives the
 *  countdown (waiting on a dead key is pointless; we degrade on-device instead). */
export function markUnavailable(name: string, now = Date.now()): void {
  cooldownUntil.set(name, { until: now + UNAVAILABLE_COOLDOWN_MS, recoverable: false });
}

export function isCoolingDown(name: string, now = Date.now()): boolean {
  const c = cooldownUntil.get(name);
  return c != null && c.until > now;
}

/** Test/diagnostic hook: clear all provider cooldowns. */
export function clearCooldowns(): void {
  cooldownUntil.clear();
}

/** True when `err` is a PERSISTENT provider failure — a config/auth/billing
 *  problem (no credits, invalid or unauthorized key) that will fail identically on
 *  every request, as opposed to a one-off bad request or a transient blip. Such a
 *  provider should be cooled like a rate-limited one so it is skipped AND, crucially,
 *  does not mask an all-providers-unavailable state: the chat countdown only fires
 *  when NO provider can serve, so a dead key must not keep looking "available". */
export function isProviderUnavailable(err: unknown): boolean {
  if (!(err instanceof ProviderError) || err.status == null) return false;
  if (err.status === 401 || err.status === 402 || err.status === 403) return true; // unauthorized / payment / forbidden
  if (err.status === 400)
    return /\b(credit|balance|billing|insufficient|payment|quota|expired|unauthor|permission|api[_ ]?key)/i.test(err.message);
  return false;
}

/* --------------------------- provider resolution -------------------------- */

const DEFAULT_ORDER = "gemini,openrouter,groq,anthropic";

/** Build the configured provider list, in priority order, including only those
 *  with an API key present. Read at request time so env/keys stay fresh. */
export function resolveProviders(): Provider[] {
  const order = (process.env.COPILOT_PROVIDER_ORDER ?? DEFAULT_ORDER)
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const seen = new Set<string>();
  const out: Provider[] = [];
  for (const name of order) {
    if (seen.has(name)) continue;
    seen.add(name);
    const p = buildProvider(name);
    if (p) out.push(p);
  }
  return out;
}

/** Providers not currently cooling down, in priority order. */
export function activeProviders(all: Provider[], now = Date.now()): Provider[] {
  return all.filter((p) => !isCoolingDown(p.name, now));
}

/** Ms until the soonest RECOVERABLE (rate-limited) provider frees up — i.e. how
 *  long the chat should count down. Returns 0 when a provider is usable right now,
 *  OR when every provider is down but NONE is recoverable (all dead keys): there is
 *  nothing to wait for, so the caller degrades on-device instead of counting down. */
export function soonestAvailableMs(all: Provider[], now = Date.now()): number {
  let soonest = Infinity;
  for (const p of all) {
    const c = cooldownUntil.get(p.name);
    if (c == null || c.until <= now) return 0; // usable right now
    if (c.recoverable) soonest = Math.min(soonest, c.until - now);
  }
  return soonest === Infinity ? 0 : soonest; // Infinity → all down but none recoverable
}

// When WEATHERVIO_BACKEND_ORIGIN is set, the chat providers are reached through the Java
// backend's keyed LLM passthrough (/api/v1/llm/*) — the API key lives ONLY in the
// backend, never in the web env. The adapters build the SAME provider-shaped body; only
// the endpoint changes + a placeholder key keeps the provider "configured" (the backend
// injects the real key + ignores this one). Failover/cooldown stays here, unchanged.
const COPILOT_BACKEND = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const BACKEND_PLACEHOLDER_KEY = "via-weathervio-backend";
const BACKEND_PROVIDERS: Record<string, { kind: ProviderKind; model: string; tokenField?: "max_tokens" | "max_completion_tokens" }> = {
  anthropic: { kind: "anthropic", model: process.env.COPILOT_LLM_MODEL ?? "claude-opus-4-8" },
  gemini: { kind: "gemini", model: process.env.COPILOT_GEMINI_MODEL ?? "gemini-2.5-flash" },
  groq: { kind: "openai", model: process.env.COPILOT_GROQ_MODEL ?? "llama-3.3-70b-versatile", tokenField: "max_completion_tokens" },
  openrouter: { kind: "openai", model: process.env.COPILOT_OPENROUTER_MODEL ?? "openai/gpt-oss-20b:free", tokenField: "max_tokens" },
};

function buildProvider(name: string): Provider | null {
  if (COPILOT_BACKEND) {
    const b = BACKEND_PROVIDERS[name];
    if (!b) return null;
    const endpoint =
      name === "gemini"
        ? `${COPILOT_BACKEND}/api/v1/llm/gemini?model=${encodeURIComponent(b.model)}`
        : `${COPILOT_BACKEND}/api/v1/llm/${name}`;
    // The backend injects OpenRouter's ranking headers, so none are needed here.
    return { name, kind: b.kind, endpoint, model: b.model, apiKey: BACKEND_PLACEHOLDER_KEY, ...(b.tokenField ? { tokenField: b.tokenField } : {}) };
  }
  if (name === "anthropic") {
    const apiKey = process.env.ANTHROPIC_API_KEY ?? process.env.COPILOT_LLM_API_KEY ?? "";
    if (!apiKey) return null;
    return {
      name,
      kind: "anthropic",
      endpoint: process.env.COPILOT_LLM_ENDPOINT ?? "https://api.anthropic.com/v1/messages",
      model: process.env.COPILOT_LLM_MODEL ?? "claude-opus-4-8",
      apiKey,
    };
  }
  if (name === "gemini") {
    const apiKey =
      process.env.GEMINI_API_KEY ??
      process.env.GOOGLE_AI_API_KEY ??
      process.env.GOOGLE_AI_STUDIO_API_KEY ??
      "";
    if (!apiKey) return null;
    const model = process.env.COPILOT_GEMINI_MODEL ?? "gemini-2.5-flash";
    return {
      name,
      kind: "gemini",
      endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      model,
      apiKey,
    };
  }
  if (name === "groq") {
    const apiKey = process.env.GROQ_API_KEY ?? "";
    if (!apiKey) return null;
    return {
      name,
      kind: "openai",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      model: process.env.COPILOT_GROQ_MODEL ?? "llama-3.3-70b-versatile",
      apiKey,
      tokenField: "max_completion_tokens",
    };
  }
  if (name === "openrouter") {
    const apiKey = process.env.OPENROUTER_API_KEY ?? "";
    if (!apiKey) return null;
    return {
      name,
      kind: "openai",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      model: process.env.COPILOT_OPENROUTER_MODEL ?? "openai/gpt-oss-20b:free",
      apiKey,
      tokenField: "max_tokens",
      // Optional ranking headers (recommended by OpenRouter, not required).
      extraHeaders: {
        "HTTP-Referer": process.env.COPILOT_OPENROUTER_REFERER ?? "https://weathervio.com",
        "X-Title": "Weathervio",
      },
    };
  }
  return null;
}

/* ------------------------------- dispatch --------------------------------- */

/** Run one model turn against `p` and return its text + tool calls. The turn is
 *  fully resolved before returning (no incremental streaming), so the caller can
 *  decide whether to emit the text — it only does so on the terminal turn, which
 *  is what lets a mid-turn failure fail over to the next provider WITHOUT leaking
 *  partial or pre-tool text. Throws {@link RateLimitError} on 429,
 *  {@link ProviderError} otherwise. */
export function runProviderTurn(
  p: Provider,
  system: string,
  tools: ToolSpec[],
  messages: NeutralMessage[],
  maxTokens: number = MAX_TOKENS,
): Promise<TurnResult> {
  if (p.kind === "anthropic") return runAnthropic(p, system, tools, messages, maxTokens);
  if (p.kind === "gemini") return runGemini(p, system, tools, messages, maxTokens);
  return runOpenAICompat(p, system, tools, messages, maxTokens);
}

/* ------------------------------- helpers ---------------------------------- */

const str = (v: unknown): string => (typeof v === "string" ? v : String(v ?? ""));
const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const backoff = (attempt: number) => Math.min(RETRY_BASE_MS * (1 << attempt), 8000);

function safeJson(s: string): J {
  if (!s || !s.trim()) return {};
  try {
    const j = JSON.parse(s);
    return j && typeof j === "object" ? (j as J) : {};
  } catch {
    return {};
  }
}

/** Tool output is a JSON string of an object; Gemini's functionResponse.response
 *  must be an OBJECT, so parse it (wrapping a non-object in {result}). */
function asObject(content: string): J {
  try {
    const j = JSON.parse(content);
    return j && typeof j === "object" && !Array.isArray(j) ? (j as J) : { result: j };
  } catch {
    return { result: content };
  }
}

/* --------------------------- OpenAI-compatible ---------------------------- */
/* Groq + OpenRouter (and any OpenAI-shaped /chat/completions endpoint).        */

function toOpenAIMessages(system: string, messages: NeutralMessage[]): J[] {
  const out: J[] = [{ role: "system", content: system }];
  for (const m of messages) {
    if (m.role === "user") {
      out.push({ role: "user", content: m.text });
    } else if (m.role === "assistant") {
      const msg: J = { role: "assistant", content: m.text || null };
      if (m.toolCalls.length > 0) {
        msg.tool_calls = m.toolCalls.map((tc) => ({
          id: tc.id,
          type: "function",
          function: { name: tc.name, arguments: JSON.stringify(tc.args) },
        }));
      }
      out.push(msg);
    } else {
      for (const r of m.results) {
        out.push({ role: "tool", tool_call_id: r.id, content: r.content });
      }
    }
  }
  return out;
}

async function runOpenAICompat(
  p: Provider,
  system: string,
  tools: ToolSpec[],
  messages: NeutralMessage[],
  maxTokens: number = MAX_TOKENS,
): Promise<TurnResult> {
  const body: J = {
    model: p.model,
    messages: toOpenAIMessages(system, messages),
    tools: tools.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: t.parameters },
    })),
    tool_choice: "auto",
    temperature: 0.3,
  };
  body[p.tokenField ?? "max_tokens"] = maxTokens;

  const data = await postJson(p, body);
  const choice = (arr(data.choices)[0] ?? {}) as J;
  const msg = (choice.message ?? {}) as J;
  const text = typeof msg.content === "string" ? msg.content : "";
  const rawCalls = arr(msg.tool_calls);
  const toolCalls: ToolCall[] = rawCalls.map((rc, i) => {
    const c = rc as J;
    const fn = (c.function ?? {}) as J;
    return {
      id: str(c.id) || `call_${str(fn.name)}_${i}`,
      name: str(fn.name),
      args: safeJson(str(fn.arguments)),
    };
  });
  // OpenAI-compat finish_reason: "length" means the output was cut off at the
  // token cap (C3) — carry it through so a truncated FINAL answer is observable.
  const stopReason = str(choice.finish_reason).toLowerCase() || undefined;
  return {
    text,
    toolCalls,
    done: toolCalls.length === 0,
    stopReason,
    truncated: stopReason === "length",
  };
}

/* -------------------------------- Gemini ---------------------------------- */

/** Gemini's schema is an OpenAPI 3.0 subset and rejects some JSON-Schema keys
 *  (notably additionalProperties). Strip those, keeping the supported shape. */
function geminiSchema(schema: J): J {
  const DROP = new Set(["additionalProperties", "$schema"]);
  const clean = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === "object") {
      const o: J = {};
      for (const [k, val] of Object.entries(v as J)) {
        if (DROP.has(k)) continue;
        o[k] = clean(val);
      }
      return o;
    }
    return v;
  };
  return clean(schema) as J;
}

function toGeminiContents(messages: NeutralMessage[]): J[] {
  const out: J[] = [];
  for (const m of messages) {
    if (m.role === "user") {
      out.push({ role: "user", parts: [{ text: m.text }] });
    } else if (m.role === "assistant") {
      const parts: J[] = [];
      if (m.text) parts.push({ text: m.text });
      for (const tc of m.toolCalls) parts.push({ functionCall: { name: tc.name, args: tc.args } });
      out.push({ role: "model", parts });
    } else {
      out.push({
        role: "user",
        parts: m.results.map((r) => ({ functionResponse: { name: r.name, response: asObject(r.content) } })),
      });
    }
  }
  return out;
}

async function runGemini(
  p: Provider,
  system: string,
  tools: ToolSpec[],
  messages: NeutralMessage[],
  maxTokens: number = MAX_TOKENS,
): Promise<TurnResult> {
  const body: J = {
    systemInstruction: { parts: [{ text: system }] },
    contents: toGeminiContents(messages),
    tools: [
      {
        functionDeclarations: tools.map((t) => ({
          name: t.name,
          description: t.description,
          parameters: geminiSchema(t.parameters),
        })),
      },
    ],
    toolConfig: { functionCallingConfig: { mode: "AUTO" } },
    generationConfig: { maxOutputTokens: maxTokens, temperature: 0.3 },
  };

  const data = await postJson(p, body);
  const cand = (arr(data.candidates)[0] ?? {}) as J;
  const content = (cand.content ?? {}) as J;
  const parts = arr(content.parts);

  let text = "";
  const toolCalls: ToolCall[] = [];
  let idx = 0;
  for (const part of parts) {
    const pt = part as J;
    if (typeof pt.text === "string") {
      text += pt.text;
    } else if (pt.functionCall) {
      const fc = pt.functionCall as J;
      // Gemini 2.x emits no call id — synthesise a stable one for correlation.
      toolCalls.push({
        id: (typeof fc.id === "string" && fc.id) || `${str(fc.name)}_${idx}`,
        name: str(fc.name),
        args: (fc.args && typeof fc.args === "object" ? (fc.args as J) : {}),
      });
    }
    idx++;
  }
  // Gemini finishReason "MAX_TOKENS" means the answer was cut off at the output
  // cap (C3) — surface it so a truncated FINAL answer doesn't ship silently.
  const stopReason = str(cand.finishReason).toLowerCase() || undefined;
  return {
    text,
    toolCalls,
    done: toolCalls.length === 0,
    stopReason,
    truncated: stopReason === "max_tokens",
  };
}

/* ------------------------- transport (non-stream) ------------------------- */

const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** POST a JSON body to an OpenAI-compatible or Gemini endpoint, with the right
 *  auth header. Retries TRANSIENT (5xx) failures; throws RateLimitError on 429
 *  (with the provider's retry hint) and ProviderError on any other non-OK. */
async function postJson(p: Provider, body: J): Promise<J> {
  const headers: Record<string, string> = { "content-type": "application/json", ...(p.extraHeaders ?? {}) };
  if (p.kind === "gemini") headers["x-goog-api-key"] = p.apiKey;
  else headers["authorization"] = `Bearer ${p.apiKey}`;

  const payload = JSON.stringify(body);
  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    let res: Response;
    try {
      res = await fetch(p.endpoint, {
        method: "POST",
        headers,
        body: payload,
        signal: AbortSignal.timeout(PER_CALL_TIMEOUT_MS),
      });
    } catch (e) {
      lastErr = e;
      if (attempt === MAX_RETRIES) throw new ProviderError(`${p.name} network: ${(e as { name?: string })?.name ?? "error"}`);
      await delay(backoff(attempt));
      continue;
    }
    if (res.status === 429) {
      throw new RateLimitError(`${p.name} 429`, await retryAfterMs(p, res));
    }
    if (res.ok) {
      try {
        return (await res.json()) as J;
      } catch {
        throw new ProviderError(`${p.name} bad_json`);
      }
    }
    const transient = res.status >= 500;
    if (!transient || attempt === MAX_RETRIES) {
      const detail = await res.text().catch(() => "");
      throw new ProviderError(`${p.name} ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`, res.status);
    }
    await delay(backoff(attempt));
  }
  throw (lastErr as Error) ?? new ProviderError(`${p.name} failed`);
}

/** Extract a retry hint (ms) from a 429: an HTTP Retry-After header (OpenAI-shaped
 *  providers) or Gemini's RetryInfo.retryDelay ("52s") in the error body.
 *  Exported for tests. */
export async function retryAfterMs(p: Provider, res: Response): Promise<number | undefined> {
  if (p.kind !== "gemini") {
    const ra = Number(res.headers.get("retry-after"));
    return Number.isFinite(ra) && ra > 0 ? ra * 1000 : undefined;
  }
  try {
    const b = await res.text();
    const m = b.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
    return m ? Math.ceil(Number(m[1]) * 1000) : undefined;
  } catch {
    return undefined;
  }
}

/* ------------------------------- Anthropic -------------------------------- */
/* Streaming Messages API — the answer is streamed token-by-token via onText.   */

interface Blk {
  type: string;
  toolId?: string;
  toolName?: string;
  text: string;
  json: string;
}

function toAnthropicMessages(messages: NeutralMessage[]): J[] {
  return messages.map((m) => {
    if (m.role === "user") return { role: "user", content: m.text };
    if (m.role === "assistant") {
      const content: J[] = [];
      if (m.text) content.push({ type: "text", text: m.text });
      for (const tc of m.toolCalls) content.push({ type: "tool_use", id: tc.id, name: tc.name, input: tc.args });
      return { role: "assistant", content };
    }
    return {
      role: "user",
      content: m.results.map((r) => ({
        type: "tool_result",
        tool_use_id: r.id,
        content: r.content,
        ...(r.isError ? { is_error: true } : {}),
      })),
    };
  });
}

async function runAnthropic(
  p: Provider,
  system: string,
  tools: ToolSpec[],
  messages: NeutralMessage[],
  maxTokens: number = MAX_TOKENS,
): Promise<TurnResult> {
  const payload = JSON.stringify({
    model: p.model,
    max_tokens: maxTokens,
    stream: true,
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters })),
    messages: toAnthropicMessages(messages),
  });

  const res = await openAnthropicStream(p, payload);
  const blocks: Record<number, Blk> = {};
  let stop: string | undefined;

  for await (const ev of sseEvents(res)) {
    const type = ev.type;
    if (type === "content_block_start") {
      const i = ev.index as number;
      const cb = (ev.content_block ?? {}) as J;
      blocks[i] = { type: str(cb.type), toolId: cb.id as string | undefined, toolName: cb.name as string | undefined, text: "", json: "" };
    } else if (type === "content_block_delta") {
      const i = ev.index as number;
      const delta = (ev.delta ?? {}) as J;
      const b = blocks[i];
      if (!b) continue;
      if (delta.type === "text_delta") {
        b.text += str(delta.text);
      } else if (delta.type === "input_json_delta") {
        b.json += str(delta.partial_json);
      }
    } else if (type === "message_delta") {
      stop = (ev.delta as J)?.stop_reason as string | undefined;
    }
  }

  let text = "";
  const toolCalls: ToolCall[] = [];
  for (const i of Object.keys(blocks).map(Number).sort((a, b) => a - b)) {
    const b = blocks[i];
    if (b.type === "text") text += b.text;
    else if (b.type === "tool_use") toolCalls.push({ id: b.toolId ?? `call_${i}`, name: b.toolName ?? "", args: safeJson(b.json) });
  }
  // Anthropic stop_reason "max_tokens" = the answer was cut off at the cap (C3).
  const stopReason = stop?.toLowerCase();
  return {
    text,
    toolCalls,
    done: stop !== "tool_use",
    stopReason,
    truncated: stopReason === "max_tokens",
  };
}

async function openAnthropicStream(p: Provider, payload: string): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    let res: Response;
    try {
      res = await fetch(p.endpoint, {
        method: "POST",
        headers: {
          "x-api-key": p.apiKey,
          "anthropic-version": ANTHROPIC_VERSION,
          "content-type": "application/json",
        },
        body: payload,
        signal: AbortSignal.timeout(PER_CALL_TIMEOUT_MS),
      });
    } catch (e) {
      lastErr = e;
      if (attempt === MAX_RETRIES) throw new ProviderError(`anthropic network: ${(e as { name?: string })?.name ?? "error"}`);
      await delay(backoff(attempt));
      continue;
    }
    if (res.status === 429) {
      const ra = Number(res.headers.get("retry-after"));
      throw new RateLimitError("anthropic 429", Number.isFinite(ra) && ra > 0 ? ra * 1000 : undefined);
    }
    if (res.ok && res.body) return res;
    // 529 = Anthropic "overloaded"; 5xx = server — both transient, retried.
    const transient = res.status === 529 || res.status >= 500;
    if (!transient || attempt === MAX_RETRIES) {
      const detail = await res.text().catch(() => "");
      throw new ProviderError(`anthropic ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`, res.status);
    }
    const ra = Number(res.headers.get("retry-after"));
    await delay(Number.isFinite(ra) && ra > 0 ? ra * 1000 : backoff(attempt));
  }
  throw (lastErr as Error) ?? new ProviderError("anthropic stream failed");
}

async function* sseEvents(res: Response): AsyncGenerator<J> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let sep: number;
    while ((sep = buf.indexOf("\n\n")) >= 0) {
      const chunk = buf.slice(0, sep);
      buf = buf.slice(sep + 2);
      for (const line of chunk.split("\n")) {
        if (line.startsWith("data:")) {
          const d = line.slice(5).trimStart();
          if (d === "[DONE]") continue;
          try {
            yield JSON.parse(d) as J;
          } catch {
            /* ignore malformed event */
          }
        }
      }
    }
  }
}
