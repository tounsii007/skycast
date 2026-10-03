import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

/**
 * Die senkrechte Geste gehoert der SEITE.
 *
 * `touch-action: none` schaltet jede Standard-Beruehrungsgeste ab — auch das Scrollen. Auf
 * einem Diagramm, das quer ueber eine lange Seite liegt, heisst das: wer mit dem Daumen dort
 * landet und wischt, bewegt nichts.
 *
 * Am 03.10.2026 gemessen: `touch-none` stand in der GANZEN App genau einmal, in
 * `SeaTideChart` — zwei Baender von 316 x 64 px auf der Strandseite bei 390 px Breite. Jedes
 * Geschwister-Diagramm nimmt `touch-pan-y` (HourlyBarStrip, NextHoursCurve), und
 * NextHoursCurve begruendet es im Kommentar: die senkrechte Geste abgeben, die waagerechte
 * behalten. Rund drei Viertel des Verkehrs sind Telefone.
 *
 * Der Waechter prueft die QUELLE, nicht das gerenderte Ergebnis: eine Zeigerflaeche entsteht
 * aus einer Klasse im Markup, und genau dort soll der Fehler auffallen.
 */
const ROOTS = ["src/components", "src/app"];

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = path.join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(p) && !/\.test\.tsx?$/.test(p)) out.push(p);
  }
  return out;
}

describe("Beruehrungsgesten auf Diagrammen", () => {
  const files = ROOTS.flatMap((r) => {
    try { return walk(r); } catch { return []; }
  });

  it("findet ueberhaupt Dateien — sonst prueft der Waechter nichts", () => {
    expect(files.length).toBeGreaterThan(200);
  });

  /**
   * Nur echte Klassen-Attribute, nicht jede Erwaehnung.
   *
   * Die erste Fassung flaggte den KOMMENTAR, der die Entscheidung begruendet („`touch-pan-y`
   * statt `touch-none`") — ein Waechter, der die Begruendung seiner eigenen Regel verbietet,
   * ist unbrauchbar. Kommentare pauschal wegzuschneiden waere die andere Falle (das hat in
   * diesem Haus schon einmal 2.675 Zeichen verschluckt), deshalb die engere Bedingung: die
   * Zeile — oder die direkt davor, wegen umbrochener Attribute — muss ein `className` tragen.
   */
  function offenders(src: string, f: string): string[] {
    const lines = src.split("\n");
    const out: string[] = [];
    lines.forEach((line, i) => {
      if (!/(^|[\s"'`])touch-none([\s"'`]|$)/.test(line)) return;
      const inAttr = /class(Name)?\s*=/.test(line) || /class(Name)?\s*=/.test(lines[i - 1] ?? "");
      if (inAttr) out.push(`${f}:${i + 1}  ${line.trim().slice(0, 90)}`);
    });
    return out;
  }

  it("meldet eine echte Klasse und ignoriert die Erwaehnung im Kommentar", () => {
    // Nicht leerlaufen: der Waechter muss beweisen, dass er ueberhaupt etwas sieht.
    expect(offenders('<div className="absolute touch-none" />', "x.tsx")).toHaveLength(1);
    expect(offenders("// touch-pan-y statt touch-none, weil …", "x.tsx")).toEqual([]);
  });

  it("schaltet nirgends das Scrollen ab", () => {
    const hits = files.flatMap((f) => offenders(readFileSync(f, "utf8"), f));
    expect(
      hits,
      `touch-action: none blockiert auch das Scrollen. Fuer eine Zeigerflaeche, die nur\n` +
        `waagerecht mitliest, ist \`touch-pan-y\` die Hausform (HourlyBarStrip, NextHoursCurve):\n${hits.join("\n")}`,
    ).toEqual([]);
  });

  it("haelt die Zeigerflaeche der Strandkurven auf touch-pan-y", () => {
    const src = readFileSync("src/components/seo/SeaTideChart.tsx", "utf8");
    expect(src).toContain("touch-pan-y");
  });
});
