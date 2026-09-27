// Cross-engine LOGIC drift guard (web side). Runs the web copilot engine
// against shared/fixtures/copilot-logic.json; the mobile flutter suite runs the
// SAME fixture against its engine. Together they lock the two engines'
// ALGORITHMS (scoring, the per-weather activity set, clothing thresholds, AQI
// banding) — the shared/i18n drift gate only locks DATA, not logic, which is how
// the AQI/wind/activity divergences slipped through before.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { answer, outdoorScore, recommendations, type CopilotContext } from "@/lib/copilot-engine";
import type { AirQuality, CurrentWeather, Forecast, GeoPlace } from "@/lib/types";

const FIXTURE = process.env.WEATHERVIO_SHARED
  ? resolve(process.env.WEATHERVIO_SHARED, "../fixtures/copilot-logic.json")
  : resolve(process.cwd(), "../shared/fixtures/copilot-logic.json");

type Case = Record<string, number | string | string[]>;
const fx = JSON.parse(readFileSync(FIXTURE, "utf8")) as {
  scoreCases: Case[]; activityCases: Case[]; clothingCases: Case[]; aqiCases: Case[];
};

const noVS = (s: string) => s.replace(/️/g, ""); // drop emoji variation selectors

const place: GeoPlace = {
  id: 1, name: "Test", latitude: 0, longitude: 0, country: "X", countryCode: "X", timezone: "UTC",
};

function ctxFor(c: Case, air: AirQuality | null = null): CopilotContext {
  const at = Number(c.apparentTemperature ?? 20);
  const current: CurrentWeather = {
    time: "2026-06-14T12:00",
    temperature: at,
    apparentTemperature: at,
    weatherCode: Number(c.weatherCode ?? 0),
    isDay: true,
    windSpeed: Number(c.windSpeed ?? 10),
    windDirection: 90,
    windGusts: Number(c.windSpeed ?? 10) + 5,
    humidity: 50,
    pressure: 1013,
    precipitation: 0,
    cloudCover: 0,
    uvIndex: Number(c.uvIndex ?? 3),
    visibility: 20000,
  };
  // `rainProbNext3h` (optional) becomes one hour at the current time, which is what
  // outdoorScore's near-term rain window reads. Cases without it keep an empty series,
  // so their expected scores are the pre-rain-term ones and stay exact.
  const hourly = c.rainProbNext3h === undefined ? [] : [{
    time: current.time,
    temperature: at,
    weatherCode: Number(c.weatherCode ?? 0),
    precipitationProbability: Number(c.rainProbNext3h),
    isDay: true,
    windSpeed: Number(c.windSpeed ?? 10),
    apparentTemperature: at,
    windGusts: Number(c.windSpeed ?? 10) + 5,
    humidity: 50,
    precipitation: 0,
    uvIndex: Number(c.uvIndex ?? 3),
    cloudCover: 0,
  }];
  const forecast: Forecast = {
    latitude: 0, longitude: 0, timezone: "UTC", current, hourly, daily: [],
  };
  return { place, forecast, air, units: "metric", lang: "en" };
}

const airWith = (aqi: number): AirQuality => ({
  time: "2026-06-14T12:00", aqi, euAqi: null, pm25: 12, pm10: 18, ozone: 30, no2: 20, so2: 5, co: 0.3, dust: 0, pollen: {},
});

describe("copilot logic parity (shared fixture)", () => {
  it("outdoorScore matches the fixture for every case", () => {
    for (const c of fx.scoreCases) {
      expect(outdoorScore(ctxFor(c)), `score: ${c.name}`).toBe(c.score);
    }
  });

  it("activity recommendation icons match the fixture for every case", () => {
    for (const c of fx.activityCases) {
      const icons = recommendations(ctxFor(c)).activity.map((r) => noVS(r.icon));
      expect(icons, `activity: ${c.name}`).toEqual((c.icons as string[]).map(noVS));
    }
  });

  it("clothing recommendation icon matches the fixture for every case", () => {
    for (const c of fx.clothingCases) {
      const icon = noVS(recommendations(ctxFor(c)).clothing[0].icon);
      expect(icon, `clothing: ${c.name}`).toBe(noVS(c.icon as string));
    }
  });

  it("AQI band label (English) matches the fixture for every case", () => {
    for (const c of fx.aqiCases) {
      const a = answer("air quality", ctxFor({}, airWith(Number(c.aqi))));
      expect(a, `aqi ${c.aqi}`).toContain(c.labelEn as string);
    }
  });
});
