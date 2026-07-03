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

  it("matches a ≥4-char word anywhere — start / middle / end (leading+trailing wildcard)", () => {
    const { params } = buildPlaceSearchSql("sousse", 8)!;
    expect(params[0]).toBe("%sousse%"); // %…% ⇒ contains, so also starts-with and ends-with
  });

  it("is case-insensitive (query is lower-folded; f_unaccent handles accents in SQL)", () => {
    const { params } = buildPlaceSearchSql("HaMmAm", 8)!;
    expect(params[0]).toBe("%hammam%");
  });

  it("floors + population-orders a lone 2–3 char token (the speed fix), 2 chars anchored", () => {
    const two = buildPlaceSearchSql("ha", 8)!;
    expect(two.where).toContain("population >= 5000");
    expect(two.innerTail).toMatch(/ORDER BY population DESC/);
    expect(two.params[0]).toBe("ha%"); // 2 chars → anchored prefix (indexable), NOT "%ha%"

    const three = buildPlaceSearchSql("dia", 8)!; // 3 chars → floored, but SUBSTRING (mid-name hits)
    expect(three.where).toContain("population >= 5000");
    expect(three.innerTail).toMatch(/ORDER BY population DESC/);
    expect(three.params[0]).toBe("%dia%"); // substring so "sou"→Sousse, "dia"→Indianapolis survive
  });

  it("does NOT apply the population floor once a 2-char SECOND word is present", () => {
    const { where } = buildPlaceSearchSql("bad ka", 8)!; // multi-word → trigram path, no floor
    expect(where).not.toContain("population >=");
    expect(where).toContain(" AND ");
  });

  it("uses the trigram substring path (no floor) from 4 characters on", () => {
    const { where, innerTail, params } = buildPlaceSearchSql("hamm", 8)!;
    expect(where).not.toContain("population >=");
    expect(innerTail).toBe("OFFSET 0");
    expect(params[0]).toBe("%hamm%"); // ≥4 chars → back to mid-word substring matching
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
