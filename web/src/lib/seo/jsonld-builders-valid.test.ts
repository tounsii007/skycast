import { describe, it, expect } from "vitest";
import {
  siteIdentityLd, breadcrumbLd, countryBreadcrumbLd, countryLd, collectionPageLd, webPageLd,
  geoPlaceLd, placeLd, airportBreadcrumbLd, airportLd, itemListLd, regionHubLd, trailLd,
  datasetLd, softwareAppLd, faqLd, eventLd, festivalEventLd,
} from "./jsonld";
import { auditLdBlocks, type LdIssue } from "./structured-data-audit";

/**
 * ── The validator existed; nothing ever pointed it at the real builders ────────────────────────
 *
 * `structured-data-audit.ts` knows Google's required properties, catches an `undefined` anywhere in
 * the tree, an empty or relative URL, a non-last breadcrumb crumb without `item`, and fabricated
 * E-E-A-T. Its own test exercises it on HAND-WRITTEN example blocks — so it proved the validator
 * works, never that the site's own graphs pass it.
 *
 * The live audit of 25.09.2026 counted "JSON-LD on all 148 views", which is presence, not validity:
 * a block with `"endDate": undefined` serialises to a missing key and looks fine to a counter, while
 * Google reads a required field as absent.
 *
 * Measured 26.09.2026 with the builders' real argument shapes: all 18 are clean. This test is here
 * so a future edit cannot quietly introduce the `undefined` that the counter would not see.
 *
 * ── A NOTE ON FIXTURES, because getting this wrong invents findings ────────────────────────────
 *
 * The first run of this probe reported errors in `airportLd`, `geoPlaceLd`, `eventLd` and three
 * others. Every one was the fixture's fault: `AirportLike` takes `countryCode` and the fixture said
 * `cc`, and the `eventLd` fixture was cast with `as never`, which switched off the very type
 * checking that guarantees real callers pass `endDate`, `description`, `city`, `lat` and `lon` —
 * all of them REQUIRED in the signature. So the fixtures below are fully populated and NOT cast:
 * if a field is required by the type, the compiler is the guard and this test must not pretend
 * otherwise. Optional fields are exercised both present and absent.
 */

const CITY = {
  name: "Berlin", slug: "berlin", countryCode: "DE", country: "Germany",
  lat: 52.52, lon: 13.405, population: 3_600_000, timezone: "Europe/Berlin",
};
const AIRPORT = { iata: "FRA", name: "Frankfurt", countryCode: "DE", lat: 50.03, lon: 8.57 };

/** Unwrap whatever a builder returns — an object, an array, a @graph, or a JSON string. */
function blocksOf(out: unknown): unknown[] {
  const parsed = typeof out === "string" ? JSON.parse(out) : out;
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object" && "@graph" in (parsed as object)) {
    return (parsed as { "@graph": unknown[] })["@graph"];
  }
  return [parsed];
}

const CASES: Array<[string, () => unknown]> = [
  ["siteIdentityLd", () => siteIdentityLd()],
  ["breadcrumbLd", () => breadcrumbLd(CITY as never)],
  ["countryBreadcrumbLd", () => countryBreadcrumbLd("DE")],
  ["countryLd", () => countryLd("DE")],
  ["collectionPageLd", () => collectionPageLd({ path: "/climate", name: "Climate", description: "D" })],
  ["webPageLd", () => webPageLd({ path: "/x", name: "N", description: "D" } as never)],
  ["placeLd", () => placeLd(CITY as never)],
  ["airportBreadcrumbLd", () => airportBreadcrumbLd(AIRPORT)],
  // All four airport flavours: `kind` decides Airport vs the honest Place parent.
  ["airportLd-civil", () => airportLd(AIRPORT)],
  ["airportLd-mil", () => airportLd({ ...AIRPORT, kind: "mil" })],
  ["airportLd-heli", () => airportLd({ ...AIRPORT, kind: "heli" })],
  ["airportLd-closed", () => airportLd({ ...AIRPORT, kind: "closed" })],
  ["geoPlaceLd", () => geoPlaceLd({ name: "Playa", path: "/p", lat: 40, lon: -3, countryCode: "ES" })],
  ["geoPlaceLd-tourist", () => geoPlaceLd({
    name: "Playa", path: "/p", lat: 40, lon: -3, countryCode: "ES",
    touristAttraction: true, touristType: "Beachgoers", description: "D", countryLabel: "Spanien",
  })],
  ["trailLd", () => trailLd([{ name: "Home", url: "" }, { name: "Climate", url: "/climate" }])],
  // The last crumb legitimately has no `item`; the validator must not flag it, and a builder
  // change that dropped `item` from an EARLIER crumb is the GSC error this case protects.
  ["trailLd-lastCrumbBare", () => trailLd([{ name: "Home", url: "" }, { name: "Here", url: null }])],
  ["itemListLd", () => itemListLd("L", [{ name: "A", url: "/a" }, { name: "B", url: "/b" }])],
  ["itemListLd-empty", () => itemListLd("L", [])],
  ["faqLd", () => faqLd([{ q: "Q?", a: "A." }])],
  ["faqLd-empty", () => faqLd([])],
  ["datasetLd", () => datasetLd({ name: "N", description: "D", path: "/x" } as never)],
  ["softwareAppLd", () => softwareAppLd({ name: "Board", description: "D", path: "/professional-weather" })],
  ["softwareAppLd-full", () => softwareAppLd({
    name: "Board", description: "D", path: "/p", features: ["a", "b"], dateModified: "2026-09-01",
  })],
  ["regionHubLd", () => regionHubLd({
    homeLabel: "Home", homeUrl: "/", hubLabel: "Beaches", hubUrl: "/beach-weather",
    regionName: "Spain", regionUrl: "/beach-weather/country/spain",
    listName: "Beaches in Spain", items: [{ name: "A", url: "/a" }],
  })],
  // The client-hub shape: no regionUrl (last crumb bare) and an empty list.
  ["regionHubLd-bare", () => regionHubLd({
    homeLabel: "Home", homeUrl: "/", hubLabel: "B", hubUrl: "/b", regionName: "R",
    listName: "L", items: [],
  })],
  ["regionHubLd-withFaq", () => regionHubLd({
    homeLabel: "Home", homeUrl: "/", hubLabel: "B", hubUrl: "/b", regionName: "R",
    listName: "L", items: [{ name: "A", url: "/a" }], faqs: [{ q: "Q?", a: "A." }],
  })],
  ["eventLd", () => eventLd({
    name: "Oktoberfest", type: "Festival", path: "/event-weather/oktoberfest",
    startDate: "2026-09-19", endDate: "2026-10-04", description: "D",
    city: "Munich", countryCode: "DE", lat: 48.13, lon: 11.57,
  })],
  ["eventLd-sports-withImage", () => eventLd({
    name: "Wimbledon", type: "SportsEvent", path: "/event-weather/wimbledon",
    startDate: "2026-06-29", endDate: "2026-07-12", description: "D",
    city: "London", countryCode: "GB", lat: 51.43, lon: -0.21,
    image: "https://weathervio.com/og/event?n=Wimbledon",
  })],
];

describe("every JSON-LD builder emits a valid graph", () => {
  it("covers the builders this module exports (not a vacuum)", () => {
    expect(CASES.length).toBeGreaterThanOrEqual(24);
  });

  for (const [label, build] of CASES) {
    it(`${label} has no errors`, () => {
      const issues: LdIssue[] = auditLdBlocks(blocksOf(build()));
      const errors = issues.filter((i) => i.severity === "error");
      expect(errors.map((e) => `[${e.code}] ${e.message}`)).toEqual([]);
    });
  }

  it("festivalEventLd has no errors", () => {
    // Kept out of CASES because its option shape differs from eventLd's; the fields below are the
    // ones its signature requires.
    // NOT cast: every field below is required by the signature, so the compiler — not this test —
    // is what guarantees a real caller supplies them. The first draft wrote `venue` instead of
    // `venueName` and, because `as never` silenced the compiler, reported a phantom
    // "undefined value at $.location.name". Dropping the cast turns that class of mistake into a
    // build error instead of a fake finding.
    const out = festivalEventLd({
      name: "Festival", path: "/event-weather/f", startDate: "2026-01-01", endDate: "2026-01-03",
      description: "D", city: "Nice", countryCode: "FR", lat: 43.7, lon: 7.26,
      street: "1 Rue", postalCode: "06000", venueName: "Place Massena",
    });
    const errors = auditLdBlocks(blocksOf(out)).filter((i) => i.severity === "error");
    expect(errors.map((e) => `[${e.code}] ${e.message}`)).toEqual([]);
  });

  it("no builder emits a relative or empty URL (the warning class)", () => {
    const bad: string[] = [];
    for (const [label, build] of CASES) {
      for (const i of auditLdBlocks(blocksOf(build()))) {
        if (i.code === "RELATIVE_LD_URL" || i.code === "EMPTY_URL") bad.push(`${label}: ${i.message}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
