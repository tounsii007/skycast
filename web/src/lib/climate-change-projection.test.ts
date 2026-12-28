import { afterEach, describe, expect, it, vi } from "vitest";
import {
  computePeriodStats,
  buildProjection,
  anomalyColor,
  hasProjectionData,
  getClimateProjection,
  __clearProjectionCache,
  CLIMATE_MODELS,
  PROJECTION_TIMEOUT_MS,
  BASELINE_PERIOD,
  FUTURE_PERIOD,
  type DailySeries,
  type PeriodStats,
  type ClimateModel,
} from "./climate-change-projection";
import { __clearKvMem } from "@/lib/server/kv-cache";
import { readFileSync } from "node:fs";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

/* ------------------------------ synthetic data ----------------------------- */

/** Build a constant-value daily series for [startYear, endYear]: mean=T, max=T+hi, min=T−lo,
 *  precip=p every day. Deterministic, so every derived statistic is predictable. */
function constSeries(startYear: number, endYear: number, T: number, hi: number, lo: number, p: number): DailySeries {
  const dates: string[] = [];
  const mean: number[] = [], max: number[] = [], min: number[] = [], precip: number[] = [];
  for (let y = startYear; y <= endYear; y++) {
    for (let m = 0; m < 12; m++) {
      const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      for (let d = 1; d <= dim; d++) {
        dates.push(`${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
        mean.push(T); max.push(T + hi); min.push(T - lo); precip.push(p);
      }
    }
  }
  return { dates, mean, max, min, precip };
}

describe("computePeriodStats", () => {
  it("counts threshold days, degree-days and precipitation per year", () => {
    // 10 years, mean 20 °C, max 32 (hot+summer), min 21 (tropical night), 3 mm/day.
    const s = computePeriodStats(constSeries(1991, 2000, 20, 12, -1, 3))!;
    expect(s).not.toBeNull();
    expect(s.years).toBe(10);
    expect(s.meanTemp).toBe(20);
    // every day qualifies as hot (32≥30), summer (32≥25), tropical night (21≥20)
    expect(s.hotDays).toBeGreaterThan(360);
    expect(s.summerDays).toBeGreaterThan(360);
    expect(s.tropicalNights).toBeGreaterThan(360);
    expect(s.frostDays).toBe(0);
    expect(s.iceDays).toBe(0);
    // CDD base 18: (20−18)=2 per day × ~365 ≈ 730; HDD 0
    expect(s.cdd).toBeGreaterThan(700);
    expect(s.hdd).toBe(0);
    expect(s.annualPrecip).toBeCloseTo(365 * 3, -1); // ~1095 mm/yr
    expect(s.maxDailyPrecip).toBeCloseTo(3, 5);
  });

  it("derives extended hazard indicators from humidity, ET0 and wind", () => {
    // Hot (max 36 → ≥35 and ≥30), humid (RH 70 ≥ 60), dry (0 mm), windy (30 ≥ 25),
    // evaporation 3 mm/day → water balance ≈ (0 − 3)·365 ≈ −1095 mm/yr.
    const s = constSeries(1991, 2000, 28, 8, 8, 0);
    s.rh = s.dates.map(() => 70);
    s.et0 = s.dates.map(() => 3);
    s.wind = s.dates.map(() => 30);
    const out = computePeriodStats(s)!;
    expect(out.veryHotDays).toBeGreaterThan(360); // 36 ≥ 35 every day
    expect(out.humidHeatDays).toBeGreaterThan(360); // 36 ≥ 30 and RH 70 ≥ 60
    expect(out.fireWeatherDays).toBeGreaterThan(360); // hot + dry + windy
    expect(out.waterBalance).toBeLessThan(-1000); // strongly negative (evaporation ≫ rain)
  });

  it("returns null for extended metrics whose input variable is absent", () => {
    const s = constSeries(1991, 2000, 28, 8, 8, 0); // no rh/et0/wind provided
    const out = computePeriodStats(s)!;
    expect(out.humidHeatDays).toBeNull();
    expect(out.waterBalance).toBeNull();
    expect(out.fireWeatherDays).toBeNull();
    expect(out.veryHotDays).toBeGreaterThan(360); // veryHot needs only tmax → still computed
  });

  it("derives daily mean from (max+min)/2 when the mean channel is null", () => {
    const s = constSeries(1991, 1996, 10, 6, 6, 0);
    s.mean = s.mean.map(() => null); // drop the mean channel
    const out = computePeriodStats(s)!;
    expect(out).not.toBeNull();
    expect(out.meanTemp).toBeCloseTo(10, 1); // (16 + 4)/2 = 10
  });

  it("returns null for a too-sparse series", () => {
    expect(computePeriodStats(constSeries(1991, 1991, 10, 5, 5, 1))).toBeNull(); // 1 year < 5×300 days
  });
});

describe("buildProjection", () => {
  const perModel = (baseline: PeriodStats | null, future: PeriodStats | null, model: ClimateModel) => ({ model, baseline, future });

  it("averages per-model deltas and reports agreement + spread", () => {
    // model A warms +2, model B warms +4 → ensemble mean delta +3, spread [2,4], full agreement.
    const aB = computePeriodStats(constSeries(1991, 2005, 10, 5, 5, 2))!;
    const aF = computePeriodStats(constSeries(2031, 2045, 12, 5, 5, 2))!;
    const bB = computePeriodStats(constSeries(1991, 2005, 10, 5, 5, 2))!;
    const bF = computePeriodStats(constSeries(2031, 2045, 14, 5, 5, 2))!;
    const proj = buildProjection(52, 13, [perModel(aB, aF, CLIMATE_MODELS[0]), perModel(bB, bF, CLIMATE_MODELS[1])])!;
    expect(proj).not.toBeNull();
    expect(proj.models).toHaveLength(2);
    expect(proj.meanTemp.baseline).toBeCloseTo(10, 1);
    expect(proj.meanTemp.future).toBeCloseTo(13, 1); // (12+14)/2
    expect(proj.meanTemp.delta).toBeCloseTo(3, 1);
    expect(proj.meanTemp.deltaLow).toBeCloseTo(2, 1);
    expect(proj.meanTemp.deltaHigh).toBeCloseTo(4, 1);
    expect(proj.meanTemp.agreement).toBe(1); // both models warm
    expect(proj.hemisphere).toBe("N");
    expect(proj.trajectory.length).toBeGreaterThanOrEqual(20);
  });

  it("computes a percentage change for volume metrics (precip, degree-days)", () => {
    const base = computePeriodStats(constSeries(1991, 2005, 10, 5, 5, 2))!; // 2 mm/day
    const fut = computePeriodStats(constSeries(2031, 2045, 10, 5, 5, 3))!; // 3 mm/day → +50%
    const proj = buildProjection(52, 13, [perModel(base, fut, CLIMATE_MODELS[0]), perModel(base, fut, CLIMATE_MODELS[1])])!;
    expect(proj.annualPrecip.pctChange).toBe(50);
    expect(proj.meanTemp.pctChange).toBeNull(); // temperature carries no %
  });

  it("uses the southern-hemisphere warm season (DJF) for warmSeasonPrecip", () => {
    const base = computePeriodStats(constSeries(1991, 2005, 15, 5, 5, 2))!;
    const fut = computePeriodStats(constSeries(2031, 2045, 15, 5, 5, 2))!;
    const proj = buildProjection(-33, 151, [perModel(base, fut, CLIMATE_MODELS[0]), perModel(base, fut, CLIMATE_MODELS[1])])!;
    expect(proj.hemisphere).toBe("S");
  });

  it("returns null when fewer than two models have usable data", () => {
    const base = computePeriodStats(constSeries(1991, 2005, 10, 5, 5, 2))!;
    const fut = computePeriodStats(constSeries(2031, 2045, 12, 5, 5, 2))!;
    expect(buildProjection(52, 13, [perModel(base, fut, CLIMATE_MODELS[0]), perModel(null, fut, CLIMATE_MODELS[1])])).toBeNull();
  });
});

describe("anomalyColor", () => {
  it("maps cool → blue-ish, warm → red-ish, zero → near-white", () => {
    expect(anomalyColor(-3)).toMatch(/^rgb\(44, 123, 182\)$/); // full cold
    expect(anomalyColor(3)).toMatch(/^rgb\(215, 25, 28\)$/); // full hot
    expect(anomalyColor(0)).toMatch(/^rgb\(247, 247, 247\)$/); // neutral
  });
});

describe("hasProjectionData", () => {
  it("rejects null and thin projections, accepts a complete one", () => {
    expect(hasProjectionData(null)).toBe(false);
    const base = computePeriodStats(constSeries(1991, 2005, 10, 5, 5, 2))!;
    const fut = computePeriodStats(constSeries(2031, 2045, 12, 5, 5, 2))!;
    const proj = buildProjection(52, 13, [
      { model: CLIMATE_MODELS[0], baseline: base, future: fut },
      { model: CLIMATE_MODELS[1], baseline: base, future: fut },
    ]);
    expect(hasProjectionData(proj)).toBe(true);
  });
});

/* ---------------------- fetch wiring (hermetic, stubbed) -------------------- */

/** Build a stubbed multi-model Climate-API payload for [y0,y1] with `<var>_<model>` keys —
 *  the exact response shape Open-Meteo returns for a comma-separated `models` list. */
function apiPayload(y0: number, y1: number, temp: number): string {
  const s = constSeries(y0, y1, temp, 6, 6, 2);
  const daily: Record<string, unknown> = { time: s.dates };
  for (const m of CLIMATE_MODELS.slice(0, 3)) {
    daily[`temperature_2m_mean_${m}`] = s.mean;
    daily[`temperature_2m_max_${m}`] = s.max;
    daily[`temperature_2m_min_${m}`] = s.min;
    daily[`precipitation_sum_${m}`] = s.precip;
  }
  return JSON.stringify({ latitude: 52.5, longitude: 13.4, daily });
}

describe("getClimateProjection (stubbed upstream)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    __clearProjectionCache();
    __clearKvMem();
  });

  it("parses the per-model response, builds the ensemble and caches it", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      const body = url.includes("start_date=1991") ? apiPayload(1991, 2010, 9) : apiPayload(2031, 2050, 12);
      return new Response(body, { status: 200, headers: { "content-type": "application/json" } });
    });
    vi.stubGlobal("fetch", fetchMock);

    const proj = await getClimateProjection(52.5, 13.4);
    expect(proj).not.toBeNull();
    expect(proj!.models.length).toBe(3); // only 3 models seeded → rest filtered out
    expect(proj!.meanTemp.baseline).toBeCloseTo(9, 0);
    expect(proj!.meanTemp.future).toBeCloseTo(12, 0);
    expect(proj!.meanTemp.delta).toBeCloseTo(3, 0);
    expect(hasProjectionData(proj)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2); // one per window

    // second call is served from the L1 cache — no further upstream hits
    const again = await getClimateProjection(52.5, 13.4);
    expect(again).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("returns null (never throws) when the upstream errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    const proj = await getClimateProjection(10, 10);
    expect(proj).toBeNull();
  });
});

describe("PROJECTION_TIMEOUT_MS — das Seitenbudget von /climate/*/future", () => {
  // 25_000 -> 15_000 am 08.10.2026 auf Ansage des Betreibers. In der Abnahme von v1.39.60 war die
  // EINZIGE Anfrage ueber 20 s ein rt=26,012 auf /zh/climate/luzhou/future — diese Frist plus
  // Render-Nachlauf. Eine Abnahmegrenze von 20 s war damit per Konstruktion unerreichbar.
  it("liegt unter der Abnahmegrenze von 20 s, mit Luft fuer den Render-Nachlauf", () => {
    expect(PROJECTION_TIMEOUT_MS).toBeLessThanOrEqual(15_000);
    // Der gemessene Nachlauf war ~1 s (25 s Frist -> 26,012 s rt). 17 s als Decke laesst ihn
    // dreifach zu und bleibt unter 20.
    expect(PROJECTION_TIMEOUT_MS + 2_000).toBeLessThan(20_000);
  });

  it("bleibt gross genug fuer einen echten Mehr-Dekaden-Pull", () => {
    // Der Archiv-Default liegt bei 6 s; diese Abrufe sind erheblich schwerer (sieben Modelle,
    // sieben Tagesvariablen, zwanzig Jahre). Unter 10 s waere es keine Frist mehr, sondern ein
    // Abschalten der Ansicht.
    expect(PROJECTION_TIMEOUT_MS).toBeGreaterThanOrEqual(10_000);
  });

  it("wird je SEITE einmal ausgegeben, nicht je Fenster — die zwei Fenster laufen parallel", () => {
    // Das ist die Voraussetzung dafuer, dass 15 s eine Seitendecke von ~16 s ergeben und nicht von
    // ~31 s: `buildProjection` holt BASELINE_PERIOD und FUTURE_PERIOD in EINEM Promise.all. Faellt
    // das auseinander, verdoppelt sich die Decke lautlos und diese Datei muss es melden.
    const src = readFileSync(new URL("./climate-change-projection.ts", import.meta.url), "utf8");
    const parallel = /await Promise\.all\(\[\s*fetchWindow\([^)]*BASELINE_PERIOD[\s\S]{0,200}?fetchWindow\([^)]*FUTURE_PERIOD/;
    expect(src).toMatch(parallel);
    expect(BASELINE_PERIOD.startYear).toBeLessThan(FUTURE_PERIOD.startYear);
  });
});
