import { describe, it, expect } from "vitest";
import { continentOf, interleaveByContinent, pickAcrossContinents } from "./continents";

describe("continentOf — ISO alpha-2 → continent bucket", () => {
  it("places representative countries on the right continent", () => {
    expect(continentOf("DE")).toBe("Europe");
    expect(continentOf("FR")).toBe("Europe");
    expect(continentOf("EG")).toBe("Africa");
    expect(continentOf("ZA")).toBe("Africa");
    expect(continentOf("US")).toBe("N.America");
    expect(continentOf("MX")).toBe("N.America");
    expect(continentOf("BR")).toBe("S.America");
    expect(continentOf("AR")).toBe("S.America");
    expect(continentOf("JP")).toBe("Asia");
    expect(continentOf("AE")).toBe("Asia"); // Middle East → Asia
    expect(continentOf("AU")).toBe("Oceania");
    expect(continentOf("NZ")).toBe("Oceania");
  });

  it("is case-insensitive and falls back to Other for unknowns", () => {
    expect(continentOf("us")).toBe("N.America");
    expect(continentOf("ZZ")).toBe("Other");
    expect(continentOf("")).toBe("Other");
  });

  it("covers every inhabited continent the user asked for", () => {
    const seen = new Set(["DE", "EG", "US", "BR", "JP", "AU"].map(continentOf));
    for (const c of ["Europe", "Africa", "N.America", "S.America", "Asia", "Oceania"]) {
      expect(seen.has(c as never)).toBe(true);
    }
  });
});

// A Europe-heavy source list (mirrors the real CITIES ordering) to prove the ranking
// never reads as all-European even when Europe dominates the front / the load is partial.
const EUROPE_HEAVY = [
  ...["ES", "FR", "IT", "DE", "GB", "PT", "GR", "NL", "PL", "SE"].map((cc, i) => ({ cc, n: `eu${i}` })),
  { cc: "US", n: "us0" }, { cc: "BR", n: "br0" }, { cc: "JP", n: "jp0" },
  { cc: "EG", n: "eg0" }, { cc: "AU", n: "au0" }, { cc: "MX", n: "mx0" },
  { cc: "AR", n: "ar0" }, { cc: "ZA", n: "za0" }, { cc: "NZ", n: "nz0" },
];

describe("interleaveByContinent — front of the list spans the globe", () => {
  it("puts a non-European entry within the first few even for a Europe-heavy input", () => {
    const out = interleaveByContinent(EUROPE_HEAVY, (x) => x.cc);
    expect(out.length).toBe(EUROPE_HEAVY.length); // nothing dropped
    const firstSix = new Set(out.slice(0, 6).map((x) => continentOf(x.cc)));
    expect(firstSix.size).toBeGreaterThanOrEqual(4); // at least 4 continents up front
  });
});

describe("pickAcrossContinents — tours the globe, caps per country", () => {
  it("represents multiple continents instead of clustering in the top-scored region", () => {
    // Simulate July: the highest 'scores' are all Middle-East/Africa (as the user saw).
    const scored = [
      { cc: "JO", n: "amman" }, { cc: "LB", n: "beirut" }, { cc: "EG", n: "cairo" },
      { cc: "TN", n: "tunis" }, { cc: "MA", n: "casa" }, { cc: "QA", n: "doha" },
      { cc: "DE", n: "berlin" }, { cc: "FR", n: "paris" }, { cc: "US", n: "nyc" },
      { cc: "BR", n: "rio" }, { cc: "JP", n: "tokyo" }, { cc: "AU", n: "sydney" },
      { cc: "NZ", n: "auckland" }, { cc: "ZA", n: "capetown" }, { cc: "AR", n: "buenosaires" },
    ];
    const picked = pickAcrossContinents(scored, (x) => x.cc, 12, 2);
    const conts = new Set(picked.map((x) => continentOf(x.cc)));
    // Europe, Africa, N.America, S.America, Asia, Oceania all present.
    expect(conts.size).toBeGreaterThanOrEqual(5);
    expect(conts.has("Oceania")).toBe(true);
    expect(conts.has("S.America")).toBe(true);
    expect(conts.has("Europe")).toBe(true);
  });

  it("honours the per-country cap", () => {
    const scored = Array.from({ length: 10 }, (_, i) => ({ cc: "US", n: `us${i}` }));
    const picked = pickAcrossContinents(scored, (x) => x.cc, 8, 2);
    expect(picked.length).toBe(2); // only 2 of the 10 US entries survive the cap
  });
});
