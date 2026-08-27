import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * The store outranks the travel pool — otherwise a canonical URL goes noindex.
 *
 * poolFallback answers with a coordinate STUB: name, lat/lon and `pop: 0`, with no slug, no region
 * and no timezone. Population 0 is tier D, i.e. `noindex, follow`. That is the right answer for a
 * destination the store does not have; it is a disaster for one it does, and that is exactly what
 * happened on the ~24 countries whose Intl slug is not the store's own — the store 404s on the
 * canonical URL, so the stub answered there.
 *
 * Measured live on 2026-08-27: /weather/the-netherlands/amsterdam served lat 52.37403, the North
 * Holland breadcrumb, a full hreflang cluster and `index`, naming /weather/netherlands/amsterdam
 * as its canonical — while THAT url served lat 52.3676, no region, no alternates and
 * `noindex, follow`. Istanbul, Ankara and Hong Kong were in the same state, Hong Kong across all
 * 13 of its verticals. A canonical URL that is noindex removes the place from the index entirely.
 */
const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
vi.mock("@/lib/db/seo", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));

import { resolveCityAny } from "./resolve-city-server";

// What the store answers for the-netherlands/amsterdam — the real payload, trimmed.
const AMSTERDAM = {
  name: "Amsterdam", countryCode: "NL", lat: 52.37403, lon: 4.88969, pop: 741_636,
  region: "north-holland", slug: "amsterdam", shadowed: false, timezone: "Europe/Amsterdam",
};

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(null);
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("travel pool vs place store", () => {
  it("answers the canonical Intl slug from the STORE, not from the pool stub", async () => {
    // The store only knows the country as "the-netherlands"; the site links "netherlands".
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "the-netherlands/amsterdam" ? AMSTERDAM : null);

    const c = await resolveCityAny(["netherlands", "amsterdam"]);
    expect(c).toEqual(AMSTERDAM);
    // The three fields the indexability decision reads. The stub carries none of them.
    expect(c!.pop).toBeGreaterThan(0);
    expect(c!.region).toBe("north-holland");
    expect(c!.slug).toBe("amsterdam");
  });

  it("keeps answering for a destination the store really does not have", async () => {
    // Nothing in the store, nothing geocodable — the pool is the only source, and still works.
    const c = await resolveCityAny(["colombia", "tayrona"]);
    expect(c).toBeTruthy();
    expect(c!.countryCode).toBe("CO");
    expect(geocodeDirect).not.toHaveBeenCalled(); // still ahead of the fuzzy geocode
  });

  it("prefers the store even when the pool would have matched the same path", async () => {
    // Istanbul is both a travel-data destination and a 15.7M-inhabitant place in the store.
    const ISTANBUL = { name: "Istanbul", countryCode: "TR", lat: 41.01384, lon: 28.94966, pop: 15_701_602, region: "istanbul", slug: "istanbul", shadowed: false, timezone: "Europe/Istanbul" };
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "turkey/istanbul" ? ISTANBUL : null);
    const c = await resolveCityAny(["turkiye", "istanbul"]);
    expect(c!.pop).toBe(15_701_602);
  });
});
