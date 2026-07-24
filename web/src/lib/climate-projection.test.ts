import { describe, it, expect } from "vitest";
import {
  buildRiskProfile,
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
});
