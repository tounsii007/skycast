import { describe, expect, it } from "vitest";
import { precipitationChance } from "./weather-codes";

describe("displayed precipitation probability", () => {
  it("keeps a reported zero distinct from no data", () => {
    expect(precipitationChance(45)).toEqual({ value: 45, estimated: false });
    expect(precipitationChance(0)).toEqual({ value: 0, estimated: false });
    expect(precipitationChance(undefined)).toEqual({ value: null, estimated: false });
    expect(precipitationChance(null)).toEqual({ value: null, estimated: false });
  });
  it("keeps the displayed probability within its percentage scale", () => {
    expect(precipitationChance(100).value).toBe(100);
    expect(precipitationChance(120).value).toBeNull();
    expect(precipitationChance(-4).value).toBeNull();
    expect(precipitationChance(NaN).value).toBeNull();
  });
});
