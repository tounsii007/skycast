import { describe, it, expect } from "vitest";
import { holidayTopPool, holidayComparePool } from "./compare-pairs";

// Operator decision 14.09.2026: the "Urlaubsvergleiche" strip shows only top comparisons of top
// resorts and top holiday islands — the curated marquee — and not the algorithmic fill that put
// "Brisbane vs Pattaya", "Barbados vs Las Vegas" and "Alanya vs Ayia Napa" in front of readers.
describe("holidayTopPool", () => {
  it("is the curated marquee: a few dozen pairs, each one a real holiday alternative", async () => {
    const top = holidayTopPool();
    expect(top.length).toBeGreaterThanOrEqual(20);
    expect(top.length).toBeLessThanOrEqual(60);
    // The marquee is seeded first into the full pool, so the display pool is its head.
    const full = await holidayComparePool();
    expect(full.slice(0, top.length).map((p) => p.pair)).toEqual(top.map((p) => p.pair));
  });

  it("carries none of the pairs from the screenshot that prompted the change", () => {
    const shown = new Set(holidayTopPool().map((p) => [p.aLabel, p.bLabel].sort().join(" | ")));
    for (const [x, y] of [["Brisbane", "Pattaya"], ["Barbados", "Las Vegas"], ["Alanya", "Ayia Napa"]]) {
      expect(shown.has([x, y].sort().join(" | ")), `${x} vs ${y}`).toBe(false);
    }
  });

  it("keeps the marquee classics", () => {
    const pairs = new Set(holidayTopPool().map((p) => p.pair));
    for (const p of ["palma-vs-irakleion", "dubai-vs-hurghada", "denpasar-vs-phuket", "cancun-vs-punta-cana"]) {
      expect(pairs.has(p), p).toBe(true);
    }
  });

  it("has no duplicate pair in either direction and every side is labelled and flagged", () => {
    const keys = holidayTopPool().map((p) => [p.a, p.b].sort().join("|"));
    expect(new Set(keys).size).toBe(keys.length);
    for (const p of holidayTopPool()) {
      expect(p.aLabel && p.bLabel && /^[A-Z]{2}$/.test(p.aCc) && /^[A-Z]{2}$/.test(p.bCc), p.pair).toBeTruthy();
    }
  });

  it("does not shrink the full pool the pair logic reads", async () => {
    expect((await holidayComparePool()).length).toBeGreaterThan(holidayTopPool().length * 2);
  });
});
