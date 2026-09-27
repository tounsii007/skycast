import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TodayConditions, type TodayItem } from "./TodayConditions";

/**
 * Die Karte hat ihre eigene Regel im Kommentar stehen: "ein Raster, das in einem Loch endet,
 * sieht nach Fehler aus". Sie galt nur nach UNTEN (die ungerade letzte Kachel auf dem Telefon),
 * nicht nach RECHTS: die vier Spalten standen fest, egal wie viele Kacheln kamen.
 *
 * Die Uebersicht reicht nur zwei herein — Sonnenauf- und -untergang haben dort ihre eigene
 * Karte —, und so stand die Karte auf /de mit 842 px Breite da, davon 440 px leer (52 %,
 * gemessen 26.09.2026 bei 1440 px). Die Wetterseite reicht vier herein und bleibt unberuehrt.
 */
const tile = (key: string): TodayItem => ({
  key,
  label: key,
  value: "1",
  icon: null,
  accent: "var(--color-ink)",
});

const render = (n: number) =>
  renderToStaticMarkup(<TodayConditions label="Heute" items={Array.from({ length: n }, (_, i) => tile(`k${i}`))} />);

describe("TodayConditions", () => {
  it("laesst die Spaltenzahl der Kachelzahl folgen, damit die Zeile rechts nicht ausfranst", () => {
    expect(render(2)).toContain("sm:grid-cols-2");
    expect(render(2)).not.toContain("sm:grid-cols-4");
    expect(render(3)).toContain("sm:grid-cols-3");
  });

  it("bleibt bei vier und sechs Kacheln beim Vierspalter", () => {
    expect(render(4)).toContain("sm:grid-cols-4");
    expect(render(6)).toContain("sm:grid-cols-4");
  });

  it("gibt FUENF Kacheln fuenf Spalten, statt eine allein in eine zweite Reihe zu setzen", () => {
    // Die Ortsseite reicht seit v1.35.68 fuenf herein: Sonnenaufgang, Sonnenuntergang,
    // Tageslaenge, UV, Regen. Im Vierspalter staende die fuenfte allein in einer zweiten
    // Reihe mit drei leeren Feldern daneben — dieselbe Luecke, gegen die die Regel oben
    // geschrieben wurde, nur eine Zeile tiefer.
    const fuenf = render(5);
    expect(fuenf).toContain("sm:grid-cols-5");
    expect(fuenf).not.toContain("sm:grid-cols-4");
    // Auf dem Telefon bleibt es bei zwei Spalten, und die fuenfte fuellt beide.
    expect(fuenf).toContain("grid-cols-2");
    expect(fuenf).toContain("col-span-2 sm:col-span-1");
  });

  it("haelt am Telefon zwei Spalten und laesst die ungerade letzte Kachel beide fuellen", () => {
    const drei = render(3);
    expect(drei).toContain("grid-cols-2");
    expect(drei).toContain("col-span-2 sm:col-span-1");
    // Bei gerader Zahl gibt es unten kein Loch, also auch keine Ausnahme.
    expect(render(2)).not.toContain("col-span-2");
  });

  it("rendert ohne Kacheln gar nichts, statt einen leeren Rahmen zu stellen", () => {
    expect(render(0)).toBe("");
  });
});
