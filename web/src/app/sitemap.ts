import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { indexableCityPaths, allCountrySlugs, shadowedCityPaths, allRegionPaths, topWorldCities, topCityPaths, citySlug } from "@/lib/seo/locations";
import { allAirportPaths } from "@/lib/seo/airports";
import { skiSlugs, beachSlugs } from "@/lib/seo/curated";
import { comparePairSlugs } from "@/lib/seo/compare-pairs";
import { EVENT_SLUGS } from "@/lib/seo/events";
import { pathHreflang } from "@/lib/seo/i18n-seo";

/**
 * Split sitemap (App Router `generateSitemaps`). Google caps a sitemap at 50 000
 * URLs, so all the auto-generated SEO pages are chunked; a sitemap INDEX at
 * /sitemap.xml points at /sitemap/<id>.xml.
 *
 *   id 0      → the app's primary interactive views
 *   id 1..N   → every SEO page (city weather + region-qualified twins + country +
 *               best-weather + airport + air-quality + pollen + compare), CHUNK
 *               URLs at a time
 *
 * Coverage: ~1.15 M places (weather, all) + per-top-city air-quality/pollen/outdoor/
 * faq/history + shadowed same-name twins + region hubs + ~8.6 k airports + ~200
 * countries × 3 + localized /<lang>/ weather & country for the top cities ≈ 1.4 M+ URLs.
 */
const CHUNK = 25000;

const STATIC: Array<{ path: string; priority: number }> = [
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
];

// Memoized so generateSitemaps() + each sitemap(id) call don't rebuild the ~66 k
// list repeatedly during one build/revalidation.
let cachedPaths: string[] | null = null;
// The subset of EN paths that have /<lang>/ variants — these entries carry hreflang
// <xhtml:link> alternates instead of being emitted as N separate localized URLs.
let cachedLocalizable: Set<string> | null = null;
function localizableSet(): Set<string> {
  seoPaths();
  return cachedLocalizable!;
}
function seoPaths(): string[] {
  if (cachedPaths) return cachedPaths;
  const cities = indexableCityPaths(); // /weather/<country>/<city>, pop≥1 only (pop=0 is noindex)
  const out: string[] = [...cities];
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
  for (const p of topCityPaths(3000)) localizable.add(p);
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
  const topCities = topCityPaths(100_000);
  for (const p of topCities) out.push(p.replace("/weather/", "/air-quality/"));
  for (const p of topCities) out.push(p.replace("/weather/", "/pollen/"));
  for (const p of topCities) out.push(p.replace("/weather/", "/outdoor/")); // activity scores
  for (const p of topCities) out.push(p.replace("/weather/", "/faq/")); // auto FAQ pages
  for (const p of topCities) out.push(p.replace("/weather/", "/history/")); // recent history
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
  for (const c of topWorldCities(200)) {
    const s = citySlug(c);
    if (climSeen.has(s)) continue;
    climSeen.add(s);
    out.push(`/climate/${s}`);
    out.push(`/best-time-to-visit/${s}`);
  }
  // Comparison pages: the full INDEXABLE curated set (~9.7k major-city / capital pairs,
  // canonically ordered so no duplicates) — see lib/seo/compare-pairs. The combinatorial
  // tail beyond this set stays noindex and is intentionally not listed.
  for (const pair of comparePairSlugs()) out.push(`/compare/${pair}`);
  cachedPaths = out;
  return out;
}

export async function generateSitemaps(): Promise<{ id: number }[]> {
  const chunks = Math.max(1, Math.ceil(seoPaths().length / CHUNK));
  return Array.from({ length: 1 + chunks }, (_, id) => ({ id }));
}

// NEXT 16 BREAKING CHANGE (v16.0.0): the `id` from generateSitemaps is passed as a
// Promise that resolves to a STRING — it MUST be awaited + coerced. The old
// `{ id }: { id: number }` + `id === 0` silently produced EMPTY sitemaps (a Promise is
// never === 0, and `(Promise - 1) * CHUNK` is NaN → slice(NaN) → []).
export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  // Daily-stable lastmod (start of today UTC) — honoured by crawlers without churning
  // 1.4M timestamps every minute.
  const now = new Date();
  const lastModified = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (id === 0) {
    return STATIC.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: "daily",
      priority,
    }));
  }
  const localizable = localizableSet();
  const slice = seoPaths().slice((id - 1) * CHUNK, id * CHUNK);
  return slice.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified,
    changeFrequency: "daily" as const,
    priority: 0.6,
    // Declare the /<lang>/ variants as hreflang alternates (incl. x-default + en) for
    // the localizable paths, so Google clusters the language cluster from the sitemap.
    ...(localizable.has(p) ? { alternates: { languages: pathHreflang(p, SITE_URL) } } : {}),
  }));
}
