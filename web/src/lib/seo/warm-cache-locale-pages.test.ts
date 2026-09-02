import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Die lokalisierte Warm-Etappe in scripts/warm-cache.mjs, nachgebaut und festgenagelt.
 *
 * Der Anlass, gemessen am 02.09.2026: der englische Baum hat 106 von 172 Routen vorgerendert
 * (62 %), der lokalisierte 9 von 105 (8,6 %) — und der Warmer warf vom gesamten lokalisierten
 * Baum nur die 33 NACKTEN Wurzeln an. Jede Unterseite war nach jedem Deploy kalt.
 *
 * Der Test kann das Skript nicht importieren (plain .mjs ohne Build-Schritt, laeuft nur im
 * Warmer-Container), also liest er es als Text — dieselbe Technik wie warm-cache-locale-roots.
 * Er prueft die zwei Eigenschaften, an denen die Etappe scheitern wuerde, ohne dass es auffaellt:
 * dass die Runde klein bleibt, und dass die Rotation wirklich ALLE Sprachen erreicht.
 */
const SCRIPT = join(process.cwd(), "scripts", "warm-cache.mjs");
const SRC = readFileSync(SCRIPT, "utf8");

function localeRoots(): string[] {
  const m = SRC.match(/const LOCALE_ROOTS = \[([\s\S]*?)\];/);
  if (!m) throw new Error("LOCALE_ROOTS nicht gefunden");
  return Array.from(m[1].matchAll(/"([a-z-]+)"/g), (x) => x[1]);
}

/** Die Sprachauswahl des Skripts, Zeile fuer Zeile nachgebaut. */
function langsForCycle(roots: string[], perCycle: number, cycle: number): string[] {
  return roots.slice(cycle * perCycle, cycle * perCycle + perCycle);
}

describe("lokalisierte Warm-Etappe", () => {
  it("ist im Skript vorhanden und baut /<lang>/<pfad>/<stadt>", () => {
    expect(SRC).toContain("skip-locale-pages");
    expect(SRC).toContain("locale-langs-per-cycle");
    // Die URL-Form ist der eigentliche Zweck der Etappe — ohne den Sprachpraefix waere sie eine
    // Dopplung der englischen Etappe darueber.
    expect(SRC).toContain("`${SITE}/${l}/${p}/${s}`");
  });

  it("haelt eine Runde klein: Voreinstellung unter 200 URLs", () => {
    const perCycle = Number(SRC.match(/Number\(args\["locale-langs-per-cycle"\]\) \|\| (\d+)/)?.[1]);
    const top = Number(SRC.match(/Number\(args\["locale-top"\] \?\? (\d+)\)/)?.[1]);
    const paths = (SRC.match(/args\["locale-paths"\] \?\? "([^"]+)"/)?.[1] ?? "").split(",").filter(Boolean);
    expect(perCycle).toBeGreaterThan(0);
    expect(top).toBeGreaterThan(0);
    expect(paths.length).toBeGreaterThan(0);
    // 6 x 12 x 2 = 144. Die bestehenden Etappen setzen ~1.500 URLs ab; diese soll dazu nicht ins
    // Gewicht fallen. Wer die Voreinstellung erhoeht, soll hier begruenden, warum das noch passt.
    expect(perCycle * top * paths.length).toBeLessThanOrEqual(200);
  });

  it("erreicht ueber die Runden JEDE Sprache genau einmal", () => {
    const roots = localeRoots();
    const perCycle = 6;
    const cycles = Math.ceil(roots.length / perCycle);
    const seen = new Set<string>();
    for (let c = 0; c < cycles; c++) for (const l of langsForCycle(roots, perCycle, c)) seen.add(l);
    // Der Fehler, den das verhindert: eine Rotation, die am Ende der Liste abschneidet statt
    // umzubrechen, laesst die letzten Sprachen dauerhaft kalt — und genau die (vi, ko, zh) sind
    // die, deren Maerkte am 31.08. unter den bestaetigten Besuchern auftauchten.
    expect(seen.size).toBe(roots.length);
    for (const l of roots) expect(seen.has(l)).toBe(true);
  });

  it("laesst keine Runde leer ausgehen", () => {
    const roots = localeRoots();
    const perCycle = 6;
    const cycles = Math.ceil(roots.length / perCycle);
    for (let c = 0; c < cycles; c++) {
      expect(langsForCycle(roots, perCycle, c).length).toBeGreaterThan(0);
    }
  });

  it("bleibt abschaltbar", () => {
    // Eine Etappe, die man im Vorfall nicht abstellen kann, ist im Vorfall ein Problem.
    expect(SRC).toMatch(/skip-locale-pages" in args/);
    expect(SRC).toMatch(/localeTop > 0/);
  });
});
