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

// Multiple codes can share one Intl slug (CD+ZR → "congo-kinshasa", MM+BU → "myanmar-burma")
// because CLDR keeps deprecated/aliased codes; store ALL and let callers try each, so a deprecated
// code the DB doesn't stock (BU, ZR) can't shadow the canonical one (MM, CD).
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
        let name: string | undefined;
        try {
          name = names.of(cc);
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
