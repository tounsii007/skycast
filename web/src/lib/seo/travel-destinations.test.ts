// Guards for the marquee-name lookup that feeds every /best-time-to-visit hub.
//
// The cases are the four wrong cities the live continent hubs were offering on 04.10.2026, and
// the five European destinations that were on no hub at all. Both came out of one line that reads
// as obviously correct — `new Map(pool.map((c) => [c.name, c]))` — which is the reason this file
// exists rather than a comment.
import { describe, expect, it } from "vitest";
import { isPopularPick, pickByName } from "./travel-destinations";

type P = { name: string; countryCode: string; pop: number };

/** A gazetteer slice in the real order: population DESCENDING. */
const POOL: P[] = [
  { name: "Madrid", countryCode: "ES", pop: 3_200_000 },
  { name: "Barcelona", countryCode: "ES", pop: 1_600_000 },
  { name: "Athens", countryCode: "GR", pop: 664_000 },
  { name: "Valencia", countryCode: "ES", pop: 800_000 },
  { name: "Melbourne", countryCode: "AU", pop: 4_900_000 },
  { name: "München", countryCode: "DE", pop: 1_470_000 },
  { name: "Venezia", countryCode: "IT", pop: 260_000 },
  { name: "Barcelona", countryCode: "VE", pop: 420_000 },
  { name: "Valencia", countryCode: "VE", pop: 390_000 },
  { name: "Athens", countryCode: "US", pop: 127_000 },
  { name: "Melbourne", countryCode: "US", pop: 85_000 },
  { name: "Madrid", countryCode: "CO", pop: 80_000 },
];

describe("pickByName", () => {
  // THE FINDING. /best-time-to-visit/continent/americas was offering venezuela/barcelona,
  // colombia/madrid, united-states/athens and united-states/valencia as world-famous
  // destinations — and /best-time-to-visit/country/spain, whose cities those four are, listed six
  // islands and not one mainland city.
  it("a shared name resolves to the MOST populous, not the last in the list", () => {
    const got = pickByName(POOL, ["Barcelona", "Madrid", "Athens", "Valencia", "Melbourne"]);
    expect(got.map((c) => `${c.name}/${c.countryCode}`)).toEqual([
      "Barcelona/ES",
      "Madrid/ES",
      "Athens/GR",
      "Valencia/ES",
      "Melbourne/AU",
    ]);
  });

  // The regression it replaced, spelled out so nobody reinstates the one-liner: building the map
  // the obvious way keeps the LAST entry, and the pool is ordered the other way round.
  it("the map-the-obvious-way version would have picked the wrong four", () => {
    const naive = new Map(POOL.map((c) => [c.name, c] as const));
    for (const n of ["Barcelona", "Madrid", "Athens", "Valencia"]) {
      expect(naive.get(n)!.countryCode, `${n}: the naive map picks the small namesake`).not.toBe(
        pickByName(POOL, [n])[0].countryCode,
      );
    }
  });

  it("an entry may carry alternative spellings; the first match wins", () => {
    expect(pickByName(POOL, [["Munich", "München"]]).map((c) => c.name)).toEqual(["München"]);
    expect(pickByName(POOL, [["Venice", "Venezia"]]).map((c) => c.name)).toEqual(["Venezia"]);
    // The English name stays preferred where the gazetteer has it.
    expect(pickByName(POOL, [["Athens", "Athína"]]).map((c) => c.countryCode)).toEqual(["GR"]);
  });

  it("a name that matches nothing drops out quietly, and costs nothing", () => {
    expect(pickByName(POOL, ["Atlantis"])).toEqual([]);
    expect(pickByName(POOL, [["Atlantis", "El Dorado"]])).toEqual([]);
    expect(pickByName(POOL, ["Atlantis", "Madrid"]).map((c) => c.countryCode)).toEqual(["ES"]);
  });

  it("the result keeps the order the names were asked in", () => {
    expect(pickByName(POOL, ["Melbourne", "Madrid", "Athens"]).map((c) => c.name)).toEqual([
      "Melbourne",
      "Madrid",
      "Athens",
    ]);
  });

  it("an empty pool yields nothing rather than throwing", () => {
    expect(pickByName([], ["Madrid"])).toEqual([]);
  });
});

describe("isPopularPick still gates the curated strip", () => {
  it("keeps the allowed countries and the five named cities", () => {
    expect(isPopularPick("Madrid", "ES")).toBe(true);
    expect(isPopularPick("Dubai", "AE")).toBe(true);
    expect(isPopularPick("Lahore", "PK")).toBe(false);
    // Namesake protection applies to the five NAMED cities, which are the only way into the strip
    // from outside the allowed countries: a "Dubai" somewhere else does not inherit the pass.
    expect(isPopularPick("Dubai", "PK")).toBe(false);
    expect(isPopularPick("Tunis", "TN")).toBe(true);
    expect(isPopularPick("Tunis", "LY")).toBe(false);
  });
});
