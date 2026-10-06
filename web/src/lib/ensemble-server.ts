import "server-only";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS } from "@/lib/server/upstream";

// Forecast-confidence weather for a coordinate, server-side and ISR-cached. Built on the Open-Meteo
// ENSEMBLE API: instead of one deterministic run, a whole ensemble of members (GEFS, gfs_seamless)
// is fetched, and the SPREAD across members measures how much the models agree — i.e. how reliable
// the forecast is. Narrow spread → high confidence; a fanned-out ensemble → low confidence. Rain
// probability falls straight out of member agreement (what share of members produce rain). One
// request; degrades gracefully when members are missing (falls back to the single control run).
//
// NOTE: ensemble-api has no customer-* host, so a commercial key does NOT lift its free-tier limit
// (applyOpenMeteoKey leaves it untouched). Kept light (2 vars, one model) and cached an hour.

/** GEFS ensemble: global, ~31 members, out to ~16 days — the right horizon for a confidence read. */
const MODEL = "gfs_seamless";
/** Wet-DAY threshold (mm): a member "rains" on a day if its total precip reaches this. */
const WET_DAY_MM = 1.0;

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v) : null);
const round1 = (v: number | null | undefined): number | null => (finite(v) ? Math.round(v * 10) / 10 : null);

/** Linear-interpolated percentile (0..100) of a numeric sample. Returns null if empty. */
function percentile(sorted: number[], p: number): number | null {
  if (!sorted.length) return null;
  if (sorted.length === 1) return sorted[0];
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export type ConfidenceLevel = "high" | "medium" | "low";

/** Confidence from the p10–p90 spread of the daily-high across members (°C). Tighter = surer. */
function confidenceFromSpread(spreadC: number | null): ConfidenceLevel | null {
  if (spreadC == null) return null;
  if (spreadC <= 2.5) return "high";
  if (spreadC <= 5) return "medium";
  return "low";
}

export interface EnsembleDay {
  date: string;
  /** Median across members of the day's max/min temperature (°C). */
  tHighMedian: number | null;
  tLowMedian: number | null;
  /** p10 / p90 of the day's MAX temperature across members — the uncertainty band on the high. */
  tHighP10: number | null;
  tHighP90: number | null;
  /** Width of that band (°C) — the headline uncertainty for the day. */
  tSpread: number | null;
  /** Share of members with a wet day (≥ WET_DAY_MM), 0..1 — the rain probability. */
  rainProb: number | null;
  /** Median across members of the day's total precipitation (mm). */
  rainMedianMm: number | null;
  confidence: ConfidenceLevel | null;
}

export interface EnsembleData {
  latitude: number;
  longitude: number;
  timezone: string;
  /** Number of ensemble members actually parsed (1 = control run only, no real spread). */
  memberCount: number;
  model: string;
  /** Mean temperature-spread over the near term (first 3 days), °C. */
  nearTermSpread: number | null;
  nearTermConfidence: ConfidenceLevel | null;
  days: EnsembleDay[];
}

/** Collect every hourly member series for a variable: keys `<var>` (control) + `<var>_memberNN`. */
function memberSeries(hourly: Record<string, unknown>, varName: string): number[][] {
  const out: number[][] = [];
  const base = hourly[varName];
  if (Array.isArray(base)) out.push(base.map((x) => (finite(x) ? x : NaN)));
  const re = new RegExp(`^${varName}_member\\d+$`);
  for (const key of Object.keys(hourly)) {
    if (re.test(key) && Array.isArray(hourly[key])) {
      out.push((hourly[key] as unknown[]).map((x) => (finite(x) ? x : NaN)));
    }
  }
  return out;
}

export async function getEnsembleDirect(lat: number, lon: number, revalidate = 3600): Promise<EnsembleData> {
  const url = applyOpenMeteoKey(
    `${OM.ensemble}?latitude=${lat}&longitude=${lon}` +
      `&hourly=temperature_2m,precipitation&models=${MODEL}` +
      `&timezone=auto&forecast_days=14`,
  );
  // Einzige Quelle dieser Seite, und zusaetzlich hinter dem Vierer-Semaphor des api, das sechs
  // Sekunden auf einen Platz wartet (HEAVY_GATE). Mit 4,5 s gab der Aufrufer auf, bevor der api
  // ueberhaupt entschieden hatte. Siehe SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS.
  const res = await ssrFetch(url, { revalidate, timeoutMs: SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS });
  if (!res.ok) throw new Error(`ensemble_${res.status}`);
  const d = (await res.json()) as { timezone?: string; hourly?: Record<string, unknown> };
  const h = d.hourly ?? {};
  const times = Array.isArray(h.time) ? (h.time as string[]) : [];

  const tempMembers = memberSeries(h, "temperature_2m");
  const precipMembers = memberSeries(h, "precipitation");
  const memberCount = Math.max(tempMembers.length, precipMembers.length);

  // Group hourly indices by local date.
  const byDate = new Map<string, number[]>();
  for (let i = 0; i < times.length; i++) {
    const day = times[i].slice(0, 10);
    (byDate.get(day) ?? byDate.set(day, []).get(day)!).push(i);
  }

  const days: EnsembleDay[] = [];
  for (const [date, idx] of byDate) {
    if (idx.length < 12) continue; // skip partial edge days
    // Per-member daily max/min temperature and precip sum.
    const memberHighs: number[] = [];
    const memberLows: number[] = [];
    for (const series of tempMembers) {
      let hi = -Infinity;
      let lo = Infinity;
      let seen = false;
      for (const i of idx) {
        const v = series[i];
        if (finite(v)) {
          if (v > hi) hi = v;
          if (v < lo) lo = v;
          seen = true;
        }
      }
      if (seen) {
        memberHighs.push(hi);
        memberLows.push(lo);
      }
    }
    let wetMembers = 0;
    let totalPrecipMembers = 0;
    const memberSums: number[] = [];
    for (const series of precipMembers) {
      let sum = 0;
      let anyHour = false;
      for (const i of idx) {
        const v = series[i];
        if (finite(v)) {
          sum += Math.max(0, v);
          anyHour = true;
        }
      }
      if (!anyHour) continue; // this member has no data for the day
      totalPrecipMembers++;
      memberSums.push(sum);
      if (sum >= WET_DAY_MM) wetMembers++;
    }

    const highsSorted = memberHighs.slice().sort((a, b) => a - b);
    const lowsSorted = memberLows.slice().sort((a, b) => a - b);
    const sumsSorted = memberSums.slice().sort((a, b) => a - b);
    const tHighMedian = round1(percentile(highsSorted, 50));
    const tLowMedian = round1(percentile(lowsSorted, 50));
    const tHighP10 = round1(percentile(highsSorted, 10));
    const tHighP90 = round1(percentile(highsSorted, 90));
    const tSpread = tHighP10 != null && tHighP90 != null ? round1(tHighP90 - tHighP10) : null;
    const rainProb = totalPrecipMembers > 0 ? Math.round((wetMembers / totalPrecipMembers) * 100) / 100 : null;
    const rainMedianMm = round1(percentile(sumsSorted, 50));

    days.push({
      date,
      tHighMedian,
      tLowMedian,
      tHighP10,
      tHighP90,
      tSpread,
      rainProb,
      rainMedianMm,
      confidence: confidenceFromSpread(tSpread),
    });
  }

  const near = days.slice(0, 3).map((x) => x.tSpread).filter(finite) as number[];
  const nearTermSpread = near.length ? round1(near.reduce((a, b) => a + b, 0) / near.length) : null;

  return {
    latitude: lat,
    longitude: lon,
    timezone: d.timezone || "UTC",
    memberCount,
    model: MODEL,
    nearTermSpread,
    nearTermConfidence: confidenceFromSpread(nearTermSpread),
    days,
  };
}
