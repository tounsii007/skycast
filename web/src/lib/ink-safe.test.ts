// Ratsche für inkSafe() — die Rampenfarben als TEXT.
//
// Die Temperatur-Rampe ist eine RASTER-Palette (Heatmap, Balken) und hängt an keinem Token:
// 17 °C ist in beiden Farbmodi dasselbe Gelbgrün. Als eingefärbte Zahl auf hellem Glas war
// das am 31.08.2026 mit 1,33:1 bis 1,97:1 der schlechteste Kontrast der ganzen Durchsicht.
// inkSafe() korrigiert per light-dark() in BEIDE Richtungen, ohne den Farbton zu verschieben.
//
// Dieser Test hält vier Dinge fest:
//   1. Die nachgedunkelte Variante besteht 4,5:1 auf der DUNKELSTEN hellen Fläche der App.
//   2. Der Farbton bleibt beim Nachdunkeln exakt erhalten (skaliert wird im linearen Raum).
//   3. Die kalten Rampenenden (Violett/Blau) werden für den dunklen Modus angehoben — dort
//      lagen sie bei 3,6:1 bzw. 4,1:1.
//   4. Die warmen Stufen bleiben im dunklen Modus Zeichen für Zeichen die Rampe.

import { describe, expect, it } from "vitest";
import { darkenForLight, inkSafe } from "./colors";
import { TEMP_RAMP_HEX, tempColor, tempInk } from "./units";

type RGB = [number, number, number];

const parse = (c: string): RGB => {
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c.trim());
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  const h = c.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const lin = (c8: number) => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: RGB, b: RGB) => {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

// Die dunkelste helle Fläche der App: --color-panel-inset (rgba(24,45,94,.07)) direkt auf
// dem hellen Seitenhintergrund (#eef3fb). Genau der Untergrund, auf dem die versenkten
// Kacheln und Chips sitzen — dieselbe Fläche, die contrast-light.test.ts prüft.
const WORST_LIGHT: RGB = [223, 229, 240];
// Die hellste dunkle Fläche: glass-strong (0.86) über dem dunklen Grund.
const WORST_DARK: RGB = [22, 30, 52];

/** light-dark(<hell>, <dunkel>) auseinandernehmen. Getrennt wird am Komma der OBERSTEN
 *  Klammerebene — beide Hälften sind selbst `rgb(r, g, b)` und tragen eigene Kommata. */
function split(v: string): { light: string; dark: string } | null {
  const s = v.trim();
  if (!s.startsWith("light-dark(") || !s.endsWith(")")) return null;
  const inner = s.slice("light-dark(".length, -1);
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      return { light: inner.slice(0, i).trim(), dark: inner.slice(i + 1).trim() };
    }
  }
  return null;
}

describe("inkSafe — Rampenfarben als lesbarer Text", () => {
  it("dunkelt jede Stufe der Temperatur-Rampe auf AA nach", () => {
    for (const hex of TEMP_RAMP_HEX) {
      const dark = parse(darkenForLight(hex));
      const r = ratio(dark, WORST_LIGHT);
      expect(r, `${hex} → ${darkenForLight(hex)} = ${r.toFixed(2)}:1 auf der versenkten Fläche`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("hält den Farbton exakt (gleiche Chromatizität, nur weniger Leuchtdichte)", () => {
    for (const hex of TEMP_RAMP_HEX) {
      const src = parse(hex).map(lin) as RGB;
      const out = parse(darkenForLight(hex)).map(lin) as RGB;
      const k = out[0] / src[0];
      // Ein gemeinsamer Faktor auf alle drei linearen Kanäle — das ist die Bedingung dafür,
      // dass der Farbton unverändert bleibt. 8-Bit-Rundung erlaubt etwas Spiel.
      expect(out[1] / src[1], `Grün-Faktor weicht ab bei ${hex}`).toBeCloseTo(k, 1);
      expect(out[2] / src[2], `Blau-Faktor weicht ab bei ${hex}`).toBeCloseTo(k, 1);
    }
  });

  it("hebt die kalten Rampenenden für den dunklen Modus auf AA an", () => {
    // #7c5cff (−15 °C) und #4c7bff (−5 °C) liegen auf dunklem Glas bei 3,6:1 bzw. 4,1:1.
    // Als Balkenfarbe in Ordnung, als Zahl nicht — lightenForDark hebt genau diese an und
    // lässt alle wärmeren Stufen unverändert.
    for (const c of [-20, -10, 0, 8, 17, 24, 31, 40]) {
      const parts = split(tempInk(c));
      expect(parts, `tempInk(${c}) ist kein light-dark()-Paar: ${tempInk(c)}`).not.toBeNull();
      const r = ratio(parse(parts!.dark), WORST_DARK);
      expect(r, `${c} °C → ${parts!.dark} = ${r.toFixed(2)}:1 auf hellstem dunklen Glas`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("lässt die warmen Stufen im dunklen Modus unverändert", () => {
    // Alles ab ~3 °C ist auf dunklem Glas ohnehin hell genug — dort MUSS die Rampe
    // Zeichen für Zeichen dieselbe bleiben, sonst driften Zahl und Balken auseinander.
    for (const c of [8, 17, 24, 31, 40]) {
      expect(split(tempInk(c))!.dark).toBe(tempColor(c));
    }
  });

  it("lässt nicht auswertbare Farbangaben in Ruhe", () => {
    for (const v of ["var(--color-good)", "color-mix(in srgb, red, blue)", "hsl(210 85% 58%)", "currentColor"]) {
      expect(inkSafe(v)).toBe(v);
    }
  });
});
