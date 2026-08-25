// Central, CLIENT-SAFE metric model for the live weather-news ranking pages. Shared by the server
// view (WeatherNewsView / NewsDistribution — data fetch + SVG diagram) and the client table
// (NewsRanking), so the sort direction, value formatting, colour ramp and alarm threshold live in
// ONE place and can never drift between the fetch and the render. Adding a news topic that ranks a
// new metric is a data-only change: give it an entry here + a NEWS_DEFS row + copy.
import { tempColor, aqiBand, uvBand } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { pollenRank, RANK_COLOR } from "@/lib/seo/pollen-rank";

export type NewsMetric =
  | "heat" | "cold" | "wind" | "uv" | "aqi" | "pollen" | "dust" | "rain" | "snow" | "warmNight" | "feels" | "mugginess"
  | "sea" | "sun" | "fire" | "drought" | "windChill" | "frost" | "fog";

const round = (n: number) => Math.round(n);

// Per-metric colour ramps (each mirrors the ramp its dedicated view already uses, so a news bar
// reads the same as the map/gauge for that metric). tempColor covers BOTH heat and cold — its
// violet/blue cool end paints a −10 °C cold snap as cleanly as its red end paints a heatwave.
const windColor = (w: number) => (w >= 50 ? ACCENTS.bad : w >= 35 ? ACCENTS.warn : w >= 20 ? ACCENTS.mod : ACCENTS.teal);
const rainColor = (mm: number) => (mm >= 20 ? ACCENTS.bad : mm >= 10 ? ACCENTS.warn : mm >= 2 ? ACCENTS.info : ACCENTS.teal);
const snowColor = (cm: number) => (cm >= 30 ? "var(--color-extreme)" : cm >= 10 ? "var(--color-brand-2)" : cm >= 2 ? "var(--color-info)" : "var(--color-m-neutral)");
const dustColor = (pm: number) => (pm >= 100 ? ACCENTS.bad : pm >= 50 ? ACCENTS.warn : pm >= 25 ? ACCENTS.mod : ACCENTS.good);
// Sea-surface temperature (bathing water): warm end reads hot, cool end teal.
const seaColor = (t: number) => (t >= 26 ? ACCENTS.bad : t >= 22 ? ACCENTS.warn : t >= 18 ? ACCENTS.info : ACCENTS.teal);
// Sunshine hours (today): amber for long sun, teal for dull.
const sunColor = (h: number) => (h >= 12 ? ACCENTS.warn : h >= 9 ? ACCENTS.mod : h >= 5 ? ACCENTS.info : ACCENTS.teal);
// Fire-danger score: green → extreme red.
const fireColor = (v: number) => (v >= 30 ? "var(--color-extreme)" : v >= 20 ? ACCENTS.bad : v >= 10 ? ACCENTS.warn : v >= 5 ? ACCENTS.mod : ACCENTS.good);
// Dry spell (days since ≥1 mm rain, capped at the 10-day window): teal → deep red.
const droughtColor = (d: number) => (d >= 10 ? ACCENTS.bad : d >= 7 ? ACCENTS.warn : d >= 3 ? ACCENTS.mod : ACCENTS.teal);
// Visibility (metres): dense fog reads extreme, clear air reads good. Ranked ascending (foggiest first).
const fogColor = (m: number) => (m < 200 ? "var(--color-extreme)" : m < 1000 ? ACCENTS.bad : m < 4000 ? ACCENTS.warn : m < 10000 ? ACCENTS.mod : ACCENTS.good);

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
  heat: { dir: "desc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v >= 33 },
  cold: { dir: "asc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v <= -5 },
  wind: { dir: "desc", fmt: (v) => `${round(v)} km/h`, color: windColor, alarm: (v) => v >= 50 },
  uv: { dir: "desc", fmt: (v) => `UV ${round(v)}`, color: (v) => uvBand(v).color, alarm: (v) => v >= 8, banded: "uv" },
  aqi: { dir: "desc", fmt: (v) => `${round(v)}`, color: (v) => aqiBand(v).color, alarm: (v) => v >= 150, banded: "aqi" },
  pollen: { dir: "desc", fmt: (v) => `${round(v)}`, color: (v) => RANK_COLOR[pollenRank(v)], alarm: (v) => pollenRank(v) >= 4, banded: "pollen" },
  dust: { dir: "desc", fmt: (v) => `${round(v)} µg/m³`, color: dustColor, alarm: (v) => v >= 100 },
  rain: { dir: "desc", fmt: (v) => `${Math.round(v * 10) / 10} mm`, color: rainColor, alarm: (v) => v >= 20 },
  snow: { dir: "desc", fmt: (v) => `${round(v)} cm`, color: snowColor, alarm: () => false },
  // Heat sub-dimensions — all °C on the temperature ramp; each is its own searched topic.
  warmNight: { dir: "desc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v >= 20 }, // tropical night ≥ 20 °C
  feels: { dir: "desc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v >= 33 },
  mugginess: { dir: "desc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v >= 20 }, // dew point ≥ 20 °C = oppressive
  // New verticals (Beach / Solar / Fire / winter): each ranks its own live metric.
  sea: { dir: "desc", fmt: (v) => `${round(v)} °C`, color: seaColor, alarm: () => false }, // warmest bathing water
  sun: { dir: "desc", fmt: (v) => `${round(v)} h`, color: sunColor, alarm: () => false }, // sunniest (sunshine hours today)
  fire: { dir: "desc", fmt: (v) => `${round(v)}`, color: fireColor, alarm: (v) => v >= 30 }, // highest fire-danger score
  drought: { dir: "desc", fmt: (v) => `${round(v)} d`, color: droughtColor, alarm: (v) => v >= 10 }, // days since ≥1 mm rain
  windChill: { dir: "asc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v <= -15 }, // coldest wind-chill
  frost: { dir: "asc", fmt: (v) => `${round(v)} °C`, color: tempColor, alarm: (v) => v <= -10 }, // hardest overnight frost (tempMin)
  fog: { dir: "asc", fmt: (v) => `${Math.round(v / 100) / 10} km`, color: fogColor, alarm: (v) => v < 200 }, // lowest visibility (m) = foggiest
};

/** Representative value in the middle of each band → drives the legend chips for banded metrics.
 *  Labels/colours come from the SAME localized aqiBand/uvBand helpers the AQI & UV views use, so the
 *  news legend never drifts from those pages. Pollen has no localized band label helper, so its
 *  legend is a plain colour ramp (handled in the diagram). */
export const BAND_SAMPLES: Record<"aqi" | "uv", number[]> = {
  aqi: [25, 75, 125, 175, 250, 400],
  uv: [1, 4, 6, 9, 11],
};
