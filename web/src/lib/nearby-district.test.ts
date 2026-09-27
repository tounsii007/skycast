import { describe, it, expect } from "vitest";
import { isDistrict } from "./nearby-slice";

/**
 * "Stadtteile als Städte" in der Umgebungsliste (gemeldet 27.09.2026): neben Hamburg standen
 * "Wandsbek", "Hamburg-Nord" und "Marienthal", als wären es eigene Städte.
 *
 * Sie stehen im Pool, weil er ab 30.000 Einwohnern führt — und ein Hamburger Bezirk hat
 * 287.000 bis 411.000. `isDistrict` sperrt sie nicht, es rangiert sie hinter die echten
 * Städte; deshalb darf die Regel hier allein am Namen arbeiten, während dieselbe Regel im
 * Index-Tor zusätzlich den Merkmalscode PPLX verlangt.
 */
describe("isDistrict — was jetzt zusaetzlich erkannt wird", () => {
  it("positionale Namen", () => {
    for (const n of ["Mitte", "Zentrum", "Innenstadt", "Altstadt", "Centro", "Centre", "Midtown", "Downtown"]) {
      expect(isDistrict(n), n).toBe(true);
    }
  });

  it("Stadt plus Himmelsrichtung — der gemeldete Fall", () => {
    for (const n of ["Hamburg-Nord", "Hamburg-Mitte", "Köln-Süd", "Leipzig-West", "Wien-Nordost", "Bristol South"]) {
      expect(isDistrict(n), n).toBe(true);
    }
  });

  it("die schon vorher erkannten Formen weiterhin", () => {
    for (const n of ["Paris 19 Buttes-Chaumont", "Marseille 13e Arrondissement", "Wien 01", "Praha 4"]) {
      expect(isDistrict(n), n).toBe(true);
    }
  });
});

describe("isDistrict — was es NICHT anfassen darf", () => {
  it("gewoehnliche Staedte bleiben Staedte", () => {
    for (const n of [
      "Hamburg", "Frankfurt am Main", "Bergisch Gladbach", "Baden-Baden", "Castrop-Rauxel",
      "Villingen-Schwenningen", "Stratford-upon-Avon", "Newcastle upon Tyne", "Rio de Janeiro",
    ]) {
      expect(isDistrict(n), n).toBe(false);
    }
  });

  it("Ortsnamen, die ein Datum sind, bleiben Orte", () => {
    // Der `(?!\s*de\s)`-Schutz der alten Regel: echte lateinamerikanische Staedte.
    for (const n of ["9 de Julio", "25 de Mayo", "3 de Febrero"]) {
      expect(isDistrict(n), n).toBe(false);
    }
  });

  it("bekannte Stadtteile mit Eigennamen werden weiterhin NICHT erkannt — und das ist ehrlich so", () => {
    // Die Grenze der Methode: am Namen ist "Wandsbek" nicht von einer Kleinstadt zu
    // unterscheiden, und der Pool traegt keinen Merkmalscode. Faellt dieser Test eines
    // Tages rot aus, hat jemand dem Pool ein Merkmal gegeben — dann gehoert die Regel
    // darauf umgestellt, statt die Namensliste zu verlaengern.
    for (const n of ["Wandsbek", "Marienthal", "Gallus", "Altona", "Kreuzberg", "Hollywood"]) {
      expect(isDistrict(n), n).toBe(false);
    }
  });
});
