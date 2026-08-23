import { describe, it, expect } from "vitest";
import { apparentTemp } from "@/app/api/_metno";
import { outdoorScore, type CopilotContext } from "@/lib/copilot-engine";
import type {
  CurrentWeather,
  DayPoint,
  Forecast,
  GeoPlace,
  HourPoint,
} from "@/lib/types";

/* ===========================================================================
 * outdoorScore() — precipitation probability, and why humidity has no term
 * ---------------------------------------------------------------------------
 * The reported weakness had two halves, and they turned out to be different
 * things.
 *
 * The RAIN half was real. outdoorScore read only `current`, which carries no
 * precipitation probability at all, so a clear afternoon two hours ahead of a
 * 70 %-likely thunderstorm scored exactly like a settled one. It reads a short
 * forward window of `hourly` now, and these tests hold that.
 *
 * The HUMIDITY half was an artefact of how it was measured. apparentTemperature
 * is COMPUTED from humidity — this repo's own apparentTemp() is the Bureau of
 * Meteorology formula — so 30 °C reads as 27.9 °C felt at 25 % RH and 37.7 °C at
 * 95 %, and outdoorScore's temperature bands already separate those by 27 points.
 * The original fixtures pinned apparentTemperature to one value while sweeping
 * humidity from 25 % to 95 %, which describes a pair of days that cannot exist;
 * asking the score to react to humidity ON TOP of that would count it twice.
 * So the fixtures derive the feels-like temperature from the humidity now, and
 * the invariant below is the deliberate one: at a FIXED apparent temperature,
 * humidity must NOT move the score.
 *
 * The matrix is unchanged — poles, dateline, equator, tropics, DST and fixed-
 * offset zones, the +14 / +12:45 Pacific extremes, southern hemisphere — so the
 * behaviour is shown to be global, not specific to one coordinate.
 * ===========================================================================
 */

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
  /** Dry-bulb air temperature. The dry and muggy readings share it and differ only
   *  in humidity, so their feels-like temperatures differ the way real ones do. */
  airC: number;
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
    airC: 30,
    uv: 5,
    wind: 8,
    rainRiskDry: 0,
    rainRiskMuggy: 70,
  },
  {
    label: "North Pole proxy — lat +89, prime meridian, UTC",
    place: place({ name: "North Pole Stn", latitude: 89, longitude: 0, countryCode: "XX", timezone: "UTC" }),
    airC: 12,
    uv: 1,
    wind: 10,
    rainRiskDry: 0,
    rainRiskMuggy: 80,
  },
  {
    label: "Antarctic circle — lat -66.5, southern hemisphere, Antarctica/* fixed",
    place: place({ name: "Concordia", latitude: -66.5, longitude: 123.3, countryCode: "AQ", timezone: "Antarctica/DumontDUrville" }),
    airC: 5,
    uv: 0,
    wind: 12,
    rainRiskDry: 0,
    rainRiskMuggy: 60,
  },
  {
    label: "Quito — equator (lat 0), America/Guayaquil (UTC-5 fixed)",
    place: place({ name: "Quito", latitude: 0, longitude: -78.5, countryCode: "EC", timezone: "America/Guayaquil" }),
    airC: 20,
    uv: 11,
    wind: 6,
    rainRiskDry: 0,
    rainRiskMuggy: 75,
  },
  {
    label: "Tropic of Cancer — lat +23.44, dateline-ish, Asia/Shanghai",
    place: place({ name: "Cancer Line", latitude: 23.44, longitude: 121.0, countryCode: "TW", timezone: "Asia/Taipei" }),
    airC: 33,
    uv: 9,
    wind: 14,
    rainRiskDry: 0,
    rainRiskMuggy: 90,
  },
  {
    label: "Berlin — mid-latitude DST zone (Europe/Berlin), summer",
    place: place({ name: "Berlin", latitude: 52.52, longitude: 13.405, countryCode: "DE", timezone: "Europe/Berlin" }),
    airC: 24,
    uv: 6,
    wind: 10,
    rainRiskDry: 0,
    rainRiskMuggy: 65,
  },
  {
    label: "New York — DST zone (America/New_York), summer",
    place: place({ name: "New York", latitude: 40.71, longitude: -74.0, countryCode: "US", timezone: "America/New_York" }),
    airC: 28,
    uv: 7,
    wind: 9,
    rainRiskDry: 0,
    rainRiskMuggy: 70,
  },
  {
    label: "Kiritimati — UTC+14 extreme east-of-dateline (Pacific/Kiritimati)",
    place: place({ name: "Kiritimati", latitude: 1.87, longitude: -157.4, countryCode: "KI", timezone: "Pacific/Kiritimati" }),
    airC: 31,
    uv: 12,
    wind: 16,
    rainRiskDry: 0,
    rainRiskMuggy: 85,
  },
  {
    label: "Chatham — UTC+12:45 (note the :45) (Pacific/Chatham)",
    place: place({ name: "Chatham", latitude: -43.95, longitude: -176.55, countryCode: "NZ", timezone: "Pacific/Chatham" }),
    airC: 18,
    uv: 4,
    wind: 20,
    rainRiskDry: 0,
    rainRiskMuggy: 60,
  },
  {
    label: "Baker Island — UTC-12 fixed (Etc/GMT+12), near dateline lon -176",
    place: place({ name: "Baker Is.", latitude: 0.19, longitude: -176.48, countryCode: "UM", timezone: "Etc/GMT+12" }),
    airC: 29,
    uv: 10,
    wind: 12,
    rainRiskDry: 0,
    rainRiskMuggy: 80,
  },
  {
    label: "Line Islands — UTC+14 fixed (Etc/GMT-14), lon +179.9",
    place: place({ name: "Line Is.", latitude: -1.0, longitude: 179.9, countryCode: "KI", timezone: "Etc/GMT-14" }),
    airC: 30,
    uv: 11,
    wind: 8,
    rainRiskDry: 0,
    rainRiskMuggy: 95,
  },
  {
    label: "Apia — UTC+13 (Pacific/Apia), southern hemisphere",
    place: place({ name: "Apia", latitude: -13.83, longitude: -171.77, countryCode: "WS", timezone: "Pacific/Apia" }),
    airC: 30,
    uv: 11,
    wind: 10,
    rainRiskDry: 0,
    rainRiskMuggy: 88,
  },
];

/** Build the DRY and MUGGY readings for a spot: the same air temperature and wind,
 *  one at 25 % relative humidity and one at 95 %, with the feels-like temperature
 *  DERIVED from each — via the same apparentTemp() the met.no mapper uses, so the
 *  pair describes two days that can actually occur. windSpeed is km/h in
 *  CurrentWeather and m/s in the formula. */
const feelsAt = (s: Spot, rh: number) => apparentTemp(s.airC, rh, s.wind / 3.6);
const dryReading = (s: Spot): Partial<CurrentWeather> => ({
  apparentTemperature: feelsAt(s, 25),
  weatherCode: 0,
  windSpeed: s.wind,
  uvIndex: s.uv,
  humidity: 25,
  precipitation: 0,
});
const muggyReading = (s: Spot): Partial<CurrentWeather> => ({
  apparentTemperature: feelsAt(s, 95),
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

  it("the two days do not share a feels-like temperature, which is the whole point", () => {
    // 30 °C air at 8 km/h of wind: 27.9 °C felt at 25 % RH, 37.7 °C at 95 %. The
    // original fixture gave both 30 °C, which is why humidity looked invisible.
    expect(feelsAt(singapore, 25)).toBeCloseTo(27.9, 1);
    expect(feelsAt(singapore, 95)).toBeCloseTo(37.7, 1);
  });

  it("the muggy, rain-risky Singapore afternoon now scores well below the dry one", () => {
    const dry = outdoorScore(dryCtx(singapore));
    const muggy = outdoorScore(muggyCtx(singapore));
    // dry: 27.9 °C felt → the 27<t band, −8; rain risk 0 → 92.
    expect(dry).toBe(92);
    // muggy: 37.7 °C felt → the t>35 band, −35; rain risk 90 % → −20 → 45.
    expect(muggy).toBe(45);
    expect(muggy).toBeLessThan(dry);
  });
});

/* ===================== the gap is global, not local ======================= */

describe("outdoorScore — humidity and rain risk across the location matrix", () => {
  // Humidity raises the apparent temperature everywhere — that is what the BoM
  // formula does with the vapour-pressure term. It is the direction of the effect
  // that changes with the season, not its sign.
  for (const s of SPOTS) {
    it(`95 % humidity feels warmer than 25 % — ${s.label}`, () => {
      expect(feelsAt(s, 95)).toBeGreaterThan(feelsAt(s, 25));
    });
  }

  // The muggy reading is also the rain-risky one (60-95 % against a clear dry day),
  // so both drivers push the same way and it scores lower everywhere.
  for (const s of SPOTS) {
    it(`the muggy, rain-risky day scores lower — ${s.label}`, () => {
      expect(outdoorScore(muggyCtx(s))).toBeLessThan(outdoorScore(dryCtx(s)));
    });
  }

  // Which of the two drivers did the work depends on the temperature, and only the
  // heat case comes from humidity. In the cold, humidity takes the EDGE OFF the
  // chill — the muggy day feels warmer — so its lower score is the rain risk alone.
  // "Muggy always feels worse" would have been wrong, not stricter.
  for (const s of SPOTS) {
    const sameRain = (s2: Spot, rh: number) =>
      outdoorScore(ctx(rh === 25 ? dryReading(s2) : muggyReading(s2), {
        place: s2.place,
        forecast: forecast({
          latitude: s2.place.latitude, longitude: s2.place.longitude, timezone: s2.place.timezone,
          current: cur(rh === 25 ? dryReading(s2) : muggyReading(s2)),
          hourly: [hour({ precipitationProbability: 0 })],
          daily: [day({ precipitationProbability: 0 })],
        }),
      }));
    const warm = feelsAt(s, 95) > 27;
    it(`humidity alone ${warm ? "hurts in the heat" : "does not hurt in the cold"} — ${s.label}`, () => {
      const msg = `${feelsAt(s, 25)} °C felt dry vs ${feelsAt(s, 95)} °C muggy`;
      if (warm) expect(sameRain(s, 95), msg).toBeLessThan(sameRain(s, 25));
      else expect(sameRain(s, 95), msg).toBeGreaterThanOrEqual(sameRain(s, 25));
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

describe("outdoorScore — rain risk is read; humidity is not read twice", () => {
  it(
    "a 70%-rain-risk clear day scores below an identical 0%-rain clear day",
    () => {
      // The rain risk rides on the caller's hourly series. `current` still has no
      // probability field — outdoorScore looks at the next few hours instead.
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

  it(
    "at a FIXED 32°C feels-like, sweeping humidity 20→100% must not change the score",
    () => {
      // This is the invariant, not a gap. A feels-like temperature is a function of
      // humidity; holding it at 32 °C while moving RH from 20 % to 100 % describes
      // five days that cannot exist. Reacting to humidity here would count it twice —
      // once through apparentTemperature and once again on top.
      const scores = [20, 40, 60, 80, 100].map((humidity) =>
        outdoorScore(ctx({ apparentTemperature: 32, weatherCode: 0, windSpeed: 8, uvIndex: 5, humidity })),
      );
      expect(new Set(scores).size, `humidity moved the score: ${scores.join(", ")}`).toBe(1);
    },
  );

  it("the same air at higher humidity DOES score lower, through the feels-like temperature", () => {
    // The real relationship, stated the way the model actually carries it.
    const at = (rh: number) => apparentTemp(32, rh, 8 / 3.6);
    const score = (rh: number) =>
      outdoorScore(ctx({ apparentTemperature: at(rh), weatherCode: 0, windSpeed: 8, uvIndex: 5, humidity: rh }));
    expect(at(100)).toBeGreaterThan(at(20));
    expect(score(100)).toBeLessThan(score(20));
  });
});
