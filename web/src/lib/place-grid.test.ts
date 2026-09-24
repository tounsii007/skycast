import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { PLACE_GRID, PLACE_GRID_COLS, PLACE_NAME, PLACE_VALUE, PLACE_TWO_COL_MIN_PX } from "./place-grid";

/**
 * Diese Zusagen sind der Grund, warum lange Ortsnamen auf dem Handy nicht mehr ueber den
 * Temperatur-Chip laufen. Sie sind bewusst als Test festgenagelt: ein spaeteres `grid-cols-2`
 * an dieser Stelle waere optisch unauffaellig und wuerde den Fehler still zurueckholen.
 */
describe("PLACE_GRID", () => {
  it("zeigt auf Handybreite EINE Spalte", () => {
    expect(PLACE_GRID_COLS).toContain("grid-cols-1");
    expect(PLACE_GRID_COLS).toContain(`min-[${PLACE_TWO_COL_MIN_PX}px]:grid-cols-2`);
  });

  it("setzt NICHT die feste Zweispaltigkeit, die den Fehler verursacht hat", () => {
    // `grid-cols-2` OHNE Breakpoint-Praefix war die Ursache: zwei Spalten ab 0 px.
    expect(PLACE_GRID).not.toMatch(/(^|\s)grid-cols-2(\s|$)/);
  });

  it("verlaesst sich NICHT auf auto-fill", () => {
    // auto-fill leitet die Spaltenzahl aus der verfuegbaren Containerbreite ab und lag auf
    // /weather-countries daneben (2 Spalten mit Ueberlauf bei 343 px). Eine Media-Query kennt
    // nur die Fensterbreite und ist dagegen immun.
    expect(PLACE_GRID_COLS).not.toContain("auto-fill");
    expect(PLACE_GRID_COLS).not.toContain("minmax");
  });

  it("staffelt aufsteigend und ohne Luecke", () => {
    expect(PLACE_GRID_COLS).toContain("sm:grid-cols-3");
    expect(PLACE_GRID_COLS).toContain("xl:grid-cols-4");
    // Die Schwelle muss UNTER dem sm-Breakpoint liegen, sonst gaebe es einen Sprung von 1 auf 3.
    expect(PLACE_TWO_COL_MIN_PX).toBeLessThan(640);
  });

  it("nimmt die vierte Spalte erst, wenn die Seitenleiste bezahlt ist", () => {
    // Bei `lg` klappt die 224-px-Seitenleiste auf. Vier Spalten dort machten die Kachel auf dem
    // GROESSEREN Geraet schmaler als auf dem Tablet (1024: 182 px gegen 834: 229 px, gemessen am
    // 24.09.2026). Die vierte Spalte gehoert deshalb an `xl`, nicht an `lg`.
    expect(PLACE_GRID_COLS).toContain("lg:grid-cols-3");
    expect(PLACE_GRID_COLS).not.toMatch(/\blg:grid-cols-4\b/);
  });

  it("haelt die Schwelle hoch genug, dass eine Spalte lange Namen traegt", () => {
    // Bei 375 px Viewport blieben einer von zwei Kacheln rund 95 px fuer den Namen;
    // "Neumarkt in der Oberpfalz" braucht 170 px. Die Schwelle muss also oberhalb der
    // gaengigen Handybreiten liegen (iPhone SE 375, Pixel 412).
    expect(PLACE_TWO_COL_MIN_PX).toBeGreaterThan(412);
  });

  it("liefert die Spaltenregel auch ohne Abstand — fuer Listen mit eigenem gap", () => {
    // ClimateRiskHub setzt gap-x-4/gap-y-1.5; ein fest eingebautes gap-2 wuerde dazwischenfunken.
    expect(PLACE_GRID_COLS).not.toContain("gap-");
    expect(PLACE_GRID).toContain(PLACE_GRID_COLS);
    expect(PLACE_GRID).toContain("gap-2");
  });
});

describe("PLACE_NAME / PLACE_VALUE", () => {
  it("laesst den Namen schrumpfen und kuerzen", () => {
    // min-w-0 ist nicht schmueckend: ohne ihn ignoriert ein Flex-Kind `truncate` vollstaendig.
    expect(PLACE_NAME).toContain("min-w-0");
    expect(PLACE_NAME).toContain("truncate");
    expect(PLACE_NAME).toContain("flex-1");
  });

  it("haelt den Wert rechts vollstaendig", () => {
    expect(PLACE_VALUE).toContain("shrink-0");
    expect(PLACE_VALUE).not.toContain("truncate");
  });
});

describe("Tailwind-Scannbarkeit", () => {
  it("schreibt die Klassen als durchgehendes Literal", () => {
    // Tailwind findet Klassen durch Textsuche im Quelltext. Waere die Schwelle interpoliert
    // (`min-[${PLACE_TWO_COL_MIN_PX}px]:`), entstuende die Regel nie — und der Fehler zeigte sich
    // NUR im Browser, nicht im Typcheck und nicht hier.
    const src = readFileSync(new URL("./place-grid.ts", import.meta.url), "utf8");
    expect(src).toContain('"grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"');
  });

  it("haelt die ausgeschriebene Schwelle und die Konstante im Gleichschritt", () => {
    // Sonst prueft der Rechen-Test eine Breite, die niemand rendert.
    expect(PLACE_GRID_COLS).toContain(`min-[${PLACE_TWO_COL_MIN_PX}px]:`);
  });
});
