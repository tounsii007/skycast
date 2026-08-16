import { describe, it, expect } from "vitest";
import { pickForKey, discoveryCitiesFor, seasonForMonth, regionSpreadCities } from "./discovery-links";
import { POPULAR_CITIES_BY_REGION } from "./popular-cities";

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

  // REGRESSION: with the real ViewExplore params (pool 72, limit 24), the views longrange /
  // history / copilot hash to stride 4, which shares a factor with 72 (gcd 4) → the strided walk
  // reaches only 18 of 24 needed indices. The old unbounded `while` then spun the CPU forever,
  // blocking the whole Node event loop and 504-ing the entire site. Every view must terminate and
  // return exactly `limit` unique items. (A hang here would trip vitest's test timeout.)
  it("terminates and returns `limit` items for EVERY app-view (no infinite loop on non-coprime stride)", () => {
    const views = ["hourly", "map", "severe", "aviation", "longrange", "outlook", "travel", "climate", "history", "copilot"];
    for (const v of views) {
      const sel = pickForKey(v, pool, 24);
      expect(sel.length, `view ${v}`).toBe(24);
      expect(new Set(sel).size, `view ${v} dedup`).toBe(24);
      expect(sel.every((c) => pool.includes(c)), `view ${v} membership`).toBe(true);
    }
  });

  it("stays terminating across many pool sizes × keys (fuzz the coprime edge cases)", () => {
    for (let len = 25; len <= 96; len++) {
      const p = Array.from({ length: len }, (_, i) => i);
      for (const key of ["a", "bb", "longrange", "history", "copilot", "x9", "zzz", "q"]) {
        const sel = pickForKey(key, p, 24);
        expect(sel.length, `len ${len} key ${key}`).toBe(24);
        expect(new Set(sel).size, `len ${len} key ${key} dedup`).toBe(24);
      }
    }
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

describe("regionSpreadCities — the geographic floor for hub grids", () => {
  it("returns perRegion cities from every curated region", () => {
    const out = regionSpreadCities("heatstress", 2);
    expect(out).toHaveLength(POPULAR_CITIES_BY_REGION.length * 2);
  });

  it("covers every region — the bug was 24 slots with no European or African city", () => {
    const picked = new Set(regionSpreadCities("heatstress", 2).map((c) => c.slug));
    for (const r of POPULAR_CITIES_BY_REGION) {
      expect(r.cities.some((c) => picked.has(c.slug)), `Region ohne Stadt: ${r.region}`).toBe(true);
    }
  });

  it("is deterministic per view (ISR-cacheable) but differs between views", () => {
    const a = regionSpreadCities("heatstress", 2).map((c) => c.slug);
    expect(regionSpreadCities("heatstress", 2).map((c) => c.slug)).toEqual(a);
    const b = regionSpreadCities("fire", 2).map((c) => c.slug);
    expect(b).not.toEqual(a);
  });

  it("never repeats a city within one call", () => {
    const out = regionSpreadCities("soaring", 3).map((c) => `${c.cc}/${c.slug}`);
    expect(new Set(out).size).toBe(out.length);
  });
});
