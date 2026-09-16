import { describe, it, expect } from "vitest";
import type { Forecast, HourPoint, DayPoint, CurrentWeather } from "@/lib/types";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { computeInsights, buildWeatherInsights } from "./engine";
import { insightCopy, INSIGHT_MESSAGE_KEYS, INSIGHT_NATIVE_LANGS } from "./messages";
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

  it("driest-window never joins this evening to tomorrow morning across the night", () => {
    // From 15:00 the daylight hours are 15–19 today and 06–14 tomorrow, with rain only at 10:00
    // tomorrow. Dropping the night hours before looking for a run glued both halves into one
    // nine-hour "daytime window" of 15:00–09:00.
    const hours = Array.from({ length: 36 }, (_, i) => hour(i, i === 22 ? { precipitationProbability: 80, precipitation: 1 } : {}));
    const ins = computeInsights(makeForecast({ current: { time: iso(3) }, hourly: hours }), { models: MODELS });
    expect(byId(ins, "driest-window")!.values).toEqual({ start: "15:00", end: "19:00", hours: 5 });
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

  it("warm-night reads the whole coming night, down to the hours before dawn", () => {
    // Seen from 08:00, an 18-hour window ended at 01:00 — before the coldest hours. 22 °C until
    // midnight then read as a tropical night although the night fell to 18 °C before dawn.
    const temp = (h: number) => (h >= 6 && h < 20 ? 30 : h >= 20 || h <= 1 ? 22 : 18);
    const hours = Array.from({ length: 48 }, (_, i) => hour(i - 4, { temperature: temp(Number(iso(i - 4).slice(11, 13))) }));
    const ins = computeInsights(makeForecast({ current: { time: iso(-4) }, hourly: hours }), { models: MODELS });
    expect(byId(ins, "warm-night")).toBeUndefined();
  });

  it("rain-onset fires when dry now but rain later, with expected total", () => {
    const hours = Array.from({ length: 24 }, (_, i) => hour(i, i >= 4 ? { precipitationProbability: 70, precipitation: 1 } : {}));
    const ins = computeInsights(makeForecast({ current: { precipitation: 0 }, hourly: hours }), { models: MODELS });
    const ro = byId(ins, "rain-onset")!;
    expect(ro.values.time).toBe(iso(4).slice(11, 16));
    expect(Number(ro.values.total)).toBeGreaterThan(0);
  });

  it("rain-onset calls rain likely only from a ≥ 50 % chance on", () => {
    // Wet by amount alone — a blended 0.4 mm at a 30 % chance — printed "rain becomes likely …
    // (30% chance)", and a source without probabilities printed "(0% chance)".
    for (const precipitationProbability of [30, 0]) {
      const hours = Array.from({ length: 24 }, (_, i) => hour(i, i >= 4 ? { precipitationProbability, precipitation: 0.4 } : {}));
      const ins = computeInsights(makeForecast({ hourly: hours }), { models: MODELS });
      expect(byId(ins, "rain-onset"), `${precipitationProbability} %`).toBeUndefined();
    }
    // A low-chance amount ahead of the rain does not move the onset: "likely" starts at 70 %.
    const ramp = Array.from({ length: 24 }, (_, i) =>
      hour(i, i === 3 ? { precipitationProbability: 40, precipitation: 0.3 } : i >= 5 ? { precipitationProbability: 70, precipitation: 1 } : {}),
    );
    const ro = byId(computeInsights(makeForecast({ hourly: ramp }), { models: MODELS }), "rain-onset")!;
    expect(ro.values).toMatchObject({ time: iso(5).slice(11, 16), prob: 70 });
  });

  it("rain-break: raining now, easing at the first hour that is neither likely nor measurable", () => {
    const hours = Array.from({ length: 24 }, (_, i) => hour(i, i < 3 ? { precipitationProbability: 80, precipitation: 1 } : {}));
    const ins = computeInsights(makeForecast({ current: { precipitation: 0.6 }, hourly: hours }), { models: MODELS });
    expect(byId(ins, "rain-break")!.values).toEqual({ time: iso(3).slice(11, 16), total: 3 });
  });

  it("no rain card when the next 24 hours hold no measurable total — never 'around 0 mm'", () => {
    // Likely rain that the models put at 0 mm: "(60% chance). Around 0 mm is expected …".
    const likelyDry = Array.from({ length: 24 }, (_, i) => hour(i, i >= 4 ? { precipitationProbability: 60, precipitation: 0 } : {}));
    expect(byId(computeInsights(makeForecast({ hourly: likelyDry }), { models: MODELS }), "rain-onset")).toBeUndefined();
    // Raining right now with nothing to follow: "Around 0 mm is still expected …".
    expect(byId(computeInsights(makeForecast({ current: { precipitation: 0.6 } }), { models: MODELS }), "rain-break")).toBeUndefined();
    // 0.1 mm is measurable and is said as such.
    const trace = Array.from({ length: 24 }, (_, i) => hour(i, i === 4 ? { precipitationProbability: 60, precipitation: 0.1 } : {}));
    expect(byId(computeInsights(makeForecast({ hourly: trace }), { models: MODELS }), "rain-onset")!.values.total).toBe(0.1);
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
      climate: { dailyMeanMax: 26.8, forecastMaxPercentile: 95, sinceYear: 1991 },
    });
    expect(byId(ins, "temp-anomaly")!.values.delta).toBe(4.2);
    expect(byId(ins, "percentile-warm")!.values.top).toBe(5);
  });

  it("hands the forecast day and the record's first year over as data, never as English prose", () => {
    const fc = makeForecast({ daily: [{ tempMax: 31 }] });
    const ins = computeInsights(fc, {
      models: MODELS,
      climate: { dailyMeanMax: 26.8, forecastMaxPercentile: 95, sinceYear: 1991 },
    });
    expect(byId(ins, "temp-anomaly")!.values.period).toBe(fc.daily[0].date);
    expect(byId(ins, "percentile-warm")!.values).toMatchObject({ period: fc.daily[0].date, since: 1991 });
    // A rank without the span it was measured over is a claim without its basis.
    const noSpan = computeInsights(fc, { models: MODELS, climate: { dailyMeanMax: 26.8, forecastMaxPercentile: 95 } });
    expect(byId(noSpan, "percentile-warm")).toBeUndefined();
    expect(byId(noSpan, "temp-anomaly")).toBeTruthy();
  });

  it("never ranks a day among the warmest or coolest 0 %", () => {
    const fc = makeForecast({ daily: [{ tempMax: 31 }] });
    const warm = computeInsights(fc, { models: MODELS, climate: { forecastMaxPercentile: 99.7, sinceYear: 1991 } });
    expect(byId(warm, "percentile-warm")!.values.top).toBe(1);
    const cold = computeInsights(fc, { models: MODELS, climate: { forecastMaxPercentile: 0.2, sinceYear: 1991 } });
    expect(byId(cold, "percentile-cold")!.values.bottom).toBe(1);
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
      climate: { dailyMeanMax: 26, forecastMaxPercentile: 95, sinceYear: 1991 },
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
  const PAGE_LANGS = ["en", ...SEO_LANGS];
  // One value per placeholder, in the shapes the engine emits: numbers (a decimal and a negative
  // among them), "HH:MM" clock times, a "YYYY-MM-DD" day and a bare year.
  const ALL = {
    delta: 4.2, feels: -12, temp: 31, min: 22, gust: 52, prob: 70, total: 2.4, spread: 0.8,
    top: 5, bottom: 10, time: "14:00", start: "09:00", end: "12:00", period: "2026-07-15", since: 1991,
  };

  it("carries native copy for every page language — en plus every SEO language", () => {
    expect([...INSIGHT_NATIVE_LANGS].sort()).toEqual([...PAGE_LANGS].sort());
    expect(INSIGHT_MESSAGE_KEYS).toHaveLength(19);
  });

  it("resolves every key in every page language, with no {placeholder} left over", () => {
    for (const lang of PAGE_LANGS) {
      for (const key of INSIGHT_MESSAGE_KEYS) {
        const copy = insightCopy(lang, key, ALL);
        expect(copy, `${lang} ${key}`).not.toBeNull();
        expect(`${copy!.title} ${copy!.body}`, `${lang} ${key}`).not.toMatch(/[{}]|undefined|NaN/);
        if (lang !== "en") {
          expect(copy!.body, `${lang} ${key} is still the English text`).not.toBe(insightCopy("en", key, ALL)!.body);
        }
      }
    }
  });

  it("keeps exactly the placeholders of the English template, field by field", () => {
    // A value that IS its placeholder text is neither a number nor a clock/date shape, so it
    // passes through untouched and the rendered copy is the template itself.
    const ident = Object.fromEntries(Object.keys(ALL).map((k) => [k, `{${k}}`]));
    const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of INSIGHT_MESSAGE_KEYS) {
      const en = insightCopy("en", key, ident)!;
      for (const lang of PAGE_LANGS) {
        const copy = insightCopy(lang, key, ident)!;
        expect(names(copy.title), `${lang} ${key} title`).toEqual(names(en.title));
        expect(names(copy.body), `${lang} ${key} body`).toEqual(names(en.body));
      }
    }
  });

  it("renders numbers, clock times and the calendar day the way the page does", () => {
    const anomaly = { delta: 4.2, temp: 31, period: "2026-07-15" };
    expect(insightCopy("en", "insight.tempAnomalyAbove", anomaly)!.body).toContain("4.2 °C above the long-term average for 15 July"); // British
    expect(insightCopy("de", "insight.tempAnomalyAbove", anomaly)!.body).toContain("4,2 °C über dem langjährigen Mittel für den 15. Juli");
    expect(insightCopy("de", "insight.windPeak", { time: "14:00", gust: 52 })!.title).toBe("Am windigsten gegen 14:00 Uhr");
    expect(insightCopy("fi", "insight.windPeak", { time: "14:00", gust: 52 })!.body).toContain("14.00"); // Finnish clock
    expect(insightCopy("sv", "insight.coldNight", { min: -12 })!.body).toContain("−12"); // the locale's minus sign
    expect(insightCopy("ar", "insight.windPeak", { time: "14:00", gust: 52 })!.body).toContain("52"); // Latin digits
    expect(insightCopy("en", "insight.feelsColder", { delta: 3, feels: -0, temp: 3 })!.body).not.toContain("-0");
  });

  it("keeps the no-break space in front of the percent sign where the language sets one", () => {
    const v = { time: "16:00", prob: 70, total: 2.4 };
    expect(insightCopy("de", "insight.rainOnset", v)!.body).toContain("70\u00a0%");
    expect(insightCopy("en", "insight.rainOnset", v)!.body).toContain("70% chance");
  });

  it("fixes what neither Intl nor a template can: the French 1er, the article before 01:00", () => {
    const anomaly = (period: string) => insightCopy("fr", "insight.tempAnomalyAbove", { temp: 18, delta: 3.1, period })!.body;
    expect(anomaly("2026-04-01")).toContain("1er avril");
    expect(anomaly("2026-04-02")).toContain("2 avril");
    for (const [lang, plural, singular] of [["es", "las", "la"], ["ca", "les", "la"], ["pt", "das", "da"]]) {
      const one = insightCopy(lang, "insight.windPeak", { time: "01:00", gust: 52 })!;
      expect(`${one.title} ${one.body}`, lang).not.toContain(`${plural} 01:00`);
      expect(`${one.title} ${one.body}`, lang).toContain(`${singular} 01:00`);
      const two = insightCopy(lang, "insight.windPeak", { time: "14:00", gust: 52 })!;
      expect(`${two.title} ${two.body}`, lang).toContain(`${plural} 14:00`);
    }
  });

  it("falls back to English, with English number formatting, for a language without copy", () => {
    const values = { delta: 4.2, feels: 24, temp: 20 };
    expect(insightCopy("xx", "insight.feelsWarmer", values)).toEqual(insightCopy("en", "insight.feelsWarmer", values));
  });

  it("returns null for an unknown key (never throws)", () => {
    expect(insightCopy("en", "insight.does-not-exist", {})).toBeNull();
  });

  it("leaves no unfilled {placeholders} in copy rendered from computed insights, in any language", () => {
    const fc = makeForecast({
      current: { apparentTemperature: 26 },
      daily: [{ tempMax: 31 }],
      tempSpread: 5,
      hourly: Array.from({ length: 24 }, (_, i) => hour(i, { windGusts: i === 2 ? 55 : 15 })),
    });
    const all = computeInsights(fc, {
      models: MODELS,
      yesterdayMax: 25,
      climate: { dailyMeanMax: 26, forecastMaxPercentile: 95, sinceYear: 1991 },
    });
    expect(all.length).toBeGreaterThanOrEqual(6);
    for (const lang of PAGE_LANGS) {
      for (const ins of all) {
        const copy = insightCopy(lang, ins.messageKey, ins.values)!;
        expect(copy.title + copy.body, `${lang} ${ins.messageKey}`).not.toMatch(/\{[a-z]+\}/i);
      }
    }
  });
});
