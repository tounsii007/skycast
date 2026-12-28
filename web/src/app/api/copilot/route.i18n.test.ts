import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {LOCALES} from '@/lib/i18n';
import {copilotTimeoutText} from '@/lib/recovery-copy';

// Worldwide + multilingual coverage for the streaming Claude copilot route.
// Proves the two things that make "ask anything about weather, anywhere, in any
// language" actually work end-to-end (with a mocked transport — no network, no
// key, no Anthropic credits):
//
//   1. The answer LANGUAGE the user picked is forwarded both to the model
//      (preamble "Answer language: <lang>") AND to the Open-Meteo geocoder
//      (?language=<lang>), so place names resolve and the reply is localized —
//      for Latin, Arabic (RTL), CJK, Cyrillic, Devanagari and regioned tags.
//   2. ANY place on Earth is answered via the geocode → get_forecast /
//      get_air_quality tool loop, not just the user's selected location.

interface AnthropicBody {
  model: string;
  messages: Array<{ role: string; content: unknown }>;
}

const isAnthropic = (u: string) => u.includes("anthropic") || u.includes("/v1/messages");
const isGeocode = (u: string) => u.includes("geocoding-api.open-meteo");
const isForecast = (u: string) => u.includes("api.open-meteo.com/v1/forecast");
const isAir = (u: string) => u.includes("air-quality-api.open-meteo");

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
}
function sse(body: string, status = 200): Response {
  return new Response(body, { status, headers: { "content-type": "text/event-stream" } });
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
  for (const c of chunks) s += evt({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: c } });
  return s + evt({ type: "content_block_stop", index: 0 }) +
    evt({ type: "message_delta", delta: { stop_reason: "end_turn" } }) +
    evt({ type: "message_stop" });
}

const geoJson = (name: string, lat: number, lon: number, country: string, cc: string) =>
  json({ results: [{ id: 1, name, latitude: lat, longitude: lon, country, country_code: cc, timezone: "UTC" }] });

const forecastJson = () =>
  json({
    latitude: 0, longitude: 0, timezone: "UTC",
    current: { time: "2026-06-04T12:00", temperature_2m: 21, apparent_temperature: 20, weather_code: 1, is_day: 1, relative_humidity_2m: 55, wind_speed_10m: 12, wind_direction_10m: 200, wind_gusts_10m: 22 },
    hourly: { time: ["2026-06-04T12:00"], temperature_2m: [21], weather_code: [1], precipitation_probability: [20], uv_index: [5] },
    daily: { time: ["2026-06-04"], weather_code: [1], temperature_2m_max: [25], temperature_2m_min: [15], precipitation_probability_max: [20], uv_index_max: [6], sunrise: ["2026-06-04T04:30"], sunset: ["2026-06-04T18:50"] },
  });

const airJson = () =>
  json({ current: { us_aqi: 42, pm2_5: 8, pm10: 12, ozone: 30, nitrogen_dioxide: 10, sulphur_dioxide: 2, carbon_monoxide: 100, grass_pollen: 0 } });

function reqBody(question: string, lang: string, units: "metric" | "imperial" = "metric"): Record<string, unknown> {
  return {
    question, lang, units,
    place: { name: "Berlin", country: "Germany", latitude: 52.52, longitude: 13.4 },
    now: "2026-06-04T12:00", timezone: "Europe/Berlin",
    current: { temperature: 22, apparentTemperature: 20, weatherCode: 2, humidity: 60, windSpeed: 18, windDirection: 220, windGusts: 30, uvIndex: 5, isDay: true },
  };
}

function post(body: unknown): Request {
  return new Request("http://test/api/copilot", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

/** A fetch mock for the geocode → get_forecast → text answer loop for one place.
 *  Captures every Anthropic request body and every Open-Meteo geocoding URL. */
function geoForecastMock(place: string, lat: number, lon: number, country: string, cc: string, answer: string[]) {
  const bodies: AnthropicBody[] = [];
  const geoUrls: string[] = [];
  let n = 0;
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const u = String(input);
    if (isAnthropic(u)) {
      bodies.push(JSON.parse(String(init?.body)) as AnthropicBody);
      n++;
      if (n === 1) return sse(sseToolUse("t1", "geocode", { name: place }));
      if (n === 2) return sse(sseToolUse("t2", "get_forecast", { latitude: lat, longitude: lon }));
      return sse(sseText(answer));
    }
    if (isGeocode(u)) { geoUrls.push(u); return geoJson(place, lat, lon, country, cc); }
    if (isForecast(u)) return forecastJson();
    return json({}, 404);
  });
  return { fetchMock, bodies, geoUrls };
}

describe("copilot · multilingual answer language", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it.each([...LOCALES.map(l=>l.code),'hi','hi-IN'])('%s returns a localized response when its tool-step budget is exhausted',async lang=>{
    vi.stubEnv('ANTHROPIC_API_KEY','k-test');
    vi.stubGlobal('fetch',vi.fn(async (input:string|URL|Request)=>{
      const url=String(input);
      if(isAnthropic(url))return sse(sseToolUse('repeat','geocode',{name:'London'}));
      if(isGeocode(url))return geoJson('London',51.5,-0.1,'United Kingdom','GB');
      return json({},404);
    }));
    const {POST}=await import('./route');
    const response=await POST(post(reqBody('What is the weather?',lang)));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(copilotTimeoutText(lang));
  });

  // (lang code, a realistic native-script question, the city it asks about)
  const CASES: Array<[string, string, string]> = [
    ["de", "Regnet es morgen in München?", "Munich"],
    ["en", "Will it rain tomorrow in London?", "London"],
    ["fr", "Va-t-il pleuvoir demain à Paris ?", "Paris"],
    ["es", "¿Lloverá mañana en Madrid?", "Madrid"],
    ["it", "Pioverà domani a Roma?", "Rome"],
    ["pt-BR", "Vai chover amanhã em São Paulo?", "Sao Paulo"],
    ["ar", "هل ستمطر غدا في القاهرة؟", "Cairo"],
    ["ja", "明日、東京で雨は降りますか？", "Tokyo"],
    ["zh", "明天北京会下雨吗？", "Beijing"],
    ["ru", "Будет ли завтра дождь в Москве?", "Moscow"],
    ["tr", "Yarın İstanbul'da yağmur yağacak mı?", "Istanbul"],
    ["hi", "क्या कल दिल्ली में बारिश होगी?", "Delhi"],
    ["fa", "آیا فردا در تهران باران می‌بارد؟", "Tehran"],
  ];

  it.each(CASES)(
    "lang=%s: forwards the answer language to the model AND the geocoder",
    async (lang, question, city) => {
      vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
      const { fetchMock, bodies, geoUrls } = geoForecastMock(city, 10, 20, "Country", "CC", ["ok"]);
      vi.stubGlobal("fetch", fetchMock);

      const { POST } = await import("./route");
      const res = await POST(post(reqBody(question, lang)));
      expect(res.status).toBe(200);
      await res.text();

      const content = String(bodies[0].messages[0].content);
      // 1) The model is told EXACTLY which language to answer in (full tag, e.g.
      //    "pt-BR"). Anchored to the whole line via the `m` flag so a prefix
      //    like "en" can't satisfy a longer expected value by accident.
      expect(content).toMatch(new RegExp(`^Answer language: ${lang}$`, "m"));
      // 2) The geocoder gets the LOWER-CASE BASE ISO-639-1 code — Open-Meteo only
      //    honours those, so a regioned tag like "pt-BR" must query as "pt" (else
      //    it silently falls back to English place names). The "&format=json"
      //    suffix makes this discriminating: an un-normalized "pt-BR" would not
      //    match "language=pt&format=json".
      const geoLang = lang.split("-")[0].toLowerCase();
      expect(geoUrls.length).toBeGreaterThan(0);
      expect(geoUrls[0]).toContain(`language=${geoLang}&format=json`);
      // The user's original question is carried verbatim into the preamble.
      expect(content).toContain(`Question: ${question}`);
    },
  );
});

describe("copilot · language validation (safeLang, CWE-20)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  // raw client `lang` → the value that must appear after "Answer language: ".
  const NORMALISE: Array<[string, string]> = [
    ["de", "de"],
    ["ar", "ar"],
    ["pt-BR", "pt-BR"],
    ["zh-CN", "zh-CN"],
    ["", "en"],            // empty → English
    ["english", "en"],    // not an ISO code → English
    ["pt-br", "en"],       // lowercase region is invalid → English
    ["DE", "en"],          // uppercase primary is invalid → English
    ["de_DE", "en"],       // underscore is invalid → English
    ["de; rm -rf /", "en"], // injection attempt → English
  ];

  it.each(NORMALISE)("normalises lang %j → %j", async (raw, expected) => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const bodies: AnthropicBody[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
      if (isAnthropic(String(input))) { bodies.push(JSON.parse(String(init?.body)) as AnthropicBody); return sse(sseText(["ok"])); }
      return json({});
    }));
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Wie ist das Wetter?", raw)));
    await res.text();
    const content = String(bodies[0].messages[0].content);
    // Anchored to the whole line: this is what actually proves sanitization.
    // A broken safeLang returning the raw "english" would yield the line
    // "Answer language: english", which does NOT match /^Answer language: en$/.
    expect(content).toMatch(new RegExp(`^Answer language: ${expected}$`, "m"));
    // Belt-and-suspenders: the raw value must not have leaked through (skip the
    // empty-string case, whose substring is the prefix of every preamble line).
    if (raw && raw !== expected) {
      expect(content).not.toContain(`Answer language: ${raw}`);
    }
  });
});

describe("copilot · worldwide places via the tool loop", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  // Deliberately spread across hemispheres, scripts and remote/edge locations —
  // including the exact place that exposed the bug (Mahdia, Tunisia).
  const PLACES: Array<[string, number, number, string, string, string]> = [
    ["Mahdia", 35.5, 11.06, "Tunisia", "TN", "fr"],
    ["Tokyo", 35.68, 139.69, "Japan", "JP", "ja"],
    ["Reykjavík", 64.14, -21.9, "Iceland", "IS", "en"],
    ["Nuuk", 64.18, -51.69, "Greenland", "GL", "de"],
    ["São Paulo", -23.55, -46.63, "Brazil", "BR", "pt-BR"],
    ["Cape Town", -33.92, 18.42, "South Africa", "ZA", "en"],
    ["Ushuaia", -54.8, -68.3, "Argentina", "AR", "es"],
  ];

  it.each(PLACES)(
    "answers about %s through geocode → get_forecast",
    async (place, lat, lon, country, cc, lang) => {
      vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
      const { fetchMock, bodies, geoUrls } = geoForecastMock(place, lat, lon, country, cc, ["Here ", "you go."]);
      vi.stubGlobal("fetch", fetchMock);

      const { POST } = await import("./route");
      const res = await POST(post(reqBody(`What's the weather in ${place}?`, lang)));
      expect(res.status).toBe(200);
      expect(await res.text()).toBe("Here you go.");

      // Three upstream turns: geocode tool, forecast tool, final answer.
      expect(bodies.length).toBe(3);
      // The model was handed back the resolved geocode results, then forecast.
      expect(geoUrls[0]).toContain(`name=${encodeURIComponent(place)}`);
      // Conversation grew: 1 user msg → +assistant/tool_result → +assistant/tool_result.
      expect(bodies[2].messages.length).toBe(5);
    },
  );

  it("routes an air-quality question to the get_air_quality tool", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    let n = 0;
    const calledAir = { hit: false };
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request): Promise<Response> => {
      const u = String(input);
      if (isAnthropic(u)) {
        n++;
        if (n === 1) return sse(sseToolUse("g", "geocode", { name: "Delhi" }));
        if (n === 2) return sse(sseToolUse("a", "get_air_quality", { latitude: 28.61, longitude: 77.21 }));
        return sse(sseText(["AQI is moderate."]));
      }
      if (isGeocode(u)) return geoJson("Delhi", 28.61, 77.21, "India", "IN");
      if (isAir(u)) { calledAir.hit = true; return airJson(); }
      return json({}, 404);
    }));
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("How is the air quality in Delhi?", "en")));
    expect(await res.text()).toBe("AQI is moderate.");
    expect(calledAir.hit).toBe(true);
  });

  it("feeds back a 'no place found' note (NOT an error) when geocoding is empty", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const bodies: AnthropicBody[] = [];
    let n = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
      const u = String(input);
      if (isAnthropic(u)) {
        bodies.push(JSON.parse(String(init?.body)) as AnthropicBody);
        n++;
        if (n === 1) return sse(sseToolUse("g", "geocode", { name: "Atlantisxyz" }));
        return sse(sseText(["I couldn't find that place."]));
      }
      if (isGeocode(u)) return json({ results: [] }); // no matches at all
      return json({}, 404);
    }));
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("weather in Atlantisxyz?", "en")));
    expect(await res.text()).toBe("I couldn't find that place.");

    // The 2nd Anthropic turn must carry the geocode tool_result back to the
    // model, and that result must (a) contain the 'No place found' note and
    // (b) NOT be flagged is_error — otherwise the model would treat a simply
    // unknown place like a transient data outage instead of telling the user.
    const trMsg = bodies[1].messages.find((m) => m.role === "user" && Array.isArray(m.content));
    expect(trMsg).toBeTruthy();
    const tr = (trMsg!.content as Array<Record<string, unknown>>).find((c) => c.type === "tool_result");
    expect(tr).toBeTruthy();
    expect(String(tr!.content)).toContain("No place found");
    expect("is_error" in tr!).toBe(false);
  });

  it("answers the SELECTED location's current conditions with no tool call", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    let anthropicCalls = 0;
    let toolCalls = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request): Promise<Response> => {
      const u = String(input);
      if (isAnthropic(u)) { anthropicCalls++; return sse(sseText(["22°, leicht bewölkt."])); }
      if (isGeocode(u) || isForecast(u) || isAir(u)) toolCalls++;
      return json({});
    }));
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Wie warm ist es gerade?", "de")));
    expect(await res.text()).toBe("22°, leicht bewölkt.");
    expect(anthropicCalls).toBe(1); // single end_turn, no tool round-trip
    expect(toolCalls).toBe(0);
  });
});

describe("copilot · degraded paths (no SILENT failures)", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  // The model keeps requesting a tool on EVERY turn (a genuinely multi-step
  // question). The tool loop must not fall off the end and stream nothing.
  function alwaysToolMock(): void {
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request): Promise<Response> => {
      const u = String(input);
      if (isAnthropic(u)) return sse(sseToolUse("g", "geocode", { name: "Springfield" }));
      if (isGeocode(u)) return geoJson("Springfield", 39.8, -89.6, "USA", "US");
      return json({}, 404);
    }));
  }

  it("streams a note (not an empty stream) when MAX_TURNS is exhausted", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    alwaysToolMock();
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("Compare the weather across ten different cities", "de")));
    expect(res.status).toBe(200);
    const body = await res.text();
    // The whole point: NOT silent. A non-empty reply keeps status 'online' on the
    // client instead of relabelling a blank stream as a generic offline failure.
    expect(body.length).toBeGreaterThan(0);
  });

  it("localizes that exhaustion note to the user's language", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    alwaysToolMock();
    const { POST } = await import("./route");
    const en = await (await POST(post(reqBody("compare many cities at once", "en")))).text();
    const ja = await (await POST(post(reqBody("compare many cities at once", "ja")))).text();
    expect(en.length).toBeGreaterThan(0);
    expect(ja.length).toBeGreaterThan(0);
    // Genuinely localized — the Japanese note must differ from the English one,
    // not silently fall back to English (the deadline/exhaustion contract).
    expect(ja).not.toBe(en);
  });
});

describe("copilot · units + model/endpoint overrides", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("respects COPILOT_LLM_MODEL and COPILOT_LLM_ENDPOINT", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    vi.stubEnv("COPILOT_LLM_MODEL", "claude-haiku-4-5");
    vi.stubEnv("COPILOT_LLM_ENDPOINT", "https://gateway.example/v1/messages");
    const seen = { url: "", model: "" };
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
      const u = String(input);
      if (u.includes("gateway.example") || isAnthropic(u)) {
        seen.url = u;
        seen.model = (JSON.parse(String(init?.body)) as AnthropicBody).model;
        return sse(sseText(["ok"]));
      }
      return json({});
    }));
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("hi", "en")));
    await res.text();
    expect(seen.url).toBe("https://gateway.example/v1/messages");
    expect(seen.model).toBe("claude-haiku-4-5");
  });

  it("forwards imperial units into the preamble", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const bodies: AnthropicBody[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
      if (isAnthropic(String(input))) { bodies.push(JSON.parse(String(init?.body)) as AnthropicBody); return sse(sseText(["ok"])); }
      return json({});
    }));
    const { POST } = await import("./route");
    const res = await POST(post(reqBody("how hot", "en", "imperial")));
    await res.text();
    expect(String(bodies[0].messages[0].content)).toContain("°F");
  });
});
