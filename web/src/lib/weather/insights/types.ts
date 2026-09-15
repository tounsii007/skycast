// Data-driven weather-insight engine — types. An "insight" is a concrete, location- and
// data-specific observation ("the driest window is 08:00–11:00", "gusts peak near 52 km/h
// at 17:00", "3 °C above the July normal") derived purely from forecast/climate DATA, not
// a generic sentence. Every insight is traceable to the exact fields it used (provenance).
//
// This module is pure data + pure functions — no server-only import, no React — so it can
// be unit-tested and reused on server or client.

export type InsightCategory =
  | "temperature"
  | "precipitation"
  | "wind"
  | "comfort"
  | "climate"
  | "model-consensus"
  | "activity";

export type InsightConfidence = "high" | "medium" | "low";

export interface WeatherInsight {
  /** Stable id (also the dedup key within a category). */
  id: string;
  category: InsightCategory;
  /** Higher = more important; used for ordering + the visible cap. */
  priority: number;
  confidence: InsightConfidence;
  /** i18n key resolved by messages.ts into a { title, body } pair. */
  messageKey: string;
  /** Pre-formatted substitution values for the message template (Western digits, units
   *  already attached where needed) plus raw numbers for the provenance panel. */
  values: Record<string, string | number>;
  /** Which forecast models/providers backed this insight (provenance / E-E-A-T). */
  sourceModels: string[];
  /** Timestamp of the underlying data (ISO, from current.time). */
  sourceTimestamp: string;
  /** Set by the selector; false = computed but suppressed (cap / dedup / low value). */
  visible: boolean;
}

/** Optional climatology baseline for a place+date (enables anomaly / percentile insights).
 *  Absent by default → those insights simply don't render (no fabrication).
 *
 *  Numbers only, on purpose. The copy names the calendar day itself — today's forecast date,
 *  which the engine takes from the forecast and the message layer renders per language
 *  ("July 15", "15. Juli", "15 июля"). A free-text label such as "mid-July" / "since 1991"
 *  would land verbatim in 34 languages, and no single wording fits every grammar. */
export interface ClimatologyBaseline {
  /** Long-term mean daily MAX temperature (°C) for this location around today's date. */
  dailyMeanMax?: number;
  /** Percentile (0–100) that today's forecast max falls at vs the historical distribution
   *  for comparable days around today's date — precomputed by the caller from ERA5
   *  (lib/climate). */
  forecastMaxPercentile?: number;
  /** First year of the record that percentile is ranked against, e.g. 1991 — the copy reads
   *  "… since 1991". The percentile insight needs it; without it, it stays silent. */
  sinceYear?: number;
}

export interface InsightInput {
  /** Provider/model labels for provenance (e.g. ["ICON","GFS","ECMWF"] or ["Open-Meteo"]). */
  models: string[];
  /** Yesterday's max temperature (°C) if known — enables the day-comparison insight. */
  yesterdayMax?: number;
  /** Climatology baseline if known — enables anomaly + percentile insights. */
  climate?: ClimatologyBaseline;
}

export interface SelectOptions {
  /** Max visible insights overall (default 5). */
  maxVisible?: number;
  /** Max visible insights per category (default 2). */
  maxPerCategory?: number;
}
