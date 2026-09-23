import { describe, it, expect } from "vitest";
import { pollutantLoad } from "./air-load";
import { pollutantLevel, POLLUTANT_BANDS, type Pollutant } from "./fact-levels";

const ALL: Pollutant[] = ["pm25", "pm10", "ozone", "no2", "so2", "co", "dust"];

describe("pollutantLoad — gemeinsame Achse fuer verschiedene Grenzwerte", () => {
  it("legt jede Bandgrenze bei jedem Schadstoff auf dasselbe Viertel", () => {
    for (const p of ALL) {
      const [a, b, c] = POLLUTANT_BANDS[p];
      expect(pollutantLoad(p, a), `${p} @a`).toBeCloseTo(0.25, 6);
      expect(pollutantLoad(p, b), `${p} @b`).toBeCloseTo(0.5, 6);
      expect(pollutantLoad(p, c), `${p} @c`).toBeCloseTo(0.75, 6);
    }
  });

  it("stimmt mit der Bandeinstufung ueberein — dieselben Grenzen, keine zweite Quelle", () => {
    for (const p of ALL) {
      for (const v of [0, 1, 5, 19, 40, 75, 130, 260, 900, 5000, 40000]) {
        const pos = pollutantLoad(p, v);
        const lvl = pollutantLevel(p, v);
        expect(Math.min(3, Math.floor(pos / 0.25)), `${p} @${v}`).toBe(lvl);
      }
    }
  });

  it("waechst monoton und bleibt in [0,1]", () => {
    let prev = -1;
    for (const v of [0, 5, 10, 18, 25, 40, 50, 80, 200, 1000]) {
      const pos = pollutantLoad("pm25", v);
      expect(pos).toBeGreaterThanOrEqual(prev);
      expect(pos).toBeLessThanOrEqual(1);
      prev = pos;
    }
  });

  it("macht 43 µg/m³ Ozon und 43 µg/m³ NO₂ unterscheidbar", () => {
    expect(pollutantLoad("ozone", 43)).toBeLessThan(pollutantLoad("no2", 43));
  });

  it("sprengt bei einem Ausreisser die Leiste nicht, zeigt ihn aber hoeher", () => {
    const grenze = pollutantLoad("pm25", 50);
    const schlimm = pollutantLoad("pm25", 120);
    const katastrophal = pollutantLoad("pm25", 600);
    expect(schlimm).toBeGreaterThan(grenze);
    expect(katastrophal).toBeGreaterThan(schlimm);
    expect(katastrophal).toBeLessThanOrEqual(1);
  });

  it("behandelt 0 und Unsinn als leer", () => {
    expect(pollutantLoad("pm10", 0)).toBe(0);
    expect(pollutantLoad("pm10", -3)).toBe(0);
    expect(pollutantLoad("pm10", Number.NaN)).toBe(0);
  });
});
