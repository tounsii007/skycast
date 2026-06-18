import { describe, it, expect } from "vitest";
import { cn } from "@/lib/cn";

describe("cn", () => {
  it("joins truthy class values with a single space", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("drops falsy values (false / null / undefined / '' / 0)", () => {
    expect(cn("a", false, null, undefined, "", "b")).toBe("a b");
    expect(cn(0, "a")).toBe("a");
  });

  it("supports the conditional-class idiom", () => {
    const active = true;
    const disabled = false;
    expect(cn("base", active && "is-active", disabled && "is-disabled")).toBe("base is-active");
  });

  it("returns an empty string when nothing is truthy", () => {
    expect(cn(false, null, undefined)).toBe("");
  });
});
