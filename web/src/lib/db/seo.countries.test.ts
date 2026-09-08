import { describe, it, expect, vi, beforeEach } from "vitest";

// Keep every other places-API export real; override only the country loader so we can drive the
// live-vs-fallback branch. (db/seo imports many placesApi functions; importOriginal avoids stubbing
// all of them.)
vi.mock("@/lib/api/places", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/places")>();
  return { ...actual, allCountriesDetailed: vi.fn() };
});

import { allCountriesDetailed as apiCountries } from "@/lib/api/places";
import { allCountriesDetailed, canonicalCountrySlug } from "./seo";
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

  // /country/<slug> canonicalises to countrySlug(cc) — the Intl-derived form — while the Java
  // API and its generated snapshot carry their own slug. For 30 countries the two disagree, so
  // every grid built from this list linked a URL the target page then disavows.
  it("re-keys a backend slug that disagrees with the canonical form", async () => {
    api.mockResolvedValue([
      { slug: "turkey", name: "Turkey", cc: "TR", lat: 41.0, lon: 28.9 },
      { slug: "the-netherlands", name: "The Netherlands", cc: "NL", lat: 52.4, lon: 4.9 },
      { slug: "ivory-coast", name: "Ivory Coast", cc: "CI", lat: 5.3, lon: -4.0 },
    ]);
    const out = await allCountriesDetailed();
    expect(out.map((c) => c.slug)).toEqual(["turkiye", "netherlands", "cote-divoire"]);
    // Only the slug is re-keyed — the display name and coordinates come from the backend.
    expect(out[0]).toMatchObject({ name: "Turkey", cc: "TR", lat: 41.0, lon: 28.9 });
  });

  it("leaves an already-canonical slug untouched", async () => {
    const live = [{ slug: "france", name: "France", cc: "FR", lat: 48.85, lon: 2.35 }];
    api.mockResolvedValue(live);
    await expect(allCountriesDetailed()).resolves.toEqual(live);
  });

  it("canonicalises the bundled fallback too, not just the live list", async () => {
    api.mockResolvedValue(null);
    const out = await allCountriesDetailed();
    expect(out).toContainEqual(expect.objectContaining({ slug: "turkiye", cc: "TR" }));
    expect(out.map((c) => c.slug)).not.toContain("turkey");
    expect(out.map((c) => c.slug)).not.toContain("the-netherlands");
  });

  it("falls back to the bundled list when the backend returns an EMPTY array", async () => {
    api.mockResolvedValue([]);
    const out = await allCountriesDetailed();
    expect(out.length).toBe(COUNTRIES_STATIC.length);
    // Never the empty grid that produced "Keine Länder passen zu Ihrer Suche".
    expect(out.length).toBeGreaterThan(200);
  });
});

// allCountrySlugs() feeds the SITEMAP and generateStaticParams, so a backend slug that the
// target page canonicalises away was handed straight to Google — 30 duplicate country URLs.
describe("canonicalCountrySlug()", () => {
  it("re-keys the backend spellings that /country/<slug> canonicalises away", () => {
    expect(canonicalCountrySlug("turkey")).toBe("turkiye");
    expect(canonicalCountrySlug("the-netherlands")).toBe("netherlands");
    expect(canonicalCountrySlug("ivory-coast")).toBe("cote-divoire");
    // HK ist kein Speicher-Alias mehr — Kanon und Speicher sagen beide `hong-kong`. Die
    // abgeloeste Schreibweise bleibt als RETIRED_COUNTRY_SLUGS erhalten und muss weiter zeigen.
    expect(canonicalCountrySlug("hong-kong")).toBe("hong-kong");
    expect(canonicalCountrySlug("hong-kong-sar-china")).toBe("hong-kong");
  });

  it("passes an already-canonical slug through untouched", () => {
    expect(canonicalCountrySlug("germany")).toBe("germany");
    expect(canonicalCountrySlug("france")).toBe("france");
  });

  it("passes an unknown slug through rather than dropping it", () => {
    expect(canonicalCountrySlug("not-a-country")).toBe("not-a-country");
    expect(canonicalCountrySlug("")).toBe("");
  });

  it("is idempotent — the canonical form maps to itself", () => {
    expect(canonicalCountrySlug(canonicalCountrySlug("turkey"))).toBe("turkiye");
    expect(canonicalCountrySlug(canonicalCountrySlug("the-netherlands"))).toBe("netherlands");
  });
});
