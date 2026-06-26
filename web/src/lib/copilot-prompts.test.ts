import { describe, it, expect } from "vitest";
import { orderIntroPrompts } from "./copilot-prompts";

const POOL = ["prompt.run", "prompt.rain", "prompt.uv", "prompt.umbrella", "prompt.bike", "prompt.sunscreen"];

describe("orderIntroPrompts", () => {
  it("leaves the order untouched when no context flag is set", () => {
    expect(orderIntroPrompts(POOL, {})).toEqual(POOL);
  });

  it("floats the umbrella/rain prompts to the front when rain is soon", () => {
    const out = orderIntroPrompts(POOL, { rainSoon: true });
    expect(out[0]).toBe("prompt.umbrella");
    expect(out.slice(0, 3)).toEqual(["prompt.umbrella", "prompt.rain"].concat(out[2] === "prompt.rainTiming" ? ["prompt.rainTiming"] : [out[2]]));
    // no key dropped or duplicated
    expect(out.length).toBe(POOL.length);
    expect(new Set(out).size).toBe(POOL.length);
  });

  it("floats the UV prompt to the front when UV is high", () => {
    const out = orderIntroPrompts(POOL, { highUv: true });
    expect(out[0]).toBe("prompt.uv");
    expect(out[1]).toBe("prompt.sunscreen");
  });

  it("prioritizes rain over UV when both apply", () => {
    const out = orderIntroPrompts(POOL, { rainSoon: true, highUv: true });
    expect(out[0]).toBe("prompt.umbrella");
    expect(out.indexOf("prompt.uv")).toBeGreaterThan(out.indexOf("prompt.rain"));
    expect(new Set(out).size).toBe(POOL.length);
  });

  it("ignores priority keys that were filtered out of the pool", () => {
    const noRain = ["prompt.run", "prompt.uv", "prompt.bike", "prompt.sunscreen"];
    const out = orderIntroPrompts(noRain, { rainSoon: true });
    expect(out).toEqual(noRain); // umbrella/rain not present → unchanged
  });

  it("does not mutate the input array", () => {
    const input = [...POOL];
    orderIntroPrompts(input, { rainSoon: true });
    expect(input).toEqual(POOL);
  });
});
