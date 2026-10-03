import { describe, it, expect, vi } from "vitest";
import {
  ALL_COMPARE_PAIRS,
  COMPARE_GROUPS,
  SHOWCASE_CANONICAL,
  SHOWCASE_PAIRS,
  hubPairSlug,
} from "./compare-showcase";
import { comparePairSlug } from "@/lib/slug";

/** Die beiden Haelften eines Paar-Slugs. */
const halves = (slug: string): [string, string] => {
  const i = slug.indexOf("-vs-");
  return [slug.slice(0, i), slug.slice(i + 4)];
};

// Der Ortsspeicher antwortet hier mit GENAU den Staedten der Hub-Liste, damit `topBySlug()` sie
// kennt und `ok()` sie durchlaesst — in der Produktion stehen sie ohnehin in `topWorldCities`,
// hier muessen sie gestellt werden. Alles andere bleibt leer: diese Datei prueft EINE Frage.
const HUB_SLUGS = [...new Set(ALL_COMPARE_PAIRS.flatMap((p) => halves(p.slug)))];
vi.mock("@/lib/forecast-server", () => ({
  getBriefsSparse: async (points: unknown[]) => points.map(() => ({ t: 20 }) as never),
}));
vi.mock("@/lib/db/seo", () => ({
  topWorldCities: async () =>
    HUB_SLUGS.map((s, i) => ({ name: s, countryCode: "DE", lat: i % 80, lon: i % 170, pop: 9_000_000 - i, slug: s })),
  primaryCityPerCountry: async () => [],
  topCitiesOf: async () => [],
  resolveBareSlug: async () => null,
}));

describe("compare-showcase — die kuratierte Hub-Liste", () => {
  it("ist nicht leer und hat eindeutige Slugs", () => {
    expect(ALL_COMPARE_PAIRS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(ALL_COMPARE_PAIRS.map((p) => p.slug)).size).toBe(ALL_COMPARE_PAIRS.length);
    expect(COMPARE_GROUPS.flatMap((g) => g.pairs).length).toBe(ALL_COMPARE_PAIRS.length);
  });

  it("jedes Paar bringt beide Laendercodes mit", () => {
    for (const p of ALL_COMPARE_PAIRS) {
      // Ohne Laendercode greift ein Exonym auch dort, wo EXONYM_CC es an ein anderes Land
      // bindet — und der Code entscheidet ausserdem, ob die Flagge im Chip steht.
      expect(p.aCc, p.slug).toMatch(/^[A-Z]{2}$/);
      expect(p.bCc, p.slug).toMatch(/^[A-Z]{2}$/);
    }
  });

  it("jeder Slug steht in der alphabetischen Form", () => {
    for (const p of ALL_COMPARE_PAIRS) {
      const [a, b] = halves(p.slug);
      expect(comparePairSlug(a, b), p.slug).toBe(p.slug);
    }
  });

  // Der Befund vom 04.10.2026: `los-angeles-vs-new-york-city` ist die alphabetische Form, das
  // Showcase-Paar steht aber in der anderen Richtung — die Route beantwortet den Zwilling mit
  // `noindex` und einem Canonical darauf. Der Hub verlinkte den Zwilling.
  it("der Verweis geht NIE auf einen alphabetischen Zwilling eines Showcase-Paares", () => {
    const twins = Object.keys(SHOWCASE_CANONICAL);
    expect(twins.length, "ohne Zwillinge prueft dieser Test nichts").toBeGreaterThan(0);
    for (const p of ALL_COMPARE_PAIRS) {
      expect(twins, `${p.slug} -> ${hubPairSlug(p)}`).not.toContain(hubPairSlug(p));
    }
    // Und die Abbildung greift wirklich bei mindestens einem Paar der Liste.
    const mapped = ALL_COMPARE_PAIRS.filter((p) => hubPairSlug(p) !== p.slug);
    expect(mapped.length).toBeGreaterThan(0);
    for (const p of mapped) expect(SHOWCASE_PAIRS).toContain(hubPairSlug(p));
  });

  // Das eigentliche Loch: die Hub-Liste und der indexierbare Korpus waren unverbunden. Sieben
  // der zweiundzwanzig Verweise antworteten in der Produktion mit `noindex, follow`.
  it("jedes Hub-Paar landet im kuratierten, indexierbaren Korpus", async () => {
    const { curatedComparePairs } = await import("./compare-pairs");
    const curated = new Set(await curatedComparePairs());
    expect(curated.size, "der Korpus ist leer — die Sonde laeuft ins Nichts").toBeGreaterThan(0);
    const missing = ALL_COMPARE_PAIRS.map(hubPairSlug).filter((s) => !curated.has(s));
    expect(missing).toEqual([]);
  }, 60_000);
});

describe("compare-showcase — das vorgefuehrte Paar", () => {
  it("wandert ueber die GANZE Liste, nicht ueber einen Ausschnitt", async () => {
    const { featuredHubPair } = await import("./compare-showcase");
    const seen = new Set<string>();
    for (let seed = 0; seed < ALL_COMPARE_PAIRS.length * 3; seed++) seen.add(featuredHubPair(seed)!.slug);
    expect(seen.size).toBe(ALL_COMPARE_PAIRS.length);
  });

  it("ist innerhalb eines ISR-Fensters stabil und haelt sich an die Liste", async () => {
    const { featuredHubPair } = await import("./compare-showcase");
    expect(featuredHubPair(7)!.slug).toBe(featuredHubPair(7)!.slug);
    expect(featuredHubPair(7 + ALL_COMPARE_PAIRS.length)!.slug).toBe(featuredHubPair(7)!.slug);
    // Eine Uhr, die vor 1970 steht, oder ein Bucket als Gleitkommazahl darf keinen
    // undefined-Zugriff ergeben — der Hub rendert sonst eine Karte ohne Paar.
    for (const seed of [-1, -999, 0.5, 1e9 + 0.7]) expect(featuredHubPair(seed)).toBeTruthy();
  });
});
