/**
 * Canonical accent palette — the single source of truth for the hex literals
 * that were previously duplicated across charts, gauges, sparklines, maps, and
 * the weather icon. These mirror the design-system tokens in `globals.css`
 * (@theme) for use in contexts that can't reach a CSS variable: inline SVG
 * `fill`/`stroke`, canvas, gradient strings, and JS color logic.
 *
 * IMPORTANT: these values are identical to the ones already in use — this is a
 * consolidation, not a re-theme. Changing a value here changes it everywhere.
 */

/** Brand + accent (mirrors --color-brand / --color-accent). */
export const BRAND = "#4cc9ff";
export const ACCENT = "#8b7bff";

/**
 * Qualitative accent ramp (mirrors --color-good … --color-hot). One canonical
 * hex per level so the old `#ff9f43`/`#ff9d4c` "orange" drift stays collapsed.
 */
export const ACCENTS = {
  good: "#38e08a", // calm / low / optimal
  mod: "#ffd24c", // moderate (amber)
  warn: "#ff9f43", // high (orange)
  bad: "#ff5d6c", // very high / severe (red)
  cold: "#6fd6ff",
  hot: "#ff8a5b",
  info: "#4cc9ff",
  teal: "#2dd4bf",
  extreme: "#b06cff",
} as const;

/**
 * Per-metric CATEGORY colours — each weather metric gets its own hue so a card
 * communicates its category pre-attentively (before the value is read), the way
 * Apple Weather / Flighty colour-code their widgets. Tuned to sit on the dark
 * glass while staying distinct from each other and from the status ramp above.
 */
export const METRIC = {
  temp: "#ff8a5b", // orange
  wind: "#22d3ee", // cyan
  humidity: "#2dd4bf", // turquoise
  pressure: "#6c8cff", // blue
  uv: "#b06cff", // purple
  // Secondary metrics stay neutral white — a restrained palette (cyan/blue/purple
  // + the few above) reads more premium than one loud hue per card.
  dew: "#e6edfb",
  cloud: "#e6edfb",
  visibility: "#e6edfb",
  precip: "#4cc9ff", // brand cyan-blue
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
