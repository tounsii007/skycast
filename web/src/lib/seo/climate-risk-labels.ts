// Display metadata for the /climate-risk metrics — labels, sub-captions, value formatters,
// trend phrasing and the risk colour scale. Kept free of server-only imports so both the SSR
// page and any future client risk component share ONE source of truth. English is canonical
// (native translations are layered on later, like the rest of the app-view SEO copy).
import type { MetricKey, RiskMetric, RiskSense, TrendClass } from "@/lib/climate-projection";
import { trendMagnitude } from "@/lib/climate-projection";

export interface MetricMeta {
  label: string;
  sub: string;
  /** Format a value in the metric's own unit for display. */
  fmt: (n: number) => string;
}

const round = (n: number) => Math.round(n).toLocaleString("en-US");

export const METRIC_META: Record<MetricKey, MetricMeta> = {
  meanTemp: { label: "Annual mean temperature", sub: "yearly average", fmt: (n) => `${n.toFixed(1)}°C` },
  heat: { label: "Hot days", sub: "daily max ≥ 30 °C", fmt: (n) => `${round(n)} d` },
  tropicalNights: { label: "Tropical nights", sub: "daily min ≥ 20 °C", fmt: (n) => `${round(n)} d` },
  frost: { label: "Frost days", sub: "daily min < 0 °C", fmt: (n) => `${round(n)} d` },
  precip: { label: "Annual precipitation", sub: "total rainfall", fmt: (n) => `${round(n)} mm` },
  drought: { label: "Longest dry spell", sub: "consecutive days < 1 mm", fmt: (n) => `${round(n)} d` },
  heavyRain: { label: "Heavy-rain days", sub: "daily total ≥ 20 mm", fmt: (n) => `${round(n)} d` },
  cooling: { label: "Cooling demand", sub: "degree-days above 18 °C", fmt: (n) => `${round(n)}` },
  heating: { label: "Heating demand", sub: "degree-days below 18 °C", fmt: (n) => `${round(n)}` },
  growingSeason: { label: "Growing season", sub: "days above 5 °C", fmt: (n) => `${round(n)} d` },
  soilMoisture: { label: "Topsoil moisture", sub: "0–10 cm volumetric mean", fmt: (n) => n.toFixed(3) },
};

/** Short human phrase for a trend (of the quantity itself, direction + strength). */
export const TREND_PHRASE: Record<TrendClass, string> = {
  "very-strong-increase": "very strongly rising",
  "strong-increase": "strongly rising",
  increase: "rising",
  "slight-increase": "slightly rising",
  stable: "little change",
  "slight-decrease": "slightly falling",
  decrease: "falling",
  "strong-decrease": "strongly falling",
  "very-strong-decrease": "very strongly falling",
};

/** One-word intensity label used in compact summaries (e.g. the Tunis-style rundown). */
export const TREND_WORD: Record<TrendClass, string> = {
  "very-strong-increase": "very strongly increasing",
  "strong-increase": "strongly increasing",
  increase: "increasing",
  "slight-increase": "slightly increasing",
  stable: "stable",
  "slight-decrease": "slightly decreasing",
  decrease: "decreasing",
  "strong-decrease": "strongly decreasing",
  "very-strong-decrease": "very strongly decreasing",
};

/** Risk colour: adverse shifts warm from amber→red with strength; benign go green; neutral slate. */
export function riskColor(m: RiskMetric): string {
  const mag = trendMagnitude(m.trend);
  if (m.sense === "adverse") return ["#8a94a6", "#e6b450", "#f0883e", "#e2593d", "#d1332e"][mag];
  if (m.sense === "benign") return ["#8a94a6", "#7bc86c", "#5bb85b", "#3fa64a", "#2f9142"][mag];
  return "#7f8aa0"; // neutral
}

/** Accessible text badge classes for the three risk senses (glass chips). */
export function senseBadge(sense: RiskSense): { label: string; cls: string } {
  if (sense === "adverse") return { label: "Rising hazard", cls: "text-rose-300 bg-rose-500/15 ring-rose-400/25" };
  if (sense === "benign") return { label: "Easing", cls: "text-emerald-300 bg-emerald-500/15 ring-emerald-400/25" };
  return { label: "Shifting", cls: "text-slate-300 bg-slate-400/10 ring-slate-300/20" };
}
