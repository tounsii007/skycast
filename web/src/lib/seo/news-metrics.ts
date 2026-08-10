// Central, CLIENT-SAFE metric model for the live weather-news ranking pages. Shared by the server
// view (WeatherNewsView / NewsDistribution — data fetch + SVG diagram) and the client table
// (NewsRanking), so the sort direction, value formatting, colour ramp and alarm threshold live in
// ONE place and can never drift between the fetch and the render. Adding a news topic that ranks a
// new metric is a data-only change: give it an entry here + a NEWS_DEFS row + copy.
import { tempColor, aqiBand, uvBand } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { pollenRank, RANK_COLOR } from "@/lib/seo/pollen-rank";

export type NewsMetric = "heat" | "cold" | "wind" | "uv" | "aqi" | "pollen" | "dust" | "rain" | "snow" | "warmNight" | "feels" | "mugginess";

const round = (n: number) => Math.round(n);

// Per-metric colour ramps (each mirrors the ramp its dedicated view already uses, so a news bar
// reads the same as the map/gauge for that metric). tempColor covers BOTH heat and cold — its
// violet/blue cool end paints a −10 °C cold snap as cleanly as its red end paints a heatwave.
const windColor = (w: number) => (w >= 50 ? ACCENTS.bad : w >= 35 ? ACCENTS.warn : w >= 20 ? ACCENTS.mod : ACCENTS.teal);
const rainColor = (mm: number) => (mm >= 20 ? ACCENTS.bad : mm >= 10 ? ACCENTS.warn : mm >= 2 ? ACCENTS.info : ACCENTS.teal);
const snowColor = (cm: number) => (cm >= 30 ? "var(--color-extreme)" : cm >= 10 ? "var(--color-brand-2)" : cm >= 2 ? "var(--color-info)" : "var(--color-m-neutral)");
const dustColor = (pm: number) => (pm >= 100 ? ACCENTS.bad : pm >= 50 ? ACCENTS.warn : pm >= 25 ? ACCENTS.mod : ACCENTS.good);

export interface MetricCfg {
  /** Ranking direction: coldest-first for a cold snap, biggest-first for everything else. */
  dir: "asc" | "desc";
  /** Value + unit as shown in the lead column (Latin digits app-wide, so no formatter needed). */
  fmt: (v: number) => string;
  /** Bar / dot colour for a value (theme-aware var() where the ramp is token-backed). */
  color: (v: number) => string;
  /** Extreme value → the red, blinking alarm (only where an extreme is meaningful). */
  alarm: (v: number) => boolean;
  /** Metrics that carry a localized qualitative band (drives the legend chips). */
  banded?: "aqi" | "uv" | "pollen";
}

export const METRIC_CFG: Record<NewsMetric, MetricCfg> = {
  heat: { dir: "desc", fmt: (v) => `${round(v)}°C`, color: tempColor, alarm: (v) => v >= 33 },
  cold: { dir: "asc", fmt: (v) => `${round(v)}°C`, color: tempColor, alarm: (v) => v <= -5 },
  wind: { dir: "desc", fmt: (v) => `${round(v)} km/h`, color: windColor, alarm: (v) => v >= 50 },
  uv: { dir: "desc", fmt: (v) => `UV ${round(v)}`, color: (v) => uvBand(v).color, alarm: (v) => v >= 8, banded: "uv" },
  aqi: { dir: "desc", fmt: (v) => `${round(v)}`, color: (v) => aqiBand(v).color, alarm: (v) => v >= 150, banded: "aqi" },
  pollen: { dir: "desc", fmt: (v) => `${round(v)}`, color: (v) => RANK_COLOR[pollenRank(v)], alarm: (v) => pollenRank(v) >= 4, banded: "pollen" },
  dust: { dir: "desc", fmt: (v) => `${round(v)} µg/m³`, color: dustColor, alarm: (v) => v >= 100 },
  rain: { dir: "desc", fmt: (v) => `${Math.round(v * 10) / 10} mm`, color: rainColor, alarm: (v) => v >= 20 },
  snow: { dir: "desc", fmt: (v) => `${round(v)} cm`, color: snowColor, alarm: () => false },
  // Heat sub-dimensions — all °C on the temperature ramp; each is its own searched topic.
  warmNight: { dir: "desc", fmt: (v) => `${round(v)}°C`, color: tempColor, alarm: (v) => v >= 20 }, // tropical night ≥ 20 °C
  feels: { dir: "desc", fmt: (v) => `${round(v)}°C`, color: tempColor, alarm: (v) => v >= 33 },
  mugginess: { dir: "desc", fmt: (v) => `${round(v)}°C`, color: tempColor, alarm: (v) => v >= 20 }, // dew point ≥ 20 °C = oppressive
};

/** Representative value in the middle of each band → drives the legend chips for banded metrics.
 *  Labels/colours come from the SAME localized aqiBand/uvBand helpers the AQI & UV views use, so the
 *  news legend never drifts from those pages. Pollen has no localized band label helper, so its
 *  legend is a plain colour ramp (handled in the diagram). */
export const BAND_SAMPLES: Record<"aqi" | "uv", number[]> = {
  aqi: [25, 75, 125, 175, 250, 400],
  uv: [1, 4, 6, 9, 11],
};
