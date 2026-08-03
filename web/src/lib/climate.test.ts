import { afterEach, describe, expect, it, vi } from "vitest";
import {
  annualMeans,
  degreeDays,
  getClimate,
  mapClimate,
  monthlyMeans,
  monthlyPrecipNormal,
  olsTrend,
  percentileClass,
  quantile,
  seasonOf,
  thresholdDays,
} from "./climate";
import type { ArchiveResponse } from "./climate-fields";

/** Daily archive data over [startYear, endYear] with a seasonal sine + optional
 *  per-year warming trend. Returns the shape the mapper reads. */
function daily(startYear: number, endYear: number, opts: { base?: number; amp?: number; trendPerYear?: number; precip?: number } = {}) {
  const { base = 10, amp = 10, trendPerYear = 0, precip = 2 } = opts;
  const time: string[] = [];
  const mean: number[] = [];
  const tmax: number[] = [];
  const tmin: number[] = [];
  const psum: number[] = [];
  for (let y = startYear; y <= endYear; y++) {
    for (let m = 0; m < 12; m++) {
      const dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
      for (let d = 1; d <= dim; d++) {
        const doy = new Date(Date.UTC(y, m, d)).getUTCMonth();
        const seasonal = base + amp * Math.sin(((doy - 3) / 12) * 2 * Math.PI) + trendPerYear * (y - startYear);
        time.push(`${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
        mean.push(Math.round(seasonal * 10) / 10);
        tmax.push(Math.round((seasonal + 5) * 10) / 10);
        tmin.push(Math.round((seasonal - 5) * 10) / 10);
        psum.push(precip);
      }
    }
  }
  return { time, temperature_2m_mean: mean, temperature_2m_max: tmax, temperature_2m_min: tmin, precipitation_sum: psum };
}

function archive(startYear: number, endYear: number, opts = {}): ArchiveResponse {
  return { latitude: 50, longitude: 8, timezone: "Europe/Berlin", daily: daily(startYear, endYear, opts) };
}

describe("quantile + percentileClass", () => {
  it("quantile interpolates (type-7)", () => {
    expect(quantile([0, 10], 0.5)).toBeCloseTo(5, 6);
    expect(quantile([1, 2, 3, 4], 0.0)).toBe(1);
    expect(quantile([1, 2, 3, 4], 1.0)).toBe(4);
  });
  it("classes a value vs a baseline distribution", () => {
    const base = Array.from({ length: 30 }, (_, i) => i); // 0..29
    expect(percentileClass(29, base)).toBe("muchAbove");
    expect(percentileClass(22, base)).toBe("above");
    expect(percentileClass(15, base)).toBe("near");
    expect(percentileClass(2, base)).toBe("below");
  });
});

describe("monthlyMeans + monthlyPrecipNormal", () => {
  it("means each calendar month and totals precip per year", () => {
    const d = daily(1991, 2020, { base: 10, amp: 10, precip: 3 });
    const mt = monthlyMeans(d.time, d.temperature_2m_mean);
    expect(mt).toHaveLength(12);
    expect(mt.every((v) => v != null)).toBe(true);
    // warmest month mean should exceed the coldest
    const present = mt.filter((v): v is number => v != null);
    expect(Math.max(...present) - Math.min(...present)).toBeGreaterThan(10);
    const mp = monthlyPrecipNormal(d.time, d.precipitation_sum);
    // each month's normal ≈ days-in-month × 3 mm
    expect(mp[0]!).toBeCloseTo(31 * 3, 0);
  });
  it("returns null for a month with no data", () => {
    const mt = monthlyMeans(["2020-03-01"], [12]);
    expect(mt[2]).toBe(12);
    expect(mt[0]).toBeNull();
  });
});

describe("degreeDays + thresholdDays", () => {
  it("HDD/CDD/GDD obey their formulas", () => {
    const dd = degreeDays([10, 20], [15, 25], [5, 15]);
    expect(dd.hdd).toBe(8); // (18-10)+(0) = 8
    expect(dd.cdd).toBe(2); // 0 + (20-18)
    expect(dd.gdd).toBe(10); // (10-10)+(20-10) = 0+10
  });
  it("counts frost/ice/summer/hot/tropical nights", () => {
    const td = thresholdDays([-1, 26, 31, 10], [-2, 21, 5, -1]);
    expect(td.ice).toBe(1); // tmax -1 < 0
    expect(td.summer).toBe(2); // 26,31 ≥25
    expect(td.hot).toBe(1); // 31 ≥30
    expect(td.frost).toBe(2); // tmin -2,-1 < 0
    expect(td.tropicalNights).toBe(1); // tmin 21 ≥20
  });
});

describe("olsTrend + annualMeans", () => {
  it("recovers a known slope", () => {
    const pts = Array.from({ length: 11 }, (_, i) => ({ x: 2000 + i, y: 10 + 0.2 * i }));
    const t = olsTrend(pts);
    expect(t.slopePerYear).toBeCloseTo(0.2, 6);
    expect(t.slopePerDecade).toBeCloseTo(2, 6);
    expect(t.r2).toBeCloseTo(1, 2);
  });
  it("annualMeans drops years with <90% days", () => {
    const d = daily(2000, 2002);
    // truncate the last year to 100 days → dropped
    const cut = 365 * 2 + 100;
    const am = annualMeans(d.time.slice(0, cut), d.temperature_2m_mean.slice(0, cut));
    expect(am.map((a) => a.year)).toEqual([2000, 2001]);
  });
});

describe("seasonOf", () => {
  it("assigns meteorological seasons (DJF spans the year boundary)", () => {
    expect(seasonOf(11)).toBe("DJF");
    expect(seasonOf(0)).toBe("DJF");
    expect(seasonOf(3)).toBe("MAM");
    expect(seasonOf(6)).toBe("JJA");
    expect(seasonOf(9)).toBe("SON");
  });
});

describe("mapClimate — end-to-end", () => {
  it("builds normals, a warm anomaly + class, records, degree-days and a trend", () => {
    const normals = archive(1991, 2020, { base: 10, amp: 10 });
    const year = archive(2024, 2024, { base: 12.5, amp: 10 }); // +2.5°C warmer than normal
    const trend = { latitude: 50, longitude: 8, timezone: "Europe/Berlin", daily: daily(1960, 2023, { base: 8, amp: 10, trendPerYear: 0.03 }) } as ArchiveResponse;
    const c = mapClimate(normals, year, trend, 2024);

    expect(c.baseline).toBe("1991–2020");
    expect(c.monthlyTempNormal.filter((v) => v != null)).toHaveLength(12);
    expect(c.annualAnomaly).toBeGreaterThan(2); // ~+2.5
    expect(["above", "muchAbove"]).toContain(c.anomalyClass);
    expect(c.warmest!.value).toBeGreaterThan(c.coldest!.value);
    expect(c.degreeDaysYear.hdd).toBeGreaterThan(0);
    expect(c.trend).not.toBeNull();
    expect(c.trend!.slopePerDecade).toBeGreaterThan(0); // warming record
    expect(c.trend!.annualMeans.length).toBeGreaterThan(50);
  });

  it("compares a partial (YTD) year LIKE-FOR-LIKE, not against the full-year normal", () => {
    const normals = archive(1991, 2020, { base: 10, amp: 12 });
    // reference year is Jan-Jun ONLY (cold/cool half) but +3°C warmer than the
    // SAME months' normal — the anomaly must be ~+3, never negative.
    const year = archive(2026, 2026, { base: 13, amp: 12 });
    const half = 181; // Jan 1 .. Jun 30
    year.daily.time = year.daily.time!.slice(0, half);
    for (const k of ["temperature_2m_mean", "temperature_2m_max", "temperature_2m_min", "precipitation_sum"] as const) {
      (year.daily as unknown as Record<string, number[]>)[k] = (year.daily as unknown as Record<string, number[]>)[k].slice(0, half);
    }
    const c = mapClimate(normals, year, null, 2026);
    expect(c.annualAnomaly).toBeGreaterThan(2); // warm, NOT a spurious winter "below normal"
    expect(["above", "muchAbove"]).toContain(c.anomalyClass);
  });

  it("computes the reference-year precipitation anomaly PERIOD-MATCHED (partial year)", () => {
    // Baseline 2 mm/day; reference year 3 mm/day → +50 %, regardless of how much of the year is
    // present — a partial YTD sum must be compared to the baseline over the SAME calendar span,
    // never the full-year total (which would read a spurious ~−26 % for a half-year).
    const normals = archive(2016, 2025, { precip: 2 });
    const year = archive(2026, 2026, { precip: 3 });
    const half = 181; // Jan 1 .. Jun 30
    year.daily.time = year.daily.time!.slice(0, half);
    for (const k of ["temperature_2m_mean", "temperature_2m_max", "temperature_2m_min", "precipitation_sum"] as const) {
      (year.daily as unknown as Record<string, number[]>)[k] = (year.daily as unknown as Record<string, number[]>)[k].slice(0, half);
    }
    const c = mapClimate(normals, year, null, 2026);
    expect(c.refYearPrecip).toBe(half * 3); // 543 mm YTD
    expect(c.baselinePrecip).toBeGreaterThan(350); // same Jan–Jun span, ~362 mm
    expect(c.baselinePrecip).toBeLessThan(375);
    expect(c.precipAnomalyPct).toBe(50); // +50 %, NOT negative
  });

  it("gates the precipitation anomaly to null for a near-empty early-year window", () => {
    const normals = archive(2016, 2025, { precip: 2 });
    const year = archive(2026, 2026, { precip: 3 });
    year.daily.time = year.daily.time!.slice(0, 10); // only 10 days present (< 20)
    for (const k of ["temperature_2m_mean", "temperature_2m_max", "temperature_2m_min", "precipitation_sum"] as const) {
      (year.daily as unknown as Record<string, number[]>)[k] = (year.daily as unknown as Record<string, number[]>)[k].slice(0, 10);
    }
    const c = mapClimate(normals, year, null, 2026);
    expect(c.precipAnomalyPct).toBeNull();
  });

  it("survives a missing trend pull (trend → null) and partial reference year", () => {
    const normals = archive(1991, 2020);
    const year = archive(2024, 2024);
    // chop the ref year to 90 days (partial)
    year.daily.time = year.daily.time!.slice(0, 90);
    for (const k of ["temperature_2m_mean", "temperature_2m_max", "temperature_2m_min", "precipitation_sum"] as const) {
      (year.daily as unknown as Record<string, number[]>)[k] = (year.daily as unknown as Record<string, number[]>)[k].slice(0, 90);
    }
    const c = mapClimate(normals, year, null, 2024);
    expect(c.trend).toBeNull();
    expect(c.refYearDays).toBe(90);
    expect(Number.isFinite(c.annualAnomaly)).toBe(true);
  });
});

describe("getClimate — fetch orchestration (mocked)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("issues the baseline + year + trend requests and maps them", async () => {
    const seen: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL) => {
      const url = String(u);
      seen.push(url);
      const body = url.includes("set=temp")
        ? { latitude: 50, longitude: 8, timezone: "Europe/Berlin", daily: daily(1960, 2023, { trendPerYear: 0.02 }) }
        : url.includes("start=2014")
          ? archive(2014, 2023)
          : archive(2024, 2024, { base: 11 });
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }));
    const c = await getClimate(50, 8, 2024, undefined, new Date(Date.UTC(2025, 0, 15)));
    // Baseline = the 10 complete years before the reference year (2014–2023).
    expect(seen.some((u) => u.includes("start=2014-01-01"))).toBe(true);
    expect(seen.some((u) => u.includes("start=2024-01-01"))).toBe(true);
    expect(seen.some((u) => u.includes("set=temp"))).toBe(true);
    expect(c.trend).not.toBeNull();
  });

  it("still resolves when the trend pull 429s (optional)", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL) => {
      if (String(u).includes("set=temp")) return new Response("rate", { status: 429 });
      return new Response(JSON.stringify(String(u).includes("start=2013") ? archive(2013, 2022) : archive(2023, 2023)), { status: 200 });
    }));
    const c = await getClimate(50, 8, 2023, undefined, new Date(Date.UTC(2025, 0, 15)));
    expect(c.trend).toBeNull();
    expect(c.monthlyTempNormal.filter((v) => v != null)).toHaveLength(12);
  });
});
