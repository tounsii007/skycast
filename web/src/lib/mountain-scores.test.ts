import { describe, it, expect } from "vitest";
import {
  trap,
  ramp,
  fall,
  clamp01,
  scoreActivity,
  scoreAllActivities,
  hazardHour,
  peakHazard,
  moonPhase,
  interpToAltitude,
  type ScoreHour,
  type ScoreContext,
} from "./mountain-scores";

// A perfect summer summit hour: mild, calm, dry, clear-ish, good visibility, daylight.
function idealHour(over: Partial<ScoreHour> = {}): ScoreHour {
  return {
    time: "2026-07-15T10:00",
    isDay: true,
    tempC: 12,
    apparentC: 12,
    windKmh: 6,
    gustKmh: 12,
    precipMm: 0,
    precipProb: 0,
    snowfallCm: 0,
    cloudCover: 25,
    visibilityM: 30000,
    uvIndex: 4,
    humidity: 45,
    weatherCode: 1,
    ...over,
  };
}

const CTX: ScoreContext = { summitM: 2500, lat: 46, snowDepthCm: 0, recentSnowfallCm: 0, moonIllumination: 0 };

describe("membership helpers", () => {
  it("trap ramps and plateaus", () => {
    expect(trap(0, 0, 1, 2, 3)).toBe(0);
    expect(trap(1, 0, 1, 2, 3)).toBe(1);
    expect(trap(1.5, 0, 1, 2, 3)).toBe(1);
    expect(trap(0.5, 0, 1, 2, 3)).toBeCloseTo(0.5);
    expect(trap(2.5, 0, 1, 2, 3)).toBeCloseTo(0.5);
    expect(trap(3, 0, 1, 2, 3)).toBe(0);
  });
  it("ramp and fall are complementary", () => {
    expect(ramp(5, 0, 10)).toBeCloseTo(0.5);
    expect(fall(5, 0, 10)).toBeCloseTo(0.5);
    expect(ramp(-1, 0, 10)).toBe(0);
    expect(fall(11, 0, 10)).toBe(0);
  });
  it("clamp01 bounds", () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(0.3)).toBe(0.3);
  });
});

describe("hiking score", () => {
  it("scores an ideal day very high", () => {
    const hours = Array.from({ length: 12 }, (_, i) => idealHour({ time: `2026-07-15T${String(8 + i).padStart(2, "0")}:00` }));
    const s = scoreActivity("hiking", hours, CTX);
    expect(s.score).toBeGreaterThanOrEqual(85);
    expect(s.band).toBe(4);
    expect(s.best).not.toBeNull();
  });

  it("a gale destroys the hiking score even if warm and dry", () => {
    const hours = Array.from({ length: 12 }, () => idealHour({ windKmh: 70, gustKmh: 95 }));
    const s = scoreActivity("hiking", hours, CTX);
    expect(s.score).toBeLessThan(15);
    expect(s.band).toBeLessThanOrEqual(1);
  });

  it("a thunderstorm hour is near-zero", () => {
    const h = idealHour({ weatherCode: 95 });
    const s = scoreActivity("hiking", [h, h, h], CTX, 3);
    expect(s.score).toBeLessThan(15);
  });

  it("night hours are ineligible for a day sport (no window)", () => {
    const hours = Array.from({ length: 6 }, () => idealHour({ isDay: false }));
    const s = scoreActivity("hiking", hours, CTX);
    expect(s.best).toBeNull();
    expect(s.average).toBe(0);
  });

  it("picks the calm morning window over a stormy afternoon", () => {
    const morning = Array.from({ length: 4 }, (_, i) => idealHour({ time: `2026-07-15T0${8 + i}:00` }));
    const afternoon = Array.from({ length: 4 }, (_, i) => idealHour({ time: `2026-07-15T${13 + i}:00`, windKmh: 55, gustKmh: 80 }));
    const s = scoreActivity("hiking", [...morning, ...afternoon], CTX, 12);
    expect(s.best).not.toBeNull();
    expect(s.best!.start).toBe("08:00");
    expect(Number(s.best!.end.slice(0, 2))).toBeLessThanOrEqual(11);
  });
});

describe("skiing & powder", () => {
  it("skiing needs snow on the ground", () => {
    const cold = idealHour({ tempC: -5, apparentC: -8, isDay: true });
    const noSnow = scoreActivity("skiing", [cold, cold, cold], { ...CTX, snowDepthCm: 0, recentSnowfallCm: 0 }, 3);
    const deepSnow = scoreActivity("skiing", [cold, cold, cold], { ...CTX, snowDepthCm: 120, recentSnowfallCm: 0 }, 3);
    expect(deepSnow.score).toBeGreaterThan(noSnow.score);
    expect(noSnow.score).toBeLessThan(25);
  });

  it("powder rewards recent cold snow and punishes wind", () => {
    const h = idealHour({ tempC: -8, apparentC: -10 });
    const calm = scoreActivity("powder", [h, h], { ...CTX, recentSnowfallCm: 40 }, 2);
    const windy = scoreActivity("powder", [{ ...h, gustKmh: 50 }, { ...h, gustKmh: 50 }], { ...CTX, recentSnowfallCm: 40 }, 2);
    expect(calm.score).toBeGreaterThan(windy.score);
    expect(calm.score).toBeGreaterThan(50);
  });
});

describe("stargazing", () => {
  it("clear dark night at a new moon scores high", () => {
    const night = idealHour({ isDay: false, cloudCover: 5, humidity: 35, weatherCode: 0 });
    const s = scoreActivity("stargazing", [night, night, night], { ...CTX, moonIllumination: 0 }, 3);
    expect(s.score).toBeGreaterThan(70);
  });
  it("full moon and cloud lower it", () => {
    const night = idealHour({ isDay: false, cloudCover: 80, humidity: 90, weatherCode: 3 });
    const s = scoreActivity("stargazing", [night, night], { ...CTX, moonIllumination: 1 }, 2);
    expect(s.score).toBeLessThan(30);
  });
});

describe("hazard index", () => {
  it("calm ideal hour is low hazard", () => {
    expect(hazardHour(idealHour()).index).toBeLessThan(15);
  });
  it("a gale flags wind and scores high", () => {
    const hz = hazardHour(idealHour({ windKmh: 90, gustKmh: 120 }));
    expect(hz.index).toBeGreaterThan(70);
    expect(hz.drivers).toContain("wind");
  });
  it("a thunderstorm flags thunder", () => {
    expect(hazardHour(idealHour({ weatherCode: 96 })).drivers).toContain("thunder");
  });
  it("peakHazard finds the worst hour", () => {
    const hours = [idealHour(), idealHour({ gustKmh: 115 }), idealHour()];
    expect(peakHazard(hours, 3).index).toBeGreaterThan(70);
  });
});

describe("discrimination & realism (iter 4)", () => {
  it("a briefly-good day scores below an all-good day (best+average blend)", () => {
    const allGood = Array.from({ length: 8 }, () => idealHour());
    const brieflyGood = [idealHour(), idealHour(), ...Array.from({ length: 6 }, () => idealHour({ windKmh: 50, gustKmh: 78 }))];
    const a = scoreActivity("hiking", allGood, CTX, 8).score;
    const b = scoreActivity("hiking", brieflyGood, CTX, 8).score;
    expect(a).toBeGreaterThan(b);
  });

  it("climbing is sensitive to humidity (damp rock), hiking far less so", () => {
    const dry = Array.from({ length: 6 }, () => idealHour({ humidity: 40 }));
    const humid = Array.from({ length: 6 }, () => idealHour({ humidity: 99 }));
    const climbDry = scoreActivity("climbing", dry, CTX, 6).score;
    const climbHumid = scoreActivity("climbing", humid, CTX, 6).score;
    expect(climbDry).toBeGreaterThan(climbHumid + 8); // meaningful gap
  });

  it("hiking rewards a clear panorama over a hazy one", () => {
    const clear = Array.from({ length: 6 }, () => idealHour({ visibilityM: 40000 }));
    const hazy = Array.from({ length: 6 }, () => idealHour({ visibilityM: 4000 }));
    expect(scoreActivity("hiking", clear, CTX, 6).score).toBeGreaterThan(scoreActivity("hiking", hazy, CTX, 6).score);
  });

  it("different day-sports diverge on the same mixed day", () => {
    // Warm, breezy, humid afternoon: hiking/climbing/trail should NOT all be identical.
    const hours = Array.from({ length: 8 }, (_, i) => idealHour({ time: `2026-07-15T${String(9 + i).padStart(2, "0")}:00`, apparentC: 20 + (i % 3), windKmh: 15 + i, gustKmh: 30 + 2 * i, humidity: 70 + i }));
    const s = scoreAllActivities(hours, CTX, 8);
    const set = new Set([s.hiking.score, s.climbing.score, s.trailRunning.score]);
    expect(set.size).toBeGreaterThan(1);
  });
});

describe("scoreAllActivities", () => {
  it("returns every activity key", () => {
    const all = scoreAllActivities([idealHour(), idealHour()], CTX, 2);
    for (const k of ["hiking", "climbing", "trailRunning", "skiing", "powder", "photography", "stargazing"] as const) {
      expect(all[k]).toBeDefined();
      expect(all[k].score).toBeGreaterThanOrEqual(0);
      expect(all[k].score).toBeLessThanOrEqual(100);
    }
  });
});

describe("moonPhase", () => {
  it("is near-new around a known new moon (2000-01-06)", () => {
    const m = moonPhase("2000-01-06");
    expect(m.illumination).toBeLessThan(0.05);
    expect(m.phaseIndex).toBe(0);
  });
  it("is near-full about two weeks later", () => {
    const m = moonPhase("2000-01-21");
    expect(m.illumination).toBeGreaterThan(0.9);
  });
  it("illumination stays within 0..1", () => {
    for (const d of ["2026-01-01", "2026-03-15", "2026-07-04", "2026-11-30"]) {
      const m = moonPhase(d);
      expect(m.illumination).toBeGreaterThanOrEqual(0);
      expect(m.illumination).toBeLessThanOrEqual(1);
    }
  });
});

describe("interpToAltitude", () => {
  it("interpolates linearly between surface and one level", () => {
    // surface 1000 m @ 10 °C, level 3000 m @ -3 °C → 2000 m ≈ 3.5 °C
    const v = interpToAltitude(1000, 10, [{ altM: 3000, val: -3 }], 2000);
    expect(v).toBeCloseTo(3.5, 1);
  });
  it("extrapolates above the highest sample with the top gradient", () => {
    // 2000→4000 gradient -6.5 °C/km; extend to 5000 m
    const v = interpToAltitude(2000, 0, [{ altM: 4000, val: -13 }], 5000);
    expect(v).toBeCloseTo(-19.5, 1);
  });
  it("returns the single value when only one sample is usable", () => {
    expect(interpToAltitude(1000, null, [{ altM: 3000, val: -3 }], 5000)).toBe(-3);
  });
  it("returns null with no usable samples", () => {
    expect(interpToAltitude(1000, null, [{ altM: null, val: null }], 2000)).toBeNull();
  });
});
