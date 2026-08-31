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

/**
 * Brand + accent. Token-VERWEISE, keine Hex-Literale — genau wie ACCENTS darunter.
 *
 * Als Literale (#4cc9ff / #8b7bff) waren das die Dunkelmodus-Töne, und sie landen an
 * Stellen, wo sie den UNTERGRUND stellen: `--accent-now` (die wetterreaktive Akzentfarbe
 * der Hülle) wird daraus gesetzt, und der aktive Tages-Chip der Landesvorhersage nimmt
 * genau diesen Wert als Fläche. Im hellen Modus stand darauf weiße Schrift auf hellem
 * Cyan — am 31.08.2026 mit 1,89:1 gemessen. Über die Token kippt die Fläche mit dem
 * Farbmodus, und `--color-on-brand` kippt die Schrift darauf mit.
 *
 * Wie bei ACCENTS gilt: NICHT in <canvas> verwenden (dort löst var() nicht auf). Kein
 * Canvas-Modul importiert diese beiden — geprüft.
 */
export const BRAND = "var(--color-brand)";
export const ACCENT = "var(--color-accent)";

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

/* ------------------------ Rampenfarben als TEXT --------------------------- */

/**
 * Dieselbe Farbe, aber dunkel genug, um im HELLEN Modus als Text zu bestehen.
 *
 * Die Temperatur-Rampe (`tempColor`) und ihre Geschwister sind RASTER-Paletten: sie sind
 * für die Heatmap und für Balken gebaut, wo Helligkeit die Skala trägt, und sie hängen an
 * keinem Token — eine 17 °C-Farbe ist in beiden Farbmodi dasselbe Gelbgrün. Als BALKEN ist
 * das richtig. Als TEXT auf hellem Glas ist es unlesbar: am 31.08.2026 gemessen lagen die
 * eingefärbten Tagesextrema bei 1,33:1 bis 1,97:1 — der schlechteste Einzelwert der ganzen
 * Durchsicht.
 *
 * Die Lösung ist keine zweite Palette, sondern `light-dark()`: der helle Modus bekommt die
 * nachgedunkelte Variante, der dunkle die Rampe unverändert. Der Browser wählt anhand von
 * `color-scheme`, das die App ohnehin je Theme setzt — also KEIN JavaScript-Zustand, kein
 * Hydrations-Unterschied zwischen Server- und Client-Render.
 *
 * Nachgedunkelt wird durch Skalieren im LINEAREN Farbraum. Das ist kein Kunstgriff, sondern
 * die einzige Variante, die den Farbton exakt hält: ein gemeinsamer Faktor auf R, G und B
 * lässt die Chromatizität unverändert und senkt nur die Leuchtdichte. Zielwert ist die
 * dunkelste helle Fläche der App (die versenkte Kachel, rgb(223,229,240)) mit 4,6:1.
 */
/* Zielleuchtdichten, aus den beiden EXTREMEN Flächen der App gerechnet:

   hell:   die versenkte Kachel `--color-panel-inset` direkt auf dem hellen Grund,
           rgb(223,229,240) — die dunkelste helle Fläche. L = 0,7802
           → höchstzulässige Text-Leuchtdichte = (0,7802+0,05)/4,6 − 0,05 = 0,1305
   dunkel: `glass-strong` (0.86) über dem dunklen Grund, rgb(22,30,52) — die HELLSTE
           dunkle Fläche. L = 0,0166
           → mindestens nötige Text-Leuchtdichte = 4,6·(0,0166+0,05) − 0,05 = 0,2564 */
const INK_SAFE_MAX_LUMINANCE = 0.1305; // heller Modus: dunkler als das
const INK_SAFE_MIN_LUMINANCE = 0.2564; // dunkler Modus: heller als das

const srgbToLinear = (c8: number): number => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const linearToSrgb = (v: number): number => {
  const c = Math.max(0, Math.min(1, v));
  return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
};

/** "#rrggbb" | "#rgb" | "rgb(r, g, b)" → [r,g,b], sonst null. */
function readRgb(color: string): [number, number, number] | null {
  const s = color.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, (c) => c + c) : hex[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

const luminance = (lin: [number, number, number]) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
const toCss = (lin: number[]) => `rgb(${lin.map(linearToSrgb).join(", ")})`;

// Die Rampen liefern nur eine Handvoll verschiedener Werte je Seite; der Cache hält die
// Umrechnung von der heißen Render-Schleife fern.
const inkSafeCache = new Map<string, string>();

/**
 * Nachgedunkelte Fassung EINER Rampenfarbe für den hellen Modus.
 *
 * Gedunkelt wird durch Skalieren im LINEAREN Farbraum. Das ist kein Kunstgriff, sondern die
 * einzige Variante, die den Farbton exakt hält: ein gemeinsamer Faktor auf R, G und B lässt
 * die Chromatizität unverändert und senkt allein die Leuchtdichte.
 * Exportiert, damit die Ratsche in ink-safe.test.ts nachrechnen kann.
 */
export function darkenForLight(color: string): string {
  const rgb = readRgb(color);
  if (!rgb) return color;
  const lin = rgb.map(srgbToLinear) as [number, number, number];
  const lum = luminance(lin);
  if (lum <= INK_SAFE_MAX_LUMINANCE) return color; // schon dunkel genug
  return toCss(lin.map((v) => (v * INK_SAFE_MAX_LUMINANCE) / lum));
}

/**
 * Aufgehellte Fassung für den DUNKLEN Modus. Die kalten Enden der Temperatur-Rampe
 * (#7c5cff Violett, #4c7bff Blau) liegen auf dunklem Glas bei 3,6:1 bzw. 4,1:1 — als
 * Balkenfarbe in Ordnung, als Zahl nicht.
 *
 * Hier wird NICHT skaliert, sondern gegen Weiß gemischt: Blau steht am kalten Ende schon
 * auf 255, ein Faktor würde nur clippen und dabei den Farbton kippen. Das Mischen hebt alle
 * drei Kanäle gleichmäßig an — die Farbe wird etwas blasser, bleibt aber derselbe Ton.
 */
export function lightenForDark(color: string): string {
  const rgb = readRgb(color);
  if (!rgb) return color;
  const lin = rgb.map(srgbToLinear) as [number, number, number];
  const lum = luminance(lin);
  if (lum >= INK_SAFE_MIN_LUMINANCE) return color; // schon hell genug
  const t = (INK_SAFE_MIN_LUMINANCE - lum) / (1 - lum); // L(t) = L0·(1−t) + t
  return toCss(lin.map((v) => v * (1 - t) + t));
}

/**
 * Rampenfarbe → Textfarbe, die in BEIDEN Farbmodi lesbar ist.
 *
 * Der Browser wählt anhand von `color-scheme`, das die App ohnehin je Theme setzt — also
 * KEIN JavaScript-Zustand, kein Unterschied zwischen Server- und Client-Render und damit
 * kein Hydrations-Bruch. Nicht auswertbare Eingaben (`var(...)`, `color-mix(...)`,
 * `hsl(...)`, `currentColor`) kommen unverändert zurück: die sind entweder schon
 * Token-basiert oder rein dekorativ.
 */
export function inkSafe(color: string): string {
  const hit = inkSafeCache.get(color);
  if (hit) return hit;
  const light = darkenForLight(color);
  const dark = lightenForDark(color);
  const out = light === color && dark === color ? color : `light-dark(${light}, ${dark})`;
  inkSafeCache.set(color, out);
  return out;
}
