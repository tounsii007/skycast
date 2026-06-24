/**
 * Classifies a current-conditions metric into one of four magnitude bands —
 * low / normal / high / very-high — each with a colour and a localized label,
 * so the SEO city-page fact cards can colour-code their values by interval.
 *
 * Bands are value-magnitude (low value → blue, very-high → red); the label
 * describes WHERE the value sits, not whether it is "good" or "bad" (excellent
 * visibility and scorching heat both read as the top band — the colour just
 * tracks the number's height, which is the intuitive reading for temperature,
 * wind, UV, etc.).
 */
export type FactMetric = "temp" | "humidity" | "pressure" | "wind" | "cloud" | "uv" | "visibility";
export type FactLevel = 0 | 1 | 2 | 3;

// [low/normal boundary, normal/high boundary, high/very-high boundary]
const BANDS: Record<FactMetric, [number, number, number]> = {
  temp: [8, 20, 30], // °C: cold | mild | warm | hot
  humidity: [30, 55, 80], // %: dry | comfortable | humid | muggy
  pressure: [1005, 1018, 1028], // hPa: low | normal | high | very high
  wind: [12, 30, 50], // km/h: calm | breezy | windy | strong (≈ Beaufort 3/5/7)
  cloud: [20, 55, 90], // %: clear | partly | cloudy | overcast
  uv: [3, 6, 8], // index: low | moderate | high | very high (WHO bands)
  visibility: [4, 10, 20], // km: poor | moderate | good | excellent
};

export function factLevel(metric: FactMetric, v: number): FactLevel {
  const [a, b, c] = BANDS[metric];
  return v < a ? 0 : v < b ? 1 : v < c ? 2 : 3;
}

export const LEVEL_COLORS: readonly [string, string, string, string] = ["#5cc8ff", "#4ade80", "#fbbf24", "#fb7185"];

const LEVEL_LABELS: Record<string, readonly [string, string, string, string]> = {
  en: ["Low", "Normal", "High", "Very high"],
  de: ["Niedrig", "Normal", "Hoch", "Sehr hoch"],
  es: ["Bajo", "Normal", "Alto", "Muy alto"],
  fr: ["Bas", "Normal", "Élevé", "Très élevé"],
  it: ["Basso", "Normale", "Alto", "Molto alto"],
  pt: ["Baixo", "Normal", "Alto", "Muito alto"],
  nl: ["Laag", "Normaal", "Hoog", "Zeer hoog"],
};

export function levelLabel(lang: string, level: FactLevel): string {
  return (LEVEL_LABELS[lang] ?? LEVEL_LABELS.en)[level];
}

// ── Air quality ─────────────────────────────────────────────────────────────
// Pollutants read "more = worse", so the scale runs good → hazardous (green→red),
// unlike the magnitude scale above. Bands are µg/m³ breakpoints per pollutant.
export type Pollutant = "pm25" | "pm10" | "ozone" | "no2" | "so2" | "co" | "dust";
const POLLUTANT_BANDS: Record<Pollutant, [number, number, number]> = {
  pm25: [10, 25, 50],
  pm10: [20, 50, 100],
  ozone: [60, 120, 180],
  no2: [40, 90, 150],
  so2: [20, 80, 250],
  co: [4000, 10000, 30000],
  dust: [25, 75, 200], // Saharan/desert dust (µg/m³) — coarse particulate, PM10-like banding.
};
export function pollutantLevel(p: Pollutant, v: number): FactLevel {
  const [a, b, c] = POLLUTANT_BANDS[p];
  return v < a ? 0 : v < b ? 1 : v < c ? 2 : 3;
}

export const AQ_COLORS: readonly [string, string, string, string] = ["#4ade80", "#fbbf24", "#fb923c", "#f43f5e"];

const AQ_LABELS: Record<string, readonly [string, string, string, string]> = {
  en: ["Good", "Moderate", "High", "Very high"],
  de: ["Gut", "Mäßig", "Hoch", "Sehr hoch"],
  es: ["Buena", "Moderada", "Alta", "Muy alta"],
  fr: ["Bonne", "Modérée", "Élevée", "Très élevée"],
  it: ["Buona", "Moderata", "Alta", "Molto alta"],
  pt: ["Boa", "Moderada", "Alta", "Muito alta"],
  nl: ["Goed", "Matig", "Hoog", "Zeer hoog"],
};
export function aqLevelLabel(lang: string, level: FactLevel): string {
  return (AQ_LABELS[lang] ?? AQ_LABELS.en)[level];
}
