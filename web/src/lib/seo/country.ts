// Pure, dataset-free country helpers (Intl + slugify only). Importable by BOTH the
// in-memory resolver (lib/seo/locations.ts) and the Postgres resolver
// (lib/db/resolve.ts) WITHOUT pulling in the multi-MB place dataset. Server-safe
// and client-safe (no data).
import { slugify } from "@/lib/slug";

// `fallback: "code"` → an unassigned-but-valid code (e.g. "ZZ") returns the code itself,
// not the localized "Unknown Region" (which would slug to a nonsense "unknown-region").
const enRegion: Intl.DisplayNames | null = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region", fallback: "code" });
  } catch {
    return null;
  }
})();

/** Stable ENGLISH country name from an ISO-3166 alpha-2 code (for slugs/SEO). */
export function countryName(cc: string): string {
  // `.of()` throws a RangeError for a malformed subtag (empty / wrong length), which the
  // `?? cc` fallback can't catch — guard it so the helper never throws (its whole point is
  // to degrade to the raw code).
  try {
    return enRegion?.of(cc.toUpperCase()) ?? cc;
  } catch {
    return cc;
  }
}

/** URL slug for a country code ('DE' → 'germany'). */
export function countrySlug(cc: string): string {
  return slugify(countryName(cc));
}

/** Common short-form country aliases that resolve to the canonical ISO code. */
export const COUNTRY_ALIASES: Record<string, string> = {
  usa: "US",
  us: "US",
  uk: "GB",
  uae: "AE",
  "south-korea": "KR",
  "north-korea": "KP",
  russia: "RU",
  czechia: "CZ",
  "czech-republic": "CZ",
};
