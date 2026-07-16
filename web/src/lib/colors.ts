/**
 * Canonical accent palette — the single source of truth for the accent colors
 * used across charts, gauges, sparklines, maps, and status pills. Each entry is
 * a `var(--color-*)` reference into the design-system tokens in `globals.css`,
 * so the palette is THEME-AWARE: the light theme darkens every hue until it
 * clears WCAG AA as small text on the light glass (bright cyan/teal/purple are
 * invisible there otherwise). `var()` resolves in every context these are used —
 * inline `style`, SVG `fill`/`stroke` presentation attributes, and gradient
 * strings (via color-mix for the translucent tints). The one place it does NOT
 * resolve is <canvas>; the palette is deliberately never used there.
 *
 * Changing a token in globals.css re-themes it everywhere; add new hues as
 * tokens (not literals here) so both themes stay in sync.
 */

/** Brand + accent (mirrors --color-brand / --color-accent). */
export const BRAND = "#4cc9ff";
export const ACCENT = "#8b7bff";

/**
 * Translucent tint of a palette color — the theme-aware replacement for the old
 * `${ACCENTS.x}22` hex-alpha concatenation, which broke once the palette became
 * `var(--color-*)` (you can't suffix an alpha onto a var reference). Uses
 * color-mix so the tint tracks the token in both themes. `pct` is the color's
 * opacity as a percentage (e.g. the old `22` ≈ 13%). */
export const tint = (color: string, pct: number): string =>
  `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/**
 * Qualitative accent ramp (mirrors --color-good … --color-hot). One canonical
 * hex per level so the old `#ff9f43`/`#ff9d4c` "orange" drift stays collapsed.
 */
export const ACCENTS = {
  good: "var(--color-good)", // calm / low / optimal
  mod: "var(--color-mod)", // moderate (amber)
  warn: "var(--color-warn)", // high (orange)
  bad: "var(--color-bad)", // very high / severe (red)
  cold: "var(--color-cold)",
  hot: "var(--color-hot)",
  info: "var(--color-info)",
  teal: "var(--color-teal)",
  extreme: "var(--color-extreme)",
} as const;

/**
 * Per-metric CATEGORY colours — each weather metric gets its own hue so a card
 * communicates its category pre-attentively (before the value is read), the way
 * Apple Weather / Flighty colour-code their widgets. Tuned to sit on the dark
 * glass while staying distinct from each other and from the status ramp above.
 */
export const METRIC = {
  temp: "var(--color-hot)", // orange
  wind: "var(--color-m-wind)", // cyan
  humidity: "var(--color-teal)", // turquoise
  pressure: "var(--color-brand-2)", // blue
  uv: "var(--color-extreme)", // purple
  // Secondary metrics stay neutral — a restrained palette (cyan/blue/purple +
  // the few above) reads more premium than one loud hue per card. The neutral
  // tone flips near-white (dark) → near-black (light) via the token.
  dew: "var(--color-m-neutral)",
  cloud: "var(--color-m-neutral)",
  visibility: "var(--color-m-neutral)",
  precip: "var(--color-info)", // brand cyan-blue
} as const;

/**
 * Weather-icon palette (AnimatedWeatherIcon). Distinct, slightly brighter tints
 * tuned for the small animated glyph — kept verbatim so the icon renders pixel-
 * identically (its unit test asserts these exact hex strings).
 */
export const ICON = {
  sunCore: "#ffd24c",
  sunCoreHot: "#ff7a36",
  sunRay: "#ffd874",
  sunRayHot: "#ff9d4d",
  moon: "#dfe7ff",
  star: "#cdd9ff",
  rain: "#74bbff",
  snow: "#dcebff",
  bolt: "#ffd24c",
  wind: "#bcd6ff",
  cloudTop: "#f2f6ff",
  cloudBottom: "#c6d4ec",
} as const;
