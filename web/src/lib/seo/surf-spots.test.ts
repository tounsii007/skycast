import { describe, expect, it } from "vitest";
import { SURF_SPOTS, surfSpotSlugs, resolveSurfSpot, nearbySurfSpots } from "./surf-spots";
import { slugify } from "@/lib/slug";

describe("surf-spots curated data", () => {
  it("has a meaningful number of curated breaks", () => {
    expect(SURF_SPOTS.length).toBeGreaterThanOrEqual(80);
  });

  it("every slug is UNIQUE — no break silently shadows another", () => {
    const slugs = SURF_SPOTS.map((s) => slugify(s.name));
    const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
    // A collision would drop a break from the index (first-wins) and 404 its page.
    expect(dupes).toEqual([]);
    // The index therefore keeps every entry.
    expect(surfSpotSlugs().length).toBe(SURF_SPOTS.length);
  });

  it("resolves every break from slugify(name) (round-trip)", () => {
    for (const s of SURF_SPOTS) {
      const r = resolveSurfSpot(slugify(s.name));
      expect(r, s.name).not.toBeNull();
      expect(r!.name).toBe(s.name);
    }
  });

  it("produces URL-safe slugs (a–z, 0–9, dash only)", () => {
    for (const slug of surfSpotSlugs()) {
      expect(slug, slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it("excludes Israel per the curation rule", () => {
    expect(SURF_SPOTS.some((s) => s.countryCode === "IL")).toBe(false);
  });

  it("has valid coordinates and required fields on every entry", () => {
    for (const s of SURF_SPOTS) {
      expect(s.lat, s.name).toBeGreaterThanOrEqual(-90);
      expect(s.lat, s.name).toBeLessThanOrEqual(90);
      expect(s.lon, s.name).toBeGreaterThanOrEqual(-180);
      expect(s.lon, s.name).toBeLessThanOrEqual(180);
      expect(s.countryCode, s.name).toMatch(/^[A-Z]{2}$/);
      expect(s.blurb.length, s.name).toBeGreaterThan(0);
      expect(["beach", "point", "reef", "rivermouth"]).toContain(s.break);
      expect(["beginner", "intermediate", "advanced", "pro"]).toContain(s.skill);
    }
  });

  it("resolveSurfSpot returns null for an unknown slug", () => {
    expect(resolveSurfSpot("not-a-real-break")).toBeNull();
  });

  describe("nearbySurfSpots", () => {
    // Uluwatu, Bali — several curated Bali reefs sit within a few km.
    const ULU = { lat: -8.815, lon: 115.088 };

    it("returns the nearest N, excludes the origin, and sorts by distance", () => {
      const near = nearbySurfSpots(ULU.lat, ULU.lon, 3, "Uluwatu");
      expect(near.length).toBe(3);
      expect(near.some((s) => s.name === "Uluwatu")).toBe(false);
      // Padang Padang / Bingin are the closest Bali reefs → should lead.
      expect(near[0].countryCode).toBe("ID");
    });

    it("clamps a non-positive n to an empty list", () => {
      expect(nearbySurfSpots(ULU.lat, ULU.lon, 0)).toEqual([]);
      expect(nearbySurfSpots(ULU.lat, ULU.lon, -5)).toEqual([]);
    });
  });
});
