import { describe, it, expect } from "vitest";
import { airportByIata, allAirports, isIndexableAirport } from "./airports";

// GSC 06.08.–14.09.2026: 8,839 airport sitemap URLs earned 1 click and 134 impressions. Only the
// curated hubs and the size-class-3 fields you can book a flight from keep an indexable page.
describe("isIndexableAirport", () => {
  it("keeps busy airports with a shorter main runway (Luton, LaGuardia, Nuremberg)", () => {
    for (const iata of ["ltn", "lga", "nue", "szg"]) expect(isIndexableAirport(airportByIata(iata)!), iata).toBe(true);
  });

  it("keeps the curated hubs, even without a runway record (O'Hare)", () => {
    for (const iata of ["ord", "fra", "lhr", "jfk", "tun"]) {
      expect(isIndexableAirport(airportByIata(iata)!), iata).toBe(true);
    }
  });

  it("drops air bases, heliports and closed fields", () => {
    const all = allAirports();
    for (const kind of ["mil", "heli", "closed", "sea"] as const) {
      const sample = all.filter((a) => a.kind === kind && !["ord"].includes(a.iata.toLowerCase()));
      expect(sample.length, kind).toBeGreaterThan(0);
      expect(sample.filter(isIndexableAirport).length, kind).toBe(0);
    }
  });

  it("keeps roughly the large civil airports — a bounded set, not the whole dataset", () => {
    const n = allAirports().filter(isIndexableAirport).length;
    expect(n).toBeGreaterThan(3_400);
    expect(n).toBeLessThan(3_800);
    expect(n).toBeLessThan(allAirports().length / 2);
  });
});
