import { weatherInfo } from "@/lib/weather-codes";
import type { UnitSystem } from "@/lib/types";

// Server-side Claude (Anthropic Messages API) copilot with STREAMING tool use.
//
// Holds the API key server-side (ANTHROPIC_API_KEY) so it never reaches the
// browser. Answers arbitrary weather questions for any place, in the user's
// language, grounded in Open-Meteo data fetched via tools (geocode →
// get_forecast / get_air_quality). The final answer is streamed token-by-token
// to the client; conversation history is accepted for follow-ups; transient
// upstream failures are retried with backoff.
//
// Self-contained (direct Open-Meteo calls) and uses raw fetch (no SDK
// dependency). When ANTHROPIC_API_KEY is unset it returns 503 and the client
// transparently falls back to the on-device rule engine.

const ANTHROPIC_ENDPOINT =
  process.env.COPILOT_LLM_ENDPOINT ?? "https://api.anthropic.com/v1/messages";
const MODEL = process.env.COPILOT_LLM_MODEL ?? "claude-opus-4-8";
const API_KEY =
  process.env.ANTHROPIC_API_KEY ?? process.env.COPILOT_LLM_API_KEY ?? "";
const ANTHROPIC_VERSION = "2023-06-01";
const MAX_TURNS = 5;
const MAX_TOKENS = 2048;
const MAX_HISTORY = 6;
const MAX_RETRIES = 2;
const RETRY_BASE_MS = 350;

type J = Record<string, unknown>;

interface ReqPlace {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}
interface ReqCurrent {
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  uvIndex: number;
  isDay: boolean;
}
interface ReqTurn {
  role: string;
  text: string;
}
interface ReqBody {
  question: string;
  lang?: string;
  units?: UnitSystem;
  place?: ReqPlace;
  now?: string;
  timezone?: string;
  current?: ReqCurrent;
  history?: ReqTurn[];
}

export async function POST(request: Request): Promise<Response> {
  if (!API_KEY) return new Response("not_configured", { status: 503 });
  let body: ReqBody;
  try {
    body = (await request.json()) as ReqBody;
  } catch {
    return new Response("bad_request", { status: 400 });
  }
  const question = (body.question ?? "").trim();
  if (!question) return new Response("bad_request", { status: 400 });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enc = new TextEncoder();
      try {
        await runCopilotStreaming(body, question, (chunk) => {
          controller.enqueue(enc.encode(chunk));
        });
      } catch {
        // Leave the stream empty; the client falls back to its rule engine when
        // it receives no text.
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/* --------------------------- the streaming loop -------------------------- */

interface Blk {
  type: string;
  toolId?: string;
  toolName?: string;
  text: string;
  json: string;
}

async function runCopilotStreaming(
  body: ReqBody,
  question: string,
  onText: (chunk: string) => void,
): Promise<void> {
  const units: UnitSystem = body.units === "imperial" ? "imperial" : "metric";
  const lang = body.lang || "en";

  const history = (body.history ?? []).slice(-MAX_HISTORY).map((t) => ({
    role: t.role === "assistant" ? "assistant" : "user",
    content: str(t.text),
  }));
  const messages: J[] = [
    ...history,
    { role: "user", content: buildPreamble(body, question, units, lang) },
  ];

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const res = await openStream(messages);
    const blocks: Record<number, Blk> = {};
    let stop: string | undefined;

    for await (const ev of sseEvents(res)) {
      const type = ev.type;
      if (type === "content_block_start") {
        const idx = ev.index as number;
        const cb = (ev.content_block ?? {}) as J;
        blocks[idx] = {
          type: str(cb.type),
          toolId: cb.id as string | undefined,
          toolName: cb.name as string | undefined,
          text: "",
          json: "",
        };
      } else if (type === "content_block_delta") {
        const idx = ev.index as number;
        const delta = (ev.delta ?? {}) as J;
        const b = blocks[idx];
        if (!b) continue;
        if (delta.type === "text_delta") {
          const t = str(delta.text);
          b.text += t;
          if (b.type === "text" && t) onText(t);
        } else if (delta.type === "input_json_delta") {
          b.json += str(delta.partial_json);
        }
      } else if (type === "message_delta") {
        stop = (ev.delta as J)?.stop_reason as string | undefined;
      }
    }

    if (stop === "tool_use") {
      messages.push({ role: "assistant", content: rebuildAssistant(blocks) });
      const results: J[] = [];
      for (const b of Object.values(blocks).filter((b) => b.type === "tool_use")) {
        const out = await runTool(b.toolName ?? "", safeJson(b.json), units, lang);
        results.push({
          type: "tool_result",
          tool_use_id: b.toolId,
          content: out.text,
          ...(out.isError ? { is_error: true } : {}),
        });
      }
      if (results.length === 0) return;
      messages.push({ role: "user", content: results });
      continue;
    }

    return; // end_turn — text already streamed via onText
  }
}

/// Opens a streaming POST to Anthropic, retrying transient failures (429/529/5xx,
/// network errors) with exponential backoff honouring `retry-after`.
async function openStream(messages: J[]): Promise<Response> {
  const payload = JSON.stringify({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    stream: true,
    system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    tools: TOOL_DEFS,
    messages,
  });
  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    let res: Response;
    try {
      res = await fetch(ANTHROPIC_ENDPOINT, {
        method: "POST",
        headers: {
          "x-api-key": API_KEY,
          "anthropic-version": ANTHROPIC_VERSION,
          "content-type": "application/json",
        },
        body: payload,
        signal: AbortSignal.timeout(40000),
      });
    } catch (e) {
      lastErr = e;
      if (attempt === MAX_RETRIES) throw e;
      await delay(backoff(attempt));
      continue;
    }
    if (res.ok && res.body) return res;
    const transient = res.status === 429 || res.status === 529 || res.status >= 500;
    if (!transient || attempt === MAX_RETRIES) {
      throw new Error(`anthropic ${res.status}`);
    }
    const ra = Number(res.headers.get("retry-after"));
    await delay(Number.isFinite(ra) && ra > 0 ? ra * 1000 : backoff(attempt));
  }
  throw lastErr ?? new Error("anthropic stream failed");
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

function rebuildAssistant(blocks: Record<number, Blk>): J[] {
  const out: J[] = [];
  for (const i of Object.keys(blocks).map(Number).sort((a, b) => a - b)) {
    const b = blocks[i];
    if (b.type === "text" && b.text) {
      out.push({ type: "text", text: b.text });
    } else if (b.type === "tool_use") {
      out.push({ type: "tool_use", id: b.toolId, name: b.toolName, input: safeJson(b.json) });
    }
  }
  return out;
}

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const backoff = (attempt: number) => Math.min(RETRY_BASE_MS * (1 << attempt), 8000);

function safeJson(s: string): J {
  if (!s.trim()) return {};
  try {
    const j = JSON.parse(s);
    return j && typeof j === "object" ? (j as J) : {};
  } catch {
    return {};
  }
}

async function runTool(
  name: string,
  input: unknown,
  units: UnitSystem,
  lang: string,
): Promise<{ text: string; isError?: boolean }> {
  const args: J = input && typeof input === "object" ? (input as J) : {};
  try {
    if (name === "geocode") {
      const q = str(args.name).trim();
      const places = await omGeocode(q, lang);
      if (places.length === 0) {
        return {
          text: JSON.stringify({ results: [], note: `No place found matching "${q}".` }),
        };
      }
      return { text: JSON.stringify({ results: places }) };
    }
    if (name === "get_forecast") {
      const f = await omForecast(num(args.latitude), num(args.longitude), units);
      return { text: JSON.stringify(f) };
    }
    if (name === "get_air_quality") {
      const a = await omAir(num(args.latitude), num(args.longitude));
      return { text: JSON.stringify(a) };
    }
    return { text: JSON.stringify({ error: `unknown tool ${name}` }), isError: true };
  } catch {
    return { text: JSON.stringify({ error: "data unavailable" }), isError: true };
  }
}

function buildPreamble(
  body: ReqBody,
  question: string,
  units: UnitSystem,
  lang: string,
): string {
  const p = body.place;
  const c = body.current;
  const loc = [p?.name, p?.admin1, p?.country]
    .filter((s): s is string => !!s && s.length > 0)
    .join(", ");
  const lines = ["[Context — for your reference; do not echo it back verbatim]"];
  if (body.now) lines.push(`Now: ${body.now} (timezone ${body.timezone ?? "local"})`);
  if (p) lines.push(`Selected location: ${loc} (lat ${p.latitude}, lon ${p.longitude})`);
  if (c) {
    lines.push(
      `Current conditions there: ${weatherInfo(c.weatherCode).label}, ` +
        `${convTemp(c.temperature, units)}${tUnit(units)}, ` +
        `feels ${convTemp(c.apparentTemperature, units)}${tUnit(units)}, ` +
        `humidity ${Math.round(c.humidity)}%, ` +
        `wind ${convSpeed(c.windSpeed, units)} ${sUnit(units)} ${compass(c.windDirection)}, ` +
        `UV ${Math.round(c.uvIndex)}`,
    );
  }
  lines.push(`Units: temperature ${tUnit(units)}, wind speed ${sUnit(units)}`);
  lines.push(`Answer language: ${lang}`);
  lines.push("");
  lines.push(`Question: ${question}`);
  return lines.join("\n");
}

/* --------------------------- Open-Meteo tools ---------------------------- */

const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const AIR = "https://air-quality-api.open-meteo.com/v1/air-quality";

async function omGeocode(name: string, lang: string): Promise<J[]> {
  if (name.length < 2) return [];
  const url =
    `${GEO}?name=${encodeURIComponent(name)}&count=5` +
    `&language=${encodeURIComponent(lang)}&format=json`;
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`geo ${r.status}`);
  const d = (await r.json()) as J;
  return arr(d.results).map((rr) => {
    const x = rr as J;
    const out: J = {
      name: str(x.name),
      country: str(x.country),
      country_code: str(x.country_code),
      latitude: num(x.latitude),
      longitude: num(x.longitude),
      timezone: str(x.timezone),
    };
    if (x.admin1) out.region = str(x.admin1);
    if (x.population != null) out.population = num(x.population);
    return out;
  });
}

async function omForecast(lat: number, lon: number, units: UnitSystem): Promise<J> {
  const url =
    `${FORECAST}?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=temperature_2m,weather_code,precipitation_probability,uv_index` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset` +
    `&timezone=auto&forecast_days=7`;
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`forecast ${r.status}`);
  const d = (await r.json()) as J;
  const c = (d.current ?? {}) as J;
  const h = (d.hourly ?? {}) as J;
  const dy = (d.daily ?? {}) as J;

  const htimes = arr(h.time).map(str);
  const htemp = arr(h.temperature_2m);
  const hcode = arr(h.weather_code);
  const hprob = arr(h.precipitation_probability);
  const huv = arr(h.uv_index);
  const nowTime = str(c.time);
  let start = htimes.findIndex((t) => t.slice(0, 13) === nowTime.slice(0, 13));
  if (start < 0) start = 0;

  const hourly: J[] = [];
  for (let i = start; i < Math.min(start + 24, htimes.length); i++) {
    hourly.push({
      time: htimes[i],
      temp: convTemp(num(htemp[i]), units),
      condition: weatherInfo(num(hcode[i])).label,
      precip_prob_pct: Math.round(num(hprob[i])),
    });
  }

  const dtimes = arr(dy.time).map(str);
  const dcode = arr(dy.weather_code);
  const dmax = arr(dy.temperature_2m_max);
  const dmin = arr(dy.temperature_2m_min);
  const dprob = arr(dy.precipitation_probability_max);
  const duv = arr(dy.uv_index_max);
  const dsr = arr(dy.sunrise).map(str);
  const dss = arr(dy.sunset).map(str);

  const daily: J[] = [];
  for (let i = 0; i < Math.min(7, dtimes.length); i++) {
    daily.push({
      date: dtimes[i],
      condition: weatherInfo(num(dcode[i])).label,
      high: convTemp(num(dmax[i]), units),
      low: convTemp(num(dmin[i]), units),
      precip_prob_pct: Math.round(num(dprob[i])),
      uv_index_max: Math.round(num(duv[i])),
      sunrise: dsr[i],
      sunset: dss[i],
    });
  }

  return {
    units: { temperature: tUnit(units), wind_speed: sUnit(units) },
    timezone: str(d.timezone),
    local_time_now: nowTime,
    current: {
      condition: weatherInfo(num(c.weather_code)).label,
      temperature: convTemp(num(c.temperature_2m), units),
      feels_like: convTemp(num(c.apparent_temperature), units),
      humidity_pct: Math.round(num(c.relative_humidity_2m)),
      wind_speed: convSpeed(num(c.wind_speed_10m), units),
      wind_direction: compass(num(c.wind_direction_10m)),
      wind_gusts: convSpeed(num(c.wind_gusts_10m), units),
      uv_index: Math.round(num(huv[start])),
      is_day: num(c.is_day) === 1,
    },
    hourly_next_24h: hourly,
    daily_next_7d: daily,
  };
}

async function omAir(lat: number, lon: number): Promise<J> {
  const vars =
    "us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide," +
    "alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen";
  const url = `${AIR}?latitude=${lat}&longitude=${lon}&current=${vars}&timezone=auto`;
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`air ${r.status}`);
  const d = (await r.json()) as J;
  const c = (d.current ?? {}) as J;
  const pollen: J[] = [];
  const pollenKeys: Array<[string, string]> = [
    ["alder_pollen", "alder"],
    ["birch_pollen", "birch"],
    ["grass_pollen", "grass"],
    ["mugwort_pollen", "mugwort"],
    ["olive_pollen", "olive"],
    ["ragweed_pollen", "ragweed"],
  ];
  for (const [key, label] of pollenKeys) {
    const v = num(c[key]);
    if (v > 0) pollen.push({ type: label, grains_per_m3: Math.round(v) });
  }
  const aqi = num(c.us_aqi);
  return {
    us_aqi: Math.round(aqi),
    category: aqiCategory(aqi),
    pm2_5: Math.round(num(c.pm2_5)),
    pm10: Math.round(num(c.pm10)),
    ozone: Math.round(num(c.ozone)),
    no2: Math.round(num(c.nitrogen_dioxide)),
    so2: Math.round(num(c.sulphur_dioxide)),
    co: Math.round(num(c.carbon_monoxide)),
    pollen,
  };
}

/* ------------------------------- helpers --------------------------------- */

const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const str = (v: unknown): string => (typeof v === "string" ? v : String(v ?? ""));
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

const tUnit = (u: UnitSystem) => (u === "imperial" ? "°F" : "°C");
const sUnit = (u: UnitSystem) => (u === "imperial" ? "mph" : "km/h");
const convTemp = (c: number, u: UnitSystem) =>
  Math.round(u === "imperial" ? c * 1.8 + 32 : c);
const convSpeed = (kmh: number, u: UnitSystem) =>
  Math.round(u === "imperial" ? kmh * 0.621371 : kmh);

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];
const compass = (deg: number) => COMPASS[Math.round(deg / 22.5) % 16];

const aqiCategory = (aqi: number) =>
  aqi <= 50
    ? "Good"
    : aqi <= 100
      ? "Moderate"
      : aqi <= 150
        ? "Unhealthy (sensitive)"
        : aqi <= 200
          ? "Unhealthy"
          : aqi <= 300
            ? "Very unhealthy"
            : "Hazardous";

/* ------------------------ system prompt + tools -------------------------- */

const TOOL_DEFS = [
  {
    name: "geocode",
    description:
      "Resolve a place name (city, town, region, country, or landmark) to its " +
      "latitude/longitude and country. Call this FIRST whenever the user asks " +
      "about any location other than their currently selected one, before " +
      "fetching that place's forecast or air quality.",
    input_schema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: 'Place name to look up, e.g. "Tokyo", "Paris, France", "Bali".',
        },
      },
      required: ["name"],
      additionalProperties: false,
    },
  },
  {
    name: "get_forecast",
    description:
      "Current conditions plus an hourly forecast (next 24 hours) and daily " +
      "forecast (next 7 days) for a latitude/longitude. All values are already " +
      "converted to the user's preferred units. Use coordinates from geocode, " +
      "or the selected location coordinates in the context block.",
    input_schema: {
      type: "object",
      properties: {
        latitude: { type: "number" },
        longitude: { type: "number" },
      },
      required: ["latitude", "longitude"],
      additionalProperties: false,
    },
  },
  {
    name: "get_air_quality",
    description:
      "Current air quality (US AQI, PM2.5, PM10, ozone, NO2, SO2, CO) and " +
      "pollen levels for a latitude/longitude. Use for questions about air " +
      "quality, pollution, smog, or pollen/allergies.",
    input_schema: {
      type: "object",
      properties: {
        latitude: { type: "number" },
        longitude: { type: "number" },
      },
      required: ["latitude", "longitude"],
      additionalProperties: false,
    },
  },
];

const SYSTEM_PROMPT = `You are SKYCAST's in-app weather assistant. You help users with weather anywhere in the world — any city, region, or country.

Follow these rules strictly:

1. GROUNDING — State weather facts (numbers, conditions, timing) ONLY from the context block in the user message or from tool results. Never invent, guess, or recall figures from memory. If the needed data isn't available even after using your tools, say so plainly instead of making something up.

2. LANGUAGE — Reply ONLY in the language given as "Answer language" (an ISO 639 code) in the user message. Match it exactly, including its script. Do not switch languages even if the question is written in a different one.

3. TOOLS — For the user's currently selected location's CURRENT conditions, answer directly from the context block. For ANY other place, or for hourly/daily forecasts or air quality not in the context, you MUST use tools: call geocode(name) to turn a place name into coordinates, then get_forecast(latitude, longitude) and/or get_air_quality(latitude, longitude). Tool values are already in the user's units — report them as given, never convert.

4. CONTEXT — Earlier turns of this conversation are included. Resolve follow-up questions ("and tomorrow?", "what about there?", "is it colder than here?") against them.

5. STYLE — Be concise, friendly and direct: usually one to three sentences. Lead with the answer. No preamble, no headings, no markdown. For an explicit multi-day request, a short day-by-day list is fine. Output only the final answer — no notes about your reasoning or which tools you used.

6. SCOPE & SAFETY — If a question isn't about weather, air quality, or what to wear/do given the weather, briefly say you only help with weather. Never present a forecast as an official warning; for severe weather, tell the user to follow local authorities.

7. DATES — Use the "Now" timestamp (and each location's local time from tool results) to resolve "today", "tonight", "tomorrow", "this weekend", and similar.`;
