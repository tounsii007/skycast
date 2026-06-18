import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// "Ask about WIND and WEATHER anywhere on Earth" — worldwide coverage for the
// copilot tool loop. For 27 cities spread across every continent, both
// hemispheres, the Arctic and the far south, many scripts/languages, and famously
// windy vs. dead-calm places, this proves end-to-end (mocked transport — no
// network, no key, no credits) that:
//   1. a wind/weather question resolves the city via geocode → get_forecast and
//      the FORECAST the model is handed actually carries wind speed, gusts and
//      direction (so the answer can be grounded in real wind data);
//   2. an air-quality question routes to get_air_quality instead;
//   3. the route dispatches the tool the MODEL asked for — a forecast question
//      never hits the air endpoint and vice-versa;
//   4. the geocoder is queried with the city name and the user's base language.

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

/** A worldwide city + its (mocked) live wind profile. */
interface City {
  name: string; lat: number; lon: number; country: string; cc: string;
  lang: string; question: string;
  windSpeed: number; windGusts: number; windDir: number; weatherCode: number;
  focus: "wind" | "weather" | "air";
}

// Curated to span every continent, both hemispheres, the Arctic (Longyearbyen,
// Tromso, Murmansk, Nuuk) and the far south (Ushuaia, Punta Arenas, Hobart),
// notoriously windy places (Wellington, Cape Town, Chicago) and calm equatorial
// ones (Singapore, Quito), across Latin/CJK/Arabic/Cyrillic/Greek/Devanagari.
const CITIES: City[] = [
  { name: "Wellington", lat: -41.29, lon: 174.78, country: "New Zealand", cc: "NZ", lang: "en", question: "How strong are the gusts ripping through the Cook Strait in Wellington right now?", windSpeed: 52, windGusts: 88, windDir: 340, weatherCode: 61, focus: "wind" },
  { name: "Punta Arenas", lat: -53.16, lon: -70.92, country: "Chile", cc: "CL", lang: "es", question: "¿Qué tan fuerte sopla el viento patagónico en Punta Arenas hoy?", windSpeed: 58, windGusts: 95, windDir: 270, weatherCode: 63, focus: "wind" },
  { name: "Chicago", lat: 41.88, lon: -87.63, country: "United States", cc: "US", lang: "en", question: "Is the Windy City living up to its name with the wind off Lake Michigan today?", windSpeed: 38, windGusts: 64, windDir: 230, weatherCode: 3, focus: "wind" },
  { name: "Cape Town", lat: -33.92, lon: 18.42, country: "South Africa", cc: "ZA", lang: "en", question: "Is the Cape Doctor southeaster blowing hard over Table Mountain right now?", windSpeed: 48, windGusts: 82, windDir: 135, weatherCode: 1, focus: "wind" },
  { name: "Reykjavik", lat: 64.15, lon: -21.94, country: "Iceland", cc: "IS", lang: "is", question: "Hversu hvasst er og hvernig verður veðrið í Reykjavík í dag?", windSpeed: 45, windGusts: 79, windDir: 90, weatherCode: 71, focus: "wind" },
  { name: "Nuuk", lat: 64.18, lon: -51.69, country: "Greenland", cc: "GL", lang: "da", question: "Hvor kraftige er vindstødene fra fjorden i Nuuk lige nu?", windSpeed: 50, windGusts: 90, windDir: 20, weatherCode: 73, focus: "wind" },
  { name: "Tromso", lat: 69.65, lon: 18.96, country: "Norway", cc: "NO", lang: "no", question: "Hvor sterk er vinden og kommer det snøstorm i Tromsø i kveld?", windSpeed: 42, windGusts: 75, windDir: 315, weatherCode: 75, focus: "wind" },
  { name: "Murmansk", lat: 68.97, lon: 33.08, country: "Russia", cc: "RU", lang: "ru", question: "Насколько сильный ветер и метель в Мурманске сегодня?", windSpeed: 40, windGusts: 70, windDir: 350, weatherCode: 73, focus: "wind" },
  { name: "Ushuaia", lat: -54.8, lon: -68.3, country: "Argentina", cc: "AR", lang: "es", question: "¿Qué tan racheado está el viento del fin del mundo en Ushuaia ahora?", windSpeed: 46, windGusts: 83, windDir: 250, weatherCode: 81, focus: "wind" },
  { name: "Hobart", lat: -42.88, lon: 147.33, country: "Australia", cc: "AU", lang: "en", question: "Are the Roaring Forties bringing strong gusts to Hobart today?", windSpeed: 44, windGusts: 76, windDir: 290, weatherCode: 80, focus: "wind" },
  { name: "Honolulu", lat: 21.31, lon: -157.86, country: "United States", cc: "US", lang: "en", question: "How steady are the trade winds blowing over Honolulu right now?", windSpeed: 28, windGusts: 45, windDir: 60, weatherCode: 80, focus: "wind" },
  { name: "Quito", lat: -0.18, lon: -78.47, country: "Ecuador", cc: "EC", lang: "es", question: "¿Sopla brisa o hay viento fuerte en Quito sobre la línea ecuatorial hoy?", windSpeed: 14, windGusts: 26, windDir: 110, weatherCode: 2, focus: "wind" },
  { name: "Singapore", lat: 1.35, lon: 103.82, country: "Singapore", cc: "SG", lang: "en", question: "Is there any breeze at all in Singapore or is the air dead still right now?", windSpeed: 8, windGusts: 16, windDir: 180, weatherCode: 95, focus: "wind" },
  { name: "Tokyo", lat: 35.68, lon: 139.69, country: "Japan", cc: "JP", lang: "ja", question: "今日の東京は風が強いですか、突風や台風の心配はありますか？", windSpeed: 22, windGusts: 48, windDir: 200, weatherCode: 65, focus: "wind" },
  { name: "Shanghai", lat: 31.23, lon: 121.47, country: "China", cc: "CN", lang: "zh-CN", question: "今天上海的风力有多大，会不会有阵风或台风影响？", windSpeed: 30, windGusts: 55, windDir: 160, weatherCode: 63, focus: "wind" },
  { name: "Athens", lat: 37.98, lon: 23.73, country: "Greece", cc: "GR", lang: "el", question: "Πόσο δυνατά φυσούν τα μελτέμια στην Αθήνα σήμερα;", windSpeed: 34, windGusts: 60, windDir: 30, weatherCode: 1, focus: "wind" },
  { name: "La Paz", lat: -16.5, lon: -68.15, country: "Bolivia", cc: "BO", lang: "es", question: "¿Hay viento fuerte a esta altura en La Paz o está tranquilo el aire?", windSpeed: 18, windGusts: 34, windDir: 300, weatherCode: 2, focus: "wind" },
  { name: "Cairo", lat: 30.04, lon: 31.24, country: "Egypt", cc: "EG", lang: "ar", question: "هل تهب رياح الخماسين المحملة بالغبار على القاهرة اليوم؟", windSpeed: 26, windGusts: 50, windDir: 250, weatherCode: 7, focus: "wind" },
  { name: "Lhasa", lat: 29.65, lon: 91.14, country: "China", cc: "CN", lang: "zh-CN", question: "拉萨今天高原上的天气和风力情况怎么样？", windSpeed: 20, windGusts: 38, windDir: 270, weatherCode: 2, focus: "weather" },
  { name: "Mumbai", lat: 19.08, lon: 72.88, country: "India", cc: "IN", lang: "hi", question: "मुंबई में आज मानसून का मौसम कैसा रहेगा, बारिश होगी क्या?", windSpeed: 24, windGusts: 42, windDir: 240, weatherCode: 82, focus: "weather" },
  { name: "Sao Paulo", lat: -23.55, lon: -46.63, country: "Brazil", cc: "BR", lang: "pt-BR", question: "Como vai estar o tempo em São Paulo hoje, vai chover à tarde?", windSpeed: 12, windGusts: 24, windDir: 130, weatherCode: 80, focus: "weather" },
  { name: "Moscow", lat: 55.76, lon: 37.62, country: "Russia", cc: "RU", lang: "ru", question: "Какая погода в Москве сегодня, ожидается ли снег?", windSpeed: 16, windGusts: 30, windDir: 280, weatherCode: 73, focus: "weather" },
  { name: "Nairobi", lat: -1.29, lon: 36.82, country: "Kenya", cc: "KE", lang: "sw", question: "Hali ya hewa itakuwaje Nairobi leo, kutakuwa na mvua?", windSpeed: 15, windGusts: 28, windDir: 100, weatherCode: 61, focus: "weather" },
  { name: "Longyearbyen", lat: 78.22, lon: 15.65, country: "Norway", cc: "NO", lang: "no", question: "Hvordan blir været i Longyearbyen i dag, og er det polarnatt-kulde?", windSpeed: 32, windGusts: 58, windDir: 110, weatherCode: 77, focus: "weather" },
  { name: "Delhi", lat: 28.7, lon: 77.1, country: "India", cc: "IN", lang: "hi", question: "दिल्ली में आज वायु गुणवत्ता और प्रदूषण का स्तर कैसा है?", windSpeed: 9, windGusts: 18, windDir: 290, weatherCode: 45, focus: "air" },
  { name: "Beijing", lat: 39.9, lon: 116.41, country: "China", cc: "CN", lang: "zh-CN", question: "北京今天的空气质量和雾霾情况怎么样，PM2.5高吗？", windSpeed: 7, windGusts: 15, windDir: 180, weatherCode: 45, focus: "air" },
  { name: "Santiago", lat: -33.45, lon: -70.67, country: "Chile", cc: "CL", lang: "es", question: "¿Cómo está la calidad del aire y el esmog en Santiago hoy?", windSpeed: 6, windGusts: 13, windDir: 220, weatherCode: 45, focus: "air" },
];

/** Open-Meteo geocoder shape (one match) — what omGeocode reads. */
const geoRaw = (c: City) =>
  json({ results: [{ id: 1, name: c.name, latitude: c.lat, longitude: c.lon, country: c.country, country_code: c.cc, timezone: "UTC", admin1: "" }] });

/** Open-Meteo forecast shape carrying THIS city's wind profile, so we can prove
 *  the wind data actually reaches the model in the get_forecast tool_result. */
const forecastRaw = (c: City) =>
  json({
    timezone: "UTC",
    current: {
      time: "2026-06-04T12:00", temperature_2m: 14, apparent_temperature: 12,
      weather_code: c.weatherCode, is_day: 1, relative_humidity_2m: 70,
      wind_speed_10m: c.windSpeed, wind_direction_10m: c.windDir, wind_gusts_10m: c.windGusts,
    },
    hourly: { time: ["2026-06-04T12:00"], temperature_2m: [14], weather_code: [c.weatherCode], precipitation_probability: [40], uv_index: [3] },
    daily: { time: ["2026-06-04"], weather_code: [c.weatherCode], temperature_2m_max: [16], temperature_2m_min: [9], precipitation_probability_max: [50], uv_index_max: [4], sunrise: ["2026-06-04T05:00"], sunset: ["2026-06-04T19:00"] },
  });

const airRaw = () =>
  json({ current: { us_aqi: 73, pm2_5: 22, pm10: 40, ozone: 60, nitrogen_dioxide: 30, sulphur_dioxide: 5, carbon_monoxide: 300 } });

interface Hits { geo: string[]; forecast: number; air: number; bodies: AnthropicBody[]; }

/** Drives geocode → (get_forecast | get_air_quality) → text answer for one city,
 *  recording which Open-Meteo endpoints were hit and every Anthropic request. */
function cityMock(c: City): { fetchMock: ReturnType<typeof vi.fn>; hits: Hits } {
  const hits: Hits = { geo: [], forecast: 0, air: 0, bodies: [] };
  const wantsAir = c.focus === "air";
  let n = 0;
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const u = String(input);
    if (isAnthropic(u)) {
      hits.bodies.push(JSON.parse(String(init?.body)) as AnthropicBody);
      n++;
      if (n === 1) return sse(sseToolUse("t1", "geocode", { name: c.name }));
      if (n === 2) return sse(sseToolUse("t2", wantsAir ? "get_air_quality" : "get_forecast", { latitude: c.lat, longitude: c.lon }));
      return sse(sseText(["Grounded answer for ", c.name, "."]));
    }
    if (isGeocode(u)) { hits.geo.push(u); return geoRaw(c); }
    if (isForecast(u)) { hits.forecast++; return forecastRaw(c); }
    if (isAir(u)) { hits.air++; return airRaw(); }
    return json({}, 404);
  });
  return { fetchMock, hits };
}

function reqBody(c: City): Record<string, unknown> {
  return {
    question: c.question, lang: c.lang, units: "metric",
    // The SELECTED place is deliberately NOT the asked-about city — the answer must
    // come from the geocoded city's coords, not the user's current location.
    place: { name: "Berlin", country: "Germany", latitude: 52.52, longitude: 13.4 },
    now: "2026-06-04T12:00", timezone: "Europe/Berlin",
    current: { temperature: 22, apparentTemperature: 20, weatherCode: 2, humidity: 60, windSpeed: 18, windDirection: 220, windGusts: 30, uvIndex: 5, isDay: true },
  };
}
function post(body: unknown): Request {
  return new Request("http://test/api/copilot", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

/** The get_forecast tool_result the model was handed back — the FORECAST one,
 *  identified by its `current` block (the conversation also carries the earlier
 *  geocode tool_result, whose payload is `{results:[…]}` with no `current`). */
function forecastToolResult(bodies: AnthropicBody[]): Record<string, unknown> {
  const last = bodies[bodies.length - 1];
  for (const m of last.messages) {
    if (m.role !== "user" || !Array.isArray(m.content)) continue;
    for (const b of m.content as Array<Record<string, unknown>>) {
      if (b.type !== "tool_result") continue;
      const parsed = JSON.parse(String(b.content)) as Record<string, unknown>;
      if (parsed && parsed.current) return parsed;
    }
  }
  return {};
}

const WIND_WEATHER = CITIES.filter((c) => c.focus !== "air");
const AIR = CITIES.filter((c) => c.focus === "air");

describe("copilot · worldwide WIND + WEATHER via the tool loop", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it.each(WIND_WEATHER.map((c) => [c.name, c] as const))(
    "%s: geocodes the city, fetches its forecast, and hands the model real WIND data",
    async (_name, c) => {
      vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
      const { fetchMock, hits } = cityMock(c);
      vi.stubGlobal("fetch", fetchMock);

      const { POST } = await import("./route");
      const res = await POST(post(reqBody(c)));
      expect(res.status).toBe(200);
      expect(await res.text()).toBe(`Grounded answer for ${c.name}.`);

      // geocode → get_forecast → answer = three upstream model turns.
      expect(hits.bodies.length).toBe(3);
      // The geocoder was queried with THIS city's name and the user's BASE language.
      expect(hits.geo.length).toBeGreaterThan(0);
      expect(hits.geo[0]).toContain(`name=${encodeURIComponent(c.name)}`);
      expect(hits.geo[0]).toContain(`language=${c.lang.split("-")[0].toLowerCase()}&format=json`);
      // A weather question hits the FORECAST endpoint, never the air endpoint.
      expect(hits.forecast).toBe(1);
      expect(hits.air).toBe(0);

      // The forecast handed back to the model carries the city's WIND — speed,
      // gusts and a compass direction — plus the weather condition, so the answer
      // can actually be grounded in wind data (the whole point of the question).
      const fc = forecastToolResult(hits.bodies);
      const cur = fc.current as Record<string, unknown>;
      expect(cur).toBeTruthy();
      expect(typeof cur.wind_speed).toBe("number");
      expect(typeof cur.wind_gusts).toBe("number");
      expect(typeof cur.wind_direction).toBe("string");
      expect(String(cur.wind_direction).length).toBeGreaterThan(0);
      expect(typeof cur.condition).toBe("string");
      // Gusts exceed sustained wind (real data integrity), as in every city profile.
      expect(cur.wind_gusts as number).toBeGreaterThan(cur.wind_speed as number);
    },
  );

  it.each(AIR.map((c) => [c.name, c] as const))(
    "%s: an air-quality question routes to get_air_quality (not the forecast endpoint)",
    async (_name, c) => {
      vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
      const { fetchMock, hits } = cityMock(c);
      vi.stubGlobal("fetch", fetchMock);

      const { POST } = await import("./route");
      const res = await POST(post(reqBody(c)));
      expect(res.status).toBe(200);
      expect(await res.text()).toBe(`Grounded answer for ${c.name}.`);
      expect(hits.air).toBe(1);
      expect(hits.forecast).toBe(0);
      expect(hits.geo[0]).toContain(`name=${encodeURIComponent(c.name)}`);
    },
  );

  it("forecasts at the GEOCODED city's coordinates, not the selected location's", async () => {
    // Asks about Wellington while "Berlin" is the selected place: the forecast URL
    // must target Wellington's lat/lon, proving the loop answers about ANY city.
    const wellington = CITIES.find((c) => c.name === "Wellington")!;
    vi.stubEnv("ANTHROPIC_API_KEY", "k-test");
    const forecastUrls: string[] = [];
    let n = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request): Promise<Response> => {
      const u = String(input);
      if (isAnthropic(u)) {
        n++;
        if (n === 1) return sse(sseToolUse("t1", "geocode", { name: "Wellington" }));
        if (n === 2) return sse(sseToolUse("t2", "get_forecast", { latitude: wellington.lat, longitude: wellington.lon }));
        return sse(sseText(["Windy in Wellington."]));
      }
      if (isGeocode(u)) return geoRaw(wellington);
      if (isForecast(u)) { forecastUrls.push(u); return forecastRaw(wellington); }
      return json({}, 404);
    }));

    const { POST } = await import("./route");
    expect(await (await POST(post(reqBody(wellington)))).text()).toBe("Windy in Wellington.");
    expect(forecastUrls.length).toBe(1);
    expect(forecastUrls[0]).toContain(`latitude=${wellington.lat}`);
    expect(forecastUrls[0]).toContain(`longitude=${wellington.lon}`);
    // NOT the selected Berlin coordinates.
    expect(forecastUrls[0]).not.toContain("latitude=52.52");
  });

  it("covers all inhabited continents + both hemispheres (dataset sanity)", () => {
    expect(CITIES.length).toBeGreaterThanOrEqual(24);
    expect(CITIES.some((c) => c.lat > 60)).toBe(true);   // Arctic
    expect(CITIES.some((c) => c.lat < -40)).toBe(true);  // far south
    expect(CITIES.some((c) => Math.abs(c.lat) < 5)).toBe(true); // equatorial
    expect(WIND_WEATHER.length).toBeGreaterThanOrEqual(20);
    expect(AIR.length).toBeGreaterThanOrEqual(3);
    // Unique city names — no accidental duplicates diluting coverage.
    expect(new Set(CITIES.map((c) => c.name)).size).toBe(CITIES.length);
  });
});
