import { describe, it, expect } from "vitest";
import {
  summarize,
  answer,
  recommendations,
  outdoorScore,
  hourlyOutdoor,
  bestOutdoorWindow,
  type CopilotContext,
} from "@/lib/copilot-engine";
import type { AirQuality, CurrentWeather, DayPoint, Forecast, GeoPlace, HourPoint } from "@/lib/types";
import { mapRawAir } from "@/lib/open-meteo";

const NOW = "2026-06-14T12:00";
const NOW_MS = new Date(NOW).getTime();

/** Format an offset-from-NOW as a LOCAL `YYYY-MM-DDTHH:mm` string, matching how
 *  the engine stores `current.time` (a local ISO string, not UTC). Using
 *  toISOString() here would inject the runner's UTC offset and skew comparisons. */
const localISO = (ms: number): string => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const place: GeoPlace = {
  id: 1,
  name: "Vienna",
  latitude: 48.2,
  longitude: 16.4,
  country: "Austria",
  countryCode: "AT",
  timezone: "Europe/Vienna",
};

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

const hour = (offsetH: number, over: Partial<HourPoint> = {}): HourPoint => ({
  time: localISO(NOW_MS + offsetH * 3600_000),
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
  date: "2026-06-14",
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
  latitude: 48.2,
  longitude: 16.4,
  timezone: "Europe/Vienna",
  current: cur(),
  hourly: [hour(0), hour(1), hour(2), hour(3)],
  daily: [day(), day({ date: "2026-06-15", weatherCode: 61, tempMin: 12, tempMax: 19, precipitationProbability: 70 })],
  ...over,
});

const ctx = (over: Partial<CopilotContext> = {}): CopilotContext => ({
  place,
  forecast: forecast(),
  air: null,
  units: "metric",
  lang: "en",
  ...over,
});

describe("summarize", () => {
  it("opens with the capitalized condition, temperature and place", () => {
    const s = summarize(ctx());
    expect(s).toContain("Clear");
    expect(s).toContain("Vienna");
    // The lead clause renders the temperature WITH the degree sign, consistent with
    // the day-range clause below ("Clear and 20° in Vienna").
    expect(s).toMatch(/Clear and 20° in Vienna/);
    // The day high/low clause also carries the degree sign.
    expect(s).toContain("24°");
  });

  it("adds a 'feels like' clause only when the gap is >= 3°", () => {
    const close = summarize(ctx({ forecast: forecast({ current: cur({ temperature: 20, apparentTemperature: 21 }) }) }));
    expect(close).not.toContain("feels");
    const far = summarize(ctx({ forecast: forecast({ current: cur({ temperature: 20, apparentTemperature: 26 }) }) }));
    expect(far).toContain("feels");
  });

  it("notes the next rain hour when one is upcoming", () => {
    const f = forecast({ hourly: [hour(0), hour(1, { precipitationProbability: 80, weatherCode: 61 })] });
    expect(summarize(ctx({ forecast: f }))).toContain("80%");
  });

  it("says no rain when the next hours are dry", () => {
    expect(summarize(ctx())).toMatch(/No rain/i);
  });
});

describe("answer — intent routing (English)", () => {
  it("answers an umbrella/rain question affirmatively when rain is near", () => {
    const f = forecast({ hourly: [hour(0), hour(1, { precipitationProbability: 90, weatherCode: 63 })] });
    const a = answer("Do I need an umbrella today?", ctx({ forecast: f }));
    expect(a).toContain("90%");
    expect(a.toLowerCase()).toContain("umbrella");
  });

  it("answers a rain question negatively when it's dry", () => {
    const a = answer("Will it rain?", ctx());
    expect(a.toLowerCase()).toContain("without an umbrella");
  });

  it("returns clothing advice for a 'what to wear' question", () => {
    const a = answer("What should I wear?", ctx({ forecast: forecast({ current: cur({ apparentTemperature: -2 }) }) }));
    expect(a).toContain("Heavy winter layers");
  });

  it("returns an outdoor verdict with a score", () => {
    const a = answer("Is it good for a hike?", ctx());
    expect(a).toMatch(/score \d+\/100/);
  });

  it("describes the UV index and band", () => {
    const a = answer("What's the UV like?", ctx({ forecast: forecast({ current: cur({ uvIndex: 9 }) }) }));
    expect(a).toContain("9");
    expect(a).toContain("very high");
  });

  it("reports no air data when air is absent, and AQI when present", () => {
    expect(answer("How's the air quality?", ctx({ air: null }))).toMatch(/don't have air-quality data/);
    const moderate: AirQuality = {
      time: NOW, aqi: 80, euAqi: null, pm25: 20, pm10: 40, ozone: 0, no2: 0, so2: 0, co: 0, dust: 0, pollen: {},
    };
    const a = answer("How's the air?", ctx({ air: moderate }));
    expect(a).toContain("80");
    expect(a).toContain("moderate"); // AQI 80 → moderate band
    expect(a).toContain("fine for outdoor activity"); // <=100 note
  });

  it("warns sensitive groups when AQI exceeds 100 (unhealthy)", () => {
    const unhealthy: AirQuality = {
      time: NOW, aqi: 160, euAqi: null, pm25: 55, pm10: 70, ozone: 0, no2: 0, so2: 0, co: 0, dust: 0, pollen: {},
    };
    const a = answer("How's the air?", ctx({ air: unhealthy }));
    expect(a).toContain("unhealthy");
    expect(a).toContain("Sensitive groups");
  });

  it("describes wind speed, direction and gusts", () => {
    const a = answer("Is it windy?", ctx({ forecast: forecast({ current: cur({ windSpeed: 30, windDirection: 90, windGusts: 50 }) }) }));
    expect(a).toContain("30");
    expect(a).toContain("E"); // 90° → East
    expect(a).toContain("50");
  });

  it("answers a tomorrow question from daily[1]", () => {
    const a = answer("What about tomorrow?", ctx());
    expect(a).toContain("Tomorrow");
    expect(a).toContain("70%"); // daily[1] precip prob
  });

  it("greets and offers help for a greeting", () => {
    const a = answer("hello there", ctx());
    expect(a).toContain("WEATHERVIO");
    expect(a).toContain("Vienna");
  });

  it("falls back gracefully for an unrecognized question", () => {
    const a = answer("xyzzy nonsense token", ctx());
    expect(a).toContain("Vienna");
  });
});

describe("answer — localization", () => {
  it("answers in German when lang=de", () => {
    // The German fallback string references the place; condition words localize.
    const a = answer("Brauche ich einen Regenschirm?", ctx({ lang: "de" }));
    expect(a).toContain("Vienna");
    // German 'no umbrella' phrase differs from English wording.
    expect(a).not.toContain("without an umbrella");
  });

  it("renders Western digits in temperature answers (lang=ar — RTL forced to latn)", () => {
    const a = answer("ما درجة الحرارة؟", ctx({ lang: "ar", forecast: forecast({ current: cur({ temperature: 23 }) }) }));
    expect(a).toContain("23");
  });
});

describe("answer — official warnings (never from rain probability)", () => {
  const rain40 = forecast({ hourly: [hour(0), hour(1, { precipitationProbability: 40, weatherCode: 61 })] });
  const none = { status: "ok" as const, warnings: [], checkedAt: "2026-06-14T10:00:00Z" };

  it("40% rain + no official warning → no warning claim, rain noted separately", () => {
    const a = answer("Gibt es Unwetterwarnungen?", ctx({ lang: "de", forecast: rain40, warnings: none }));
    expect(a).toContain("keine amtlichen Wetterwarnungen");
    expect(a).toContain("40");
    expect(a).toContain("keine amtliche Warnung");
    expect(a).not.toMatch(/^Ja/);
  });

  it("active official warning is reported with title and area", () => {
    const a = answer("Are there any weather warnings?", ctx({
      warnings: { status: "ok", checkedAt: "2026-06-14T10:00:00Z", warnings: [{ id: "w1", severity: "warning", icon: "⚠️", title: "Thunderstorm warning", detail: "", source: "Meteoalarm", area: "Vienna" }] },
    }));
    expect(a).toContain("official weather warnings are in effect");
    expect(a).toContain("Thunderstorm warning (Vienna)");
  });

  it("unavailable warning source → not verifiable, never all-clear", () => {
    const a = answer("Gibt es Wetterwarnungen?", ctx({ lang: "de", warnings: { status: "unavailable", warnings: [], checkedAt: null } }));
    expect(a).toContain("nicht prüfen");
    expect(a).not.toContain("keine amtlichen");
  });

  it("missing warning context → not verifiable", () => {
    const a = answer("Any severe weather warnings?", ctx());
    expect(a).toContain("can't verify official weather warnings");
  });

  it("rain + warning in one question → warning branch wins over umbrella", () => {
    const a = answer("Regen und Unwetterwarnungen heute?", ctx({ lang: "de", forecast: rain40, warnings: none }));
    expect(a).toContain("keine amtlichen Wetterwarnungen");
    expect(a).not.toContain("Regenschirm mit");
  });

  it("derived advisories never become official warnings", () => {
    const a = answer("Weather warnings?", ctx({
      warnings: { status: "partial", checkedAt: null, warnings: [{ id: "storm", severity: "watch", icon: "⛈️", title: "Derived storm", detail: "", derived: true }] },
    }));
    expect(a).toContain("can't verify");
    expect(a).not.toContain("Derived storm");
  });
});

describe("recommendations", () => {
  it("recommends heavy layers when it feels freezing and adds rain gear when wet", () => {
    const r = recommendations(ctx({ forecast: forecast({ current: cur({ apparentTemperature: -3, weatherCode: 61 }) }) }));
    expect(r.clothing[0].title).toBe("Heavy winter layers");
    expect(r.clothing.some((c) => c.title === "Bring rain gear")).toBe(true);
  });

  it("flags a UV health card for high UV", () => {
    const r = recommendations(ctx({ forecast: forecast({ current: cur({ uvIndex: 8 }) }) }));
    expect(r.health.some((h) => h.title.toLowerCase().includes("uv"))).toBe(true);
  });

  it("does not turn a failed air fetch into low pollen or a health all-clear", () => {
    const r = recommendations(ctx({ air: null }));
    expect(r.allergy[0].status).toBe("unknown");
    expect(r.health[0].status).toBe("unknown");
    expect(r.allergy[0].title).not.toBe("Low pollen");
  });

  it("distinguishes measured zero pollen from absent coverage", () => {
    const air: AirQuality = {time:NOW,aqi:0,euAqi:0,pm25:0,pm10:0,ozone:0,no2:0,so2:0,co:0,dust:0,
      pollen:{grass:0,birch:0,alder:0,olive:0,ragweed:0,mugwort:0}};
    const known = recommendations(ctx({ air }));
    expect(known.allergy[0].title).toBe('Low pollen');
    expect(known.health[0].status).toBeUndefined();
    expect(recommendations(ctx({air:{...air,pollen:{grass:0}}})).allergy[0].status).toBe('unknown');
    const old = {...air,provenance:{status:'stale' as const,checkedAt:'2026-11-22T08:00:00Z'}};
    expect(recommendations(ctx({air:old})).allergy[0].status).toBe('unknown');
    expect(recommendations(ctx({air:old})).health[0].status).toBe('unknown');
  });

  it("does not interpret a missing upstream AQI as a real zero", () => {
    const air = mapRawAir({current:{time:NOW}});
    expect(air.availability?.aqi).toBe(false);
    expect(recommendations(ctx({air})).health[0].status).toBe('unknown');
  });

  it("ranks the strongest pollen first when air data is present", () => {
    const withPollen: AirQuality = {
      time: NOW, aqi: 30, euAqi: null, pm25: 5, pm10: 8, ozone: 0, no2: 0, so2: 0, co: 0, dust: 0,
      pollen: { grass: 80, birch: 10 },
    };
    const r = recommendations(ctx({ air: withPollen }));
    expect(r.allergy[0].title).toContain("Grass");
  });
});

describe("outdoorScore", () => {
  it("is high for calm clear mild weather", () => {
    expect(outdoorScore(ctx())).toBeGreaterThanOrEqual(90);
  });

  it("collapses for a thunderstorm", () => {
    const s = outdoorScore(ctx({ forecast: forecast({ current: cur({ weatherCode: 95 }) }) }));
    expect(s).toBeLessThan(40);
  });
});

describe("hourlyOutdoor / bestOutdoorWindow", () => {
  it("scores from the current hour forward, skipping past hours", () => {
    const f = forecast({ hourly: [hour(-2), hour(0), hour(1), hour(2)] });
    const scored = hourlyOutdoor(ctx({ forecast: f }), 14);
    // The -2h entry is before the current hour minus an hour → skipped.
    expect(scored.length).toBe(3);
    expect(new Date(scored[0].time).getTime()).toBeGreaterThanOrEqual(NOW_MS - 3600_000);
  });

  it("finds the best contiguous window and returns null for empty input", () => {
    const f = forecast({
      hourly: [
        hour(0, { weatherCode: 95, precipitationProbability: 90 }), // bad
        hour(1, { weatherCode: 0 }),
        hour(2, { weatherCode: 0 }),
        hour(3, { weatherCode: 0 }),
      ],
    });
    const scored = hourlyOutdoor(ctx({ forecast: f }));
    const win = bestOutdoorWindow(scored, 2);
    expect(win).not.toBeNull();
    // The best 2-hour window should avoid the stormy first hour.
    expect(win!.startTime).not.toBe(scored[0].time);
    expect(bestOutdoorWindow([], 3)).toBeNull();
  });
});

describe("answer — week + swim (mobile parity)", () => {
  it("week lists the next few days with localized weekday names", () => {
    const a = answer("show me the week ahead", ctx());
    expect(a).toContain("next few days");
    expect(a).toContain("Vienna");
    expect(a).toContain("Sun"); // 2026-06-14 is a Sunday
    expect(a).toContain("\n"); // one line per day
    expect(a).toContain("%"); // each day carries a rain probability
  });

  it("swim says yes on a warm, calm, dry day", () => {
    const f = forecast({ current: cur({ temperature: 28, windSpeed: 8, weatherCode: 0 }) });
    const a = answer("can I go swimming?", ctx({ forecast: f }));
    expect(a.toLowerCase()).toContain("swim");
    expect(a).toContain("Great for a swim");
  });

  it("swim says no when it's cold, windy or wet", () => {
    const cold = answer("good for a swim?", ctx({ forecast: forecast({ current: cur({ temperature: 15 }) }) }));
    expect(cold).toContain("Not ideal for swimming");
    const stormy = answer("swimming?", ctx({ forecast: forecast({ current: cur({ temperature: 28, weatherCode: 95 }) }) }));
    expect(stormy).toContain("Not ideal for swimming");
  });
});
