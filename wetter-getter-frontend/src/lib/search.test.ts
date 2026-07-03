import { describe, expect, it } from "vitest";
import { buildPlaceSearchSql } from "./utils";

describe("buildPlaceSearchSql — tokenised, order-independent place search", () => {
  it("requires EVERY word (AND) regardless of order — 'hammam sousse' == 'sousse hammam'", () => {
    const a = buildPlaceSearchSql("hammam sousse", 8)!;
    const b = buildPlaceSearchSql("sousse hammam", 8)!;
    // Both split into two AND-combined substring conditions…
    expect(a.where).toContain(" AND ");
    expect(b.where).toContain(" AND ");
    // …and both carry the same two %word% patterns (order in params differs, result is the
    // same set: the name must contain BOTH → "Hammam Sousse" matches either way).
    expect(new Set(a.params.slice(0, 2))).toEqual(new Set(["%hammam%", "%sousse%"]));
    expect(new Set(b.params.slice(0, 2))).toEqual(new Set(["%sousse%", "%hammam%"]));
  });

  it("matches a word anywhere — start / middle / end (leading+trailing wildcard)", () => {
    const { params } = buildPlaceSearchSql("sousse", 8)!;
    expect(params[0]).toBe("%sousse%"); // %…% ⇒ contains, so also starts-with and ends-with
  });

  it("is case-insensitive (query is lower-folded; f_unaccent handles accents in SQL)", () => {
    const { params } = buildPlaceSearchSql("HaMmAm", 8)!;
    expect(params[0]).toBe("%hammam%");
  });

  it("caps a lone 1–2 char token to notable places and orders by population (stays fast)", () => {
    const { where, innerTail } = buildPlaceSearchSql("ha", 8)!;
    expect(where).toContain("population >= 5000");
    expect(innerTail).toMatch(/ORDER BY population DESC/);
  });

  it("does NOT apply the population floor once a 2-char SECOND word is present", () => {
    const { where } = buildPlaceSearchSql("bad ka", 8)!; // multi-word → trigram path, no floor
    expect(where).not.toContain("population >=");
    expect(where).toContain(" AND ");
  });

  it("uses the trigram path (no floor) from 3 characters on", () => {
    const { where, innerTail } = buildPlaceSearchSql("ham", 8)!;
    expect(where).not.toContain("population >=");
    expect(innerTail).toBe("OFFSET 0");
  });

  it("numbers placeholders as tokens $1..$N, then $prefix, $limit, $exact", () => {
    const built = buildPlaceSearchSql("hammam sousse", 7)!;
    expect(built.pIdx).toBe(3); // 2 tokens → prefix is $3
    expect(built.lIdx).toBe(4);
    expect(built.xIdx).toBe(5);
    expect(built.params).toEqual(["%hammam%", "%sousse%", "hammam%", 7, "hammam sousse"]);
  });

  it("returns null for an empty / whitespace-only query", () => {
    expect(buildPlaceSearchSql("   ", 8)).toBeNull();
    expect(buildPlaceSearchSql("", 8)).toBeNull();
  });
});
