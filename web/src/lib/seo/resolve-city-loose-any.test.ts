import { describe, it, expect, vi, beforeEach } from "vitest";

// /faq/ and /outdoor-weather/ were the only two per-city verticals still resolving through the BARE
// place-store lookup (db/seo resolveCityLoose). That lookup misses every country whose
// Intl.DisplayNames slug differs from the English name the Java tier indexes — and since the link
// layer and the canonical tag both emit the INTL slug, the working sitemap URL
// /faq/turkey/bigadic declared /faq/turkiye/bigadic as its canonical while that URL 404'd. A
// sitemap URL whose canonical is a dead page drops out of the index, so this file pins the
// recovery: resolveCityLooseAny must answer for the Intl slug exactly like every other vertical.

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

import { resolveCityLooseAny } from "./resolve-city-server";

// The place store indexes Türkiye as "turkey" and the Netherlands as "the-netherlands", so it
// answers null for the Intl slugs the app links — the country-slug recovery has to bridge that.
const BIGADIC = { name: "Bigadiç", slug: "bigadic", countryCode: "TR", lat: 39.4, lon: 28.1, pop: 12_000 };
const HEERLEN = { name: "Heerlen", slug: "heerlen", countryCode: "NL", lat: 50.9, lon: 6.0, pop: 87_000 };

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(null);
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("resolveCityLooseAny — Intl-vs-place-store country slugs", () => {
  it("resolves the INTL slug the canonical tag emits (turkiye), not just the store's own (turkey)", async () => {
    topCitiesOf.mockImplementation(async (cc: string) => (cc === "TR" ? [BIGADIC] : []));
    const r = await resolveCityLooseAny(["turkiye", "bigadic"]);
    expect(r?.city).toEqual(BIGADIC);
  });

  it("covers the other countries whose Intl slug the store does not index", async () => {
    const cases: Array<[string, string, typeof HEERLEN]> = [["netherlands", "heerlen", HEERLEN]];
    for (const [country, city, place] of cases) {
      topCitiesOf.mockImplementation(async (cc: string) => (cc === place.countryCode ? [place] : []));
      const r = await resolveCityLooseAny([country, city]);
      expect(r?.city, country).toEqual(place);
    }
  });

  it("reports the country slug the app links, so the canonical it builds is reachable", async () => {
    topCitiesOf.mockImplementation(async (cc: string) => (cc === "NL" ? [HEERLEN] : []));
    const r = await resolveCityLooseAny(["netherlands", "heerlen"]);
    expect(r?.countrySlug).toBe("netherlands");
    expect(r?.citySlug).toBe("heerlen");
  });

  it("keeps the plain place-store path — a direct hit is returned untouched", async () => {
    resolveCityDb.mockResolvedValue(HEERLEN);
    const r = await resolveCityLooseAny(["the-netherlands", "heerlen"]);
    expect(r?.city).toEqual(HEERLEN);
    expect(topCitiesOf).not.toHaveBeenCalled(); // no recovery needed, no extra backend round-trip
  });

  it("carries the region through on the three-segment form", async () => {
    resolveCityDb.mockResolvedValue(HEERLEN);
    const r = await resolveCityLooseAny(["netherlands", "limburg", "heerlen"]);
    expect(r?.region).toBe("limburg");
  });

  it("still returns null for a genuinely unknown place, so the route 404s", async () => {
    expect(await resolveCityLooseAny(["netherlands", "not-a-place-at-all"])).toBeNull();
  });
});
