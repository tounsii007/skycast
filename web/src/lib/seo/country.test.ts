import { describe, it, expect } from "vitest";
import { countryName, countrySlug, COUNTRY_ALIASES } from "./country";

describe("countryName — English display name from ISO code", () => {
  it("maps known codes", () => {
    expect(countryName("DE")).toBe("Germany");
    expect(countryName("US")).toBe("United States");
    expect(countryName("GB")).toBe("United Kingdom");
    expect(countryName("FR")).toBe("France");
  });
  it("is case-insensitive on the input code", () => {
    expect(countryName("de")).toBe("Germany");
    expect(countryName("fr")).toBe("France");
  });
  it("does not throw on a malformed / empty code — falls back to the input", () => {
    // Intl.DisplayNames.of() throws a RangeError for an invalid-FORMAT subtag ("" / 1 char).
    // The `?? cc` fallback only catches `undefined`, not a throw, so the helper must guard.
    expect(() => countryName("")).not.toThrow();
    expect(() => countryName("Z")).not.toThrow();
    expect(countryName("")).toBe("");
    expect(countryName("Z")).toBe("Z");
  });
  it("returns a non-empty label for a valid-format region without throwing (ZZ = CLDR 'Unknown Region')", () => {
    // ZZ is the CLDR-assigned 'Unknown Region' code, so a name is expected — the invariant
    // that matters is: never throws, always a usable non-empty string.
    const zz = countryName("ZZ");
    expect(typeof zz).toBe("string");
    expect(zz.length).toBeGreaterThan(0);
  });
});

describe("countrySlug — URL slug from ISO code", () => {
  it("slugifies the English name", () => {
    expect(countrySlug("DE")).toBe("germany");
    expect(countrySlug("US")).toBe("united-states");
    expect(countrySlug("GB")).toBe("united-kingdom");
    expect(countrySlug("KR")).toBe("south-korea");
  });
  it("is deterministic", () => {
    expect(countrySlug("US")).toBe(countrySlug("US"));
  });
});

describe("COUNTRY_ALIASES integrity", () => {
  it("every alias points at a real 2-letter ISO code that resolves to a country name", () => {
    for (const [alias, code] of Object.entries(COUNTRY_ALIASES)) {
      expect(code, `${alias} → bad code`).toMatch(/^[A-Z]{2}$/);
      // countryName must resolve it to something OTHER than the bare code (i.e. Intl knows it).
      expect(countryName(code), `${alias} → unknown code ${code}`).not.toBe(code);
    }
  });
  it("keys are URL-slug shaped (lowercase, hyphenated)", () => {
    for (const alias of Object.keys(COUNTRY_ALIASES)) {
      expect(alias).toMatch(/^[a-z0-9-]+$/);
    }
  });
});
