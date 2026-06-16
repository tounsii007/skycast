import { describe, it, expect } from "vitest";
import {
  comfortScore,
  comfortScoreWith,
  beachScore,
  beachScoreWith,
  skiScore,
  skiScoreWith,
  skiSeasonActive,
  destinationId,
  scoreLabel,
  TRAVEL_ID_BASE,
} from "@/lib/travel";
import type { CurrentBrief } from "@/lib/open-meteo";

const brief = (over: Partial<CurrentBrief> = {}): CurrentBrief => ({
  temperature: 22,
  apparentTemperature: 22,
  weatherCode: 0, // clear
  isDay: true,
  windSpeed: 5,
  humidity: 50,
  uvIndexMax: 5,
  precipProbMax: 0,
  tempMax: 24,
  tempMin: 14,
  timezone: "UTC",
  ...over,
});

describe("comfortScore", () => {
  it("peaks for a clear, dry, ~22°C, low-wind day", () => {
    const s = comfortScore(brief({ apparentTemperature: 22, weatherCode: 0, precipProbMax: 0, windSpeed: 3 }));
    expect(s).toBeGreaterThanOrEqual(95);
    expect(s).toBeLessThanOrEqual(100);
  });

  it("is penalized hard by thunderstorms vs lighter rain", () => {
    const storm = comfortScore(brief({ weatherCode: 95 })); // thunder -30
    const rain = comfortScore(brief({ weatherCode: 61 })); // rain -18
    expect(storm).toBeLessThan(rain);
  });

  it("drops with extreme apparent temperature and high precip probability", () => {
    const hot = comfortScore(brief({ apparentTemperature: 42, precipProbMax: 90 }));
    expect(hot).toBeLessThan(50);
  });

  it("clamps into [0,100]", () => {
    const s = comfortScore(brief({ apparentTemperature: -30, weatherCode: 95, precipProbMax: 100, windSpeed: 80 }));
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
  });

  it("surfaces the strongest factors, strongest first", () => {
    const { factors } = comfortScoreWith(brief({ apparentTemperature: 22, weatherCode: 0, precipProbMax: 0, windSpeed: 2 }));
    expect(factors.length).toBeLessThanOrEqual(3);
    expect(factors[0]).toBe("factor.warm"); // 22°C → warm, highest weight
    expect(factors).toContain("factor.dry");
  });
});

describe("beachScore", () => {
  it("rewards a hot, sunny, dry, calm day", () => {
    const s = beachScore(brief({ tempMax: 30, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
    expect(s).toBe(100);
  });

  it("penalizes cold water-weather and rain heavily", () => {
    const cold = beachScore(brief({ tempMax: 12 }));
    const rain = beachScore(brief({ tempMax: 30, weatherCode: 61 }));
    expect(cold).toBeLessThan(80);
    expect(rain).toBeLessThan(80);
  });

  it("labels very hot days with the 'hot' factor", () => {
    const { factors } = beachScoreWith(brief({ tempMax: 36, weatherCode: 0 }));
    expect(factors).toContain("factor.hot");
  });

  it("labels clear skies as sunny", () => {
    const { factors } = beachScoreWith(brief({ tempMax: 28, weatherCode: 0 }));
    expect(factors).toContain("factor.sunny");
  });
});

describe("skiScore", () => {
  it("rewards cold temps with fresh snow", () => {
    const s = skiScore(brief({ tempMax: -2, weatherCode: 73 })); // snow
    expect(s).toBeGreaterThanOrEqual(90);
  });

  it("penalizes warm rain", () => {
    const s = skiScore(brief({ tempMax: 12, weatherCode: 61 }));
    expect(s).toBeLessThan(50);
  });

  it("surfaces the fresh-snow factor only when it is actually snowing", () => {
    const snowy = skiScoreWith(brief({ tempMax: -1, weatherCode: 75 }));
    expect(snowy.factors).toContain("factor.freshSnow");
    const clear = skiScoreWith(brief({ tempMax: -1, weatherCode: 0 }));
    expect(clear.factors).not.toContain("factor.freshSnow");
  });
});

describe("skiSeasonActive", () => {
  // Northern hemisphere (lat >= 0): season Nov–Apr (months 11,12,1,2,3,4).
  it("is active in the Northern winter window (Nov–Apr) for a Northern resort", () => {
    const northLat = 46; // Alps
    for (const m of [11, 12, 1, 2, 3, 4]) {
      expect(skiSeasonActive(m, northLat), `month ${m}`).toBe(true);
    }
  });

  it("is inactive in the Northern off-season (May–Oct) for a Northern resort", () => {
    const northLat = 46;
    for (const m of [5, 6, 7, 8, 9, 10]) {
      expect(skiSeasonActive(m, northLat), `month ${m}`).toBe(false);
    }
  });

  // Southern hemisphere (lat < 0): season Jun–Oct (months 6,7,8,9,10).
  it("is active in the Southern winter window (Jun–Oct) for a Southern resort", () => {
    const southLat = -41; // Patagonia / NZ
    for (const m of [6, 7, 8, 9, 10]) {
      expect(skiSeasonActive(m, southLat), `month ${m}`).toBe(true);
    }
  });

  it("is inactive outside the Southern window for a Southern resort", () => {
    const southLat = -41;
    for (const m of [1, 2, 3, 4, 5, 11, 12]) {
      expect(skiSeasonActive(m, southLat), `month ${m}`).toBe(false);
    }
  });

  it("treats the equator (lat 0) as Northern", () => {
    expect(skiSeasonActive(1, 0)).toBe(true); // Jan → Northern winter
    expect(skiSeasonActive(7, 0)).toBe(false); // Jul → Northern off-season
  });
});

describe("destinationId", () => {
  it("lands in the reserved high id range, clear of GeoNames ids", () => {
    const id = destinationId("Vienna", 48.2082, 16.3738);
    expect(id).toBeGreaterThanOrEqual(TRAVEL_ID_BASE);
    expect(Number.isSafeInteger(id)).toBe(true);
  });

  it("is deterministic for the same name+coords", () => {
    expect(destinationId("Oslo", 59.9139, 10.7522)).toBe(destinationId("Oslo", 59.9139, 10.7522));
  });

  it("differs for different places (collision resistance)", () => {
    const a = destinationId("Paris", 48.8566, 2.3522);
    const b = destinationId("Berlin", 52.52, 13.405);
    expect(a).not.toBe(b);
  });

  it("rounds coordinates to 4dp, so sub-0.0001 jitter keys identically", () => {
    expect(destinationId("Rome", 41.90280, 12.49640)).toBe(destinationId("Rome", 41.902803, 12.496401));
  });
});

describe("scoreLabel", () => {
  it("maps score bands to stable i18n keys at the boundaries", () => {
    expect(scoreLabel(80).label).toBe("score.excellent");
    expect(scoreLabel(79).label).toBe("score.great");
    expect(scoreLabel(65).label).toBe("score.great");
    expect(scoreLabel(64).label).toBe("score.good");
    expect(scoreLabel(50).label).toBe("score.good");
    expect(scoreLabel(49).label).toBe("score.fair");
    expect(scoreLabel(35).label).toBe("score.fair");
    expect(scoreLabel(34).label).toBe("score.poor");
    expect(scoreLabel(0).label).toBe("score.poor");
  });
});
