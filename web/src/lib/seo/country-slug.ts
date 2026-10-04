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
import { ISO_A2_TO_NUM } from "@/lib/geo/iso-a2-to-num";

// CLDR keeps deprecated region codes whose English name equals a still-assigned country's, so they
// slugify identically: DD (East Germany) → "germany" like DE, ZR (Zaire) → "congo-kinshasa" like CD,
// BU (Burma) → "myanmar-burma" like MM, etc. Because the map is built by iterating AA…ZZ, an alias
// that sorts BEFORE the live code (DD before DE) would otherwise land at [0] and shadow it — which
// 404'd the German region hubs. Keeping these last is what makes [0] the canonical, currently-
// assigned code.
//
// THIS WAS A HAND-WRITTEN LIST AND IT WAS INCOMPLETE — by exactly the three codes that sort before
// their live counterpart, which is the only way the bug can express itself:
//
//   VD (North Vietnam) → "vietnam"   shadowed VN
//   NH (New Hebrides)  → "vanuatu"   shadowed VU
//   RH (Rhodesia)      → "zimbabwe"  shadowed ZW
//
// The cost was three internally linked dead ends found in the 25.09.2026 crawl —
// /beach-weather/country/{vietnam,vanuatu} and /event-weather/country/vietnam, all 200 + noindex
// with "country not found" and no h1, because the hub link is built with countrySlugFromCode(VN)
// while the route resolves with countryCcFromSlug("vietnam") and got VD, which stocks no places.
// /beach-weather/country/zimbabwe was never linked (landlocked, so no beach hub clears the gate),
// which is why the crawl saw two of the three and not the class.
//
// So the criterion is no longer a list someone has to remember to extend. ISO_A2_TO_NUM is the
// table of OFFICIALLY ASSIGNED alpha-2 codes (249 entries, no imports, 3 KB — it does not drag the
// places dataset in): every one of the 16 codes CLDR keeps for historical reasons is absent from
// it and every live country is present. A retired code added to CLDR tomorrow is handled without
// touching this file.
const isAssigned = (cc: string) => Object.prototype.hasOwnProperty.call(ISO_A2_TO_NUM, cc);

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
      if (arr.length > 1) arr.sort((x, y) => Number(isAssigned(y)) - Number(isAssigned(x)));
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

/**
 * JEDER Slug, den diese Karte aufloest — die Vokabel-Liste der Intl-Haelfte.
 *
 * `countryCodeForSlug` (lib/db/seo) ist `placesApi.countryCodeForSlug(slug) ?? countryCcFromSlug(slug)`,
 * also nimmt JEDE Laender-Hub-Seite diese Slugs an, auch wenn der Ortsspeicher sie nicht kennt. Die
 * Proxy-Sonde in `subhub-vocab.ts` muss deshalb genau DIESE Menge als gueltig durchlassen und nicht
 * eine Teilmenge davon: die Karte laeuft ueber alle AA..ZZ, die CLDR als Region fuehrt, und das sind
 * mehr als die 248 Eintraege von COUNTRIES_STATIC. Aus der Momentaufnahme abgeleitet waere die Sonde
 * zu eng und legte eine lebende Seite hart auf 404.
 */
export function intlCountrySlugs(): ReadonlySet<string> {
  return new Set(SLUG_TO_CCS.keys());
}

/** All ISO-2 codes an Intl-derived country slug maps to (canonical code first). Empty if unknown. */
export function countryCcsFromSlug(slug: string): string[] {
  return SLUG_TO_CCS.get(slug) ?? [];
}

/** The canonical ISO-2 code for an Intl-derived country slug, or null if it isn't a known country. */
export function countryCcFromSlug(slug: string): string | null {
  return SLUG_TO_CCS.get(slug)?.[0] ?? null;
}
