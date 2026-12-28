import { describe, it, expect } from "vitest";
import { comfortScore } from "@/lib/travel";
import {
  recommendations,
  outdoorScore,
  type CopilotContext,
} from "@/lib/copilot-engine";
import type { CurrentBrief } from "@/lib/open-meteo";
import type {
  AirQuality,
  CurrentWeather,
  DayPoint,
  Forecast,
  GeoPlace,
  HourPoint,
} from "@/lib/types";

/* ===========================================================================
 * Scoring stress matrix — comfortScore (travel.ts) + outdoorScore / recommendations
 * (copilot-engine.ts) across diverse climates used as proxies for real places.
 *
 * We treat each climate archetype as a place. The matrix spans the obvious axes:
 *   polar cold · desert heat (45°C) · tropical humid · storm/thunder · fog ·
 *   high UV · high wind · perfect mild day.
 *
 * Invariants asserted:
 *   - bounded 0..100, integer, never NaN, deterministic
 *   - monotonic in the obviously-good/bad direction where the code allows it
 *   - recommendations() returns coherent, non-empty advice per extreme
 *   - severity ordering across archetypes is sane
 *
 * Two entries here started life on the documented-weakness register and are now
 * ordinary assertions, because the source behind them changed:
 *   1. comfortScore's temperature penalty was CAPPED (Math.min(45, …)), so it
 *      stopped moving past ~41°C and a +45°C desert tied a −30°C pole. tempPenalty()
 *      halves its slope at that knee instead, so the extremes stay ordered.
 *   2. outdoorScore ignored the precipitation probability, so a clear sky with rain
 *      an hour out scored like a settled one. It reads the near-term risk now.
 *      Humidity is still deliberately absent — the feels-like temperature already
 *      carries it, and reading it again would count it twice.
 * =========================================================================== */

/* --------------------------- CurrentBrief fixtures ------------------------- */

const brief = (over: Partial<CurrentBrief> = {}): CurrentBrief => ({
  temperature: 22,
  apparentTemperature: 22,
  weatherCode: 0, // clear
  isDay: true,
  windSpeed: 5,
  humidity: 50,
  cloudCover: 50,
  uvIndexMax: 5,
  precipProbMax: 0,
  tempMax: 24,
  tempMin: 14,
  timezone: "UTC",
  ...over,
});

/* ------------------------- CopilotContext fixtures ------------------------- */

const NOW = "2026-06-19T12:00";

const place = (over: Partial<GeoPlace> = {}): GeoPlace => ({
  id: 1,
  name: "Testville",
  latitude: 0,
  longitude: 0,
  country: "Testland",
  countryCode: "XX",
  timezone: "UTC",
  ...over,
});

const cur = (over: Partial<CurrentWeather> = {}): CurrentWeather => ({
  time: NOW,
  temperature: 20,
  apparentTemperature: 20,
  weatherCode: 0,
  isDay: true,
  windSpeed: 8,
  windDirection: 90,
  windGusts: 14,
  humidity: 50,
  pressure: 1013,
  precipitation: 0,
  cloudCover: 0,
  uvIndex: 3,
  visibility: 20000,
  ...over,
});

const hour = (over: Partial<HourPoint> = {}): HourPoint => ({
  time: NOW,
  temperature: 20,
  weatherCode: 0,
  precipitationProbability: 0,
  isDay: true,
  windSpeed: 8,
  apparentTemperature: 20,
  windGusts: 14,
  humidity: 50,
  precipitation: 0,
  uvIndex: 3,
  cloudCover: 0,
  ...over,
});

const day = (over: Partial<DayPoint> = {}): DayPoint => ({
  date: "2026-06-19",
  weatherCode: 0,
  tempMax: 24,
  tempMin: 14,
  precipitationProbability: 10,
  precipitationSum: 0,
  sunrise: "",
  sunset: "",
  uvIndexMax: 4,
  windSpeedMax: 12, windGustsMax: 12,
  ...over,
});

const forecast = (over: Partial<Forecast> = {}): Forecast => ({
  latitude: 0,
  longitude: 0,
  timezone: "UTC",
  current: cur(),
  hourly: [hour()],
  daily: [day()],
  ...over,
});

const ctx = (
  current: Partial<CurrentWeather> = {},
  over: Partial<CopilotContext> = {},
): CopilotContext => ({
  place: place(),
  forecast: forecast({ current: cur(current) }),
  air: null,
  units: "metric",
  lang: "en",
  ...over,
});

/* --------------------------------------------------------------------------
 * The climate matrix. Each archetype carries BOTH a CurrentBrief (for
 * comfortScore) and a CurrentWeather override (for outdoorScore), kept in sync
 * so the two code paths see the same physical situation. Real named places
 * anchor the human-meaningful end (Reykjavik, Dubai, Singapore, Ushuaia,
 * Marburg).
 * ------------------------------------------------------------------------ */

interface Climate {
  label: string;
  place: GeoPlace;
  brief: CurrentBrief;
  current: Partial<CurrentWeather>;
  /** Coarse human verdict for cross-checks: is this an "outdoor-friendly" day? */
  friendly: boolean;
}

const CLIMATES: Climate[] = [
  {
    label: "perfect mild day (Marburg, spring)",
    place: place({ name: "Marburg", latitude: 50.81, longitude: 8.77, countryCode: "DE", timezone: "Europe/Berlin" }),
    brief: brief({ apparentTemperature: 22, tempMax: 23, weatherCode: 0, precipProbMax: 0, windSpeed: 6, humidity: 50, uvIndexMax: 4 }),
    current: { temperature: 22, apparentTemperature: 22, weatherCode: 0, windSpeed: 6, uvIndex: 4 },
    friendly: true,
  },
  {
    label: "polar cold (Ushuaia, deep winter)",
    place: place({ name: "Ushuaia", latitude: -54.8, longitude: -68.3, countryCode: "AR", timezone: "America/Argentina/Ushuaia" }),
    brief: brief({ apparentTemperature: -22, tempMax: -15, weatherCode: 71, precipProbMax: 60, windSpeed: 40, humidity: 80, uvIndexMax: 1 }),
    current: { temperature: -16, apparentTemperature: -22, weatherCode: 71, windSpeed: 40, uvIndex: 1 },
    friendly: false,
  },
  {
    label: "high-Arctic cold (lat +89 proxy)",
    place: place({ name: "North Pole Station", latitude: 89, longitude: 0, countryCode: "XX", timezone: "UTC" }),
    brief: brief({ apparentTemperature: -35, tempMax: -28, weatherCode: 73, precipProbMax: 50, windSpeed: 30, humidity: 75, uvIndexMax: 0 }),
    current: { temperature: -28, apparentTemperature: -35, weatherCode: 73, windSpeed: 30, uvIndex: 0 },
    friendly: false,
  },
  {
    label: "desert heat 45°C (Dubai, summer noon)",
    place: place({ name: "Dubai", latitude: 25.2, longitude: 55.27, countryCode: "AE", timezone: "Asia/Dubai" }),
    brief: brief({ apparentTemperature: 45, tempMax: 46, weatherCode: 0, precipProbMax: 0, windSpeed: 12, humidity: 25, uvIndexMax: 11 }),
    current: { temperature: 44, apparentTemperature: 45, weatherCode: 0, windSpeed: 12, uvIndex: 11 },
    friendly: false,
  },
  {
    label: "tropical humid (Singapore, sticky afternoon)",
    place: place({ name: "Singapore", latitude: 1.35, longitude: 103.82, countryCode: "SG", timezone: "Asia/Singapore" }),
    brief: brief({ apparentTemperature: 34, tempMax: 33, weatherCode: 1, precipProbMax: 70, windSpeed: 8, humidity: 90, uvIndexMax: 10 }),
    current: { temperature: 31, apparentTemperature: 34, weatherCode: 1, windSpeed: 8, uvIndex: 10 },
    friendly: false,
  },
  {
    label: "thunderstorm (Singapore squall)",
    place: place({ name: "Singapore", latitude: 1.35, longitude: 103.82, countryCode: "SG", timezone: "Asia/Singapore" }),
    brief: brief({ apparentTemperature: 27, tempMax: 30, weatherCode: 95, precipProbMax: 95, windSpeed: 25, humidity: 95, uvIndexMax: 2 }),
    current: { temperature: 27, apparentTemperature: 27, weatherCode: 95, windSpeed: 25, uvIndex: 2 },
    friendly: false,
  },
  {
    label: "fog (Reykjavik, raw grey morning)",
    place: place({ name: "Reykjavik", latitude: 64.13, longitude: -21.9, countryCode: "IS", timezone: "Atlantic/Reykjavik" }),
    brief: brief({ apparentTemperature: 6, tempMax: 8, weatherCode: 45, precipProbMax: 30, windSpeed: 18, humidity: 92, uvIndexMax: 1 }),
    current: { temperature: 7, apparentTemperature: 6, weatherCode: 45, windSpeed: 18, uvIndex: 1 },
    friendly: false,
  },
  {
    label: "high wind (Reykjavik gale, otherwise clear-ish)",
    place: place({ name: "Reykjavik", latitude: 64.13, longitude: -21.9, countryCode: "IS", timezone: "Atlantic/Reykjavik" }),
    brief: brief({ apparentTemperature: 9, tempMax: 11, weatherCode: 2, precipProbMax: 20, windSpeed: 60, humidity: 80, uvIndexMax: 1 }),
    current: { temperature: 10, apparentTemperature: 9, weatherCode: 2, windSpeed: 60, uvIndex: 1 },
    friendly: false,
  },
  {
    label: "high UV but mild & clear (alpine noon)",
    place: place({ name: "Zermatt", latitude: 46.02, longitude: 7.75, countryCode: "CH", timezone: "Europe/Zurich" }),
    brief: brief({ apparentTemperature: 20, tempMax: 22, weatherCode: 0, precipProbMax: 0, windSpeed: 6, humidity: 40, uvIndexMax: 11 }),
    current: { temperature: 20, apparentTemperature: 20, weatherCode: 0, windSpeed: 6, uvIndex: 11 },
    friendly: true,
  },
];

const byLabel = (l: string): Climate => {
  const c = CLIMATES.find((x) => x.label === l);
  if (!c) throw new Error(`no climate ${l}`);
  return c;
};

/* ============================ universal invariants ========================= */

describe("scoring invariants across the full climate matrix", () => {
  for (const c of CLIMATES) {
    it(`comfortScore is a bounded integer, never NaN — ${c.label}`, () => {
      const s = comfortScore(c.brief);
      expect(Number.isNaN(s)).toBe(false);
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    });

    it(`outdoorScore is a bounded integer, never NaN — ${c.label}`, () => {
      const s = outdoorScore(ctx(c.current, { place: c.place }));
      expect(Number.isNaN(s)).toBe(false);
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    });

    it(`both scores are deterministic — ${c.label}`, () => {
      expect(comfortScore(c.brief)).toBe(comfortScore(c.brief));
      const a = outdoorScore(ctx(c.current, { place: c.place }));
      const b = outdoorScore(ctx(c.current, { place: c.place }));
      expect(a).toBe(b);
    });
  }

  it("the perfect-mild day is the top scorer in BOTH systems", () => {
    const mild = byLabel("perfect mild day (Marburg, spring)");
    const mildComfort = comfortScore(mild.brief);
    const mildOutdoor = outdoorScore(ctx(mild.current, { place: mild.place }));

    for (const c of CLIMATES) {
      if (c.label === mild.label) continue;
      expect(comfortScore(c.brief), `comfort ${c.label}`).toBeLessThanOrEqual(mildComfort);
      expect(
        outdoorScore(ctx(c.current, { place: c.place })),
        `outdoor ${c.label}`,
      ).toBeLessThanOrEqual(mildOutdoor);
    }
    // And the mild day really is excellent, not merely "least bad".
    expect(mildComfort).toBeGreaterThanOrEqual(90);
    expect(mildOutdoor).toBeGreaterThanOrEqual(90);
  });

  it("the thunderstorm scores strictly below every 'friendly' archetype", () => {
    // NB: the storm is NOT the global worst — a snowy −22°C gale (Ushuaia) sinks
    // even lower, because outdoorScore stacks an independent temp penalty (−35)
    // and snow penalty (−40) on top of wind, whereas the mild-temp storm only
    // loses its single −70 sky penalty. The meaningful claim is that the storm
    // beats nothing pleasant.
    const storm = outdoorScore(
      ctx(byLabel("thunderstorm (Singapore squall)").current, { place: place() }),
    );
    for (const c of CLIMATES.filter((x) => x.friendly)) {
      expect(
        outdoorScore(ctx(c.current, { place: c.place })),
        `outdoor ${c.label} vs storm`,
      ).toBeGreaterThan(storm);
    }
    expect(storm).toBeLessThan(50); // it is unambiguously a "poor" outdoor day
  });
});

/* ===================== comfortScore monotonicity (travel) ================== */

describe("comfortScore — directional monotonicity", () => {
  it("monotonically NON-INCREASING as apparent temp departs 22°C on the hot side (within the un-capped band)", () => {
    // The penalty term is Math.min(45, |t-22|*2.4); it stays un-capped while
    // |t-22| < 18.75, i.e. up to ~40.75°C. Across that band hotter ⇒ lower.
    let prev = Infinity;
    for (let t = 22; t <= 40; t += 2) {
      const s = comfortScore(brief({ apparentTemperature: t, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
      expect(s, `t=${t}`).toBeLessThanOrEqual(prev);
      prev = s;
    }
  });

  it("monotonically NON-INCREASING as apparent temp drops below 22°C (within the un-capped band)", () => {
    let prev = Infinity;
    for (let t = 22; t >= 4; t -= 2) {
      const s = comfortScore(brief({ apparentTemperature: t, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
      expect(s, `t=${t}`).toBeLessThanOrEqual(prev);
      prev = s;
    }
  });

  it("rises (or holds) as precip probability falls — drier is never worse", () => {
    let prev = -Infinity;
    for (let p = 100; p >= 0; p -= 10) {
      const s = comfortScore(brief({ apparentTemperature: 22, weatherCode: 1, precipProbMax: p, windSpeed: 5 }));
      expect(s, `precip=${p}`).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
  });

  it("thunder < rain < drizzle/fog < clear at an otherwise-identical mild baseline", () => {
    const base = { apparentTemperature: 22, precipProbMax: 0, windSpeed: 5 } as const;
    const thunder = comfortScore(brief({ ...base, weatherCode: 95 })); // -30
    const rain = comfortScore(brief({ ...base, weatherCode: 61 })); // -18
    const fog = comfortScore(brief({ ...base, weatherCode: 45 })); // -10
    const clear = comfortScore(brief({ ...base, weatherCode: 0 })); // +6
    expect(thunder).toBeLessThan(rain);
    expect(rain).toBeLessThan(fog);
    expect(fog).toBeLessThan(clear);
  });

  it("a strong wind (>35 km/h) strictly lowers comfort vs calm at the same conditions", () => {
    const calm = comfortScore(brief({ apparentTemperature: 18, weatherCode: 2, windSpeed: 5 }));
    const gale = comfortScore(brief({ apparentTemperature: 18, weatherCode: 2, windSpeed: 60 }));
    expect(gale).toBeLessThan(calm);
  });

  it("keeps ranking the extremes apart: 60°C scores below 45°C, and neither ties a −30°C pole", () => {
    // The penalty used to be Math.min(45, |t-22|*2.4), which froze at |t-22| >= 18.75:
    // past that point every extreme scored the same, so a desert noon, a furnace and
    // a polar plateau were rated equally pleasant. tempPenalty() halves its slope at
    // that knee instead of flattening, which keeps the ordering intact out here.
    const desert45 = comfortScore(brief({ apparentTemperature: 45, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
    const desert60 = comfortScore(brief({ apparentTemperature: 60, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
    const polar30 = comfortScore(brief({ apparentTemperature: -30, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
    expect(desert60, "60°C must score strictly worse than 45°C").toBeLessThan(desert45);
    expect(desert45, "scorching 45°C must not equal a −30°C pole").not.toBe(polar30);
  });
});

/* ================== outdoorScore monotonicity (copilot) =================== */

describe("outdoorScore — directional monotonicity", () => {
  const o = (current: Partial<CurrentWeather>) => outdoorScore(ctx(current, { place: place() }));

  it("non-increasing as apparent temp climbs through the heat bands", () => {
    // Bands at 27 / 30 / 35; each crossing only ever subtracts more.
    let prev = Infinity;
    for (const t of [22, 26, 28, 31, 34, 36, 40, 45]) {
      const s = o({ apparentTemperature: t, weatherCode: 0, windSpeed: 5, uvIndex: 3 });
      expect(s, `t=${t}`).toBeLessThanOrEqual(prev);
      prev = s;
    }
  });

  it("non-increasing as apparent temp drops through the cold bands", () => {
    let prev = Infinity;
    for (const t of [22, 10, 7, 2, -4, -6, -20, -40]) {
      const s = o({ apparentTemperature: t, weatherCode: 0, windSpeed: 5, uvIndex: 3 });
      expect(s, `t=${t}`).toBeLessThanOrEqual(prev);
      prev = s;
    }
  });

  it("non-increasing as wind ramps through its bands (30, 45 km/h)", () => {
    let prev = Infinity;
    for (const w of [5, 25, 31, 40, 46, 80]) {
      const s = o({ apparentTemperature: 20, weatherCode: 0, windSpeed: w, uvIndex: 3 });
      expect(s, `wind=${w}`).toBeLessThanOrEqual(prev);
      prev = s;
    }
  });

  it("high UV (>=9) lowers an otherwise perfect mild day, but keeps it good", () => {
    const noUv = o({ apparentTemperature: 22, weatherCode: 0, windSpeed: 5, uvIndex: 4 });
    const highUv = o({ apparentTemperature: 22, weatherCode: 0, windSpeed: 5, uvIndex: 11 });
    expect(highUv).toBeLessThan(noUv);
    expect(highUv).toBeGreaterThanOrEqual(75); // still a fine day to be out
  });

  it("sky-condition severity ordering: clear > cloudy > fog > drizzle > snow > rain > thunder", () => {
    const at = (weatherCode: number) => o({ apparentTemperature: 20, weatherCode, windSpeed: 5, uvIndex: 3 });
    const clear = at(0);
    const cloudy = at(3);
    const fog = at(45);
    const drizzle = at(51);
    const snow = at(73);
    const rain = at(63);
    const thunder = at(95);
    expect(clear).toBeGreaterThan(cloudy);
    expect(cloudy).toBeGreaterThan(fog);
    expect(fog).toBeGreaterThan(drizzle);
    expect(drizzle).toBeGreaterThan(snow);
    expect(snow).toBeGreaterThan(rain);
    expect(rain).toBeGreaterThan(thunder);
  });

  it("rain that has not started yet still lowers the score — a 70%-risk hour beats it down", () => {
    // The weather code describes the sky right now, so a clear-but-about-to-rain
    // afternoon used to score like a settled one. nearTermRainRisk() reads the next
    // three hourly probabilities, which is what a "should I go out" answer needs.
    const at = (precipitationProbability: number) =>
      outdoorScore(
        ctx(
          { apparentTemperature: 22, weatherCode: 0, windSpeed: 8, uvIndex: 5 },
          { forecast: forecast({ current: cur({ apparentTemperature: 22, weatherCode: 0, windSpeed: 8, uvIndex: 5 }), hourly: [hour({ precipitationProbability })] }) },
        ),
      );
    const dry = at(0);
    const maybe = at(45);
    const likely = at(80);
    expect(maybe, "a 45% chance must cost something").toBeLessThan(dry);
    expect(likely, "an 80% chance must cost more than a 45% one").toBeLessThan(maybe);
  });

  it("at a FIXED feels-like, humidity must NOT move the score — it is already counted once", () => {
    // This is the deliberate shape, not a gap. The feels-like temperature is COMPUTED
    // from humidity (apparentTemp() in units.ts), so a fixture that pins 30 °C while
    // sweeping RH from 25 % to 95 % describes two days that cannot both exist. Reading
    // humidity again here would count it twice; the same air at higher humidity does
    // score lower, through its apparent temperature (see outdoor-humidity.stress.test.ts).
    const scores = [25, 50, 75, 95].map((humidity) =>
      outdoorScore(ctx({ apparentTemperature: 30, weatherCode: 0, windSpeed: 8, uvIndex: 5, humidity }, { place: place() })),
    );
    expect(new Set(scores).size, `humidity moved the score: ${scores.join(", ")}`).toBe(1);
  });
});

/* =================== cross-validation: the two paths agree ================= */

describe("comfortScore and outdoorScore broadly agree on good vs bad days", () => {
  it("every 'friendly' climate beats every 'unfriendly' one on BOTH scores' means", () => {
    const friendly = CLIMATES.filter((c) => c.friendly);
    const unfriendly = CLIMATES.filter((c) => !c.friendly);
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

    const fComfort = mean(friendly.map((c) => comfortScore(c.brief)));
    const uComfort = mean(unfriendly.map((c) => comfortScore(c.brief)));
    const fOutdoor = mean(friendly.map((c) => outdoorScore(ctx(c.current, { place: c.place }))));
    const uOutdoor = mean(unfriendly.map((c) => outdoorScore(ctx(c.current, { place: c.place }))));

    expect(fComfort).toBeGreaterThan(uComfort);
    expect(fOutdoor).toBeGreaterThan(uOutdoor);
  });

  it("both systems rank a thunderstorm strictly below a perfect mild day", () => {
    const mild = byLabel("perfect mild day (Marburg, spring)");
    const storm = byLabel("thunderstorm (Singapore squall)");
    expect(comfortScore(storm.brief)).toBeLessThan(comfortScore(mild.brief));
    expect(
      outdoorScore(ctx(storm.current, { place: storm.place })),
    ).toBeLessThan(outdoorScore(ctx(mild.current, { place: mild.place })));
  });
});

/* ========================= recommendations() coherence ==================== */

describe("recommendations — coherent, non-empty advice for each extreme", () => {
  const allFilled = (r: ReturnType<typeof recommendations>) => {
    for (const bucket of [r.clothing, r.activity, r.health, r.allergy]) {
      expect(bucket.length).toBeGreaterThan(0);
      for (const item of bucket) {
        expect(typeof item.icon).toBe("string");
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.detail.length).toBeGreaterThan(0);
      }
    }
  };

  for (const c of CLIMATES) {
    it(`returns a full, non-empty advice set — ${c.label}`, () => {
      allFilled(recommendations(ctx(c.current, { place: c.place })));
    });
  }

  it("polar cold → heavy winter layers + a cold-caution health flag", () => {
    const r = recommendations(ctx({ apparentTemperature: -22, temperature: -16, weatherCode: 71 }, { place: place() }));
    expect(r.clothing[0].title).toBe("Heavy winter layers");
    expect(r.health.some((h) => h.title === "Cold caution")).toBe(true);
  });

  it("desert heat 45°C → minimal clothing, a heat-caution AND a UV health flag", () => {
    const r = recommendations(ctx({ temperature: 44, apparentTemperature: 45, weatherCode: 0, uvIndex: 11 }, { place: place() }));
    expect(r.clothing[0].title).toBe("Minimal & loose");
    expect(r.health.some((h) => h.title === "Heat caution")).toBe(true);
    expect(r.health.some((h) => h.title.toLowerCase().includes("uv"))).toBe(true);
  });

  it("thunderstorm → indoor activity ideas (museum first)", () => {
    const r = recommendations(ctx({ apparentTemperature: 27, weatherCode: 95, windSpeed: 25 }, { place: place() }));
    expect(r.activity[0].title).toBe("Visit a museum");
  });

  it("rainy/wet day → adds rain gear to the clothing advice", () => {
    const r = recommendations(ctx({ apparentTemperature: 14, weatherCode: 61 }, { place: place() }));
    expect(r.clothing.some((cl) => cl.title === "Bring rain gear")).toBe(true);
  });

  it("perfect mild weather supports running but cannot imply healthy air without readings", () => {
    const r = recommendations(ctx({ apparentTemperature: 22, temperature: 22, weatherCode: 0, windSpeed: 6, uvIndex: 4 }, { place: place() }));
    expect(r.activity[0].title).toBe("Go for a run");
    expect(r.health.some(h => h.status === "unknown")).toBe(true);
    expect(r.health.some(h => h.title === "No health flags")).toBe(false);
  });

  it("activity advice is weather-specific (clear → run, thunderstorm → indoors)", () => {
    const clear = recommendations(ctx({ apparentTemperature: 22, weatherCode: 0, windSpeed: 5 }, { place: place() }));
    const storm = recommendations(ctx({ apparentTemperature: 27, weatherCode: 95, windSpeed: 25 }, { place: place() }));
    expect(clear.activity[0].title).toBe("Go for a run");
    expect(storm.activity[0].title).toBe("Visit a museum");
  });

  it("activity ideas are condition-specific across weather kinds (3 per condition)", () => {
    const snow = recommendations(ctx({ apparentTemperature: -5, weatherCode: 75, windSpeed: 8 }, { place: place() }));
    expect(snow.activity[0].title).toBe("Skiing or sledging");
    expect(snow.activity.length).toBe(3);
    const fog = recommendations(ctx({ apparentTemperature: 10, weatherCode: 45, windSpeed: 5 }, { place: place() }));
    expect(fog.activity[0].title).toBe("Atmospheric walk");
    const heat = recommendations(ctx({ apparentTemperature: 33, temperature: 33, weatherCode: 0, uvIndex: 6, windSpeed: 5 }, { place: place() }));
    expect(heat.activity[0].title).toBe("Go swimming");
    const wind = recommendations(ctx({ apparentTemperature: 12, weatherCode: 2, windSpeed: 60 }, { place: place() }));
    expect(wind.activity[0].title).toBe("Fly a kite");
  });

  it("clothing warmth advice is monotonic in feels-like temperature", () => {
    // As it gets warmer, the single clothing headline should walk from heavy →
    // minimal, never regressing to a heavier garment.
    const ladder = [
      { feels: -10, title: "Heavy winter layers" },
      { feels: 4, title: "Warm jacket" },
      { feels: 12, title: "Light jacket" },
      { feels: 20, title: "Comfortable & mild" },
      { feels: 27, title: "Light & breathable" },
      { feels: 36, title: "Minimal & loose" },
    ];
    for (const step of ladder) {
      const r = recommendations(ctx({ apparentTemperature: step.feels, weatherCode: 0 }, { place: place() }));
      expect(r.clothing[0].title, `feels ${step.feels}`).toBe(step.title);
    }
  });

  it("escalates the air-quality health flag only when AQI exceeds 100", () => {
    const clean: AirQuality = { time: NOW, aqi: 40, euAqi: null, pm25: 5, pm10: 8, ozone: 0, no2: 0, so2: 0, co: 0, dust: 0, pollen: {} };
    const foul: AirQuality = { time: NOW, aqi: 180, euAqi: null, pm25: 60, pm10: 90, ozone: 0, no2: 0, so2: 0, co: 0, dust: 0, pollen: {} };
    const rClean = recommendations(ctx({ apparentTemperature: 20, weatherCode: 0 }, { place: place(), air: clean }));
    const rFoul = recommendations(ctx({ apparentTemperature: 20, weatherCode: 0 }, { place: place(), air: foul }));
    expect(rClean.health.some((h) => h.title.toLowerCase().includes("air"))).toBe(false);
    expect(rFoul.health.some((h) => h.title.toLowerCase().includes("air"))).toBe(true);
  });
});

/* ===================== severity ordering across archetypes ================ */

describe("recommendations severity ordering is sane across the matrix", () => {
  it("counts MORE health flags for the desert/polar extremes than for the mild day", () => {
    const flags = (current: Partial<CurrentWeather>, over: Partial<CopilotContext> = {}) => {
      const r = recommendations(ctx(current, { place: place(), ...over }));
      // Unknown air availability is a neutral status, not an additional weather hazard.
      return r.health.filter((h) => h.title !== "No health flags" && h.status !== "unknown").length;
    };
    const mild = flags({ apparentTemperature: 22, temperature: 22, weatherCode: 0, uvIndex: 4 });
    const desert = flags({ temperature: 44, apparentTemperature: 45, weatherCode: 0, uvIndex: 11 });
    const polar = flags({ temperature: -16, apparentTemperature: -22, weatherCode: 71, uvIndex: 1 });
    expect(mild).toBe(0);
    expect(desert).toBeGreaterThan(mild);
    expect(polar).toBeGreaterThan(mild);
  });

  it("the storm pushes activity advice indoors (museum)", () => {
    const storm = recommendations(ctx({ apparentTemperature: 27, weatherCode: 95, windSpeed: 25 }, { place: place() }));
    expect(storm.activity[0].title).toBe("Visit a museum");
  });

  it("a 60 km/h near-gale (clear-ish, mild) is NOT rated 'Great for the outdoors'", () => {
    // FIXED: the wind penalty now escalates above 45 km/h (>45 −30), so a 60 km/h
    // Beaufort-7 near-gale on an otherwise mild, partly-cloudy day scores 70 —
    // below the ≥75 "great" cutoff — so the verdict is no longer the top band.
    const gale = recommendations(ctx({ apparentTemperature: 9, weatherCode: 2, windSpeed: 60 }, { place: place() }));
    expect(gale.activity[0].title).not.toBe("Great for the outdoors");
  });
});
