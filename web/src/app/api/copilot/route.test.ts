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

function post(body: unknown): Request {
  return new Request("http://test/api/copilot", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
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
    expect(bodies[0].max_tokens).toBe(2048);
    expect(bodies[0].system[0].cache_control).toEqual({ type: "ephemeral" });
    expect(bodies[0].tools.map((t) => t.name)).toEqual(
      expect.arrayContaining(["geocode", "get_forecast", "get_air_quality"]),
    );
    expect(String(bodies[0].messages[0].content)).toContain("Answer language: de");
    expect(bodies[0].messages.length).toBe(1);
    expect(bodies[1].messages.length).toBe(3);
    expect(bodies[2].messages.length).toBe(5);
  });

  it("passes recent conversation as memory", async () => {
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

    const msgs = bodies[0].messages;
    expect(msgs.length).toBe(3);
    expect(msgs[0]).toEqual({ role: "user", content: "weather in Tokyo" });
    expect(msgs[1]).toEqual({ role: "assistant", content: "Sunny, 20°C." });
    expect(String(msgs[2].content)).toContain("Question: and tomorrow?");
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
  });
});
