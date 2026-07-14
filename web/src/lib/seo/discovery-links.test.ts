import { describe, it, expect } from "vitest";
import { pickForKey, discoveryCitiesFor, seasonForMonth } from "./discovery-links";

const pool = Array.from({ length: 72 }, (_, i) => `city-${i}`);

describe("pickForKey — deterministic per-key selection", () => {
  it("is deterministic (same key → identical selection)", () => {
    expect(pickForKey("hourly", pool, 24)).toEqual(pickForKey("hourly", pool, 24));
  });

  it("returns exactly `limit` unique items drawn from the pool", () => {
    const sel = pickForKey("map", pool, 24);
    expect(sel.length).toBe(24);
    expect(new Set(sel).size).toBe(24); // no dups
    expect(sel.every((c) => pool.includes(c))).toBe(true);
  });

  it("returns the whole pool when it is not larger than the limit", () => {
    const small = ["a", "b", "c"];
    expect(pickForKey("x", small, 24)).toEqual(small);
  });

  it("different keys produce different selections (not the same 24 everywhere)", () => {
    const a = pickForKey("hourly", pool, 24).join(",");
    const b = pickForKey("aviation", pool, 24).join(",");
    const c = pickForKey("severe", pool, 24).join(",");
    expect(a).not.toBe(b);
    expect(b).not.toBe(c);
    expect(a).not.toBe(c);
  });

  it("covers a decent spread of the pool across several views (not clustered on index 0)", () => {
    const seen = new Set<string>();
    for (const v of ["hourly", "map", "severe", "aviation", "climate", "history"]) {
      for (const c of pickForKey(v, pool, 24)) seen.add(c);
    }
    // Six views × 24 should touch well over a third of a 72-pool.
    expect(seen.size).toBeGreaterThan(30);
  });
});

describe("discoveryCitiesFor", () => {
  it("delegates to pickForKey and honours the salt", () => {
    expect(discoveryCitiesFor("map", pool, 24)).toEqual(pickForKey("map:", pool, 24));
    expect(discoveryCitiesFor("map", pool, 24, "winter")).not.toEqual(discoveryCitiesFor("map", pool, 24, "summer"));
  });
});

describe("seasonForMonth", () => {
  it("maps months to northern-hemisphere seasons", () => {
    expect(seasonForMonth(0)).toBe("winter"); // Jan
    expect(seasonForMonth(3)).toBe("spring"); // Apr
    expect(seasonForMonth(6)).toBe("summer"); // Jul
    expect(seasonForMonth(9)).toBe("autumn"); // Oct
    expect(seasonForMonth(11)).toBe("winter"); // Dec
  });
});
