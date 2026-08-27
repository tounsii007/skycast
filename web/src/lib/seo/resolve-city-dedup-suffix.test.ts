import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * URLs left behind when the numeric dedup suffix was retired.
 *
 * An earlier loader generation numbered same-named places ("brondbyvester-2", "avedore-5",
 * "frederiksberg-4", "herlev-3", "albertslund-6"); today duplicates share one slug and the
 * resolver ranks them by population. Google indexed the numbered form and now gets a hard 404 —
 * 143 pages in GSC's "Nicht gefunden (404)" on 2026-08-27, five of the ten freshest examples this
 * shape. None of them is in `slug_redirect`: the glyph migration recorded renames, not the numbers
 * that fell away, so nothing catches them.
 *
 * The recovery may only ever fire AFTER the direct lookup failed, because 7,866 places
 * legitimately end in a number (Sector 3 / RO, Lyon 03 / FR, Marseille 13 / FR). That ordering is
 * the whole safety argument, so it is what these tests pin.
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

import { resolveCityServer } from "./resolve-city-server";

const BRONDBYVESTER = { name: "Brøndbyvester", slug: "brondbyvester", countryCode: "DK", lat: 55.65, lon: 12.41, pop: 20_000 };
const AVEDORE = { name: "Avedøre", slug: "avedore", countryCode: "DK", lat: 55.61, lon: 12.47, pop: 53_443 };
const SECTOR_3 = { name: "Sector 3", slug: "sector-3", countryCode: "RO", lat: 44.42, lon: 26.15, pop: 385_439 };

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(null);
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("retired dedup suffixes", () => {
  it("recovers a bare slug: /climate/brondbyvester-2 lands on Brøndbyvester", async () => {
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "brondbyvester" ? BRONDBYVESTER : null);
    expect(await resolveCityServer(["brondbyvester-2"])).toEqual(BRONDBYVESTER);
  });

  it("recovers a country-scoped slug and keeps the country segment", async () => {
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "denmark/avedore" ? AVEDORE : null);
    expect(await resolveCityServer(["denmark", "avedore-5"])).toEqual(AVEDORE);
  });

  it("never strips a place whose own slug ends in a number", async () => {
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "romania/sector-3" ? SECTOR_3 : null);
    const r = await resolveCityServer(["romania", "sector-3"]);
    expect(r).toEqual(SECTOR_3);
    // The direct hit answers first, so "romania/sector" is never even asked for.
    expect(resolveCityDb.mock.calls.map((c) => (c[0] as string[]).join("/"))).toEqual(["romania/sector-3"]);
  });

  it("leaves a purely numeric store slug intact", async () => {
    // Places whose name has no Latin letters are slugged by id — "369490429" must not be read as
    // "36949042" plus a suffix.
    await resolveCityServer(["china", "369490429"]);
    expect(resolveCityDb.mock.calls.map((c) => (c[0] as string[]).join("/"))).toEqual(["china/369490429"]);
  });

  it("does not invent a place when the base slug is unknown either", async () => {
    expect(await resolveCityServer(["denmark", "gibtsnicht-7"])).toBeNull();
  });

  it("runs BEFORE the live geocode, so a real place never depends on the fuzzy leg", async () => {
    resolveCityDb.mockImplementation(async (segs: string[]) =>
      segs.join("/") === "denmark/avedore" ? AVEDORE : null);
    await resolveCityServer(["denmark", "avedore-5"]);
    expect(geocodeDirect).not.toHaveBeenCalled();
  });
});
