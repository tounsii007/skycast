import { describe, expect, it } from "vitest";
import { localizedCity } from "./place-i18n";
import { CH_CITY_NAMES } from "./place-ch-city-names";

// Was dieser Wächter sichert, ist nicht „die Tabelle existiert“, sondern die vier Eigenschaften,
// an denen die Schicht scheitern könnte, ohne dass es jemandem auffällt.

describe("Schweizer Ortsnamen auf de/fr", () => {
  it("rendert die gemessenen Suchformen auf Deutsch und Französisch", () => {
    // Die zwei Namen mit NULL gemessener Nachfrage (Trends, geo=CH, 08.10.2026).
    expect(localizedCity("Sitten", "de", "CH")).toBe("Sion");
    expect(localizedCity("Sitten", "fr", "CH")).toBe("Sion");
    expect(localizedCity("Sankt Gallen", "de", "CH")).toBe("St. Gallen");
    expect(localizedCity("Sankt Gallen", "fr", "CH")).toBe("Saint-Gall");
    // Die Zeilen, bei denen nur das Französische wandert.
    expect(localizedCity("Luzern", "fr", "CH")).toBe("Lucerne");
    expect(localizedCity("Chur", "fr", "CH")).toBe("Coire");
    expect(localizedCity("Thun", "fr", "CH")).toBe("Thoune");
    expect(localizedCity("Zug", "fr", "CH")).toBe("Zoug");
    expect(localizedCity("Schaffhausen", "fr", "CH")).toBe("Schaffhouse");
    expect(localizedCity("Biel/Bienne", "fr", "CH")).toBe("Bienne");
    expect(localizedCity("Bellinzona", "fr", "CH")).toBe("Bellinzone");
  });

  it("lässt Englisch und die übrigen Sprachen unangetastet", () => {
    // Der Auftrag lautete „nur Deutsch und Französisch“. Diese Zusicherung ist der Grund,
    // warum jede Zeile `en` auf dem heutigen Rohwert trägt: alles, was nicht de oder fr ist,
    // fällt über `own.en` auf genau den Namen zurück, den die Seite vorher schon rendert.
    for (const row of CH_CITY_NAMES) {
      expect(localizedCity(row.en, "en", "CH")).toBe(row.en);
      for (const lang of ["it", "es", "nl", "pt", "ja", "ru", "el"]) {
        expect(localizedCity(row.en, lang, "CH")).toBe(row.en);
      }
    }
  });

  it("gilt NUR für die Schweiz — der gleichnamige Ort anderswo bleibt, wie er heißt", () => {
    // Zug (DE) und Emmen (NL) haben auf dieser Domain eine eigene indexierbare Seite, und
    // „Thun“ ist in Frankreich ein Ortsnamensbestandteil. Ohne die Länderfestnagelung hätte
    // die französische Seite des deutschen Zug „Zoug“ geheißen.
    expect(localizedCity("Zug", "fr", "DE")).toBe("Zug");
    expect(localizedCity("Thun", "fr", "FR")).toBe("Thun");
    expect(localizedCity("Chur", "fr", "IN")).toBe("Chur");
    // Und ohne Länderkennung greift die Tabelle gar nicht erst.
    expect(localizedCity("Zug", "fr", undefined)).toBe("Zug");
  });

  it("hält die beiden Orte frei, die bewusst nicht eingedeutscht werden", () => {
    // Gemessen: in der deutschen Autovervollständigung übernimmt der deutsche Namensvetter
    // die ganze Liste (Freiburg im Breisgau, Neuenburg am Rhein). Das Exonym führte an den
    // falschen Ort, darum steht für diese beiden KEINE Zeile in der Tabelle.
    const schluessel = CH_CITY_NAMES.map((r) => r.en.toLowerCase());
    expect(schluessel).not.toContain("fribourg");
    expect(schluessel).not.toContain("neuchâtel");
    expect(localizedCity("Fribourg", "de", "CH")).toBe("Fribourg");
    expect(localizedCity("Neuchâtel", "de", "CH")).toBe("Neuchâtel");
  });

  it("trägt keine Zeile, die nichts ändert", () => {
    // Eine Zeile, deren de UND fr gleich `en` sind, wäre toter Ballast und würde beim nächsten
    // Lesen als „schon erledigt“ missverstanden.
    for (const row of CH_CITY_NAMES) {
      expect(row.de !== row.en || row.fr !== row.en).toBe(true);
    }
  });
});
