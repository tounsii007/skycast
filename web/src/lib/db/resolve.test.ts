import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the Postgres layer so the resolution CONTROL FLOW (alias precedence, fallback
// order, segment guards, param passing) is unit-testable without a live DB.
vi.mock("./pool", () => ({ query: vi.fn() }));
import { query } from "./pool";
import {
  citySlug, cityPath, countryCodeFromSlug, resolveCityPath, resolveCityLoose, resolvePlaceLoose,
} from "./resolve";

const q = vi.mocked(query);

interface Row {
  name: string; country_code: string; latitude: number; longitude: number;
  population: number; region_slug: string | null; is_shadowed: boolean;
}
const row = (over: Partial<Row> = {}): Row => ({
  name: "Berlin", country_code: "DE", latitude: 52.5, longitude: 13.4,
  population: 3_600_000, region_slug: null, is_shadowed: false, ...over,
});

// Current per-test responses, keyed by the table a query hits. `placesByCountry` is the
// country's-largest-city lookup (a single-param country_code query), kept distinct from
// the bare-slug / country+slug `places` lookups.
let RESP: { countries?: unknown[]; places?: unknown[]; aliases?: unknown[]; placesByCountry?: unknown[] } = {};

// Impl set ONCE (resetting it in beforeEach breaks vitest's arg passing). beforeEach only
// clears the response data + call log.
q.mockImplementation(async (sql: string, params?: ReadonlyArray<unknown>) => {
  const s = sql ?? "";
  if (s.includes("FROM countries")) return (RESP.countries ?? []) as never;
  if (s.includes("place_aliases")) return (RESP.aliases ?? []) as never;
  if (s.includes("FROM places")) {
    const p0 = params?.[0];
    const isCountryLookup = params?.length === 1 && typeof p0 === "string" && /^[A-Z]{2}$/.test(p0);
    return ((isCountryLookup ? RESP.placesByCountry : RESP.places) ?? []) as never;
  }
  return [] as never;
});

beforeEach(() => {
  RESP = {};
  q.mockClear();
});

describe("cityPath / citySlug — pure", () => {
  it("gives a non-shadowed place the clean 2-level URL", () => {
    expect(cityPath({ countryCode: "DE", name: "Berlin" })).toBe("/weather/germany/berlin");
  });
  it("gives a SHADOWED same-name place a region-qualified 3-level URL", () => {
    expect(cityPath({ countryCode: "DE", name: "Friedberg", region: "hessen", isShadowed: true }))
      .toBe("/weather/germany/hessen/friedberg");
  });
  it("ignores region when the place is NOT shadowed", () => {
    expect(cityPath({ countryCode: "DE", name: "Berlin", region: "berlin", isShadowed: false }))
      .toBe("/weather/germany/berlin");
  });
  it("falls back to the 2-level URL for a shadowed place with no region", () => {
    expect(cityPath({ countryCode: "DE", name: "Friedberg", isShadowed: true }))
      .toBe("/weather/germany/friedberg");
  });
  it("slugifies unicode names", () => {
    expect(citySlug({ name: "São Paulo" })).toBe("sao-paulo");
  });
});

describe("countryCodeFromSlug — alias precedence over the DB", () => {
  it("resolves a known alias WITHOUT querying the DB", async () => {
    expect(await countryCodeFromSlug("usa")).toBe("US");
    expect(q).not.toHaveBeenCalled();
  });
  it("queries the DB for a canonical slug", async () => {
    RESP = { countries: [{ code: "FR" }] };
    expect(await countryCodeFromSlug("france")).toBe("FR");
  });
  it("returns null for an unknown slug", async () => {
    RESP = { countries: [] };
    expect(await countryCodeFromSlug("atlantis")).toBeNull();
  });
});

describe("resolveCityPath — segment guards + exonym fallback", () => {
  it("rejects too few / too many segments without touching the DB", async () => {
    expect(await resolveCityPath(["only-one"])).toBeNull();
    expect(await resolveCityPath(["a", "b", "c", "d"])).toBeNull();
    expect(q).not.toHaveBeenCalled();
  });
  it("returns null when the country slug doesn't resolve", async () => {
    RESP = { countries: [] }; // non-alias slug misses
    expect(await resolveCityPath(["notacountry", "x"])).toBeNull();
  });
  it("resolves via the primary places lookup", async () => {
    RESP = { places: [row({ name: "New York", country_code: "US" })] };
    const r = await resolveCityPath(["usa", "new-york"]); // usa = alias → no country query
    expect(r?.city.name).toBe("New York");
    expect(r?.countrySlug).toBe("united-states");
    expect(r?.citySlug).toBe("new-york");
  });
  it("falls back to the exonym (place_aliases) table when the primary misses", async () => {
    RESP = { places: [], aliases: [row({ name: "Nice", country_code: "FR" })] };
    const r = await resolveCityPath(["usa", "nizza"]);
    expect(r?.city.name).toBe("Nice");
  });
  it("returns null when both the primary and exonym lookups miss", async () => {
    RESP = { places: [], aliases: [] };
    expect(await resolveCityPath(["usa", "ghosttown"])).toBeNull();
  });
});

describe("resolveCityLoose — bare slug → most-populous, then alias", () => {
  it("resolves a bare slug from places", async () => {
    RESP = { places: [row({ name: "Berlin" })] };
    expect((await resolveCityLoose(["berlin"]))?.city.name).toBe("Berlin");
  });
  it("falls back to the alias table for a bare slug miss", async () => {
    RESP = { places: [], aliases: [row({ name: "Munich" })] };
    expect((await resolveCityLoose(["muenchen"]))?.city.name).toBe("Munich");
  });
});

describe("resolvePlaceLoose — city first, else country's largest city", () => {
  it("resolves a city (isCountry=false)", async () => {
    RESP = { places: [row({ name: "Berlin", latitude: 52.5, longitude: 13.4 })] };
    const r = await resolvePlaceLoose("berlin");
    expect(r).toMatchObject({ isCountry: false, name: "Berlin", lat: 52.5 });
  });
  it("resolves a country to its largest city's coords (isCountry=true, top priority pop)", async () => {
    // city lookup (bare places + aliases) misses; country lookup hits; then largest-city.
    RESP = { places: [], aliases: [], countries: [{ code: "FR" }], placesByCountry: [row({ name: "Paris", country_code: "FR" })] };
    const r = await resolvePlaceLoose("france");
    expect(r?.isCountry).toBe(true);
    expect(r?.name).toBe("France"); // country display name, not the city
    expect(r?.pop).toBe(Number.MAX_SAFE_INTEGER);
  });
  it("returns null when neither a city nor a country matches", async () => {
    RESP = { places: [], aliases: [], countries: [] };
    expect(await resolvePlaceLoose("atlantis")).toBeNull();
  });
});
