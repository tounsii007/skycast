// @vitest-environment jsdom
//
// Covers the P5 change to the Precipitation canvas: it now carries the same
// adaptive frame-time particle budget the wind-flow canvas uses, so weak
// devices down-throttle the ambient rain/snow toward a subtle floor instead of
// always paying the fixed full-quality count.
//
// The rAF render loop itself cannot run headlessly (jsdom has no real frame
// clock, and `<canvas>.getContext("2d")` is null without the optional native
// canvas package), so — exactly as the wind canvas does in src/lib/perf.test.ts
// — the *control logic* is proven at the pure-function level against this
// component's exact budget params, and a smoke render confirms the effect wires
// up without throwing.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, cleanup } from "@testing-library/react";
import { afterEach, beforeAll, describe, it, expect, vi } from "vitest";
import { adaptiveParticleBudget, emaFrameMs } from "@/lib/perf";
import type { WeatherKind } from "@/lib/types";
import WeatherBackground, { DARK_VEIL, DARK_VEIL_STOPS, GRADIENTS, darkVeil } from "./WeatherBackground";

// jsdom has no 2D canvas backend; force getContext to return null so the
// Precipitation effect deterministically takes its `if (!ctx) return` path
// (the rAF loop can't run headlessly anyway). Keeps the smoke render quiet and
// version-independent.
beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(cleanup);

// Re-derive the budget the component builds per precipitation kind: the fixed
// count becomes the CEIL, the adaptive FLOOR is 40% of it, ~40fps target.
const budgetFor = (ceil: number) => ({
  target: 24,
  min: Math.round(ceil * 0.4),
  max: ceil,
});

// CEIL per kind, mirroring `snow ? 90 : heavy ? 260 : 150` in the component.
const KINDS = {
  drizzle: 150, // !snow, !heavy
  rain: 260, // !snow, heavy
  snow: 90, // snow
} as const;

describe("Precipitation adaptive particle budget", () => {
  it("derives a subtle 40% floor under the full-quality ceiling for each kind", () => {
    expect(budgetFor(KINDS.drizzle).min).toBe(60); // 150 → 60
    expect(budgetFor(KINDS.rain).min).toBe(104); // 260 → 104
    expect(budgetFor(KINDS.snow).min).toBe(36); // 90 → 36
    // The floor must stay a meaningful fraction of the ceiling — the effect
    // thins out on weak devices, it does not disappear.
    for (const ceil of Object.values(KINDS)) {
      const { min, max } = budgetFor(ceil);
      expect(min).toBeGreaterThan(max * 0.3);
      expect(min).toBeLessThan(max);
    }
  });

  it("down-throttles to the floor on a sustained-slow device", () => {
    for (const ceil of Object.values(KINDS)) {
      const opts = budgetFor(ceil);
      // Device consistently misses the ~40fps budget (45ms/frame).
      let ema = 16;
      let count: number = ceil;
      for (let i = 0; i < 200; i++) {
        ema = emaFrameMs(ema, 45, 0.1);
        count = adaptiveParticleBudget(count, ema, opts);
      }
      expect(count).toBe(opts.min); // backed all the way off to the floor
    }
  });

  it("recovers back to the full ceiling once frames are comfortably fast", () => {
    for (const ceil of Object.values(KINDS)) {
      const opts = budgetFor(ceil);
      let ema = 30;
      let count = opts.min;
      for (let i = 0; i < 200; i++) {
        ema = emaFrameMs(ema, 6, 0.1); // well under target*growSlack (18ms)
        count = adaptiveParticleBudget(count, ema, opts);
      }
      expect(count).toBe(opts.max); // climbed back to full quality
    }
  });

  it("ignores a single garbage frame (e.g. a paused-tab resume) — no collapse", () => {
    const opts = budgetFor(KINDS.rain);
    // A huge resume dt or NaN must not shrink the live count.
    expect(adaptiveParticleBudget(opts.max, Infinity, opts)).toBe(opts.max);
    expect(adaptiveParticleBudget(opts.max, NaN, opts)).toBe(opts.max);
    // The EMA likewise holds steady across an invalid sample.
    expect(emaFrameMs(20, NaN)).toBe(20);
  });
});

describe("WeatherBackground smoke render", () => {
  it("mounts a precipitation kind without throwing", () => {
    // getContext("2d") is null in jsdom, so the canvas effect early-returns;
    // this just proves the new budget wiring doesn't crash on mount/unmount.
    const { container, unmount } = render(<WeatherBackground kind="rain" isDay={false} />);
    expect(container.querySelector("canvas")).not.toBeNull();
    unmount();
  });

  it("mounts the snow kind without throwing", () => {
    const { container } = render(<WeatherBackground kind="snow" isDay />);
    expect(container.querySelector("canvas")).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------------------------
// Lese-Schleier im dunklen Thema (DARK_VEIL).
// ---------------------------------------------------------------------------------------------
//
// Gemessen am 16.09.2026 mit Playwright auf der Stadtseite (dunkles Thema, Himmel je Lage erzwungen,
// Pixel hinter echtem Text bei mehreren Scroll-Tiefen und Breiten): ohne Schleier fielen Brotkrumen
// auf 1,02 : 1 und Zeilen IN den Glaskarten auf 2,5 : 1. Der Test rechnet dasselbe Bild nach: Himmel
// am hellsten Punkt jeder Hoehe, darueber die hellsten Ebenen mit ihren an der Messung geeichten
// Spitzen, darueber der Schleier; dann `ink-dim` (der schwaechste Fliesstext-Ton) auf blankem Grund
// mit 3 % Weiss (ForecastConfidenceCard) und auf dem 0,70-Glas. Beides muss 4,5 : 1 halten.

type Rgb = [number, number, number];
const CSS = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const token = (name: string): Rgb => {
  const m = CSS.match(new RegExp(`--color-${name}:\\s*#([0-9a-fA-F]{6})`));
  if (!m) throw new Error(`--color-${name} fehlt`);
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as Rgb;
};
const hexRgb = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const mix = (src: Rgb, a: number, dst: Rgb): Rgb => src.map((c, i) => c * a + dst[i] * (1 - a)) as Rgb;
const lin = (c8: number) => {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (x: Rgb, y: Rgb) => {
  const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};

// Die ersten Vorkommen in globals.css sind die dunklen :root-Werte.
const BG = token("bg");
const BG_SOFT = token("bg-soft");
const INK_DIM = token("ink-dim");
const PANEL = (() => {
  const m = CSS.match(/--color-panel:\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
  if (!m) throw new Error("--color-panel fehlt");
  return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])] as Rgb, alpha: Number(m[4]) };
})();

/** Farbe des Verlaufs am hellsten Punkt der Hoehe f (0 = Fensteroberkante, 1 = Unterkante). Beim
 *  radialen Verlauf liegt der hellste Punkt senkrecht unter dem Mittelpunkt, dort ist t = f + Versatz. */
function skyAt(gradient: string, f: number): Rgb {
  const offset = gradient.startsWith("radial") ? -Number(gradient.match(/at \d+% (-?\d+)%/)![1]) / 100 : 0;
  const stops = [...gradient.matchAll(/(#[0-9a-f]{6}|var\(--color-bg-soft\)|var\(--color-bg\)) (\d+)%/g)].map(
    ([, c, p]) => [c === "var(--color-bg-soft)" ? BG_SOFT : c === "var(--color-bg)" ? BG : hexRgb(c), Number(p) / 100] as const,
  );
  const t = f + offset;
  if (t <= stops[0][1]) return stops[0][0];
  for (let i = 1; i < stops.length; i++) {
    const [c1, p1] = stops[i];
    const [c0, p0] = stops[i - 1];
    if (t <= p1) return mix(c1, (t - p0) / (p1 - p0), c0);
  }
  return stops[stops.length - 1][0];
}

/** Spitzen der hellen Ebenen, geeicht an der Messung (die Wolken sind weichgezeichnete Flecken mit
 *  Deckkraft 0,22–0,5; im Bild erreichen sie rund 0,2 Weissblau). */
function layersAt(kind: WeatherKind, isDay: boolean, f: number, sky: Rgb): Rgb {
  let c = sky;
  if (["cloudy", "partly", "rain", "drizzle", "thunder"].includes(kind) && f <= 0.6) c = mix([190, 205, 235], 0.2, c);
  if ((kind === "clear" || kind === "partly") && f <= 0.35)
    c = isDay ? mix([255, 214, 120], 0.4, c) : mix([186, 206, 255], 0.3, c);
  if (kind === "fog" && f >= 0.15 && f <= 0.9) c = mix([190, 200, 220], 0.1, c);
  return c;
}

function veilAt(alphas: readonly number[], f: number): number {
  const a = [...alphas, 0];
  const s = DARK_VEIL_STOPS.map((p) => p / 100);
  for (let i = 1; i < s.length; i++) if (f <= s[i]) return a[i - 1] + ((a[i] - a[i - 1]) * (f - s[i - 1])) / (s[i] - s[i - 1]);
  return 0;
}

function worstInkDim(kind: WeatherKind, isDay: boolean, withVeil: boolean) {
  let worst = { cr: Infinity, f: 0 };
  for (let k = 0; k <= 100; k++) {
    const f = k / 100;
    const scene = layersAt(kind, isDay, f, skyAt(GRADIENTS[kind][isDay ? "day" : "night"], f));
    const veiled = withVeil ? mix(BG, veilAt(DARK_VEIL[kind][isDay ? "day" : "night"], f), scene) : scene;
    const bare = mix([255, 255, 255], 0.03, veiled);
    const glass = mix(PANEL.rgb, PANEL.alpha, veiled);
    const cr = Math.min(ratio(INK_DIM, bare), ratio(INK_DIM, glass));
    if (cr < worst.cr) worst = { cr, f };
  }
  return worst;
}

const ALL_KINDS = Object.keys(GRADIENTS) as WeatherKind[];

describe("WeatherBackground · Lese-Schleier", () => {
  it("the unveiled sky really fails — the measured exposure, so the veil is not decoration", () => {
    expect(worstInkDim("clear", true, false).cr).toBeLessThan(2);
    expect(worstInkDim("snow", true, false).cr).toBeLessThan(2);
    expect(worstInkDim("cloudy", false, false).cr).toBeLessThan(3);
  });

  it.each(ALL_KINDS.flatMap((kind) => [[kind, "day"], [kind, "night"]] as const))(
    "%s/%s: ink-dim clears AA on bare ground and on glass at every height",
    (kind, tod) => {
      const { cr, f } = worstInkDim(kind, tod === "day", true);
      expect(cr, `${kind}/${tod} bei ${Math.round(f * 100)} % Fensterhoehe`).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("keeps the veil a veil: alphas in 0..1, never darker at the bottom than at the top", () => {
    for (const kind of ALL_KINDS)
      for (const a of Object.values(DARK_VEIL[kind])) {
        for (const x of a) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(1);
        }
        expect(a[0]).toBeGreaterThanOrEqual(a[1]);
        expect(a[1]).toBeGreaterThanOrEqual(a[2]);
      }
    expect(darkVeil([0.9, 0.5, 0.1])).toBe(
      "linear-gradient(180deg, rgba(6, 9, 20, 0.9) 0%, rgba(6, 9, 20, 0.5) 35%, rgba(6, 9, 20, 0.1) 60%, rgba(6, 9, 20, 0) 100%)",
    );
    // Schleierfarbe = --color-bg
    expect(BG).toEqual([6, 9, 20]);
  });

  it("sits above clouds and fog, below the vignette, and only in the dark theme", () => {
    const { container } = render(<WeatherBackground kind="cloudy" isDay />);
    const layers = Array.from(container.firstElementChild!.children) as HTMLElement[];
    const veil = layers.findIndex((el) => el.classList.contains("wb-dark-scrim"));
    expect(veil).toBe(layers.length - 2);
    expect(layers[veil].style.background).toContain("rgba(6, 9, 20, 0.82)");
    expect(CSS).toMatch(/html\[data-theme="light"\] \.wb-dark-scrim \{\s*display: none;/);
  });
});
