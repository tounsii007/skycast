import { describe, it, expect } from "vitest";
import { continentAccent } from "./continent-accent";

const EUROPE = "#4aa3ff";
const AMERICAS = "#5ad1b3";
const OCEANIA = "#56b4e9";
const ARAB = "#e0a83a";
const ASIA = "#9a7bff";
const AFRICA = "#ff8f6b";

describe("continentAccent — per-continent hue with a stable Arab overlay precedence", () => {
  it("maps the plain continents", () => {
    expect(continentAccent("DE")).toBe(EUROPE);
    expect(continentAccent("FR")).toBe(EUROPE);
    expect(continentAccent("US")).toBe(AMERICAS);
    expect(continentAccent("BR")).toBe(AMERICAS);
    expect(continentAccent("AU")).toBe(OCEANIA);
    expect(continentAccent("JP")).toBe(ASIA);
    expect(continentAccent("CN")).toBe(ASIA);
    expect(continentAccent("NG")).toBe(AFRICA);
    expect(continentAccent("ZA")).toBe(AFRICA);
  });

  it("resolves Arab-League countries to the ARAB hue BEFORE their continent (stable overlap)", () => {
    // Saudi Arabia is geographically Asian, Egypt African — both must read as ARAB, not
    // asia/africa, because the arab overlay is checked first.
    expect(continentAccent("SA")).toBe(ARAB);
    expect(continentAccent("EG")).toBe(ARAB);
  });

  it("falls back to the default (europe blue) for an unmapped code", () => {
    expect(continentAccent("AQ")).toBe(EUROPE); // Antarctica → no continent bucket → default
    expect(continentAccent("ZZ")).toBe(EUROPE);
  });

  it("always returns a valid hex colour", () => {
    for (const cc of ["DE", "US", "AU", "SA", "JP", "NG", "AQ"]) {
      expect(continentAccent(cc)).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
