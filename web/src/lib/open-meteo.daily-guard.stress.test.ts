import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getForecast,
  getCurrentBrief,
  getBriefsForCoords,
  getDailyForCoords,
  getCurrentAndDailyForCoords,
} from "@/lib/open-meteo";
import type { Forecast } from "@/lib/types";

/**
 * ADVERSARIAL VERIFICATION — getForecast's `daily` handling (now consistent).
 *
 * PREVIOUSLY-REPORTED WEAKNESS (now FIXED):
 *   assertForecastShape (open-meteo.ts:155-168) validates ONLY `current` (object)
 *   and `hourly.time` (array). It NEVER inspects `daily` — and it still doesn't.
 *   The fix lives in the single-coordinate forecast mapper, which now uses
 *   optional chaining throughout (open-meteo.ts:240):
 *       const days = (d.daily?.time as string[]) ?? [];
 *   plus `d.daily?.weather_code?.[i]`, `d.daily?.temperature_2m_max?.[i]`, … on
 *   every per-day field. So when `d.daily` is omitted / null / undefined the
 *   access short-circuits to undefined → `?? []` → daily: [], instead of throwing
 *   the opaque "Cannot read properties of {null|undefined} (reading 'time')".
 *
 * The SIBLING mappers that consume the SAME RawForecast shape always used optional
 * chaining and degrade gracefully on an absent `daily`:
 *   - mapBrief   (line 293-296): `num(d.daily?.uv_index_max?.[0])`
 *   - mapDaily   (line 469):     `(d.daily?.time as string[]) ?? []`
 * getForecast now matches them — a daily-less body is a SHAPE THE CODEBASE TREATS
 * AS VALID EVERYWHERE, so the prior inconsistency is resolved.
 *
 * This file proves the symmetry with CROSS-PATH validation: feed ONE identical
 * daily-less body to (a) the brief path, (b) the daily-batch path, (c) the
 * combined current+daily path AND (d) getForecast — all four now resolve cleanly
 * with daily defaulting to [].
 *
 * NO network: global.fetch is stubbed with vi.stubGlobal everywhere.
 * Location diversity is threaded through: poles (±89), Arctic/Antarctic circles
 * (±66.5), equator/prime-meridian (0/0), tropics (±23.44), the dateline (±180,
 * 179.9), DST zones (Europe/Berlin, America/New_York), fixed offsets (UTC,
 * Etc/GMT+12, Etc/GMT-14) and the :45 oddball (Pacific/Chatham), seasons inverted
 * across hemispheres, with solstice / equinox / leap-day timestamps.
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

/** Stub fetch to always return `body` (status 200); capture the request urls. */
function stubBody(body: unknown) {
  const calls: string[] = [];
  const fn = vi.fn(async (input: string | URL | Request) => {
    calls.push(String(input));
    return jsonRes(body);
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

/** A current+hourly block that PASSES assertForecastShape (object + time array). */
function validCurrentHourly(over: Record<string, unknown> = {}) {
  return {
    current: { time: "2026-06-21T12:00", temperature_2m: 10, is_day: 1, ...((over.current as object) ?? {}) },
    hourly: {
      time: ["2026-06-21T11:00", "2026-06-21T12:00", "2026-06-21T13:00"],
      temperature_2m: [9, 10, 11],
      uv_index: [4, 5, 6],
      visibility: [20000, 24000, 30000],
      ...((over.hourly as object) ?? {}),
    },
  };
}

/** No NaN / Infinity / undefined leaked into a mapped Forecast. */
function assertForecastClean(fc: Forecast): void {
  const walk = (v: unknown, path: string): void => {
    if (v === null) return;
    if (typeof v === "number") {
      expect(Number.isFinite(v), `${path}=${v} non-finite`).toBe(true);
      return;
    }
    if (typeof v === "string" || typeof v === "boolean") return;
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
    if (typeof v === "object") {
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        expect(x, `${path}.${k} undefined`).not.toBeUndefined();
        walk(x, `${path}.${k}`);
      }
    }
  };
  walk(fc.current, "current");
  fc.hourly.forEach((h, i) => walk(h, `hourly[${i}]`));
  fc.daily.forEach((d, i) => walk(d, `daily[${i}]`));
}

/* The daily-less shapes the report cites. Per the mapper's optional chaining,
 * every one of these now maps to daily: [] (no throw) across all paths. */
const DAILY_LESS: Array<[string, (ch: object) => Record<string, unknown>]> = [
  ["daily OMITTED", (ch) => ({ ...ch })],
  ["daily: null", (ch) => ({ ...ch, daily: null })],
  ["daily: undefined (explicit)", (ch) => ({ ...ch, daily: undefined })],
];

/* Extreme + tricky coordinates / zones, seasons deliberately inverted. */
const PLACES = [
  { name: "North Pole (solstice)", lat: 89, lon: 0, tz: "UTC" },
  { name: "South Pole (Dec solstice)", lat: -89, lon: 0, tz: "UTC" },
  { name: "Arctic Circle", lat: 66.5, lon: 25, tz: "Europe/Helsinki" },
  { name: "Antarctic Circle", lat: -66.5, lon: 140, tz: "Antarctica/DumontDUrville" },
  { name: "Equator/Prime-Meridian (equinox)", lat: 0, lon: 0, tz: "Etc/GMT" },
  { name: "Tropic of Cancer", lat: 23.44, lon: 90, tz: "Asia/Dhaka" },
  { name: "Tropic of Capricorn (S-hemi summer)", lat: -23.44, lon: -46, tz: "America/Sao_Paulo" },
  { name: "Berlin DST", lat: 52.52, lon: 13.41, tz: "Europe/Berlin" },
  { name: "New York DST", lat: 40.71, lon: -74.0, tz: "America/New_York" },
  { name: "Dateline +180", lat: 0, lon: 180, tz: "Etc/GMT-12" },
  { name: "Dateline -180", lat: 0, lon: -180, tz: "Etc/GMT+12" },
  { name: "Near-dateline 179.9", lat: -16.5, lon: 179.9, tz: "Pacific/Fiji" },
  { name: "Chatham +12:45", lat: -44.0, lon: -176.5, tz: "Pacific/Chatham" },
  { name: "Etc/GMT-14 max-offset", lat: 0, lon: 170, tz: "Etc/GMT-14" },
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
 *  1. POSITIVE CONTROL — a body WITH daily maps cleanly (proves the rest of   *
 *     the mapper is fine and isolates `daily` as the sole crash cause).        *
 * ========================================================================== */

describe("control: a forecast WITH a daily block maps to a populated daily array", () => {
  it("resolves daily across every extreme coordinate (seasons inverted)", async () => {
    for (const p of PLACES) {
      stubBody({
        latitude: p.lat,
        longitude: p.lon,
        timezone: p.tz,
        ...validCurrentHourly({ current: { temperature_2m: p.lat < 0 ? 28 : -12 } }),
        daily: {
          time: ["2026-06-21", "2026-06-22"],
          temperature_2m_max: [p.lat < 0 ? 30 : -5, 31],
          temperature_2m_min: [p.lat < 0 ? 22 : -15, 23],
          weather_code: [3, 61],
          sunrise: ["2026-06-21T04:00", "2026-06-22T04:01"],
          sunset: ["2026-06-21T21:00", "2026-06-22T21:01"],
        },
      });
      const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
      expect(fc.daily, p.name).toHaveLength(2);
      expect(fc.daily[0].date, p.name).toBe("2026-06-21");
      assertForecastClean(fc);
      vi.unstubAllGlobals();
    }
  });

  it("empty daily.time array (key present) → empty daily, no crash", async () => {
    // One of several daily-shapes the mapper now survives without a populated
    // array: `daily` is an object AND `.time` is an empty array → daily: [].
    stubBody({
      latitude: -23.44,
      longitude: -46,
      timezone: "America/Sao_Paulo",
      ...validCurrentHourly(),
      daily: { time: [] },
    });
    const fc = await getForecast(-23.44, -46, undefined, "America/Sao_Paulo");
    expect(fc.daily).toEqual([]);
    assertForecastClean(fc);
  });
});

/* ========================================================================== *
 *  2. CROSS-PATH PROOF — the SAME daily-less body is consumed WITHOUT error by  *
 *     every sibling mapper (mapBrief / mapDaily / combined). This is the         *
 *     load-bearing evidence the input is "valid": the codebase handles it        *
 *     consistently across paths — and (section 4) getForecast now too.           *
 * ========================================================================== */

describe("cross-path: sibling mappers degrade gracefully on a daily-less body", () => {
  for (const [label, build] of DAILY_LESS) {
    it(`getCurrentBrief tolerates ${label} → daily-derived fields default to 0`, async () => {
      const body = {
        latitude: 0,
        longitude: 0,
        timezone: "Etc/GMT",
        ...build(validCurrentHourly({ current: { temperature_2m: 17 } })),
      };
      stubBody(body);
      const b = await getCurrentBrief(0, 0);
      expect(b.temperature).toBe(17);
      // d.daily?.…?.[0] short-circuits to undefined → num → 0
      expect(b.tempMax).toBe(0);
      expect(b.tempMin).toBe(0);
      expect(b.uvIndexMax).toBe(0);
      expect(b.precipProbMax).toBe(0);
      expect(Number.isFinite(b.tempMax)).toBe(true);
    });

    it(`getDailyForCoords tolerates ${label} → [] for that element (Chatham :45 zone)`, async () => {
      // mapDaily uses (d.daily?.time ?? []) — the CORRECT guard getForecast lacks.
      const body = [
        { latitude: -44.0, longitude: -176.5, timezone: "Pacific/Chatham", ...build({}) },
      ];
      stubBody(body);
      const out = await getDailyForCoords([-44.0], [-176.5]);
      expect(out).toHaveLength(1);
      expect(out[0]).toEqual([]); // no daily → empty per-day series, no throw
    });

    it(`getCurrentAndDailyForCoords tolerates ${label} → now populated, daily empty`, async () => {
      const body = [
        {
          latitude: 89,
          longitude: 0,
          timezone: "UTC",
          current: { temperature_2m: -30, weather_code: 71, is_day: 0 },
          ...(build({}).daily !== undefined ? { daily: build({}).daily } : {}),
        },
      ];
      stubBody(body);
      const { now, daily } = await getCurrentAndDailyForCoords([89], [0]);
      expect(now[0].temperature).toBe(-30);
      expect(daily[0]).toEqual([]);
    });
  }

  it("getBriefsForCoords: a RAGGED multi-coord array (some elements daily-less) stays finite end-to-end", async () => {
    stubBody([
      {
        timezone: "Europe/Berlin",
        current: { temperature_2m: 18, is_day: 1 },
        daily: { temperature_2m_max: [21], temperature_2m_min: [11], uv_index_max: [6], precipitation_probability_max: [5] },
      },
      { timezone: "America/New_York", current: { temperature_2m: 26, is_day: 1 } }, // daily omitted
      { timezone: "Pacific/Chatham", current: { temperature_2m: 14, is_day: 0 }, daily: null }, // daily null
    ]);
    const out = await getBriefsForCoords([52.52, 40.71, -44.0], [13.41, -74.0, -176.5]);
    expect(out).toHaveLength(3);
    expect(out[0].tempMax).toBe(21);
    expect(out[1].tempMax).toBe(0); // omitted daily → 0, NOT a crash
    expect(out[2].tempMax).toBe(0); // null daily   → 0, NOT a crash
    out.forEach((b) => expect(Number.isFinite(b.tempMax)).toBe(true));
  });
});

/* ========================================================================== *
 *  3. INVARIANT — getForecast and getCurrentBrief consume an IDENTICAL body;   *
 *     for the WITH-daily case they AGREE on the day-0 max/min. This pins the    *
 *     two code paths to the same source body so the divergence in section 4     *
 *     (one crashes, one doesn't) is provably about `daily` handling alone.      *
 * ========================================================================== */

describe("invariant: forecast.daily[0] and brief.tempMax/Min agree on the SAME body (with daily)", () => {
  it("day-0 max/min round-trip identically through both mappers", async () => {
    const body = {
      latitude: 0,
      longitude: 180,
      timezone: "Etc/GMT-12",
      ...validCurrentHourly(),
      daily: {
        time: ["2026-03-20"], // equinox
        temperature_2m_max: [27.5],
        temperature_2m_min: [18.25],
        uv_index_max: [11],
        precipitation_probability_max: [40],
      },
    };
    stubBody(body);
    const fc = await getForecast(0, 180, undefined, "Etc/GMT-12");
    vi.unstubAllGlobals();
    stubBody(body);
    const b = await getCurrentBrief(0, 180);

    expect(fc.daily[0].tempMax).toBe(27.5);
    expect(fc.daily[0].tempMin).toBe(18.25);
    // The brief reads daily[0] of the very same body — they MUST agree.
    expect(b.tempMax).toBe(fc.daily[0].tempMax);
    expect(b.tempMin).toBe(fc.daily[0].tempMin);
    expect(b.uvIndexMax).toBe(fc.daily[0].uvIndexMax);
  });
});

/* ========================================================================== *
 *  4. FIXED BEHAVIOR — getForecast now degrades gracefully on the daily-less    *
 *     body that every sibling mapper above already handled. The mapper uses      *
 *     `d.daily?.time ?? []` (and `d.daily?.` on every field), so an omitted /    *
 *     null / undefined `daily` resolves with daily: [] instead of throwing.      *
 *     assertForecastShape is unchanged (still only current + hourly.time); the   *
 *     resilience lives in the mapper's optional chaining.                        *
 * ========================================================================== */

describe("FIXED: getForecast degrades gracefully (daily: []) on a daily-less body", () => {
  // lat=0/lon=0 UTC, daily OMITTED — the report's first cited trigger.
  it("omitted `daily` slips past assertForecastShape, then `d.daily?.time` degrades to daily:[] (lat=0/lon=0)", async () => {
    stubBody({
      latitude: 0,
      longitude: 0,
      timezone: "UTC",
      ...validCurrentHourly(),
      // daily intentionally OMITTED — assertForecastShape never requires it.
    });
    // FIXED: `d.daily?.time ?? []` short-circuits on the absent `daily` → resolves
    // with daily: [] (matching the sibling mappers), instead of throwing.
    const fc = await getForecast(0, 0);
    expect(fc.daily).toEqual([]); // the resilient behavior the fix now provides
  });

  // Berlin 52.52/13.41 with daily: null — the report's second cited trigger.
  it("`daily: null` also degrades gracefully in the single-coord mapper (Berlin 52.52/13.41, DST)", async () => {
    stubBody({
      latitude: 52.52,
      longitude: 13.41,
      timezone: "Europe/Berlin",
      ...validCurrentHourly(),
      daily: null,
    });
    const fc = await getForecast(52.52, 13.41, undefined, "Europe/Berlin");
    expect(fc.daily).toEqual([]);
  });

  // Extra coordinate diversity for the same case: dateline -180 fixed offset.
  it("`daily: undefined` degrades too (dateline -180, Etc/GMT+12)", async () => {
    stubBody({
      latitude: 0,
      longitude: -180,
      timezone: "Etc/GMT+12",
      ...validCurrentHourly(),
      daily: undefined,
    });
    const fc = await getForecast(0, -180, undefined, "Etc/GMT+12");
    expect(fc.daily).toEqual([]);
  });
});

/* ========================================================================== *
 *  5. A DAY WITHOUT TEMPERATURES — dropped, not zero-filled (15.09.2026).       *
 *     num(null) is 0, so the unfilled last day of a 16-day run showed as a       *
 *     sunny "0° / 0°" tile at the end of the Bali two-week strip. A day needs    *
 *     BOTH a max and a min; a genuine 0 °C day must survive untouched.           *
 * ========================================================================== */

describe("a forecast day without temperatures is dropped, a real 0 °C day is kept", () => {
  it("keeps the 0 °C day, drops the unfilled last day (Bali -8.4/115.2)", async () => {
    stubBody({
      latitude: -8.4,
      longitude: 115.2,
      timezone: "Asia/Makassar",
      ...validCurrentHourly(),
      daily: {
        time: ["2026-09-28", "2026-09-29", "2026-09-30"],
        temperature_2m_max: [29, 0, null],
        temperature_2m_min: [20, 0, null],
        weather_code: [3, 0, null],
        precipitation_probability_max: [21, 15, null],
      },
    });
    const fc = await getForecast(-8.4, 115.2, undefined, "Asia/Makassar");
    expect(fc.daily.map((x) => x.date)).toEqual(["2026-09-28", "2026-09-29"]);
    expect(fc.daily[1].tempMax).toBe(0);
    expect(fc.daily[1].tempMin).toBe(0);
    assertForecastClean(fc);
  });

  it("a day with only one of the two temperatures is not a forecast day either", async () => {
    stubBody({
      latitude: 52.52,
      longitude: 13.41,
      timezone: "Europe/Berlin",
      ...validCurrentHourly(),
      daily: {
        time: ["2026-09-15", "2026-09-16"],
        temperature_2m_max: [22, 19],
        temperature_2m_min: [12, null],
      },
    });
    const fc = await getForecast(52.52, 13.41, undefined, "Europe/Berlin");
    expect(fc.daily.map((x) => x.date)).toEqual(["2026-09-15"]);
  });
});
