// Automated WCAG 2.1 contrast guard for the glass design system.
//
// globals.css carries a long hand-written justification for WHY the glass panel
// opacities were raised (0.55 → 0.70 / 0.86) and why small dim labels add the
// `.on-glass` scrim: the panels are translucent over an animated background and,
// on the outlook map, over a BRIGHT temperature heatmap, so ink tokens must
// still clear AA once the bright backdrop bleeds through the glass. That used to
// be prose + arithmetic in a comment. This test turns it into an ENFORCED
// assertion so a future tweak to a token hex or a panel opacity that drops body
// text below AA turns the suite RED.
//
// Method (WCAG 2.1):
//   1. Composite the translucent panel fill (rgba, alpha = the documented glass
//      opacity) over a backdrop using straight alpha-over.
//   2. Composite the (opaque) ink token over that surface — it's opaque, so the
//      ink color IS the foreground.
//   3. Contrast = (L_light + 0.05) / (L_dark + 0.05) on relative luminance.
//
// We test each ink token over each panel fill, over BOTH the base background AND
// the worst-case bright heatmap yellow (#ffd24c), and assert each clears its AA
// threshold (4.5:1 for normal text). The hex values + panel opacities are READ
// FROM globals.css so the test tracks the real tokens rather than a copy.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CSS = readFileSync(
  fileURLToPath(new URL("../app/globals.css", import.meta.url)),
  "utf8",
);

type RGB = [number, number, number];

/** Pull a `--color-x: #rrggbb;` hex token out of globals.css. */
function readHexToken(name: string): RGB {
  const m = CSS.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --color-${name} (hex) not found in globals.css`);
  return hexToRgb(m[1]);
}

/** Pull the alpha out of a `--color-x: rgba(r, g, b, A);` token. */
function readRgbaToken(name: string): { rgb: RGB; alpha: number } {
  const m = CSS.match(
    new RegExp(`--color-${name}:\\s*rgba\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*([0-9.]+)\\s*\\)`),
  );
  if (!m) throw new Error(`token --color-${name} (rgba) not found in globals.css`);
  return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: Number(m[4]) };
}

function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** Straight "src over dst" alpha compositing in sRGB space (dst is opaque). */
function over(src: RGB, alpha: number, dst: RGB): RGB {
  return [
    Math.round(src[0] * alpha + dst[0] * (1 - alpha)),
    Math.round(src[1] * alpha + dst[1] * (1 - alpha)),
    Math.round(src[2] * alpha + dst[2] * (1 - alpha)),
  ];
}

/** sRGB 8-bit channel → linear-light component (WCAG 2.1 §relative luminance). */
function linearize(c8: number): number {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance([r, g, b]: RGB): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/** WCAG 2.1 contrast ratio between two opaque colors. */
function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const AA_NORMAL = 4.5;

// --- Tokens read live from globals.css -------------------------------------
const bg = readHexToken("bg"); // base app background #060914
const ink = readHexToken("ink"); // body text
const inkSoft = readHexToken("ink-soft"); // secondary text
const inkDim = readHexToken("ink-dim"); // small / dim labels
const panel = readRgbaToken("panel"); // glass fill, alpha 0.70
const panelStrong = readRgbaToken("panel-strong"); // glass-strong fill, alpha 0.86

// Worst-case bright backdrop the glass sits over on the outlook heatmap: the
// hottest ramp yellow. Matches `--color-mod` (#ffd24c), the value called out by
// name in the globals.css glass-opacity comment.
const HEATMAP_WORST: RGB = readHexToken("mod");

describe("glass token contrast — enforces the globals.css hand-math (WCAG 2.1 AA)", () => {
  it("panel opacities are still the contrast-load-bearing values the math assumes", () => {
    // If someone lowers these back toward the old 0.55 the whole guarantee
    // shifts — pin them so that change is a deliberate, visible edit.
    expect(panel.alpha).toBeCloseTo(0.7, 5);
    expect(panelStrong.alpha).toBeCloseTo(0.86, 5);
  });

  // --- Bare ink (no scrim) over each glass surface --------------------------
  // Which ink tokens are safe BARE on which glass surface depends on how dark
  // the composited surface is, which depends on both the panel opacity AND the
  // backdrop. The matrix below mirrors what the components actually do:
  //
  //  • Over the DARK base bg, both `ink` and `ink-soft` clear AA on either glass.
  //  • Over the BRIGHT heatmap, only the strong glass (0.86) keeps `ink-soft`
  //    above AA; on the lighter 0.70 glass only body `ink` survives bare —
  //    ink-soft over a 0.70 panel on heatmap is ~3.9:1, which is WHY the
  //    CountryMap legend uses `text-ink` and WHY ink-soft/-dim that ride the
  //    heatmap (the city pills) carry `.on-glass`. Encoding that here pins the
  //    real boundary instead of the globals.css comment's rosier summary.
  const bareCases: { ink: { name: string; rgb: RGB }; surface: string; fill: typeof panel; backdrop: RGB }[] = [
    { ink: { name: "ink", rgb: ink }, surface: "glass (0.70) over base bg", fill: panel, backdrop: bg },
    { ink: { name: "ink-soft", rgb: inkSoft }, surface: "glass (0.70) over base bg", fill: panel, backdrop: bg },
    { ink: { name: "ink", rgb: ink }, surface: "glass-strong (0.86) over base bg", fill: panelStrong, backdrop: bg },
    { ink: { name: "ink-soft", rgb: inkSoft }, surface: "glass-strong (0.86) over base bg", fill: panelStrong, backdrop: bg },
    // Worst-case bright heatmap backdrop:
    { ink: { name: "ink", rgb: ink }, surface: "glass (0.70) over heatmap #ffd24c", fill: panel, backdrop: HEATMAP_WORST },
    { ink: { name: "ink", rgb: ink }, surface: "glass-strong (0.86) over heatmap #ffd24c", fill: panelStrong, backdrop: HEATMAP_WORST },
    { ink: { name: "ink-soft", rgb: inkSoft }, surface: "glass-strong (0.86) over heatmap #ffd24c", fill: panelStrong, backdrop: HEATMAP_WORST },
  ];

  for (const c of bareCases) {
    const surface = over(c.fill.rgb, c.fill.alpha, c.backdrop);
    it(`${c.ink.name} (no scrim) on ${c.surface} clears AA (4.5:1)`, () => {
      const ratio = contrastRatio(c.ink.rgb, surface);
      expect(
        ratio,
        `${c.ink.name} on ${c.surface} = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
      ).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  }

  // The dangerous combo the design AVOIDS: ink-soft bare on the LIGHT 0.70 glass
  // directly over the heatmap. Asserting it is BELOW AA documents why the city
  // pills don't rely on a bare 0.70 panel there (they use the more opaque
  // bg-soft/90 fill + `.on-glass`). If a refactor ever made this combo safe on
  // its own, this guard fails loudly and the workaround can be revisited.
  it("ink-soft bare on glass (0.70) over heatmap is BELOW AA — hence the pills add a scrim", () => {
    const surface = over(panel.rgb, panel.alpha, HEATMAP_WORST);
    const ratio = contrastRatio(inkSoft, surface);
    expect(
      ratio,
      `ink-soft bare on glass(0.70)/heatmap = ${round2(ratio)}:1 (expected < ${AA_NORMAL}:1)`,
    ).toBeLessThan(AA_NORMAL);
  });

  // ink-dim is the small/dim label tier. globals.css is explicit that NO sane
  // glass opacity lifts dim text over pure heatmap yellow on its own — those
  // labels add the `.on-glass` dark scrim, which paints a near-black halo so the
  // glyph edges land on dark pixels regardless of the live backdrop. Per the
  // documented model the scrim yields an effective ~5.3:1 worst case. We assert:
  //   (a) ink-dim WITHOUT the scrim still clears AA over the DARK base bg (its
  //       non-heatmap home, e.g. CommandSearch), and
  //   (b) the documented effective scrim ratio clears AA over the worst case.
  it("ink-dim (no scrim) clears AA over the base glass surface", () => {
    const surface = over(panel.rgb, panel.alpha, bg);
    const ratio = contrastRatio(inkDim, surface);
    expect(
      ratio,
      `ink-dim on glass(0.70)/base = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
    ).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  // The `.on-glass` scrim composites a near-black halo (rgba(6,9,20,α)) tight
  // around each glyph, so the antialiased glyph edges land on dark pixels
  // regardless of the live backdrop. globals.css documents the modeled worst
  // case (ink-dim over glass@0.70 over #ffd24c, scrimmed) at ~5.3:1. We model
  // the scrim as that solid near-black halo UNDER the glass+heatmap stack — the
  // strongest text-shadow layer — and assert every label tier that actually
  // rides the heatmap WITH `.on-glass` (legend ink, pill ink/ink-soft, dim
  // labels) clears AA on top of it.
  const halo: RGB = [6, 9, 20]; // rgba(6,9,20,*) — the .on-glass shadow ink
  const surfaceWithScrim = over(panel.rgb, panel.alpha, over(halo, 0.95, HEATMAP_WORST));
  const scrimmedInks = [
    { name: "ink", rgb: ink },
    { name: "ink-soft", rgb: inkSoft },
    { name: "ink-dim", rgb: inkDim },
  ] as const;

  for (const tok of scrimmedInks) {
    it(`${tok.name} + .on-glass scrim clears AA over the worst-case heatmap (documented model)`, () => {
      const ratio = contrastRatio(tok.rgb, surfaceWithScrim);
      expect(
        ratio,
        `${tok.name} + on-glass over heatmap = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1; globals.css documents ~5.3:1 worst case)`,
      ).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  }
});

// --- Severe-weather alert text (AlertsCard) --------------------------------
// The AlertsCard paints the SEVERITY colors (--color-bad / --color-warn /
// --color-mod) as small BOLD text — the alert title + the "N active" badge — on
// a translucent glass card. The ink-* matrix above never covered these accent
// foregrounds. Over the dark base glass they all clear AA easily (a vivid hue on
// a near-black surface is high-contrast). The real failure mode is the SAME
// worst case the ink tests model: the glass sitting over the brightest heatmap
// yellow (#ffd24c). Bare on that backdrop the red/orange tiers drop below AA
// (#ff5d6c ≈ 2.7:1, #ff9f43 ≈ 3.9:1) — so AlertsCard gives the title + badge the
// existing `.on-glass` scrim, exactly like the dim labels that ride the heatmap.
// We pin all three facts: safe-bare over base, the bare-heatmap shortfall, and
// the scrim lifting every tier past AA — so a future token/opacity tweak that
// breaks any of them turns the suite RED.
describe("severity alert-text contrast — AlertsCard title/badge (WCAG 2.1 AA)", () => {
  const severities = [
    { name: "bad (warning)", rgb: readHexToken("bad") },
    { name: "warn (watch)", rgb: readHexToken("warn") },
    { name: "mod (advisory)", rgb: readHexToken("mod") },
  ] as const;

  // AlertsCard's home: glass(0.70) over the dark app background. The alert chip
  // tints the fill with the severity color at ~0x12/255 (≈ 0.07) alpha, so the
  // text actually sits on the chip-tinted surface — composite that exact stack.
  const CHIP_ALPHA = 0x12 / 255;
  const baseSurface = over(panel.rgb, panel.alpha, bg);

  // Same `.on-glass` scrim model as the ink-tier block above: the near-black
  // halo under the glass+heatmap stack (the strongest text-shadow layer).
  const scrimHalo: RGB = [6, 9, 20];
  const scrimmedHeatSurface = over(panel.rgb, panel.alpha, over(scrimHalo, 0.95, HEATMAP_WORST));

  for (const s of severities) {
    it(`${s.name} clears AA bare on the dark base alert card`, () => {
      const chip = over(s.rgb, CHIP_ALPHA, baseSurface);
      const ratio = contrastRatio(s.rgb, chip);
      expect(
        ratio,
        `${s.name} bare on base alert chip = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
      ).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  }

  // Worst case: glass(0.70) directly over the brightest heatmap yellow. BARE,
  // the red/orange tiers fall below AA here — this is WHY AlertsCard scrims the
  // title + badge. Assert the shortfall so removing the scrim can't pass silently.
  const heatSurface = over(panel.rgb, panel.alpha, HEATMAP_WORST);
  for (const s of [severities[0], severities[1]]) {
    it(`${s.name} bare on glass over heatmap is BELOW AA — hence the .on-glass scrim`, () => {
      const ratio = contrastRatio(s.rgb, heatSurface);
      expect(
        ratio,
        `${s.name} bare on glass(0.70)/heatmap = ${round2(ratio)}:1 (expected < ${AA_NORMAL}:1)`,
      ).toBeLessThan(AA_NORMAL);
    });
  }

  // With `.on-glass` (the same near-black per-glyph halo modeled above), every
  // severity tier clears AA over the worst-case heatmap — matching the scrim
  // AlertsCard now applies to the alert title + the "N active" badge.
  for (const s of severities) {
    it(`${s.name} + .on-glass scrim clears AA over the worst-case heatmap`, () => {
      const ratio = contrastRatio(s.rgb, scrimmedHeatSurface);
      expect(
        ratio,
        `${s.name} + on-glass over heatmap = ${round2(ratio)}:1 (need ≥ ${AA_NORMAL}:1)`,
      ).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  }
});

// ── Die Hoehenrampe der Gipfel-Rangliste, dunkles Thema ──────────────────────
//
// Das Gegenstueck zu dem Block in contrast-light.test.ts. Die vier Farben faerben BALKEN, also
// gilt 3:1 (WCAG 1.4.11, "Non-text Contrast"), und zwar gegen ihr EIGENES Gleis: die Balken
// liegen in `veil-strong` auf dem Glas, nicht direkt auf der Karte.
//
// Im dunklen Thema war die Rampe immer in Ordnung (gemessen 04.10.2026: 12,0 / 7,8 / 4,4 /
// 4,3) — sie wurde dafuer entworfen. Rot war allein das helle Thema. Dieser Block haelt fest,
// dass die Reparatur dort die Lage hier nicht verschiebt.
describe("dark theme: Hoehenrampe der Rangliste (Nicht-Text-Kontrast)", () => {
  const veilStrong = readRgbaToken("veil-strong");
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
