import { describe, it, expect } from "vitest";
import { outdoorScore, type CopilotContext } from "@/lib/copilot-engine";
import type {
  CurrentWeather,
  DayPoint,
  Forecast,
  GeoPlace,
  HourPoint,
} from "@/lib/types";

/* ===========================================================================
 * outdoorScore() — humidity & precipitation-probability blindness
 * ---------------------------------------------------------------------------
 * REPORTED WEAKNESS (copilot-engine.ts:191):
 *   outdoorScore() reads ONLY weatherCode / apparentTemperature / windSpeed /
 *   uvIndex. CurrentWeather *does* carry `humidity` (types.ts:35) and the daily/
 *   hourly precip *probability* is available to the caller, yet neither moves the
 *   score. So a muggy, rain-risky clear afternoon is rated IDENTICALLY to a
 *   bone-dry one of the same feels-like temperature.
 *
 * This suite verifies that claim adversarially against the real source, and
 * pins down the precise *shape* of the gap as an INVARIANT: outdoorScore is a
 * pure function of exactly four CurrentWeather fields. We exercise it across a
 * wide geographic + timezone matrix (poles, dateline, equator, tropics, DST and
 * fixed-offset zones, the +14 / +12:45 Pacific extremes, southern hemisphere)
 * to show the blindness is global, not specific to one coordinate.
 *
 * GREEN-CI CONTRACT:
 *   - Assertions that hold against today's code use plain `it`.
 *   - Assertions that *document the bug* (and therefore throw today) use
 *     `it.fails(...)` so the body's throw makes the test PASS and CI stays green
 *     while the weakness stays recorded.
 * =========================================================================== */

/* --------------------------------- fixtures ------------------------------- */

const NOW = "2026-06-19T14:00"; // a Singapore "afternoon", as a local ISO string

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
  temperature: 30,
  apparentTemperature: 30,
  weatherCode: 0, // clear sky
  isDay: true,
  windSpeed: 8,
  windDirection: 90,
  windGusts: 14,
  humidity: 50,
  pressure: 1013,
  precipitation: 0,
  cloudCover: 0,
  uvIndex: 5,
  visibility: 20000,
  ...over,
});

const hour = (over: Partial<HourPoint> = {}): HourPoint => ({
  time: NOW,
  temperature: 30,
  weatherCode: 0,
  precipitationProbability: 0,
  isDay: true,
  windSpeed: 8,
  apparentTemperature: 30,
  windGusts: 14,
  humidity: 50,
  precipitation: 0,
  uvIndex: 5,
  cloudCover: 0,
  ...over,
});

const day = (over: Partial<DayPoint> = {}): DayPoint => ({
  date: "2026-06-19",
  weatherCode: 0,
  tempMax: 32,
  tempMin: 26,
  precipitationProbability: 10,
  precipitationSum: 0,
  sunrise: "",
  sunset: "",
  uvIndexMax: 6,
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
  forecast: forecast({ current: cur(current), ...(over.forecast ? {} : {}) }),
  air: null,
  units: "metric",
  lang: "en",
  ...over,
});

/* A geographic + timezone matrix. The reported trigger is Singapore, but the
 * blindness is a property of outdoorScore itself, so we re-prove it at the
 * extremes the project cares about. Each entry pairs a DRY and a MUGGY current
 * reading that are physically very different (25% vs 95% humidity, 0% vs 70%
 * companion precip-probability) yet share feels-like / sky / wind / UV. */
interface Spot {
  label: string;
  place: GeoPlace;
  feelsC: number;
  uv: number;
  wind: number;
  /** clear-sky companion precip probability on the day/hour (caller context) */
  rainRiskDry: number;
  rainRiskMuggy: number;
}

const SPOTS: Spot[] = [
  {
    label: "Singapore — equatorial, Asia/Singapore (UTC+8 fixed) — the cited trigger",
    place: place({ name: "Singapore", latitude: 1.35, longitude: 103.82, countryCode: "SG", timezone: "Asia/Singapore" }),
    feelsC: 30,
    uv: 5,
    wind: 8,
    rainRiskDry: 0,
    rainRiskMuggy: 70,
  },
  {
    label: "North Pole proxy — lat +89, prime meridian, UTC",
    place: place({ name: "North Pole Stn", latitude: 89, longitude: 0, countryCode: "XX", timezone: "UTC" }),
    feelsC: 12,
    uv: 1,
    wind: 10,
    rainRiskDry: 0,
    rainRiskMuggy: 80,
  },
  {
    label: "Antarctic circle — lat -66.5, southern hemisphere, Antarctica/* fixed",
    place: place({ name: "Concordia", latitude: -66.5, longitude: 123.3, countryCode: "AQ", timezone: "Antarctica/DumontDUrville" }),
    feelsC: 5,
    uv: 0,
    wind: 12,
    rainRiskDry: 0,
    rainRiskMuggy: 60,
  },
  {
    label: "Quito — equator (lat 0), America/Guayaquil (UTC-5 fixed)",
    place: place({ name: "Quito", latitude: 0, longitude: -78.5, countryCode: "EC", timezone: "America/Guayaquil" }),
    feelsC: 20,
    uv: 11,
    wind: 6,
    rainRiskDry: 0,
    rainRiskMuggy: 75,
  },
  {
    label: "Tropic of Cancer — lat +23.44, dateline-ish, Asia/Shanghai",
    place: place({ name: "Cancer Line", latitude: 23.44, longitude: 121.0, countryCode: "TW", timezone: "Asia/Taipei" }),
    feelsC: 33,
    uv: 9,
    wind: 14,
    rainRiskDry: 0,
    rainRiskMuggy: 90,
  },
  {
    label: "Berlin — mid-latitude DST zone (Europe/Berlin), summer",
    place: place({ name: "Berlin", latitude: 52.52, longitude: 13.405, countryCode: "DE", timezone: "Europe/Berlin" }),
    feelsC: 24,
    uv: 6,
    wind: 10,
    rainRiskDry: 0,
    rainRiskMuggy: 65,
  },
  {
    label: "New York — DST zone (America/New_York), summer",
    place: place({ name: "New York", latitude: 40.71, longitude: -74.0, countryCode: "US", timezone: "America/New_York" }),
    feelsC: 28,
    uv: 7,
    wind: 9,
    rainRiskDry: 0,
    rainRiskMuggy: 70,
  },
  {
    label: "Kiritimati — UTC+14 extreme east-of-dateline (Pacific/Kiritimati)",
    place: place({ name: "Kiritimati", latitude: 1.87, longitude: -157.4, countryCode: "KI", timezone: "Pacific/Kiritimati" }),
    feelsC: 31,
    uv: 12,
    wind: 16,
    rainRiskDry: 0,
    rainRiskMuggy: 85,
  },
  {
    label: "Chatham — UTC+12:45 (note the :45) (Pacific/Chatham)",
    place: place({ name: "Chatham", latitude: -43.95, longitude: -176.55, countryCode: "NZ", timezone: "Pacific/Chatham" }),
    feelsC: 18,
    uv: 4,
    wind: 20,
    rainRiskDry: 0,
    rainRiskMuggy: 60,
  },
  {
    label: "Baker Island — UTC-12 fixed (Etc/GMT+12), near dateline lon -176",
    place: place({ name: "Baker Is.", latitude: 0.19, longitude: -176.48, countryCode: "UM", timezone: "Etc/GMT+12" }),
    feelsC: 29,
    uv: 10,
    wind: 12,
    rainRiskDry: 0,
    rainRiskMuggy: 80,
  },
  {
    label: "Line Islands — UTC+14 fixed (Etc/GMT-14), lon +179.9",
    place: place({ name: "Line Is.", latitude: -1.0, longitude: 179.9, countryCode: "KI", timezone: "Etc/GMT-14" }),
    feelsC: 30,
    uv: 11,
    wind: 8,
    rainRiskDry: 0,
    rainRiskMuggy: 95,
  },
  {
    label: "Apia — UTC+13 (Pacific/Apia), southern hemisphere",
    place: place({ name: "Apia", latitude: -13.83, longitude: -171.77, countryCode: "WS", timezone: "Pacific/Apia" }),
    feelsC: 30,
    uv: 11,
    wind: 10,
    rainRiskDry: 0,
    rainRiskMuggy: 88,
  },
];

/** Build DRY and MUGGY readings for a spot that differ ONLY in humidity
 * (and a companion daily/hourly precip-probability fed to the caller context),
 * with everything outdoorScore actually reads held identical. */
const dryReading = (s: Spot): Partial<CurrentWeather> => ({
  apparentTemperature: s.feelsC,
  weatherCode: 0,
  windSpeed: s.wind,
  uvIndex: s.uv,
  humidity: 25,
  precipitation: 0,
});
const muggyReading = (s: Spot): Partial<CurrentWeather> => ({
  apparentTemperature: s.feelsC,
  weatherCode: 0,
  windSpeed: s.wind,
  uvIndex: s.uv,
  humidity: 95,
  precipitation: 0,
});

const dryCtx = (s: Spot): CopilotContext =>
  ctx(dryReading(s), {
    place: s.place,
    forecast: forecast({
      latitude: s.place.latitude,
      longitude: s.place.longitude,
      timezone: s.place.timezone,
      current: cur(dryReading(s)),
      hourly: [hour({ precipitationProbability: s.rainRiskDry })],
      daily: [day({ precipitationProbability: s.rainRiskDry })],
    }),
  });
const muggyCtx = (s: Spot): CopilotContext =>
  ctx(muggyReading(s), {
    place: s.place,
    forecast: forecast({
      latitude: s.place.latitude,
      longitude: s.place.longitude,
      timezone: s.place.timezone,
      current: cur(muggyReading(s)),
      hourly: [hour({ precipitationProbability: s.rainRiskMuggy })],
      daily: [day({ precipitationProbability: s.rainRiskMuggy })],
    }),
  });

/* ============================ the cited trigger ============================ */

describe("outdoorScore — the cited Singapore trigger, traced by hand", () => {
  const singapore = SPOTS[0];

  it("a clear 30°C afternoon yields 92 regardless of climate context (sanity-anchors the hand trace)", () => {
    // weatherCode 0 (clear) → no sky penalty.
    // apparentTemperature 30 → only the 27<t band fires: -8. (30 is NOT > 30.)
    // windSpeed 8 → no wind penalty. uvIndex 5 → no UV penalty (<9).
    // => 100 - 8 = 92.
    expect(outdoorScore(dryCtx(singapore))).toBe(92);
    expect(outdoorScore(muggyCtx(singapore))).toBe(92);
  });

  it.fails(
    "WEAKNESS: sticky 95%-humidity / 70%-rain-risk Singapore afternoon ties the 25%-humidity dry day (both 92)",
    () => {
      // The muggy, rain-risky day SHOULD rank lower than the bone-dry one. It does
      // not, because outdoorScore never reads humidity and CurrentWeather has no
      // precip-probability field at all. This assertion throws today → it.fails
      // passes, keeping CI green while pinning the documented gap.
      const dry = outdoorScore(dryCtx(singapore));
      const muggy = outdoorScore(muggyCtx(singapore));
      expect(muggy, "a muggy, rain-risky day should out-score lower").toBeLessThan(dry);
    },
  );
});

/* ===================== the gap is global, not local ======================= */

describe("outdoorScore — humidity/precip blindness across the location matrix", () => {
  // PASS today: dry == muggy at every spot (the score never moves).
  for (const s of SPOTS) {
    it(`dry and muggy readings score IDENTICALLY — ${s.label}`, () => {
      expect(outdoorScore(muggyCtx(s))).toBe(outdoorScore(dryCtx(s)));
    });
  }

  // DOCUMENT the bug at every spot: a real model would rank the muggy/rain-risky
  // day strictly lower. Every spot throws today → it.fails passes.
  for (const s of SPOTS) {
    it.fails(`WEAKNESS: muggy 95%/${s.rainRiskMuggy}%-rain day should rank below the dry one — ${s.label}`, () => {
      expect(outdoorScore(muggyCtx(s))).toBeLessThan(outdoorScore(dryCtx(s)));
    });
  }
});

/* ============ pin the EXACT shape of the dependency as an invariant ======== */

describe("outdoorScore — INVARIANT: pure function of exactly four fields", () => {
  // Every CurrentWeather field that outdoorScore must IGNORE, with a wildly
  // different value to perturb. If perturbing any of these moved the score, the
  // function would be reading more than its four inputs.
  const ignoredPerturbations: Array<[keyof CurrentWeather, CurrentWeather[keyof CurrentWeather]]> = [
    ["humidity", 95],
    ["precipitation", 30], // 30 mm — a deluge, in mm
    ["pressure", 870], // a record-low hurricane core
    ["cloudCover", 100],
    ["visibility", 10], // 10 m — dense fog visibility (but weatherCode unchanged)
    ["windDirection", 359],
    ["windGusts", 200],
    ["isDay", false],
    ["temperature", -40], // the *dry-bulb* temp — only apparentTemperature counts
    ["time", "1999-12-31T23:59"],
  ];

  it("none of the ignored CurrentWeather fields move the score (single perturbations)", () => {
    const baseCur = cur({ apparentTemperature: 22, weatherCode: 0, windSpeed: 8, uvIndex: 5, humidity: 40 });
    const base = outdoorScore(ctx({}, { forecast: forecast({ current: baseCur }) }));
    for (const [field, value] of ignoredPerturbations) {
      const perturbed = outdoorScore(
        ctx({}, { forecast: forecast({ current: { ...baseCur, [field]: value } as CurrentWeather }) }),
      );
      expect(perturbed, `field "${String(field)}" must not change the score`).toBe(base);
    }
  });

  it("score is fully determined by (weatherCode, apparentTemperature, windSpeed, uvIndex)", () => {
    // Two CurrentWeather objects that agree on the four read fields but disagree
    // on EVERYTHING else must produce the same score.
    const four = { apparentTemperature: 12, weatherCode: 3, windSpeed: 33, uvIndex: 9 };
    const a = cur({ ...four, humidity: 10, precipitation: 0, pressure: 1030, cloudCover: 0, visibility: 40000, isDay: true, temperature: 12, windDirection: 0, windGusts: 20 });
    const b = cur({ ...four, humidity: 99, precipitation: 50, pressure: 950, cloudCover: 100, visibility: 5, isDay: false, temperature: -10, windDirection: 270, windGusts: 180 });
    const sa = outdoorScore(ctx({}, { forecast: forecast({ current: a }) }));
    const sb = outdoorScore(ctx({}, { forecast: forecast({ current: b }) }));
    expect(sa).toBe(sb);
  });

  it("changing one of the FOUR read fields DOES move the score (negative control)", () => {
    const baseCur = cur({ apparentTemperature: 22, weatherCode: 0, windSpeed: 8, uvIndex: 5 });
    const base = outdoorScore(ctx({}, { forecast: forecast({ current: baseCur }) }));
    // weatherCode 0 → 95 (thunder): -70
    expect(outdoorScore(ctx({}, { forecast: forecast({ current: { ...baseCur, weatherCode: 95 } }) }))).toBeLessThan(base);
    // apparentTemperature 22 → 40: heat band penalty
    expect(outdoorScore(ctx({}, { forecast: forecast({ current: { ...baseCur, apparentTemperature: 40 } }) }))).toBeLessThan(base);
    // windSpeed 8 → 50: -25
    expect(outdoorScore(ctx({}, { forecast: forecast({ current: { ...baseCur, windSpeed: 50 } }) }))).toBeLessThan(base);
    // uvIndex 5 → 11: -12
    expect(outdoorScore(ctx({}, { forecast: forecast({ current: { ...baseCur, uvIndex: 11 } }) }))).toBeLessThan(base);
  });
});

/* ======= consequence: humidity-driven discomfort is invisible to ranking == */

describe("outdoorScore — consequence: humid-heat & rain risk can't be ranked", () => {
  it.fails(
    "WEAKNESS: a 70%-rain-risk clear day cannot be told apart from a 0%-rain clear day",
    () => {
      // Caller carries the rain risk on daily[0].precipitationProbability, but
      // outdoorScore never consults the caller's forecast beyond `current`, which
      // lacks a probability field. So the two are indistinguishable.
      const calm = ctx(
        { apparentTemperature: 26, weatherCode: 0, windSpeed: 8, uvIndex: 5 },
        { forecast: forecast({ daily: [day({ precipitationProbability: 0 })], hourly: [hour({ precipitationProbability: 0 })] }) },
      );
      const risky = ctx(
        { apparentTemperature: 26, weatherCode: 0, windSpeed: 8, uvIndex: 5 },
        { forecast: forecast({ daily: [day({ precipitationProbability: 70 })], hourly: [hour({ precipitationProbability: 70 })] }) },
      );
      expect(outdoorScore(risky)).toBeLessThan(outdoorScore(calm));
    },
  );

  it.fails(
    "WEAKNESS: at a fixed 32°C feels-like, humidity sweep 20→100% never changes the score",
    () => {
      const scores = [20, 40, 60, 80, 100].map((humidity) =>
        outdoorScore(ctx({ apparentTemperature: 32, weatherCode: 0, windSpeed: 8, uvIndex: 5, humidity })),
      );
      const allEqual = scores.every((v) => v === scores[0]);
      // We EXPECT the sweep to produce variation. It does not (allEqual === true),
      // so asserting variation throws → documents the weakness.
      expect(allEqual, "humidity sweep produced no score variation").toBe(false);
    },
  );
});
