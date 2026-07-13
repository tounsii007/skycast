import { describe, it, expect } from "vitest";
import {
  curatedSlug, resolveSki, resolveBeach, resolveVacation, vacationAlias,
  skiSlugs, beachSlugs, nearbyDestinations,
} from "./curated";
import type { Destination } from "@/lib/travel-data";

describe("curatedSlug — URL slug from a place name", () => {
  it("strips NFKD-decomposable accents (ü/ö/é/á/ç)", () => {
    expect(curatedSlug("Zürich")).toBe("zurich");
    expect(curatedSlug("Sölden")).toBe("solden");
    expect(curatedSlug("Nazaré")).toBe("nazare");
    expect(curatedSlug("Cádiz")).toBe("cadiz");
    expect(curatedSlug("Curaçao")).toBe("curacao");
  });

  it("drops apostrophes / dots and collapses separators", () => {
    expect(curatedSlug("Val d'Isère")).toBe("val-disere");
    expect(curatedSlug("St. Anton am Arlberg")).toBe("st-anton-am-arlberg");
  });

  it("transliterates letters NFKD does NOT decompose (ß ø å æ), not to hyphens", () => {
    // Regression guard: these letters aren't combining-mark decompositions, so the bare
    // [^a-z0-9] filter turns them into a hyphen ("Gießen"→"gie-en", "Løkken"→"l-kken").
    expect(curatedSlug("Gießen")).toBe("giessen");
    expect(curatedSlug("Großglockner")).toBe("grossglockner");
    expect(curatedSlug("Løkken")).toBe("lokken");
    expect(curatedSlug("Borås")).toBe("boras");
    expect(curatedSlug("Tromsø")).toBe("tromso");
    expect(curatedSlug("Ærø")).toBe("aero");
  });

  it("returns an empty string for punctuation-only / empty input", () => {
    expect(curatedSlug("")).toBe("");
    expect(curatedSlug("—--")).toBe("");
  });
});

describe("resolve* round-trips over the curated lists", () => {
  it("every ski slug resolves back to a destination and is clean (a-z0-9-, no edge hyphens)", () => {
    const slugs = skiSlugs();
    expect(slugs.length).toBeGreaterThan(0);
    for (const s of slugs) {
      expect(s).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/); // no leading/trailing/double hyphen
      expect(resolveSki(s)).not.toBeNull();
    }
  });
  it("every beach slug resolves back and is clean", () => {
    for (const s of beachSlugs()) {
      expect(s).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(resolveBeach(s)).not.toBeNull();
    }
  });
  it("misses return null, not a wrong destination", () => {
    expect(resolveSki("definitely-not-a-resort")).toBeNull();
    expect(resolveBeach("definitely-not-a-beach")).toBeNull();
  });
  it("vacationAlias resolves famous islands with the RIGHT country (bali → Indonesia)", () => {
    expect(vacationAlias("bali")).toMatchObject({ name: "Bali", countryCode: "ID" });
    expect(vacationAlias("mallorca")).toMatchObject({ countryCode: "ES" });
    expect(vacationAlias("nope")).toBeNull();
    // resolveVacation prefers the alias over beach/ski lists.
    expect(resolveVacation("bali")?.countryCode).toBe("ID");
  });
});

describe("nearbyDestinations — nearest curated spots by great-circle", () => {
  it("returns the n nearest, ascending, excluding the origin by name", () => {
    // Near the Alps: nearest ski resorts, excluding a named one.
    const near = nearbyDestinations("ski", 47.1, 11.4, 3);
    expect(near).toHaveLength(3);
    const withExclude = nearbyDestinations("ski", 47.1, 11.4, 3, near[0].name);
    expect(withExclude.map((d) => d.name)).not.toContain(near[0].name);
  });
  it("returns [] for n = 0 and clamps a negative n to [] (not slice-from-end)", () => {
    expect(nearbyDestinations("beach", 40, 0, 0)).toEqual([]);
    expect(nearbyDestinations("beach", 40, 0, -2)).toEqual([]);
  });
  it("returns distinct nearest results for a real query point", () => {
    const out = nearbyDestinations("beach", 36.7, -4.4, 5) as Destination[]; // southern Spain
    expect(out.length).toBeGreaterThan(0);
    expect(new Set(out.map((d) => d.name)).size).toBe(out.length); // no duplicates
  });
});
