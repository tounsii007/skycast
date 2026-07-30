import { cache } from "react";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS } from "@/lib/server/upstream";
import { buildDayHistory, type DayHistory, type RawDayArchive } from "@/lib/history-day";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const DAY_FIELDS = "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max,weather_code";

/**
 * ERA5 actuals for a single past date (+ a ±3-day mini strip for context) in a city. A past day's
 * weather is immutable, so this is cached for 30 days at the fetch layer — the rate-limited keyless
 * archive is essentially never re-pulled for the same (coord, date). React-cache shares the one
 * request between generateMetadata and the page. Returns null on any failure or missing day.
 */
export const getDayHistoryCached = cache(async (lat: number, lon: number, date: string): Promise<DayHistory | null> => {
  try {
    const target = new Date(`${date}T00:00:00Z`);
    const start = iso(new Date(target.getTime() - 3 * 86400_000));
    const end = iso(new Date(target.getTime() + 3 * 86400_000));
    const url = applyOpenMeteoKey(
      `${OM.archive}?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${end}&daily=${DAY_FIELDS}&timezone=auto`,
    );
    const res = await ssrFetch(url, { revalidate: 2592000, timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS });
    if (!res.ok) return null;
    const raw = (await res.json()) as RawDayArchive;
    return buildDayHistory(raw, date);
  } catch {
    return null;
  }
});
