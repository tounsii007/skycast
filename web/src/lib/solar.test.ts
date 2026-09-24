import { describe, it, expect } from "vitest";
import { analyzeSolar, bestWindow, co2AvoidedKg, defaultSolarSystem, estimateClimatology, mjToKwh, solarDaySky, type SolarData, type SolarHour, type SolarHourPoint } from "./solar";

// Build a synthetic clear-ish day: a bell of GHI/GTI peaking at noon, clear-sky the same
// shape but a touch higher, so cloud loss is small and positive.
function bellDay(date: string, peak: number, cloudFactor = 1): SolarHour[] {
  const hours: SolarHour[] = [];
  for (let hr = 0; hr < 24; hr++) {
    const x = (hr - 12) / 6; // 0 at noon
    const clear = Math.max(0, peak * (1 - x * x)); // parabolic bell
    const isDay = clear > 0;
    const ghi = clear * cloudFactor;
    hours.push({
      time: `${date}T${String(hr).padStart(2, "0")}:00`,
      ghi: isDay ? ghi : 0,
      ghiClear: isDay ? clear : 0,
      dni: isDay ? ghi * 0.7 : 0,
      dhi: isDay ? ghi * 0.3 : 0,
      gti: isDay ? ghi * 1.05 : 0, // tilted a bit higher than horizontal
      cloudCover: (1 - cloudFactor) * 100,
      temperature: 20,
      isDay,
    });
  }
  return hours;
}

function makeData(hours: SolarHour[], dates: string[]): SolarData {
  return {
    latitude: 52.5,
    longitude: 13.4,
    timezone: "Europe/Berlin",
    elevationM: 34,
    hours,
    days: dates.map((date) => ({ date, shortwaveSumMj: 18, sunshineSeconds: 8 * 3600, daylightSeconds: 15 * 3600 })),
    satellite: null,
  };
}

describe("estimateClimatology", () => {
  const sys = defaultSolarSystem(48); // PR 0.8
  it("turns a 12-month GHI climatology into monthly + annual yield", () => {
    // A seasonal GHI curve (kWh/m²/day): low in winter, high in summer.
    const monthly = [1.2, 2.1, 3.4, 4.8, 6.0, 6.6, 6.4, 5.6, 4.2, 2.7, 1.5, 1.0];
    const c = estimateClimatology(monthly, sys, 3)!;
    expect(c).not.toBeNull();
    expect(c.years).toBe(3);
    expect(c.monthlyYieldKwhPerKwp).toHaveLength(12);
    // Yield factor = 1.12 (POA) × 0.8 (PR) × 0.95 (thermal) ≈ 0.851.
    expect(c.monthlyYieldKwhPerKwp[5]).toBeCloseTo(6.6 * 1.12 * 0.8 * 0.95, 1);
    // Summer yields more than winter.
    expect(c.monthlyYieldKwhPerKwp[5]).toBeGreaterThan(c.monthlyYieldKwhPerKwp[11]);
    // Annual yield ≈ Σ(daily yield × days) — a plausible mid-latitude figure (~1000 kWh/kWp).
    expect(c.annualYieldKwhPerKwp).toBeGreaterThan(800);
    expect(c.annualYieldKwhPerKwp).toBeLessThan(1400);
    expect(c.annualGhiKwh).toBeGreaterThan(c.annualYieldKwhPerKwp); // resource > yield after losses
  });

  it("returns null unless all twelve months carry data", () => {
    expect(estimateClimatology([1, 2, 3], sys, 3)).toBeNull();
    const gap = [1.2, 2.1, 3.4, 4.8, 6.0, 6.6, 6.4, 5.6, 4.2, 2.7, 1.5, null];
    expect(estimateClimatology(gap, sys, 3)).toBeNull();
  });
});

describe("defaultSolarSystem", () => {
  it("tilts toward the latitude and faces the equator", () => {
    const north = defaultSolarSystem(52.5);
    expect(north.tilt).toBe(53); // round(|lat|), clamped to the roof range
    expect(north.azimuth).toBe(0); // south-facing in the N hemisphere
    const south = defaultSolarSystem(-33.9);
    expect(south.azimuth).toBe(180); // north-facing in the S hemisphere
    expect(south.tilt).toBe(34);
  });
  it("clamps the tilt to a sane roof range", () => {
    expect(defaultSolarSystem(2).tilt).toBe(10); // floor near the equator
    expect(defaultSolarSystem(78).tilt).toBe(55); // ceiling in the high arctic
  });
});

describe("analyzeSolar — clear day", () => {
  const data = makeData(bellDay("2026-07-24", 900, 1), ["2026-07-24"]);
  const a = analyzeSolar(data);

  it("reports data present and a positive production", () => {
    expect(a.hasData).toBe(true);
    expect(a.today.productionKwhPerKwp).toBeGreaterThan(3);
  });
  it("shows near-zero cloud loss on a clear day", () => {
    expect(a.today.cloudLossPct).toBeLessThanOrEqual(1);
  });
  it("finds a midday peak and a best window around noon", () => {
    expect(a.today.peakTime).not.toBeNull();
    expect(a.today.peakTime!.slice(11, 13)).toBe("12");
    expect(a.today.bestWindow).not.toBeNull();
    // The best 3-h block should straddle noon and hold a large share of the day's yield.
    expect(a.today.bestWindow!.sharePct).toBeGreaterThan(30);
  });
  it("classifies the current sky as clear", () => {
    expect(a.current.skyClass).toBe("clear");
    expect(a.current.clearSkyIndex).toBeGreaterThan(0.9);
  });
});

describe("analyzeSolar — cloudy day cuts yield", () => {
  const clear = analyzeSolar(makeData(bellDay("2026-07-24", 900, 1), ["2026-07-24"]));
  const cloudy = analyzeSolar(makeData(bellDay("2026-07-24", 900, 0.4), ["2026-07-24"]));

  it("produces less than the clear day", () => {
    expect(cloudy.today.productionKwhPerKwp).toBeLessThan(clear.today.productionKwhPerKwp);
  });
  it("reports a material cloud loss and a clear-sky potential above actual", () => {
    expect(cloudy.today.cloudLossPct).toBeGreaterThan(40);
    expect(cloudy.today.clearSkyKwhPerKwp).toBeGreaterThan(cloudy.today.productionKwhPerKwp);
  });
  it("classifies the sky as not clear", () => {
    expect(["partly", "cloudy", "overcast"]).toContain(cloudy.current.skyClass);
  });
});

describe("analyzeSolar — multi-day outlook", () => {
  const hours = [...bellDay("2026-07-24", 900, 1), ...bellDay("2026-07-25", 900, 0.5), ...bellDay("2026-07-26", 900, 0.8)];
  const a = analyzeSolar(makeData(hours, ["2026-07-24", "2026-07-25", "2026-07-26"]));
  it("returns one point per day, today first", () => {
    expect(a.daily).toHaveLength(3);
    expect(a.today.date).toBe("2026-07-24");
    expect(a.daily[0].date).toBe("2026-07-24");
  });
  it("the cloudier middle day produces least", () => {
    expect(a.daily[1].productionKwhPerKwp).toBeLessThan(a.daily[0].productionKwhPerKwp);
    expect(a.daily[1].productionKwhPerKwp).toBeLessThan(a.daily[2].productionKwhPerKwp);
  });
});

describe("analyzeSolar — no data degrades gracefully", () => {
  const a = analyzeSolar(makeData([], []));
  it("reports no data and zeroed today", () => {
    expect(a.hasData).toBe(false);
    expect(a.today.productionKwhPerKwp).toBe(0);
    expect(a.today.bestWindow).toBeNull();
    expect(a.current.skyClass).toBeNull();
  });
});

describe("analyzeSolar — satellite nowcast", () => {
  const hours = bellDay("2026-07-24", 900, 0.6);
  const data = makeData(hours, ["2026-07-24"]);
  // Observed noon reading sunnier than forecast at the same timestamp.
  data.satellite = [
    { time: "2026-07-24T11:00", ghi: 700, ghiClear: 850, forecastGhi: 540 },
    { time: "2026-07-24T12:00", ghi: 780, ghiClear: 900, forecastGhi: 540 },
    { time: "2026-07-24T13:00", ghi: 760, ghiClear: 880, forecastGhi: 520 },
  ];
  const a = analyzeSolar(data);
  it("summarises the latest observed reading and a positive forecast deviation", () => {
    expect(a.satellite).not.toBeNull();
    expect(a.satellite!.ghi).toBe(760);
    expect(a.satellite!.forecastDeviationPct).toBeGreaterThan(0); // observed sunnier than forecast
    expect(a.satellite!.skyClass).toBeTruthy();
  });
});

describe("bestWindow", () => {
  const pts: SolarHourPoint[] = [0.1, 0.3, 0.8, 0.9, 0.7, 0.2].map((p, i) => ({
    time: `2026-07-24T${String(9 + i).padStart(2, "0")}:00`,
    hour: 9 + i,
    ghi: p * 1000,
    ghiClear: 1000,
    powerKwPerKwp: p,
    isDay: true,
  }));
  it("picks the highest-output contiguous block", () => {
    const w = bestWindow(pts, 3, pts.reduce((s, p) => s + p.powerKwPerKwp, 0));
    expect(w).not.toBeNull();
    expect(w!.startTime).toBe("2026-07-24T11:00"); // 0.8+0.9+0.7 is the best 3-h sum
    expect(w!.endTime).toBe("2026-07-24T13:00");
  });
  it("returns null when there are too few points or no output", () => {
    expect(bestWindow(pts.slice(0, 2), 3, 1)).toBeNull();
    expect(bestWindow(pts, 3, 0)).toBeNull();
  });
});

describe("mjToKwh", () => {
  it("converts MJ/m² to kWh/m²", () => {
    expect(mjToKwh(3.6)).toBe(1);
    expect(mjToKwh(null)).toBeNull();
  });
});

describe("co2AvoidedKg", () => {
  it("scales linearly with kWh and is non-negative", () => {
    expect(co2AvoidedKg(10)).toBeCloseTo(4.2, 1);
    expect(co2AvoidedKg(0)).toBe(0);
    expect(co2AvoidedKg(-5)).toBe(0);
    expect(co2AvoidedKg(NaN)).toBe(0);
  });
});

describe("solarDaySky", () => {
  it("classes a day by the share of its own clear-sky potential", () => {
    expect(solarDaySky(5.4, 6.0)).toBe("clear"); // 90 %
    expect(solarDaySky(3.9, 6.0)).toBe("partly"); // 65 %
    expect(solarDaySky(1.8, 6.0)).toBe("cloudy"); // 30 %
    expect(solarDaySky(0.6, 6.0)).toBe("overcast"); // 10 %
  });

  it("gives the same word to a good winter day as to a good summer day", () => {
    // The whole point of the ratio: a December day in the north that delivers everything the sun
    // offered is not a poor solar day just because the sun offered little. Rating kWh/kWp on a
    // fixed scale would have called the first one poor and the second excellent.
    expect(solarDaySky(0.55, 0.6)).toBe(solarDaySky(6.4, 7.0));
  });

  it("speaks the SAME four words the rest of the page uses for the sky", () => {
    // Not a parallel grading vocabulary: a day at 90 % of its clear-sky potential WAS a clear
    // day, so the existing sky labels are not an approximation of the grade, they are the grade.
    // It also means the outlook needs no new translated copy — solar.sky.* already ships in all
    // 34 languages, which solar.tier.* would not have.
    expect(["clear", "partly", "cloudy", "overcast"]).toContain(solarDaySky(5.4, 6.0));
  });

  it("returns null where the ratio carries no meaning", () => {
    // A polar day with 0.05 out of a possible 0.06 kWh/kWp is not a clear solar day.
    expect(solarDaySky(0.05, 0.06)).toBeNull();
    expect(solarDaySky(NaN, 6)).toBeNull();
    expect(solarDaySky(3, NaN)).toBeNull();
  });
});
