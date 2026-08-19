// Truthful <lastmod> + <changefreq> per sitemap category. The old sitemap stamped every URL
// with "today" on each ISR rebuild, which tells Google that millions of structural pages are
// rewritten daily — a false freshness signal that erodes trust. This separates categories
// that legitimately change every day (they carry a live forecast) from structural pages that
// change only when we deploy new content. Pure module (no server-only import) — unit-tested.

export type ChangeFreq = "daily" | "weekly" | "monthly";

export interface CategorySitemapMeta {
  lastmod: string; // ISO date
  changefreq: ChangeFreq;
}

// Bump when the STRUCTURAL content of these page types materially changes (new copy, new
// JSON-LD, layout). This is the honest "last editorial change" date — NOT the request time.
//
// 2026-08-19: the previous value (2026-07-14) predated the site's own launch (06.08.2026), so
// every structural page claimed a last change from three weeks before it could be fetched, while
// the corpus had in fact been rewritten repeatedly since: the region label reached every per-city
// title (v1.20.35), the event hub gained its intro + FAQ (v1.20.46/47), 330 summit blurbs were
// restructured (v1.20.54), and the hreflang cluster of every secondary vertical changes with this
// commit. The epoch stays put until the next such change — that is what makes it a signal.
export const CONTENT_EPOCH = "2026-08-19";

// Categories whose pages embed a live forecast → genuinely fresh every day.
const FORECAST_DRIVEN = new Set([
  "cities", // /weather/<country>/<city>
  "core", // app views (hourly/map/severe/…) render live data
  "air-quality",
  "pollen",
  "variants", // tomorrow/weekend/14-days/hourly
  "airports",
]);

// Mostly-static structural pages → change on deploy, not daily.
const MONTHLY = new Set(["countries", "regions", "compare", "compare-picks", "events", "news", "weather-records"]);

const startOfUtcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();

/** Resolve the lastmod + changefreq for a sitemap category. `buildDate` is the current
 *  render time (used only for forecast-driven categories). */
export function categorySitemapMeta(category: string, buildDate: Date): CategorySitemapMeta {
  if (FORECAST_DRIVEN.has(category)) {
    return { lastmod: startOfUtcDay(buildDate), changefreq: "daily" };
  }
  if (MONTHLY.has(category)) {
    return { lastmod: `${CONTENT_EPOCH}T00:00:00.000Z`, changefreq: "monthly" };
  }
  // Everything else (climate, travel, ski, beach, best-time, maps, outdoor, faq, history,
  // best-weather, …): structural but updated a little more often → weekly.
  return { lastmod: `${CONTENT_EPOCH}T00:00:00.000Z`, changefreq: "weekly" };
}

/** Whether a category's pages carry live forecast data (freshness is real). */
export function isForecastDrivenCategory(category: string): boolean {
  return FORECAST_DRIVEN.has(category);
}
