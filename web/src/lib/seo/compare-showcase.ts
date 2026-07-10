// Curated popular /compare/<a>-vs-<b> pairs for the compare hub, grouped by theme.
// Slugs are the CANONICAL alphabetical bare-slug form (a < b) so they hit the indexed
// direction (compare-pairs.ts). City names are English (localized for display via
// localizedCity). All are major, globally-resolvable cities so no link 404s.
export interface CmpPair {
  a: string;
  b: string;
  slug: string;
}

export const COMPARE_GROUPS: Array<{ key: "rivals" | "holiday" | "capitals"; pairs: CmpPair[] }> = [
  {
    key: "rivals",
    pairs: [
      { a: "Berlin", b: "Munich", slug: "berlin-vs-munich" },
      { a: "Barcelona", b: "Madrid", slug: "barcelona-vs-madrid" },
      { a: "Milan", b: "Rome", slug: "milan-vs-rome" },
      { a: "Los Angeles", b: "New York", slug: "los-angeles-vs-new-york-city" },
      { a: "Kyoto", b: "Tokyo", slug: "kyoto-vs-tokyo" },
      { a: "Melbourne", b: "Sydney", slug: "melbourne-vs-sydney" },
      { a: "Lyon", b: "Marseille", slug: "lyon-vs-marseille" },
      { a: "London", b: "Manchester", slug: "london-vs-manchester" },
    ],
  },
  {
    key: "holiday",
    pairs: [
      { a: "Antalya", b: "Dubai", slug: "antalya-vs-dubai" },
      { a: "Cancún", b: "Miami", slug: "cancun-vs-miami" },
      { a: "Dubai", b: "Singapore", slug: "dubai-vs-singapore" },
      { a: "Bangkok", b: "Phuket", slug: "bangkok-vs-phuket" },
      { a: "Barcelona", b: "Nice", slug: "barcelona-vs-nice" },
      { a: "Málaga", b: "Palma", slug: "malaga-vs-palma" },
    ],
  },
  {
    key: "capitals",
    pairs: [
      { a: "London", b: "Paris", slug: "london-vs-paris" },
      { a: "Athens", b: "Rome", slug: "athens-vs-rome" },
      { a: "Lisbon", b: "Madrid", slug: "lisbon-vs-madrid" },
      { a: "Amsterdam", b: "Berlin", slug: "amsterdam-vs-berlin" },
      { a: "Prague", b: "Vienna", slug: "prague-vs-vienna" },
      { a: "Copenhagen", b: "Stockholm", slug: "copenhagen-vs-stockholm" },
      { a: "Dublin", b: "London", slug: "dublin-vs-london" },
      { a: "New York", b: "Tokyo", slug: "new-york-city-vs-tokyo" },
    ],
  },
];

/** Flat list of all pairs (for the ItemList / count). */
export const ALL_COMPARE_PAIRS: CmpPair[] = COMPARE_GROUPS.flatMap((g) => g.pairs);
