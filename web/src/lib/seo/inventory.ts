import "server-only";
// SEO INVENTORY — the "denominator" the SEO dashboard reports on (Phase 1).
//
// This is the set of URLs we SUBMIT to Google, grouped exactly the way Search Console
// will later report COVERAGE on it: per named sitemap category, per country, per
// language. None of this needs an external API — it is computed from our own sources
// (the sitemap category builders + the Postgres place store), so it is always available
// and is the baseline every later GSC/AdSense metric is measured against:
//
//   • per-category URL + chunk counts   → substrate for "which sitemap indexes best" (🗺️)
//   • per-country indexable city counts  → substrate for "which countries grow" (🌍)
//   • per-language localized-URL counts  → substrate for "which language develops" (🌐)
//
// Phase 2 (GSC ingestion) and Phase 3 (AdSense) attach indexed/impression/revenue
// numbers to these same groupings; the shapes here are the join keys.
import { query } from "../db/pool";
import { sitemapMinPop, indexableCityPathCount, cityChunkCount } from "../db/seo";
import {
  CHUNK,
  STATIC,
  nonCityCategories,
  categoryChunkCount,
  localizableSet,
} from "./sitemap-source";
import { LOCALES } from "../i18n";
import { SITE_URL } from "../site";

/** One named sitemap category (countries, cities, air-quality …) as SUBMITTED to Google. */
export interface CategoryInventory {
  key: string;
  urls: number;
  chunks: number;
  priority: number;
}

/** Indexable city URLs for one country (the /weather/<country>/<city> bulk). */
export interface CountryInventory {
  slug: string;
  name: string;
  cc: string;
  urls: number;
}

export interface SeoInventory {
  generatedAt: string;
  siteUrl: string;
  sitemapIndex: string;
  minPop: number;
  /** true when the Postgres place store answered; false → city/country sections are stale/empty. */
  dbAvailable: boolean;
  totals: {
    /** Every URL in every sitemap chunk (static core + categories + city bulk). */
    urls: number;
    /** Total sitemap chunks the index advertises. */
    chunks: number;
  };
  core: { urls: number; chunks: number };
  categories: CategoryInventory[];
  cities: { urls: number | null; chunks: number | null };
  countries: { total: number; top: CountryInventory[] };
  languages: {
    /** SEO locales (excludes en-US, which is served by the un-prefixed English pages). */
    locales: Array<{ code: string; name: string }>;
    /** EN base paths that carry hreflang alternates — each locale mirrors this set. */
    localizableBasePaths: number;
    /** localizableBasePaths × locale count — the localized URL surface across all langs. */
    localizedVariants: number;
  };
}

/** How many of the top-N countries to list in the dashboard. */
const TOP_COUNTRIES = 30;

/** Indexable city count per country (top-N by count) + the distinct-country total.
 *  Same population floor and non-shadowed rule as the sitemap, so the numbers agree
 *  with what Google is actually served. Degrades to null on an unreachable store. */
async function countryBreakdown(
  minPop: number,
): Promise<{ total: number; top: CountryInventory[] } | null> {
  try {
    const top = await query<{ cc: string; slug: string; name: string; n: string }>(
      `SELECT p.country_code AS cc, c.slug, c.name, count(*)::bigint AS n
         FROM places p JOIN countries c ON c.code = p.country_code
        WHERE NOT p.is_shadowed AND p.population >= $1
        GROUP BY p.country_code, c.slug, c.name
        ORDER BY n DESC
        LIMIT $2`,
      [minPop, TOP_COUNTRIES],
    );
    const totalRow = await query<{ n: string }>(
      `SELECT count(DISTINCT country_code)::int AS n
         FROM places WHERE NOT is_shadowed AND population >= $1`,
      [minPop],
    );
    return {
      total: Number(totalRow[0]?.n ?? 0),
      top: top.map((r) => ({ slug: r.slug, name: r.name, cc: r.cc, urls: Number(r.n) })),
    };
  } catch (e) {
    console.warn("[seo-inventory] country breakdown unavailable:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Assemble the full SEO submission inventory. Never throws — the DB-backed city/country
 *  sections degrade to null/empty when the place store is unreachable (ADR-0003), exactly
 *  like the sitemap itself, so the dashboard always renders. */
export async function buildSeoInventory(generatedAt: string): Promise<SeoInventory> {
  const minPop = sitemapMinPop();

  // Non-city categories — the source arrays stream from the Java-primary lib/db/seo.
  const cats = await nonCityCategories();
  const categories: CategoryInventory[] = await Promise.all(
    cats.map(async (cat) => ({
      key: cat.key,
      urls: cat.build().length,
      chunks: await categoryChunkCount(cat.key),
      priority: cat.priority,
    })),
  );

  const core = { urls: STATIC.length, chunks: 1 };

  // City bulk — DB-backed; null when unreachable.
  let cityUrls: number | null = null;
  let cityChunks: number | null = null;
  try {
    cityUrls = await indexableCityPathCount();
    cityChunks = await cityChunkCount(CHUNK);
  } catch (e) {
    console.warn("[seo-inventory] city count unavailable:", e instanceof Error ? e.message : e);
  }

  const countryData = await countryBreakdown(minPop);

  const nonCityUrls = categories.reduce((a, c) => a + c.urls, 0);
  const nonCityChunks = categories.reduce((a, c) => a + c.chunks, 0);
  const totalUrls = core.urls + nonCityUrls + (cityUrls ?? 0);
  const totalChunks = core.chunks + nonCityChunks + (cityChunks ?? 0);

  // Language surface — every locale except en-US (the un-prefixed English pages serve it).
  const seoLocales = LOCALES.filter((l) => l.code !== "en-US").map((l) => ({ code: l.code, name: l.name }));
  const localizableBasePaths = (await localizableSet()).size;

  return {
    generatedAt,
    siteUrl: SITE_URL,
    sitemapIndex: `${SITE_URL}/sitemap-index.xml`,
    minPop,
    dbAvailable: cityUrls !== null && countryData !== null,
    totals: { urls: totalUrls, chunks: totalChunks },
    core,
    categories,
    cities: { urls: cityUrls, chunks: cityChunks },
    countries: countryData ?? { total: 0, top: [] },
    languages: {
      locales: seoLocales,
      localizableBasePaths,
      localizedVariants: localizableBasePaths * seoLocales.length,
    },
  };
}
