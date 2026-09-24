// Langfristige Prognosen (/longrange) — the pure, unit-tested long-range core: a
// 16-day deterministic spine, an ensemble P10/P50/P90 confidence cone (to ~35
// days), per-day ensemble precip probability, a confidence/agreement score, and a
// rule-based narrative (the AI fallback). Communicates UNCERTAINTY honestly: a
// deterministic line only to its skill horizon, the cone where chaos dominates.
import { num } from "./weathervio-api";
import type { LrEnsembleResponse, LrForecastResponse } from "./longrange-fields";

/** Deterministic skill horizon (days): past it the spine is rendered de-emphasised. */
export const SKILL_HORIZON_DAY = 10;

/** Linear-interpolated quantile (type-7) of an ascending-sorted array. */
export function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * Math.max(0, Math.min(1, q));
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export interface Quantiles {
  p10: number;
  p50: number;
  p90: number;
}

/** Per-day {p10,p50,p90} over each day's ensemble member values. Days with no
 *  members are skipped (the caller decides the cone length). */
export function ensembleQuantiles(memberValuesPerDay: number[][]): Quantiles[] {
  return memberValuesPerDay.map((day) => {
    const s = [...day].filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
    return { p10: round1(quantile(s, 0.1)), p50: round1(quantile(s, 0.5)), p90: round1(quantile(s, 0.9)) };
  });
}

const round1 = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Cone width (K) = P90 − P10 — the literal confidence-band width. */
export const spreadK = (q: Quantiles): number => round1(q.p90 - q.p10);

/** Ab wann ein Tag als Regentag zaehlt (mm). Die uebliche Grenze fuer einen "nassen Tag"
 *  (WMO Rr1) - darunter sind es Spurenwerte, die niemandem den Tag verderben. */
export const WET_DAY_MM = 1;

/** Probability of a measurable-precip day = #members ≥ thr / N. */
export function ensembleProbPrecip(memberValuesPerDay: number[][], thr = 0.2): number[] {
  return memberValuesPerDay.map((day) => {
    const finite = day.filter((v) => Number.isFinite(v));
    if (!finite.length) return 0;
    return Math.round((finite.filter((v) => v >= thr).length / finite.length) * 100);
  });
}

/** Ensemble agreement 0..1 = 1 − clamp(spread / spreadRef, 0, 1). spreadRef≈12 K. */
export function confidenceScore(spread: number, spreadRef = 12): number {
  return Math.round((1 - clamp(spread / spreadRef, 0, 1)) * 100) / 100;
}

/* -------------------------------- the mapper ------------------------------- */

export interface LrDay {
  date: string;
  tmax: number;
  tmin: number;
  tmean: number;
  precipProb: number;
  weatherCode: number;
  beyondSkill: boolean; // past SKILL_HORIZON_DAY → render de-emphasised
}

export interface ConeDay {
  date: string;
  p10: number;
  p50: number;
  p90: number;
}

export interface Longrange {
  latitude: number;
  longitude: number;
  timezone: string;
  days: LrDay[]; // 16-day deterministic spine
  cone: ConeDay[]; // ensemble temperature cone (empty if the pull failed)
  precipProb: number[]; // ensemble probability of a wet day, parallel to cone
  skillHorizonDay: number;
  confidence: number; // 0..1 mean ensemble agreement over the cone
  meanSpreadK: number;
  members: number; // ensemble member count behind the cone (0 without an ensemble)
  trend16: number; // °C: recent-half − earlier-half of the 16-day mean temp
}

/** Collect every member series (control + …_memberNN) for a base variable.
 *  Missing samples are kept as NaN (NOT coerced to 0): ensemble members are
 *  ragged — they terminate at different leads, so a null tail must DROP out of
 *  the quantiles, not enter as a spurious 0 °C that drags P10 down and inflates
 *  the spread/confidence. The downstream Number.isFinite filters remove the NaNs. */
function memberSeries(daily: Record<string, unknown>, base: string): number[][] {
  const re = new RegExp(`^${base}($|_member\\d+$)`);
  const out: number[][] = [];
  for (const key of Object.keys(daily)) {
    if (re.test(key)) {
      out.push((daily[key] as Array<number | null>).map((v) => (v == null || !Number.isFinite(Number(v)) ? NaN : Number(v))));
    }
  }
  return out;
}

const half = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/**
 * Map the deterministic 16-day + (optional) 35-day ensemble payloads into the
 * typed long-range brief. The ensemble is tolerant of a model-dependent member
 * count (read dynamically) and ragged/null members; an absent ensemble degrades
 * to an empty cone (the view still shows the deterministic spine + a rule note).
 */
export function mapLongrange(forecastRaw: LrForecastResponse, ensembleRaw: LrEnsembleResponse | null): Longrange {
  const fd = (forecastRaw?.daily ?? { time: [] }) as LrForecastResponse["daily"];
  const fTimes = (fd.time as string[] | undefined) ?? [];
  const col = (k: string) => ((fd as unknown as Record<string, Array<number | null>>)[k] ?? []);
  const tmax = col("temperature_2m_max");
  const tmin = col("temperature_2m_min");
  const tmean = col("temperature_2m_mean");
  const pprob = col("precipitation_probability_max");
  const wcode = col("weather_code");

  const days: LrDay[] = fTimes.map((date, i) => {
    const mean = Number.isFinite(num(tmean[i])) && tmean[i] != null ? num(tmean[i]) : (num(tmax[i]) + num(tmin[i])) / 2;
    return {
      date: String(date),
      tmax: num(tmax[i]),
      tmin: num(tmin[i]),
      tmean: round1(mean),
      precipProb: num(pprob[i]),
      weatherCode: num(wcode[i]),
      beyondSkill: i >= SKILL_HORIZON_DAY,
    };
  });

  // 16-day trend = recent-half mean − earlier-half mean of the daily mean temp.
  const meanSeries = days.map((d) => d.tmean);
  const hp = Math.max(1, Math.floor(meanSeries.length / 2));
  const trend16 = round1(half(meanSeries.slice(meanSeries.length - hp)) - half(meanSeries.slice(0, hp)));

  // Ensemble cone (optional).
  let cone: ConeDay[] = [];
  let precipProb: number[] = [];
  let confidence = 0;
  let meanSpreadK = 0;
  let members = 0;
  if (ensembleRaw?.daily) {
    const ed = ensembleRaw.daily as Record<string, unknown>;
    const eTimes = (ed.time as string[] | undefined) ?? [];
    const maxM = memberSeries(ed, "temperature_2m_max");
    const minM = memberSeries(ed, "temperature_2m_min");
    const precM = memberSeries(ed, "precipitation_sum");
    if (maxM.length && eTimes.length) {
      const meanPerDay: number[][] = eTimes.map((_, d) =>
        maxM.map((s, m) => (s[d] + (minM[m]?.[d] ?? s[d])) / 2).filter((v) => Number.isFinite(v)),
      );
      // Members are ragged, and a whole model can end long before the requested window: icon_seamless
      // reported to day 7 of 35 (14.09.2026) and every later day came back empty. quantile() of
      // nothing is 0, so the cone drew a flat 0 °C line for four weeks, and those zero-width days
      // pulled the mean spread to 0 K and the confidence to "97 · high". The cone now ENDS at the
      // first day on which fewer than half the members (at least 3) still report.
      const need = Math.max(3, Math.ceil(maxM.length / 2));
      const cut = meanPerDay.findIndex((vals) => vals.length < need);
      const len = cut < 0 ? meanPerDay.length : cut;
      const q = ensembleQuantiles(meanPerDay.slice(0, len));
      cone = q.map((qq, d) => ({ date: String(eTimes[d]), p10: qq.p10, p50: qq.p50, p90: qq.p90 }));
      // WET_DAY_MM statt 0,2: bei 0,2 mm zaehlt jeder Lauf mit einem Spurenwert als "Regen".
      // Gemessen am 24.09.2026 in Marburg: alle 31 Laeufe lagen zwischen 0,7 und 1,3 mm, die
      // Ansicht schrieb also 100 % Regenwahrscheinlichkeit - eine Karte weiter oben stand fuer
      // denselben Tag 3 % aus dem deterministischen Lauf. Mit der ueblichen Regentagsgrenze
      // (1 mm) sind es 11 von 31, also 35 %, und die beiden Angaben widersprechen sich nicht
      // mehr auf den ersten Blick.
      precipProb = ensembleProbPrecip(precM.length ? eTimes.slice(0, len).map((_, d) => precM.map((s) => s[d])) : [], WET_DAY_MM);
      if (q.length) {
        members = maxM.length;
        meanSpreadK = round1(half(q.map(spreadK)));
        confidence = confidenceScore(meanSpreadK);
      }
    }
  }

  return {
    latitude: num(forecastRaw?.latitude),
    longitude: num(forecastRaw?.longitude),
    timezone: forecastRaw?.timezone ?? "UTC",
    days,
    cone,
    precipProb,
    skillHorizonDay: SKILL_HORIZON_DAY,
    confidence,
    meanSpreadK,
    members,
    trend16,
  };
}

/* ------------------------------ rule-based narrative ----------------------- */

export type ConfidenceBand = "high" | "mid" | "low";
export function confidenceBand(confidence: number): ConfidenceBand {
  return confidence >= 0.66 ? "high" : confidence >= 0.4 ? "mid" : "low";
}
export type TrendWord = "warming" | "cooling" | "steady";
export function trendWord(trend16: number): TrendWord {
  return trend16 >= 0.5 ? "warming" : trend16 <= -0.5 ? "cooling" : "steady";
}

/**
 * Keep whole sentences in the AI narrative: if the text doesn't already end on a
 * sentence terminator (the copilot route caps a no-tool answer at the small
 * intermediate budget, which a thinking model can overrun, leaving a dangling
 * fragment like "… Die deterministische"), trim back to the last terminator
 * followed by whitespace. Multi-script terminators (Latin/CJK/Arabic). Returns
 * the input unchanged if it has no usable boundary.
 */
export function trimToSentence(s: string): string {
  const t = s.trim();
  if (!t) return "";
  if (/[.!?。！？؟۔]["'”’)\]]?$/.test(t)) return t; // already complete
  const m = t.match(/^[\s\S]*[.!?。！？؟۔](?=\s)/);
  return m ? m[0].trim() : t;
}

/* -------------------------------- the loader ------------------------------- */

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`longrange_${res.status}`);
  return (await res.json()) as T;
}

/**
 * Load + map the long-range brief. The deterministic 16-day spine is REQUIRED;
 * the heavier ensemble pull is OPTIONAL — if it throttles/fails the view still
 * renders the spine with an empty cone (confidence/cone hidden).
 */
export async function getLongrange(lat: number, lon: number, signal?: AbortSignal): Promise<Longrange> {
  const [forecast, ensemble] = await Promise.all([
    fetchJson<LrForecastResponse>(`/api/longrange?lat=${lat}&lon=${lon}`, signal),
    fetchJson<LrEnsembleResponse>(`/api/longrange-ensemble?lat=${lat}&lon=${lon}`, signal).catch(() => null),
  ]);
  return mapLongrange(forecast, ensemble);
}
