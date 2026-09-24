import { describe, expect, it } from "vitest";
import {
  bulkShearMs,
  coldGlatteScore,
  compositeSeverity,
  convectiveOutlook,
  flashFloodScore,
  hailProxyScore,
  hazardTier,
  heatHazardScore,
  lightningScore,
  mapSevere,
  nowcastPrecip,
  rainCategory,
  stormMotion,
  windHazardScore,
  type HazardScore,
  severeWindow,
} from "./severe";
import { SEV_CURRENT_FIELDS, SEV_DAILY_FIELDS, SEV_HOURLY_FIELDS, SEV_MINUTELY_FIELDS, type SevForecastResponse } from "./severe-fields";

describe("bulkShearMs", () => {
  it("is 0 for identical winds, and the speed difference for collinear winds", () => {
    expect(bulkShearMs(50, 270, 50, 270)).toBeCloseTo(0, 6);
    // 500 hPa 72 km/h (20 m/s) vs 10 m 0 → 20 m/s
    expect(bulkShearMs(72, 270, 0, 270)).toBeCloseTo(20, 1);
  });
  it("adds vectorially for a directional veer", () => {
    // both 36 km/h (10 m/s), 90° apart → |Δ| = 10√2 ≈ 14.14 m/s
    expect(bulkShearMs(36, 270, 36, 180)).toBeCloseTo(14.14, 1);
  });
});

describe("convectiveOutlook — SPC-style ladder", () => {
  it("sets the base tier from CAPE at the band boundaries", () => {
    // shear in [10,18) so neither the organized-upgrade nor the pulse-cap fires.
    const hi = { shearMs: 12, peakPoP: 80 };
    expect(convectiveOutlook({ capePeak: 50, ...hi }).tier).toBe("none");
    expect(convectiveOutlook({ capePeak: 300, ...hi }).tier).toBe("marginal");
    expect(convectiveOutlook({ capePeak: 700, ...hi }).tier).toBe("slight");
    expect(convectiveOutlook({ capePeak: 1500, ...hi }).tier).toBe("enhanced");
    expect(convectiveOutlook({ capePeak: 2500, ...hi }).tier).toBe("moderate");
    expect(convectiveOutlook({ capePeak: 4000, ...hi }).tier).toBe("high");
  });
  it("UPGRADES one tier when organized (shear≥18 & CAPE≥500)", () => {
    const base = convectiveOutlook({ capePeak: 1500, shearMs: 12, peakPoP: 80 }); // enhanced, unmodified
    const org = convectiveOutlook({ capePeak: 1500, shearMs: 20, peakPoP: 80 }); // → moderate
    expect(org.tierIdx).toBe(base.tierIdx + 1);
    expect(org.drivers).toContain("shear");
  });
  it("DOWNGRADES one tier without a trigger (PoP<35)", () => {
    const dry = convectiveOutlook({ capePeak: 1500, shearMs: 5, peakPoP: 20 });
    expect(dry.tier).toBe("slight"); // enhanced → slight
    expect(dry.drivers).toContain("lowTrigger");
  });
  it("caps pulse storms at slight (CAPE≥1000, shear<10, with a trigger)", () => {
    const pulse = convectiveOutlook({ capePeak: 3000, shearMs: 5, peakPoP: 70 });
    expect(pulse.tier).toBe("slight");
    expect(pulse.drivers).toContain("pulse");
  });
  it("score tracks the tier 0..100 and never leaves [0,100]", () => {
    expect(convectiveOutlook({ capePeak: 0, shearMs: 0, peakPoP: 0 }).score).toBe(0);
    const top = convectiveOutlook({ capePeak: 4000, shearMs: 25, peakPoP: 90 });
    expect(top.tier).toBe("high");
    expect(top.score).toBe(100);
  });
});

describe("rainCategory — WMO bands", () => {
  it("classifies mm/h", () => {
    expect(rainCategory(0)).toBe("none");
    expect(rainCategory(1)).toBe("light");
    expect(rainCategory(5)).toBe("moderate");
    expect(rainCategory(25)).toBe("heavy");
    expect(rainCategory(60)).toBe("violent");
  });
});

describe("nowcastPrecip", () => {
  it("detects rain STARTING in N minutes (dry now)", () => {
    const nc = nowcastPrecip([0, 0, 0.5, 2, 3, 0]); // wet at step 2 → 30 min
    expect(nc.rainingNow).toBe(false);
    expect(nc.startsInMin).toBe(30);
    expect(nc.stopsInMin).toBeNull();
    expect(nc.peakRateMmH).toBeCloseTo(12, 1); // 3 mm/15min × 4
    expect(nc.peakInMin).toBe(60);
    expect(nc.category).toBe("heavy");
  });
  it("detects rain STOPPING when already raining", () => {
    const nc = nowcastPrecip([1.5, 1, 0.5, 0, 0]); // dry at step 3 → 45 min
    expect(nc.rainingNow).toBe(true);
    expect(nc.startsInMin).toBeNull();
    expect(nc.stopsInMin).toBe(45);
  });
  it("a fully dry window yields nulls and category none", () => {
    const nc = nowcastPrecip([0, 0, 0, 0]);
    expect(nc.startsInMin).toBeNull();
    expect(nc.peakRateMmH).toBe(0);
    expect(nc.category).toBe("none");
  });
  it("tolerates null/ragged samples", () => {
    const nc = nowcastPrecip([null, undefined, 0.2, NaN as unknown as number]);
    expect(nc.startsInMin).toBe(30);
    expect(Number.isFinite(nc.peakRateMmH)).toBe(true);
  });
});

describe("hazard sub-scores are monotonic + threshold-anchored", () => {
  it("wind: 60→50, 90→75, ≥120→100, monotone", () => {
    expect(windHazardScore(0)).toBe(0);
    expect(windHazardScore(60)).toBe(50);
    expect(windHazardScore(90)).toBe(75);
    expect(windHazardScore(120)).toBe(100);
    expect(windHazardScore(200)).toBe(100);
    expect(windHazardScore(75)).toBeGreaterThan(windHazardScore(60));
  });
  it("hail proxy peaks with high CAPE + shear + an in-band freezing level", () => {
    const good = hailProxyScore(2500, 22, 2500);
    const lowFl = hailProxyScore(2500, 22, 4500); // out-of-band FL dampens
    const calm = hailProxyScore(200, 2, 2500);
    expect(good).toBeGreaterThan(lowFl);
    expect(good).toBeGreaterThan(calm);
    expect(calm).toBeLessThan(20);
  });
  it("flash flood rises with rate + accumulation", () => {
    expect(flashFloodScore(0, 0, 0)).toBe(0);
    expect(flashFloodScore(50, 40, 60)).toBe(100);
    expect(flashFloodScore(30, 20, 30)).toBeGreaterThan(flashFloodScore(10, 5, 10));
  });
  it("lightning uses LPI when present, falls back to CAPE×PoP, else null", () => {
    expect(lightningScore(10, 0, 0)).toBeGreaterThan(0); // LPI path
    expect(lightningScore(null, 2000, 80)).toBeGreaterThan(0); // fallback
    expect(lightningScore(null, 0, 0)).toBeNull(); // no data → n/a
    expect(lightningScore(undefined, 0, 50)).toBeNull();
  });
  it("heat + cold scores move with the apparent temperature", () => {
    expect(heatHazardScore(28)).toBe(0);
    expect(heatHazardScore(42)).toBe(100);
    expect(heatHazardScore(38)).toBeGreaterThan(heatHazardScore(32));
    expect(coldGlatteScore(5, 2000, false)).toBe(0);
    expect(coldGlatteScore(-20, 2000, false)).toBe(100);
    expect(coldGlatteScore(2, 100, false)).toBeGreaterThanOrEqual(55); // near-surface freeze floor
    expect(coldGlatteScore(2, 2000, true)).toBeGreaterThanOrEqual(80); // freezing precip
  });
  it("hazardTier buckets 0..3", () => {
    expect(hazardTier(5)).toBe(0);
    expect(hazardTier(20)).toBe(1);
    expect(hazardTier(50)).toBe(2);
    expect(hazardTier(85)).toBe(3);
  });
});

describe("compositeSeverity", () => {
  it("takes the max sub-score per hour and tags the leading hazard", () => {
    const scores = (o: Partial<Record<string, number | null>>): HazardScore[] =>
      (["wind", "hail", "flood", "lightning", "heat", "cold"] as const).map((k) => ({ key: k, score: o[k] ?? 0 }));
    const out = compositeSeverity([
      { time: "T0", scores: scores({ wind: 30, flood: 65 }) },
      { time: "T1", scores: scores({ heat: 80 }) },
    ]);
    expect(out[0]).toEqual({ time: "T0", composite: 65, leading: "flood" });
    expect(out[1]).toEqual({ time: "T1", composite: 80, leading: "heat" });
  });
  it("ignores null (n/a) sub-scores rather than counting them as 0", () => {
    const out = compositeSeverity([{ time: "T", scores: [{ key: "lightning", score: null }, { key: "wind", score: 40 }] }]);
    expect(out[0].composite).toBe(40);
    expect(out[0].leading).toBe("wind");
  });
});

function sevPayload(opts: {
  cape?: number; gust?: number; precip?: number; pop?: number; code?: number;
  ws500?: number | null; lp?: number | null; appt?: number; minutely?: number[];
}): SevForecastResponse {
  const N = 48;
  const time: string[] = [];
  const base = Date.UTC(2026, 5, 19, 0, 0, 0);
  for (let i = 0; i < N; i++) time.push(new Date(base + i * 3600_000).toISOString().slice(0, 16));
  const hourly: Record<string, unknown> = { time };
  for (const f of SEV_HOURLY_FIELDS) hourly[f] = Array.from({ length: N }, () => 0 as number | null);
  hourly.cape = Array.from({ length: N }, () => opts.cape ?? 0);
  hourly.wind_gusts_10m = Array.from({ length: N }, () => opts.gust ?? 0);
  hourly.precipitation = Array.from({ length: N }, () => opts.precip ?? 0);
  hourly.precipitation_probability = Array.from({ length: N }, () => opts.pop ?? 0);
  hourly.weather_code = Array.from({ length: N }, () => opts.code ?? 1);
  hourly.freezing_level_height = Array.from({ length: N }, () => 2500);
  const ws500v = "ws500" in opts ? opts.ws500 : 90; // keep an explicit null (don't coalesce)
  hourly.wind_speed_500hPa = Array.from({ length: N }, () => ws500v ?? null);
  hourly.wind_direction_500hPa = Array.from({ length: N }, () => 250);
  hourly.wind_speed_10m = Array.from({ length: N }, () => 20);
  hourly.wind_direction_10m = Array.from({ length: N }, () => 230);
  hourly.apparent_temperature = Array.from({ length: N }, () => opts.appt ?? 18);
  hourly.lightning_potential = Array.from({ length: N }, () => opts.lp ?? 0);
  hourly.is_day = Array.from({ length: N }, () => 1);

  const mt: string[] = [];
  for (let i = 0; i < 8; i++) mt.push(new Date(base + i * 900_000).toISOString().slice(0, 16));
  const minutely_15: Record<string, unknown> = { time: mt };
  for (const f of SEV_MINUTELY_FIELDS) minutely_15[f] = mt.map(() => 0 as number | null);
  minutely_15.precipitation = (opts.minutely ?? mt.map(() => 0));

  const daily: Record<string, unknown> = { time: [time[0].slice(0, 10), time[24].slice(0, 10)] };
  for (const f of SEV_DAILY_FIELDS) daily[f] = [0, 0];
  daily.apparent_temperature_max = [opts.appt ?? 18, opts.appt ?? 18];
  daily.apparent_temperature_min = [(opts.appt ?? 18) - 10, (opts.appt ?? 18) - 10];

  const current: Record<string, unknown> = { time: time[0] };
  for (const f of SEV_CURRENT_FIELDS) current[f] = 0;
  current.cape = opts.cape ?? 0;
  current.lightning_potential = opts.lp ?? 0;
  current.wind_gusts_10m = opts.gust ?? 0;
  current.freezing_level_height = 2500;
  current.wind_speed_10m = 20;
  current.wind_direction_10m = 230;

  return {
    latitude: 50, longitude: 8, timezone: "Europe/Berlin", utc_offset_seconds: 7200,
    current: current as SevForecastResponse["current"],
    hourly: hourly as SevForecastResponse["hourly"],
    minutely_15: minutely_15 as SevForecastResponse["minutely_15"],
    daily: daily as SevForecastResponse["daily"],
  };
}

describe("mapSevere — end-to-end brief", () => {
  it("builds a high convective outlook for a CAPE+shear+PoP setup", () => {
    const s = mapSevere(sevPayload({ cape: 2500, ws500: 130, pop: 80, gust: 70, appt: 33 }));
    expect(["enhanced", "moderate", "high"]).toContain(s.outlook.tier);
    expect(s.hazards).toHaveLength(6);
    expect(s.capeSeries).toHaveLength(12);
    expect(s.timeline.length).toBeGreaterThanOrEqual(24);
    expect(s.hazards.find((h) => h.key === "wind")!.score).toBeGreaterThan(40);
  });
  it("reports lightning n/a (null) when LPI absent and CAPE is 0", () => {
    const s = mapSevere(sevPayload({ cape: 0, lp: 0, pop: 0 }));
    expect(s.lightningNow).toBeNull();
    expect(s.hazards.find((h) => h.key === "lightning")!.score).toBeNull();
  });
  it("nowcasts rain starting from the minutely series", () => {
    const s = mapSevere(sevPayload({ minutely: [0, 0, 1.5, 3, 2, 0, 0, 0] }));
    expect(s.nowcast.startsInMin).toBe(30);
    expect(s.nowcast.category).toBe("heavy");
  });
  it("degrades (shear 0) when 500 hPa winds are null, without throwing", () => {
    const s = mapSevere(sevPayload({ cape: 1500, ws500: null, pop: 70 }));
    expect(s.outlook.shearMs).toBe(0);
    expect(Number.isFinite(s.storm.speedKmh)).toBe(true);
  });
});

describe("stormMotion — 30R75 deviant-motion rule", () => {
  it("moves ~75% of the mean wind speed, 30° right of downwind", () => {
    // mean wind FROM 270° (W) → toward 90° (E), +30° right → bearing 120°
    const m = stormMotion(40, 270);
    expect(m.bearingDeg).toBe(120);
    expect(m.speedKmh).toBe(30);
  });
  it("wraps the bearing past 360", () => {
    const m = stormMotion(20, 170); // toward 350, +30 → 380 → 20
    expect(m.bearingDeg).toBe(20);
  });
});

describe("severeWindow", () => {
  const h = (scores: number[]) =>
    scores.map((composite, i) => ({ time: `2026-09-24T${String(i).padStart(2, "0")}:00`, composite, leading: null }));

  it("nennt Anfang, Ende und Spitze des ersten ernsten Fensters", () => {
    // 45 und 60 sind "erhoeht" (ab 40), 10 nicht.
    expect(severeWindow(h([10, 45, 60, 10, 10]))).toEqual({ from: 1, to: 2, peak: 60 });
  });

  it("laesst eine einzelne ruhige Stunde das Fenster nicht zerreissen", () => {
    expect(severeWindow(h([50, 20, 55]))).toEqual({ from: 0, to: 2, peak: 55 });
  });

  it("bricht nach einer laengeren Ruhe ab, statt zwei Lagen zu verschmelzen", () => {
    expect(severeWindow(h([50, 10, 10, 10, 80]))).toEqual({ from: 0, to: 0, peak: 50 });
  });

  it("gibt null zurueck, wenn die Stufe nie erreicht wird", () => {
    expect(severeWindow(h([10, 20, 30]))).toBeNull();
    expect(severeWindow([])).toBeNull();
  });

  it("nimmt die geforderte Stufe ernst", () => {
    expect(severeWindow(h([45, 45]), 3)).toBeNull();
    expect(severeWindow(h([75, 75]), 3)).toEqual({ from: 0, to: 1, peak: 75 });
  });
});
