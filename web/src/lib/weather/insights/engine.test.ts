import { describe, it, expect } from "vitest";
import type { Forecast, HourPoint, DayPoint, CurrentWeather } from "@/lib/types";
import { computeInsights, buildWeatherInsights } from "./engine";
import { insightCopy } from "./messages";
import type { WeatherInsight } from "./types";

const BASE = new Date("2026-07-14T12:00:00Z").getTime();
const iso = (hoursFromBase: number) =>
  new Date(BASE + hoursFromBase * 3_600_000).toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"

function hour(i: number, o: Partial<HourPoint> = {}): HourPoint {
  const h = Number(iso(i).slice(11, 13));
  return {
    time: iso(i),
    temperature: 20,
    weatherCode: 0,
    precipitationProbability: 0,
    isDay: h >= 6 && h < 20,
    windSpeed: 10,
    apparentTemperature: 20,
    windGusts: 15,
    humidity: 50,
    precipitation: 0,
    uvIndex: 3,
    cloudCover: 10,
    ...o,
  };
}

function makeForecast(o: {
  current?: Partial<CurrentWeather>;
  hourly?: HourPoint[];
  daily?: Partial<DayPoint>[];
  tempSpread?: number;
}): Forecast {
  const current: CurrentWeather = {
    time: iso(0),
    temperature: 20,
    apparentTemperature: 20,
    weatherCode: 0,
    isDay: true,
    windSpeed: 10,
    windDirection: 180,
    windGusts: 15,
    humidity: 50,
    pressure: 1015,
    precipitation: 0,
    cloudCover: 10,
    uvIndex: 3,
    visibility: 20000,
    ...o.current,
  };
  const daily: DayPoint[] = (o.daily ?? [{}]).map((d, idx) => ({
    date: iso(idx * 24).slice(0, 10),
    weatherCode: 0,
    tempMax: 25,
    tempMin: 15,
    precipitationProbability: 0,
    precipitationSum: 0,
    sunrise: iso(idx * 24 + 6),
    sunset: iso(idx * 24 + 20),
    uvIndexMax: 5,
    windSpeedMax: 20,
    windGustsMax: 30,
    ...d,
  }));
  return {
    latitude: 52,
    longitude: 13,
    timezone: "UTC",
    current,
    hourly: o.hourly ?? Array.from({ length: 24 }, (_, i) => hour(i)),
    daily,
    tempSpread: o.tempSpread,
  };
}

const MODELS = ["ICON", "GFS", "ECMWF"];
const byId = (list: WeatherInsight[], id: string) => list.find((i) => i.id === id);

describe("insight generators — only fire on real data", () => {
  it("feels-like fires only when |apparent − actual| ≥ 3 °C, with rounded delta", () => {
    const near = computeInsights(makeForecast({ current: { temperature: 20, apparentTemperature: 21 } }), { models: MODELS });
    expect(byId(near, "feels-like")).toBeUndefined();

    const warm = computeInsights(makeForecast({ current: { temperature: 20, apparentTemperature: 24.4 } }), { models: MODELS });
    const fl = byId(warm, "feels-like")!;
    expect(fl.messageKey).toBe("insight.feelsWarmer");
    expect(fl.values.delta).toBe(4); // rounded from 4.4
  });

  it("driest-window picks the longest contiguous low-rain daytime run", () => {
    // daytime hours 12..19: rain at 14 and 17, dry runs [12,13] and [15,16] and [18,19]
    const hours = Array.from({ length: 12 }, (_, i) =>
      hour(i, { precipitationProbability: [14, 17].includes(Number(iso(i).slice(11, 13))) ? 80 : 0 }),
    );
    const ins = computeInsights(makeForecast({ hourly: hours }), { models: MODELS });
    const dw = byId(ins, "driest-window")!;
    expect(dw).toBeTruthy();
    expect(dw.values.hours).toBe(2);
  });

  it("dry-all-day when no daytime hour has rain", () => {
    const ins = computeInsights(makeForecast({}), { models: MODELS });
    expect(byId(ins, "dry-all-day")).toBeTruthy();
    expect(byId(ins, "driest-window")).toBeUndefined();
  });

  it("wind-peak fires only for gusts ≥ 40 km/h and reports the peak hour", () => {
    const calm = computeInsights(makeForecast({}), { models: MODELS });
    expect(byId(calm, "wind-peak")).toBeUndefined();

    const hours = Array.from({ length: 24 }, (_, i) => hour(i, { windGusts: i === 5 ? 52 : 15 }));
    const gusty = computeInsights(makeForecast({ hourly: hours }), { models: MODELS });
    const wp = byId(gusty, "wind-peak")!;
    expect(wp.values.gust).toBe(52);
    expect(wp.values.time).toBe(iso(5).slice(11, 16));
  });

  it("warm-night fires when the overnight minimum ≥ 20 °C", () => {
    const hours = Array.from({ length: 24 }, (_, i) => hour(i, { temperature: hour(i).isDay ? 28 : 22 }));
    const ins = computeInsights(makeForecast({ hourly: hours }), { models: MODELS });
    expect(byId(ins, "warm-night")?.values.min).toBe(22);
  });

  it("rain-onset fires when dry now but rain later, with expected total", () => {
    const hours = Array.from({ length: 24 }, (_, i) => hour(i, i >= 4 ? { precipitationProbability: 70, precipitation: 1 } : {}));
    const ins = computeInsights(makeForecast({ current: { precipitation: 0 }, hourly: hours }), { models: MODELS });
    const ro = byId(ins, "rain-onset")!;
    expect(ro.values.time).toBe(iso(4).slice(11, 16));
    expect(Number(ro.values.total)).toBeGreaterThan(0);
  });

  it("model-consensus maps tempSpread through the shared classifier; absent when unknown", () => {
    expect(byId(computeInsights(makeForecast({}), { models: MODELS }), "model-consensus")).toBeUndefined();
    const low = computeInsights(makeForecast({ tempSpread: 5 }), { models: MODELS });
    expect(byId(low, "model-consensus")!.messageKey).toBe("insight.consensus.low");
    const high = computeInsights(makeForecast({ tempSpread: 0.8 }), { models: MODELS });
    expect(byId(high, "model-consensus")!.messageKey).toBe("insight.consensus.high");
  });
});

describe("optional insights — gated on supplied baselines (no fabrication)", () => {
  it("vs-yesterday only with a yesterdayMax and a ≥ 3 °C delta", () => {
    const fc = makeForecast({ daily: [{ tempMax: 30 }] });
    expect(byId(computeInsights(fc, { models: MODELS }), "vs-yesterday")).toBeUndefined();
    const ins = computeInsights(fc, { models: MODELS, yesterdayMax: 25 });
    expect(byId(ins, "vs-yesterday")!.messageKey).toBe("insight.vsYesterdayWarmer");
    expect(byId(ins, "vs-yesterday")!.values.delta).toBe(5);
  });

  it("temp-anomaly + percentile only with a climatology baseline", () => {
    const fc = makeForecast({ daily: [{ tempMax: 31 }] });
    expect(computeInsights(fc, { models: MODELS }).some((i) => i.category === "climate")).toBe(false);
    const ins = computeInsights(fc, {
      models: MODELS,
      climate: { dailyMeanMax: 26.8, forecastMaxPercentile: 95, periodLabel: "mid-July", since: "since 1991" },
    });
    expect(byId(ins, "temp-anomaly")!.values.delta).toBe(4.2);
    expect(byId(ins, "percentile-warm")!.values.top).toBe(5);
  });
});

describe("selection — ranking, per-category cap, overall cap", () => {
  it("caps to 5 visible, max 2 per category, highest priority first", () => {
    const fc = makeForecast({
      current: { temperature: 20, apparentTemperature: 25, precipitation: 0 },
      daily: [{ tempMax: 31 }],
      tempSpread: 5,
      hourly: Array.from({ length: 24 }, (_, i) => hour(i, { windGusts: i === 3 ? 60 : 15, precipitationProbability: i >= 6 ? 70 : 0, precipitation: i >= 6 ? 1 : 0 })),
    });
    const all = buildWeatherInsights(fc, {
      models: MODELS,
      yesterdayMax: 25,
      climate: { dailyMeanMax: 26, forecastMaxPercentile: 95, periodLabel: "mid-July", since: "since 1991" },
    });
    const visible = all.filter((i) => i.visible);
    expect(visible.length).toBeLessThanOrEqual(5);
    const climateVisible = visible.filter((i) => i.category === "climate").length;
    expect(climateVisible).toBeLessThanOrEqual(2);
    // sorted by priority desc
    for (let i = 1; i < all.length; i++) expect(all[i - 1].priority).toBeGreaterThanOrEqual(all[i].priority);
    // the highest-priority climate insight (anomaly, 80) must be visible
    expect(byId(all, "temp-anomaly")!.visible).toBe(true);
  });

  it("every insight carries provenance (models + timestamp)", () => {
    const all = computeInsights(makeForecast({ current: { apparentTemperature: 26 } }), { models: MODELS });
    expect(all.length).toBeGreaterThan(0);
    for (const ins of all) {
      expect(ins.sourceModels).toEqual(MODELS);
      expect(ins.sourceTimestamp).toBe(iso(0));
    }
  });
});

describe("messages — localization + fallback", () => {
  it("resolves EN + DE natively and falls back to EN for other languages", () => {
    const values = { delta: 4, feels: 24, temp: 20 };
    expect(insightCopy("en", "insight.feelsWarmer", values)!.body).toContain("4 °C warmer");
    expect(insightCopy("de", "insight.feelsWarmer", values)!.body).toContain("4 °C wärmer");
    expect(insightCopy("fr", "insight.feelsWarmer", values)!.title).toBe(insightCopy("en", "insight.feelsWarmer", values)!.title);
  });

  it("returns null for an unknown key (never throws)", () => {
    expect(insightCopy("en", "insight.does-not-exist", {})).toBeNull();
  });

  it("leaves no unfilled {placeholders} in rendered copy", () => {
    const fc = makeForecast({ current: { apparentTemperature: 26 }, tempSpread: 5, hourly: Array.from({ length: 24 }, (_, i) => hour(i, { windGusts: i === 2 ? 55 : 15 })) });
    for (const ins of computeInsights(fc, { models: MODELS })) {
      const copy = insightCopy("en", ins.messageKey, ins.values)!;
      expect(copy.title + copy.body).not.toMatch(/\{[a-z]+\}/i);
    }
  });
});
