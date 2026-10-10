import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { REPORTED_CATEGORY } from "./sitemap-reported";

/**
 * RATCHET — every sitemap category must declare WHICH page gate it mirrors.
 *
 * The sitemap and the page decide the same question twice: may this URL be indexed? When the two
 * answers drift, the sitemap advertises a `noindex` page, which is the single most common defect
 * this property has produced. Measured live:
 *
 *   17.09.2026  shadowed-cities  12 of 20 sampled entries noindex (sitemap floor 10k, page 20k)
 *   17.09.2026  airports          1 click on 8,839 advertised URLs, most of them tiny fields
 *   18.09.2026  pollen            8 of 20 sampled entries noindex (backend breaker, api 1.3.4)
 *
 * This test cannot fetch a page, so it does not prove parity. What it does is make the claim
 * EXPLICIT and force a new category to state it: add a category to `defs` in sitemap-source.ts
 * without listing it here and this test fails. The empirical half is the live sweep
 * (scratchpad/fullsweep.py), whose result belongs in the note next to each entry.
 */
const SRC = resolve(__dirname, "sitemap-source.ts");

/** category key → the gate the PAGE applies, i.e. what the builder has to mirror. */
const DECLARED_GATE: Record<string, string> = {
  countries: "country hub renders a list; indexable whenever the country has cities",
  "region-hubs": "REGION_HUB_MIN_CITIES — the hub needs ≥10 cities, same test the page runs",
  "shadowed-cities": "shadowedTwinSitemapMinPop() = max(SHADOWED_TWIN_MIN_POP, PRIMARY_CITY_MIN_POP) — primaryCityRobots",
  "compare-picks": "curatedComparePairs() + pairsWithLiveData — isIndexableComparePair + compareDataAvailable",
  // ZWEI Ebenen in einer Kategorie, und die zweite hatte bis zum 11.10.2026 ueberhaupt kein
  // Tor — der AdSense-Pruefcrawl vom 01.10. landete auf 14 fast leeren Laenderseiten.
  airports:
    "zwei Ebenen: isIndexableAirport (curated hubs + bookable size class ≥2) — AirportWeatherView robots; UND isIndexableAirportCountry (≥3 indexierbare Flughaefen je Land) — airportCountryMetadata robots, nachgeprueft in sitemap-source.test.ts und airport-country-floor.test.ts",
  climate: "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasClimateData",
  "climate-risk": "same city floor as /climate; the risk profile derives from the same normals",
  "climate-change": "same city floor; projections exist wherever the normals do",
  "best-weather": "curated ranking pages, no per-city fan-out",
  "air-quality": "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasAirQualityData",
  solar: "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasSolarData",
  mountains: "one page per curated summit — MountainPage robots",
  "rain-nowcast": "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasNowcastData",
  "heat-stress": "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasHeatStressData",
  "farming-weather": "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasFarmingData",
  "surf-weather": "coastal-proximity set ∩ city floor — cityDataRobots + hasSurfData",
  "fire-weather": "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasFireData",
  "uv-index": "cityPathsAbovePop(SECONDARY_CITY_MIN_POP, strict) — cityDataRobots + hasUvData",
  pollen: "POLLEN_CC coverage ∩ city floor — cityDataRobots + isPollenCoverage + hasPollenData",
  "flood-risk": "river cities — cityDataRobots + hasFloodData",
  travel: "curated destinations + best-time cities — cityDataRobotsLang",
  maps: "static map hubs",
  variants: "VARIANT_SITEMAP_MIN_POP (sitemap) over VARIANT_MIN_POP (page) — deliberately stricter",
  // ZWEI Fragen, nicht eine — und das ist am 05.10.2026 live auseinandergelaufen. Die Sitemap
  // fragt, ob ein `lg:`-Zeiger EXISTIERT; die Seite fragt, ob `newsRanking(slug)` ihr am Ende
  // >= NEWS_MIN_ROWS Zeilen liefert. Das faellt zusammen, solange der Cache antwortet, und laeuft
  // auseinander, sobald er es nicht tut: `cacheGet` beantwortet Fehlschlag wie Fehltreffer mit
  // `null` (kv-cache, fail-open), die beiden Tore lesen dieses eine mehrdeutige `null` in
  // ENTGEGENGESETZTE Richtungen (Sitemap: Thema fallen lassen; Seite: noindex), und `revalidate =
  // 3600` friert die Antwort der Seite danach eine Stunde ein. Gemessen: news-0.xml bot genau
  // /weather-news/heatwave-australia an — die Seite trug noindex und 0 Ortslinks.
  news: "hasLastGood(topic) ADVERTISES; die Seite indexiert erst bei newsRanking().value.length >= NEWS_MIN_ROWS — nicht dieselbe Frage, siehe den Einbruch-Waechter in sitemap-http.ts",
  events: "curated events with live copy",
  compare: "budgetedComparePairs + pairsWithLiveData — isIndexableComparePair",
  // Das eine Gatter, das nicht nachgebildet, sondern GEMESSEN wurde: jede der Zeilen in
  // sitemap-reported.ts ist am 03.10.2026 mit bingbot-UA abgerufen worden (200, self-canonical,
  // kein noindex). Von Hand gefuehrt und genau deshalb hier ausdruecklich benannt — eine Liste
  // ohne Regel darf nicht durchrutschen, nur weil sie kurz ist.
  "reported-missing": "von Hand gefuehrt, je Zeile live geprueft (200/self-canonical/index) — sitemap-reported.ts",
};

/** Retired views (lib/seo/retired-views.ts) must NOT appear as categories at all. */
const RETIRED_KEYS = ["wind-energy", "soaring-weather", "forecast-confidence", "air-quality-history", "mountain-weather"];

function categoryKeys(): string[] {
  const src = readFileSync(SRC, "utf8");
  const start = src.indexOf("const defs: Array<[string, number, string[]]> = [");
  expect(start, "the category table moved — update this test").toBeGreaterThan(0);
  const end = src.indexOf("\n  ];", start);
  return [
    ...[...src.slice(start, end).matchAll(/^\s*\["([a-z-]+)",/gm)].map((m) => m[1]),
    // Die Einzelmeldungen stehen NICHT in der Tabelle: ihre Liste ist eine Differenz gegen den
    // fertigen Bestand und entsteht erst in nonCityCategories (dort begruendet). Eine Kategorie
    // ist sie trotzdem — also hier mitzaehlen, sonst erklaert der Waechter sie fuer nicht
    // vorhanden und beide Richtungen seiner Pruefung gehen ins Leere.
    REPORTED_CATEGORY,
  ];
}

describe("sitemap categories declare the page gate they mirror", () => {
  it("every category in sitemap-source has a declared gate here", () => {
    const undeclared = categoryKeys().filter((k) => !(k in DECLARED_GATE) && !RETIRED_KEYS.includes(k));
    expect(undeclared, `add these to DECLARED_GATE with the page gate they mirror: ${undeclared.join(", ")}`).toEqual([]);
  });

  // The table still HOLDS the retired keys; the builder drops them at runtime, which
  // sitemap-micro-niche-floor.test.ts asserts against the built categories. What must never
  // disappear is the filter itself, so pin it here.
  //
  // Seit dem 19.09.2026 sind es DREI Siebe und nicht mehr eines: Ruhestand (die Seite ist
  // noindex), Stilllegung (die Seite bleibt, nur die Sitemap nicht) und die Pfadpruefung je
  // Eintrag. Alle drei werden hier festgehalten — ein Sieb, das jemand herausnimmt, faellt auf.
  it("the builder filters retired views out of the category table", () => {
    const src = readFileSync(SRC, "utf8");
    expect(src).toContain("!isRetiredPath(`/${key}/`)");
    expect(src).toContain("!SUPPRESSED_CATEGORIES.has(key)");
    expect(src).toContain("isNoindexPath(path)");
  });

  it("every declared gate still matches a real category (no stale entries)", () => {
    const keys = new Set(categoryKeys());
    const stale = Object.keys(DECLARED_GATE).filter((k) => !keys.has(k));
    expect(stale, `these categories no longer exist: ${stale.join(", ")}`).toEqual([]);
  });
});
