import { describe, it, expect } from "vitest";
import { deriveAlerts, severityColor } from "@/lib/alerts";
import { tstr } from "@/lib/i18n-server";
import type { AirQuality, CurrentWeather, DayPoint, Forecast, HourPoint } from "@/lib/types";

// deriveAlerts takes an INJECTED lookup instead of a language code: it stopped importing the
// ~1.6 MB all-languages string table itself, because that dragged the whole table into every
// client bundle rendering alerts. These tests inject the same server-side resolver the app uses,
// so the localization assertions still exercise the real string tables rather than a stub.
const T = (lang: string) => (key: string) => tstr(lang, key);

const NOW = "2026-06-14T12:00";
const NOW_MS = new Date(NOW).getTime();

/** Local `YYYY-MM-DDTHH:mm` string (NOT UTC) so hour times stay on the same
 *  clock as `current.time`, regardless of the test runner's timezone. */
const localISO = (ms: number): string => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const cur = (over: Partial<CurrentWeather> = {}): CurrentWeather => ({
  time: NOW,
  temperature: 18,
  apparentTemperature: 18,
  weatherCode: 0,
  isDay: true,
  windSpeed: 10,
  windDirection: 180,
  windGusts: 10,
  humidity: 50,
  pressure: 1013,
  precipitation: 0,
  cloudCover: 0,
  uvIndex: 2,
  visibility: 20000,
  ...over,
});

const day = (over: Partial<DayPoint> = {}): DayPoint => ({
  date: "2026-06-14",
  weatherCode: 0,
  tempMax: 22,
  tempMin: 12,
  precipitationProbability: 0,
  precipitationSum: 0,
  sunrise: "",
  sunset: "",
  uvIndexMax: 2,
  windSpeedMax: 10, windGustsMax: 10,
  ...over,
});

const hour = (offsetH: number, over: Partial<HourPoint> = {}): HourPoint => ({
  time: localISO(NOW_MS + offsetH * 3600_000),
  temperature: 18,
  weatherCode: 0,
  precipitationProbability: 0,
  isDay: true,
  windSpeed: 10,
  apparentTemperature: 18,
  windGusts: 10,
  humidity: 50,
  precipitation: 0,
  uvIndex: 2,
  cloudCover: 0,
  ...over,
});

const forecast = (over: Partial<Forecast> = {}): Forecast => ({
  latitude: 48,
  longitude: 16,
  timezone: "UTC",
  current: cur(),
  hourly: [hour(0), hour(1), hour(2)],
  daily: [day(), day({ date: "2026-06-15" }), day({ date: "2026-06-16" })],
  ...over,
});

const air = (aqi: number): AirQuality => ({
  time: NOW,
  aqi,
  euAqi: null,
  pm25: 10,
  pm10: 20,
  ozone: 0,
  no2: 0,
  so2: 0,
  co: 0,
  dust: 0,
  pollen: {},
});

describe("deriveAlerts — no triggers", () => {
  it("returns an empty list for benign weather", () => {
    expect(deriveAlerts(forecast(), null, T("en"))).toEqual([]);
  });

  it("does not derive warnings from example weather", () => {
    const sample = forecast({ example: true, hourly: [hour(0, { weatherCode: 95 })] });
    expect(deriveAlerts(sample, null, T("en"))).toEqual([]);
  });
});

describe("deriveAlerts — storm", () => {
  it("emits a storm warning when a thunderstorm hour falls in the next 12h", () => {
    const f = forecast({ hourly: [hour(0), hour(3, { weatherCode: 95 }), hour(6)] });
    const out = deriveAlerts(f, null, T("en"));
    expect(out.find((a) => a.id === "storm")?.severity).toBe("warning");
  });

  it("does NOT emit storm for a thunderstorm beyond the 12h window", () => {
    const f = forecast({ hourly: [hour(0), hour(13, { weatherCode: 95 })] });
    expect(deriveAlerts(f, null, T("en")).some((a) => a.id === "storm")).toBe(false);
  });
});

describe("deriveAlerts — flood", () => {
  it("emits a flood watch at the 25mm threshold", () => {
    const f = forecast({ daily: [day({ precipitationSum: 25 }), day(), day()] });
    const out = deriveAlerts(f, null, T("en"));
    const flood = out.find((a) => a.id === "flood");
    expect(flood?.severity).toBe("watch");
    expect(flood?.detail).toContain("25");
  });

  it("does not emit flood below 25mm", () => {
    const f = forecast({ daily: [day({ precipitationSum: 24 }), day(), day()] });
    expect(deriveAlerts(f, null, T("en")).some((a) => a.id === "flood")).toBe(false);
  });
});

describe("deriveAlerts — wind", () => {
  it("emits a wind watch at 60km/h and escalates to warning at 90km/h", () => {
    const watch = deriveAlerts(forecast({ daily: [day({ windSpeedMax: 60, windGustsMax: 60 }), day(), day()] }), null, T("en"));
    expect(watch.find((a) => a.id === "wind")?.severity).toBe("watch");

    const warn = deriveAlerts(forecast({ current: cur({ windGusts: 95 }) }), null, T("en"));
    expect(warn.find((a) => a.id === "wind")?.severity).toBe("warning");
  });

  it("uses the max of current gusts and the daily max wind", () => {
    const f = forecast({ current: cur({ windGusts: 70 }), daily: [day({ windSpeedMax: 10, windGustsMax: 10 }), day(), day()] });
    expect(deriveAlerts(f, null, T("en")).some((a) => a.id === "wind")).toBe(true);
  });

  it("converts and re-labels wind to mph for imperial units", () => {
    const f = forecast({ current: cur({ windGusts: 100 }) }); // 100 km/h → ~62 mph
    const detail = deriveAlerts(f, null, T("en"), "imperial").find((a) => a.id === "wind")!.detail;
    expect(detail).toContain("62");
    expect(detail).toContain("mph");
    expect(detail).not.toContain("km/h");
  });
});

describe("deriveAlerts — heat", () => {
  it("emits a heat watch at 35°C and a warning at 40°C", () => {
    const watch = deriveAlerts(forecast({ daily: [day({ tempMax: 36 }), day(), day()] }), null, T("en"));
    expect(watch.find((a) => a.id === "heat")?.severity).toBe("watch");

    const warn = deriveAlerts(forecast({ daily: [day({ tempMax: 41 }), day(), day()] }), null, T("en"));
    expect(warn.find((a) => a.id === "heat")?.severity).toBe("warning");
  });

  it("converts the heat temperature to °F for imperial units", () => {
    const f = forecast({ daily: [day({ tempMax: 40 }), day(), day()] }); // 40°C → 104°F
    const detail = deriveAlerts(f, null, T("en"), "imperial").find((a) => a.id === "heat")!.detail;
    expect(detail).toContain("104");
    expect(detail).toContain("°F");
  });

  it("only scans the first three days for heat", () => {
    const f = forecast({ daily: [day(), day(), day(), day({ tempMax: 45 })] });
    expect(deriveAlerts(f, null, T("en")).some((a) => a.id === "heat")).toBe(false);
  });
});

describe("deriveAlerts — cold", () => {
  it("emits a cold watch when a low reaches -12°C", () => {
    const f = forecast({ daily: [day({ tempMin: -12 }), day(), day()] });
    expect(deriveAlerts(f, null, T("en")).find((a) => a.id === "cold")?.severity).toBe("watch");
  });
});

describe("deriveAlerts — UV", () => {
  it("emits a UV advisory at index 8", () => {
    const f = forecast({ current: cur({ uvIndex: 8 }) });
    const uv = deriveAlerts(f, null, T("en")).find((a) => a.id === "uv");
    expect(uv?.severity).toBe("advisory");
    expect(uv?.detail).toContain("8");
  });
});

describe("deriveAlerts — air quality", () => {
  it("emits an advisory at AQI 150 and a warning at 200", () => {
    const adv = deriveAlerts(forecast(), air(150), T("en")).find((a) => a.id === "air");
    expect(adv?.severity).toBe("advisory");
    const warn = deriveAlerts(forecast(), air(220), T("en")).find((a) => a.id === "air");
    expect(warn?.severity).toBe("warning");
  });

  it("does not emit air below AQI 150", () => {
    expect(deriveAlerts(forecast(), air(149), T("en")).some((a) => a.id === "air")).toBe(false);
  });
});

describe("deriveAlerts — ordering & localization", () => {
  it("sorts the most severe alert first", () => {
    const f = forecast({
      current: cur({ uvIndex: 9, windGusts: 95 }), // uv advisory + wind warning
      hourly: [hour(2, { weatherCode: 95 })], // storm warning
    });
    const out = deriveAlerts(f, null, T("en"));
    // First entry must be a warning (rank 3), last must be the advisory (rank 1).
    expect(out[0].severity).toBe("warning");
    expect(out[out.length - 1].severity).toBe("advisory");
  });

  it("localizes alert titles (German fallback chain)", () => {
    const f = forecast({ hourly: [hour(1, { weatherCode: 95 })] });
    const de = deriveAlerts(f, null, T("de")).find((a) => a.id === "storm")!;
    expect(de.title).toBe("Gewitterwarnung");
  });
});

describe("severityColor", () => {
  it("maps each severity to a distinct accent", () => {
    expect(severityColor.warning).not.toBe(severityColor.watch);
    expect(severityColor.watch).not.toBe(severityColor.advisory);
  });
});
