import { describe, it, expect } from "vitest";
import { snowBandOf } from "./snow-band";

describe("snowBandOf", () => {
  it("separates the four days a skier actually distinguishes", () => {
    expect(snowBandOf(25)).toBe("powder");
    expect(snowBandOf(15)).toBe("powder"); // on the cut
    expect(snowBandOf(8)).toBe("fresh");
    expect(snowBandOf(5)).toBe("fresh"); // on the cut
    expect(snowBandOf(2)).toBe("dusting");
    expect(snowBandOf(1)).toBe("dusting"); // on the cut
    expect(snowBandOf(0.4)).toBe("none"); // below the cut, not "a bit of a dusting"
  });

  it("is ABSOLUTE, not relative to the week's own maximum", () => {
    // This is the one thing that must not be made relative. A relative scale would call 3 cm a
    // powder day whenever the rest of the week happened to be dry — the single promise a ski page
    // cannot make, because somebody drives four hours on it.
    expect(snowBandOf(3)).toBe("dusting");
    expect(snowBandOf(3)).not.toBe("powder");
    // And 20 cm reads the same whether or not a 60 cm day sits next to it.
    expect(snowBandOf(20)).toBe("powder");
  });

  it("never rounds a missing reading upward", () => {
    // A day the model has no number for is not a powder day. On a ski page, guessing upward is
    // the one direction that costs somebody a wasted drive.
    expect(snowBandOf(null)).toBe("none");
    expect(snowBandOf(undefined)).toBe("none");
    expect(snowBandOf(NaN)).toBe("none");
    expect(snowBandOf(-5)).toBe("none");
  });
});
