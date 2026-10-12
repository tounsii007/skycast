// „Keine Belastung" und „nicht gemessen" sind zwei verschiedene Aussagen.
//
// GEMESSEN AM 12.10.2026 im Browser auf /de/pollen/australia/sydney — Sydney liegt ausserhalb
// der CAMS-Abdeckung, und die Seite sagte das auch, zweimal und ehrlich:
//
//   „Für Sydney sind derzeit keine Pollendaten verfügbar."
//   „Am dichtesten sind die Pollendaten in Europa; für manche Regionen liegen keine Werte vor."
//
// DAZWISCHEN stand eine Tabelle, in der alle sechs Arten und alle vier Tage „Keine" lasen.
// „Keine" ist die Beschriftung von Rang 0 und liest sich als GEMESSENE NULL. Der Auftrag
// benennt genau das: „Unterschied zwischen Nullbelastung und fehlenden Daten. Null ist nicht
// automatisch fehlend."
//
// WO DIE TRENNUNG HINGEHOERT, und wo nicht: `pollenRank` bildet `null`, `NaN` und `0` alle auf
// Rang 0 ab, und das ist DORT richtig — es ist eine Farb- und Bandfunktion, und eine fehlende
// Messung darf nicht rot werden (der Kommentar an ihrer NaN-Pruefung sagt das selbst). Die
// Unterscheidung gehoert an die Stelle, die die Zeile ZEICHNET.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pollenRank } from "./pollen-rank";

const SRC = () => readFileSync(join(process.cwd(), "src", "components", "seo", "Pollen.tsx"), "utf8");

describe("Pollen: fehlend ist nicht null", () => {
  it("pollenRank bleibt eine Bandfunktion — fehlend und null sind dort beide 0", () => {
    // Nicht „noch nicht behoben", sondern die Arbeitsteilung: eine fehlende Messung darf keine
    // Farbe aus dem oberen Band bekommen.
    expect(pollenRank(null)).toBe(0);
    expect(pollenRank(undefined)).toBe(0);
    expect(pollenRank(Number.NaN)).toBe(0);
    expect(pollenRank(0)).toBe(0);
    expect(pollenRank(5)).toBe(1);
  });

  it("das Zeilenmodell trennt sie", () => {
    const s = SRC();
    expect(s, "die Zeile merkt sich nicht, ob gemessen wurde").toMatch(/missing:\s*grains == null/);
    expect(s, "der Tagesausblick merkt es sich nicht").toMatch(/const missing = TYPES\.every\(\(k\) => d\[k\] == null\)/);
  });

  it("und die Ausgabe behauptet nichts, wo nichts gemessen wurde", () => {
    const s = SRC();
    // Drei Stellen zeichnen eine Einstufung: die Art-Zeile, der Spitzenwert oben und die
    // Tageskachel. Jede muss den fehlenden Fall kennen.
    const stellen = [
      /row\.missing \?/,
      /hasData \? worst\.riskLabel/,
      /d\.missing \?/,
    ];
    const fehlend = stellen.filter((re) => !re.test(s)).map(String);
    expect(fehlend.join("\n"), "eine Zeichenstelle kennt den fehlenden Fall nicht").toBe("");
  });

  it("der Strich ist sprachlos, die Vorlesefassung nicht", () => {
    // Ein Gedankenstrich braucht keine 34 Uebersetzungen; der Grund steht fuer Screenreader
    // im vorhandenen, lokalisierten `pollen.noData`.
    const s = SRC();
    const blocks = [...s.matchAll(/missing \?[\s\S]{0,260}?pollen\.noData/g)];
    expect(blocks.length, "ein fehlender Wert ohne vorgelesene Begruendung").toBeGreaterThanOrEqual(2);
    expect(s).toMatch(/aria-hidden="true">—<\/span>/);
  });

  it("der Trendsatz zaehlt keinen Tag auf, der nicht gemessen wurde", () => {
    const s = SRC();
    expect(s).toMatch(/const trendDays = outlook\.filter\(\(d\) => !d\.missing\)/);
    // Und er entfaellt ganz, wenn danach kein Paar mehr uebrig ist — ein einzelner Tag ist
    // kein Trend, und eine leere Aufzaehlung waere ein halber Satz.
    expect(s).toMatch(/if \(trendDays\.length > 1\)/);
  });
});
