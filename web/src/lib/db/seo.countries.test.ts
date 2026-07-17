import { describe, it, expect, vi, beforeEach } from "vitest";

// Keep every other places-API export real; override only the country loader so we can drive the
// live-vs-fallback branch. (db/seo imports many placesApi functions; importOriginal avoids stubbing
// all of them.)
vi.mock("@/lib/api/places", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/places")>();
  return { ...actual, allCountriesDetailed: vi.fn() };
});

import { allCountriesDetailed as apiCountries } from "@/lib/api/places";
import { allCountriesDetailed } from "./seo";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { __clearKvMem } from "@/lib/server/kv-cache";

const api = vi.mocked(apiCountries);

// allCountriesDetailed now caches the LIVE result in the shared KV cache (in-memory fallback in
// tests). Clear it between cases so the live-result case doesn't serve its cached list to the
// fallback cases (which mock the backend as null/empty).
beforeEach(() => { api.mockReset(); __clearKvMem(); });

describe("countries-static bundled fallback", () => {
  it("snapshots the full fixed worldwide set with a valid shape", () => {
    expect(COUNTRIES_STATIC.length).toBeGreaterThan(200);
    // Known anchors present, correctly shaped, with real (non-zero) coordinates.
    const de = COUNTRIES_STATIC.find((c) => c.cc === "DE");
    expect(de).toMatchObject({ slug: "germany", cc: "DE" });
    expect(de!.lat).toBeGreaterThan(47);
    expect(de!.lat).toBeLessThan(56);
    for (const c of COUNTRIES_STATIC) {
      expect(c.slug).toMatch(/^[a-z0-9-]+$/);
      expect(c.cc).toMatch(/^[A-Z]{2}$/);
      expect(Number.isFinite(c.lat) && Number.isFinite(c.lon)).toBe(true);
      expect(c.lat !== 0 || c.lon !== 0).toBe(true);
    }
    // Slugs are unique (a duplicate would collapse two country cards in the grid).
    expect(new Set(COUNTRIES_STATIC.map((c) => c.slug)).size).toBe(COUNTRIES_STATIC.length);
  });
});

describe("allCountriesDetailed()", () => {
  it("returns the live backend list when it is non-empty", async () => {
    const live = [{ slug: "france", name: "France", cc: "FR", lat: 48.85, lon: 2.35 }];
    api.mockResolvedValue(live);
    await expect(allCountriesDetailed()).resolves.toEqual(live);
  });

  it("falls back to the bundled list when the backend is UNREACHABLE (null) — the build-time case", async () => {
    api.mockResolvedValue(null);
    const out = await allCountriesDetailed();
    expect(out.length).toBe(COUNTRIES_STATIC.length);
    expect(out).toContainEqual(expect.objectContaining({ slug: "germany", cc: "DE" }));
  });

  it("falls back to the bundled list when the backend returns an EMPTY array", async () => {
    api.mockResolvedValue([]);
    const out = await allCountriesDetailed();
    expect(out.length).toBe(COUNTRIES_STATIC.length);
    // Never the empty grid that produced "Keine Länder passen zu Ihrer Suche".
    expect(out.length).toBeGreaterThan(200);
  });
});
