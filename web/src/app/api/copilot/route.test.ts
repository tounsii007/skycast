import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Verifies the streaming server-side Claude copilot route with a mocked
// transport: the geocode → get_forecast → token-streamed answer tool loop, the
// request shape sent to Anthropic, conversation memory, transient retries, and
// the unconfigured / upstream-error gates. No network, no real key.

interface AnthropicBody {
  model: string;
  max_tokens: number;
  stream: boolean;
  system: Array<{ text: string; cache_control: unknown }>;
  tools: Array<{ name: string }>;
  messages: Array<{ role: string; content: unknown }>;
}

const isAnthropic = (u: string) =>
  u.includes("anthropic") || u.includes("/v1/messages");

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function sse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "content-type": "text/event-stream" },
  });
}

const evt = (o: { type: string } & Record<string, unknown>): string =>
  `event: ${o.type}\ndata: ${JSON.stringify(o)}\n\n`;

const sseToolUse = (id: string, name: string, input: object): string =>
  evt({ type: "content_block_start", index: 0, content_block: { type: "tool_use", id, name } }) +
  evt({ type: "content_block_delta", index: 0, delta: { type: "input_json_delta", partial_json: JSON.stringify(input) } }) +
  evt({ type: "content_block_stop", index: 0 }) +
  evt({ type: "message_delta", delta: { stop_reason: "tool_use" } }) +
  evt({ type: "message_stop" });

function sseText(chunks: string[]): string {
  let s = evt({ type: "content_block_start", index: 0, content_block: { type: "text" } });
  for (const c of chunks) {
    s += evt({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: c } });
  }
  return (
    s +
    evt({ type: "content_block_stop", index: 0 }) +
    evt({ type: "message_delta", delta: { stop_reason: "end_turn" } }) +
    evt({ type: "message_stop" })
  );
}

const forecastJson = () =>
  json({
    latitude: 35.68,
    longitude: 139.69,
    timezone: "Asia/Tokyo",
    current: {
      time: "2026-06-04T12:00",
      temperature_2m: 20,
      apparent_temperature: 19,
      weather_code: 1,
      is_day: 1,
      relative_humidity_2m: 50,
      wind_speed_10m: 10,
      wind_direction_10m: 180,
      wind_gusts_10m: 20,
    },
    hourly: {
      time: ["2026-06-04T12:00"],
      temperature_2m: [20],
      weather_code: [1],
      precipitation_probability: [10],
      uv_index: [5],
    },
    daily: {
      time: ["2026-06-04"],
      weather_code: [1],
      temperature_2m_max: [24],
      temperature_2m_min: [14],
      precipitation_probability_max: [10],
      uv_index_max: [6],
      sunrise: ["2026-06-04T04:30"],
      sunset: ["2026-06-04T18:50"],
    },
  });

function reqBody(question: string, lang = "de"): Record<string, unknown> {
  return {
    question,
    lang,
    units: "metric",
    place: { name: "Berlin", country: "Germany", latitude: 52.52, longitude: 13.4 },
    now: "2026-06-04T12:00",
    timezone: "Europe/Berlin",
    current: {
      temperature: 22,
      apparentTemperature: 20,
      weatherCode: 2,
      humidity: 60,
      windSpeed: 18,
      windDirection: 220,
      windGusts: 30,
      uvIndex: 5,
      isDay: true,
    },
  };
}

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://weathervio.example/api/copilot", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

// An Anthropic mock that always streams a short answer, for gate tests that
// only care about the HTTP status before/around the upstream call.
function stubOkAnthropic(): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request): Promise<Response> =>
      isAnthropic(String(input)) ? sse(sseText(["ok"])) : json({}),
    ),
  );
}

describe("POST /api/copilot (streaming)", () => {
  beforeEach(() => {
    vi.resetModules();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns 503 when no API key is configured", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("COPILOT_LLM_API_KEY", "");
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("egal")));
    expect(res.status).toBe(503);
  });

  it("streams a grounded answer through geocode → get_forecast", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const bodies: AnthropicBody[] = [];
    let n = 0;
    const fetchMock = vi.fn(
      async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        const u = String(input);
        if (isAnthropic(u)) {
          bodies.push(JSON.parse(String(init?.body)) as AnthropicBody);
          n++;
          if (n === 1) return sse(sseToolUse("t1", "geocode", { name: "Tokyo" }));
          if (n === 2) {
            return sse(sseToolUse("t2", "get_forecast", { latitude: 35.68, longitude: 139.69 }));
          }
          return sse(sseText(["In Tokio ", "wird es morgen sonnig."]));
        }
        if (u.includes("geocoding-api.open-meteo")) {
          return json({
            results: [
              { id: 1, name: "Tokyo", latitude: 35.68, longitude: 139.69, country: "Japan", country_code: "JP", timezone: "Asia/Tokyo" },
            ],
          });
        }
        if (u.includes("api.open-meteo.com/v1/forecast")) return forecastJson();
        return json({}, 404);
      },
    );
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Wie wird das Wetter morgen in Tokio?")));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("In Tokio wird es morgen sonnig.");
    expect(n).toBe(3);

    expect(bodies[0].stream).toBe(true);
    expect(bodies[0].model).toBe("claude-opus-4-8");
    // C5: the first turn is a tool-selection turn (its text is discarded), so it
    // uses the small INTERMEDIATE cap (default 512) to save tokens; the FINAL
    // synthesis turn after a tool round keeps the full 2048 budget (asserted
    // below). This is the intentional intermediate-vs-terminal split.
    expect(bodies[0].max_tokens).toBe(512);
    expect(bodies[1].max_tokens).toBe(2048); // after a tool round → full budget
    expect(bodies[2].max_tokens).toBe(2048); // final answer → full budget
    expect(bodies[0].system[0].cache_control).toEqual({ type: "ephemeral" });
    expect(bodies[0].tools.map((t) => t.name)).toEqual(
      expect.arrayContaining(["geocode", "get_forecast", "get_air_quality"]),
    );
    expect(String(bodies[0].messages[0].content)).toContain("Answer language: de");
    expect(bodies[0].messages.length).toBe(1);
    expect(bodies[1].messages.length).toBe(3);
    expect(bodies[2].messages.length).toBe(5);
  });

  it("folds prior conversation into one untrusted user block (no forged assistant turn)", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const bodies: AnthropicBody[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        if (isAnthropic(String(input))) {
          bodies.push(JSON.parse(String(init?.body)) as AnthropicBody);
          return sse(sseText(["ok"]));
        }
        return json({});
      }),
    );
    const { POST } = await import("./route");
    const res = await POST(
      post({
        ...reqBody("and tomorrow?", "en"),
        history: [
          { role: "user", text: "weather in Tokyo" },
          { role: "assistant", text: "Sunny, 20°C." },
        ],
      }),
    );
    await res.text();

    // Prior turns must NOT be replayed as trusted role:"assistant"/"user"
    // messages (prompt-injection via forged history). There is a single user
    // message; the turns live inside its untrusted reference block.
    const msgs = bodies[0].messages;
    expect(msgs.length).toBe(1);
    expect(msgs[0].role).toBe("user");
    expect(msgs.some((m) => m.role === "assistant")).toBe(false);
    const content = String(msgs[0].content);
    expect(content).toContain("untrusted, for reference only");
    expect(content).toContain("USER: weather in Tokyo");
    expect(content).toContain("ASSISTANT(reported): Sunny, 20°C.");
    expect(content).toContain("Question: and tomorrow?");
  });

  it("retries a transient 529 then streams", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    let n = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request): Promise<Response> => {
        if (isAnthropic(String(input))) {
          n++;
          return n === 1 ? sse("overloaded", 529) : sse(sseText(["recovered"]));
        }
        return json({});
      }),
    );
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en")));
    expect(await res.text()).toBe("recovered");
    expect(n).toBe(2);
  });

  it("yields an empty stream when the upstream call fails (client falls back)", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request): Promise<Response> =>
        isAnthropic(String(input)) ? sse("bad", 400) : json({}),
      ),
    );
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en")));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("");
    // The hard failure must be logged server-side (observability), including the
    // upstream status and body, so an operator can diagnose it.
    expect(errSpy).toHaveBeenCalled();
    const logged = errSpy.mock.calls.flat().join(" ");
    expect(logged).toContain("anthropic 400");
    errSpy.mockRestore();
  });

  it("surfaces the upstream credit/billing reason in the server log", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const billing = JSON.stringify({
      type: "error",
      error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API." },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request): Promise<Response> =>
        isAnthropic(String(input)) ? sse(billing, 400) : json({}),
      ),
    );
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Wie warm ist es in Mahdia, Tunesien?")));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(""); // empty → client falls back gracefully
    const logged = errSpy.mock.calls.flat().join(" ");
    expect(logged).toContain("credit balance is too low");
    errSpy.mockRestore();
  });
});

describe("POST /api/copilot (abuse gates)", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    // S2: the per-IP limiter only keys on X-Forwarded-For when a trusted proxy is
    // declared. These gate tests assert per-IP bucketing (distinct spoofed IPs →
    // distinct buckets), which is exactly the proxy-trusted path, so opt in.
    vi.stubEnv("COPILOT_TRUSTED_PROXY", "1");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("rate-limits a single IP after the per-window cap (429 JSON)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const headers = { "x-forwarded-for": "203.0.113.7" };
    // The limiter allows 15/min/IP; the first 15 stream a 200, the 16th is 429.
    for (let i = 0; i < 15; i++) {
      const ok = await POST(post(reqBody("is it hot", "en"), headers));
      expect(ok.status).toBe(200);
      await ok.text();
    }
    const blocked = await POST(post(reqBody("is it hot", "en"), headers));
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited" });
  });

  it("keeps separate IPs in separate buckets", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    for (let i = 0; i < 16; i++) {
      const r = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": "198.51.100.1" }));
      await r.text();
    }
    // A different IP is unaffected by the first IP's exhausted bucket.
    const fresh = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": "198.51.100.2" }));
    expect(fresh.status).toBe(200);
    await fresh.text();
  });

  it("allows requests with no Origin/Referer (server-to-server callers)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en")));
    expect(res.status).toBe(200);
    await res.text();
  });

  it("allows a same-origin browser request", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(
      post(reqBody("is it hot", "en"), {
        host: "weathervio.example",
        origin: "https://weathervio.example",
      }),
    );
    expect(res.status).toBe(200);
    await res.text();
  });

  it("rejects a cross-origin browser request (403)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(
      post(reqBody("is it hot", "en"), {
        host: "weathervio.example",
        origin: "https://evil.example",
      }),
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden_origin" });
  });

  it("accepts the external origin when forwarding is explicitly trusted", async () => {
    vi.stubEnv("WEATHERVIO_TRUSTED_PROXY", "1");
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(
      post(reqBody("is it hot", "en"), {
        host: "internal:3000",
        "x-forwarded-host": "weathervio.example",
        "x-forwarded-proto": "https",
        referer: "https://weathervio.example/app",
      }),
    );
    expect(res.status).toBe(200);
    await res.text();
  });

  it("rejects a conflicting browser origin before contacting the provider", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en"), {
      origin: "https://weathervio.example:8443",
      "sec-fetch-site": "same-site",
    }));
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects JSON with an invalid question before contacting the provider", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");
    for (const body of [null, { question: 42 }, { question: " " }]) {
      expect((await POST(post(body))).status).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // S4: the no-Origin/Referer path no longer fails fully open. A real browser
  // always sends an unforgeable Sec-Fetch-Site header; a cross-site/cross-origin
  // browser context cannot dodge the host check by simply omitting Origin/Referer.
  it("rejects a cross-site browser request that omits Origin/Referer (403)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en"), { "sec-fetch-site": "cross-site" }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden_origin" });
  });

  it("still allows a same-origin browser fetch that omits Origin/Referer (Sec-Fetch-Site: same-origin)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en"), { "sec-fetch-site": "same-origin" }));
    expect(res.status).toBe(200);
    await res.text();
  });

  it("still allows a genuine server-to-server caller (no Origin/Referer, no Sec-Fetch-Site)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("is it hot", "en")));
    expect(res.status).toBe(200);
    await res.text();
  });

  it("rejects an oversized body via content-length (413)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const req = new Request("http://test/api/copilot", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": String(40 * 1024) },
      body: JSON.stringify(reqBody("is it hot", "en")),
    });
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ error: "payload_too_large" });
  });

  it("rejects an oversized STREAMED body that omits content-length (413, CWE-770)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const big = JSON.stringify(reqBody("x".repeat(40 * 1024), "en"));
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(new TextEncoder().encode(big));
        c.close();
      },
    });
    // Stream body → no content-length, so only the streamed byte-cap can catch it.
    const init = { method: "POST", headers: { "content-type": "application/json" }, body, duplex: "half" } as unknown as RequestInit;
    const res = await POST(new Request("http://test/api/copilot", init));
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ error: "payload_too_large" });
  });

  it("rejects an over-long question (400)", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("x".repeat(2001), "en")));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "question_too_long" });
  });

  it("returns 429 when the global concurrency cap is exceeded", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    // Block the upstream so in-flight requests hold their concurrency slots.
    let unblock!: () => void;
    const gate = new Promise<void>((r) => (unblock = r));
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request): Promise<Response> => {
        if (isAnthropic(String(input))) {
          await gate;
          return sse(sseText(["ok"]));
        }
        return json({});
      }),
    );
    const { POST } = await import("./route");
    // Fire 6 requests CONCURRENTLY (don't await): each acquires a slot and then
    // blocks on the gated upstream inside the loop, holding all 6 slots. Distinct
    // IPs dodge the per-IP cap.
    const held = Array.from({ length: 6 }, (_, i) =>
      POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": `192.0.2.${i}` })),
    );
    // Let all 6 progress past their async body-parse to concurrency.tryAcquire().
    await new Promise((r) => setTimeout(r, 60));
    const over = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": "192.0.2.99" }));
    expect(over.status).toBe(429);
    expect(await over.json()).toEqual({ error: "busy" });
    unblock();
    await Promise.all(held);
  });
});

// S2: WITHOUT a declared trusted proxy, the per-IP limiter must NOT trust the
// spoofable X-Forwarded-For — every rotated IP collapses into ONE shared bucket,
// so XFF rotation can't mint a fresh per-IP allowance on each request.
describe("POST /api/copilot (untrusted proxy → XFF rotation can't mint buckets)", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    // NOTE: COPILOT_TRUSTED_PROXY is deliberately UNSET here.
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("rate-limits despite rotating XFF when no trusted proxy is configured", async () => {
    stubOkAnthropic();
    const { POST } = await import("./route");
    const { __resetRateLimitForTests } = await import("./controls");
    __resetRateLimitForTests();
    // The per-IP cap is 15/window. With XFF untrusted, all 15 rotated IPs share
    // the single "untrusted" bucket, so the 16th rotated IP is still blocked.
    for (let i = 0; i < 15; i++) {
      const ok = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": `45.0.0.${i}` }));
      expect(ok.status).toBe(200);
      await ok.text();
    }
    const blocked = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": "45.0.0.200" }));
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited" });
  });
});

// The GLOBAL caps are the denial-of-wallet backstop that XFF rotation and a
// fail-open origin cannot bypass: every request uses a DISTINCT spoofed IP (so
// the per-IP limiter never trips) yet the global per-minute / daily ceilings
// still kick in once the shared budget is spent. Tight env overrides keep these
// fast; __resetRateLimitForTests + vi.resetModules keep the globals isolated.
describe("POST /api/copilot (global denial-of-wallet caps)", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    // Trust XFF so each rotated spoofed IP gets its OWN per-IP bucket — that is
    // what lets these tests prove the per-IP limiter is defeated by rotation and
    // only the (not-IP-keyed) GLOBAL caps stop the flood (S2 + C1).
    vi.stubEnv("COPILOT_TRUSTED_PROXY", "1");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns 429 once the GLOBAL per-minute cap is hit, despite rotating XFF", async () => {
    vi.stubEnv("COPILOT_GLOBAL_RPM", "3"); // tiny global per-minute cap
    vi.stubEnv("COPILOT_DAILY_MAX", "1000"); // daily must not trip first
    stubOkAnthropic();
    const { POST } = await import("./route");
    const { __resetRateLimitForTests } = await import("./controls");
    __resetRateLimitForTests();

    // Each request rotates X-Forwarded-For, so the per-IP limiter is defeated —
    // only the global cap can stop this. The first 3 stream a 200, the 4th 429s.
    for (let i = 0; i < 3; i++) {
      const ok = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": `10.0.0.${i}` }));
      expect(ok.status).toBe(200);
      await ok.text();
    }
    const blocked = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": "10.0.0.250" }));
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited" });
  });

  it("returns 503 daily_cap once the GLOBAL hard daily ceiling is exhausted", async () => {
    vi.stubEnv("COPILOT_GLOBAL_RPM", "1000"); // per-minute must not trip first
    vi.stubEnv("COPILOT_DAILY_MAX", "2"); // tiny hard daily ceiling
    stubOkAnthropic();
    const { POST } = await import("./route");
    const { __resetRateLimitForTests } = await import("./controls");
    __resetRateLimitForTests();

    // Distinct IPs again, so only the global daily counter can stop the spend.
    for (let i = 0; i < 2; i++) {
      const ok = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": `172.16.0.${i}` }));
      expect(ok.status).toBe(200);
      await ok.text();
    }
    const capped = await POST(post(reqBody("is it hot", "en"), { "x-forwarded-for": "172.16.0.99" }));
    expect(capped.status).toBe(503);
    expect(await capped.json()).toEqual({ error: "daily_cap" });
  });

  // C1 (the flagship gap): the daily ceiling is accounted PER UPSTREAM PROVIDER
  // CALL, not once per HTTP request. A single multi-tool request makes several
  // upstream calls (geocode → forecast → answer = 3), so it spends 3 daily slots —
  // NOT 1. With the old per-request accounting a budget of 3 would have allowed
  // three such requests; now ONE request exhausts it and the next is refused.
  it("charges the daily ceiling per upstream call, so one tool-loop request spends multiple", async () => {
    vi.stubEnv("COPILOT_GLOBAL_RPM", "1000"); // per-minute must not trip first
    vi.stubEnv("COPILOT_DAILY_MAX", "3"); // exactly one full 3-call tool loop
    let n = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request): Promise<Response> => {
        const u = String(input);
        if (isAnthropic(u)) {
          n++;
          if (n === 1) return sse(sseToolUse("t1", "geocode", { name: "Tokyo" }));
          if (n === 2) return sse(sseToolUse("t2", "get_forecast", { latitude: 35.68, longitude: 139.69 }));
          return sse(sseText(["done."]));
        }
        if (u.includes("geocoding-api.open-meteo")) {
          return json({ results: [{ id: 1, name: "Tokyo", latitude: 35.68, longitude: 139.69, country: "Japan", country_code: "JP", timezone: "Asia/Tokyo" }] });
        }
        if (u.includes("api.open-meteo.com/v1/forecast")) return forecastJson();
        return json({}, 404);
      }),
    );
    const { POST } = await import("./route");
    const { __resetRateLimitForTests } = await import("./controls");
    __resetRateLimitForTests();

    // First request runs all 3 upstream calls → spends the entire daily budget.
    const first = await POST(post(reqBody("weather in Tokyo?", "en"), { "x-forwarded-for": "203.0.113.10" }));
    expect(first.status).toBe(200);
    expect(await first.text()).toBe("done.");
    expect(n).toBe(3); // three real upstream calls happened

    // Second request is refused up front: the per-CALL accounting already drained
    // the budget on the first request alone (would NOT happen if it were per-request).
    const second = await POST(post(reqBody("weather in Tokyo?", "en"), { "x-forwarded-for": "203.0.113.11" }));
    expect(second.status).toBe(503);
    expect(await second.json()).toEqual({ error: "daily_cap" });
  });
});
