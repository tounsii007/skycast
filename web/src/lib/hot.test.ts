import { describe, it, expect } from "vitest";
import { HOT_C, isHotC, hotCls, hotStyle } from "./hot";
import { ACCENTS } from "./colors";

// The dangerous-heat alarm threshold + helpers. The contract: ALWAYS in raw Celsius
// (before any °F conversion), finite-guarded, and at/above HOT_C it adds the
// reduced-motion-safe .weathervio-alarm class + the "bad" accent colour.
describe("isHotC", () => {
  it("treats HOT_C and above as hot", () => {
    expect(HOT_C).toBe(33);
    expect(isHotC(33)).toBe(true);
    expect(isHotC(40.5)).toBe(true);
  });
  it("treats below HOT_C as not hot", () => {
    expect(isHotC(32.9)).toBe(false);
    expect(isHotC(0)).toBe(false);
    expect(isHotC(-10)).toBe(false);
  });
  it("rejects non-finite values", () => {
    expect(isHotC(NaN)).toBe(false);
    expect(isHotC(Infinity)).toBe(false);
  });
});

describe("hotCls", () => {
  it("appends the alarm class only when hot", () => {
    expect(hotCls("text-lg", 35)).toBe("text-lg weathervio-alarm");
    expect(hotCls("text-lg", 20)).toBe("text-lg");
  });
});

describe("hotStyle", () => {
  it("returns the bad-accent colour when hot, else undefined", () => {
    expect(hotStyle(35)).toEqual({ color: ACCENTS.bad });
    expect(hotStyle(20)).toBeUndefined();
  });
});
