import { describe, it, expect } from "vitest";
import {
  buildRiskProfile,
  buildEnsembleProfile,
  extractModelDaily,
  classifyTrend,
  trendDirection,
  trendMagnitude,
  hasRiskData,
  type ClimateApiResponse,
} from "@/lib/climate-projection";

// Build a synthetic year of daily values so the reducers are exercised deterministically.
// `days` full years, every day gets the same value unless an override map hits its index.
function series(years: number[], perDay: (dayOfYear: number, year: number) => number) {
  const time: string[] = [];
  const vals: number[] = [];
  for (const y of years) {
    for (let d = 0; d < 365; d++) {
      const date = new Date(Date.UTC(y, 0, 1 + d));
      time.push(date.toISOString().slice(0, 10));
      vals.push(perDay(d, y));
    }
  }
  return { time, vals };
}

function daily(
  years: number[],
  fns: {
    tmax?: (d: number, y: number) => number;
    tmin?: (d: number, y: number) => number;
    tmean?: (d: number, y: number) => number;
    precip?: (d: number, y: number) => number;
    soil?: (d: number, y: number) => number;
    rh?: (d: number, y: number) => number;
    et0?: (d: number, y: number) => number;
    wind?: (d: number, y: number) => number;
    snow?: (d: number, y: number) => number;
  },
): ClimateApiResponse {
  const { time } = series(years, () => 0);
  const gen = (fn?: (d: number, y: number) => number) =>
    fn ? series(years, fn).vals : undefined;
  return {
    daily: {
      time,
      temperature_2m_max: gen(fns.tmax),
      temperature_2m_min: gen(fns.tmin),
      temperature_2m_mean: gen(fns.tmean),
      precipitation_sum: gen(fns.precip),
      soil_moisture_0_to_10cm_mean: gen(fns.soil),
      relative_humidity_2m_mean: gen(fns.rh),
      et0_fao_evapotranspiration_sum: gen(fns.et0),
      wind_speed_10m_max: gen(fns.wind),
      snowfall_sum: gen(fns.snow),
    },
  };
}

describe("classifyTrend", () => {
  it("grades relative change when the baseline is substantial", () => {
    expect(classifyTrend(100, 100, 4)).toBe("stable"); // 0%
    expect(classifyTrend(100, 106, 4)).toBe("slight-increase"); // +6%
    expect(classifyTrend(100, 115, 4)).toBe("increase"); // +15%
    expect(classifyTrend(100, 130, 4)).toBe("strong-increase"); // +30%
    expect(classifyTrend(100, 160, 4)).toBe("very-strong-increase"); // +60%
    expect(classifyTrend(100, 70, 4)).toBe("strong-decrease"); // -30%
  });

  it("grades absolute change against absStep when the baseline is near zero", () => {
    // baseline 0, absStep 4 → a jump of 8 days is 8/(4*4)=50% → very-strong.
    expect(classifyTrend(0, 8, 4)).toBe("very-strong-increase");
    expect(classifyTrend(0, 2, 4)).toBe("increase"); // 2/16 = 12.5%
    expect(classifyTrend(1, 2, 4)).toBe("slight-increase"); // 1/16 = 6.25%
  });
});

describe("trend helpers", () => {
  it("direction and magnitude are consistent", () => {
    expect(trendDirection("very-strong-increase")).toBe(1);
    expect(trendDirection("strong-decrease")).toBe(-1);
    expect(trendDirection("stable")).toBe(0);
    expect(trendMagnitude("stable")).toBe(0);
    expect(trendMagnitude("slight-increase")).toBe(1);
    expect(trendMagnitude("increase")).toBe(2);
    expect(trendMagnitude("strong-increase")).toBe(3);
    expect(trendMagnitude("very-strong-increase")).toBe(4);
  });
});

describe("buildRiskProfile", () => {
  // A warming scenario: future is +3 °C across the board, drier, with more intense rain.
  const yearsB = [1991, 1992];
  const yearsF = [2021, 2022];
  const baseline = daily(yearsB, {
    tmax: (d) => 25 + 8 * Math.sin((d / 365) * 2 * Math.PI), // peaks ~33 → some hot days
    tmin: (d) => 12 + 8 * Math.sin((d / 365) * 2 * Math.PI), // peaks ~20 → few tropical nights
    tmean: (d) => 18 + 8 * Math.sin((d / 365) * 2 * Math.PI),
    precip: (d) => (d % 5 === 0 ? 10 : 0), // rain every 5th day
    soil: () => 0.25,
  });
  const future = daily(yearsF, {
    tmax: (d) => 28 + 8 * Math.sin((d / 365) * 2 * Math.PI), // +3 °C → many more hot days
    tmin: (d) => 15 + 8 * Math.sin((d / 365) * 2 * Math.PI), // +3 °C → many more tropical nights
    tmean: (d) => 21 + 8 * Math.sin((d / 365) * 2 * Math.PI),
    precip: (d) => (d % 7 === 0 ? 12 : 0), // rain less often but heavier → drier, longer dry spells
    soil: () => 0.22, // drier topsoil
  });

  const profile = buildRiskProfile(baseline, future, "TEST_MODEL")!;

  it("produces a profile with headline warming ≈ +3 °C", () => {
    expect(profile).not.toBeNull();
    expect(profile.warming).toBeGreaterThan(2.7);
    expect(profile.warming).toBeLessThan(3.3);
    expect(hasRiskData(profile)).toBe(true);
  });

  const byKey = new Map(profile.metrics.map((m) => [m.key, m]));

  it("hot days and tropical nights rise (adverse)", () => {
    const heat = byKey.get("heat")!;
    const trop = byKey.get("tropicalNights")!;
    expect(heat.future).toBeGreaterThan(heat.baseline);
    expect(heat.sense).toBe("adverse");
    expect(trendDirection(heat.trend)).toBe(1);
    expect(trop.future).toBeGreaterThan(trop.baseline);
    expect(trop.sense).toBe("adverse");
  });

  it("cooling demand rises and heating demand falls", () => {
    const cooling = byKey.get("cooling")!;
    const heating = byKey.get("heating")!;
    expect(cooling.future).toBeGreaterThan(cooling.baseline);
    expect(cooling.sense).toBe("adverse");
    expect(heating.future).toBeLessThan(heating.baseline);
    expect(heating.sense).toBe("benign"); // less heating needed reads as easing
  });

  it("topsoil drying reads as adverse", () => {
    const soil = byKey.get("soilMoisture")!;
    expect(soil.future).toBeLessThan(soil.baseline);
    expect(soil.sense).toBe("adverse"); // lower moisture = higher hazard
  });

  it("returns null when the temperature series is missing", () => {
    expect(buildRiskProfile({ daily: { time: [] } }, future, "X")).toBeNull();
  });

  it("derives the extended hazard metrics (extreme heat, heat-stress, aridity, fire weather, snow)", () => {
    const yb = [1991, 1992];
    const yf = [2021, 2022];
    // Baseline: mild — never ≥35 °C, humid-but-not-hot, wetter than it evaporates, calm, snowy.
    const b = daily(yb, {
      tmax: (d) => 24 + 6 * Math.sin((d / 365) * 2 * Math.PI), // peaks ~30, never 35
      tmin: (d) => 8 + 6 * Math.sin((d / 365) * 2 * Math.PI),
      tmean: (d) => 16 + 6 * Math.sin((d / 365) * 2 * Math.PI),
      precip: (d) => (d % 3 === 0 ? 6 : 0), // frequent rain → few dry+windy days
      soil: () => 0.28,
      rh: () => 55, // below the 60 % heat-stress humidity gate
      et0: () => 2, // low evaporation → positive water balance
      wind: () => 10, // calm → below the 25 km/h fire-weather gate
      snow: (d) => (d % 10 === 0 ? 4 : 0), // regular snowfall
    });
    // Future: hotter (many ≥35 °C days), humid heat, drier + windier (fire weather), less snow.
    const f = daily(yf, {
      tmax: (d) => 33 + 6 * Math.sin((d / 365) * 2 * Math.PI), // peaks ~39 → real ≥35 °C tail
      tmin: (d) => 14 + 6 * Math.sin((d / 365) * 2 * Math.PI),
      tmean: (d) => 23 + 6 * Math.sin((d / 365) * 2 * Math.PI),
      precip: () => 0, // bone dry
      soil: () => 0.18,
      rh: () => 65, // above the 60 % gate → hot + humid
      et0: () => 6, // high evaporation → negative water balance (drier)
      wind: () => 30, // windy → fire-weather gate met
      snow: () => 0, // no snow left
    });
    const p = buildRiskProfile(b, f, "TEST_MODEL")!;
    const by = new Map(p.metrics.map((m) => [m.key, m]));

    const veryHot = by.get("veryHot")!;
    expect(veryHot.baseline).toBe(0); // never reached 35 in the baseline
    expect(veryHot.future).toBeGreaterThan(0);
    expect(veryHot.sense).toBe("adverse");

    const humid = by.get("humidHeat")!;
    expect(humid.future).toBeGreaterThan(humid.baseline); // baseline RH<60 → 0 stress days
    expect(humid.sense).toBe("adverse");

    const aridity = by.get("aridity")!;
    expect(aridity.baseline).toBeGreaterThan(aridity.future); // wetter → drier water balance
    expect(aridity.sense).toBe("adverse"); // a FALL in water balance is the hazard (benign-when-up)

    const fire = by.get("fireRisk")!;
    expect(fire.future).toBeGreaterThan(fire.baseline); // hot+dry+windy only in the future
    expect(fire.sense).toBe("adverse");

    const snow = by.get("snow")!;
    expect(snow.future).toBeLessThan(snow.baseline); // snowfall collapses
    expect(snow.sense).toBe("neutral"); // shown, but not labelled good/bad
  });

  it("produces warming stripes for every qualifying year", () => {
    expect(profile.stripes.length).toBe(4); // 2 baseline + 2 future years
    expect(profile.stripes[0].year).toBe(1991);
    expect(profile.stripes.at(-1)!.year).toBe(2022);
    expect(profile.models).toEqual(["TEST_MODEL"]);
  });
});

describe("buildEnsembleProfile", () => {
  const yearsB = [1991, 1992];
  const yearsF = [2021, 2022];
  // Two models with a suffixed multi-model response; model A warms +3 °C, model B +1 °C.
  function multiDaily(years: number[], meanA: (d: number) => number, meanB: (d: number) => number): ClimateApiResponse {
    const { time } = series(years, () => 0);
    const genMean = (fn: (d: number) => number) => series(years, (d) => fn(d)).vals;
    const genMax = (fn: (d: number) => number) => series(years, (d) => fn(d) + 7).vals;
    const genMin = (fn: (d: number) => number) => series(years, (d) => fn(d) - 6).vals;
    const precip = series(years, (d) => (d % 5 === 0 ? 10 : 0)).vals;
    const soil = series(years, () => 0.25).vals;
    return {
      daily: {
        time,
        temperature_2m_mean_MODEL_A: genMean(meanA),
        temperature_2m_max_MODEL_A: genMax(meanA),
        temperature_2m_min_MODEL_A: genMin(meanA),
        precipitation_sum_MODEL_A: precip,
        soil_moisture_0_to_10cm_mean_MODEL_A: soil,
        temperature_2m_mean_MODEL_B: genMean(meanB),
        temperature_2m_max_MODEL_B: genMax(meanB),
        temperature_2m_min_MODEL_B: genMin(meanB),
        precipitation_sum_MODEL_B: precip,
        soil_moisture_0_to_10cm_mean_MODEL_B: soil,
      } as unknown as ClimateApiResponse["daily"],
    };
  }
  const wave = (base: number) => (d: number) => base + 8 * Math.sin((d / 365) * 2 * Math.PI);
  const baseline = multiDaily(yearsB, wave(18), wave(18));
  const future = multiDaily(yearsF, wave(21), wave(19)); // A +3, B +1

  it("extractModelDaily pulls the right suffixed series", () => {
    const a = extractModelDaily(baseline.daily, "MODEL_A")!;
    const b = extractModelDaily(baseline.daily, "MODEL_B")!;
    expect(a.temperature_2m_mean).toBeDefined();
    expect(a.temperature_2m_mean).not.toBe(b.temperature_2m_mean);
  });

  it("averages warming across models (≈ +2 °C from +3 and +1)", () => {
    const ens = buildEnsembleProfile(baseline, future, ["MODEL_A", "MODEL_B"])!;
    expect(ens).not.toBeNull();
    expect(ens.models).toEqual(["MODEL_A", "MODEL_B"]);
    expect(ens.model).toBe("2-model ensemble");
    expect(ens.warming).toBeGreaterThan(1.7);
    expect(ens.warming).toBeLessThan(2.3);
  });

  it("reports agreement = 1 when both models move the same way (warming)", () => {
    const ens = buildEnsembleProfile(baseline, future, ["MODEL_A", "MODEL_B"])!;
    const heat = ens.metrics.find((m) => m.key === "heat")!;
    expect(heat.agreement).toBe(1); // both models add hot days
    expect(heat.sense).toBe("adverse");
  });

  it("falls back to a single-model profile when only one model has data", () => {
    const onlyA = buildEnsembleProfile(baseline, future, ["MODEL_A", "MODEL_MISSING"])!;
    expect(onlyA.models).toEqual(["MODEL_A"]);
  });
});
