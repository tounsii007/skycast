import { describe, it, expect } from "vitest";
import {
  answer,
  recommendations,
  outdoorScore,
  type CopilotContext,
} from "@/lib/copilot-engine";
import type { CurrentWeather, DayPoint, Forecast, GeoPlace, HourPoint } from "@/lib/types";

/**
 * Adversarial stress test for the travel-comfort / copilot outdoor-scoring path.
 *
 * FIXED (was: outdoorScore() applied a FLAT −25 for any wind > 45 km/h, so a
 * Beaufort-7 near-gale (60 km/h, running/cycling unsafe) on a mild partly-cloudy
 * day landed at EXACTLY 75 — the ≥75 "great" cutoff — and 46 km/h vs 200 km/h
 * scored identically). The penalty now ESCALATES (>30 −12, >45 −30, >60 −45,
 * >88 −60), so the near-gale scores 70 (below "great") and a destructive storm
 * scores strictly worse than a fresh gale. These tests assert the fixed behaviour.
 */

// ----------------------------------------------------------------------------
// Builders (mirror the conventions in copilot-engine.test.ts).
// ----------------------------------------------------------------------------

const localISO = (ms: number): string => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

// A spread of extreme / tricky coordinates + zones. Outdoor scoring is
// location-agnostic, so these prove the weakness reproduces independent of
// hemisphere, dateline, polar circle, fixed-offset, DST and :45-offset zones.
const PLACES: GeoPlace[] = [
  { id: 1, name: "Reykjavik", latitude: 64.13, longitude: -21.9, country: "Iceland", countryCode: "IS", timezone: "Atlantic/Reykjavik" },
  { id: 2, name: "North Pole", latitude: 89, longitude: 0, country: "", countryCode: "", timezone: "UTC" },
  { id: 3, name: "South Pole", latitude: -89, longitude: 0, country: "", countryCode: "", timezone: "Antarctica/South_Pole" },
  { id: 4, name: "Arctic Circle", latitude: 66.5, longitude: 25, country: "Finland", countryCode: "FI", timezone: "Europe/Helsinki" },
  { id: 5, name: "Equator/Meridian", latitude: 0, longitude: 0, country: "", countryCode: "", timezone: "Etc/GMT" },
  { id: 6, name: "Tropic Cancer", latitude: 23.44, longitude: 121, country: "Taiwan", countryCode: "TW", timezone: "Asia/Taipei" },
  { id: 7, name: "Tropic Capricorn", latitude: -23.44, longitude: -65, country: "Argentina", countryCode: "AR", timezone: "America/Argentina/Jujuy" },
  { id: 8, name: "Dateline East", latitude: 1.87, longitude: -157.4, country: "Kiribati", countryCode: "KI", timezone: "Pacific/Kiritimati" }, // UTC+14
  { id: 9, name: "Chatham", latitude: -43.95, longitude: -176.55, country: "New Zealand", countryCode: "NZ", timezone: "Pacific/Chatham" }, // UTC+12:45
  { id: 10, name: "Apia", latitude: -13.83, longitude: -171.77, country: "Samoa", countryCode: "WS", timezone: "Pacific/Apia" },
  { id: 11, name: "Berlin DST", latitude: 52.52, longitude: 13.4, country: "Germany", countryCode: "DE", timezone: "Europe/Berlin" },
  { id: 12, name: "NY summer", latitude: 40.71, longitude: -74.0, country: "USA", countryCode: "US", timezone: "America/New_York" },
  { id: 13, name: "Etc+12", latitude: -16, longitude: 179.9, country: "Fiji-ish", countryCode: "FJ", timezone: "Etc/GMT+12" },
  { id: 14, name: "Etc-14", latitude: 0, longitude: 180, country: "", countryCode: "", timezone: "Etc/GMT-14" },
];

// A spread of solstice / equinox / leap-day instants (the engine stores a
// local ISO string in current.time). Outdoor scoring ignores the timestamp,
// but we carry the diversity to keep the scenarios honest.
const TIMES = [
  "2026-06-21T13:00", // June solstice
  "2026-12-21T13:00", // December solstice
  "2026-03-20T13:00", // March equinox
  "2026-09-22T13:00", // September equinox
  "2024-02-29T13:00", // leap day
];

const cur = (over: Partial<CurrentWeather> = {}, time = TIMES[0]): CurrentWeather => ({
  time,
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

const hour = (time: string, over: Partial<HourPoint> = {}): HourPoint => ({
  time,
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

const day = (date: string, over: Partial<DayPoint> = {}): DayPoint => ({
  date,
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

const ctxFor = (
  place: GeoPlace,
  curOver: Partial<CurrentWeather> = {},
  time = TIMES[0],
): CopilotContext => {
  const baseMs = new Date(time).getTime();
  const f: Forecast = {
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone,
    current: cur(curOver, time),
    hourly: [hour(localISO(baseMs)), hour(localISO(baseMs + 3600_000)), hour(localISO(baseMs + 7200_000))],
    daily: [day(time.slice(0, 10))],
  };
  return { place, forecast: f, air: null, units: "metric", lang: "en" };
};

// The exact reported scenario: Reykjavik near-gale.
const reykjavikGale = (): CopilotContext =>
  ctxFor(
    PLACES[0],
    { apparentTemperature: 9, weatherCode: 2, windSpeed: 60, uvIndex: 1 },
    "2026-06-21T13:00",
  );

// ----------------------------------------------------------------------------
// 1. The reported defect, now an ordinary assertion — it was an it.fails entry
//    until the wind penalty learned to escalate.
// ----------------------------------------------------------------------------

describe("outdoorScore — near-gale wind is below the 'great' band (Beaufort 7)", () => {
  // FIXED: the wind penalty now escalates above 45 km/h, so a 60 km/h near-gale
  // (walking difficult, running unsafe) on a mild partly-cloudy day scores
  // 100 − 30 = 70, below the ≥75 "great" cutoff.
  it("a 60 km/h near-gale does NOT reach the top 'great' band", () => {
    expect(outdoorScore(reykjavikGale())).toBe(70);
    expect(outdoorScore(reykjavikGale())).toBeLessThan(75);
  });

  it("recommendations().activity[0] does not advise a run/hike/cycle in a near-gale", () => {
    const rec = recommendations(reykjavikGale());
    expect(rec.activity[0].title).not.toBe("Great for the outdoors");
  });

  it("the 'good for a hike?' answer does not return the 'great' verdict in a near-gale", () => {
    const a = answer("Is it good for a hike?", reykjavikGale());
    expect(a).not.toContain("great");
    expect(a).not.toContain("75/100");
  });
});

// ----------------------------------------------------------------------------
// 2. The escalating penalty is location-independent — reproduce across every zone.
// ----------------------------------------------------------------------------

describe("near-gale verdict is location-independent", () => {
  it("scores the near-gale identically (70, below 'great') at every extreme coordinate/zone", () => {
    for (const place of PLACES) {
      for (const time of TIMES) {
        const score = outdoorScore(
          ctxFor(place, { apparentTemperature: 9, weatherCode: 2, windSpeed: 60, uvIndex: 1 }, time),
        );
        expect(
          score,
          `${place.name} (${place.latitude},${place.longitude} ${place.timezone}) @ ${time}`,
        ).toBe(70);
      }
    }
  });

  it("no extreme zone rates the near-gale as 'great'", () => {
    for (const place of PLACES) {
      const rec = recommendations(
        ctxFor(place, { apparentTemperature: 9, weatherCode: 2, windSpeed: 60, uvIndex: 1 }),
      );
      expect(rec.activity[0].title, place.name).not.toBe("Great for the outdoors");
    }
  });
});

// ----------------------------------------------------------------------------
// 3. Property: the wind penalty escalates above 45 km/h (the fixed root cause).
// ----------------------------------------------------------------------------

describe("wind penalty escalation property", () => {
  const windScore = (windSpeed: number) =>
    outdoorScore(ctxFor(PLACES[10], { apparentTemperature: 18, weatherCode: 2, windSpeed, uvIndex: 1 }));

  it("a destructive 200 km/h hurricane scores strictly worse than a 46 km/h fresh gale", () => {
    expect(windScore(200)).toBeLessThan(windScore(46));
    expect(windScore(46)).toBe(70); // 100 − 30 (>45 tier)
    expect(windScore(200)).toBe(40); // 100 − 60 (>88 tier)
  });

  it("a 120 km/h storm scores strictly worse than a 46 km/h fresh gale", () => {
    expect(windScore(120)).toBeLessThan(windScore(46));
  });

  it("is monotonic non-increasing across the modelled wind tiers", () => {
    const tiers = [0, 10, 25, 31, 40, 46, 60, 100];
    const scores = tiers.map(windScore);
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i]).toBeLessThanOrEqual(scores[i - 1]);
    }
    // The escalating steps: >30 (−12), >45 (−30), >60 (−45), >88 (−60).
    expect(windScore(20)).toBeGreaterThan(windScore(35)); // crosses 30
    expect(windScore(35)).toBeGreaterThan(windScore(50)); // crosses 45
    expect(windScore(50)).toBeGreaterThan(windScore(70)); // crosses 60
    expect(windScore(70)).toBeGreaterThan(windScore(100)); // crosses 88
  });
});

// ----------------------------------------------------------------------------
// 4. Cross-validation: outdoorScore() and answer()'s verdict band agree.
//    (This is intended behavior — guards against the two paths diverging.)
// ----------------------------------------------------------------------------

describe("outdoorScore vs answer() verdict banding stay in lockstep", () => {
  const band = (s: number) => (s >= 75 ? "great" : s >= 50 ? "okay" : "poor");

  it("the textual verdict matches the numeric band for a spread of conditions", () => {
    const conditions: Partial<CurrentWeather>[] = [
      { weatherCode: 0, apparentTemperature: 20, windSpeed: 5, uvIndex: 2 }, // clear calm -> great
      { weatherCode: 2, apparentTemperature: 9, windSpeed: 60, uvIndex: 1 }, // near-gale -> 75 great (the bug)
      { weatherCode: 3, apparentTemperature: 5, windSpeed: 35, uvIndex: 1 }, // overcast windy chilly
      { weatherCode: 61, apparentTemperature: 12, windSpeed: 20, uvIndex: 1 }, // rain -> lower
      { weatherCode: 95, apparentTemperature: 22, windSpeed: 10, uvIndex: 2 }, // thunder -> poor
      { weatherCode: 71, apparentTemperature: -8, windSpeed: 50, uvIndex: 0 }, // snow + cold + gale
    ];
    for (const place of [PLACES[0], PLACES[8], PLACES[13]]) {
      for (const c of conditions) {
        const context = ctxFor(place, c);
        const s = outdoorScore(context);
        const a = answer("good for outdoors?", context);
        expect(a, `${place.name} ${JSON.stringify(c)} score=${s}`).toContain(band(s));
        expect(a).toContain(`${s}/100`);
      }
    }
  });
});

// ----------------------------------------------------------------------------
// 5. Bounds invariant: score always clamps to [0,100] across adversarial inputs.
// ----------------------------------------------------------------------------

describe("outdoorScore bounds invariant", () => {
  it("stays within [0,100] for stacked-penalty and stacked-bonus extremes", () => {
    const extremes: Partial<CurrentWeather>[] = [
      { weatherCode: 95, apparentTemperature: 45, windSpeed: 150, uvIndex: 11 }, // everything bad
      { weatherCode: 0, apparentTemperature: 18, windSpeed: 0, uvIndex: 0 }, // everything ideal
      { weatherCode: 99, apparentTemperature: -40, windSpeed: 300, uvIndex: 20 }, // absurd bad
      { weatherCode: 2, apparentTemperature: 9, windSpeed: 60, uvIndex: 1 }, // the reported case
    ];
    for (const place of PLACES) {
      for (const c of extremes) {
        const s = outdoorScore(ctxFor(place, c));
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(100);
        expect(Number.isInteger(s)).toBe(true);
      }
    }
  });
});
