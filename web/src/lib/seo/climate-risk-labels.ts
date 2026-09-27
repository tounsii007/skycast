// Non-localizable presentation for the /climate-risk metrics — risk colours, the warming-
// stripes palette, badge CSS classes, indicator grouping and locale-aware number formatting.
// All human-readable TEXT (labels, sub-captions, trend phrases, badge labels) lives in
// climate-risk-i18n.ts; this module holds only what does not change between languages.
import type { MetricKey, RiskMetric, RiskSense } from "@/lib/climate-projection";
import { fmtNum } from "@/lib/units";
import { trendMagnitude } from "@/lib/climate-projection";
import type { CrStrings } from "@/lib/seo/climate-risk-i18n";

/** Unit + decimal precision per indicator (units are international abbreviations). */
const METRIC_FMT: Record<MetricKey, { unit: string; decimals: number }> = {
  meanTemp: { unit: "°C", decimals: 1 },
  heat: { unit: "d", decimals: 0 },
  veryHot: { unit: "d", decimals: 0 },
  tropicalNights: { unit: "d", decimals: 0 },
  humidHeat: { unit: "d", decimals: 0 },
  frost: { unit: "d", decimals: 0 },
  precip: { unit: "mm", decimals: 0 },
  drought: { unit: "d", decimals: 0 },
  aridity: { unit: "mm", decimals: 0 },
  fireRisk: { unit: "d", decimals: 0 },
  heavyRain: { unit: "d", decimals: 0 },
  cooling: { unit: "", decimals: 0 },
  heating: { unit: "", decimals: 0 },
  growingSeason: { unit: "d", decimals: 0 },
  snow: { unit: "cm", decimals: 0 },
  soilMoisture: { unit: "", decimals: 3 },
};

/** Format an indicator value in the viewer's language (native digit grouping + decimals). */
export function fmtMetric(key: MetricKey, v: number, lang: string): string {
  const f = METRIC_FMT[key];
  // fmtNum statt toLocaleString(tag): der rohe Tag laesst ICU fuer ar/fa arabisch-indische
  // Ziffern waehlen, waehrend jede andere Zahl der Seite durch fmtNum lateinisch kommt.
  const n = fmtNum(v, lang || "en", { minimumFractionDigits: f.decimals, maximumFractionDigits: f.decimals, useGrouping: true });
  return f.unit ? `${n} ${f.unit}` : n;
}

/** Risk colour: adverse shifts warm from amber→red with strength; benign go green; neutral slate. */
export function riskColor(m: RiskMetric): string {
  const mag = trendMagnitude(m.trend);
  if (m.sense === "adverse") return ["#8a94a6", "#e6b450", "#f0883e", "#e2593d", "#d1332e"][mag];
  if (m.sense === "benign") return ["#8a94a6", "#7bc86c", "#5bb85b", "#3fa64a", "#2f9142"][mag];
  return "#7f8aa0"; // neutral
}

/** CSS ring/chip classes per risk sense (the label text comes from the i18n dict). */
export function senseBadgeClass(sense: RiskSense): string {
  if (sense === "adverse") return "text-rose-300 bg-rose-500/15 ring-rose-400/25";
  if (sense === "benign") return "text-emerald-300 bg-emerald-500/15 ring-emerald-400/25";
  return "text-slate-300 bg-slate-400/10 ring-slate-300/20";
}

/** Localized badge label for a risk sense. */
export function senseLabel(sense: RiskSense, t: CrStrings): string {
  if (sense === "adverse") return t.senseAdverse;
  if (sense === "benign") return t.senseBenign;
  return t.senseNeutral;
}

/**
 * Warming-stripes colour for a year's temperature anomaly (°C) versus the baseline mean —
 * the Ed-Hawkins palette: deep blue (cool) through near-white to deep red (hot). Anomalies are
 * clamped to a fixed span so a single hot outlier can't wash the whole band out.
 */
export function stripeColor(anomaly: number): string {
  const COOL = ["#08306b", "#2171b5", "#6baed6", "#c6dbef"]; // coldest → mild-cool
  const WARM = ["#fee0d2", "#fc9272", "#ef3b2c", "#a50f15"]; // mild-warm → hottest
  if (anomaly <= 0) {
    const t = Math.min(1, -anomaly / 2);
    return COOL[Math.min(COOL.length - 1, Math.round((1 - t) * (COOL.length - 1)))];
  }
  const t = Math.min(1, anomaly / 3);
  return WARM[Math.min(WARM.length - 1, Math.round(t * (WARM.length - 1)))];
}

/** Thematic grouping of the indicators (title comes from the i18n dict via `titleKey`). */
export const METRIC_GROUPS: { titleKey: "groupHeat" | "groupWater" | "groupFrost"; keys: MetricKey[] }[] = [
  { titleKey: "groupHeat", keys: ["heat", "veryHot", "tropicalNights", "humidHeat", "cooling", "heating"] },
  { titleKey: "groupWater", keys: ["drought", "aridity", "fireRisk", "soilMoisture", "precip", "heavyRain"] },
  { titleKey: "groupFrost", keys: ["frost", "snow", "growingSeason"] },
];
