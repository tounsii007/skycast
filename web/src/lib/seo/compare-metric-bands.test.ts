import { describe, it, expect } from "vitest";
import {
  COMPARE_METRIC_BANDS,
  metricBandColor,
  metricBetter,
  metricFavour,
  type CompareMetricKey,
} from "./compare-metric-bands";
import { weatherScoreParts } from "./weather-score";

const KEYS: CompareMetricKey[] = ["temp", "rain", "wind", "humidity", "uv", "cloud"];

describe("compare-metric-bands — die Leitern", () => {
  it("jede Leiter hat so viele Farben wie Stufen und faerbt jeden Wert", () => {
    for (const k of KEYS) {
      const band = COMPARE_METRIC_BANDS[k];
      // Ein Wert aus jeder Stufe muss einen Index INNERHALB der Farbleiter liefern.
      for (const v of [-30, -5, 0, 1, 7, 12, 25, 45, 60, 85, 100, 120]) {
        const i = band.indexOf(v);
        expect(i, `${k} @ ${v}`).not.toBeNull();
        expect(i!, `${k} @ ${v}`).toBeGreaterThanOrEqual(0);
        expect(i!, `${k} @ ${v}`).toBeLessThan(band.ramp.length);
        expect(metricBandColor(k, v), `${k} @ ${v}`).toBe(band.ramp[i!]);
      }
      expect(band.indexOf(null), k).toBeNull();
      expect(band.indexOf(undefined), k).toBeNull();
      expect(band.indexOf(NaN), k).toBeNull();
      expect(metricBandColor(k, null), k).toBeNull();
    }
  });

  it("die Farben sind Token, nie Hex — sonst stehen die Dunkelmodus-Toene im hellen Thema", () => {
    for (const k of KEYS) {
      for (const c of COMPARE_METRIC_BANDS[k].ramp) {
        expect(c, `${k}: ${c}`).toMatch(/^(var\(--|color-mix\()/);
      }
    }
  });

  it("die Leiter steigt monoton — ein hoeherer Wert springt nie zurueck", () => {
    for (const k of KEYS) {
      let last = -1;
      for (let v = -20; v <= 120; v += 0.5) {
        const i = COMPARE_METRIC_BANDS[k].indexOf(v)!;
        expect(i, `${k} @ ${v}`).toBeGreaterThanOrEqual(last);
        last = i;
      }
    }
  });
});

describe("compare-metric-bands — die Rangfolge", () => {
  // Der eigentliche Grund fuer die Trennung von Band und Gunst: „mild" und „warm" sind
  // verschiedene Baender, und welches das angenehmere ist, sagt die Kurve, nicht das Band.
  it("Temperatur folgt DERSELBEN Kurve wie der Gesamtwert der Seite", () => {
    for (let t = -20; t <= 50; t += 0.5) {
      expect(metricFavour("temp", t)).toBeCloseTo(weatherScoreParts({ tempMax: t, precipProbMax: 0, weatherCode: 0 }).temp, 10);
    }
  });

  it("weniger Regen, weniger Wind, weniger UV und weniger Wolken sind guenstiger", () => {
    for (const k of ["rain", "wind", "uv", "cloud"] as const) {
      expect(metricFavour(k, 0)).toBeGreaterThan(metricFavour(k, 5));
      expect(metricFavour(k, 5)).toBeGreaterThanOrEqual(metricFavour(k, 50));
    }
  });

  it("Luftfeuchtigkeit ist NICHT monoton — die Mitte ist die angenehme", () => {
    expect(metricFavour("humidity", 45)).toBeGreaterThan(metricFavour("humidity", 20));
    expect(metricFavour("humidity", 45)).toBeGreaterThan(metricFavour("humidity", 90));
    // Und gleich weit daneben heisst gleich unangenehm.
    expect(metricFavour("humidity", 25)).toBeCloseTo(metricFavour("humidity", 65), 10);
  });

  it("kein Gunstwert verlaesst 0–100", () => {
    for (const k of KEYS) {
      for (let v = -40; v <= 140; v += 2) {
        const f = metricFavour(k, v);
        expect(f, `${k} @ ${v}`).toBeGreaterThanOrEqual(0);
        expect(f, `${k} @ ${v}`).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("compare-metric-bands — welche Seite gewinnt", () => {
  it("unter der Aufloesung der Vorhersage gewinnt niemand", () => {
    expect(metricBetter("temp", 14.2, 14.5, 0.5)).toBe("none");
    expect(metricBetter("rain", 55, 55.5, 1)).toBe("none");
    expect(metricBetter("wind", 18, 18.4, 1)).toBe("none");
  });

  it("zwei verschiedene Werte koennen GLEICH guenstig sein", () => {
    // 18 Grad und 30 Grad liegen beide sechs Grad vom Scheitel der Komfortkurve (24).
    expect(metricFavour("temp", 18)).toBeCloseTo(metricFavour("temp", 30), 10);
    expect(metricBetter("temp", 18, 30, 0.5)).toBe("none");
    // Und ebenso 25 % und 65 % Luftfeuchte um das Fenster bei 45 %.
    expect(metricBetter("humidity", 25, 65, 1)).toBe("none");
  });

  it("der hoehere Wert ist NICHT automatisch der bessere", () => {
    // Genau der Befund, der diese Datei noetig gemacht hat: die Tabelle betonte den groesseren
    // Wert. Bei 55 % gegen 10 % Regenrisiko ist die trockene Seite die guenstige.
    expect(metricBetter("rain", 55, 10, 1)).toBe("b");
    expect(metricBetter("wind", 18, 9, 1)).toBe("b");
    expect(metricBetter("uv", 2, 4, 0.5)).toBe("a");
    expect(metricBetter("cloud", 82, 18, 2)).toBe("b");
    // Bei der Temperatur entscheidet die Naehe zum Scheitel, nicht die Hoehe.
    expect(metricBetter("temp", 14, 20, 0.5)).toBe("b");
    expect(metricBetter("temp", 24, 41, 0.5)).toBe("a");
    expect(metricBetter("temp", 2, 20, 0.5)).toBe("b");
  });

  it("ist symmetrisch — die Seiten zu tauschen tauscht die Antwort", () => {
    const cases: Array<[CompareMetricKey, number, number, number]> = [
      ["temp", 14, 20, 0.5], ["rain", 55, 10, 1], ["wind", 18, 9, 1],
      ["humidity", 78, 61, 1], ["uv", 2, 4, 0.5], ["cloud", 82, 18, 2],
    ];
    for (const [k, x, y, eps] of cases) {
      const fwd = metricBetter(k, x, y, eps);
      const back = metricBetter(k, y, x, eps);
      expect(back, `${k} ${x}/${y}`).toBe(fwd === "a" ? "b" : fwd === "b" ? "a" : "none");
    }
  });
});
