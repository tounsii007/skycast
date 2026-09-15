// Data-driven weather-insight engine — pure generators + selection. Each generator turns
// concrete forecast/climate DATA into at most one WeatherInsight, or null when the data
// doesn't warrant it (no fabrication, no false precision). buildWeatherInsights() runs all
// generators, then ranks, dedups per category and caps the visible set.
//
// Pure module: no React, no server-only import, no network. Values stay language-NEUTRAL:
// numbers pre-rounded, clock times as "HH:MM", calendar days as "YYYY-MM-DD". messages.ts
// renders all three in the page language, so never hand English prose into a value.

import type { Forecast, HourPoint } from "@/lib/types";
import { confidenceFromSpread } from "@/lib/forecast-confidence";
import type {
  WeatherInsight,
  InsightInput,
  SelectOptions,
  ClimatologyBaseline,
} from "./types";

const r0 = (n: number) => Math.round(n);
const r1 = (n: number) => Math.round(n * 10) / 10;
const hhmm = (iso: string) => (iso.length >= 16 ? iso.slice(11, 16) : iso);

/** Hourly points from "now" forward (max `n`). Falls back to the array head if none of
 *  the timestamps are >= current.time (e.g. a fixture with only past-labelled hours). */
function upcomingHours(fc: Forecast, n = 24): HourPoint[] {
  const now = fc.current.time;
  const ahead = fc.hourly.filter((h) => h.time >= now);
  return (ahead.length ? ahead : fc.hourly).slice(0, n);
}

// ─── generators ──────────────────────────────────────────────────────────────

/** Feels-like gap: apparent vs actual temperature ≥ 3 °C apart. */
function feelsLike(fc: Forecast, models: string[]): WeatherInsight | null {
  const gap = fc.current.apparentTemperature - fc.current.temperature;
  if (!Number.isFinite(gap) || Math.abs(gap) < 3) return null;
  const warmer = gap > 0;
  return {
    id: "feels-like",
    category: "comfort",
    priority: 55,
    confidence: "high",
    messageKey: warmer ? "insight.feelsWarmer" : "insight.feelsColder",
    values: { delta: Math.abs(r0(gap)), feels: r0(fc.current.apparentTemperature), temp: r0(fc.current.temperature) },
    sourceModels: models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Driest daytime window in the next 24 h (longest contiguous run of low rain chance). */
function driestWindow(fc: Forecast, models: string[]): WeatherInsight | null {
  const hours = upcomingHours(fc).filter((h) => h.isDay);
  if (hours.length < 3) return null;
  const dry = (h: HourPoint) => (h.precipitationProbability ?? 0) <= 20 && (h.precipitation ?? 0) < 0.2;
  if (hours.every(dry)) {
    return {
      id: "dry-all-day",
      category: "activity",
      priority: 50,
      confidence: "medium",
      messageKey: "insight.dryAllDay",
      values: {},
      sourceModels: models,
      sourceTimestamp: fc.current.time,
      visible: false,
    };
  }
  let best: HourPoint[] = [];
  let run: HourPoint[] = [];
  for (const h of hours) {
    if (dry(h)) {
      run.push(h);
      if (run.length > best.length) best = run;
    } else run = [];
  }
  if (best.length < 2) return null;
  const start = best[0].time;
  const end = best[best.length - 1].time;
  return {
    id: "driest-window",
    category: "activity",
    priority: 62,
    confidence: "medium",
    messageKey: "insight.driestWindow",
    values: { start: hhmm(start), end: hhmm(end), hours: best.length },
    sourceModels: models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Peak wind gust in the next 24 h — only when meaningfully strong (≥ 40 km/h). */
function windPeak(fc: Forecast, models: string[]): WeatherInsight | null {
  const hours = upcomingHours(fc);
  let peak: HourPoint | null = null;
  for (const h of hours) if (Number.isFinite(h.windGusts) && (!peak || h.windGusts > peak.windGusts)) peak = h;
  if (!peak || peak.windGusts < 40) return null;
  return {
    id: "wind-peak",
    category: "wind",
    priority: 58,
    confidence: "medium",
    messageKey: "insight.windPeak",
    values: { gust: r0(peak.windGusts), time: hhmm(peak.time) },
    sourceModels: models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Overnight comfort — only when notably warm (min ≥ 20 °C) or cold (min ≤ −10 °C). */
function nightComfort(fc: Forecast, models: string[]): WeatherInsight | null {
  const overnight = upcomingHours(fc, 18).filter((h) => !h.isDay);
  const src = overnight.length ? overnight.map((h) => h.temperature) : [fc.daily[0]?.tempMin ?? NaN];
  const min = Math.min(...src.filter(Number.isFinite));
  if (!Number.isFinite(min)) return null;
  // ja, zh, ko and vi write this threshold into the tropical-night title as a literal "20 °C"
  // (熱帯夜 / 열대야 are defined at 25 °C there, so the copy states the fact instead). Moving
  // the threshold means editing those four titles in messages.ts as well.
  if (min >= 20)
    return {
      id: "warm-night",
      category: "comfort",
      priority: 66,
      confidence: "high",
      messageKey: "insight.warmNight",
      values: { min: r0(min) },
      sourceModels: models,
      sourceTimestamp: fc.current.time,
      visible: false,
    };
  if (min <= -10)
    return {
      id: "cold-night",
      category: "comfort",
      priority: 66,
      confidence: "high",
      messageKey: "insight.coldNight",
      values: { min: r0(min) },
      sourceModels: models,
      sourceTimestamp: fc.current.time,
      visible: false,
    };
  return null;
}

/** Rain onset (dry now → rain later) or break (raining now → clears), plus expected total. */
function precipitation(fc: Forecast, models: string[]): WeatherInsight | null {
  const hours = upcomingHours(fc);
  if (hours.length < 3) return null;
  const total = r1(hours.reduce((s, h) => s + (h.precipitation ?? 0), 0));
  const rainingNow = (fc.current.precipitation ?? 0) > 0.1;
  const wet = (h: HourPoint) => (h.precipitationProbability ?? 0) >= 50 || (h.precipitation ?? 0) >= 0.2;

  if (!rainingNow) {
    const onset = hours.find(wet);
    if (!onset) return null;
    return {
      id: "rain-onset",
      category: "precipitation",
      priority: 70,
      confidence: "medium",
      messageKey: "insight.rainOnset",
      values: { time: hhmm(onset.time), prob: r0(onset.precipitationProbability ?? 0), total },
      sourceModels: models,
      sourceTimestamp: fc.current.time,
      visible: false,
    };
  }
  const dryHour = hours.find((h) => !wet(h));
  if (!dryHour) return null;
  return {
    id: "rain-break",
    category: "precipitation",
    priority: 68,
    confidence: "medium",
    messageKey: "insight.rainBreak",
    values: { time: hhmm(dryHour.time), total },
    sourceModels: models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Multi-model agreement from the blended temperature spread (the one model signal we
 *  surface today). Only when the spread is known (multi-model run). */
function modelConsensus(fc: Forecast, models: string[]): WeatherInsight | null {
  const level = confidenceFromSpread(fc.tempSpread);
  if (level === "unknown") return null;
  return {
    id: "model-consensus",
    category: "model-consensus",
    priority: level === "low" ? 60 : 44, // genuine disagreement is more newsworthy
    confidence: level === "low" ? "low" : "high",
    messageKey: `insight.consensus.${level}`,
    values: { spread: r1(fc.tempSpread ?? 0), models: models.length },
    sourceModels: models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Day comparison — today's forecast max vs yesterday's (needs history). */
function vsYesterday(fc: Forecast, input: InsightInput): WeatherInsight | null {
  const y = input.yesterdayMax;
  const todayMax = fc.daily[0]?.tempMax;
  if (y == null || !Number.isFinite(y) || todayMax == null || !Number.isFinite(todayMax)) return null;
  const delta = todayMax - y;
  if (Math.abs(delta) < 3) return null;
  return {
    id: "vs-yesterday",
    category: "temperature",
    priority: 64,
    confidence: "high",
    messageKey: delta > 0 ? "insight.vsYesterdayWarmer" : "insight.vsYesterdayCooler",
    values: { delta: Math.abs(r0(delta)) },
    sourceModels: input.models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Today's forecast date as "YYYY-MM-DD" (the calendar day a climate normal refers to), or
 *  null. It travels as data; the message layer renders it as day + month per language. */
function forecastDay(fc: Forecast): string | null {
  const d = fc.daily[0]?.date;
  return d && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : null;
}

/** Temperature anomaly vs the climatological normal (needs a baseline). */
function tempAnomaly(fc: Forecast, climate: ClimatologyBaseline, models: string[]): WeatherInsight | null {
  const todayMax = fc.daily[0]?.tempMax;
  const mean = climate.dailyMeanMax;
  const day = forecastDay(fc);
  if (todayMax == null || mean == null || !Number.isFinite(todayMax) || !Number.isFinite(mean) || !day) return null;
  const anomaly = todayMax - mean;
  if (Math.abs(anomaly) < 3) return null; // within normal variability → not an insight
  return {
    id: "temp-anomaly",
    category: "climate",
    priority: 80,
    confidence: "high",
    messageKey: anomaly > 0 ? "insight.tempAnomalyAbove" : "insight.tempAnomalyBelow",
    values: {
      delta: r1(Math.abs(anomaly)),
      temp: r0(todayMax),
      period: day,
    },
    sourceModels: models,
    sourceTimestamp: fc.current.time,
    visible: false,
  };
}

/** Percentile of today's forecast max vs the historical distribution (needs a baseline,
 *  including the first year of the record — the copy says what the rank is measured over). */
function percentile(fc: Forecast, climate: ClimatologyBaseline, models: string[]): WeatherInsight | null {
  const p = climate.forecastMaxPercentile;
  const since = climate.sinceYear;
  const day = forecastDay(fc);
  if (p == null || !Number.isFinite(p) || since == null || !Number.isInteger(since) || !day) return null;
  // Floor of 1: a percentile of 99.6 would otherwise round to "the warmest 0 %".
  if (p >= 90)
    return {
      id: "percentile-warm",
      category: "climate",
      priority: 78,
      confidence: "high",
      messageKey: "insight.percentileWarm",
      values: { top: Math.max(1, r0(100 - p)), period: day, since },
      sourceModels: models,
      sourceTimestamp: fc.current.time,
      visible: false,
    };
  if (p <= 10)
    return {
      id: "percentile-cold",
      category: "climate",
      priority: 78,
      confidence: "high",
      messageKey: "insight.percentileCold",
      values: { bottom: Math.max(1, r0(p)), period: day, since },
      sourceModels: models,
      sourceTimestamp: fc.current.time,
      visible: false,
    };
  return null;
}

// ─── orchestration ───────────────────────────────────────────────────────────

/** Compute every applicable insight (unranked, all visible:false). Order-independent. */
export function computeInsights(fc: Forecast, input: InsightInput): WeatherInsight[] {
  const m = input.models;
  const out: (WeatherInsight | null)[] = [
    input.climate ? tempAnomaly(fc, input.climate, m) : null,
    input.climate ? percentile(fc, input.climate, m) : null,
    vsYesterday(fc, input),
    precipitation(fc, m),
    nightComfort(fc, m),
    driestWindow(fc, m),
    windPeak(fc, m),
    feelsLike(fc, m),
    modelConsensus(fc, m),
  ];
  return out.filter((x): x is WeatherInsight => x != null);
}

/** Rank by priority, cap per category and overall, and flag the survivors visible. Returns
 *  the FULL list (visible flags set) so the provenance panel can still show what was
 *  computed; render only `.filter(i => i.visible)`. */
export function selectInsights(all: WeatherInsight[], opts: SelectOptions = {}): WeatherInsight[] {
  const maxVisible = opts.maxVisible ?? 5;
  const maxPerCategory = opts.maxPerCategory ?? 2;
  const ranked = [...all].sort((a, b) => b.priority - a.priority);
  const perCat = new Map<string, number>();
  let shown = 0;
  for (const ins of ranked) {
    if (shown >= maxVisible) break;
    const c = perCat.get(ins.category) ?? 0;
    if (c >= maxPerCategory) continue;
    ins.visible = true;
    perCat.set(ins.category, c + 1);
    shown++;
  }
  return ranked;
}

/** Convenience: compute + select in one call. */
export function buildWeatherInsights(fc: Forecast, input: InsightInput, opts?: SelectOptions): WeatherInsight[] {
  return selectInsights(computeInsights(fc, input), opts);
}
