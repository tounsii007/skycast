// Pure aggregation of ERA5 daily archive rows into a PAST-12-MONTHS recap for the weather-history
// page — the ACTUAL month-by-month weather (what really happened), distinct from /climate which
// gives the 10-year NORMALS (what's typical). Kept pure + deterministic (all clock input via
// `refDate`) so it unit-tests without a network or a real Date.
import type { ArchiveResponse } from "@/lib/climate-fields";

export interface HistoryMonth {
  ym: string; // "2025-07"
  year: number;
  month: number; // 1–12
  label: string; // "Jul 2025"
  avgMax: number; // °C, mean of daily max
  avgMin: number; // °C, mean of daily min
  totalPrecip: number; // mm, sum
  nDays: number;
}
export interface HistoryRecordDay {
  date: string; // ISO
  value: number;
}
export interface YearHistory {
  months: HistoryMonth[]; // up to 12, chronological (oldest → newest)
  avgMax: number;
  avgMin: number;
  meanTemp: number;
  totalPrecip: number;
  warmest: HistoryRecordDay | null; // by daily max
  coldest: HistoryRecordDay | null; // by daily min
  wettest: HistoryRecordDay | null; // by daily precip
  from: string; // first covered date
  to: string; // last covered date
  nDays: number;
}

const num = (x: number | null | undefined): number => (x == null ? NaN : Number(x));
const round1 = (n: number) => Math.round(n * 10) / 10;
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const monthLabel = (year: number, month: number) =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" });

/**
 * Build the last-12-months recap from an ERA5 archive pull. `refDate` fixes the "now" so the
 * window and month bucketing are deterministic. Returns null when there is too little usable data
 * to justify an indexable page (< 2 months or < 45 valid days).
 */
export function buildYearHistory(archive: ArchiveResponse | null, refDate: Date = new Date()): YearHistory | null {
  const time = archive?.daily?.time;
  if (!archive || !Array.isArray(time) || time.length === 0) return null;
  const maxA = archive.daily.temperature_2m_max ?? [];
  const minA = archive.daily.temperature_2m_min ?? [];
  const meanA = archive.daily.temperature_2m_mean ?? [];
  const pA = archive.daily.precipitation_sum ?? [];

  type Row = { date: string; max: number; min: number; mean: number; precip: number };
  const rows: Row[] = [];
  for (let i = 0; i < time.length; i++) {
    const mx = num(maxA[i]);
    const mn = num(minA[i]);
    if (!Number.isFinite(mx) && !Number.isFinite(mn)) continue; // drop no-data days
    const mnn = num(meanA[i]);
    rows.push({
      date: time[i],
      max: mx,
      min: mn,
      mean: Number.isFinite(mnn) ? mnn : (mx + mn) / 2,
      precip: Number.isFinite(num(pA[i])) ? num(pA[i]) : 0,
    });
  }
  if (rows.length < 45) return null;

  // Keep only the 12 calendar months ending with the last COMPLETE month before refDate, so the
  // newest bucket is never a partial in-progress month (which would read as an anomalous dip).
  const lastComplete = new Date(Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), 1)); // 1st of current month
  const windowStart = new Date(Date.UTC(lastComplete.getUTCFullYear(), lastComplete.getUTCMonth() - 12, 1));
  const inWindow = rows.filter((r) => {
    const d = new Date(`${r.date}T00:00:00Z`);
    return d >= windowStart && d < lastComplete;
  });
  const use = inWindow.length >= 45 ? inWindow : rows; // fall back to whatever we have if the window is thin

  // Monthly buckets.
  const buckets = new Map<string, Row[]>();
  for (const r of use) {
    const ym = r.date.slice(0, 7); // YYYY-MM
    (buckets.get(ym) ?? buckets.set(ym, []).get(ym)!).push(r);
  }
  const months: HistoryMonth[] = [...buckets.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([ym, rs]) => {
      const [y, m] = ym.split("-").map(Number);
      return {
        ym,
        year: y,
        month: m,
        label: monthLabel(y, m),
        avgMax: round1(mean(rs.map((r) => r.max).filter(Number.isFinite))),
        avgMin: round1(mean(rs.map((r) => r.min).filter(Number.isFinite))),
        totalPrecip: round1(rs.reduce((a, r) => a + (Number.isFinite(r.precip) ? r.precip : 0), 0)),
        nDays: rs.length,
      };
    })
    .slice(-12);
  if (months.length < 2) return null;

  // Records + overall aggregates over the used window.
  let warmest: HistoryRecordDay | null = null;
  let coldest: HistoryRecordDay | null = null;
  let wettest: HistoryRecordDay | null = null;
  for (const r of use) {
    if (Number.isFinite(r.max) && (!warmest || r.max > warmest.value)) warmest = { date: r.date, value: round1(r.max) };
    if (Number.isFinite(r.min) && (!coldest || r.min < coldest.value)) coldest = { date: r.date, value: round1(r.min) };
    if (Number.isFinite(r.precip) && (!wettest || r.precip > wettest.value)) wettest = { date: r.date, value: round1(r.precip) };
  }
  const sorted = [...use].sort((a, b) => (a.date < b.date ? -1 : 1));

  return {
    months,
    avgMax: round1(mean(use.map((r) => r.max).filter(Number.isFinite))),
    avgMin: round1(mean(use.map((r) => r.min).filter(Number.isFinite))),
    meanTemp: round1(mean(use.map((r) => r.mean).filter(Number.isFinite))),
    totalPrecip: round1(use.reduce((a, r) => a + (Number.isFinite(r.precip) ? r.precip : 0), 0)),
    warmest,
    coldest,
    wettest,
    from: sorted[0].date,
    to: sorted[sorted.length - 1].date,
    nDays: use.length,
  };
}
