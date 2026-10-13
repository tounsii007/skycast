import { describe, it, expect, vi, beforeEach } from "vitest";

// Curated travel destinations (beaches/islands/resort towns) are LINKED from the AQI/pollen world
// lists but aren't in the place DB and don't geocode by their slug — so their pages 404'd
// (colombia/tayrona, st-kitts-nevis/nevis-pinneys). resolveCityServer now falls back to the same
// travel-data pool the links come from, so a linked destination always resolves.

const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
vi.mock("@/lib/db/seo", async (importOriginal) => {
  // storeCountrySlug is a pure lookup over the bundled country roster — keep the REAL one so these
  // tests exercise the actual Intl→store slug translation instead of a restatement of it.
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));

import { resolveCityAny } from "./resolve-city-server";
import { AIR_WORLD_POOL } from "@/lib/air-world-pool";
import { cityWeatherPath } from "@/lib/slug";

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(null); // not in the DB
  topCitiesOf.mockReset().mockResolvedValue([]); // no country match by default
  geocodeDirect.mockReset().mockResolvedValue([]); // and not geocodable by slug
});

describe("resolveCityServer — curated travel-pool fallback", () => {
  it("resolves a curated beach the DB + geocode both miss (colombia/tayrona)", async () => {
    const c = await resolveCityAny(["colombia", "tayrona"]);
    expect(c).toBeTruthy();
    expect(c!.countryCode).toBe("CO");
    expect(Number.isFinite(c!.lat) && Number.isFinite(c!.lon)).toBe(true);
    expect(geocodeDirect).not.toHaveBeenCalled(); // pool hit BEFORE the fuzzy geocode
  });

  it("resolves every LINKED pool destination (its cityWeatherPath slug round-trips)", async () => {
    // Spot-check a spread of the pool: each destination's own link path must resolve.
    const sample = AIR_WORLD_POOL.filter((_, i) => i % 37 === 0).slice(0, 12);
    for (const d of sample) {
      const path = cityWeatherPath(d.name, d.countryCode); // e.g. /weather/colombia/tayrona
      if (!path) continue;
      const segs = path.replace("/weather/", "").split("/");
      const c = await resolveCityAny(segs);
      expect(c, `pool destination ${d.name} (${path}) must resolve`).toBeTruthy();
      expect(c!.countryCode).toBe(d.countryCode);
    }
  });

  it("resolves an Intl-slug country the Java tier indexes under a different name (congo-kinshasa/kinshasa)", async () => {
    // Java /resolve + /country-code MISS 'congo-kinshasa' (it indexes CD as
    // 'democratic-republic-of-the-congo'), so resolveCityDb returns null and the geocode is
    // empty this render. The slug → ISO-code reverse map must still recover CD and match
    // Kinshasa among the country's top places — deterministically, so it can't 404 / cache-poison.
    topCitiesOf.mockImplementation(async (cc: string) =>
      cc === "CD" ? [{ name: "Kinshasa", countryCode: "CD", lat: -4.32, lon: 15.31, pop: 16000000 }] : [],
    );
    const c = await resolveCityAny(["congo-kinshasa", "kinshasa"]);
    expect(c).toBeTruthy();
    expect(c!.countryCode).toBe("CD");
    expect(c!.name).toBe("Kinshasa");
    expect(geocodeDirect).not.toHaveBeenCalled(); // DB-backed, no flaky geocode
  });

  it("still returns null for a genuinely unknown slug (real 404)", async () => {
    const c = await resolveCityAny(["nowhere-land", "totally-made-up-xyz"]);
    expect(c).toBeNull();
  });

  it("prefers the DB result over the pool when present", async () => {
    resolveCityDb.mockResolvedValue({ name: "Berlin", countryCode: "DE", lat: 52.5, lon: 13.4, pop: 3000000 });
    const c = await resolveCityAny(["germany", "berlin"]);
    expect(c!.name).toBe("Berlin");
    expect(c!.pop).toBe(3000000);
  });
});
