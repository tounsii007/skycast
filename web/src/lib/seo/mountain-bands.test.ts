import { describe, it, expect } from "vitest";
import { altitudeLadder, windAloftColor, snowColor, summitTempColor, WIND_CUTS, SNOW_CUTS, FROST, FROST_HARD } from "./mountain-bands";

/** Die echten Druckflaechen-Hoehen eines Alpen-Gitterpunkts (geopotential height, gerundet). */
const ALPINE_LEVELS = [
  { altitudeM: 110, tempC: 19, windKmh: 6, windDir: 180 },
  { altitudeM: 760, tempC: 15, windKmh: 9, windDir: 185 },
  { altitudeM: 1460, tempC: 10, windKmh: 14, windDir: 190 },
  { altitudeM: 3000, tempC: 1, windKmh: 22, windDir: 200 },
  { altitudeM: 4200, tempC: -6, windKmh: 35, windDir: 210 },
  { altitudeM: 5600, tempC: -18, windKmh: 48, windDir: 220 },
];

const lapse = (alt: number) => Math.round((19 - (alt - 110) * 0.0065) * 10) / 10;

describe("altitudeLadder", () => {
  it("baut am Mont Blanc eine echte Leiter — der Fall, der vorher zwei Zeilen hatte", () => {
    // Gemessen am 03.10.2026: gridElevationM 4792 gegen summitM 4806. Das alte Fenster
    // (grid+150, summit-150) war leer; uebrig blieben 4806 und 4792, letztere als „Tal".
    const rows = altitudeLadder({
      summitM: 4806,
      summitTempC: -7.8,
      summitWindKmh: 2,
      summitWindDir: 180,
      valleyM: 1035,
      gridElevationM: 4792,
      gridTempC: -7.7,
      levels: ALPINE_LEVELS,
      tempAt: lapse,
    });
    const alts = rows.map((r) => r.altitudeM);
    expect(alts).toEqual([1035, 1460, 3000, 4200, 4806]);
    expect(rows[0].kind).toBe("valley");
    expect(rows[0].tempC).toBe(lapse(1035));
    expect(rows.at(-1)!.kind).toBe("summit");
    expect(rows.at(-1)!.tempC).toBe(-7.8);
    // Keine Zeile nennt die Gitterzelle „Tal".
    expect(alts).not.toContain(4792);
  });

  it("nennt die Gitterzelle NICHT Tal, wenn sie dicht unter dem Gipfel liegt", () => {
    // Mount Washington: 1917 m Gipfel, 1908 m Gitter — 9 m Abstand.
    const rows = altitudeLadder({
      summitM: 1917,
      summitTempC: -2,
      summitWindKmh: 70,
      summitWindDir: 290,
      valleyM: null,
      gridElevationM: 1908,
      gridTempC: -1.9,
      levels: [{ altitudeM: 1460, tempC: 2, windKmh: 40, windDir: 280 }],
      tempAt: lapse,
    });
    expect(rows.some((r) => r.kind === "valley")).toBe(false);
    expect(rows.map((r) => r.altitudeM)).toEqual([1460, 1917]);
  });

  it("setzt gerechnete Zwischenstufen, wo keine Druckflaeche ins Fenster faellt", () => {
    // Table Mountain: 1085 m Gipfel, 150 m Tal — Relief 935 m, keine Flaeche dazwischen.
    const rows = altitudeLadder({
      summitM: 1085,
      summitTempC: 14,
      summitWindKmh: 30,
      summitWindDir: 160,
      valleyM: 150,
      gridElevationM: 927,
      gridTempC: 15,
      levels: [{ altitudeM: 110, tempC: 20, windKmh: 10, windDir: 160 }, { altitudeM: 1460, tempC: 11, windKmh: 34, windDir: 170 }],
      tempAt: lapse,
      windAt: () => 20,
    });
    expect(rows.map((r) => r.kind)).toEqual(["valley", "mid", "summit"]);
    expect(rows[1].altitudeM).toBe(618);
    expect(rows[1].windKmh).toBe(20);
  });

  it("gibt hoechstens EINE gerechnete Stufe, nie zwei mit demselben Etikett", () => {
    const rows = altitudeLadder({
      summitM: 3000,
      summitTempC: -1,
      summitWindKmh: 20,
      summitWindDir: 0,
      valleyM: 500,
      levels: [],
      tempAt: lapse,
    });
    expect(rows.map((r) => r.kind)).toEqual(["valley", "mid", "summit"]);
    expect(rows.map((r) => r.altitudeM)).toEqual([500, 1750, 3000]);
  });

  it("laesst eine ECHTE Druckflaeche nicht von einer gerechneten verdraengen", () => {
    // Zugspitze: Tal 700 m, Gipfel 2.962 m, EINE Flaeche im Fenster (1.460 m). Vorher setzte
    // die Leiter zwei gerechnete Stufen auf 1.454 und 2.208 m dazu - und der Mindestabstand
    // warf dann die echte 1.460 weg, weil sie nur 6 m von der gerechneten entfernt lag.
    const rows = altitudeLadder({
      summitM: 2962,
      summitTempC: 3,
      summitWindKmh: 18,
      summitWindDir: 270,
      valleyM: 700,
      gridElevationM: 2924,
      gridTempC: 3,
      levels: [{ altitudeM: 1460, tempC: 10, windKmh: 14, windDir: 260 }],
      tempAt: lapse,
    });
    expect(rows.map((r) => [r.kind, r.altitudeM])).toEqual([["valley", 700], ["level", 1460], ["summit", 2962]]);
    expect(rows.filter((r) => r.kind === "mid")).toHaveLength(0);
  });

  it("traegt nie zwei Sprossen mit demselben Etikett", () => {
    // Der gemessene Matterhorn-Fall: "Mittelstation" stand auf 3.525 m UND auf 2.573 m.
    const rows = altitudeLadder({
      summitM: 4478,
      summitTempC: -5,
      summitWindKmh: 4,
      summitWindDir: 200,
      valleyM: 1620,
      gridElevationM: 4263,
      gridTempC: -4,
      levels: [{ altitudeM: 3213, tempC: -1, windKmh: 5, windDir: 200 }],
      tempAt: lapse,
    });
    const mids = rows.filter((r) => r.kind === "mid");
    expect(mids.length).toBeLessThanOrEqual(1);
    expect(rows.map((r) => r.altitudeM)).toEqual([1620, 3213, 4478]);
  });

  it("laesst keine Sprosse naeher als 250 m an eine andere", () => {
    const rows = altitudeLadder({
      summitM: 4806,
      summitTempC: -8,
      summitWindKmh: 5,
      summitWindDir: 0,
      valleyM: 1035,
      levels: [
        { altitudeM: 1100, tempC: 14, windKmh: 8, windDir: 0 }, // 65 m ueber dem Tal
        { altitudeM: 1460, tempC: 10, windKmh: 14, windDir: 0 },
        { altitudeM: 1600, tempC: 9, windKmh: 15, windDir: 0 }, // 140 m ueber der vorigen
        { altitudeM: 3000, tempC: 1, windKmh: 22, windDir: 0 },
        { altitudeM: 4700, tempC: -7, windKmh: 10, windDir: 0 }, // 106 m unter dem Gipfel
      ],

      tempAt: lapse,
    });
    expect(rows.map((r) => r.altitudeM)).toEqual([1035, 1460, 3000, 4806]);
    for (let i = 1; i < rows.length; i++) expect(rows[i].altitudeM - rows[i - 1].altitudeM).toBeGreaterThanOrEqual(250);
  });

  it("traegt den kuratierten Talboden auch bei kleinem Relief", () => {
    // Vesuv: 1.281 m Gipfel, 1.000 m kuratiertes Tal. Die Druckflaechen unter der Gitterzelle
    // (1.071 m) liefert das Modell gar nicht, also gibt es keine Sprosse — zwei ehrliche Zeilen
    // sind dann besser als eine. Vorher trug die Seite NUR den Gipfel.
    const rows = altitudeLadder({
      summitM: 1281, summitTempC: 16, summitWindKmh: 24, summitWindDir: 230,
      valleyM: 1000, gridElevationM: 1071, gridTempC: 17,
      levels: [{ altitudeM: 1460, tempC: 14, windKmh: 28, windDir: 230 }, { altitudeM: 3000, tempC: 5, windKmh: 40, windDir: 240 }],
      tempAt: lapse,
    });
    expect(rows.map((r) => [r.kind, r.altitudeM])).toEqual([["valley", 1000], ["summit", 1281]]);
  });

  it("traegt den Talboden auch 50 m unter dem Gipfel", () => {
    // Holterberg: 60 m Gipfel, 10 m Tal. Dass es auf 50 m keinen Temperaturunterschied gibt,
    // ist die richtige Auskunft — keine Auskunft waere die falsche.
    const rows = altitudeLadder({
      summitM: 60, summitTempC: 12, summitWindKmh: 18, summitWindDir: 250,
      valleyM: 10, gridElevationM: 12, gridTempC: 12,
      levels: [{ altitudeM: 760, tempC: 8, windKmh: 30, windDir: 250 }],
      tempAt: lapse,
    });
    expect(rows.map((r) => r.kind)).toEqual(["valley", "summit"]);
    expect(rows.map((r) => r.altitudeM)).toEqual([10, 60]);
  });

  it("vertraegt ein Tal UNTER dem Meeresspiegel", () => {
    // Telescope Peak: 3.366 m Gipfel, -85 m Talboden (Death Valley, der tiefste Punkt
    // Nordamerikas). Der einzige Gipfel des Datensatzes mit negativem Talboden - und der Fall,
    // den eine Messung mit `valleyM: (\d+)` gar nicht sehen kann.
    const rows = altitudeLadder({
      summitM: 3366, summitTempC: 4, summitWindKmh: 20, summitWindDir: 250,
      valleyM: -85, gridElevationM: 1800, gridTempC: 14,
      levels: [{ altitudeM: 760, tempC: 24, windKmh: 10, windDir: 250 }, { altitudeM: 1460, tempC: 18, windKmh: 14, windDir: 250 }],
      tempAt: lapse,
    });
    expect(rows[0].kind).toBe("valley");
    expect(rows[0].altitudeM).toBe(-85);
    expect(rows.at(-1)!.altitudeM).toBe(3366);
    for (let i = 1; i < rows.length; i++) expect(rows[i].altitudeM).toBeGreaterThan(rows[i - 1].altitudeM);
  });

  it("traegt den Gipfel immer, auch ohne jede andere Angabe", () => {
    const rows = altitudeLadder({ summitM: 800, summitTempC: null, summitWindKmh: null, summitWindDir: null, levels: [], tempAt: () => null });
    expect(rows).toHaveLength(1);
    expect(rows[0].kind).toBe("summit");
    expect(rows[0].altitudeM).toBe(800);
  });

  it("steigt immer an", () => {
    const rows = altitudeLadder({
      summitM: 8849,
      summitTempC: -30,
      summitWindKmh: 90,
      summitWindDir: 270,
      valleyM: 5364,
      gridElevationM: 8724,
      gridTempC: -29,
      levels: ALPINE_LEVELS.concat([{ altitudeM: 7200, tempC: -28, windKmh: 70, windDir: 265 }]),
      tempAt: lapse,
    });
    for (let i = 1; i < rows.length; i++) expect(rows[i].altitudeM).toBeGreaterThan(rows[i - 1].altitudeM);
    expect(rows[0].altitudeM).toBe(5364);
    expect(rows.at(-1)!.altitudeM).toBe(8849);
  });
});

describe("Schwellen", () => {
  it("faerbt den Wind an den Schnitten und nicht daneben", () => {
    expect(windAloftColor(WIND_CUTS[0] - 1)).toBe("var(--color-ink-dim)");
    expect(windAloftColor(WIND_CUTS[0])).not.toBe("var(--color-ink-dim)");
    expect(windAloftColor(WIND_CUTS[1])).not.toBe(windAloftColor(WIND_CUTS[1] - 1));
    expect(windAloftColor(WIND_CUTS[2])).not.toBe(windAloftColor(WIND_CUTS[2] - 1));
    expect(windAloftColor(null)).toBe("var(--color-ink-dim)");
    expect(windAloftColor(Number.NaN)).toBe("var(--color-ink-dim)");
  });

  it("faerbt den Neuschnee an seinen Schnitten", () => {
    expect(snowColor(SNOW_CUTS[0] - 0.1)).not.toBe(snowColor(SNOW_CUTS[0]));
    expect(snowColor(SNOW_CUTS[1] - 0.1)).not.toBe(snowColor(SNOW_CUTS[1]));
    expect(snowColor(0)).toBe("var(--color-snow-light)");
  });
});

// ── Die Extrapolation unter die tiefste Stuetzstelle ────────────────────────
import { tempAtAltitude, LAPSE_C_PER_KM, DRY_ADIABAT_C_PER_KM } from "./mountain-bands";
import { interpToAltitude } from "../mountain-scores";

const at = (surfaceM: number | null, surfaceTempC: number | null, levels: Array<{ altM: number | null; val: number | null }>, targetM: number) =>
  tempAtAltitude({ surfaceM, surfaceTempC, levels, targetM, interp: interpToAltitude });

describe("tempAtAltitude", () => {
  it("verlaengert eine Inversion NICHT nach unten", () => {
    // Der gemessene Snowdon-Fall: Gitterzelle 1045 m, darueber waermer. Die alte Rechnung
    // machte daraus ein Tal von 0 Grad auf 100 m - kaelter als der Gipfel auf 1.085 m.
    const levels = [{ altM: 1460, val: 7 }, { altM: 3000, val: -1 }];
    const v = at(1045, 5, levels, 100)!;
    expect(v).toBeGreaterThan(5); // unten waermer, nicht kaelter
    expect(v).toBeCloseTo(5 + (LAPSE_C_PER_KM / 1000) * 945, 1);
    // Und dasselbe Ergebnis ohne Inversion darueber: die Regel haengt nicht an ihr.
    expect(at(1045, 5, [{ altM: 1460, val: 2 }], 100)).toBeCloseTo(v, 1);
  });

  it("nimmt nach unten IMMER den Standardgradienten, nicht den der Schicht darueber", () => {
    // Am Ben Nevis ergab der Gradient der Schicht ueber der Gitterzelle 0,75 Grad je Kilometer
    // und damit ein Tal auf Meereshoehe, das nur ein Grad waermer war als der Gipfel.
    const weak = [{ altM: 2000, val: 9.25 }]; // -0,75 Grad/km
    const steep = [{ altM: 2000, val: -10 }]; // -20 Grad/km
    expect(at(1000, 10, weak, 0)).toBeCloseTo(10 + LAPSE_C_PER_KM, 1);
    expect(at(1000, 10, steep, 0)).toBeCloseTo(10 + LAPSE_C_PER_KM, 1);
  });

  it("der trockenadiabatische Gradient ist die genannte Obergrenze", () => {
    expect(DRY_ADIABAT_C_PER_KM).toBeGreaterThan(LAPSE_C_PER_KM);
  });

  it("rechnet oberhalb genau wie vorher", () => {
    const levels = [{ altM: 1460, val: 10 }, { altM: 3000, val: 1 }];
    expect(at(760, 15, levels, 2000)).toBeCloseTo(interpToAltitude(760, 15, levels, 2000)!, 3);
  });

  it("traegt eine einzige Stuetzstelle mit dem Standardgradienten nach unten", () => {
    expect(at(1000, 5, [], 0)).toBeCloseTo(5 + LAPSE_C_PER_KM, 1);
  });

  it("gibt null ohne jede Stuetzstelle", () => {
    expect(at(null, null, [], 500)).toBeNull();
  });
});

describe("summitTempColor", () => {
  it("faerbt an den Schnitten und nicht daneben", () => {
    expect(summitTempColor(1)).toBeNull();
    expect(summitTempColor(0)).toBe(FROST);
    expect(summitTempColor(-14)).toBe(FROST); // -14,9 rundet auf -15 und ist damit harter Frost
    expect(summitTempColor(-15)).toBe(FROST_HARD);
    expect(summitTempColor(-30)).toBe(FROST_HARD);
  });

  it("stuft die ANGEZEIGTE Zahl ein, nicht die gemessene", () => {
    // Am Mont Blanc standen zwei Nachbargipfel mit demselben "0 Grad" in verschiedenen Farben
    // nebeneinander: -0,2 wurde zu Frost, +0,4 zu nichts, und beide druckten "0 Grad".
    expect(summitTempColor(-0.2)).toBe(summitTempColor(0.4));
    expect(summitTempColor(0.4)).toBe(FROST);
    expect(summitTempColor(0.6)).toBeNull(); // rundet auf 1 - und 1 Grad ist kein Frost
    expect(summitTempColor(-14.6)).toBe(summitTempColor(-15.4));
  });

  it("laesst fehlende und unsinnige Werte ungefaerbt", () => {
    expect(summitTempColor(null)).toBeNull();
    expect(summitTempColor(undefined)).toBeNull();
    expect(summitTempColor(Number.NaN)).toBeNull();
  });
});
