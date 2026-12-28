import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getForecast,
  getCurrentBrief,
  getBriefsForCoords,
  getCurrentForCoords,
  getDailyForCoords,
  type CurrentBrief,
} from "@/lib/open-meteo";
import type { Forecast } from "@/lib/types";

/**
 * ADVERSARIAL STRESS SUITE — Open-Meteo client mappers + getJSON resilience.
 *
 * getJSON, mapBrief, mapDaily, mapPointNow, nearestHourIndex and
 * assertForecastShape are all module-private, so we reach them through the
 * exported public surface (getForecast / getCurrentBrief / getBriefsForCoords /
 * getCurrentForCoords / getDailyForCoords). Every test mocks global.fetch with
 * vi.stubGlobal — there is NO network. Backoff sleeps are driven with fake
 * timers.
 *
 * The point is not "does it map a happy payload" (open-meteo.test.ts +
 * open-meteo-extra.test.ts already cover that) — it is: when the upstream body
 * is RAGGED, NULL-laden, NaN-poisoned, wrong-arity, single-object-vs-array,
 * empty, or missing whole sections, do the mappers (a) never throw and (b)
 * never leak NaN/undefined into the strongly-typed result? And does getJSON's
 * 429 backoff actually retry-then-succeed / surface as documented?
 *
 * Location diversity is mandatory and threaded through: poles (±89), the Arctic
 * / Antarctic circles (±66.5), the equator (0), the tropics (±23.44), the
 * dateline (±180, ±179.9), the prime meridian, DST zones (Europe/Berlin,
 * America/New_York), fixed offsets (UTC, Etc/GMT+12, Etc/GMT-14) and the :45
 * oddball (Pacific/Chatham), with seasons inverted across hemispheres and
 * solstice / leap-day timestamps.
 */

/* --------------------------- fetch stub helpers --------------------------- */

type ResInit = Partial<{ status: number; headers: Record<string, string> }>;

const jsonRes = (body: unknown, init: ResInit = {}): Response => {
  const status = init.status ?? 200;
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(init.headers ?? {}),
    json: async () => body,
  } as unknown as Response;
};

/** Stub fetch to always return `body` with status 200; capture url + body. */
function stubOnce(body: unknown) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fn = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return jsonRes(body);
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

/* ----------------------- numeric-cleanliness invariant -------------------- */

/** Recursively assert NO NaN / Infinity / undefined leaked into a mapped
 *  result. `num` must coerce garbage to a FINITE number (0); `maybe` must yield
 *  null/undefined, never NaN. A string is allowed (time/timezone/date fields). */
function assertClean(value: unknown, path = "$"): void {
  if (value === null) return; // explicit null (data-gap) is allowed
  if (typeof value === "number") {
    expect(Number.isNaN(value), `${path} is NaN`).toBe(false);
    expect(Number.isFinite(value), `${path} is non-finite`).toBe(true);
    return;
  }
  if (typeof value === "string" || typeof value === "boolean") return;
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertClean(v, `${path}[${i}]`));
    return;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      // undefined slipping into a typed numeric field is a leak we want to catch
      expect(v, `${path}.${k} is undefined`).not.toBeUndefined();
      assertClean(v, `${path}.${k}`);
    }
    return;
  }
}

/** Every numeric field on a CurrentBrief, asserted finite. */
function assertBriefFinite(b: CurrentBrief): void {
  for (const key of [
    "temperature",
    "apparentTemperature",
    "weatherCode",
    "windSpeed",
    "humidity",
    "uvIndexMax",
    "precipProbMax",
    "tempMax",
    "tempMin",
  ] as const) {
    expect(Number.isFinite(b[key]), `${key}=${b[key]}`).toBe(true);
  }
  expect(typeof b.isDay).toBe("boolean");
}

/** Every numeric field on a mapped Forecast (current + each hour + each day). */
function assertForecastFinite(fc: Forecast): void {
  assertClean(fc.current, "current");
  fc.hourly.forEach((h, i) => assertClean(h, `hourly[${i}]`));
  fc.daily.forEach((d, i) => assertClean(d, `daily[${i}]`));
}

/* -------------------------- coordinate fixtures --------------------------- */

// Extreme + tricky coordinates and zones, seasons deliberately inverted.
const PLACES = [
  { name: "North Pole", lat: 89, lon: 0, tz: "UTC", date: "2026-06-21" }, // solstice
  { name: "South Pole", lat: -89, lon: 0, tz: "UTC", date: "2026-12-21" },
  { name: "Arctic Circle", lat: 66.5, lon: 25, tz: "Europe/Helsinki", date: "2026-06-21" },
  { name: "Antarctic Circle", lat: -66.5, lon: 140, tz: "Antarctica/DumontDUrville", date: "2026-12-21" },
  { name: "Equator/PrimeMeridian", lat: 0, lon: 0, tz: "Etc/GMT", date: "2026-03-20" }, // equinox
  { name: "Tropic of Cancer", lat: 23.44, lon: 90, tz: "Asia/Dhaka", date: "2026-06-21" },
  { name: "Tropic of Capricorn", lat: -23.44, lon: -46, tz: "America/Sao_Paulo", date: "2026-12-21" },
  { name: "Berlin (DST summer)", lat: 52.52, lon: 13.41, tz: "Europe/Berlin", date: "2026-06-21" },
  { name: "New York (DST summer)", lat: 40.71, lon: -74.0, tz: "America/New_York", date: "2026-06-21" },
  { name: "Dateline +180", lat: 0, lon: 180, tz: "Etc/GMT-12", date: "2026-06-21" },
  { name: "Dateline -180", lat: 0, lon: -180, tz: "Etc/GMT+12", date: "2026-06-21" },
  { name: "Near-dateline 179.9", lat: -16.5, lon: 179.9, tz: "Pacific/Fiji", date: "2026-12-21" },
  { name: "Kiritimati +14", lat: 1.87, lon: -157.4, tz: "Pacific/Kiritimati", date: "2026-06-21" },
  { name: "Chatham +12:45", lat: -44.0, lon: -176.5, tz: "Pacific/Chatham", date: "2026-12-21" },
  { name: "Apia", lat: -13.83, lon: -171.77, tz: "Pacific/Apia", date: "2026-12-21" },
  { name: "Etc/GMT-14 max", lat: 0, lon: 170, tz: "Etc/GMT-14", date: "2026-02-29-ish" }, // leap context
] as const;

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/* ========================================================================== *
 *  1. mapBrief — adversarial single + multi (getCurrentBrief / getBriefs)     *
 * ========================================================================== */

describe("mapBrief: adversarial brief payloads never throw / never emit NaN", () => {
  it("tolerates a COMPLETELY EMPTY object (no current, no daily) → all-zero finite brief", async () => {
    stubOnce({});
    const b = await getCurrentBrief(89, 0);
    assertBriefFinite(b);
    // num(undefined) → 0 ; is_day undefined → false
    expect(b.temperature).toBe(0);
    expect(b.isDay).toBe(false);
    // timezone is genuinely absent upstream; mapBrief now guards it with `?? ""`
    // so it stays a string (the type) instead of leaking undefined. (Detailed
    // assertion in the "former weaknesses (now fixed)" block below.)
    expect(b.timezone).toBe("");
  });

  it("coerces NaN / null / Infinity / non-numeric strings in current.* to finite 0", async () => {
    stubOnce({
      timezone: "Pacific/Chatham",
      current: {
        temperature_2m: NaN,
        apparent_temperature: null,
        weather_code: "not-a-number",
        is_day: "1", // truthy string, but num("1")===1 → isDay true
        wind_speed_10m: Infinity,
        relative_humidity_2m: -Infinity,
      },
      daily: {
        uv_index_max: [NaN],
        precipitation_probability_max: [null],
        temperature_2m_max: ["NaN"],
        temperature_2m_min: [undefined],
      },
    });
    const b = await getCurrentBrief(-44, -176.5);
    assertBriefFinite(b);
    expect(b.temperature).toBe(0); // NaN → 0
    expect(b.windSpeed).toBe(0); // Infinity → 0 (Number.isFinite gate)
    expect(b.humidity).toBe(0); // -Infinity → 0
    expect(b.weatherCode).toBe(0); // "not-a-number" → 0
    expect(b.uvIndexMax).toBe(0); // daily NaN → 0
    expect(b.isDay).toBe(true); // num("1") === 1
  });

  it("accepts numeric STRINGS (Open-Meteo sometimes serializes numbers as strings)", async () => {
    stubOnce({
      timezone: "Etc/GMT-14",
      current: {
        temperature_2m: "31.5",
        apparent_temperature: "33",
        weather_code: "61",
        is_day: "0",
        wind_speed_10m: "12.25",
        relative_humidity_2m: "88",
      },
      daily: {
        uv_index_max: ["11"],
        precipitation_probability_max: ["95"],
        temperature_2m_max: ["34"],
        temperature_2m_min: ["27"],
      },
    });
    const b = await getCurrentBrief(0, 170);
    assertBriefFinite(b);
    expect(b.temperature).toBe(31.5);
    expect(b.tempMax).toBe(34);
    expect(b.isDay).toBe(false); // num("0") !== 1
  });

  it("ignores EXTRA / unknown upstream fields and missing daily entirely", async () => {
    stubOnce({
      timezone: "Etc/GMT+12",
      surprise_field: { nested: [1, 2, 3] },
      current: { temperature_2m: 5, unexpected: "ignore me", is_day: 1 },
      // daily omitted entirely → d.daily?.uv_index_max?.[0] → undefined → 0
    });
    const b = await getCurrentBrief(0, -180);
    assertBriefFinite(b);
    expect(b.temperature).toBe(5);
    expect(b.uvIndexMax).toBe(0);
    expect(b.tempMax).toBe(0);
  });

  it("daily arrays present but EMPTY → index [0] undefined → finite 0, no throw", async () => {
    stubOnce({
      timezone: "Pacific/Kiritimati",
      current: { temperature_2m: 28, is_day: 1 },
      daily: { uv_index_max: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_probability_max: [] },
    });
    const b = await getCurrentBrief(1.87, -157.4);
    assertBriefFinite(b);
    expect(b.tempMax).toBe(0);
  });

  it("getBriefsForCoords: ARRAY form maps index-aligned; ragged elements stay finite", async () => {
    // Three coords on the dateline + poles; element shapes deliberately ragged:
    //  [0] full, [1] no daily, [2] empty object.
    stubOnce([
      {
        timezone: "Etc/GMT-12",
        current: { temperature_2m: 20, weather_code: 1, is_day: 1, wind_speed_10m: 7, relative_humidity_2m: 60, apparent_temperature: 19 },
        daily: { uv_index_max: [7], precipitation_probability_max: [10], temperature_2m_max: [22], temperature_2m_min: [12] },
      },
      { timezone: "UTC", current: { temperature_2m: -40, is_day: 0 } },
      {},
    ]);
    const out = await getBriefsForCoords([0, 89, -89], [180, 0, 0]);
    expect(out).toHaveLength(3);
    out.forEach((b) => assertBriefFinite(b));
    expect(out[0].tempMax).toBe(22);
    expect(out[1].temperature).toBe(-40); // negatives preserved
    expect(out[1].tempMax).toBe(0); // no daily → 0
    expect(out[2].temperature).toBe(0); // empty element → 0
  });

  it("getBriefsForCoords: SINGLE-OBJECT form is wrapped into a one-element array", async () => {
    stubOnce({
      timezone: "Pacific/Apia",
      current: { temperature_2m: 30, is_day: 1 },
      daily: { temperature_2m_max: [31], temperature_2m_min: [24], uv_index_max: [12], precipitation_probability_max: [40] },
    });
    const out = await getBriefsForCoords([-13.83], [-171.77]);
    expect(out).toHaveLength(1);
    assertBriefFinite(out[0]);
    expect(out[0].tempMax).toBe(31);
  });

  it("getBriefsForCoords: empty coord list short-circuits with NO fetch", async () => {
    const { fn } = stubOnce([]);
    expect(await getBriefsForCoords([], [])).toEqual([]);
    expect(fn).not.toHaveBeenCalled();
  });

  it("getBriefsForCoords: more coords than upstream elements (ragged arity) does not throw", async () => {
    // 4 coords requested, upstream returns only 2 elements → result length tracks
    // the RESPONSE, every element finite. (Caller pairs by index; the mapper must
    // not invent NaN for the missing tail.)
    stubOnce([
      { timezone: "Europe/Berlin", current: { temperature_2m: 18, is_day: 1 }, daily: { temperature_2m_max: [21], temperature_2m_min: [11], uv_index_max: [6], precipitation_probability_max: [5] } },
      { timezone: "America/New_York", current: { temperature_2m: 26, is_day: 1 }, daily: { temperature_2m_max: [29], temperature_2m_min: [19], uv_index_max: [8], precipitation_probability_max: [20] } },
    ]);
    const out = await getBriefsForCoords([52.52, 40.71, 66.5, -66.5], [13.41, -74, 25, 140]);
    expect(out).toHaveLength(2);
    out.forEach(assertBriefFinite);
  });
});

/* ========================================================================== *
 *  2. getForecast — adversarial single-coordinate full mapper                *
 * ========================================================================== */

describe("getForecast: adversarial full-forecast payloads", () => {
  /** Build a minimally-valid forecast (passes assertForecastShape) then let the
   *  caller corrupt it. assertForecastShape requires current(obj) + hourly.time
   *  (array). */
  const baseForecast = (over: Record<string, unknown> = {}) => ({
    latitude: 0,
    longitude: 0,
    timezone: "UTC",
    current: { time: "2026-06-21T12:00", temperature_2m: 10, is_day: 1 },
    hourly: { time: ["2026-06-21T12:00"], temperature_2m: [10] },
    daily: { time: ["2026-06-21"], temperature_2m_max: [12], temperature_2m_min: [8] },
    ...over,
  });

  it("maps a clean forecast at EVERY extreme coordinate without leaking NaN", async () => {
    for (const p of PLACES) {
      const payload = {
        latitude: p.lat,
        longitude: p.lon,
        timezone: p.tz,
        current: {
          time: `${p.date.slice(0, 10)}T12:00`,
          temperature_2m: p.lat < 0 ? 30 : -10, // southern hemisphere warmer (inverted seasons)
          apparent_temperature: p.lat < 0 ? 32 : -14,
          weather_code: 3,
          is_day: 1,
          wind_speed_10m: 15,
          wind_direction_10m: 270,
          wind_gusts_10m: 30,
          relative_humidity_2m: 70,
          pressure_msl: 1008,
          precipitation: 0.4,
          cloud_cover: 55,
        },
        hourly: {
          time: [`${p.date.slice(0, 10)}T11:00`, `${p.date.slice(0, 10)}T12:00`, `${p.date.slice(0, 10)}T13:00`],
          temperature_2m: [1, 2, 3],
          uv_index: [4, 5, 6],
          visibility: [10000, 24000, 30000],
        },
        daily: {
          time: [p.date.slice(0, 10)],
          temperature_2m_max: [20],
          temperature_2m_min: [10],
        },
      };
      stubOnce(payload);
      const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
      expect(fc.latitude, p.name).toBe(p.lat);
      expect(fc.longitude, p.name).toBe(p.lon);
      expect(fc.timezone, p.name).toBe(p.tz);
      assertForecastFinite(fc);
      vi.unstubAllGlobals();
    }
  });

  it("forwards the IANA tz param to /api/forecast (MET Norway fallback needs it)", async () => {
    const { calls } = stubOnce(baseForecast());
    await getForecast(-44, -176.5, undefined, "Pacific/Chatham");
    expect(calls[0].url).toContain("/api/forecast?lat=-44&lon=-176.5");
    expect(calls[0].url).toContain("tz=Pacific%2FChatham");
  });

  it("RAGGED hourly arrays (time longer than the value series) → tail hours finite 0", async () => {
    // 4 timestamps, but every value series has only 2 entries → indices 2,3 are
    // undefined → num → 0, never NaN, never a throw.
    stubOnce(
      baseForecast({
        current: { time: "2026-06-21T00:00", temperature_2m: 5, is_day: 1 },
        hourly: {
          time: ["2026-06-21T00:00", "2026-06-21T01:00", "2026-06-21T02:00", "2026-06-21T03:00"],
          temperature_2m: [5, 6],
          weather_code: [1],
          uv_index: [],
          visibility: [12000, 13000],
          precipitation_probability: [10, 20],
        },
      }),
    );
    const fc = await getForecast(66.5, 25, undefined, "Europe/Helsinki");
    expect(fc.hourly).toHaveLength(4);
    assertForecastFinite(fc);
    expect(fc.hourly[3].temperature).toBe(0); // beyond the 2-entry temp series
    expect(fc.hourly[0].uvIndex).toBe(0); // empty uv series
  });

  it("NULL / NaN / Infinity poisoning across current + hourly + daily → all finite", async () => {
    stubOnce(
      baseForecast({
        current: {
          time: "2026-12-21T12:00",
          temperature_2m: null,
          apparent_temperature: NaN,
          weather_code: Infinity,
          is_day: null,
          wind_speed_10m: "garbage",
          wind_direction_10m: undefined,
          pressure_msl: -Infinity,
        },
        hourly: {
          time: ["2026-12-21T12:00", "2026-12-21T13:00"],
          temperature_2m: [null, NaN],
          uv_index: [Infinity, "x"],
          visibility: [null, undefined],
          cloud_cover: [NaN, null],
        },
        daily: {
          time: ["2026-12-21", "2026-12-22", "2026-12-23"],
          // Days 1–2 carry no usable temperature at all; day 3 is a real day whose sun times are
          // missing. Since v1.26.63 a day without BOTH temperatures is dropped (it used to render
          // as a sunny 0°/0° tile), so only day 3 survives — and its strings must still default.
          temperature_2m_max: [null, NaN, -30],
          temperature_2m_min: [Infinity, "bad", -41],
          sunrise: [null, undefined, null], // String(null/undefined) handled by ?? ""
          sunset: [undefined],
        },
      }),
    );
    const fc = await getForecast(-89, 0, undefined, "UTC");
    assertForecastFinite(fc);
    expect(fc.current.temperature).toBe(0);
    expect(fc.current.isDay).toBe(false); // num(null) !== 1
    expect(fc.daily.map((d) => d.date)).toEqual(["2026-12-23"]);
    // sunrise/sunset are STRINGS via `String(... ?? "")` — must never be "null"/"undefined" leaking as numbers
    expect(fc.daily[0].sunrise).toBe("");
    expect(fc.daily[0].sunset).toBe(""); // missing → "" default
  });

  it("current.time has NO exact hourly match → nearestHourIndex falls back to 0", async () => {
    stubOnce(
      baseForecast({
        current: { time: "2026-06-21T07:30", temperature_2m: 9, is_day: 1 }, // :30 won't match :00 grid
        hourly: {
          time: ["2026-06-21T06:00", "2026-06-21T08:00", "2026-06-21T10:00"],
          temperature_2m: [6, 8, 10],
          uv_index: [1, 2, 3],
          visibility: [5000, 6000, 7000],
        },
      }),
    );
    const fc = await getForecast(0, 180, undefined, "Etc/GMT-12");
    // No YYYY-MM-DDTHH match for 07 → index 0 → uv 1, vis 5000.
    expect(fc.current.uvIndex).toBe(1);
    expect(fc.current.visibility).toBe(5000);
    assertForecastFinite(fc);
  });

  it("current.time matches the LAST hourly slot (array end) → aligns to that index", async () => {
    stubOnce(
      baseForecast({
        current: { time: "2026-06-21T23:00", temperature_2m: 9, is_day: 0 },
        hourly: {
          time: ["2026-06-21T21:00", "2026-06-21T22:00", "2026-06-21T23:00"],
          temperature_2m: [21, 22, 23],
          uv_index: [0, 0, 9],
          visibility: [1000, 2000, 3000],
        },
      }),
    );
    const fc = await getForecast(89, 0, undefined, "UTC");
    expect(fc.current.uvIndex).toBe(9); // matched the last index, not 0
    expect(fc.current.visibility).toBe(3000);
  });

  it("DST 'spring-forward' gap: current hour skipped in the grid → safe fallback to 0", async () => {
    // Europe/Berlin spring-forward: 02:00 → 03:00 (02:xx local does not exist).
    // If upstream's current.time names the non-existent 02:00 but the hourly grid
    // jumps 01:00 → 03:00, there is no exact match → index 0. Must not throw.
    stubOnce(
      baseForecast({
        timezone: "Europe/Berlin",
        current: { time: "2026-03-29T02:00", temperature_2m: 4, is_day: 0 },
        hourly: {
          time: ["2026-03-29T00:00", "2026-03-29T01:00", "2026-03-29T03:00", "2026-03-29T04:00"],
          temperature_2m: [2, 3, 5, 6],
          uv_index: [0, 0, 1, 2],
          visibility: [8000, 8500, 9000, 9500],
        },
      }),
    );
    const fc = await getForecast(52.52, 13.41, undefined, "Europe/Berlin");
    expect(fc.current.uvIndex).toBe(0); // 02 absent → fallback index 0
    expect(fc.current.visibility).toBe(8000);
    assertForecastFinite(fc);
  });

  it("DST 'fall-back' DUPLICATE hour: two 02:00 entries → matches the FIRST occurrence", async () => {
    // Europe/Berlin fall-back: 03:00 → 02:00, so 02:00 local repeats. findIndex
    // returns the FIRST match — deterministic, finite, no throw.
    stubOnce(
      baseForecast({
        timezone: "Europe/Berlin",
        current: { time: "2026-10-25T02:00", temperature_2m: 7, is_day: 0 },
        hourly: {
          time: ["2026-10-25T01:00", "2026-10-25T02:00", "2026-10-25T02:00", "2026-10-25T03:00"],
          temperature_2m: [8, 7, 6, 5],
          uv_index: [0, 11, 22, 33], // first 02:00 → uv 11, NOT the duplicate's 22
          visibility: [1, 2, 3, 4],
        },
      }),
    );
    const fc = await getForecast(52.52, 13.41, undefined, "Europe/Berlin");
    expect(fc.current.uvIndex).toBe(11); // first occurrence wins
    expect(fc.current.visibility).toBe(2);
  });

  it("EMPTY hourly.time array (passes shape guard) → empty hourly, current uv/vis = 0", async () => {
    stubOnce(
      baseForecast({
        current: { time: "2026-02-28T12:00", temperature_2m: 3, is_day: 1 },
        hourly: { time: [] }, // valid (Array) but empty
        daily: { time: ["2026-02-28", "2026-02-29"], temperature_2m_max: [4, 5], temperature_2m_min: [-1, 0] }, // leap day
      }),
    );
    const fc = await getForecast(-23.44, -46, undefined, "America/Sao_Paulo");
    expect(fc.hourly).toEqual([]);
    expect(fc.current.uvIndex).toBe(0);
    expect(fc.current.visibility).toBe(0);
    // leap-year Feb 29 maps cleanly as a daily date string
    expect(fc.daily[1].date).toBe("2026-02-29");
    assertForecastFinite(fc);
  });

  it("current.time present but UNMATCHED weird value (no exact hour) → index 0, finite", async () => {
    stubOnce(
      baseForecast({
        current: { time: "2026-06-21T99:00", temperature_2m: 11, is_day: 1 }, // impossible HH, no match
        hourly: { time: ["2026-06-21T00:00"], temperature_2m: [11], uv_index: [4], visibility: [9000] },
      }),
    );
    const fc = await getForecast(23.44, 90, undefined, "Asia/Dhaka");
    // "2026-06-21T99" won't match the grid → index 0 → uv 4, vis 9000.
    expect(fc.current.uvIndex).toBe(4);
    expect(fc.current.visibility).toBe(9000);
    assertForecastFinite(fc);
  });
});

/* ========================================================================== *
 *  3. assertForecastShape — rejects malformed bodies (clear error, not deep   *
 *     opaque TypeError). Reached via getForecast (backend unset → rethrows).   *
 * ========================================================================== */

describe("assertForecastShape: malformed bodies surface 'malformed_forecast'", () => {
  const malformed: Array<[string, unknown]> = [
    ["null body", null],
    ["a JSON array (not an object with current/hourly)", [1, 2, 3]],
    ["missing current", { latitude: 0, longitude: 0, hourly: { time: [] } }],
    ["current is null", { current: null, hourly: { time: [] } }],
    ["current is a string", { current: "x", hourly: { time: [] } }],
    ["missing hourly", { current: {} }],
    ["hourly is null", { current: {}, hourly: null }],
    ["hourly.time is not an array", { current: {}, hourly: { time: "2026-06-21T12:00" } }],
    ["hourly.time missing", { current: {}, hourly: {} }],
  ];

  for (const [label, body] of malformed) {
    it(`rejects: ${label}`, async () => {
      stubOnce(body);
      // backend unset → the assertion error is rethrown verbatim.
      await expect(getForecast(0, 0)).rejects.toThrow("malformed_forecast");
    });
  }

  it("a bare-number JSON body (200-with-garbage) also throws malformed, not a crash", async () => {
    stubOnce(42);
    await expect(getForecast(0, 0)).rejects.toThrow("malformed_forecast");
  });

  it("ACCEPTS a body whose hourly.time is a (possibly empty) array even with NO daily key — guard is permissive by design", async () => {
    // assertForecastShape only guarantees current + hourly.time. This documents
    // that the guard PASSES here; whether the *mapper* then survives a missing
    // `daily` is the separate WEAKNESS test below.
    stubOnce({ latitude: 0, longitude: 0, timezone: "UTC", current: { time: "2026-06-21T00:00" }, hourly: { time: [] }, daily: { time: [] } });
    const fc = await getForecast(0, 0);
    expect(fc.hourly).toEqual([]);
    expect(fc.daily).toEqual([]);
  });
});

/* ========================================================================== *
 *  4. getJSON — 429 backoff-retry resilience (drive timers with fake clock)   *
 * ========================================================================== */

describe("getJSON resilience: 429 backoff retries then succeeds / surfaces", () => {
  it("429 → 429 → 200: retries and finally RESOLVES with the mapped body", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes(null, { status: 429 }))
      .mockResolvedValueOnce(jsonRes(null, { status: 429 }))
      .mockResolvedValueOnce(
        jsonRes([{ latitude: 1, longitude: 2, current: { temperature_2m: 9, weather_code: 0, is_day: 1 } }]),
      );
    vi.stubGlobal("fetch", fetchMock);

    const p = getCurrentForCoords([1.87], [-157.4]); // Kiritimati
    await vi.runAllTimersAsync();
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(out).toEqual([{ temperature: 9, weatherCode: 0, isDay: true }]);
  });

  it("persistent 429 (4 attempts: initial + MAX_RETRIES) finally SURFACES as 'Request failed (429)'", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const p = getDailyForCoords([89], [0]);
    const assertion = expect(p).rejects.toThrow("Request failed (429)");
    await vi.runAllTimersAsync();
    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(4); // 1 + MAX_RETRIES(3)
  });

  it("503 then 200: a transient upstream 5xx self-heals (server-side proxy passes status through)", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes(null, { status: 503 }))
      .mockResolvedValueOnce(
        jsonRes([{ latitude: -89, longitude: 0, current: { temperature_2m: -55, weather_code: 71, is_day: 0 } }]),
      );
    vi.stubGlobal("fetch", fetchMock);
    const p = getCurrentForCoords([-89], [0]); // South Pole
    await vi.runAllTimersAsync();
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out[0].temperature).toBe(-55);
  });

  it("non-retryable 404 surfaces IMMEDIATELY with no retry", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getCurrentForCoords([0], [180])).rejects.toThrow("Request failed (404)");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("honors a numeric Retry-After header before the retry fires", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes(null, { status: 429, headers: { "retry-after": "3" } }))
      .mockResolvedValueOnce(
        jsonRes([{ latitude: 0, longitude: 0, current: { temperature_2m: 1, weather_code: 0, is_day: 1 } }]),
      );
    vi.stubGlobal("fetch", fetchMock);

    const p = getCurrentForCoords([0], [0]);
    await vi.advanceTimersByTimeAsync(2900); // not yet 3s
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200); // cross 3s
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out[0].temperature).toBe(1);
  });

  it("honors a Retry-After HTTP date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-21T07:27:57Z"));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonRes(null, { status: 429, headers: { "retry-after": "Wed, 21 Oct 2026 07:28:00 GMT" } }))
      .mockResolvedValueOnce(
        jsonRes([{ latitude: 0, longitude: 0, current: { temperature_2m: 2, weather_code: 0, is_day: 1 } }]),
      );
    vi.stubGlobal("fetch", fetchMock);
    const p = getCurrentForCoords([0], [0]);
    await vi.advanceTimersByTimeAsync(2900);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out[0].temperature).toBe(2);
  });

  it("a network blip (rejected fetch) is retried, then succeeds", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("network down"))
      .mockResolvedValueOnce(
        jsonRes([{ latitude: 0, longitude: 0, current: { temperature_2m: 7, weather_code: 2, is_day: 1 } }]),
      );
    vi.stubGlobal("fetch", fetchMock);
    const p = getCurrentForCoords([0], [0]);
    await vi.runAllTimersAsync();
    const out = await p;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out[0].temperature).toBe(7);
  });

  it("a persistent network failure surfaces the underlying error after MAX_RETRIES", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("ECONNRESET"));
    vi.stubGlobal("fetch", fetchMock);
    const p = getCurrentForCoords([0], [0]);
    const assertion = expect(p).rejects.toThrow("ECONNRESET");
    await vi.runAllTimersAsync();
    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(4); // 1 + MAX_RETRIES
  });

  it("aborting mid-backoff rejects with an AbortError (and stops retrying)", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(jsonRes(null, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    const ac = new AbortController();
    const p = getCurrentForCoords([0], [0], ac.signal);
    const assertion = expect(p).rejects.toMatchObject({ name: "AbortError" });
    ac.abort();
    await vi.runAllTimersAsync();
    await assertion;
  });
});

/* ========================================================================== *
 *  5. CROSS-PATH invariants: getCurrentForCoords vs getBriefsForCoords        *
 *     agree on current.* coercion; index alignment holds across mappers.      *
 * ========================================================================== */

describe("cross-path invariants across the multi-coord mappers", () => {
  it("mapPointNow and mapBrief coerce the SAME current.* fields identically", async () => {
    const current = { temperature_2m: "19.5", weather_code: "61", is_day: "1" };
    // getCurrentForCoords → mapPointNow
    stubOnce([{ latitude: 0, longitude: 0, current }]);
    const now = await getCurrentForCoords([0], [0]);
    vi.unstubAllGlobals();
    // getBriefsForCoords → mapBrief (same current.* fields)
    stubOnce([{ timezone: "UTC", current, daily: {} }]);
    const brief = await getBriefsForCoords([0], [0]);

    expect(now[0].temperature).toBe(19.5);
    expect(now[0].weatherCode).toBe(61);
    expect(now[0].isDay).toBe(true);
    // Cross-check: the shared `num`/is_day logic yields the same primitives.
    expect(brief[0].temperature).toBe(now[0].temperature);
    expect(brief[0].weatherCode).toBe(now[0].weatherCode);
    expect(brief[0].isDay).toBe(now[0].isDay);
  });

  it("index alignment is preserved: Nth response element → Nth output element", async () => {
    // Five ragged elements; assert each output index maps to its source temp.
    const temps = [-40, 0, 14.5, 31, 45];
    stubOnce(temps.map((t, i) => ({ latitude: i, longitude: i * 36 - 180, current: { temperature_2m: t, is_day: i % 2 } })));
    const now = await getCurrentForCoords([0, 1, 2, 3, 4], [-180, -90, 0, 90, 180]);
    expect(now.map((p) => p.temperature)).toEqual(temps);
    now.forEach((p, i) => expect(p.isDay).toBe(i % 2 === 1));
  });

  it("getCurrentForCoords wraps a single-object response (one coord) into a one-element array", async () => {
    stubOnce({ latitude: 0, longitude: 180, current: { temperature_2m: 12, weather_code: 1, is_day: 1 } });
    const now = await getCurrentForCoords([0], [180]);
    expect(now).toHaveLength(1);
    expect(now[0].temperature).toBe(12);
  });
});

/* ========================================================================== *
 *  6. FORMER WEAKNESSES — now FIXED. These document defects that have since    *
 *     been repaired; each now asserts the correct, resilient behavior.         *
 * ========================================================================== */

describe("former weaknesses (now fixed) — resilient degradation, no crash", () => {
  /**
   * FORMER WEAKNESS #1 — getForecast used to THROW an opaque TypeError when
   * `daily` was missing.
   *
   * assertForecastShape (open-meteo.ts) validates ONLY `current` + `hourly.time`
   * — it never checks `daily`. The single-coord mapper now reads `d.daily?.time`
   * throughout (open-meteo.ts), so a 200 body that is otherwise valid but omits
   * `daily` passes the guard and degrades to `daily: []` instead of crashing deep
   * in the mapper. (The brief/grid mappers already used `d.daily?.`; this path
   * now matches them.)
   */
  it("missing `daily` slips past assertForecastShape but the mapper degrades to daily:[]", async () => {
    stubOnce({
      latitude: 0,
      longitude: 0,
      timezone: "UTC",
      current: { time: "2026-06-21T12:00", temperature_2m: 10, is_day: 1 },
      hourly: { time: ["2026-06-21T12:00"], temperature_2m: [10], uv_index: [5], visibility: [10000] },
      // daily intentionally OMITTED — guard does not require it; mapper tolerates it.
    });
    const fc = await getForecast(0, 0);
    expect(fc.daily).toEqual([]); // resilient: no daily → empty days, no throw
    assertForecastFinite(fc);
  });

  /**
   * FORMER WEAKNESS #2 — same root cause via `daily: null`. assertForecastShape
   * passes (it only checks current + hourly.time); the mapper's `d.daily?.time`
   * now treats null daily as "no days" instead of dereferencing through null.
   */
  it("`daily: null` also degrades to daily:[] in the single-coord forecast mapper", async () => {
    stubOnce({
      latitude: 52.52,
      longitude: 13.41,
      timezone: "Europe/Berlin",
      current: { time: "2026-06-21T12:00", temperature_2m: 20, is_day: 1 },
      hourly: { time: ["2026-06-21T12:00"], temperature_2m: [20] },
      daily: null,
    });
    const fc = await getForecast(52.52, 13.41, undefined, "Europe/Berlin");
    expect(fc.daily).toEqual([]); // resilient behavior, no crash
    assertForecastFinite(fc);
  });

  /**
   * FORMER WEAKNESS #3 — mapBrief used to emit `timezone: undefined` (NOT a
   * string) when the upstream element carried no `timezone`. CurrentBrief.timezone
   * is typed `string` and drives each card's live local clock. mapBrief now applies
   * `d.timezone ?? ""` (open-meteo.ts), like the `?.` guards on every numeric field,
   * so a missing zone is the empty STRING — a downstream
   * `new Intl.DateTimeFormat(undefined, { timeZone: "" })` throws and the clock shows
   * its "—" placeholder rather than silently selecting the viewer's zone.
   */
  it("mapBrief keeps `timezone` a string ('' for a missing zone), never undefined", async () => {
    stubOnce({ current: { temperature_2m: 10, is_day: 1 } }); // no timezone key
    const b = await getCurrentBrief(0, 0);
    expect(typeof b.timezone).toBe("string");
    expect(b.timezone).toBe(""); // missing zone → empty string, not undefined
  });

  /**
   * FORMER WEAKNESS #4 — getForecast used to crash with an opaque TypeError when
   * `current` existed (so assertForecastShape passed) but `current.time` was
   * MISSING. The mapper calls `nearestHourIndex(d.hourly.time, c.time)` with the
   * raw `c.time` (undefined here). nearestHourIndex now guards its `target` arg
   * (`if (!times?.length || !target) return 0`, open-meteo.ts), so a missing
   * current.time degrades to the hour-0 fallback (current uv/visibility read from
   * index 0) instead of throwing on `target.slice(...)`.
   */
  it("missing `current.time` degrades to the hour-0 fallback (nearestHourIndex guards target)", async () => {
    stubOnce({
      latitude: 23.44,
      longitude: 90,
      timezone: "Asia/Dhaka",
      current: { temperature_2m: 11, is_day: 1 }, // NO `time` key
      hourly: { time: ["2026-06-21T00:00"], temperature_2m: [11], uv_index: [4], visibility: [9000] },
      daily: { time: ["2026-06-21"], temperature_2m_max: [33], temperature_2m_min: [27] },
    });
    const fc = await getForecast(23.44, 90, undefined, "Asia/Dhaka");
    expect(fc.current.uvIndex).toBe(4); // degraded to index 0, no crash
    expect(fc.current.visibility).toBe(9000);
    assertForecastFinite(fc);
  });
});
