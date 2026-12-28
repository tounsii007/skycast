import { afterEach, describe, expect, it, vi } from "vitest";
import { getHistory, historyTrends, mapHistory, windRose, type History } from "./history";

// Complex, multi-location stress tests for the weather-history layer. We exercise
// the mapper + trend math against several real-world locations (Arctic, desert,
// equatorial, deep-southern, dateline, polar) and adversarial Open-Meteo payloads
// (ragged / NaN-padded / short / empty), then assert the derived trends obey
// their invariants regardless of where on Earth the data comes from.

/** Build an Open-Meteo daily history payload from per-day series (any length).
 *  Missing series are omitted so we can also test ragged/partial upstreams. */
function payload(opts: {
  lat: number;
  lon: number;
  timezone: string;
  startDate: string; // YYYY-MM-DD of the oldest day
  tMax?: Array<number | null>;
  tMin?: Array<number | null>;
  tMean?: Array<number | null>;
  precip?: Array<number | null>;
  windMax?: Array<number | null>;
  gust?: Array<number | null>;
  code?: Array<number | null>;
  sunshineSec?: Array<number | null>;
  windDir?: Array<number | null>;
}) {
  const n = opts.tMax?.length ?? opts.tMean?.length ?? 0;
  const time: string[] = [];
  const base = new Date(`${opts.startDate}T00:00:00Z`).getTime();
  for (let i = 0; i < n; i++) time.push(new Date(base + i * 86_400_000).toISOString().slice(0, 10));
  const daily: Record<string, Array<number | string | null>> = { time };
  if (opts.code) daily.weather_code = opts.code;
  if (opts.tMax) daily.temperature_2m_max = opts.tMax;
  if (opts.tMin) daily.temperature_2m_min = opts.tMin;
  if (opts.tMean) daily.temperature_2m_mean = opts.tMean;
  if (opts.precip) daily.precipitation_sum = opts.precip;
  if (opts.windMax) daily.wind_speed_10m_max = opts.windMax;
  if (opts.gust) daily.wind_gusts_10m_max = opts.gust;
  if (opts.sunshineSec) daily.sunshine_duration = opts.sunshineSec;
  if (opts.windDir) daily.wind_direction_10m_dominant = opts.windDir;
  return { latitude: opts.lat, longitude: opts.lon, timezone: opts.timezone, daily };
}

/** A deterministic ramp series of length n from `start` stepping by `step`. */
const ramp = (n: number, start: number, step: number) =>
  Array.from({ length: n }, (_, i) => Math.round((start + i * step) * 10) / 10);

// Five very different places, plus a dateline point — used across the suite.
const PLACES = [
  { name: "Reykjavik", lat: 64.15, lon: -21.94, tz: "Atlantic/Reykjavik", base: 6, amp: 1.2 },
  { name: "Dubai", lat: 25.2, lon: 55.27, tz: "Asia/Dubai", base: 40, amp: 0.8 },
  { name: "Singapore", lat: 1.35, lon: 103.82, tz: "Asia/Singapore", base: 31, amp: 0.4 },
  { name: "Ushuaia", lat: -54.8, lon: -68.3, tz: "America/Argentina/Ushuaia", base: 2, amp: 1.5 },
  { name: "Fiji (dateline)", lat: -18.14, lon: 178.44, tz: "Pacific/Fiji", base: 28, amp: 0.6 },
  { name: "Svalbard (polar)", lat: 78.22, lon: 15.65, tz: "Arctic/Longyearbyen", base: -8, amp: 2 },
];

describe("mapHistory — structure & robustness across locations", () => {
  it("maps a full 30-day series for every place, echoing coords + timezone", () => {
    for (const p of PLACES) {
      const tMean = ramp(30, p.base, 0.1);
      const h = mapHistory(
        payload({
          lat: p.lat,
          lon: p.lon,
          timezone: p.tz,
          startDate: "2026-05-01",
          tMax: tMean.map((t) => t + p.amp),
          tMin: tMean.map((t) => t - p.amp),
          tMean,
          precip: ramp(30, 0, 0),
          windMax: ramp(30, 10, 0.2),
          gust: ramp(30, 16, 0.3),
          code: ramp(30, 1, 0),
          sunshineSec: ramp(30, 18000, 0), // 5h
          windDir: ramp(30, 200, 0),
        }),
      );
      expect(h.latitude).toBeCloseTo(p.lat, 2);
      expect(h.longitude).toBeCloseTo(p.lon, 2);
      expect(h.timezone).toBe(p.tz);
      expect(h.days).toHaveLength(30);
      // chronological + minute-free local dates
      expect(h.days[0].date).toBe("2026-05-01");
      expect(h.days.every((d, i) => i === 0 || d.date > h.days[i - 1].date)).toBe(true);
      // sunshine seconds → hours
      expect(h.days[0].sunshineHours).toBe(5);
      // max >= mean >= min always holds for our fixture
      expect(h.days.every((d) => d.tempMax !== null && d.tempMean !== null && d.tempMin !== null && d.tempMax >= d.tempMean && d.tempMean >= d.tempMin)).toBe(true);
    }
  });

  it('drops no-data days (null / NaN) — the "14–30 depending on availability" promise', () => {
    // 20 days, but 6 have no max temp (ocean/gap) → only 14 survive.
    const tMax: Array<number | null> = ramp(20, 10, 0.5);
    [3, 4, 11, 12, 18, 19].forEach((i) => (tMax[i] = i % 2 ? null : NaN));
    const h = mapHistory(
      payload({ lat: 0, lon: -160, timezone: "Pacific/Honolulu", startDate: "2026-04-01", tMax }),
    );
    expect(h.days).toHaveLength(14);
    expect(h.days.every((d) => Number.isFinite(d.tempMax))).toBe(true);
  });

  it("keeps missing values distinct from measured zeros", () => {
    // Only tMax present; every other field absent.
    const h = mapHistory(payload({ lat: 89.9, lon: 179.9, timezone: "UTC", startDate: "2026-01-01", tMax: ramp(15, -20, 0.3) }));
    expect(h.days).toHaveLength(15);
    expect(h.days[0]).toMatchObject({ windMax: null, precipitationSum: null, sunshineHours: null, tempMin: null, weatherCode: null });
    expect(historyTrends(h)).toMatchObject({ meanTemp: null, totalPrecip: null, totalSunshine: null, coldest: null });
  });

  it("keeps rain measurements when the daily maximum is unavailable", () => {
    const h = mapHistory(payload({ lat: 52.5, lon: 13.4, timezone: "Europe/Berlin", startDate: "2026-03-01", tMax: [null, 12], precip: [7, 0] }));
    expect(h.days).toHaveLength(2);
    expect(historyTrends(h)).toMatchObject({ totalPrecip: 7, wettest: { tempMax: null, precipitationSum: 7 }, warmest: { tempMax: 12 } });
  });

  it("excludes missing samples from aggregates, wind directions and adjacent-day changes", () => {
    const h = mapHistory(payload({
      lat: 52.5, lon: 13.4, timezone: "Europe/Berlin", startDate: "2026-03-01",
      tMax: [20, 20, null, 18], tMean: [15, null, null, 10], tMin: [10, null, null, 5],
      windMax: [15, 15, null, 15], windDir: [0, null, null, 90], precip: [0, null, null, 2],
    }));
    expect(h.days[0].precipitationSum).toBe(0);
    expect(historyTrends(h)).toMatchObject({ meanTemp: 12.5, totalPrecip: 2, tempDeltas: [null, null], biggestTempJump: null, coldest: { tempMin: 5 } });
    const rose = windRose(h);
    expect(rose[0].freq).toBe(1);
    expect(rose[4].freq).toBe(1);
  });

  it("handles empty / missing daily payloads", () => {
    expect(mapHistory({}).days).toEqual([]);
    expect(mapHistory({ latitude: 1, longitude: 2, daily: { time: [] } }).days).toEqual([]);
    expect(mapHistory({ daily: undefined }).timezone).toBe("UTC");
  });
});

describe("historyTrends — invariants across climates", () => {
  const build = (tMean: number[], windMax: number[], startDate = "2026-03-01", precip?: number[]): History =>
    mapHistory(
      payload({
        lat: 50,
        lon: 8,
        timezone: "Europe/Berlin",
        startDate,
        tMax: tMean.map((t) => t + 2),
        tMin: tMean.map((t) => t - 2),
        tMean,
        windMax,
        gust: windMax.map((w) => w * 1.4),
        precip: precip ?? tMean.map(() => 0),
      }),
    );

  it("delta arrays are exactly count-1 and match the day-over-day difference", () => {
    const h = build(ramp(20, 10, 0.5), ramp(20, 12, 0.3));
    const tr = historyTrends(h);
    expect(tr.count).toBe(20);
    expect(tr.tempDeltas).toHaveLength(19);
    expect(tr.windDeltas).toHaveLength(19);
    expect(tr.tempDeltas[0]).toBeCloseTo(0.5, 5); // each step is +0.5
    expect(tr.windDeltas[0]).toBeCloseTo(0.3, 5);
  });

  it("window change is POSITIVE for a warming/windier series, NEGATIVE for cooling/calming", () => {
    const warming = historyTrends(build(ramp(28, 5, 0.5), ramp(28, 8, 0.4)));
    expect(warming.tempChange).toBeGreaterThan(0);
    expect(warming.windChange).toBeGreaterThan(0);
    const cooling = historyTrends(build(ramp(28, 25, -0.5), ramp(28, 30, -0.5)));
    expect(cooling.tempChange).toBeLessThan(0);
    expect(cooling.windChange).toBeLessThan(0);
    // a flat series → ~no change
    expect(historyTrends(build(ramp(28, 18, 0), ramp(28, 14, 0))).tempChange).toBe(0);
  });

  it("flags the single biggest day-over-day swing with the correct date", () => {
    const tMean = ramp(15, 10, 0.2);
    tMean[9] = tMean[8] + 11; // a sudden +11°C spike on day index 9
    const h = build(tMean, ramp(15, 10, 0));
    const tr = historyTrends(h);
    expect(tr.biggestTempJump?.delta).toBeGreaterThanOrEqual(10);
    expect(tr.biggestTempJump?.date).toBe(h.days[9].date);
  });

  it("picks warmest / coldest / wettest / windiest correctly", () => {
    const tMean = ramp(16, 10, 0);
    const windMax = ramp(16, 10, 0);
    const precip = ramp(16, 0, 0);
    tMean[5] = 31; // warmest day
    tMean[12] = -4; // coldest day
    precip[8] = 42; // wettest day
    windMax[3] = 90; // windiest day
    const h = build(tMean, windMax, "2026-02-01", precip);
    const tr = historyTrends(h);
    expect(tr.warmest?.date).toBe(h.days[5].date);
    expect(tr.coldest?.date).toBe(h.days[12].date);
    expect(tr.wettest?.date).toBe(h.days[8].date);
    expect(tr.windiest?.date).toBe(h.days[3].date);
  });

  it("never produces NaN and is safe for empty / single-day series", () => {
    const empty = historyTrends({ latitude: 0, longitude: 0, timezone: "UTC", days: [] });
    expect(empty.count).toBe(0);
    expect(empty.tempDeltas).toEqual([]);
    expect(empty.warmest).toBeNull();
    const one = historyTrends(build([14], [9]));
    expect(one.count).toBe(1);
    expect(one.tempDeltas).toEqual([]);
    expect(one.tempChange).toBeNull();
    expect(one.warmest?.tempMax).toBe(16);
  });

  it("holds its invariants for all six locations (Arctic→equator→deep-south→dateline→polar)", () => {
    for (const p of PLACES) {
      const tMean = ramp(25, p.base, 0.15);
      const h = mapHistory(
        payload({
          lat: p.lat,
          lon: p.lon,
          timezone: p.tz,
          startDate: "2026-06-01",
          tMax: tMean.map((t) => t + p.amp),
          tMin: tMean.map((t) => t - p.amp),
          tMean,
          windMax: ramp(25, 12, 0.25),
          gust: ramp(25, 18, 0.3),
          precip: ramp(25, 1, 0),
        }),
      );
      const tr = historyTrends(h);
      expect(tr.count).toBe(25);
      expect(tr.tempDeltas).toHaveLength(24);
      expect(Number.isFinite(tr.tempChange) && Number.isFinite(tr.windChange)).toBe(true);
      expect(tr.tempChange).toBeGreaterThan(0); // rising ramp → warming everywhere
      expect(tr.meanTemp).toBeCloseTo(p.base + 0.15 * 12, 0); // mean of the ramp
      expect(tr.warmest!.tempMax).toBeGreaterThanOrEqual(tr.coldest!.tempMin!);
    }
  });
});

describe("windRose — directional aggregation", () => {
  const build = (windDir: number[], windMax: number[]): History =>
    mapHistory(
      payload({
        lat: 52.5,
        lon: 13.4,
        timezone: "Europe/Berlin",
        startDate: "2026-03-01",
        tMax: ramp(windDir.length, 12, 0),
        tMean: ramp(windDir.length, 10, 0),
        windMax,
        windDir,
      }),
    );

  it("always returns 16 sectors, N=index 0 clockwise, with non-negative freq/speed", () => {
    const n = 20;
    const rose = windRose(build(ramp(n, 0, 18), ramp(n, 10, 0.5)));
    expect(rose).toHaveLength(16);
    expect(rose.every((s) => s.freq >= 0 && s.speed >= 0)).toBe(true);
    // total petal frequency equals the number of days that had wind
    expect(rose.reduce((a, s) => a + s.freq, 0)).toBe(n);
  });

  it("bins each cardinal direction into the right sector (N/E/S/W) and wraps 360→N", () => {
    // 0°, 90°, 180°, 270° and a 358° (≈N) + 361° (≈N) wrap-around.
    const rose = windRose(build([0, 90, 180, 270, 358, 361], [10, 10, 10, 10, 10, 10]));
    expect(rose[0].freq).toBe(3); // N: 0°, 358°(→N), 361°(→1°→N)
    expect(rose[4].freq).toBe(1); // E: 90°
    expect(rose[8].freq).toBe(1); // S: 180°
    expect(rose[12].freq).toBe(1); // W: 270°
  });

  it("petal speed is the MEAN max-wind of the days from that sector", () => {
    // Three N-ish days with winds 10/20/30 → mean 20 in sector 0.
    const rose = windRose(build([2, 1, 359], [10, 20, 30]));
    expect(rose[0].freq).toBe(3);
    expect(rose[0].speed).toBeCloseTo(20, 5);
  });

  it("skips calm (windMax<=0) and non-finite directions", () => {
    const h = build([45, 45, 45, 45], [0, 12, 12, 12]);
    h.days[3].windDirection = NaN; // corrupt one direction
    const rose = windRose(h);
    // day0 calm + day3 NaN dropped → only 2 days counted, both NE (sector 2)
    expect(rose.reduce((a, s) => a + s.freq, 0)).toBe(2);
    expect(rose[2].freq).toBe(2);
  });

  it("an all-calm / empty window yields an all-zero rose (no NaN)", () => {
    expect(windRose({ latitude: 0, longitude: 0, timezone: "UTC", days: [] })).toHaveLength(16);
    const calm = windRose(build([100, 200, 300], [0, 0, 0]));
    expect(calm.every((s) => s.freq === 0 && s.speed === 0)).toBe(true);
  });
});

describe("historyTrends — sunshine total", () => {
  it("sums sunshine hours across the window", () => {
    const n = 10;
    const h = mapHistory(
      payload({
        lat: 40,
        lon: -3,
        timezone: "Europe/Madrid",
        startDate: "2026-07-01",
        tMax: ramp(n, 30, 0),
        tMean: ramp(n, 27, 0),
        sunshineSec: ramp(n, 36000, 0), // 10h/day
      }),
    );
    expect(historyTrends(h).totalSunshine).toBeCloseTo(100, 1); // 10 days × 10h
  });
});

describe("getHistory — fetch contract (mocked)", () => {
  afterEach(() => vi.unstubAllGlobals());

  const okResponse = (lat: number, lon: number, tz: string) =>
    new Response(
      JSON.stringify(payload({ lat, lon, timezone: tz, startDate: "2026-05-10", tMax: ramp(30, 18, 0.1), tMean: ramp(30, 16, 0.1), windMax: ramp(30, 10, 0) })),
      { status: 200, headers: { "content-type": "application/json" } },
    );

  it("clamps days into [14,30] and forwards lat/lon to /api/history", async () => {
    let seen = "";
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL) => { seen = String(u); return okResponse(48.2, 16.37, "Europe/Vienna"); }));
    await getHistory(48.2, 16.37, 5); // below floor → 14
    expect(seen).toContain("/api/history?lat=48.2&lon=16.37");
    expect(seen).toContain("days=14");

    await getHistory(48.2, 16.37, 999); // above ceiling → 30
    expect(seen).toContain("days=30");

    await getHistory(48.2, 16.37, NaN); // non-finite → default 30
    expect(seen).toContain("days=30");
  });

  it("maps a 200 response into the typed History", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okResponse(-54.8, -68.3, "America/Argentina/Ushuaia")));
    const h = await getHistory(-54.8, -68.3, 30);
    expect(h.timezone).toBe("America/Argentina/Ushuaia");
    expect(h.days).toHaveLength(30);
    expect(h.days[0].tempMean).toBeCloseTo(16, 5);
  });

  it("throws on a non-ok upstream (e.g. 429) so the view can show an error state", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    await expect(getHistory(0, 0)).rejects.toThrow(/history_429/);
  });
});
