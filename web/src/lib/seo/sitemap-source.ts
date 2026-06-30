import "server-only";
// Shared source of truth for the split sitemap. Both the metadata route
// (app/sitemap.ts, which emits /sitemap/<id>.xml) and the sitemap INDEX route
// (app/sitemap.xml/route.ts, which Google fetches first — referenced from
// robots.txt) import from here so the chunk count can never drift between them.
import {
  allCountrySlugs,
  shadowedCityPaths,
  allRegionPaths,
  topWorldCities,
  topCityPaths,
  cityPathsAbovePop,
  citySlug,
} from "@/lib/seo/locations";
import { allAirportPaths } from "@/lib/seo/airports";
import { skiSlugs, beachSlugs } from "@/lib/seo/curated";
import { sitemapComparePairs } from "@/lib/seo/compare-pairs";
import { EVENT_SLUGS } from "@/lib/seo/events";
import { FORECAST_VARIANTS } from "@/lib/seo/forecast-variant";

// Google caps a sitemap at 50 000 URLs; we chunk well under that.
export const CHUNK = 25000;

export const STATIC: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/map", priority: 0.8 },
  { path: "/outlook", priority: 0.8 },
  { path: "/travel", priority: 0.7 },
  { path: "/pro", priority: 0.7 },
  { path: "/copilot", priority: 0.7 },
  { path: "/climate", priority: 0.6 },
  { path: "/history", priority: 0.6 },
  { path: "/aviation", priority: 0.6 },
  { path: "/severe", priority: 0.6 },
  { path: "/longrange", priority: 0.6 },
  { path: "/about", priority: 0.5 },
  { path: "/countries", priority: 0.6 },
  { path: "/privacy", priority: 0.3 },
  { path: "/imprint", priority: 0.3 },
  { path: "/contact", priority: 0.3 },
];

// Memoized so generateSitemaps() + each sitemap(id) call + the index route don't
// rebuild the ~1 M list repeatedly during one build/revalidation.
let cachedPaths: string[] | null = null;
// The subset of EN paths that have /<lang>/ variants — these entries carry hreflang
// <xhtml:link> alternates instead of being emitted as N separate localized URLs.
let cachedLocalizable: Set<string> | null = null;

export function localizableSet(): Set<string> {
  nonCityPaths();
  return cachedLocalizable!;
}

// NON-CITY sitemap paths — everything EXCEPT the bulk /weather/<country>/<city> set,
// which is now streamed from Postgres (keyset-paginated) in app/sitemap.ts instead of
// materialised here. So this builds the (bounded) hubs, secondary page types, variants,
// climate, compare, curated, etc. Still array-backed (locations.ts) for now.
export function nonCityPaths(): string[] {
  if (cachedPaths) return cachedPaths;
  const out: string[] = [];
  for (const p of shadowedCityPaths()) out.push(p); // region-qualified same-name twins
  for (const p of allRegionPaths()) out.push(p); // /weather/<country>/<region> hubs
  const countrySlugs = allCountrySlugs();
  for (const s of countrySlugs) {
    out.push(`/country/${s}`);
    out.push(`/best-weather/${s}`); // live per-country ranking hub
    out.push(`/weather-records/${s}`); // live country weather extremes
  }
  // Localized footprint: rather than emit N separate /<lang>/ URLs (which Google must
  // then cluster on its own), the EN entry for each localizable path carries hreflang
  // <xhtml:link> alternates (attached in sitemap() below). One <url> entry per place,
  // every language declared — and the alternates don't count against the 50k/file cap.
  // Localizable = the top cities (bounded) + every country & best-weather hub.
  const localizable = new Set<string>();
  for (const p of topCityPaths(10000)) localizable.add(p);
  for (const s of countrySlugs) {
    localizable.add(`/country/${s}`);
    localizable.add(`/best-weather/${s}`);
  }
  cachedLocalizable = localizable;
  for (const p of allAirportPaths()) out.push(p); // /airport/<iata>
  // Secondary per-city page types are listed only for the top cities (by pop) to
  // keep the sitemap a reasonable size with ~630 k places — the long-tail villages
  // still expose their /weather page (above) and reach these types via ISR +
  // internal links from the city page.
  // Secondary page types follow the secondary indexability gate (seoRobots, pop>=500),
  // capped so the sitemap stays a sane size. cityPathsAbovePop guarantees every entry
  // is pop>=500 → no noindex URLs ever land in the sitemap.
  const topCities = cityPathsAbovePop(500, 250_000);
  for (const p of topCities) out.push(p.replace("/weather/", "/air-quality/"));
  for (const p of topCities) out.push(p.replace("/weather/", "/pollen/"));
  for (const p of topCities) out.push(p.replace("/weather/", "/outdoor/")); // activity scores
  for (const p of topCities) out.push(p.replace("/weather/", "/faq/")); // auto FAQ pages
  for (const p of topCities) out.push(p.replace("/weather/", "/history/")); // recent history
  // Time-window forecast variants (/weather/<city>/{tomorrow,weekend,14-days,hourly}) —
  // each is a self-canonical, distinct-title page (seoRobots threshold 1) with real
  // "<city> weather tomorrow / hourly / weekend" search demand. Top cities by pop only,
  // so the variant set stays demand-weighted rather than 4× every hamlet.
  const variantCities = cityPathsAbovePop(1, 500_000);
  for (const p of variantCities) {
    for (const v of FORECAST_VARIANTS) out.push(`${p}/${v}`);
  }
  // Global activity rankings.
  for (const a of ["hiking", "running", "cycling", "camping", "grilling"]) out.push(`/best-weather-for-${a}`);
  for (const ev of EVENT_SLUGS) out.push(`/event-weather/${ev}`); // curated events
  for (const m of ["rain", "wind", "clouds", "temperature", "lightning"]) out.push(`/maps/${m}`); // weather maps
  for (const t of ["weather", "heatwave-europe", "storm-germany"]) out.push(`/news/${t}`); // weather news
  for (const s of skiSlugs()) out.push(`/ski/${s}`); // ski resorts
  for (const s of beachSlugs()) out.push(`/beach/${s}`); // beaches
  // Climate + best-time pages are ERA5-backed (rate-limited), so only the top
  // cities are listed; the long tail is ISR-reachable via internal links.
  const climSeen = new Set<string>();
  for (const c of topWorldCities(2000)) {
    const s = citySlug(c);
    if (climSeen.has(s)) continue;
    climSeen.add(s);
    out.push(`/climate/${s}`);
    out.push(`/best-time-to-visit/${s}`);
  }
  // Comparison pages: a BOUNDED, highest-value slice (showcase + top global-pool pairs).
  // The full combinatorial set (~5M) stays robots-INDEXABLE (isIndexableComparePair) and
  // reachable via internal links, but listing all of it ballooned the sitemap to ~5M URLs
  // and timed out the build — so the sitemap lists only sitemapComparePairs().
  for (const pair of sitemapComparePairs()) out.push(`/compare/${pair}`);
  cachedPaths = out;
  return out;
}

/** Number of NON-CITY SEO sitemap chunks. The city chunks (DB keyset) are counted in
 *  app/sitemap.ts via lib/db/seo.indexableCityPathCount, since they're async. */
export function nonCityChunkCount(): number {
  return Math.max(1, Math.ceil(nonCityPaths().length / CHUNK));
}
