import { describe, it, expect, vi } from "vitest";

// The three micro-niche families gate their PAGES at 300k with microNicheRobots, which has no
// admin-seat exemption. The sitemap asked the place store for the same floor through the DEFAULT
// predicate, which does (`population >= ? OR feature_code IN (PPLC, PPLA, PPLA2, PPLA3)`) — so all
// ~46k admin seats came back regardless of population and went into the sitemap as noindex URLs:
// 47,280 entries per family, 141,840 of 326,806 total, 43% of the sitemap, every one noindex.
// Sampled live 17.08.2026: 18/18 `noindex, follow`. This pins the strict floor.
//
// The fixture models the store's two predicates rather than the data: `strict` is a pure
// population test, the default one additionally lets an admin seat through at any population.

const calls: Array<{ minPop: number; cap: number; strict: boolean }> = [];

// A capital-of-a-tiny-province: an admin seat far below either floor. The default predicate
// returns it, the strict one must not.
const ADMIN_SEAT = "/weather/latvia/vilani";
const BIG_CITY = "/weather/germany/munich"; // 1.5M — above both floors, in either predicate
const MID_CITY = "/weather/germany/kassel"; // 200k — clears 50k, misses the 300k micro floor

vi.mock("@/lib/db/seo", () => ({
  allCountrySlugs: async () => ["germany", "latvia"],
  cityCounts: async () => ({ DE: 100, LV: 100 }),
  topCityPaths: async (n: number) =>
    Array.from({ length: Math.min(n, 10) }, (_, i) => `/weather/germany/city${i}`),
  cityPathsAbovePop: async (minPop: number, cap: number, strict = false) => {
    calls.push({ minPop, cap, strict });
    const pop: Record<string, number> = { [BIG_CITY]: 1_512_000, [MID_CITY]: 200_000, [ADMIN_SEAT]: 3_200 };
    const isAdminSeat = (p: string) => p === ADMIN_SEAT;
    return [BIG_CITY, MID_CITY, ADMIN_SEAT].filter((p) =>
      strict ? pop[p] >= minPop : pop[p] >= minPop || isAdminSeat(p),
    );
  },
  topWorldCities: async (n: number) =>
    Array.from({ length: Math.min(n, 10) }, (_, i) => ({
      name: `City${i}`, countryCode: "DE", lat: i, lon: i, pop: 100_000 - i, slug: `city${i}`,
    })),
  primaryCityPerCountry: async () =>
    [{ name: "Berlin", countryCode: "DE", lat: 52, lon: 13, pop: 3_000_000, slug: "berlin" }],
  topCitiesOf: async (cc: string, n: number) =>
    Array.from({ length: Math.min(n, 5) }, (_, i) => ({
      name: `${cc}City${i}`, countryCode: cc, lat: i, lon: i, pop: 100_000 - i, slug: `${cc.toLowerCase()}-city${i}`,
    })),
  looseCitySlug: async (c: { slug: string }) => c.slug,
  regionHubPaths: async () => ["/weather/germany/bavaria"],
  // Shadowed same-name twins get their own category (v1.20.41); the floor is applied in the
  // store, so the mock just returns one path to prove it is wired through.
  shadowedCityPaths: async () => ["/weather/germany/hesse/friedberg"],
  resolveBareSlug: async () => null,
}));

import { nonCityCategories, VARIANT_SITEMAP_MIN_POP } from "./sitemap-source";
import { MICRO_NICHE_MIN_POP, SECONDARY_CITY_MIN_POP } from "./robots";
import { VARIANT_MIN_POP } from "./forecast-variant";
import { isNoindexPath } from "./search-surface";

const MICRO_FAMILIES = ["soaring-weather", "forecast-confidence", "air-quality-history"] as const;

async function pathsOf(key: string): Promise<string[]> {
  const cats = await nonCityCategories();
  const c = cats.find((cat) => cat.key === key);
  expect(c, `category ${key} disappeared`).toBeDefined();
  return c!.build();
}

describe("micro-niche sitemap families mirror their own page gate", () => {
  it("asks the place store for the micro floor STRICTLY, and the secondary floor loosely", async () => {
    await nonCityCategories();
    const micro = calls.filter((c) => c.minPop === MICRO_NICHE_MIN_POP);
    expect(micro.length, "no call at the micro-niche floor").toBeGreaterThan(0);
    for (const c of micro) expect(c.strict, "micro-niche floor must drop the admin-seat exemption").toBe(true);

    // The secondary floor is asked BOTH ways, and which family gets which is the whole policy:
    // the exemption survives where a page is the first one a place has, and is dropped where the
    // page is a second, third or fourth. Pinning the call shapes here is what stops one of the two
    // from quietly disappearing; the families themselves are checked below.
    const secondary = calls.filter((c) => c.minPop === SECONDARY_CITY_MIN_POP && c.cap === 100_000);
    expect(secondary.some((c) => !c.strict), "the loose secondary predicate is gone").toBe(true);
    expect(secondary.some((c) => c.strict), "the strict secondary predicate is gone").toBe(true);

    // The FORECAST VARIANTS do not. A district capital earns its forecast page; it does not earn
    // four more URLs for tomorrow/weekend/14-days/hourly, which its own city page already shows.
    // Measured 06.09.2026: ~44,700 of the 56,911 entries per family sit below the floor the
    // exemption waived, ~178,600 URLs across the four variants.
    const variantCall = calls.filter((c) => c.minPop === VARIANT_SITEMAP_MIN_POP && c.cap === 500_000);
    expect(variantCall.length, "no call for the forecast variants").toBeGreaterThan(0);
    for (const c of variantCall) expect(c.strict, "forecast variants must drop the admin-seat exemption").toBe(true);
  });

  it("keeps the forecast variants of a big city and drops the admin seat's", async () => {
    const variants = await pathsOf("variants");
    expect(variants).toContain(`${BIG_CITY}/tomorrow`);
    expect(variants, "an admin seat below 50k must not get four more near-duplicate URLs")
      .not.toContain(`${ADMIN_SEAT}/tomorrow`);
  });

  // 19.09.2026: /faq, /outdoor-weather, /weather-history und /long-range-forecast sind im
  // RUHESTAND (retired-views) — noindex,follow und aus der Sitemap. Die Vorhersage-Varianten
  // (/tomorrow, /weekend, /14-days, /hourly) bleiben in derselben Kategorie, also ist der Test
  // darueber weiterhin der richtige; dieser haelt die Gegenrichtung.
  it("bewirbt die vier Varianten-Familien nicht mehr", async () => {
    const variants = await pathsOf("variants");
    for (const fam of ["faq", "outdoor-weather", "weather-history", "long-range-forecast"]) {
      expect(variants.filter((p) => p.startsWith(`/${fam}/`)).length, `${fam} steht noch drin`).toBe(0);
    }
    // Gegenprobe: die Kategorie ist nicht einfach leer.
    expect(variants.length, "die Kategorie ist ganz verschwunden").toBeGreaterThan(0);
  });

  // GSC 06.08.–14.09.2026: /tomorrow + /hourly earned 658 impressions site-wide from a 96k-URL
  // category. The sitemap lists variants for the largest cities only; the pages keep VARIANT_MIN_POP.
  it("lists forecast variants only from the sitemap floor, not the page floor", async () => {
    const variants = await pathsOf("variants");
    expect(VARIANT_SITEMAP_MIN_POP).toBeGreaterThan(VARIANT_MIN_POP);
    expect(variants, "a 200k city's variants are back in the sitemap").not.toContain(`${MID_CITY}/tomorrow`);
  });



  // Retired 16.09.2026 (lib/seo/retired-views.ts): the whole category leaves the sitemap, so its
  // chunk files 404 and Google stops fetching them.
  it.each([...MICRO_FAMILIES, "wind-energy", "mountain-weather"])("%s is retired — no sitemap category at all", async (family) => {
    const cats = await nonCityCategories();
    expect(cats.find((c) => c.key === family), `${family} is back in the sitemap`).toBeUndefined();
  });

  // The nine secondary verticals used to keep the exemption. They no longer do: the argument for it
  // is about the page a place gets FIRST, and none of these is that page. Measured 06.09.2026,
  // ~44,700 of the 56,911 entries per family were below the 50k floor the exemption waived —
  // ~402,400 URLs across the nine, every one a template with a different name in it.
  // 19.09.2026: diese sieben werden NICHT MEHR BEWORBEN (search-surface.ts). Der Unterschied zum
  // Ruhestand darueber ist der ganze Punkt und steht deshalb hier als Zusicherung: die Seiten
  // bleiben indexierbar und verlinkt, nur die Sitemap-Kategorie faellt weg. Der 50k-Boden, den
  // dieser Test bisher hielt, gilt fuer die SEITEN unveraendert weiter — er wird jetzt dort
  // geprueft, wo er entschieden wird (robots.test.ts), und nicht mehr an einer Kategorie, die
  // es nicht mehr gibt.
  it.each(["air-quality", "solar", "rain-nowcast", "heat-stress",
    "farming-weather", "fire-weather", "uv-index", "surf-weather", "compare"])(
    "%s wird nicht mehr beworben — aber nicht stillgelegt",
    async (family) => {
      const cats = await nonCityCategories();
      expect(cats.find((c) => c.key === family), `${family} steht noch im Verzeichnis`).toBeUndefined();
      // Und die Seite bleibt indexierbar: isNoindexPath darf sie NICHT bejahen.
      const seg = family === "solar" ? "solar-weather" : family;
      expect(isNoindexPath(`/${seg}/germany/munich`), `${family} wurde versehentlich stillgelegt`).toBe(false);
    },
  );
});
