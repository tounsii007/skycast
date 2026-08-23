// Pure, dataset-free country helpers (Intl + slugify only). Importable anywhere WITHOUT
// pulling in a place dataset or a DB client. Server-safe and client-safe (no data).
import { slugify } from "@/lib/slug";
import { pinnedEnglishRegionName } from "@/lib/region-names";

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
  // Four codes are pinned so Node and the browser agree — see lib/region-names.ts.
  const pinned = pinnedEnglishRegionName(cc);
  if (pinned) return pinned;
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
