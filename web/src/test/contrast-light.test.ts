// WCAG 2.1 contrast guard for the LIGHT theme (ADR-0005) — the light-palette
// counterpart of contrast.test.ts. Same method: composite the translucent
// panel over a backdrop, then check each foreground token's ratio. Tokens are
// read from the html[data-theme="light"] override block in globals.css so the
// test tracks the real palette, not a copy.
//
// Light-theme model: panels are translucent WHITE (0.72 / 0.88) over either the
// light app background (#eef3fb) or the same worst-case heatmap yellow
// (#ffd24c) as dark. Ink tokens are near-black, so the load-bearing question
// flips: it's the COLORED small-text tokens (brand/status) that sit closest to
// the AA line — they were explicitly darkened until they clear 4.5:1 bare on
// every surface, including bare over the heatmap (stronger than the dark theme,
// which needs the .on-glass scrim there).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CSS = readFileSync(
  fileURLToPath(new URL("../app/globals.css", import.meta.url)),
  "utf8",
);

// Scope all token reads to the light override block: from the
// html[data-theme="light"] selector to its closing brace (flat var list —
// no nested braces).
const LIGHT_BLOCK = (() => {
  const m = CSS.match(/html\[data-theme="light"\]\s*\{([^}]*)\}/);
  if (!m) throw new Error('html[data-theme="light"] block not found in globals.css');
  return m[1];
})();

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function readHexToken(name: string): RGB {
  const m = LIGHT_BLOCK.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`light token --color-${name} (hex) not found`);
  return hexToRgb(m[1]);
}

function readRgbaToken(name: string): { rgb: RGB; alpha: number } {
  const m = LIGHT_BLOCK.match(
    new RegExp(`--color-${name}:\\s*rgba\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*([0-9.]+)\\s*\\)`),
  );
  if (!m) throw new Error(`light token --color-${name} (rgba) not found`);
  return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: Number(m[4]) };
}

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

const bg = readHexToken("bg");
const panel = readRgbaToken("panel");
const panelStrong = readRgbaToken("panel-strong");
// Worst-case bright backdrop — the heatmap yellow is theme-independent (the
// map ramp doesn't change with the UI theme), so it comes from the DARK block
// (the first --color-mod in the file), same value contrast.test.ts uses.
const HEATMAP_WORST: RGB = (() => {
  const m = CSS.match(/--color-mod:\s*(#[0-9a-fA-F]{6})/);
  if (!m) throw new Error("dark --color-mod (heatmap worst case) not found");
  return hexToRgb(m[1]);
})();

// Die VERSENKTE Fläche: `--color-panel-inset` direkt auf dem Seitenhintergrund. Das ist
// der Untergrund der Rubriken-Beschriftungen, Segment-Chips und Pillen — und die dunkelste
// helle Fläche der App (rgb(223,229,240)). Sie fehlte in dieser Liste, weshalb ein ganzes
// Bündel Token am 31.08.2026 live bei 4,25–4,38:1 gemessen wurde, obwohl der Test grün war.
const panelInset = readRgbaToken("panel-inset");

const surfaces = [
  { name: "glass (0.72) over light bg", rgb: over(panel.rgb, panel.alpha, bg) },
  { name: "glass-strong (0.88) over light bg", rgb: over(panelStrong.rgb, panelStrong.alpha, bg) },
  { name: "glass (0.72) over heatmap #ffd24c", rgb: over(panel.rgb, panel.alpha, HEATMAP_WORST) },
  { name: "glass-strong (0.88) over heatmap #ffd24c", rgb: over(panelStrong.rgb, panelStrong.alpha, HEATMAP_WORST) },
  { name: "panel-inset (recessed chip) over light bg", rgb: over(panelInset.rgb, panelInset.alpha, bg) },
] as const;

describe("light theme token contrast (WCAG 2.1 AA)", () => {
  it("panel opacities are the documented light-glass values", () => {
    expect(panel.alpha).toBeCloseTo(0.72, 5);
    expect(panelStrong.alpha).toBeCloseTo(0.88, 5);
  });

  // Every ink tier must clear AA bare on every light surface — near-black ink
  // on bright panels has huge margin; this pins it against future lightening.
  for (const tier of ["ink", "ink-soft", "ink-dim"] as const) {
    const rgb = readHexToken(tier);
    for (const s of surfaces) {
      it(`${tier} bare on ${s.name} clears AA`, () => {
        const ratio = contrastRatio(rgb, s.rgb);
        expect(
          ratio,
          `${tier} on ${s.name} = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
        ).toBeGreaterThanOrEqual(AA_NORMAL);
      });
    }
  }

  // The colored small-text tokens: brand (links/labels) + all status tiers.
  // These were darkened specifically so they hold AA BARE everywhere the dark
  // theme needs a scrim; that stronger guarantee is the pinned contract.
  // `accent`, `brand-2` und `azure` fehlten hier. Alle drei tragen sichtbaren Kleintext
  // (Rubriken-Beschriftungen, Verzeichnis-Kacheln, Vergleichs-Hub) — `accent` wurde live
  // mit 4,36:1 gemessen, während dieser Test grün war.
  for (const tok of ["brand", "brand-2", "accent", "azure", "good", "mod", "warn", "bad", "cold", "hot", "info", "teal", "extreme", "m-wind", "m-neutral", "hazard", "medal-gold", "medal-silver", "medal-bronze",
    // Die Bergrampe (Frost, harter Frost, drei Neuschneestufen). Sie traegt auf den Gipfel-
    // und Ortsseiten KLEINTEXT: Tagestief, Schneemenge je Spalte, Gipfeltemperatur der
    // Nachbarn, die Chips der Hubs. Vorher waren es feste Hex-Werte, die nur im dunklen
    // Thema aufgingen - 1,47:1 fuer "1,5 cm" im hellen (gemessen 04.10.2026).
    "frost", "frost-hard", "snow-light", "snow-mid", "snow-heavy"] as const) {
    const rgb = readHexToken(tok);
    for (const s of surfaces) {
      it(`${tok} bare on ${s.name} clears AA`, () => {
        const ratio = contrastRatio(rgb, s.rgb);
        expect(
          ratio,
          `${tok} on ${s.name} = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
        ).toBeGreaterThanOrEqual(AA_NORMAL);
      });
    }
  }

  // The light .on-glass scrim is a WHITE halo (dark glyphs get light backing).
  // Model it as the strongest shadow layer (rgba(255,255,255,0.95)) under the
  // glass+heatmap stack and assert the ink tiers keep AA — the light-theme
  // mirror of the dark scrim test.
  const halo: RGB = [255, 255, 255];
  const scrimmed = over(panel.rgb, panel.alpha, over(halo, 0.95, HEATMAP_WORST));
  for (const tier of ["ink", "ink-soft", "ink-dim"] as const) {
    const rgb = readHexToken(tier);
    it(`${tier} + light .on-glass scrim clears AA over the worst-case heatmap`, () => {
      const ratio = contrastRatio(rgb, scrimmed);
      expect(
        ratio,
        `${tier} + on-glass(light) over heatmap = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
      ).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  }
});

// ── Die Hoehenrampe der Gipfel-Rangliste ─────────────────────────────────────
//
// Sie faerbt BALKEN, keinen Text, und braucht deshalb 3:1 statt 4,5:1 (WCAG 1.4.11,
// "Non-text Contrast") — aber gegen ihr EIGENES Gleis, nicht gegen die Karte: die Balken liegen
// in `bg-veil-strong`. Gemessen am 04.10.2026 im hellen Thema lag die oberste Stufe bei 1,11:1,
// und das ist die Stufe der zwoelf Achttausender, also die Kopfzeile von /mountains.
describe("light theme: Hoehenrampe der Rangliste (Nicht-Text-Kontrast)", () => {
  const veilStrong = readRgbaToken("veil-strong");
  // Das Gleis: `--color-veil-strong` auf dem Glas der Karte auf dem Seitenhintergrund.
  const glass = over(panel.rgb, panel.alpha, bg);
  const trackRgb = over(veilStrong.rgb, veilStrong.alpha, glass);
  for (const tok of ["alt-veg", "alt-rock", "alt-rock-high", "alt-snow"] as const) {
    const rgb = readHexToken(tok);
    it(`${tok} clears 3:1 on its own track`, () => {
      const ratio = contrastRatio(rgb, trackRgb);
      expect(ratio, `${tok} on veil-strong track = ${round2(ratio)}:1 (need >= 3:1)`).toBeGreaterThanOrEqual(3);
    });
  }
});
