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

  // Until 16.09.2026 the spreads were read from per-model keys in `current`. Open-Meteo never sends
  // those — with `&models=…` only hourly/daily are suffixed — so no spread ever existed and the
  // confidence card stayed hidden on every city page. The shape below is a live Berlin response
  // of that day (current.time 12:15), cut to three hours.
  const berlin = () => ({
    current: { time: "2026-09-16T12:15", interval: 900, temperature_2m: 17.8, wind_speed_10m: 5.6, precipitation: 0.4 },
    hourly: {
      time: ["2026-09-16T11:00", "2026-09-16T12:00", "2026-09-16T13:00"],
      temperature_2m_best_match: [17.6, 17.7, 17.8],
      wind_speed_10m_best_match: [1.9, 5.5, 5.9],
      precipitation_best_match: [3.3, 1.7, 1.4],
      temperature_2m_ecmwf_ifs025: [18.7, 18.6, 18.3],
      wind_speed_10m_ecmwf_ifs025: [5.5, 6.8, 11.2],
      precipitation_ecmwf_ifs025: [1.3, 0.2, 0.2],
      temperature_2m_icon_seamless: [17.6, 17.7, 17.8],
      wind_speed_10m_icon_seamless: [1.9, 5.5, 5.9],
      precipitation_icon_seamless: [3.3, 1.7, 1.4],
      temperature_2m_gfs_seamless: [19, 18.8, 16],
      wind_speed_10m_gfs_seamless: [11.4, 17, 18.6],
      precipitation_gfs_seamless: [0.1, 0.2, 0.2],
      temperature_2m_gem_seamless: [17.8, 17.5, 17.9],
      wind_speed_10m_gem_seamless: [7.2, 6.1, 7.2],
      precipitation_gem_seamless: [3.9, 2.7, 0.2],
    },
  });

  it("reads the model spreads for the current hour from the per-model HOURLY series", () => {
    const body = blendForecastBody(berlin()) as { current: Record<string, unknown>; hourly: Record<string, unknown> };
    // The 12:00 slot, the hour 12:15 falls in: wind reads 1.3 there, 5.3 at 11:00 and at 13:00.
    expect(body.current.wind_speed_10m_spread).toBe(1.3); // 6.8 − 5.5, with GFS's 17 set aside
    expect(body.current.temperature_2m_spread).toBe(1.1); // 18.6 − 17.5, not 1.1000000000000014
    expect(body.current.precipitation_spread).toBe(1.5);
    expect(body.current.spread_models).toEqual(["ecmwf_ifs025", "icon_seamless", "gfs_seamless", "gem_seamless"]);
    // The current values themselves stay as Open-Meteo sent them; the hourly series still collapse,
    // best_match included.
    expect(body.current.temperature_2m).toBe(17.8);
    expect(body.hourly.temperature_2m_best_match).toBeUndefined();
    expect((body.hourly.temperature_2m as number[])[1]).toBeCloseTo(18.06, 2);
    // Spreads describe the current hour only — none are written into the series.
    expect(body.hourly.temperature_2m_spread).toBeUndefined();
    expect(body.hourly.wind_speed_10m_spread).toBeUndefined();
  });

  // best_match is ICON in Europe and GFS in North America, value for value; counted along, one
  // model would be in the spread twice.
  it("compares ECMWF, ICON, GFS and GEM only — best_match stays out of the spread", () => {
    const body = blendForecastBody({
      current: { time: "2026-09-16T12:00" },
      hourly: {
        time: ["2026-09-16T12:00"],
        temperature_2m_best_match: [30],
        temperature_2m_ecmwf_ifs025: [20],
        temperature_2m_icon_seamless: [20.5],
      },
    }) as { current: Record<string, unknown>; hourly: Record<string, unknown> };
    expect(body.current.temperature_2m_spread).toBe(0.5);
    expect(body.current.spread_models).toEqual(["ecmwf_ifs025", "icon_seamless"]);
    expect((body.hourly.temperature_2m as number[])[0]).toBeCloseTo(23.5, 5); // the blend keeps it
  });

  // At the current hour a coarse grid cell on a coast or in the mountains often decides the whole
  // range; the card's "largely agree" allows one model to stand apart.
  it("sets the single farthest model aside from four models on, not with three", () => {
    const at = (values: Array<number | null>) =>
      (blendForecastBody({
        current: { time: "2026-09-16T12:00" },
        hourly: {
          time: ["2026-09-16T12:00"],
          temperature_2m_ecmwf_ifs025: [values[0]],
          temperature_2m_icon_seamless: [values[1]],
          temperature_2m_gfs_seamless: [values[2]],
          temperature_2m_gem_seamless: [values[3]],
        },
      }) as { current: Record<string, unknown> }).current.temperature_2m_spread;
    expect(at([10, 10.5, 11, 16])).toBe(1); // GFS aside
    expect(at([4, 10, 10.5, 11])).toBe(1); // ECMWF aside, from the low end
    expect(at([10, 10, 14, 14])).toBe(4); // two against two: nobody stands apart
    expect(at([10, 11, 16, null])).toBe(6); // three models: the full range
  });

  it("writes 0 when the models agree exactly, and lists only the models that had a value", () => {
    const body = blendForecastBody({
      current: { time: "2026-09-16T08:40" },
      hourly: {
        time: ["2026-09-16T08:00"],
        temperature_2m_ecmwf_ifs025: [12.4],
        temperature_2m_icon_seamless: [12.4],
        temperature_2m_gem_seamless: [null],
      },
    }) as { current: Record<string, unknown> };
    expect(body.current.temperature_2m_spread).toBe(0); // a reading, not a missing value
    expect(body.current.spread_models).toEqual(["ecmwf_ifs025", "icon_seamless"]);
    expect(body.current.wind_speed_10m_spread).toBeUndefined();
  });

  it("leaves the spreads out without a matching hour or with fewer than two models", () => {
    // current.time outside the series: no spread borrowed from another hour.
    const offRange = blendForecastBody({
      current: { time: "2026-09-17T00:15" },
      hourly: { time: ["2026-09-16T23:00"], temperature_2m_ecmwf_ifs025: [10], temperature_2m_icon_seamless: [12] },
    }) as { current: Record<string, unknown> };
    expect(offRange.current.temperature_2m_spread).toBeUndefined();
    expect(offRange.current.spread_models).toBeUndefined();

    const oneModel = blendForecastBody({
      current: { time: "2026-09-16T23:30" },
      hourly: { time: ["2026-09-16T23:00"], wind_speed_10m_ecmwf_ifs025: [10], wind_speed_10m_icon_seamless: [null] },
    }) as { current: Record<string, unknown> };
    expect(oneModel.current.wind_speed_10m_spread).toBeUndefined();
    expect(oneModel.current.spread_models).toBeUndefined();

    // No hourly block at all (the /api/brief body): nothing to read, nothing written.
    const brief = blendForecastBody({ current: { time: "t", temperature_2m_best_match: 9, temperature_2m_ecmwf_ifs025: 11 } }) as {
      current: Record<string, unknown>;
    };
    expect(brief.current.temperature_2m).toBe(10);
    expect(brief.current.temperature_2m_spread).toBeUndefined();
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
