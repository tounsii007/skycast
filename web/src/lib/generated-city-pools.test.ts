import { describe, it, expect } from "vitest";
import { NEARBY_POOL } from "./nearby-pool";
import { OUTLOOK_CITIES } from "./outlook-cities";
import type { City } from "./world-cities";

// Integrity net for the AUTO-GENERATED city pools. These are packed TSV / tuple blobs
// parsed at import — a single bad row (a TAB or newline inside a city name shifts every
// column, or a malformed number) would silently corrupt coordinates/country codes and
// mis-place markers. We validate every parsed row so a bad regeneration fails CI.
// `strictPop`: NEARBY_POOL is a populated-places pool (pop >= 30000 by contract → must be
// strictly positive). OUTLOOK_CITIES is "top-N per country" and legitimately includes
// GeoNames places with an UNKNOWN population (pop = 0) to fill small countries' lists, so
// it only requires a finite, non-negative pop.
function validate(name: string, pool: City[], minRows: number, strictPop: boolean) {
  describe(`${name} — parsed row integrity`, () => {
    it(`has a plausible row count (>= ${minRows})`, () => {
      expect(pool.length).toBeGreaterThanOrEqual(minRows);
    });

    it("every row has a clean name (non-empty, no TAB/newline column-shift artifact)", () => {
      const bad = pool.filter((c) => !c.name || typeof c.name !== "string" || /[\t\n\r]/.test(c.name));
      expect(bad.slice(0, 5)).toEqual([]);
    });

    it("every countryCode is a 2-letter uppercase ISO code", () => {
      const bad = pool.filter((c) => !/^[A-Z]{2}$/.test(c.countryCode));
      expect(bad.slice(0, 5).map((c) => `${c.name}:${c.countryCode}`)).toEqual([]);
    });

    it("every lat/lon is finite and in range (catches NaN from a shifted column)", () => {
      const bad = pool.filter(
        (c) => !Number.isFinite(c.lat) || !Number.isFinite(c.lon) || Math.abs(c.lat) > 90 || Math.abs(c.lon) > 180,
      );
      expect(bad.slice(0, 5).map((c) => `${c.name}:${c.lat},${c.lon}`)).toEqual([]);
    });

    it(`every population is finite and ${strictPop ? "strictly positive" : "non-negative (0 = unknown)"}`, () => {
      const bad = pool.filter((c) => !Number.isFinite(c.pop) || c.pop < 0 || (strictPop && c.pop === 0));
      expect(bad.slice(0, 5).map((c) => `${c.name}:${c.pop}`)).toEqual([]);
    });
  });
}

validate("NEARBY_POOL", NEARBY_POOL, 15_000, true);
validate("OUTLOOK_CITIES", OUTLOOK_CITIES, 30_000, false);
