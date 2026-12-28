// Pure, testable helpers that turn the raw hourly pollen forecast into the "decision support"
// insights the modernized /pollen page renders as text: the peak-load window (and which allergen
// drives it), the calmest daytime window ("best time outdoors"), and a rain-relief lookup from
// the weather forecast. Kept side-effect-free and framework-free so it can be unit-tested and so
// the page can render every derived sentence server-side in the route language.
import { pollenRank } from "./pollen-rank";
import type { PollenPoint } from "@/lib/forecast-server";

export const POLLEN_TYPES = ["grass", "birch", "mugwort", "ragweed", "olive", "alder"] as const;
export type PollenType = (typeof POLLEN_TYPES)[number];

/** One hour reduced to its total grain load, peak risk rank, and the allergen driving it. */
export interface HourLoad {
  t: string; // ISO local hour "…T14:00"
  total: number;
  rank: number; // 0–4 peak allergen rank this hour
  topKey: PollenType; // strongest allergen this hour
  topVal: number;
}

/** Reduce the per-allergen hourly rows to per-hour loads. */
export function hourLoads(hours: PollenPoint[]): HourLoad[] {
  return hours.map((h) => {
    let total = 0;
    let rank = 0;
    let topKey: PollenType = POLLEN_TYPES[0];
    let topVal = -1;
    for (const k of POLLEN_TYPES) {
      const v = h[k] ?? 0;
      total += v;
      rank = Math.max(rank, pollenRank(v));
      if (v > topVal) {
        topVal = v;
        topKey = k;
      }
    }
    return { t: h.key, total, rank, topKey, topVal };
  });
}

/** A contiguous span of hours, given by its first and last ISO hour (both inclusive). */
export interface PollenWindow {
  from: string;
  to: string;
}

export interface PollenInsights {
  /** The high-load window today + the allergen driving the peak. Null when nothing is flying. */
  peak: (PollenWindow & { topKey: PollenType }) | null;
  /** The calmest DAYTIME window — "best time outdoors". Null when every hour is already calm
   *  (caller shows an "low all day" message) or there is no daytime data. */
  low: PollenWindow | null;
  /** True when every available hour is rank ≤ Low — the whole day is calm. */
  allLow: boolean;
}

const hourOf = (iso: string): number => Number(iso.slice(11, 13));

/** Derive the peak + calm windows from the hourly loads. Daytime is treated as 06:00–21:00 local
 *  (the hours a reader would actually be outside); the calm window is restricted to it. */
export function pollenInsights(loads: HourLoad[]): PollenInsights {
  if (loads.length === 0) return { peak: null, low: null, allLow: false };

  const anyActive = loads.some((l) => l.rank >= 2); // a real peak needs at least "moderate"
  const allLow = loads.every((l) => l.rank <= 1);

  // ── Peak window: expand around the highest-total hour while still ≥ 55% of the peak. ──
  let peak: PollenInsights["peak"] = null;
  if (anyActive) {
    let pi = 0;
    for (let i = 1; i < loads.length; i++) if (loads[i].total > loads[pi].total) pi = i;
    const peakTotal = loads[pi].total;
    const cut = peakTotal * 0.55;
    let s = pi;
    let e = pi;
    while (s - 1 >= 0 && loads[s - 1].total >= cut) s--;
    while (e + 1 < loads.length && loads[e + 1].total >= cut) e++;
    peak = { from: loads[s].t, to: loads[e].t, topKey: loads[pi].topKey };
  }

  // ── Calm daytime window: expand around the lowest-total daytime hour. ──
  let low: PollenWindow | null = null;
  const day = loads.filter((l) => hourOf(l.t) >= 6 && hourOf(l.t) <= 21);
  if (day.length > 0) {
    let li = 0;
    for (let i = 1; i < day.length; i++) if (day[i].total < day[li].total) li = i;
    const minTotal = day[li].total;
    const cap = Math.max(1, minTotal * 1.5);
    let s = li;
    let e = li;
    while (s - 1 >= 0 && day[s - 1].total <= cap) s--;
    while (e + 1 < day.length && day[e + 1].total <= cap) e++;
    // Only worth showing when it is genuinely calmer than the peak (otherwise it is noise).
    if (!allLow) low = { from: day[s].t, to: day[e].t };
  }

  return { peak, low, allLow };
}

/** One hour of weather with the fields rain-relief needs. */
export interface RainHour {
  time: string; // ISO local hour
  precipitation: number; // mm
  precipitationProbability: number | null; // %
}

/** The first upcoming hour (at/after `fromIso`) where meaningful rain is expected — the point at
 *  which pollen is likely washed out of the air. Returns its ISO hour, or null if none in range.
 *  "Meaningful" = ≥0.3 mm or ≥60% probability, so a 5% drizzle chance is not sold as relief.
 *
 *  `untilIso` begrenzt die Suche (einschliesslich). OHNE Grenze durchsuchte sie den GANZEN
 *  Wetterlauf: in Bukarest stand am 23.09.2026 „Regenentlastung ab 10:00" auf der Seite — der
 *  Treffer lag am 1. Oktober, acht Tage spaeter. Eine Uhrzeit ohne Datum darf nur aus einem
 *  Fenster kommen, in dem sie eindeutig ist; jenseits davon ist die ehrliche Antwort „nicht in
 *  Sicht". */
export function firstRainRelief(hours: RainHour[], fromIso: string, untilIso?: string): string | null {
  for (const h of hours) {
    if (h.time < fromIso) continue;
    if (untilIso && h.time > untilIso) return null;
    if ((h.precipitation ?? 0) >= 0.3 || (h.precipitationProbability ?? 0) >= 60) return h.time;
  }
  return null;
}
