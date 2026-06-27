import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Multi-provider transport + rate-limit FAILOVER coverage for the copilot.
// Proves: (1) each adapter (Gemini, Groq/OpenRouter OpenAI-compatible, Anthropic)
// speaks its provider's wire format with the right auth; (2) on a 429 the route
// fails over to the next provider AND puts the failed one on cooldown so FUTURE
// requests skip it; (3) one-off hard errors (generic 400 / 5xx) fail over WITHOUT
// a cooldown, but PERSISTENT auth/billing failures (401/402/403, credit-exhausted)
// are cooled as UNAVAILABLE so a dead key can't mask the all-providers-down state;
// (4) when every provider is unavailable the route returns 429 + Retry-After so the
// chat shows a countdown. All mocked — no network, no keys, no spend.

import {
  activeProviders,
  clearCooldowns,
  isCoolingDown,
  isProviderUnavailable,
  markRateLimited,
  ProviderError,
  RateLimitError,
  resolveProviders,
  retryAfterMs,
  type Provider,
} from "@/lib/copilot-providers";

/* --------------------------------- helpers -------------------------------- */

type J = Record<string, unknown>;

function json(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", ...headers } });
}

// (Anthropic's streaming adapter is covered by route.test.ts; these provider
// tests drive the non-streaming Gemini / OpenAI-compatible paths via JSON.)

// OpenAI-compatible (Groq / OpenRouter) JSON builders
const oaTool = (id: string, name: string, args: object): J => ({
  choices: [{ message: { role: "assistant", content: null, tool_calls: [{ id, type: "function", function: { name, arguments: JSON.stringify(args) } }] }, finish_reason: "tool_calls" }],
});
const oaText = (content: string): J => ({ choices: [{ message: { role: "assistant", content }, finish_reason: "stop" }] });
// A FINAL answer cut off at the token cap — OpenAI signals this with finish_reason "length" (C3).
const oaTruncated = (content: string): J => ({ choices: [{ message: { role: "assistant", content }, finish_reason: "length" }] });

// Gemini JSON builders
const gemTool = (name: string, args: object): J => ({
  candidates: [{ content: { role: "model", parts: [{ functionCall: { name, args } }] }, finishReason: "STOP" }],
});
const gemText = (text: string): J => ({ candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: "STOP" }] });
// Gemini equivalent of a length-truncated final answer (finishReason MAX_TOKENS) (C3).
const gemTruncated = (text: string): J => ({ candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: "MAX_TOKENS" }] });

// Open-Meteo tool data
const geo = (name: string, lat: number, lon: number) =>
  json({ results: [{ id: 1, name, latitude: lat, longitude: lon, country: "Country", country_code: "CC", timezone: "UTC" }] });
const forecastJson = () =>
  json({
    timezone: "UTC",
    current: { time: "2026-06-04T12:00", temperature_2m: 21, apparent_temperature: 20, weather_code: 1, is_day: 1, relative_humidity_2m: 55, wind_speed_10m: 12, wind_direction_10m: 200, wind_gusts_10m: 22 },
    hourly: { time: ["2026-06-04T12:00"], temperature_2m: [21], weather_code: [1], precipitation_probability: [20], uv_index: [5] },
    daily: { time: ["2026-06-04"], weather_code: [1], temperature_2m_max: [25], temperature_2m_min: [15], precipitation_probability_max: [20], uv_index_max: [6], sunrise: ["2026-06-04T04:30"], sunset: ["2026-06-04T18:50"] },
  });
const airJson = () => json({ current: { us_aqi: 42, pm2_5: 8, pm10: 12, ozone: 30, nitrogen_dioxide: 10, sulphur_dioxide: 2, carbon_monoxide: 100 } });

function reqBody(question: string, lang = "en"): J {
  return {
    question, lang, units: "metric",
    place: { name: "Berlin", country: "Germany", latitude: 52.52, longitude: 13.4 },
    now: "2026-06-04T12:00", timezone: "Europe/Berlin",
    current: { temperature: 22, apparentTemperature: 20, weatherCode: 2, humidity: 60, windSpeed: 18, windDirection: 220, windGusts: 30, uvIndex: 5, isDay: true },
  };
}
function post(body: J): Request {
  return new Request("http://test/api/copilot", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

const provOf = (u: string): string =>
  u.includes("anthropic") ? "anthropic"
  : u.includes("api.groq.com") ? "groq"
  : u.includes("openrouter.ai") ? "openrouter"
  : u.includes("generativelanguage.googleapis") ? "gemini"
  : "";

interface Seen { prov: string; url: string; headers: Record<string, string>; body: J; }

/** Dispatching fetch mock: auto-serves Open-Meteo tool data and routes LLM calls
 *  to `llm(provider, nthCallToThatProvider, seenEntry)`. Tracks per-provider call
 *  counts and the exact requests seen. */
function makeFetch(llm: (prov: string, n: number, s: Seen) => Response) {
  const calls: Record<string, number> = { anthropic: 0, groq: 0, openrouter: 0, gemini: 0, geocode: 0, forecast: 0, air: 0 };
  const seen: Seen[] = [];
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const u = String(input);
    if (u.includes("geocoding-api.open-meteo")) { calls.geocode++; return geo("Tunis", 36.8, 10.18); }
    if (u.includes("api.open-meteo.com/v1/forecast")) { calls.forecast++; return forecastJson(); }
    if (u.includes("air-quality-api.open-meteo")) { calls.air++; return airJson(); }
    const prov = provOf(u);
    if (!prov) return json({}, 404);
    calls[prov]++;
    let body: J = {};
    try { body = JSON.parse(String(init?.body)) as J; } catch { /* anthropic body is JSON too */ }
    const s: Seen = { prov, url: u, headers: (init?.headers ?? {}) as Record<string, string>, body };
    seen.push(s);
    return llm(prov, calls[prov], s);
  });
  return { fetchMock, calls, seen };
}

/* --------------------------- registry unit tests -------------------------- */

describe("copilot · provider resolution + cooldown registry", () => {
  afterEach(() => { vi.unstubAllEnvs(); clearCooldowns(); });

  it("includes only key-configured providers, in COPILOT_PROVIDER_ORDER", () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini,openrouter,anthropic");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.stubEnv("OPENROUTER_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "ak");
    const names = resolveProviders().map((p) => p.name);
    expect(names).toEqual(["groq", "gemini", "anthropic"]); // openrouter has no key → excluded
  });

  it("defaults to gemini,openrouter,groq,anthropic order", () => {
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.stubEnv("ANTHROPIC_API_KEY", "ak");
    const names = resolveProviders().map((p) => p.name);
    expect(names).toEqual(["gemini", "groq", "anthropic"]);
  });

  it("returns [] when no provider key is set", () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("COPILOT_LLM_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("GROQ_API_KEY", "");
    vi.stubEnv("OPENROUTER_API_KEY", "");
    expect(resolveProviders()).toEqual([]);
  });

  it("maps each provider to the right endpoint + token field", () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "gemini,groq,openrouter,anthropic");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("OPENROUTER_API_KEY", "ork");
    vi.stubEnv("ANTHROPIC_API_KEY", "ak");
    const by = Object.fromEntries(resolveProviders().map((p) => [p.name, p]));
    expect(by.gemini.endpoint).toContain("generativelanguage.googleapis.com/v1beta/models/");
    expect(by.gemini.endpoint).toContain(":generateContent");
    expect(by.groq.endpoint).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(by.groq.tokenField).toBe("max_completion_tokens");
    expect(by.openrouter.endpoint).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(by.openrouter.tokenField).toBe("max_tokens");
    expect(by.anthropic.kind).toBe("anthropic");
  });

  it("markRateLimited cools a provider until the hint expires; clearCooldowns resets", () => {
    const all: Provider[] = [
      { name: "groq", kind: "openai", endpoint: "x", model: "m", apiKey: "k" },
      { name: "gemini", kind: "gemini", endpoint: "y", model: "m", apiKey: "k" },
    ];
    markRateLimited("groq", 5000, 1000);
    expect(isCoolingDown("groq", 1000 + 4999)).toBe(true);
    expect(isCoolingDown("groq", 1000 + 5001)).toBe(false);
    expect(activeProviders(all, 1000 + 1).map((p) => p.name)).toEqual(["gemini"]);
    expect(activeProviders(all, 1000 + 6000).map((p) => p.name)).toEqual(["groq", "gemini"]);
    clearCooldowns();
    expect(isCoolingDown("groq", 1000 + 1)).toBe(false);
  });

  it("isProviderUnavailable: persistent auth/billing failures only (not one-off 400s or rate limits)", () => {
    // Persistent config/auth/billing → cool it (a dead/unfunded key fails forever).
    expect(isProviderUnavailable(new ProviderError("anthropic 400: Your credit balance is too low", 400))).toBe(true);
    expect(isProviderUnavailable(new ProviderError("gemini 400: API key expired", 400))).toBe(true);
    expect(isProviderUnavailable(new ProviderError("groq 401: invalid api key", 401))).toBe(true);
    expect(isProviderUnavailable(new ProviderError("x 402: insufficient credits", 402))).toBe(true);
    expect(isProviderUnavailable(new ProviderError("x 403: forbidden", 403))).toBe(true);
    // NOT persistent → keep retrying: a one-off bad request, a 5xx, a 429, non-errors.
    expect(isProviderUnavailable(new ProviderError("groq 400: malformed messages array", 400))).toBe(false);
    expect(isProviderUnavailable(new ProviderError("x 500: server error", 500))).toBe(false);
    expect(isProviderUnavailable(new RateLimitError("groq 429", 30000))).toBe(false);
    expect(isProviderUnavailable(new Error("network"))).toBe(false);
    expect(isProviderUnavailable(null)).toBe(false);
  });
});

describe("copilot · retry-hint parsing (retryAfterMs)", () => {
  const openai: Provider = { name: "groq", kind: "openai", endpoint: "x", model: "m", apiKey: "k" };
  const gemini: Provider = { name: "gemini", kind: "gemini", endpoint: "y", model: "m", apiKey: "k" };

  it("OpenAI-shaped: parses the integer Retry-After header (seconds → ms)", async () => {
    const res = new Response("", { status: 429, headers: { "retry-after": "5" } });
    expect(await retryAfterMs(openai, res)).toBe(5000);
  });

  it("OpenAI-shaped: no header → undefined (caller uses the default cooldown)", async () => {
    expect(await retryAfterMs(openai, new Response("", { status: 429 }))).toBeUndefined();
  });

  it("Gemini: ignores any header and reads RetryInfo.retryDelay from the body", async () => {
    // Gemini sends NO Retry-After header — the hint lives in the error body.
    const body = JSON.stringify({
      error: { code: 429, status: "RESOURCE_EXHAUSTED", details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "52s" }] },
    });
    const res = new Response(body, { status: 429, headers: { "retry-after": "5" } });
    expect(await retryAfterMs(gemini, res)).toBe(52000); // body wins, header ignored
  });

  it("Gemini: missing retryDelay → undefined", async () => {
    const res = new Response(JSON.stringify({ error: { status: "RESOURCE_EXHAUSTED" } }), { status: 429 });
    expect(await retryAfterMs(gemini, res)).toBeUndefined();
  });
});

/* ------------------------------ adapter tests ----------------------------- */

describe("copilot · Gemini adapter", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("speaks Gemini's wire format (x-goog-api-key, functionCall → functionResponse) and answers", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    const { fetchMock, calls, seen } = makeFetch((prov, n) => {
      if (prov !== "gemini") return json({}, 404);
      if (n === 1) return json(gemTool("geocode", { name: "Tunis" }));
      if (n === 2) return json(gemTool("get_forecast", { latitude: 36.8, longitude: 10.18 }));
      return json(gemText("In Tunis sind es 21°."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Wetter in Tunis?", "de")));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("In Tunis sind es 21°.");
    expect(calls.gemini).toBe(3);
    expect(calls.geocode).toBe(1);

    // Auth header + endpoint
    expect(seen[0].headers["x-goog-api-key"]).toBe("gmk");
    expect(seen[0].url).toContain(":generateContent");
    // systemInstruction is present, contents start with the user preamble
    expect(JSON.stringify(seen[0].body.systemInstruction)).toContain("Weathervio");

    // Gemini's OpenAPI-subset schema must NOT carry additionalProperties (it
    // rejects it → HTTP 400), but must keep the real properties + required.
    const toolsJson = JSON.stringify(seen[0].body.tools);
    expect(toolsJson).not.toContain("additionalProperties");
    expect(toolsJson).toContain('"name"');
    expect(toolsJson).toContain('"required"');

    // The 2nd call echoes the model's functionCall turn AND our functionResponse,
    // whose `response` MUST be an OBJECT (Gemini contract) carrying the results.
    const contents2 = seen[1].body.contents as Array<{ role: string; parts: J[] }>;
    const fcTurn = contents2.find((c) => c.role === "model" && c.parts.some((p) => "functionCall" in p));
    expect(fcTurn).toBeTruthy();
    const frPart = contents2.flatMap((c) => c.parts).find((p) => "functionResponse" in p) as J | undefined;
    expect(frPart).toBeTruthy();
    const fr = frPart!.functionResponse as J;
    expect(fr.name).toBe("geocode");
    expect(typeof fr.response).toBe("object");
    expect(Array.isArray(fr.response)).toBe(false);
    expect(JSON.stringify(fr.response)).toContain("Tunis"); // the geocode result
  });
});

describe("copilot · OpenAI-compatible adapters (Groq / OpenRouter)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("Groq: Bearer auth, max_completion_tokens, tool_calls → role:tool result", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    const { fetchMock, calls, seen } = makeFetch((prov, n) => {
      if (prov !== "groq") return json({}, 404);
      if (n === 1) return json(oaTool("call_1", "geocode", { name: "Tunis" }));
      if (n === 2) return json(oaTool("call_2", "get_forecast", { latitude: 36.8, longitude: 10.18 }));
      return json(oaText("It's 21° in Tunis."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Weather in Tunis?", "en")));
    expect(await res.text()).toBe("It's 21° in Tunis.");
    expect(calls.groq).toBe(3);

    expect(seen[0].headers["authorization"]).toBe("Bearer gk");
    expect(seen[0].body.max_completion_tokens).toBeDefined();
    expect(seen[0].body.max_tokens).toBeUndefined();
    expect((seen[0].body.messages as J[])[0]).toMatchObject({ role: "system" });
    // 2nd call carries the assistant tool_calls turn + a role:"tool" result.
    const msgs2 = seen[1].body.messages as J[];
    expect(msgs2.some((m) => m.role === "assistant" && Array.isArray((m as J).tool_calls))).toBe(true);
    const toolMsg = msgs2.find((m) => m.role === "tool") as J | undefined;
    expect(toolMsg).toBeTruthy();
    expect(toolMsg!.tool_call_id).toBe("call_1");
    // The result content must actually carry the geocoded place (not empty).
    expect(typeof toolMsg!.content).toBe("string");
    expect(String(toolMsg!.content)).toContain("Tunis");
  });

  it("OpenRouter: Bearer auth, X-Title header, max_tokens, free model id", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "openrouter");
    vi.stubEnv("OPENROUTER_API_KEY", "ork");
    const { fetchMock, seen } = makeFetch((prov, n) => {
      if (prov !== "openrouter") return json({}, 404);
      if (n === 1) return json(oaTool("c1", "geocode", { name: "Tunis" }));
      return json(oaText("21°."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Tunis?", "en")));
    await res.text();
    expect(seen[0].headers["authorization"]).toBe("Bearer ork");
    expect(seen[0].headers["X-Title"]).toBe("Weathervio");
    expect(seen[0].body.max_tokens).toBeDefined();
    expect(seen[0].body.model).toContain(":free");
  });
});

/* ------------------------- failover + cooldown ---------------------------- */

describe("copilot · rate-limit failover + sticky cooldown", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("on Groq 429 fails over to Gemini within the same request", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { fetchMock, calls } = makeFetch((prov, n) => {
      if (prov === "groq") return json({ error: { code: 429 } }, 429, { "retry-after": "30" });
      if (prov === "gemini") {
        if (n === 1) return json(gemTool("geocode", { name: "Tunis" }));
        if (n === 2) return json(gemTool("get_forecast", { latitude: 36.8, longitude: 10.18 }));
        return json(gemText("21° in Tunis."));
      }
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Tunis weather?", "en")));
    expect(await res.text()).toBe("21° in Tunis.");
    expect(calls.groq).toBe(1); // tried once, 429'd
    expect(calls.gemini).toBe(3); // took over the whole tool loop
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("on a Gemini 429 (RESOURCE_EXHAUSTED, body retryDelay, NO header) fails over and sticks", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "gemini,groq");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    // Gemini's quota signal: HTTP 429 + RESOURCE_EXHAUSTED, hint in the BODY
    // (RetryInfo.retryDelay), and crucially NO Retry-After header.
    const geminiBusy = { error: { code: 429, status: "RESOURCE_EXHAUSTED", details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "52s" }] } };
    const { fetchMock, calls } = makeFetch((prov) => {
      if (prov === "gemini") return json(geminiBusy, 429);
      if (prov === "groq") return json(oaText("Groq took over."));
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const r1 = await POST(post(reqBody("q1", "en")));
    expect(await r1.text()).toBe("Groq took over.");
    expect(calls.gemini).toBe(1); // a 429 from the FIRST provider, not OpenAI-shaped
    expect(calls.groq).toBe(1);

    // Sticky: the body-derived (52s) cooldown keeps Gemini skipped next request.
    const r2 = await POST(post(reqBody("q2", "en")));
    expect(await r2.text()).toBe("Groq took over.");
    expect(calls.gemini).toBe(1); // NOT retried
    expect(calls.groq).toBe(2);
  });

  it("STICKY: after a 429 a SECOND request skips the cooled provider entirely", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { fetchMock, calls } = makeFetch((prov) => {
      if (prov === "groq") return json({ error: { code: 429 } }, 429, { "retry-after": "60" });
      if (prov === "gemini") return json(gemText("Direct answer.")); // no tool call → done in 1
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const r1 = await POST(post(reqBody("q1", "en")));
    expect(await r1.text()).toBe("Direct answer.");
    expect(calls.groq).toBe(1);

    const r2 = await POST(post(reqBody("q2", "en")));
    expect(await r2.text()).toBe("Direct answer.");
    // groq is still cooling down (60s) → NOT called again on the 2nd request.
    expect(calls.groq).toBe(1);
    expect(calls.gemini).toBe(2);
  });

  it("a hard 400 fails over WITHOUT cooldown (provider retried next request)", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { fetchMock, calls } = makeFetch((prov) => {
      if (prov === "groq") return json({ error: { message: "bad request" } }, 400);
      if (prov === "gemini") return json(gemText("Answer."));
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    await (await POST(post(reqBody("q1", "en")))).text();
    await (await POST(post(reqBody("q2", "en")))).text();
    // No cooldown for a 400 → groq is tried again on the 2nd request.
    expect(calls.groq).toBe(2);
    expect(calls.gemini).toBe(2);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });

  it("OpenRouter 402 (out of credits) → cooled as UNAVAILABLE (skipped next request, not hammered)", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "openrouter,gemini");
    vi.stubEnv("OPENROUTER_API_KEY", "ork");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { fetchMock, calls } = makeFetch((prov) => {
      if (prov === "openrouter") return json({ error: { code: 402, message: "insufficient credits" } }, 402);
      if (prov === "gemini") return json(gemText("Answer."));
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    await (await POST(post(reqBody("q1", "en")))).text();
    await (await POST(post(reqBody("q2", "en")))).text();
    // A credit-exhausted key fails identically every request: cool it so it's
    // SKIPPED (no wasted round-trip) AND counts as unavailable — that's what lets an
    // all-providers-down state surface as the chat countdown instead of being masked.
    expect(calls.openrouter).toBe(1); // cooled after the 1st 402 → not retried on the 2nd
    expect(calls.gemini).toBe(2); // gemini still serves both requests
  });

  it("rate-limited primary + dead-key failover (no credits) → 429 countdown, NOT a silent empty", async () => {
    // The real-world config: the primary hits its RPM limit (cools ~30s) while the
    // failover key has no credits (402/400). The dead key must NOT look "available"
    // and mask the all-cooling state — the user must get the countdown, not an
    // on-device empty. Regression guard for the phantom-provider bug.
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "gemini,openrouter");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.stubEnv("OPENROUTER_API_KEY", "ork");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    const geminiBusy = { error: { code: 429, status: "RESOURCE_EXHAUSTED", details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "30s" }] } };
    const { fetchMock } = makeFetch((prov) => {
      if (prov === "gemini") return json(geminiBusy, 429);
      if (prov === "openrouter") return json({ error: { code: 402, message: "Your credit balance is too low" } }, 402);
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("q", "en")));
    expect(res.status).toBe(429); // all providers unavailable → countdown signal
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThanOrEqual(1);
    expect(await res.json()).toMatchObject({ error: "rate_limited" });
  });

  it("ALL providers dead-keyed (no recoverable one) → empty 200, NOT a countdown-to-nothing", async () => {
    // If every provider is permanently unavailable (dead/unfunded keys) there is
    // nothing to wait for: degrade to the on-device engine (empty) rather than show
    // a countdown that never resolves. Only RECOVERABLE (rate-limited) providers
    // drive the countdown.
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "openrouter,groq");
    vi.stubEnv("OPENROUTER_API_KEY", "ork");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { fetchMock } = makeFetch((prov) => {
      if (prov === "openrouter") return json({ error: { code: 402, message: "insufficient credits" } }, 402);
      if (prov === "groq") return json({ error: { message: "invalid api key" } }, 401);
      return json({}, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("q", "en")));
    expect(res.status).toBe(200); // not 429 — no recoverable provider to count down to
    expect(await res.text()).toBe(""); // empty → client degrades on-device
  });

  it("when EVERY provider is rate-limited → 429 + Retry-After (chat countdown, not a silent fallback)", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    // Both providers 429 (groq honours the retry-after header → ~30s cooldown).
    const { fetchMock, calls } = makeFetch(() => json({ error: { code: 429 } }, 429, { "retry-after": "30" }));
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("q", "en")));
    // Every provider rate-limited → 429 + Retry-After so the chat shows a countdown
    // and disables input, rather than silently degrading to the on-device engine.
    expect(res.status).toBe(429);
    const ra = Number(res.headers.get("retry-after"));
    expect(ra).toBeGreaterThanOrEqual(1);
    expect(ra).toBeLessThanOrEqual(30);
    const body = await res.json();
    expect(body).toMatchObject({ error: "rate_limited" });
    expect(body.retryAfter).toBe(ra);
    // Both providers were genuinely ATTEMPTED before giving up (not "tried no one").
    expect(calls.groq).toBeGreaterThanOrEqual(1);
    expect(calls.gemini).toBeGreaterThanOrEqual(1);
  });

  it("STICKY: a follow-up request while still cooling also gets 429 + Retry-After (input stays disabled)", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { fetchMock, calls } = makeFetch(() => json({ error: { code: 429 } }, 429, { "retry-after": "30" }));
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    await (await POST(post(reqBody("q1", "en")))).text(); // cools both → 429
    const callsAfter1 = calls.groq + calls.gemini;
    // 2nd request while both still cooling: the up-front gate returns 429 WITHOUT
    // re-hitting any provider (no extra spend during the cooldown).
    const res = await POST(post(reqBody("q2", "en")));
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThanOrEqual(1);
    expect(calls.groq + calls.gemini).toBe(callsAfter1); // no extra upstream calls
  });

  it("503 when no provider is configured", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("COPILOT_LLM_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("GROQ_API_KEY", "");
    vi.stubEnv("OPENROUTER_API_KEY", "");
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("q", "en")));
    expect(res.status).toBe(503);
  });
});

/* ----------------------- parallel tool calls in one turn ------------------ */

describe("copilot · parallel tool calls in a single turn", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("Groq: two tool_calls → two correlated role:tool results", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    const twoCalls: J = {
      choices: [{
        message: {
          role: "assistant", content: null,
          tool_calls: [
            { id: "c1", type: "function", function: { name: "get_forecast", arguments: JSON.stringify({ latitude: 36.8, longitude: 10.18 }) } },
            { id: "c2", type: "function", function: { name: "get_air_quality", arguments: JSON.stringify({ latitude: 36.8, longitude: 10.18 }) } },
          ],
        },
        finish_reason: "tool_calls",
      }],
    };
    const { fetchMock, calls, seen } = makeFetch((prov, n) => {
      if (prov !== "groq") return json({}, 404);
      return n === 1 ? json(twoCalls) : json(oaText("Forecast + air done."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("forecast and air in Tunis?", "en")));
    expect(await res.text()).toBe("Forecast + air done.");
    expect(calls.forecast).toBe(1);
    expect(calls.air).toBe(1);
    // The 2nd request carries BOTH tool results, each correlated by its own id.
    const msgs2 = seen[1].body.messages as J[];
    const toolMsgs = msgs2.filter((m) => m.role === "tool");
    expect(toolMsgs.map((m) => m.tool_call_id).sort()).toEqual(["c1", "c2"]);
  });

  it("Gemini: two functionCall parts → two functionResponse parts", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    const twoCalls: J = {
      candidates: [{
        content: {
          role: "model",
          parts: [
            { functionCall: { name: "get_forecast", args: { latitude: 36.8, longitude: 10.18 } } },
            { functionCall: { name: "get_air_quality", args: { latitude: 36.8, longitude: 10.18 } } },
          ],
        },
        finishReason: "STOP",
      }],
    };
    const { fetchMock, calls, seen } = makeFetch((prov, n) => {
      if (prov !== "gemini") return json({}, 404);
      return n === 1 ? json(twoCalls) : json(gemText("Both done."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("forecast and air?", "en")));
    expect(await res.text()).toBe("Both done.");
    expect(calls.forecast).toBe(1);
    expect(calls.air).toBe(1);
    // The 2nd request must echo BOTH functionResponse parts (one per call).
    const contents2 = seen[1].body.contents as Array<{ role: string; parts: J[] }>;
    const frParts = contents2.flatMap((c) => c.parts).filter((p) => "functionResponse" in p);
    expect(frParts.length).toBe(2);
    const names = frParts.map((p) => (p.functionResponse as J).name).sort();
    expect(names).toEqual(["get_air_quality", "get_forecast"]);
  });
});

/* ----------------- C3: length-truncated final answers are observable -------- */

describe("copilot · truncated terminal answer is logged (C3)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("OpenAI-compat finish_reason 'length' → returns partial text AND warns", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { fetchMock } = makeFetch((prov) =>
      prov === "groq" ? json(oaTruncated("It's 21° in Tunis and the wind is")) : json({}, 404),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("long forecast for Tunis", "en")));
    // The partial text is still returned (better than nothing) …
    expect(await res.text()).toBe("It's 21° in Tunis and the wind is");
    // … but a warning makes the silent truncation observable to operators.
    const logged = warn.mock.calls.flat().join(" ");
    expect(logged).toContain("truncated");
    warn.mockRestore();
  });

  it("Gemini finishReason 'MAX_TOKENS' → returns partial text AND warns", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { fetchMock } = makeFetch((prov) =>
      prov === "gemini" ? json(gemTruncated("In Tunis sind es 21° und der")) : json({}, 404),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("langer Bericht für Tunis", "de")));
    expect(await res.text()).toBe("In Tunis sind es 21° und der");
    const logged = warn.mock.calls.flat().join(" ");
    expect(logged).toContain("truncated");
    warn.mockRestore();
  });

  it("a clean finish (finish_reason 'stop') does NOT warn about truncation", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { fetchMock } = makeFetch((prov) =>
      prov === "groq" ? json(oaText("All done.")) : json({}, 404),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("short", "en")));
    expect(await res.text()).toBe("All done.");
    expect(warn.mock.calls.flat().join(" ")).not.toContain("truncated");
    warn.mockRestore();
  });
});

/* ----------------- C5: intermediate turns use a smaller token cap ----------- */

describe("copilot · intermediate vs terminal output-token cap (C5)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("tool-selection turns request a smaller max_tokens than the final answer", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("COPILOT_INTERMEDIATE_MAX_TOKENS", "256");
    const { fetchMock, seen } = makeFetch((prov, n) => {
      if (prov !== "groq") return json({}, 404);
      if (n === 1) return json(oaTool("c1", "geocode", { name: "Tunis" }));
      return json(oaText("21° in Tunis."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("weather in Tunis?", "en")));
    await res.text();
    // The first (tool-selection) turn uses the small intermediate cap; the final
    // answer turn keeps the full 2048 budget so prose isn't clipped to save spend.
    expect(seen[0].body.max_completion_tokens).toBe(256);
    const last = seen[seen.length - 1];
    expect(last.body.max_completion_tokens).toBe(2048);
  });

  it("a turn-0 DIRECT answer (no tool round) uses the intermediate cap — intentional & sufficient", async () => {
    // When the model answers straight from context with NO tool call, the answer
    // is terminal on turn 0, before any tool round flips the budget to full. It
    // therefore uses the intermediate cap (default 512). This is intentional: the
    // system prompt asks for 1–3 sentence answers (~well under 512 tokens), and
    // any request that actually needs more (multi-day, other place) FIRST makes a
    // tool call, which flips subsequent turns to the full 2048 budget. Pinned so a
    // regression to this token-cap split is caught.
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    const { fetchMock, seen } = makeFetch((prov) =>
      prov === "groq" ? json(oaText("22°, partly cloudy.")) : json({}, 404),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("how warm is it right now?", "en")));
    expect(await res.text()).toBe("22°, partly cloudy.");
    expect(seen.length).toBe(1); // single direct turn, no tool round
    expect(seen[0].body.max_completion_tokens).toBe(512); // intermediate default
  });
});

/* ----------------- C4: per-request tool-call budget ------------------------- */

describe("copilot · per-request tool-call budget (C4)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("caps total tool fetches across the loop, then lets the model wrap up", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("COPILOT_MAX_TOOL_CALLS", "2"); // tiny budget to exercise the cap
    // Each turn asks for THREE parallel tool calls; with a budget of 2, only two
    // real fetches may run total before the model is told the budget is spent.
    const threeCalls: J = {
      choices: [{
        message: {
          role: "assistant", content: null,
          tool_calls: [
            { id: "a", type: "function", function: { name: "get_forecast", arguments: JSON.stringify({ latitude: 1, longitude: 2 }) } },
            { id: "b", type: "function", function: { name: "get_air_quality", arguments: JSON.stringify({ latitude: 1, longitude: 2 }) } },
            { id: "c", type: "function", function: { name: "get_forecast", arguments: JSON.stringify({ latitude: 3, longitude: 4 }) } },
          ],
        },
        finish_reason: "tool_calls",
      }],
    };
    const { fetchMock, calls, seen } = makeFetch((prov, n) => {
      if (prov !== "groq") return json({}, 404);
      return n === 1 ? json(threeCalls) : json(oaText("Done with what I have."));
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("compare three places", "en")));
    expect(await res.text()).toBe("Done with what I have.");
    // Only the budget's worth of REAL Open-Meteo fetches ran (2), not all 3.
    expect(calls.forecast + calls.air).toBe(2);
    // The 3rd call still got a correlated tool result (a budget-exhausted note,
    // flagged is_error) so the provider's tool-call contract stays satisfied.
    const msgs2 = seen[1].body.messages as J[];
    const toolMsgs = msgs2.filter((m) => m.role === "tool");
    expect(toolMsgs.length).toBe(3);
    const budgetMsg = toolMsgs.find((m) => String((m as J).content).includes("budget"));
    expect(budgetMsg).toBeTruthy();
  });
});
