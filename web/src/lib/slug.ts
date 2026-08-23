import { pinnedEnglishRegionName } from "./region-names";

/**
 * Latin letters that are ATOMIC glyphs, not a base letter plus a combining mark.
 *
 * NFKD decomposition handles é → e, ü → u, å → a. It does nothing for ß, ø, ł, đ, þ, æ — those
 * have no decomposition, so they fell through to the "non-alphanumeric → dash" rule and were
 * DELETED from the slug: Gießen became "gie-en", Landstraße "landstra-e", Tromsø "troms",
 * Łódź "odz". The resulting URLs were unreadable and lost the very keyword people search for.
 * Transliterating them the way each language actually romanises them fixes that.
 *
 * Applied BEFORE NFKD so a letter that is both accented and atomic still works.
 */
const TRANSLITERATE: Array<[RegExp, string]> = [
  [/ß/g, "ss"],
  [/æ/g, "ae"], [/Æ/g, "AE"],
  [/œ/g, "oe"], [/Œ/g, "OE"],
  [/þ/g, "th"], [/Þ/g, "TH"],
  [/ø/g, "o"], [/Ø/g, "O"],
  [/ł/g, "l"], [/Ł/g, "L"],
  [/đ/g, "d"], [/Đ/g, "D"],
  [/ð/g, "d"], [/Ð/g, "D"],
  [/ħ/g, "h"], [/Ħ/g, "H"],
  [/ŧ/g, "t"], [/Ŧ/g, "T"],
  [/ı/g, "i"], [/İ/g, "I"],
  [/ŀ/g, "l"], [/Ŀ/g, "L"],
  [/ĸ/g, "k"],
];

/**
 * URL-safe slug: atomic Latin letters transliterated, diacritics folded, lowercased,
 * non-alphanumerics → single dash.
 *
 * Kept here (pure, dependency-free) so CLIENT code can build SEO paths (e.g. the
 * "air quality / pollen / best weather for my location" menu redirects) without
 * importing lib/seo/locations, which pulls the server-only 50 MB world-places
 * dataset into the bundle. lib/seo/locations re-exports this so there is one
 * canonical implementation shared by client and server.
 *
 * IMPORTANT: the place store's `slug` column is produced by the SAME rule (see
 * scripts/load-geonames-db.mjs, pinned by slug-parity.test.ts). Changing one without the
 * other silently breaks resolution for every affected place.
 */
export function slugify(s: string): string {
  let out = s;
  for (const [re, to] of TRANSLITERATE) out = out.replace(re, to);
  return out
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** English country slug from an ISO-2 code — MUST match the server's
 *  countrySlug() (slugify of the Intl 'en' region name), so client-built routes
 *  (compare tokens, location redirects) resolve to the same SEO paths. */
export function countrySlugFromCode(cc: string): string {
  // Four codes are pinned because Node and the browser spell them differently — and this
  // function builds URLs, so the two runtimes disagreeing means the client rewrites a link
  // the server already served. See lib/region-names.ts.
  const pinned = pinnedEnglishRegionName(cc);
  if (pinned) return slugify(pinned);
  try {
    const en = new Intl.DisplayNames(["en"], { type: "region" }).of((cc || "").toUpperCase());
    return en ? slugify(en) : "";
  } catch {
    return "";
  }
}

/** Client-safe canonical city weather URL from a CANONICAL (English) place name and
 *  ISO-2 country code — the 2-level /weather/<country>/<city> form, which the server
 *  resolver (resolveCityPath) always accepts (it maps a bare slug to the most-populous
 *  same-name city). Lets the dashboard nearby/surroundings/world chips be REAL crawlable
 *  links (SEO + a11y + open-in-new-tab) instead of pure client-side buttons, without
 *  pulling in the server-only 50 MB locations dataset. Returns "" if either part is
 *  empty (caller should then omit href rather than emit a self-linking href=""). */
export function cityWeatherPath(name: string, countryCode: string): string {
  const cs = countrySlugFromCode(countryCode);
  const city = slugify(name);
  return cs && city ? `/weather/${cs}/${city}` : "";
}

/** Canonical compare slug for two tokens: ALWAYS alphabetically ordered, so the same
 *  pair maps to ONE URL regardless of which city is "current" or the click order
 *  (a-vs-b and b-vs-a collapse to one). Pure — shared by the client compare view and
 *  the server compare-pairs / canonical logic so they never diverge. */
export function comparePairSlug(tokenA: string, tokenB: string): string {
  return tokenA <= tokenB ? `${tokenA}-vs-${tokenB}` : `${tokenB}-vs-${tokenA}`;
}
