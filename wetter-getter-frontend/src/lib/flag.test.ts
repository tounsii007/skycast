import { describe, it, expect } from "vitest";
import { flagFromCode } from "./flag";

describe("flagFromCode — ISO-3166 alpha-2 → flag emoji", () => {
  it("maps a valid code to its regional-indicator pair", () => {
    expect(flagFromCode("DE")).toBe("🇩🇪");
    expect(flagFromCode("TN")).toBe("🇹🇳");
    expect(flagFromCode("US")).toBe("🇺🇸");
  });
  it("is case-insensitive", () => {
    expect(flagFromCode("de")).toBe(flagFromCode("DE"));
    expect(flagFromCode("fr")).toBe("🇫🇷");
  });
  it("falls back to the white flag for invalid input", () => {
    expect(flagFromCode("")).toBe("🏳️");
    expect(flagFromCode("X")).toBe("🏳️");
    expect(flagFromCode("USA")).toBe("🏳️");
  });
  it("always yields two regional-indicator code points for valid codes", () => {
    const cps = [...flagFromCode("JP")].map((c) => c.codePointAt(0)!);
    expect(cps).toHaveLength(2);
    for (const cp of cps) {
      expect(cp).toBeGreaterThanOrEqual(0x1f1e6);
      expect(cp).toBeLessThanOrEqual(0x1f1ff);
    }
  });
});
