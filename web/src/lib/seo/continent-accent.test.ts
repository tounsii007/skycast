import { describe, it, expect } from "vitest";
import { continentAccent } from "./continent-accent";

const EUROPE = "var(--color-azure)";
const AMERICAS = "var(--color-teal)";
const OCEANIA = "var(--color-cold)";
const ARAB = "var(--color-mod)";
const ASIA = "var(--color-accent)";
const AFRICA = "var(--color-hot)";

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

  // Der Ton MUSS ein Token-Verweis bleiben, kein Hex-Literal: ein Literal schaltet mit
  // keinem Farbmodus um und war am 31.08.2026 die größte Kontrastursache im hellen Modus.
  it("gibt immer einen Token-Verweis zurück, nie ein Hex-Literal", () => {
    for (const cc of ["DE", "US", "AU", "SA", "JP", "NG", "AQ", "ZZ"]) {
      expect(continentAccent(cc)).toMatch(/^var\(--color-[a-z0-9-]+\)$/);
    }
  });
});
