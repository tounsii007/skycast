// Pure helpers for the date-specific weather-history page (/weather-history/<city>/<YYYY-MM-DD>) —
// "what was the weather in {city} on {date}". Parsing + one-day extraction are kept pure so they
// unit-test without a network, and the indexable-window decision (the thin-content guard) is a
// single deterministic function fed the clock via `refDate`.

export interface DayHistory {
  date: string;
  max: number;
  min: number;
  mean: number;
  precip: number;
  wind: number;
  code: number | null;
  /** Surrounding days (a mini week strip), chronological. */
  strip: Array<{ date: string; max: number; min: number; precip: number }>;
}

/** Minimal shape of the archive pull for a date window (fields we request). */
export interface RawDayArchive {
  daily?: {
    time?: string[];
    temperature_2m_max?: (number | null)[];
    temperature_2m_min?: (number | null)[];
    temperature_2m_mean?: (number | null)[];
    precipitation_sum?: (number | null)[];
    wind_speed_10m_max?: (number | null)[];
    weather_code?: (number | null)[];
  };
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const num = (x: number | null | undefined): number => (x == null ? NaN : Number(x));

/** Is `seg` a syntactically valid ISO calendar date (real month/day)? */
export function isIsoDate(seg: string): boolean {
  if (!ISO_RE.test(seg)) return false;
  const d = new Date(`${seg}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === seg;
}

export type DateStatus =
  | { kind: "invalid" } // not a real date, or in the future / before ERA5
  | { kind: "tooRecent" } // within the ERA5 latency window (no archive yet)
  | { kind: "ok"; indexable: boolean }; // renderable; indexable only inside the recent window

/**
 * Classify a history date. Future dates and pre-1940 (before ERA5) are invalid; the most recent
 * ~5 days have no archive yet (tooRecent → the recent-daily view covers them). Otherwise ok, and
 * INDEXABLE only within the last `indexWindowDays` (default 730) so we never let an unbounded
 * city×date matrix flood the index — older-but-valid dates still render, just noindex.
 */
export function classifyHistoryDate(seg: string, refDate: Date = new Date(), indexWindowDays = 730): DateStatus {
  if (!isIsoDate(seg)) return { kind: "invalid" };
  const d = new Date(`${seg}T00:00:00Z`).getTime();
  const now = refDate.getTime();
  const ERA5_START = Date.UTC(1940, 0, 1);
  if (d < ERA5_START) return { kind: "invalid" };
  const daysAgo = (now - d) / 86400_000;
  if (daysAgo < 0) return { kind: "invalid" }; // future
  if (daysAgo < 5) return { kind: "tooRecent" };
  return { kind: "ok", indexable: daysAgo <= indexWindowDays };
}

/** Extract the target day (+ a mini strip of the whole window) from a date-window archive pull. */
export function buildDayHistory(raw: RawDayArchive | null, targetDate: string): DayHistory | null {
  const time = raw?.daily?.time;
  if (!raw || !Array.isArray(time) || time.length === 0) return null;
  const dy = raw.daily!;
  const strip: DayHistory["strip"] = [];
  let hit: DayHistory | null = null;
  for (let i = 0; i < time.length; i++) {
    const mx = num(dy.temperature_2m_max?.[i]);
    const mn = num(dy.temperature_2m_min?.[i]);
    if (!Number.isFinite(mx) && !Number.isFinite(mn)) continue;
    const p = Number.isFinite(num(dy.precipitation_sum?.[i])) ? num(dy.precipitation_sum?.[i]) : 0;
    strip.push({ date: time[i], max: mx, min: mn, precip: p });
    if (time[i] === targetDate) {
      const mnn = num(dy.temperature_2m_mean?.[i]);
      const w = num(dy.wind_speed_10m_max?.[i]);
      const c = num(dy.weather_code?.[i]);
      hit = {
        date: targetDate,
        max: mx,
        min: mn,
        mean: Number.isFinite(mnn) ? mnn : (mx + mn) / 2,
        precip: p,
        wind: Number.isFinite(w) ? w : NaN,
        code: Number.isFinite(c) ? c : null,
        strip: [],
      };
    }
  }
  if (!hit) return null;
  hit.strip = strip;
  return hit;
}
