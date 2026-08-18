import { describe, it, expect, vi, beforeEach } from "vitest";

// The place store indexes 30 countries under a slug the SITE never emits: "turkey" vs the Intl
// "turkiye", "the-netherlands" vs "netherlands", "ivory-coast" vs "cote-divoire". Links, the
// canonical tag and the sitemap all carry the Intl form, so those URLs are unresolvable by the
// store unless the country segment is translated back first.
//
// The old recovery scanned a country's top 300 places by population instead, which only covers a
// prefix of each country: /outdoor-weather/turkiye/aricak (Arıcak, 5,168 inhabitants) 404'd while
// /outdoor-weather/turkey/aricak served 200 and pointed its canonical AT that 404. A live URL
// whose canonical is dead drops out of the index, and the hole was every place below a country's
// top 300, in every vertical and all 34 languages.

const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));
vi.mock("@/lib/db/seo", async (importOriginal) => {
  // storeCountrySlug is pure (built from the bundled country roster) — keep the REAL one so the
  // test pins the actual turkiye→turkey mapping, not a restatement of it.
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});

import { resolveCityServer } from "./resolve-city-server";
import { storeCountrySlug } from "@/lib/db/seo";

// Well below Türkiye's top 300 — the exact shape the old population scan could not reach.
const ARICAK = { name: "Arıcak", slug: "aricak", countryCode: "TR", lat: 38.56, lon: 40.11, pop: 5168 };

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(null);
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("storeCountrySlug — Intl slug → the slug the store indexes", () => {
  it.each([
    ["turkiye", "turkey"],
    ["netherlands", "the-netherlands"],
    ["cote-divoire", "ivory-coast"],
  ])("%s → %s", (intl, store) => {
    expect(storeCountrySlug(intl)).toBe(store);
  });

  it("is undefined when the two agree, so the common case adds no work", () => {
    expect(storeCountrySlug("germany")).toBeUndefined();
    expect(storeCountrySlug("spain")).toBeUndefined();
  });

  it("is undefined for a non-country slug", () => {
    expect(storeCountrySlug("aricak")).toBeUndefined();
  });
});

describe("resolveViaCountrySlug — no population cap on the Intl-slug recovery", () => {
  it("resolves a place far below the top 300 under the Intl country slug", async () => {
    // The store answers only when asked under ITS name for the country.
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs[0] === "turkey" && segs[1] === "aricak" ? ARICAK : null,
    );
    await expect(resolveCityServer(["turkiye", "aricak"])).resolves.toEqual(ARICAK);
  });

  it("re-asks with the store slug and leaves the remaining segments intact", async () => {
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "turkey/elazig/aricak" ? ARICAK : null,
    );
    await expect(resolveCityServer(["turkiye", "elazig", "aricak"])).resolves.toEqual(ARICAK);
  });

  it("never reaches the geocode lottery for these — 'aricak' does not match 'Arıcak'", async () => {
    resolveCityDb.mockImplementation(async (segs: string[]) => (segs[0] === "turkey" ? ARICAK : null));
    await resolveCityServer(["turkiye", "aricak"]);
    expect(geocodeDirect).not.toHaveBeenCalled();
  });

  it("does not re-ask for countries whose slug the store already shares", async () => {
    await resolveCityServer(["germany", "nowhere"]);
    // Exactly one store call: the primary resolve. No translated retry.
    expect(resolveCityDb).toHaveBeenCalledTimes(1);
  });

  it("still returns null for a place that genuinely is not in that country", async () => {
    await expect(resolveCityServer(["turkiye", "no-such-town"])).resolves.toBeNull();
  });

  it("keeps the top-300 backstop working when the store has no answer under either slug", async () => {
    const BIGADIC = { name: "Bigadiç", slug: "bigadic", countryCode: "TR", lat: 39.4, lon: 28.1, pop: 12_000 };
    topCitiesOf.mockImplementation(async (cc: string) => (cc === "TR" ? [BIGADIC] : []));
    await expect(resolveCityServer(["turkiye", "bigadic"])).resolves.toEqual(BIGADIC);
  });
});
