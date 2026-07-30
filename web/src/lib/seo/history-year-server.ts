import { cache } from "react";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
import { ssrFetch, SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS } from "@/lib/server/upstream";
import { climateQuery, type ArchiveResponse } from "@/lib/climate-fields";
import { buildYearHistory, type YearHistory } from "@/lib/history-climatology";

const iso = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Past-12-months ERA5 recap for the weather-history page. ONE archive pull (~13 months of daily
 * max/min/mean/precip), revalidated DAILY at the fetch layer so the rate-limited keyless ERA5
 * archive is hit at most ~once/day per coordinate even though the route revalidates hourly for the
 * recent-daily section. Wrapped in React cache() so generateMetadata + the page share one request.
 * Returns null on any failure (the page keeps its recent-daily view + gates indexing).
 */
export const getYearHistoryCached = cache(async (lat: number, lon: number): Promise<YearHistory | null> => {
  try {
    const now = new Date();
    // ERA5 lags ~5 days; end there so we never request days the archive doesn't have yet.
    const end = new Date(now.getTime() - 5 * 86400_000);
    const start = new Date(Date.UTC(end.getUTCFullYear() - 1, end.getUTCMonth() - 1, 1)); // ~13 months back, month-aligned
    const url = applyOpenMeteoKey(
      `${OM.archive}?latitude=${lat}&longitude=${lon}&start_date=${iso(start)}&end_date=${iso(end)}${climateQuery("full")}&timezone=auto`,
    );
    const res = await ssrFetch(url, { revalidate: 86400, timeoutMs: SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS });
    if (!res.ok) return null;
    const archive = (await res.json()) as ArchiveResponse;
    return buildYearHistory(archive, now);
  } catch {
    return null;
  }
});
