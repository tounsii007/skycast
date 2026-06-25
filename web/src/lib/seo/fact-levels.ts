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
import { ACCENTS } from "@/lib/colors";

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

// ── Natural-language descriptors ─────────────────────────────────────────────
// Premium, human badge copy per metric+band ("Light Wind", "Comfortable Air",
// "Above Average") instead of the technical Low/Normal/High. Same 7-locale depth
// as the labels above; falls back to English for the long-tail locales.
export type FactDescriptorKey = "temp" | "wind" | "humidity" | "dew" | "pressure" | "cloud" | "uv" | "visibility";
type DescTable = Record<FactDescriptorKey, readonly [string, string, string, string]>;
const FACT_DESCRIPTORS: Record<string, DescTable> = {
  en: {
    wind: ["Calm", "Light Wind", "Breezy", "Strong Wind"],
    humidity: ["Dry", "Comfortable", "Humid", "Muggy"],
    dew: ["Dry Air", "Comfortable Air", "Humid Air", "Muggy Air"],
    pressure: ["Below Average", "Steady", "Above Average", "High Pressure"],
    cloud: ["Clear", "Partly Cloudy", "Cloudy", "Overcast"],
    visibility: ["Poor", "Moderate", "Good", "Excellent"],
    temp: ["Cold", "Mild", "Warm", "Hot"],
    uv: ["Low", "Moderate", "High", "Very High"],
  },
  de: {
    wind: ["Windstill", "Leichter Wind", "Frische Brise", "Starker Wind"],
    humidity: ["Trocken", "Angenehm", "Feucht", "Schwül"],
    dew: ["Trockene Luft", "Angenehme Luft", "Feuchte Luft", "Schwüle Luft"],
    pressure: ["Unter Normal", "Stabil", "Über Normal", "Hochdruck"],
    cloud: ["Klar", "Leicht bewölkt", "Bewölkt", "Bedeckt"],
    visibility: ["Schlecht", "Mäßig", "Gut", "Ausgezeichnet"],
    temp: ["Kalt", "Mild", "Warm", "Heiß"],
    uv: ["Niedrig", "Mäßig", "Hoch", "Sehr hoch"],
  },
  es: {
    wind: ["En calma", "Viento ligero", "Brisa", "Viento fuerte"],
    humidity: ["Seco", "Agradable", "Húmedo", "Bochornoso"],
    dew: ["Aire seco", "Aire agradable", "Aire húmedo", "Aire bochornoso"],
    pressure: ["Bajo lo normal", "Estable", "Sobre lo normal", "Alta presión"],
    cloud: ["Despejado", "Parcialmente nublado", "Nublado", "Cubierto"],
    visibility: ["Mala", "Moderada", "Buena", "Excelente"],
    temp: ["Frío", "Templado", "Cálido", "Caluroso"],
    uv: ["Bajo", "Moderado", "Alto", "Muy alto"],
  },
  fr: {
    wind: ["Calme", "Vent léger", "Brise", "Vent fort"],
    humidity: ["Sec", "Agréable", "Humide", "Lourd"],
    dew: ["Air sec", "Air agréable", "Air humide", "Air lourd"],
    pressure: ["Sous la normale", "Stable", "Au-dessus de la normale", "Haute pression"],
    cloud: ["Dégagé", "Partiellement nuageux", "Nuageux", "Couvert"],
    visibility: ["Mauvaise", "Modérée", "Bonne", "Excellente"],
    temp: ["Froid", "Doux", "Chaud", "Très chaud"],
    uv: ["Faible", "Modéré", "Élevé", "Très élevé"],
  },
  it: {
    wind: ["Calmo", "Vento leggero", "Brezza", "Vento forte"],
    humidity: ["Secco", "Confortevole", "Umido", "Afoso"],
    dew: ["Aria secca", "Aria confortevole", "Aria umida", "Aria afosa"],
    pressure: ["Sotto la media", "Stabile", "Sopra la media", "Alta pressione"],
    cloud: ["Sereno", "Parzialmente nuvoloso", "Nuvoloso", "Coperto"],
    visibility: ["Scarsa", "Moderata", "Buona", "Eccellente"],
    temp: ["Freddo", "Mite", "Caldo", "Molto caldo"],
    uv: ["Basso", "Moderato", "Alto", "Molto alto"],
  },
  pt: {
    wind: ["Calmo", "Vento fraco", "Brisa", "Vento forte"],
    humidity: ["Seco", "Confortável", "Úmido", "Abafado"],
    dew: ["Ar seco", "Ar confortável", "Ar úmido", "Ar abafado"],
    pressure: ["Abaixo da média", "Estável", "Acima da média", "Alta pressão"],
    cloud: ["Limpo", "Parcialmente nublado", "Nublado", "Encoberto"],
    visibility: ["Fraca", "Moderada", "Boa", "Excelente"],
    temp: ["Frio", "Ameno", "Quente", "Muito quente"],
    uv: ["Baixo", "Moderado", "Alto", "Muito alto"],
  },
  nl: {
    wind: ["Windstil", "Lichte wind", "Briesje", "Harde wind"],
    humidity: ["Droog", "Aangenaam", "Vochtig", "Drukkend"],
    dew: ["Droge lucht", "Aangename lucht", "Vochtige lucht", "Drukkende lucht"],
    pressure: ["Onder normaal", "Stabiel", "Boven normaal", "Hoge druk"],
    cloud: ["Helder", "Half bewolkt", "Bewolkt", "Betrokken"],
    visibility: ["Slecht", "Matig", "Goed", "Uitstekend"],
    temp: ["Koud", "Mild", "Warm", "Heet"],
    uv: ["Laag", "Matig", "Hoog", "Zeer hoog"],
  },
};

/** Natural-language descriptor for a metric's band (e.g. "Light Wind"). */
export function factDescriptor(key: FactDescriptorKey, lang: string, level: FactLevel): string {
  return (FACT_DESCRIPTORS[lang] ?? FACT_DESCRIPTORS.en)[key][level];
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

// Air-quality band ramp — drawn from the app's shared ACCENTS palette (good →
// very-high) so the AQI/pollutant cards speak the SAME colour language as the
// AQI marker (units AQI_COLORS), the Pollen risk ramp, and the rest of the app.
export const AQ_COLORS: readonly [string, string, string, string] = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad];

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
