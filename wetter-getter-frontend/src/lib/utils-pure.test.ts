import { describe, it, expect } from "vitest";
import {
  cn,
  isCityPhotoUrl,
  namesLooselyMatch,
  cleanRegionName,
  buildPlaceSearchSql,
  haversineKm,
} from "./utils";

describe("cn — clsx + tailwind-merge", () => {
  it("joins truthy classes and drops falsy ones", () => {
    expect(cn("a", false && "b", null, undefined, "c")).toBe("a c");
  });
  it("lets a later Tailwind utility win over an earlier conflicting one", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-sm", "text-lg")).toBe("text-lg");
  });
});

describe("isCityPhotoUrl — reject non-photograph lead images", () => {
  it("accepts a real photo", () => {
    expect(isCityPhotoUrl("https://x/Berlin_skyline_at_dusk.jpg")).toBe(true);
    expect(isCityPhotoUrl("https://x/Tunis_medina.jpeg")).toBe(true);
  });
  it("rejects SVGs even rendered to .svg.png", () => {
    expect(isCityPhotoUrl("https://x/Logo_commune.svg")).toBe(false);
    expect(isCityPhotoUrl("https://x/Blason.svg.png")).toBe(false);
  });
  it("rejects logos, arms, flags, seals, locator maps", () => {
    for (const bad of [
      "https://x/Logo_of_Foo.png",
      "https://x/Coat_of_arms_of_Bar.png",
      "https://x/Wappen_Musterstadt.png",
      "https://x/Flag_of_Tunisia.png",
      "https://x/Seal_of_Somewhere.png",
      "https://x/Locator_map.png",
      "https://x/Foo_location_map.png",
    ]) {
      expect(isCityPhotoUrl(bad)).toBe(false);
    }
  });
});

describe("namesLooselyMatch — spelling-variant place equality", () => {
  it("ignores accents, spacing, hyphens and leading articles", () => {
    expect(namesLooselyMatch("Rafrāf", "Raf Raf")).toBe(true);
    expect(namesLooselyMatch("Chebba", "La Chebba")).toBe(true);
    expect(namesLooselyMatch("Ksar-Hellal", "Ksar Hellal")).toBe(true);
    expect(namesLooselyMatch("Beja (Tunesien)", "Beja")).toBe(true);
  });
  it("rejects genuinely different names", () => {
    expect(namesLooselyMatch("Paris", "Berlin")).toBe(false);
  });
  it("refuses to match on fewer than 3 significant chars", () => {
    expect(namesLooselyMatch("ab", "ab")).toBe(false);
    expect(namesLooselyMatch("", "Berlin")).toBe(false);
  });
});

describe("cleanRegionName — strip governorate boilerplate only", () => {
  it("removes the governorate word family", () => {
    expect(cleanRegionName("Mahdia Governorate")).toBe("Mahdia");
    expect(cleanRegionName("Governorate of Cairo")).toBe("Cairo");
    expect(cleanRegionName("Gouvernorat de Monastir")).toBe("Monastir");
    expect(cleanRegionName("Gouvernorat d'Ariana")).toBe("Ariana");
  });
  it("leaves ordinary regions untouched", () => {
    expect(cleanRegionName("Hessen")).toBe("Hessen");
    expect(cleanRegionName("Île-de-France")).toBe("Île-de-France");
  });
});

describe("haversineKm — great-circle distance", () => {
  it("is zero for identical points", () => {
    expect(haversineKm(48, 11, 48, 11)).toBe(0);
  });
  it("matches a known city pair within tolerance (Berlin↔Munich ≈ 504 km)", () => {
    const d = haversineKm(52.52, 13.405, 48.137, 11.575);
    expect(d).toBeGreaterThan(490);
    expect(d).toBeLessThan(515);
  });
  it("is symmetric", () => {
    const a = haversineKm(0, 0, 10, 10);
    const b = haversineKm(10, 10, 0, 0);
    expect(Math.abs(a - b)).toBeLessThan(1e-9);
  });
});

describe("buildPlaceSearchSql — DB-free SQL/param assembly", () => {
  it("returns null for an empty query", () => {
    expect(buildPlaceSearchSql("   ", 10)).toBeNull();
    expect(buildPlaceSearchSql("", 10)).toBeNull();
  });

  it("2-char lone token → anchored-prefix, population-floored", () => {
    const r = buildPlaceSearchSql("so", 10)!;
    expect(r).not.toBeNull();
    expect(r.where).toContain("population >= 5000");
    expect(r.innerTail).toBe("ORDER BY population DESC NULLS LAST LIMIT 40");
    // anchored prefix "so%" (no leading wildcard)
    expect(r.params[0]).toBe("so%");
    expect(r.params).toEqual(["so%", "so%", 10, "so"]);
    expect([r.pIdx, r.lIdx, r.xIdx]).toEqual([2, 3, 4]);
  });

  it("3-char lone token → substring, still floored", () => {
    const r = buildPlaceSearchSql("sou", 20)!;
    expect(r.where).toContain("population >= 5000");
    expect(r.params[0]).toBe("%sou%"); // substring, not anchored
    expect(r.params).toEqual(["%sou%", "sou%", 20, "sou"]);
  });

  it("≥4-char lone token → trigram substring, NO population floor", () => {
    const r = buildPlaceSearchSql("sous", 15)!;
    expect(r.where).not.toContain("population >=");
    expect(r.innerTail).toBe("OFFSET 0");
    expect(r.params).toEqual(["%sous%", "sous%", 15, "sous"]);
  });

  it("multi-word query → order-independent AND of substrings, no floor", () => {
    const r = buildPlaceSearchSql("hammam sousse", 40)!;
    expect(r.where).not.toContain("population >=");
    expect(r.where).toContain(" AND ");
    // both tokens as %substrings%, then $prefix (first token), limit, whole query
    expect(r.params).toEqual(["%hammam%", "%sousse%", "hammam%", 40, "hammam sousse"]);
    expect([r.pIdx, r.lIdx, r.xIdx]).toEqual([3, 4, 5]);
  });

  it("sanitizes popFloor to a non-negative integer", () => {
    expect(buildPlaceSearchSql("so", 10, -100)!.where).toContain("population >= 0");
    expect(buildPlaceSearchSql("so", 10, 1234.9)!.where).toContain("population >= 1234");
    expect(buildPlaceSearchSql("so", 10, Number.NaN)!.where).toContain("population >= 5000");
  });

  it("caps the AND-chain at 8 tokens", () => {
    const many = "a1 b2 c3 d4 e5 f6 g7 h8 i9 j10";
    const r = buildPlaceSearchSql(many, 10)!;
    // 8 token params + prefix + limit + exact = 11
    expect(r.params.length).toBe(8 + 3);
  });
});
