/**
 * WCAG-Waechter fuer die Hero-Wetterthemen.
 *
 * Der Hero ist die einzige Flaeche der App, deren Farben NICHT aus den Theme-Tokens kommen: er
 * traegt die Wetterlage, also eigene Verlaeufe, eigenes Glas und eigene Schriftfarben. Damit
 * faellt er aus contrast.test.ts heraus, das globals.css liest — und ohne eigenen Waechter waere
 * er die einzige ungeprueften Flaeche der App.
 *
 * Der Anlass ist kein hypothetischer: im ersten Entwurf sass die Glasleiste beim foto-losen Hero
 * direkt auf dem Verlauf, und clearDay endet auf #71D2FF. Weisse Schrift darauf sind 1,54 : 1.
 * Der Schutzverlauf ueber der GRUNDFLAECHE (Foto wie Verlauf) ist die Korrektur, und dieser Test
 * ist ihre Zusicherung.
 *
 * Verfahren (WCAG 2.1), je Oberflaeche:
 *   1. Grundflaeche im schlechtesten Fall annehmen.
 *      - Foto: ein unbekanntes Bild — also reines Weiss bei heller Schrift, reines Schwarz bei
 *        dunkler. Schlimmer kann ein Foto nicht werden.
 *      - Verlauf: jede Farbstufe des eigenen Verlaufs durchprobieren, die schlechteste zaehlt.
 *   2. Die UNTERSTE Stufe des Schutzverlaufs darueber legen (dort steht der Text).
 *   3. Das Glas darueber legen.
 *   4. Schrift gegen das Ergebnis messen.
 *
 * Schwellen: 4,5 : 1 fuer Flaechentext (primary/secondary), 3 : 1 fuer den Akzent — der faerbt
 * grosse Zahlen und Symbole, nie Kleintext (WCAG 1.4.3 "large text" / 1.4.11).
 */
import { describe, expect, it } from "vitest";
import { WEATHER_THEMES, type HeroSurface, type WeatherThemeKey } from "./themes";

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** "rgba(r,g,b,a)" oder "#rrggbb" → Farbe + Deckkraft. */
function parseColor(css: string): { rgb: RGB; alpha: number } {
  const rgba = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)/.exec(css);
  if (rgba) {
    return {
      rgb: [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])],
      alpha: rgba[4] === undefined ? 1 : Number(rgba[4]),
    };
  }
  const hex = /#[0-9a-fA-F]{6}/.exec(css);
  if (hex) return { rgb: hexToRgb(hex[0]), alpha: 1 };
  throw new Error(`keine Farbe in "${css}"`);
}

/**
 * Die UNTERSTE Stufe eines Schutzverlaufs — die Stufe bei 100 %, unter der der Text steht.
 * Bricht laut, wenn ein Verlauf nicht auf `… 100%)` endet: dann stimmt die Annahme dieses
 * Waechters nicht mehr und er darf nicht still weitermessen.
 */
function overlayFloor(overlay: string): { rgb: RGB; alpha: number } {
  const m = /(rgba?\([^)]*\))\s*100%\s*\)\s*$/.exec(overlay.trim());
  if (!m) throw new Error(`Schutzverlauf endet nicht auf "rgba(…) 100%)": ${overlay}`);
  return parseColor(m[1]);
}

/** Alle Farbstufen eines Hintergrundverlaufs. */
function gradientStops(background: string): RGB[] {
  const stops = background.match(/#[0-9a-fA-F]{6}|rgba?\([^)]*\)/g);
  if (!stops?.length) throw new Error(`keine Farbstufen in "${background}"`);
  return stops.map((s) => parseColor(s).rgb);
}

/** "src ueber dst" in sRGB (dst ist deckend). */
function over(src: RGB, alpha: number, dst: RGB): RGB {
  return [
    Math.round(src[0] * alpha + dst[0] * (1 - alpha)),
    Math.round(src[1] * alpha + dst[1] * (1 - alpha)),
    Math.round(src[2] * alpha + dst[2] * (1 - alpha)),
  ];
}

function linearize(c8: number): number {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance([r, g, b]: RGB): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const AA_NORMAL = 4.5;
const AA_LARGE = 3;

/**
 * Die Flaeche, auf der die Schrift am Ende liegt: Grundflaeche → Schutzverlauf → Glas.
 *
 * Eine halbdurchsichtige SCHRIFTfarbe (secondaryText steht als rgba da) wird ebenfalls
 * komponiert, sonst misst der Test eine Farbe, die so nie auf dem Schirm steht.
 */
function composite(surface: HeroSurface, base: RGB): RGB {
  const floor = overlayFloor(surface.overlay);
  const afterOverlay = over(floor.rgb, floor.alpha, base);
  const glass = parseColor(surface.glassBackground);
  return over(glass.rgb, glass.alpha, afterOverlay);
}

/** Die Grundflaechen, gegen die eine Oberflaeche im schlechtesten Fall antreten muss. */
function worstBases(surface: HeroSurface, kind: "photo" | "fallback", background: string): RGB[] {
  if (kind === "photo") {
    // Ein unbekanntes Foto. Weiss ist der schlechteste Fall fuer helle Schrift, Schwarz fuer
    // dunkle — beide pruefen, dann ist die Richtung egal.
    return [
      [255, 255, 255],
      [0, 0, 0],
    ];
  }
  void surface;
  return gradientStops(background);
}

const KEYS = Object.keys(WEATHER_THEMES) as WeatherThemeKey[];

describe("Hero-Wetterthemen — Kontrast auf beiden Grundflaechen (WCAG 2.1 AA)", () => {
  it("deckt alle achtzehn Lagen ab", () => {
    expect(KEYS).toHaveLength(18);
  });

  for (const key of KEYS) {
    const theme = WEATHER_THEMES[key];

    for (const kind of ["photo", "fallback"] as const) {
      const surface = theme[kind];
      const bases = worstBases(surface, kind, theme.background);

      it(`${key} · ${kind}: Flaechentext klaert AA (4,5:1) auf jeder Grundflaeche`, () => {
        for (const base of bases) {
          const seat = composite(surface, base);
          for (const [name, color] of [
            ["primaryText", surface.primaryText],
            ["secondaryText", surface.secondaryText],
          ] as const) {
            const { rgb, alpha } = parseColor(color);
            // Halbdurchsichtige Schrift liegt auf ihrer eigenen Sitzflaeche.
            const ink = alpha < 1 ? over(rgb, alpha, seat) : rgb;
            const ratio = contrastRatio(ink, seat);
            expect(
              round2(ratio),
              `${key}/${kind}/${name} auf rgb(${base}) → rgb(${seat}) = ${round2(ratio)}:1`,
            ).toBeGreaterThanOrEqual(AA_NORMAL);
          }
        }
      });

      it(`${key} · ${kind}: Akzent klaert 3:1 (grosse Schrift / UI-Komponente)`, () => {
        for (const base of bases) {
          const seat = composite(surface, base);
          const ratio = contrastRatio(hexToRgb(surface.accent), seat);
          expect(
            round2(ratio),
            `${key}/${kind}/accent ${surface.accent} auf rgb(${seat}) = ${round2(ratio)}:1`,
          ).toBeGreaterThanOrEqual(AA_LARGE);
        }
      });
    }

    it(`${key}: die Schriftrichtung passt zur Helligkeit der eigenen Flaeche`, () => {
      // `ink` ist kein Schmuckfeld — WeatherHero waehlt danach die Rand- und Schattenfarben.
      // Wenn es der gemessenen Helligkeit widerspricht, ist eines von beiden falsch.
      for (const kind of ["photo", "fallback"] as const) {
        const surface = theme[kind];
        const bases = worstBases(surface, kind, theme.background);
        for (const base of bases) {
          const seat = composite(surface, base);
          const light = relativeLuminance(seat) > 0.35;
          expect(light, `${key}/${kind} auf rgb(${base}) → rgb(${seat})`).toBe(surface.ink === "light");
        }
      }
    });
  }
});
