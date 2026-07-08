import { describe, it, expect } from "vitest";
import { popForCode, effectivePop } from "./weather-codes";

describe("popForCode — representative precipitation probability by WMO code", () => {
  it("returns 0 for genuinely dry codes (clear/partly/cloudy/fog)", () => {
    for (const c of [0, 1, 2, 3, 45, 48]) expect(popForCode(c)).toBe(0);
  });
  it("returns a high probability for wet codes", () => {
    expect(popForCode(51)).toBe(55); // drizzle
    expect(popForCode(61)).toBe(80); // rain
    expect(popForCode(65)).toBe(80); // heavy rain
    expect(popForCode(71)).toBe(80); // snow
    expect(popForCode(80)).toBe(65); // rain showers
    expect(popForCode(85)).toBe(75); // snow showers
    expect(popForCode(95)).toBe(85); // thunderstorm
  });
});

describe("effectivePop — what the UI should show", () => {
  it("keeps a real upstream probability when present", () => {
    expect(effectivePop(40, 61)).toBe(40);
    expect(effectivePop(10, 3)).toBe(10);
    expect(effectivePop(100, 95)).toBe(100);
  });

  it("fills a code-derived value when upstream reports 0 for a rainy code (the bug)", () => {
    // "It's raining now" (code 61/63) but the feed shipped POP=0 → never show 0%.
    expect(effectivePop(0, 61)).toBe(80);
    expect(effectivePop(0, 63)).toBe(80);
    expect(effectivePop(null, 95)).toBe(85);
    expect(effectivePop(undefined, 80)).toBe(65);
  });

  it("stays 0 for a dry code with no probability", () => {
    expect(effectivePop(0, 0)).toBe(0);
    expect(effectivePop(null, 2)).toBe(0);
  });

  it("treats a measured precip amount as wet even without a probability or wet code", () => {
    expect(effectivePop(0, 3, 1.2)).toBe(60); // overcast code but 1.2 mm measured
    expect(effectivePop(0, 3, 0)).toBe(0); // dry
  });
});
