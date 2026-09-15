import { describe, it, expect } from "vitest";
import { svgCoord } from "./svg-coord";

// The next double above x — what the other engine's sin/cos returns in the cases that differ.
function nextUp(x: number): number {
  const v = new DataView(new ArrayBuffer(8));
  v.setFloat64(0, x);
  v.setBigUint64(0, v.getBigUint64(0) + BigInt(1));
  return v.getFloat64(0);
}

describe("svgCoord", () => {
  it("rounds to three decimals", () => {
    // The two pairs React reported: sun-arc tick (15.09.2026) and dashboard wind dial.
    expect(svgCoord(40.21624580712901)).toBe(40.216);
    expect(svgCoord(40.216245807129006)).toBe(40.216);
    expect(svgCoord(18.43078061834695)).toBe(18.431);
    expect(svgCoord(18.430780618346958)).toBe(18.431);
    expect(svgCoord(-12.34567)).toBe(-12.346);
    expect(svgCoord(160)).toBe(160);
  });

  it("serialises both sides of a one-ulp disagreement identically", () => {
    // The sun-arc tick expression over a whole half-turn, as Node and as the neighbouring double.
    const differ: number[] = [];
    for (let i = 0; i < 20_000; i++) {
      const v = 74 - 50 * Math.sin((i / 20_000) * Math.PI);
      if (String(svgCoord(nextUp(v))) !== String(svgCoord(v))) differ.push(v);
    }
    expect(differ).toEqual([]);
  });
});
