import { describe, expect, it } from "vitest";
import { currentStrength } from "./surf-current";

describe("currentStrength", () => {
  it("bands the surface-current speed", () => {
    expect(currentStrength(0)).toBe("slack");
    expect(currentStrength(0.3)).toBe("slack");
    expect(currentStrength(1.0)).toBe("weak");
    expect(currentStrength(2.5)).toBe("moderate");
    expect(currentStrength(5)).toBe("strong");
  });

  it("uses magnitude (a negative velocity is still a flow)", () => {
    expect(currentStrength(-4)).toBe("strong");
  });

  it("returns null on a missing / non-finite reading", () => {
    expect(currentStrength(null)).toBeNull();
    expect(currentStrength(undefined)).toBeNull();
    expect(currentStrength(Number.NaN)).toBeNull();
  });
});
