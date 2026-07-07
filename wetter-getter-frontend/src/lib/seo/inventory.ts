import "server-only";
// SEO INVENTORY (Phase 1) — the "denominator" the WetterGetter SEO dashboard reports on:
// the URLs we SUBMIT to Google, grouped the way Search Console will later report COVERAGE
// (per submitted sitemap: static, places=weather, air-quality). Computed from our own
// sources (the sitemap builders + the Postgres place store), so always available.
//
// WetterGetter's sitemap differs from web/: it is keyset id-range chunked over the whole
// place store (PLACES_PER_CHUNK places × N locales per child), with only two per-place page
// types (weather + air quality) plus a bounded `static.xml`. Every place page exists in ALL
// locales as a real URL (not hreflang alternates), so the language surface is per-locale.
import { query, allCountries } from "@/lib/db";
import { indexableSqlWhere, INDEX_MIN_POP } from "@/lib/seo/pageQuality";
import { SITE } from "@/lib/seo";
import { LOCALES } from "@/i18n/config";
import { SECTIONS } from "@/components/shell/nav";
import { CITIES } from "@/lib/cities";

// Must mirror sitemap.xml/route.ts (index) and sitemaps/[file]/route.ts (static builder).
const PLACES_PER_CHUNK = 3000;
const TRUST_PAGES = 3; // ueber-uns, datenschutz, impressum
const TOP_COUNTRIES = 30;

export interface CategoryInventory {
  key: string;
  urls: number;
  chunks: number;
  priority: number;
}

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
  dbAvailable: boolean;
  totals: { urls: number; chunks: number };
  categories: CategoryInventory[];
  places: { distinct: number | null; rows: number | null };
  countries: { total: number; top: CountryInventory[] };
  languages: { locales: string[]; perLocaleUrls: number };
}

/** Number of indexable sections in static.xml (all SECTIONS minus the noindex utility
 *  pages settings + locations) — mirrors INDEXABLE_SECTIONS in sitemaps/[file]/route.ts. */
function indexableSectionCount(): number {
  return Object.values(SECTIONS).filter((s) => s !== SECTIONS.settings && s !== SECTIONS.locations).length;
}

/** Assemble the SEO submission inventory. Never throws — the DB-backed place/country
 *  sections degrade to null/empty when the store is unreachable (mirrors the sitemap
 *  itself), so the dashboard always renders. */
export async function buildSeoInventory(generatedAt: string): Promise<SeoInventory> {
  const L = LOCALES.length;
  const where = indexableSqlWhere("p"); // built from env INDEX_MIN_POP + fixed slugs — no user input

  let placesRows: number | null = null;
  let placesDistinct: number | null = null;
  let countryTop: CountryInventory[] = [];
  let countryTotal = 0;
  let countriesForHubs = 0;
  let dbAvailable = false;

  try {
    const cRow = await query<{ nrows: string; ndistinct: string }>(
      `SELECT count(*)::bigint AS nrows, count(DISTINCT (c.slug, p.slug))::bigint AS ndistinct
         FROM places p JOIN countries c ON c.code = p.country_code
        WHERE NOT p.is_shadowed AND ${where}`,
    );
    placesRows = Number(cRow[0]?.nrows ?? 0);
    placesDistinct = Number(cRow[0]?.ndistinct ?? 0);

    const top = await query<{ cc: string; name: string; slug: string; n: string }>(
      `SELECT c.code AS cc, c.name, c.slug, count(DISTINCT p.slug)::bigint AS n
         FROM places p JOIN countries c ON c.code = p.country_code
        WHERE NOT p.is_shadowed AND ${where}
        GROUP BY c.code, c.name, c.slug ORDER BY n DESC LIMIT $1`,
      [TOP_COUNTRIES],
    );
    countryTop = top.map((r) => ({ slug: r.slug, name: r.name, cc: r.cc, urls: Number(r.n) }));

    const totRow = await query<{ n: string }>(
      `SELECT count(DISTINCT p.country_code)::int AS n FROM places p WHERE NOT p.is_shadowed AND ${where}`,
    );
    countryTotal = Number(totRow[0]?.n ?? 0);

    countriesForHubs = (await allCountries()).length;
    dbAvailable = true;
  } catch (e) {
    console.warn("[seo-inventory] place store unavailable:", e instanceof Error ? e.message : e);
  }

  const perLocaleStatic = 1 /*home*/ + indexableSectionCount() + TRUST_PAGES + CITIES.length * 2 + countriesForHubs;
  const staticUrls = L * perLocaleStatic;
  const chunks = placesRows !== null ? Math.ceil(placesRows / PLACES_PER_CHUNK) : 0;
  const placeUrls = (placesDistinct ?? 0) * L;

  const categories: CategoryInventory[] = [
    { key: "static", urls: staticUrls, chunks: 1, priority: 1 },
    { key: "places", urls: placeUrls, chunks, priority: 0.7 },
    { key: "air-quality", urls: placeUrls, chunks, priority: 0.8 },
  ];

  return {
    generatedAt,
    siteUrl: SITE,
    sitemapIndex: `${SITE}/sitemap.xml`,
    minPop: INDEX_MIN_POP,
    dbAvailable,
    totals: {
      urls: categories.reduce((a, c) => a + c.urls, 0),
      chunks: categories.reduce((a, c) => a + c.chunks, 0),
    },
    categories,
    places: { distinct: placesDistinct, rows: placesRows },
    countries: { total: countryTotal, top: countryTop },
    languages: { locales: [...LOCALES], perLocaleUrls: (placesDistinct ?? 0) * 2 + perLocaleStatic },
  };
}
