import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { countrySlugFromCode } from "@/lib/slug";

/**
 * The two directions of the country-slug alias problem, in one dependency-free module.
 *
 * The place store indexes ~30 countries under a different English name than Intl gives us —
 * "turkey" vs "turkiye", "the-netherlands" vs "netherlands", "ivory-coast" vs "cote-divoire",
 * "hong-kong" vs "hong-kong-sar-china". Links, canonical tags and the sitemap all emit the Intl
 * form; /resolve only knows the store's. Both directions therefore have to exist, and both are
 * pure lookups over the bundled roster — no API call, nothing that can time out.
 *
 * This lives apart from lib/db/seo (which still re-exports it, so nothing else moved) because it
 * is pure data: the sitemap chunk route needs it, and pulling the whole place-data layer into a
 * unit test just to canonicalise a slug meant the tests had to mock it, which in turn meant the
 * real mapping was never what got tested. COUNTRIES_STATIC is ~22 KB and lib/slug is client-safe,
 * so importing this costs nothing.
 */
const CANONICAL_COUNTRY_SLUG = new Map<string, string>();
const STORE_COUNTRY_SLUG = new Map<string, string>();
for (const c of COUNTRIES_STATIC) {
  const canonical = countrySlugFromCode(c.cc);
  if (canonical && canonical !== c.slug) {
    CANONICAL_COUNTRY_SLUG.set(c.slug, canonical);
    STORE_COUNTRY_SLUG.set(canonical, c.slug);
  }
}

/** The canonical form of a country slug; unknown slugs pass through unchanged. */
export function canonicalCountrySlug(slug: string): string {
  return CANONICAL_COUNTRY_SLUG.get(slug) ?? slug;
}

/** The slug the PLACE STORE indexes this country under, given the canonical (Intl) slug the site
 *  links — "turkiye" → "turkey", "netherlands" → "the-netherlands", "cote-divoire" → "ivory-coast".
 *  Undefined when the two agree (the other ~218 countries) or the slug is not a country. */
export function storeCountrySlug(slug: string): string | undefined {
  return STORE_COUNTRY_SLUG.get(slug);
}

/**
 * Re-key a PATH's country segment onto the slug the target page canonicalises to.
 *
 * Only the SECOND path segment is considered, and only on paths that have at least three. That is
 * what makes it safe: in /weather/<country>/<region>, /weather/<country>/<region>/<city> and every
 * per-place vertical (/wind-energy/<country>/<city>, /uv-index/…) the second segment is always a
 * country, while a two-segment hub (/travel-weather/<slug>, /country/<slug>) may key on something
 * else entirely and is left alone. A PLACE named like a country — Turkey, North Carolina is a real
 * one — always sits at the third segment or later, so it can never be rewritten.
 *
 * Note the index: "/weather/turkey/x".split("/") is ["", "weather", "turkey", "x"], so the country
 * is at 2. Writing 1 there silently rewrote nothing at all, which the tests caught.
 */
export function canonicalCountryPath(path: string): string {
  const seg = path.split("/");
  if (seg.length < 4) return path;
  const canonical = canonicalCountrySlug(seg[2]);
  if (canonical === seg[2]) return path;
  seg[2] = canonical;
  return seg.join("/");
}
