// Waechter fuer die Textbreite auf grossen Schirmen.
//
// Befund vom 23.09.2026, auf einem 1700-px-Schirm gemessen: die Karte des Pollen-Saisonkalenders
// war 1.368 px breit, ihre Balken 1.326 — und der Absatz darueber brach bei 768 um, weil er
// `max-w-3xl` trug. Dasselbe Muster stand an sechs weiteren Stellen. Das liest sich nicht als
// Typografie, sondern als Fehler im Aufbau: derselbe Text, der die Grafik erklaert, endet auf
// halber Strecke, waehrend die Grafik bis zum Rand laeuft.
//
// Seitdem gilt:
//   * `max-w-3xl` (768 px) ist keine Breite fuer Text. Entweder folgt der Block seiner Karte,
//     oder er bekommt den 75-Zeichen-Deckel des Fliesstexts — 768 px ist beides nicht.
//   * Langer Fliesstext steht ab 1024 px zweispaltig (proseSectionClass / PROSE_COLUMN_CHARS):
//     die Karte ist ausgenutzt UND die Zeile bleibt bei rund 75 Zeichen.
//   * Die Unterzeile der Ueberschrift (ViewTitle) ist Beschriftung, kein Fliesstext, und traegt
//     deshalb keinen Deckel.
//
// Dieser Test haelt die drei Punkte an der Quelle fest — eine Regel, die nur im Kopf steht,
// kommt mit dem naechsten Absatz zurueck.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = fileURLToPath(new URL("..", import.meta.url));

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx$/.test(p)) out.push(p);
  }
  return out;
}

const FILES = walk(join(SRC, "components")).concat(walk(join(SRC, "app")));

describe("Textbreite auf grossen Schirmen", () => {
  it("benutzt nirgends mehr max-w-3xl als Textbreite", () => {
    const hits = FILES.filter((f) => /\bmax-w-3xl\b/.test(readFileSync(f, "utf8"))).map((f) => f.slice(SRC.length));
    expect(hits, `768 px ist keine Textbreite — Karte oder 75-Zeichen-Deckel:\n${hits.join("\n")}`).toEqual([]);
  });

  it("haelt die Spaltenregel an EINER Stelle", () => {
    const prose = readFileSync(join(SRC, "components/seo/ViewProse.tsx"), "utf8");
    expect(prose).toContain("export const PROSE_COLUMN_CHARS");
    expect(prose).toContain("export function proseSectionClass");
    // Die Mitbenutzer holen sich beides dort ab, statt die Klassenkette abzuschreiben.
    for (const f of ["components/seo/CityWeather.tsx", "components/seo/FaqList.tsx"]) {
      expect(readFileSync(join(SRC, f), "utf8"), f).toMatch(/from "@\/components\/seo\/ViewProse"/);
    }
  });

  it("laesst die Unterzeile der Ueberschrift ungedeckelt", () => {
    const title = readFileSync(join(SRC, "components/shell/ViewTitle.tsx"), "utf8");
    const line = title.split("\n").find((l) => l.includes("{summary}"));
    expect(line, "ViewTitle rendert keine summary mehr?").toBeTruthy();
    expect(line).not.toMatch(/max-w-/);
  });

  it("schaltet die Spalten erst ab lg, damit das Telefon einspaltig bleibt", () => {
    const withCols = FILES.filter((f) => /\bcolumns-2\b/.test(readFileSync(f, "utf8")));
    expect(withCols.length).toBeGreaterThan(0);
    for (const f of withCols) {
      const src = readFileSync(f, "utf8");
      for (const m of src.match(/[\w:[\]&>-]*columns-2/g) ?? []) {
        expect(m, `${f.slice(SRC.length)}: ${m}`).toMatch(/^lg:columns-2$/);
      }
    }
  });
});
