import { COUNTRY_CODES } from "@/lib/country-geo";
import { countryName } from "@/lib/seo/place-format";

/**
 * What the /weather-map-forecast catch-all is allowed to serve.
 *
 * Both twins (un-prefixed and /<lang>/) parse the same slug, so the rule lives once here — they
 * had drifted already: one accepted any 2-letter code `countryName()` recognised, the other the
 * same, while the map can only draw the {@link COUNTRY_CODES} subset. A country page whose map
 * cannot render is not worth indexing, and it must not reach the sitemap either.
 */

/** URL day segment ↔ the three days the outlook map shows. */
export const DAY_SLUGS = ["today", "tomorrow", "in-2-days"] as const;

/** A RENDERABLE 2-letter cc from slug[0], else "" (bare hub, or a country with no silhouette). */
export function outlookCc(slug?: string[]): string {
  const cc = (slug?.[0] || "").toUpperCase();
  if (!COUNTRY_CODES.includes(cc)) return "";
  const name = countryName(cc);
  return name && name.toUpperCase() !== cc ? cc : "";
}

/**
 * Anything that is neither a renderable country nor a valid day is a 404 — not the hub.
 *
 * The optional catch-all used to swallow every unknown slug and serve the hub with 200 and
 * `index, follow`: /weather-map-forecast/xyz123 answered as if it were a real page. The canonical
 * pointed at the hub so nothing duplicated into the index, but a soft 404 still spends crawl
 * budget on an unbounded URL space and tells a linking site the URL was fine.
 */
export function isServableOutlookSlug(slug?: string[]): boolean {
  if (!slug || slug.length === 0) return true; // bare hub
  if (slug.length > 2) return false;
  if (!outlookCc(slug)) return false;
  return slug.length === 1 || (DAY_SLUGS as readonly string[]).includes(slug[1]);
}
