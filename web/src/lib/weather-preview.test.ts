import { describe, it, expect } from "vitest";
import { applyWeatherPreview, PREVIEW_KINDS } from "@/lib/weather-preview";
import type { Forecast } from "@/lib/types";

const base = (): Forecast => ({
  latitude: 37.77,
  longitude: -122.42,
  timezone: "America/Los_Angeles",
  current: {
    time: "2026-06-09T12:00",
    temperature: 14,
    apparentTemperature: 13,
    weatherCode: 0,
    isDay: true,
    windSpeed: 12,
    windDirection: 270,
    windGusts: 20,
    humidity: 80,
    pressure: 1016,
    precipitation: 0,
    cloudCover: 10,
    uvIndex: 4,
    visibility: 10000,
  },
  hourly: [],
  daily: [],
});

const none = { wx: null, night: null, temp: null };

describe("applyWeatherPreview", () => {
  it("returns the same forecast reference when no params are set", () => {
    const f = base();
    expect(applyWeatherPreview(f, none)).toBe(f);
  });

  it("leaves a null forecast untouched", () => {
    expect(applyWeatherPreview(null, { wx: "rain", night: null, temp: null })).toBeNull();
  });

  it("maps named kinds to representative WMO codes", () => {
    expect(applyWeatherPreview(base(), { wx: "rain", night: null, temp: null })!.current.weatherCode).toBe(PREVIEW_KINDS.rain);
    expect(applyWeatherPreview(base(), { wx: "snow", night: null, temp: null })!.current.weatherCode).toBe(71);
    expect(applyWeatherPreview(base(), { wx: "thunder", night: null, temp: null })!.current.weatherCode).toBe(95);
  });

  it("accepts a raw WMO code", () => {
    expect(applyWeatherPreview(base(), { wx: "65", night: null, temp: null })!.current.weatherCode).toBe(65);
  });

  it("ignores an unknown kind (keeps the original code)", () => {
    expect(applyWeatherPreview(base(), { wx: "banana", night: null, temp: null })!.current.weatherCode).toBe(0);
  });

  it("forces night and day", () => {
    expect(applyWeatherPreview(base(), { wx: null, night: "1", temp: null })!.current.isDay).toBe(false);
    const nightF: Forecast = { ...base(), current: { ...base().current, isDay: false } };
    expect(applyWeatherPreview(nightF, { wx: null, night: "0", temp: null })!.current.isDay).toBe(true);
  });

  it("overrides temperature and apparent temperature", () => {
    const out = applyWeatherPreview(base(), { wx: null, night: null, temp: "38" })!;
    expect(out.current.temperature).toBe(38);
    expect(out.current.apparentTemperature).toBe(38);
  });

  it("combines wx + night + temp", () => {
    const out = applyWeatherPreview(base(), { wx: "clear", night: "1", temp: "30" })!;
    expect(out.current.weatherCode).toBe(0);
    expect(out.current.isDay).toBe(false);
    expect(out.current.temperature).toBe(30);
  });

  it("does not mutate the input forecast", () => {
    const f = base();
    applyWeatherPreview(f, { wx: "snow", night: "1", temp: "5" });
    expect(f.current.weatherCode).toBe(0);
    expect(f.current.isDay).toBe(true);
    expect(f.current.temperature).toBe(14);
  });
});
