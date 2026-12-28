// Curated popular /compare/<a>-vs-<b> pairs for the compare hub, grouped by theme.
// Slugs are the CANONICAL alphabetical bare-slug form (a < b). City names are English (localized
// for display via localizedCity). All are major, globally-resolvable cities so no link 404s.
//
// ALPHABETISCH IST NICHT DASSELBE WIE INDEXIERT — hier stand, die alphabetische Form treffe
// "die indexierte Richtung", und das stimmt nur, solange das Paar nicht als Showcase in der
// ANDEREN Reihenfolge gefuehrt wird. `new-york-city-vs-los-angeles` ist so eine: der Hub
// verwies auf den alphabetischen Zwilling, und den beantwortet die Route mit `noindex` plus
// einem Canonical auf die Showcase-Form. Deshalb liegen `SHOWCASE_PAIRS` und
// `SHOWCASE_CANONICAL` jetzt HIER, neben der Liste, die sie betreffen, und `hubPairSlug` ist
// die eine Stelle, die den Verweis bildet. compare-pairs.ts reicht beide unveraendert weiter —
// dort sind sie serverseitig, hier sind sie auch in einer Client-Ansicht benutzbar.
import { comparePairSlug } from "@/lib/slug";

// Established, already-known comparison URLs — kept as the canonical form for their pair.
export const SHOWCASE_PAIRS = [
  "london-vs-paris",
  "new-york-city-vs-los-angeles",
  "tokyo-vs-singapore",
  "dubai-vs-doha",
  "barcelona-vs-rome",
];

// Some showcase slugs are stored in NON-alphabetical order (e.g. "tokyo-vs-singapore", whose
// canonical alphabetical form is "singapore-vs-tokyo") because that URL may already rank. Their
// alphabetical twin is the SAME comparison and must consolidate onto the showcase URL — otherwise
// BOTH get indexed self-canonical (duplicate content). This maps the alphabetical twin slug →
// its showcase slug so the page canonicalizes the twin to the showcase form + noindexes it, and
// isIndexableComparePair rejects the twin (it is represented by the showcase entry, which the
// generator already emits in its place via the showcase skip-set).
export const SHOWCASE_CANONICAL: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const s of SHOWCASE_PAIRS) {
    const [a, b] = s.split("-vs-");
    if (!a || !b) continue;
    const bare = comparePairSlug(a, b);
    if (bare !== s) m[bare] = s; // non-alphabetical showcase → alphabetical twin maps to it
  }
  return m;
})();
export interface CmpPair {
  a: string;
  b: string;
  slug: string;
  /** ISO-3166 alpha-2 der beiden Orte.
   *
   *  Zwei Gruende, warum das nicht optional ist. Erstens braucht `localizedCity` den Laendercode,
   *  sonst greift ein Exonym auch dort, wo EXONYM_CC es an ein anderes Land bindet — die Liste
   *  war bisher „kuratiert genug", dass es gutging, und genau diese Begruendung stand als
   *  Kommentar in der Hub-Ansicht. Zweitens sagt der VERGLEICH der beiden Codes etwas: ein
   *  Staedteduell im selben Land ist eine andere Frage als zwei Hauptstaedte, und die Flagge
   *  steht deshalb nur dort, wo sie zwei verschiedene Laender unterscheidet. */
  aCc: string;
  bCc: string;
}

export const COMPARE_GROUPS: Array<{ key: "rivals" | "holiday" | "capitals"; pairs: CmpPair[] }> = [
  {
    key: "rivals",
    pairs: [
      { a: "Berlin", b: "Munich", slug: "berlin-vs-munich", aCc: "DE", bCc: "DE" },
      { a: "Barcelona", b: "Madrid", slug: "barcelona-vs-madrid", aCc: "ES", bCc: "ES" },
      { a: "Milan", b: "Rome", slug: "milan-vs-rome", aCc: "IT", bCc: "IT" },
      { a: "Los Angeles", b: "New York", slug: "los-angeles-vs-new-york-city", aCc: "US", bCc: "US" },
      { a: "Kyoto", b: "Tokyo", slug: "kyoto-vs-tokyo", aCc: "JP", bCc: "JP" },
      { a: "Melbourne", b: "Sydney", slug: "melbourne-vs-sydney", aCc: "AU", bCc: "AU" },
      { a: "Lyon", b: "Marseille", slug: "lyon-vs-marseille", aCc: "FR", bCc: "FR" },
      { a: "London", b: "Manchester", slug: "london-vs-manchester", aCc: "GB", bCc: "GB" },
    ],
  },
  {
    key: "holiday",
    pairs: [
      { a: "Antalya", b: "Dubai", slug: "antalya-vs-dubai", aCc: "TR", bCc: "AE" },
      { a: "Cancún", b: "Miami", slug: "cancun-vs-miami", aCc: "MX", bCc: "US" },
      { a: "Dubai", b: "Singapore", slug: "dubai-vs-singapore", aCc: "AE", bCc: "SG" },
      { a: "Bangkok", b: "Phuket", slug: "bangkok-vs-phuket", aCc: "TH", bCc: "TH" },
      { a: "Barcelona", b: "Nice", slug: "barcelona-vs-nice", aCc: "ES", bCc: "FR" },
      { a: "Málaga", b: "Palma", slug: "malaga-vs-palma", aCc: "ES", bCc: "ES" },
    ],
  },
  {
    key: "capitals",
    pairs: [
      { a: "London", b: "Paris", slug: "london-vs-paris", aCc: "GB", bCc: "FR" },
      { a: "Athens", b: "Rome", slug: "athens-vs-rome", aCc: "GR", bCc: "IT" },
      { a: "Lisbon", b: "Madrid", slug: "lisbon-vs-madrid", aCc: "PT", bCc: "ES" },
      { a: "Amsterdam", b: "Berlin", slug: "amsterdam-vs-berlin", aCc: "NL", bCc: "DE" },
      { a: "Prague", b: "Vienna", slug: "prague-vs-vienna", aCc: "CZ", bCc: "AT" },
      { a: "Copenhagen", b: "Stockholm", slug: "copenhagen-vs-stockholm", aCc: "DK", bCc: "SE" },
      { a: "Dublin", b: "London", slug: "dublin-vs-london", aCc: "IE", bCc: "GB" },
      { a: "New York", b: "Tokyo", slug: "new-york-city-vs-tokyo", aCc: "US", bCc: "JP" },
    ],
  },
];

/** Flat list of all pairs (for the ItemList / count). */
export const ALL_COMPARE_PAIRS: CmpPair[] = COMPARE_GROUPS.flatMap((g) => g.pairs);

/**
 * Die URL, auf die ein Hub-Paar zeigen MUSS.
 *
 * Steht das Paar als Showcase in der nicht-alphabetischen Reihenfolge, ist der alphabetische
 * Slug der Zwilling — `noindex`, kanonisiert auf die Showcase-Form. Ein Hub, der seine eigene
 * Auswahl dorthin verlinkt, schickt Googlebot auf eine Seite, die „nicht indexieren" sagt.
 * Jeder Verweis auf ein Hub-Paar geht durch diese Funktion.
 */
export const hubPairSlug = (p: CmpPair): string => SHOWCASE_CANONICAL[p.slug] ?? p.slug;

/**
 * Welches Paar der Hub gerade vorfuehrt.
 *
 * `seed` ist das ISR-Fenster, nicht der Zufall: innerhalb eines Fensters zeigen alle Abrufe
 * dasselbe Paar (der Crawler sieht, was der Leser sieht), ueber den Tag wandert es durch die
 * ganze Liste. Eine eigene Funktion, weil die naheliegende Alternative — eine feste Stelle in
 * einer festen Liste — auf derselben Seite schon einmal dazu gefuehrt hat, dass jeder Besucher
 * dieselbe Stadt bekam (der „Meine Stadt vergleichen"-Knopf, bis v1.36.53).
 */
export function featuredHubPair(seed: number): CmpPair | null {
  if (!ALL_COMPARE_PAIRS.length) return null;
  const i = ((Math.trunc(seed) % ALL_COMPARE_PAIRS.length) + ALL_COMPARE_PAIRS.length) % ALL_COMPARE_PAIRS.length;
  return ALL_COMPARE_PAIRS[i];
}
