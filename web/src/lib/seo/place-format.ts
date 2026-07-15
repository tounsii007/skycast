// PURE, DATASET-FREE SEO place formatting — the home for the locations.ts helpers that never
// touched the ~2.3 GB world-places set (country/city naming + slugging + the canonical URL +
// the index gate). Importing THIS never pulls the giant dataset into a server module, so a page
// that only needs formatting (not resolution/ranking) stays lean. lib/seo/locations.ts re-exports
// these so existing imports keep working while callers are migrated off it. Client-safe deps only.
import { slugify, countrySlugFromCode } from "@/lib/slug";
import type { City } from "@/lib/world-cities";

const enRegion: Intl.DisplayNames | null = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return null;
  }
})();

/** Stable ENGLISH country name from an ISO-3166 alpha-2 code (for slugs/SEO). */
export function countryName(cc: string): string {
  return enRegion?.of(cc.toUpperCase()) ?? cc;
}

/** Canonical country slug for an ISO-2 code (slugify of the English name). */
export function countrySlug(cc: string): string {
  return countrySlugFromCode(cc);
}

/** URL slug for a city from its (English) name. NOTE: for a place resolved from the DB, prefer
 *  its canonical `slug` field (a curated exonym for major cities, e.g. München → "munich") over
 *  this — cityPath below does exactly that. */
export function citySlug(c: City): string {
  return slugify(c.name);
}

// A place carrying the DB's canonical slug + shadow flag (present on Java/DB-resolved City objects).
type PlaceLike = City & { slug?: string; shadowed?: boolean };

/**
 * Canonical /weather path for a place. The most-populous city of a name in its country gets the
 * clean 2-level URL; a SHADOWED same-name twin (with a region) gets a region-qualified 3-level
 * URL so it has a distinct canonical. Uses the DB canonical `slug` when present (so major-city
 * URLs match the resolver, e.g. munich not munchen), else slugify(name). PURE — the shadow status
 * rides on the object (DB `is_shadowed`), so no dataset lookup is needed.
 */
export function cityPath(c: PlaceLike): string {
  const cs = countrySlug(c.countryCode);
  const slug = c.slug && c.slug.length ? c.slug : citySlug(c);
  if (c.shadowed && c.region) return `/weather/${cs}/${c.region}/${slug}`;
  return `/weather/${cs}/${slug}`;
}

// Countries whose ENTIRE settlement long tail is indexed — including the GeoNames pop=0
// placeholder entries the worldwide pop>=1 gate would otherwise noindex. Opt-in per country.
// Drives BOTH the /weather page robots and the sitemap, so the two never disagree.
export const FULL_INDEX_COUNTRIES = new Set<string>([
  "AU", "CA", "NZ", "US", "NL", "DK", "TN", "DE", "ES", "BE", "IT", "AT", "CH", "GB", "JP", "FR",
  "KR", "MX", "SE", "FI", "NO", "BR", "CO", "CL", "MA", "EG", "KE", "NG", "LU", "PT", "TR", "QA",
  "AE", "LB", "IL",
  "GT", "BZ", "SV", "HN", "NI", "CR", "PA", "CU", "DO", "HT", "JM", "TT", "BS", "BB", "PR",
  "AR", "BO", "EC", "GY", "PE", "PY", "SR", "UY", "VE", "GF",
  "ZA", "LY", "GR", "MT",
  "RU", "UA",
  "DZ", "SD", "SS",
  "GH", "CI", "SN", "BJ", "TG",
  "ML", "BF", "NE", "GN", "GW", "GM", "SL", "LR", "MR", "CV",
  "CD", "CM", "TD",
  "CF", "CG", "GA", "GQ", "ST", "AO",
  "ET", "TZ", "UG", "RW", "BI",
  "SO", "DJ", "ER", "MG", "KM", "MU",
  "MZ", "MW", "ZM", "ZW",
  "NA", "BW", "LS", "SZ",
  "PL", "CZ", "SK",
  "HU", "RO", "BG", "MD",
  "LT", "LV", "EE", "BY",
  "RS", "HR", "SI", "BA", "MK", "AL", "ME", "XK",
  "SA", "YE", "OM", "KW", "BH",
  "IQ", "JO", "SY", "PS", "CY",
  "IR", "GE", "AM", "AZ",
  "KZ", "UZ", "KG", "TJ", "TM", "MN",
  "NP", "BD", "LK", "BT", "MV",
  "PK", "AF",
  "MM", "TH", "KH", "LA", "VN", "MY", "SG", "BN", "TL", "PH",
  "KP", "TW", "HK", "MO", "IE", "IS",
  "AD", "AI", "AS", "AW", "AX", "BL", "BM", "BQ", "BV", "CC", "CK", "CX", "DM", "FK",
  "FM", "FO", "GD", "GG", "GI", "GL", "GS", "HM", "IM", "IO", "JE", "KN", "KY", "LC",
  "LI", "MF", "MH", "MS", "NF", "NR", "NU", "PF", "PM", "PN", "PW", "SC", "SH", "SJ",
  "SM", "SX", "TC", "TF", "TK", "TO", "TV", "UM", "VA", "VC", "VG", "WF", "AQ",
]);

/** Is a place allowed in the index? population ≥ 1 anywhere, OR any population in a full-index
 *  country (so those countries' whole settlement tail indexes). Mirrors cityIsIndexable. */
export function cityIsIndexable(countryCode: string, pop: number): boolean {
  return pop >= 1 || FULL_INDEX_COUNTRIES.has(countryCode);
}
