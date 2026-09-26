import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * Ein `viewBox` skaliert ALLES darin — auch die Schrift. Die Hochwasser-Diagramme sind 720
 * Einheiten breit und auf eine Spalte von rund 710 px geeicht; dieselbe 10-px-Achse mass am
 * 26.09.2026 auf /de/flood-risk/germany/berlin 4,4 px bei 390 px Fensterbreite und 18,4 px bei
 * 1920 — ein Verhaeltnis von 4,2 zwischen den Enden, unlesbar am einen und groesser als die
 * 14-px-Kartenueberschrift am anderen.
 *
 * Die Klasse `vb-chart` rechnet die Nennschrift je Stufe gegen (globals.css). Sie gehoert an
 * JEDES 720-Einheiten-Diagramm mit Beschriftung — und an KEIN anderes: die Stufenwerte sind auf
 * diese Breite geeicht, an einem 320-Einheiten-Diagramm wuerden sie das Gegenteil bewirken
 * (Faktor 3,5 statt 1,55). Das eine 320er hier traegt seine Beschriftung ohnehin als HTML.
 */
const HERE = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(HERE, "flood-charts.tsx"), "utf8");
const css = readFileSync(join(HERE, "../../app/globals.css"), "utf8");

/** Jedes `<svg viewBox={`0 0 ${W} ${H}`}` mit dem davor gesetzten `const W = …`. */
function chartWidths(): Array<{ w: number; hasClass: boolean }> {
  const out: Array<{ w: number; hasClass: boolean }> = [];
  let w = 0;
  for (const line of src.split("\n")) {
    const m = line.match(/const W = (\d+);/);
    if (m) w = Number(m[1]);
    if (line.includes("<svg viewBox=")) out.push({ w, hasClass: line.includes("vb-chart") });
  }
  return out;
}

describe("vb-chart", () => {
  it("findet die Diagramme ueberhaupt, damit ein leerer Scan nicht still durchgeht", () => {
    const charts = chartWidths();
    expect(charts.length).toBeGreaterThanOrEqual(4);
    expect(charts.some((c) => c.w === 720)).toBe(true);
  });

  it("markiert jedes 720-Einheiten-Diagramm und nur diese", () => {
    for (const c of chartWidths()) {
      expect(c.hasClass, `viewBox-Breite ${c.w}: Klasse ${c.hasClass ? "gesetzt" : "fehlt"}`).toBe(c.w === 720);
    }
  });

  it("haelt die vier Stufen in globals.css, an denen die Messung haengt", () => {
    const block = css.slice(css.indexOf(".vb-chart text"));
    expect(block).toContain("font-size: 22px"); // < 640: Faktor 0,44
    expect(block).toContain("font-size: 12px"); // >= 640: 0,76-0,82
    expect(block).toContain("font-size: 9px"); //  >= 1024: 0,99
    expect(block).toContain("font-size: 7px"); //  >= 1280: 1,56-1,84
    for (const bp of ["min-width: 640px", "min-width: 1024px", "min-width: 1280px"]) {
      expect(block).toContain(bp);
    }
  });
});
