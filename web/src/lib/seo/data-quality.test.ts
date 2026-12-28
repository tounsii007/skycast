import { describe, expect, it } from "vitest";
import { hasAirQualityData, hasForecastData, hasHistoryData, hasSnowData } from "./data-quality";

const hours = Array.from({ length: 6 }, (_, i) => ({ t: `2026-01-01T0${i}:00`, time: `2026-01-01T0${i}:00`, temperature: i, weatherCode: 1, usAqi: 20, pm25: 4 }));
const days = Array.from({ length: 7 }, (_, i) => ({ date: `2026-01-0${i + 1}`, tempMax: 10, tempMin: 2, weatherCode: 1 }));

describe("SEO substantive-data validators", () => {
  it("requires current, hourly and daily forecast substance", () => {
    expect(hasForecastData({ current: { temperature: 10, weatherCode: 1 }, hourly: hours, daily: days })).toBe(true);
    expect(hasForecastData({ example: true, current: { temperature: 10, weatherCode: 1 }, hourly: hours, daily: days })).toBe(false);
    expect(hasForecastData({ current: { temperature: 10, weatherCode: 1 }, hourly: [], daily: days })).toBe(false);
    expect(hasForecastData({ current: {}, hourly: hours, daily: days })).toBe(false);
    expect(hasForecastData({
      current: { temperature: 10, weatherCode: 0 },
      hourly: hours.map(() => hours[0]),
      daily: days,
    })).toBe(false);
  });

  it("requires current pollutants and a six-hour AQI trend", () => {
    const current = { aqi: 30, pm25: 4, pm10: 8 };
    expect(hasAirQualityData({ current, hours })).toBe(true);
    expect(hasAirQualityData({ current, hours: [] })).toBe(false);
    expect(hasAirQualityData({ current: { aqi: 30 }, hours })).toBe(false);
  });

  it("rejects a zero-filled AQI the source never carried, but keeps a real AQI 0", () => {
    const zero = { aqi: 0, pm25: 4, pm10: 8 };
    expect(hasAirQualityData({ current: { ...zero, availability: { aqi: false, pollen: true } }, hours })).toBe(false);
    expect(hasAirQualityData({ current: zero, availability: { aqi: false, pollen: true }, hours })).toBe(false);
    expect(hasAirQualityData({ current: { ...zero, availability: { aqi: true, pollen: true } }, hours })).toBe(true);
  });

  it("requires seven valid history days", () => {
    expect(hasHistoryData({ days })).toBe(true);
    expect(hasHistoryData({ days: days.slice(0, 6) })).toBe(false);
  });

  it("requires a multi-day snow forecast, while allowing zero snow", () => {
    expect(hasSnowData({ weatherCode: 1, days: days.slice(0, 3), snowDepthCm: 0 })).toBe(true);
    expect(hasSnowData({ weatherCode: 1, days: days.slice(0, 2) })).toBe(false);
  });
});
