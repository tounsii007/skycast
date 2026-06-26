import { describe, it, expect } from "vitest";
import { popFloor } from "./map-common";

// popFloor drives the map's server-side decluttering: only places above the floor
// for the current zoom are returned, so the thresholds (and that they ease DOWN as
// you zoom in) are the contract.
describe("popFloor", () => {
  it("returns the documented floor per zoom band", () => {
    expect(popFloor(0)).toBe(3_000_000);
    expect(popFloor(3)).toBe(3_000_000);
    expect(popFloor(4)).toBe(1_200_000);
    expect(popFloor(5)).toBe(500_000);
    expect(popFloor(6)).toBe(50_000);
    expect(popFloor(7)).toBe(0);
    expect(popFloor(12)).toBe(0);
  });

  it("never increases as the zoom increases (more places allowed when zoomed in)", () => {
    let prev = Infinity;
    for (let z = 0; z <= 12; z++) {
      const f = popFloor(z);
      expect(f).toBeLessThanOrEqual(prev);
      prev = f;
    }
  });
});
