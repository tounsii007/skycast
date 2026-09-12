// Ratsche für den lokalen Großstadt-Index der Ortssuche (lib/geo-major-index).
// Jeder Fall ist ein Befund der Live-Prüfung vom 12.09.2026, bei dem die Suche den gemeinten Ort
// nicht lieferte.
import { describe, expect, it } from "vitest";
import { fuzzyMajorRows, majorPrefixRows, osaDistance } from "./geo-major-index";

describe("majorPrefixRows — große Städte für einen Namensanfang", () => {
  it("liefert Paris für „Pari“ (live: Päri, Pari/Toskana, Parī — kein Paris)", () => {
    const rows = majorPrefixRows("Pari", "de");
    expect(rows[0].name).toBe("Paris");
    expect(rows[0].country_code).toBe("FR");
  });

  it("liefert Berlin für „Berl“ und lokalisiert den Namen", () => {
    expect(majorPrefixRows("Berl", "de")[0].name).toBe("Berlin");
    // „Munich“ ist der englische Tabellenname; auf Deutsch heißt die Zeile München.
    expect(majorPrefixRows("Muni", "de").some((r) => r.name === "München")).toBe(true);
  });

  it("findet auch über den Namen in der Lesersprache („Mail“ → Mailand)", () => {
    expect(majorPrefixRows("Mail", "de").some((r) => r.name === "Mailand" && r.country_code === "IT")).toBe(true);
  });

  it("schweigt bei zu kurzen Eingaben", () => {
    expect(majorPrefixRows("Be", "de")).toEqual([]);
  });
});

describe("fuzzyMajorRows — Tippfehler", () => {
  it("korrigiert vertauschte Buchstaben: „Marbrug“ → Marburg", () => {
    expect(fuzzyMajorRows("Marbrug", "de")[0].name).toMatch(/^Marburg/);
  });

  it("korrigiert einen Doppelbuchstaben: „Hamburgg“ → Hamburg", () => {
    expect(fuzzyMajorRows("Hamburgg", "de")[0].name).toBe("Hamburg");
  });

  it("korrigiert den Anfang eines langen Namens: „New Yrok“ → New York City", () => {
    expect(fuzzyMajorRows("New Yrok", "de")[0].name).toMatch(/^New York/);
  });

  it("erfindet nichts bei Unsinn", () => {
    expect(fuzzyMajorRows("Qwxzyvq", "de")).toEqual([]);
  });
});

describe("osaDistance", () => {
  it("zählt eine Vertauschung als EINEN Schritt", () => {
    expect(osaDistance("marbrug", "marburg", 2)).toBe(1);
    expect(osaDistance("abc", "abc", 1)).toBe(0);
    expect(osaDistance("abc", "xyz", 1)).toBe(2); // früh abgebrochen: > max
  });
});
