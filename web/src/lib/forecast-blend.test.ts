import { describe, expect, it } from "vitest";
import { blendForecastBody, FORECAST_MODELS } from "./forecast-blend";

// Server-side multi-model blend: collapses per-model suffixed keys into base keys
// (mean for continuous, consensus for codes, first for deterministic), transparently
// so downstream mappers see normal base keys.

describe("blendForecastBody", () => {
  it("collapses per-model current scalars to their mean", () => {
    const body = blendForecastBody({
      current: {
        time: "2026-06-29T09:00",
        temperature_2m_best_match: 10,
        temperature_2m_ecmwf_ifs025: 12,
        temperature_2m_icon_seamless: 14,
      },
    }) as { current: Record<string, unknown> };
    expect(body.current.temperature_2m).toBe(12);
    expect(body.current.time).toBe("2026-06-29T09:00"); // shared key untouched
    expect(body.current.temperature_2m_best_match).toBeUndefined(); // suffixed keys removed
  });

  it("blends hourly arrays element-wise", () => {
    const body = blendForecastBody({
      hourly: {
        time: ["t0", "t1"],
        temperature_2m_ecmwf_ifs025: [10, 20],
        temperature_2m_icon_seamless: [12, 22],
      },
    }) as { hourly: Record<string, unknown> };
    expect(body.hourly.temperature_2m).toEqual([11, 21]);
    expect(body.hourly.time).toEqual(["t0", "t1"]);
  });

  it("takes the CONSENSUS (mode) for weather_code, not the average", () => {
    const body = blendForecastBody({
      hourly: {
        weather_code_best_match: [3, 95],
        weather_code_ecmwf_ifs025: [3, 80],
        weather_code_icon_seamless: [45, 95],
      },
    }) as { hourly: Record<string, unknown> };
    expect(body.hourly.weather_code).toEqual([3, 95]); // modal per hour
  });

  it("takes the first model for deterministic fields (is_day/sunrise/sunset)", () => {
    const body = blendForecastBody({
      daily: {
        sunrise_best_match: ["06:00"],
        sunrise_ecmwf_ifs025: ["06:01"],
        is_day_best_match: [1],
        is_day_ecmwf_ifs025: [0],
      },
    }) as { daily: Record<string, unknown> };
    expect(body.daily.sunrise).toEqual(["06:00"]);
    expect(body.daily.is_day).toEqual([1]);
  });

  it("ignores a model that reported null in the mean", () => {
    const body = blendForecastBody({
      current: { wind_speed_10m_best_match: 10, wind_speed_10m_ecmwf_ifs025: null, wind_speed_10m_icon_seamless: 14 },
    }) as { current: Record<string, unknown> };
    expect(body.current.wind_speed_10m).toBe(12);
  });

  // 15.09.2026: on the last day of a 16-day run no model is filled. The blend turned that slot into
  // 0 — temperature 0 °C, weather_code 0 = clear sky — and every two-week strip ended in a sunny
  // "0° / 0°" day. A slot no model filled now stays null, which mapRawForecast treats as missing.
  it("leaves a series slot that NO model filled as null, not 0", () => {
    const body = blendForecastBody({
      daily: {
        time: ["d15", "d16"],
        temperature_2m_max_best_match: [29, null],
        temperature_2m_max_ecmwf_ifs025: [31, null],
        weather_code_best_match: [3, null],
        weather_code_ecmwf_ifs025: [3, null],
        precipitation_probability_max_best_match: [20, 15],
        precipitation_probability_max_ecmwf_ifs025: [30, null],
      },
    }) as { daily: Record<string, unknown> };
    expect(body.daily.temperature_2m_max).toEqual([30, null]);
    expect(body.daily.weather_code).toEqual([3, null]); // not 0 = "clear"
    expect(body.daily.precipitation_probability_max).toEqual([25, 15]); // one model is still a value
  });

  it("blends wind direction CIRCULARLY (350° and 10° → 0°, not 180°)", () => {
    const body = blendForecastBody({
      current: { wind_direction_10m_ecmwf_ifs025: 350, wind_direction_10m_icon_seamless: 10 },
    }) as { current: Record<string, number> };
    expect(body.current.wind_direction_10m).toBeCloseTo(0, 5);
  });

  it("still arithmetic-means non-direction scalars", () => {
    const body = blendForecastBody({
      current: { wind_speed_10m_ecmwf_ifs025: 10, wind_speed_10m_icon_seamless: 20 },
    }) as { current: Record<string, number> };
    expect(body.current.wind_speed_10m).toBe(15);
  });

  it("exposes the current-temperature model spread (max−min) as confidence", () => {
    const body = blendForecastBody({
      current: { temperature_2m_best_match: 10, temperature_2m_ecmwf_ifs025: 14, temperature_2m_icon_seamless: 11 },
    }) as { current: Record<string, number> };
    expect(body.current.temperature_2m).toBeCloseTo(11.667, 2);
    expect(body.current.temperature_2m_spread).toBe(4); // 14 − 10
  });

  it("also exposes current wind + precipitation model spreads (additive confidence)", () => {
    const body = blendForecastBody({
      current: {
        wind_speed_10m_ecmwf_ifs025: 10,
        wind_speed_10m_icon_seamless: 22,
        precipitation_ecmwf_ifs025: 0,
        precipitation_icon_seamless: 3,
      },
    }) as { current: Record<string, number> };
    expect(body.current.wind_speed_10m_spread).toBe(12);
    expect(body.current.precipitation_spread).toBe(3);
  });

  it("emits the spreads ONLY for the current block, not hourly/daily", () => {
    const body = blendForecastBody({
      hourly: { wind_speed_10m_ecmwf_ifs025: [10, 20], wind_speed_10m_icon_seamless: [12, 22] },
    }) as { hourly: Record<string, unknown> };
    expect(body.hourly.wind_speed_10m).toEqual([11, 21]);
    expect(body.hourly.wind_speed_10m_spread).toBeUndefined();
  });

  it("collapses minutely_15 per-model precip (for the nowcast blend)", () => {
    const body = blendForecastBody({
      minutely_15: {
        time: ["t0", "t1"],
        precipitation_ecmwf_ifs025: [2, 4],
        precipitation_icon_seamless: [4, 6],
      },
    }) as { minutely_15: Record<string, unknown> };
    expect(body.minutely_15.precipitation).toEqual([3, 5]);
  });

  it("passes a single-model body through unchanged (no per-model keys)", () => {
    const input = { current: { temperature_2m: 9, time: "t" }, hourly: { temperature_2m: [9, 8] } };
    const body = blendForecastBody(structuredClone(input));
    expect(body).toEqual(input);
  });

  it("never throws on odd shapes", () => {
    expect(() => blendForecastBody(null)).not.toThrow();
    expect(() => blendForecastBody({ current: 5, hourly: [] })).not.toThrow();
    expect(blendForecastBody("x")).toBe("x");
  });

  it("exposes the model list used by the route", () => {
    expect(FORECAST_MODELS).toContain("ecmwf_ifs025");
    expect(FORECAST_MODELS.split(",").length).toBe(5);
  });
});
