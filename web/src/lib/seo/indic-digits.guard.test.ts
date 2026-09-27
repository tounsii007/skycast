import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Der Korpus schreibt Zahlen in ar/fa lateinisch — nicht aus Geschmack, sondern weil die
// Seite es tut: `stableCalendarTag` haengt fuer ar und fa `-u-nu-latn` an, also kommt jede
// FORMATIERTE Zahl (Temperatur, Uhrzeit, Datum, Prozent) lateinisch heraus. Stand ein
// handgeschriebenes "۴۸" daneben, trug dieselbe Seite zwei Ziffernschriften.
//
// Ausgenommen, und zwar begruendet:
//   * *-names-l10n.ts — Eigennamen tragen die Ziffer als Teil des Namens,
//   * *.test.* — Tests pruefen gerade die Umformung,
//   * Kommentarzeilen — sie erklaeren das Thema.
const WURZEL = path.join(process.cwd(), "src");
const UEBERSPRINGEN = /(-names-l10n\.ts|\.test\.)/;

function istIndischeZiffer(code: number): boolean {
  return (code >= 0x0660 && code <= 0x0669) || (code >= 0x06f0 && code <= 0x06f9);
}

function dateien(dir: string, raus: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) dateien(p, raus);
    else if (/\.tsx?$/.test(e.name) && !UEBERSPRINGEN.test(e.name)) raus.push(p);
  }
  return raus;
}

describe("Ziffernschrift im Korpus", () => {
  it("schreibt Zahlen in ar/fa lateinisch, wie die Seite sie rendert", () => {
    const treffer: string[] = [];
    for (const datei of dateien(WURZEL)) {
      const zeilen = fs.readFileSync(datei, "utf8").split("\n");
      for (let i = 0; i < zeilen.length; i++) {
        const s = zeilen[i].trim();
        if (s.startsWith("//") || s.startsWith("*") || s.startsWith("/*")) continue;
        let gefunden = false;
        for (let k = 0; k < s.length && !gefunden; k++) {
          if (istIndischeZiffer(s.charCodeAt(k))) gefunden = true;
        }
        if (gefunden) {
          const rel = path.relative(process.cwd(), datei).split(path.sep).join("/");
          treffer.push(`${rel}:${i + 1}  ${s.slice(0, 90)}`);
        }
      }
    }
    expect(treffer, `Arabisch-indische Ziffern im Korpus:\n${treffer.join("\n")}`).toEqual([]);
  });

  it("haelt auch die Trennzeichen lateinisch (U+066B/U+066C)", () => {
    const treffer: string[] = [];
    for (const datei of dateien(WURZEL)) {
      const zeilen = fs.readFileSync(datei, "utf8").split("\n");
      for (let i = 0; i < zeilen.length; i++) {
        const s = zeilen[i].trim();
        if (s.startsWith("//") || s.startsWith("*") || s.startsWith("/*")) continue;
        for (let k = 0; k < s.length; k++) {
          const c = s.charCodeAt(k);
          if (c === 0x066b || c === 0x066c) {
            const rel = path.relative(process.cwd(), datei).split(path.sep).join("/");
            treffer.push(`${rel}:${i + 1}  ${s.slice(0, 90)}`);
            break;
          }
        }
      }
    }
    expect(treffer, `Arabische Zahlentrenner im Korpus:\n${treffer.join("\n")}`).toEqual([]);
  });
});
