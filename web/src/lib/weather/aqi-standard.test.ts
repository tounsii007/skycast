import { describe, it, expect } from "vitest";
import { EAQI_SKALA_MAX, aqiStandardFor, aqiStandardLabel, eaqiLevel } from "./aqi-standard";
import { aqLevelLabel, factLocaleCovered } from "@/lib/seo/fact-levels";
import { LOCALES } from "@/lib/i18n";

/**
 * Der gemeldete Befund: "Luftqualität als US-AQI für Deutschland".
 *
 * Der entscheidende Punkt steht im ersten Test — die Entscheidung haengt am ORT, nicht daran,
 * ob ein europaeischer Wert vorliegt. Open-Meteo liefert `european_aqi` weltweit (gemessen am
 * 27.09.2026: Tokio 77, New York 23, Sydney 40), ein "zeig ihn, wenn er da ist" waere also
 * derselbe Fehler mit umgekehrtem Vorzeichen.
 */
describe("aqiStandardFor — der Ort entscheidet", () => {
  it("in Deutschland und den uebrigen EAQI-Laendern gilt der europaeische Index", () => {
    for (const cc of ["DE", "FR", "AT", "PL", "ES", "IT", "NL", "SE", "GB", "CH", "NO", "TR", "RS"]) {
      expect(aqiStandardFor(cc), cc).toBe("eaqi");
    }
  });

  it("ausserhalb gilt der US-AQI — auch dort, wo Open-Meteo einen europaeischen Wert liefert", () => {
    for (const cc of ["US", "JP", "AU", "CA", "IN", "CN", "BR", "EG", "ZA", "MX"]) {
      expect(aqiStandardFor(cc), cc).toBe("us");
    }
  });

  it("ohne Laendercode faellt es auf den US-AQI zurueck, nicht auf 'unbekannt'", () => {
    // Die Kachel muss immer eine Skala haben; die weltweit verbreitete ist die sichere Wahl.
    expect(aqiStandardFor(null)).toBe("us");
    expect(aqiStandardFor(undefined)).toBe("us");
    expect(aqiStandardFor("")).toBe("us");
    expect(aqiStandardFor("   ")).toBe("us");
  });

  it("die Schreibweise des Codes ist egal", () => {
    expect(aqiStandardFor("de")).toBe("eaqi");
    expect(aqiStandardFor(" De ")).toBe("eaqi");
  });
});

describe("eaqiLevel — die Bandgrenzen des EAQI", () => {
  it("trifft die Grenzen der vier gefalteten Stufen", () => {
    expect(eaqiLevel(0)).toBe(0);
    expect(eaqiLevel(19.9)).toBe(0);
    expect(eaqiLevel(20)).toBe(1);
    expect(eaqiLevel(59.9)).toBe(1);
    expect(eaqiLevel(60)).toBe(2);
    expect(eaqiLevel(79.9)).toBe(2);
    expect(eaqiLevel(80)).toBe(3);
    expect(eaqiLevel(250)).toBe(3);
  });

  it("bleibt im Wertebereich, den AQ_COLORS und aqLevelLabel kennen", () => {
    for (const v of [0, 5, 20, 40, 60, 80, 100, 500]) {
      const l = eaqiLevel(v);
      expect(l).toBeGreaterThanOrEqual(0);
      expect(l).toBeLessThanOrEqual(3);
    }
  });

  it("der gemeldete Fall liest sich jetzt europaeisch", () => {
    // Marburg am 27.09.2026: us_aqi 49, european_aqi 33. Auf der US-Skala ist 49 "gut"
    // (0-50), auf der europaeischen ist 33 "fair" — dieselbe Luft, zwei Zahlen. Die Kachel
    // zeigt in Deutschland jetzt die 33.
    expect(aqiStandardFor("DE")).toBe("eaqi");
    expect(eaqiLevel(33)).toBe(1);
  });
});

describe("die Bandnamen sind in jeder App-Sprache da", () => {
  it("aqLevelLabel liefert fuer jede Stufe und jede App-Sprache einen Text", () => {
    // LOCALES traegt Objekte ({ code, name, country }), nicht die Kuerzel selbst.
    const sprachen = LOCALES.map((l) => l.code);
    expect(sprachen.length).toBeGreaterThan(20);
    for (const lang of sprachen) {
      for (const level of [0, 1, 2, 3] as const) {
        expect(aqLevelLabel(lang, level), `${lang}/${level}`).toBeTruthy();
      }
    }
  });

  it("eine unbekannte Sprache erbt das Englische statt leer zu bleiben", () => {
    // Welche Sprachen eine EIGENE Bandtabelle haben, fuehrt fact-levels.test — das hier ist
    // nur der Rueckfall, auf den sich die Kachel verlaesst.
    expect(aqLevelLabel("xx-nonexistent", 1)).toBe(aqLevelLabel("en", 1));
    expect(factLocaleCovered("de")).toBe(true);
  });
});

describe("Etiketten und Skala", () => {
  it("nennen den Index beim Namen", () => {
    expect(aqiStandardLabel("eaqi")).toBe("EU AQI");
    expect(aqiStandardLabel("us")).toBe("US AQI");
  });

  it("die EAQI-Skala endet dort, wo die benannten Baender enden", () => {
    expect(EAQI_SKALA_MAX).toBe(100);
  });
});
