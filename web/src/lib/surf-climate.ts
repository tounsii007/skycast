// Pure sea-surface-temperature climatology — average a multi-year daily SST series into the 12
// monthly means that tell a surfer what wetsuit each season needs. No server/DB imports, so it is
// shared by the fetch layer and unit tests.

export interface SstClimate {
  /** 12 monthly mean SSTs, °C, index 0 = January. */
  monthly: number[];
  /** Min / max across the year, for scaling and the warmest/coldest read. */
  minM: number;
  maxM: number;
  /** Warmest / coldest month (1–12). */
  warmMonth: number;
  coldMonth: number;
}

/**
 * Build a 12-month SST climatology from parallel daily `times` ("YYYY-MM-DD") and `vals` (°C, may be
 * null). Returns null unless every calendar month has at least one sample, so a partial/blank series
 * yields "no climatology" rather than a lopsided year.
 */
export function computeSstClimatology(times: string[], vals: Array<number | null>): SstClimate | null {
  const sum = new Array(12).fill(0);
  const cnt = new Array(12).fill(0);
  for (let i = 0; i < times.length; i++) {
    const v = vals[i];
    if (typeof v !== "number" || !Number.isFinite(v)) continue;
    const mo = Number(times[i].slice(5, 7));
    if (mo >= 1 && mo <= 12) { sum[mo - 1] += v; cnt[mo - 1]++; }
  }
  if (cnt.some((c) => c === 0)) return null;
  const monthly = sum.map((s, i) => Math.round((s / cnt[i]) * 10) / 10);
  const minM = Math.min(...monthly);
  const maxM = Math.max(...monthly);
  return { monthly, minM, maxM, warmMonth: monthly.indexOf(maxM) + 1, coldMonth: monthly.indexOf(minM) + 1 };
}
