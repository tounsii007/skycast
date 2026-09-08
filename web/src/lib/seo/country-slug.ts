// Intl-derived country slug → ISO-2 code, shared by the city resolver (resolve-city-server) and
// the place/country data layer (db/seo). The app builds country slugs from Intl.DisplayNames('en')
// — "Congo - Kinshasa" → "congo-kinshasa", "Türkiye" → "turkiye", "Netherlands" → "netherlands" —
// but the Java place tier indexes many countries under a DIFFERENT English name
// ("Democratic Republic of the Congo", "the-netherlands"), so its slug lookups MISS the Intl slug
// and both /weather/<country>/<city> AND /country/<country> 404'd for ~40 countries. This reverse
// map recovers the code from the SAME source the links are built from, so those slugs resolve.
//
// Kept dependency-free (only lib/slug) so it can be imported by both server modules without
// pulling the heavy places dataset, and without a circular import between them.
import { slugify } from "@/lib/slug";
import { pinnedEnglishRegionName, RETIRED_COUNTRY_SLUGS } from "@/lib/region-names";

// CLDR keeps deprecated region codes whose English name equals a still-assigned country's, so they
// slugify identically: DD (East Germany) → "germany" like DE, ZR (Zaire) → "congo-kinshasa" like CD,
// BU (Burma) → "myanmar-burma" like MM, etc. Because the map is built by iterating AA…ZZ, an alias
// that sorts BEFORE the live code (DD before DE) would otherwise land at [0] and shadow it — which
// 404'd the German region hubs. Keep these last so [0] is always the canonical, currently-assigned code.
const DEPRECATED_CCS = new Set([
  "AN", "BU", "CS", "DD", "FX", "NT", "QU", "SU", "TP", "UK", "YD", "YU", "ZR",
]);

// Multiple codes can share one Intl slug; store ALL (canonical first, deprecated aliases after) and
// let callers try each, so a deprecated code the DB doesn't stock (BU, ZR, DD) can't shadow the
// canonical one (MM, CD, DE).
const SLUG_TO_CCS: Map<string, string[]> = (() => {
  const m = new Map<string, string[]>();
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    names = null;
  }
  if (names) {
    for (let a = 65; a <= 90; a++) {
      for (let b = 65; b <= 90; b++) {
        const cc = String.fromCharCode(a) + String.fromCharCode(b);
        // The four pinned codes first, so the reverse map keys off exactly the slug
        // countrySlugFromCode() produces (lib/region-names.ts).
        let name: string | undefined = pinnedEnglishRegionName(cc);
        try {
          name ??= names.of(cc);
        } catch {
          name = undefined;
        }
        // Intl returns the code itself for a non-region → skip those (real countries only).
        if (!name || name === cc) continue;
        const slug = slugify(name);
        if (!slug) continue;
        const arr = m.get(slug);
        if (arr) {
          if (!arr.includes(cc)) arr.push(cc);
        } else {
          m.set(slug, [cc]);
        }
      }
    }
    // Push deprecated aliases (DD, ZR, BU…) after live codes so [0] is always the canonical country.
    for (const arr of m.values()) {
      if (arr.length > 1) arr.sort((x, y) => Number(DEPRECATED_CCS.has(x)) - Number(DEPRECATED_CCS.has(y)));
    }
    // A RETIRED canonical resolves to whatever its replacement resolves to. Without this, an old
    // indexed URL that reaches the resolver directly — a stale link, a crawler replaying its own
    // history, anything that skips the re-keying — finds no country at all and 404s. It is the
    // same slug the re-keying redirects, entered from the other side.
    for (const [retired, current] of RETIRED_COUNTRY_SLUGS) {
      const ccs = m.get(current);
      if (ccs && !m.has(retired)) m.set(retired, [...ccs]);
    }
  }
  return m;
})();

/** All ISO-2 codes an Intl-derived country slug maps to (canonical code first). Empty if unknown. */
export function countryCcsFromSlug(slug: string): string[] {
  return SLUG_TO_CCS.get(slug) ?? [];
}

/** The canonical ISO-2 code for an Intl-derived country slug, or null if it isn't a known country. */
export function countryCcFromSlug(slug: string): string | null {
  return SLUG_TO_CCS.get(slug)?.[0] ?? null;
}
