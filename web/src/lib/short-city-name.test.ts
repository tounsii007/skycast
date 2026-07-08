import { describe, it, expect } from "vitest";
import { shortCityName } from "./place-i18n";

describe("shortCityName — compact German city name for the top bar", () => {
  it("strips a trailing locational qualifier", () => {
    expect(shortCityName("Marburg an der Lahn")).toBe("Marburg");
    expect(shortCityName("Frankfurt am Main")).toBe("Frankfurt");
    expect(shortCityName("Bad Homburg vor der Höhe")).toBe("Bad Homburg");
    expect(shortCityName("Freiburg im Breisgau")).toBe("Freiburg");
    expect(shortCityName("Rothenburg ob der Tauber")).toBe("Rothenburg");
    expect(shortCityName("Landau in der Pfalz")).toBe("Landau");
  });

  it("strips a parenthetical river", () => {
    expect(shortCityName("Halle (Saale)")).toBe("Halle");
    expect(shortCityName("Frankfurt (Oder)")).toBe("Frankfurt");
  });

  it("leaves plain names untouched", () => {
    expect(shortCityName("Berlin")).toBe("Berlin");
    expect(shortCityName("München")).toBe("München");
    expect(shortCityName("Bad Homburg")).toBe("Bad Homburg");
  });

  it("does not over-strip non-German names (callers gate on DE, but be safe)", () => {
    // No standalone German preposition → unchanged.
    expect(shortCityName("Newcastle upon Tyne")).toBe("Newcastle upon Tyne");
    expect(shortCityName("Rio de Janeiro")).toBe("Rio de Janeiro");
    expect(shortCityName("Los Angeles")).toBe("Los Angeles");
  });

  it("handles empty / undefined", () => {
    expect(shortCityName("")).toBe("");
    expect(shortCityName(undefined)).toBe("");
  });
});
