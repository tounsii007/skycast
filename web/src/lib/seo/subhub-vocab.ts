/**
 * WELCHER UNTERHUB-SLUG KANN UEBERHAUPT EINE SEITE SEIN — beantwortet VOR dem ersten Byte.
 *
 * Die Unterhubs der Reise-Vertikalen (`/<view>/continent/<slug>`, `/<view>/country/<slug>`) rufen
 * im Seitenkoerper `notFound()`, wenn der Slug nichts trifft. Dieser Aufruf liegt unter der
 * Suspense-Grenze von `app/(en)/loading.tsx` bzw. `app/(intl)/[lang]/loading.tsx`: die Huelle ist
 * dann schon gestreamt, die Kopfzeilen sind raus, und Next kann den Status nicht mehr aendern.
 * Gemessen am 04.10.2026 am lokalen Dev-Server, 13 Adressen quer durch die Familien — alle
 * **HTTP 200**, ~200 KB, `NEXT_HTTP_ERROR_FALLBACK;404` im Strom, **null `<h1>`**:
 *
 *     /beach-weather/continent/south-america        200   205.078 B   0 h1
 *     /event-weather/continent/americas             200   204.189 B   0 h1
 *     /mountains/continent/americas                 200   203.929 B   0 h1
 *     /airport-weather/country/atlantis             200   197.979 B   0 h1
 *     /de/best-time-to-visit/continent/oceania      200   220.635 B   0 h1
 *
 * Next legt in diesen Strom `<meta name="robots" content="noindex">`, und daran haengt die
 * Schutzwirkung gegen die INDEXIERUNG (siehe app/(en)/not-found.tsx — das ist eine gemessene
 * Entscheidung, keine Nachlaessigkeit). Was der noindex nicht heilt: der Crawler zieht fuer jede
 * erfundene Adresse 200 KB, und Search Console fuehrt sie als „Soft 404". Und erfinden kann sie
 * jeder, denn die DREI Kontinent-Einteilungen sind nicht deckungsgleich — `event-weather` und
 * `mountains` kennen `north-america`/`south-america`, die vier anderen nur `americas`. Ein
 * Crawler, der `/event-weather/continent/south-america` gesehen hat, probiert den Nachbarn.
 *
 * Die Doku nennt genau diesen Ausweg: „You can run this check in `proxy` to rewrite missing slugs
 * to a not-found route… Keep proxy checks fast, and avoid fetching full content there."
 * (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md, „Status
 * Codes"). Darum stehen hier REINE ZEICHENKETTEN: kein Datenbankzugriff, kein Seed-Import, nichts,
 * was den Proxy-Bundle oder die Antwortzeit anfasst.
 *
 * NUR DAS VOKABULAR, NICHT DAS MENGENTOR. Ob ein Kontinent genug Eintraege fuer eine Seite hat
 * (BEACH_CONTINENT_MIN & Geschwister), haengt an Daten, die der Proxy nicht sieht — und bei
 * `best-time-to-visit` sogar am Ortsspeicher. Ein gegateter, aber gueltiger Slug bleibt deshalb
 * beim dokumentierten 200 + noindex. Weggeschnitten wird nur, was NIE eine Seite sein kann; so
 * kann die Sonde eine gueltige Seite nicht versehentlich toeten.
 *
 * Die Vokabulare sind hier abgeschrieben und werden von `subhub-vocab.test.ts` gegen die
 * Vertikalen gehalten (BEACH_CONTINENT_SLUGS & Geschwister) — die Abschrift kann nicht driften.
 *
 * ## Die zwei-segmentigen Laender-Hubs, und wo die Grenze der Sonde liegt
 *
 * `/country/<land>`, `/best-weather/<land>`, `/weather-records/<land>` und
 * `/severe-weather/<land>` gehoeren dazu (gemessen 04.10.2026: `/country/atlantis` und
 * `/severe-weather/atlantis` je 200 mit null `<h1>`). Diese vier loesen aber ueber den
 * ORTSSPEICHER auf, nicht ueber eine Tabelle im Repo:
 *
 *     countryCodeForSlug(slug) = placesApi.countryCodeForSlug(slug) ?? countryCcFromSlug(slug)
 *
 * Die zweite Haelfte ist hier VOLLSTAENDIG abgedeckt — `intlCountrySlugs()` ist genau diese Karte,
 * nicht eine Momentaufnahme davon. Die erste nicht: kennt der Ortsspeicher irgendwann einen Slug,
 * den weder COUNTRIES_STATIC noch Intl kennt, legt die Sonde eine lebende Seite hart auf 404.
 * Dagegen stehen zwei Dinge: COUNTRIES_STATIC IST die Momentaufnahme genau dieses Endpunkts (und
 * sein Rueckfall beim offline-`docker build`), und `subhub-vocab.store.test.ts` ist die Ratsche —
 * jeder Slug aus `allCountrySlugs()` muss die Sonde passieren, gegen die gebuendelte Liste in CI
 * und gegen den echten Speicher, wo er erreichbar ist.
 */
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { countrySlugFromCode } from "@/lib/slug";
import { RETIRED_COUNTRY_SLUGS } from "@/lib/region-names";
import { intlCountrySlugs } from "@/lib/seo/country-slug";

/** Die vier Vertikalen auf der `lib/travel`-Einteilung: ein zusammengefasstes `americas`. */
const TRAVEL_REGION_SLUGS = ["europe", "asia", "africa", "americas", "oceania"] as const;

/** Kontinent-Vokabular je Vertikale — `/<view>/continent/<slug>`. */
export const CONTINENT_SUBHUB_VOCAB: Readonly<Record<string, ReadonlySet<string>>> = {
  "beach-weather": new Set(TRAVEL_REGION_SLUGS),
  "ski-weather": new Set(TRAVEL_REGION_SLUGS),
  "surf-spots": new Set(TRAVEL_REGION_SLUGS),
  "best-time-to-visit": new Set(TRAVEL_REGION_SLUGS),
  // Die Veranstaltungskarten tragen ihre eigene Region: Amerika ist geteilt, „other" hat keinen Hub.
  "event-weather": new Set(["europe", "africa", "north-america", "south-america", "asia", "oceania"]),
  // Die Gipfeltabelle teilt Amerika ebenfalls und fuehrt zusaetzlich die Antarktis.
  mountains: new Set(["europe", "asia", "africa", "north-america", "south-america", "oceania", "antarctica"]),
};

/** Vertikalen mit einem `/<view>/country/<slug>`-Unterhub. */
export const COUNTRY_SUBHUB_VERTICALS: ReadonlySet<string> = new Set([
  "airport-weather",
  "beach-weather",
  "best-time-to-visit",
  "event-weather",
  "mountains",
  "ski-weather",
  "surf-spots",
]);

/**
 * Die ZWEI-SEGMENTIGEN Laender-Hubs: `/<view>/<slug>`, das Land direkt an Segment 2.
 *
 * Dieselbe Liste wie `COUNTRY_AT_2_HUB` in `country-canonical.ts` — dort ist sie die Antwort auf
 * „darf dieser Pfad umgeschluesselt werden?", hier auf „kann dieser Slug eine Seite sein?". Beide
 * Aussagen gelten fuer genau die Familien, deren Segment 2 ein Land IST, und `subhub-vocab.test.ts`
 * haelt die zwei Listen gleich, damit sie nicht auseinanderlaufen.
 *
 * Alle vier loesen ueber `countryCodeForSlug` auf (Ortsspeicher ODER Intl-Karte). Gemessen am
 * 04.10.2026 am Dev-Server, VOR dieser Sonde: `/country/atlantis` und `/severe-weather/atlantis`
 * antworteten 200 mit null `<h1>`.
 */
export const COUNTRY_HUB_VERTICALS: ReadonlySet<string> = new Set([
  "country",
  "best-weather",
  "severe-weather",
  "weather-records",
]);

/**
 * Jede Schreibweise eines Laender-Slugs, die irgendeine dieser Seiten annimmt.
 *
 * BEIDE RICHTUNGEN, und das ist der Punkt: die Seiten loesen ueber `countryCcFromSlug` auf (der
 * Intl-Slug, „turkiye"), der Ortsspeicher indexiert unter seinem eigenen Namen („turkey"), und
 * `canonicalCountryPath` leitet die Ladenschreibweise nur fuer die Familien in
 * `country-canonical.ts` um — `/beach-weather/country/turkey` ist nicht darunter und erreicht die
 * Seite unverwandelt. Wer hier nur eine der beiden Listen fuehrt, macht aus einem lebenden Hub
 * einen 404. Dazu die zurueckgezogenen Slugs, die weiter aufloesen sollen.
 */
const COUNTRY_SUBHUB_SLUGS: ReadonlySet<string> = (() => {
  const s = new Set<string>();
  // Die Intl-Haelfte VOLLSTAENDIG, nicht als 248er-Teilmenge: das ist genau der Rueckfall, den
  // `countryCodeForSlug` nimmt, wenn der Ortsspeicher nichts weiss (siehe intlCountrySlugs).
  for (const slug of intlCountrySlugs()) s.add(slug);
  // Dazu die Schreibweise des Ortsspeichers ("turkey", "the-netherlands") und ihre Intl-Form.
  for (const c of COUNTRIES_STATIC) {
    s.add(c.slug);
    const intl = countrySlugFromCode(c.cc);
    if (intl) s.add(intl);
  }
  for (const [retired] of RETIRED_COUNTRY_SLUGS) s.add(retired);
  return s;
})();

/** Ob dieser Laender-Slug auf einem Unterhub eine Seite sein KANN (Vokabular, nicht Mengentor). */
export function isKnownCountrySubhubSlug(slug: string): boolean {
  return COUNTRY_SUBHUB_SLUGS.has(slug);
}

/**
 * Ob dieser UN-PREFIXIERTE Pfad ein Unterhub mit einem Slug ist, der nie eine Seite sein kann.
 *
 * Erwartet genau drei Segmente (`/<view>/<kind>/<slug>`). Alles andere — andere Segmentzahl,
 * andere Vertikale, andere Zwischenstufe — ist nicht unsere Sache und faellt durch.
 */
export function isUnknownSubhubPath(path: string): boolean {
  const seg = path.split("/");
  if (seg[0] !== "") return false;
  // `/<view>/<land>` — die vier Laender-Hubs.
  if (seg.length === 3) {
    const [, view, slug] = seg;
    return !!slug && COUNTRY_HUB_VERTICALS.has(view) && !isKnownCountrySubhubSlug(slug);
  }
  if (seg.length !== 4) return false;
  const [, view, kind, slug] = seg;
  if (!slug) return false;
  if (kind === "continent") {
    const vocab = CONTINENT_SUBHUB_VOCAB[view];
    return vocab !== undefined && !vocab.has(slug);
  }
  if (kind === "country") {
    return COUNTRY_SUBHUB_VERTICALS.has(view) && !isKnownCountrySubhubSlug(slug);
  }
  return false;
}
