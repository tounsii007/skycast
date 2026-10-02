// Activity-specific "is it good out?" scoring (0-100) for the /outdoor/<city> and
// /best-weather-for-<activity> SEO pages. Each activity weights the conditions
// differently — cycling cares most about wind, running likes it cool, grilling
// wants a warm dry evening. Pure + deterministic so it is unit-tested and stable.

export type Activity = "hiking" | "running" | "cycling" | "camping" | "grilling";

export const ACTIVITIES: Activity[] = ["hiking", "running", "cycling", "camping", "grilling"];

export interface ActivityInput {
  temp: number; // °C — the temperature the activity is judged at
  windSpeed: number; // km/h
  precipProb: number; // %
  cloudCover: number; // %
  weatherCode: number; // WMO
}

interface Spec {
  idealLo: number;
  idealHi: number;
  falloff: number; // score lost per °C outside the ideal band
  wTemp: number;
  wRain: number;
  wWind: number;
  wSun: number;
}

// Weights sum to 1 per activity.
const SPECS: Record<Activity, Spec> = {
  hiking: { idealLo: 10, idealHi: 22, falloff: 6, wTemp: 0.3, wRain: 0.3, wWind: 0.2, wSun: 0.2 },
  running: { idealLo: 7, idealHi: 16, falloff: 7, wTemp: 0.35, wRain: 0.3, wWind: 0.15, wSun: 0.2 },
  cycling: { idealLo: 14, idealHi: 24, falloff: 6, wTemp: 0.25, wRain: 0.25, wWind: 0.35, wSun: 0.15 },
  camping: { idealLo: 16, idealHi: 27, falloff: 6, wTemp: 0.3, wRain: 0.35, wWind: 0.2, wSun: 0.15 },
  grilling: { idealLo: 19, idealHi: 30, falloff: 6, wTemp: 0.3, wRain: 0.35, wWind: 0.15, wSun: 0.2 },
};

function bandScore(v: number, lo: number, hi: number, falloff: number): number {
  if (v >= lo && v <= hi) return 100;
  const d = v < lo ? lo - v : v - hi;
  return Math.max(0, 100 - d * falloff);
}

/** Wie weit die Temperatur ausserhalb des Wohlfuehlbands liegt, in Kelvin. 0 innerhalb. */
function bandDistance(v: number, lo: number, hi: number): number {
  return v < lo ? lo - v : v > hi ? v - hi : 0;
}

/**
 * Das Temperatur-TOR: ein Faktor auf die Gesamtnote, nicht noch ein Summand.
 *
 * ── Warum es das seit dem 02.10.2026 gibt ──────────────────────────────────────────────────
 *
 * Die Temperatur war bis dahin EIN Summand unter vieren und trug je nach Aktivitaet 25 bis 35 %.
 * Drei perfekte Faktoren (kein Regen, keine Wolken, kein Wind) hoben damit jede Temperatur auf
 * eine gute Note. Gemessen an der ausgelieferten Formel, trockener klarer Tag bei 2 km/h:
 *
 *       °C   Wandern  Laufen  Radfahren  Camping  Grillen
 *       33        79      64         85       88       94
 *       38        70      64         77       79       85
 *       43        69      64         73       70       76
 *
 * Die Seite sagte also: 43 °C sind „gutes" Wanderwetter (69/100). Das ist nicht eine Frage des
 * Geschmacks, das ist falsch — und bei Hitze ist es die Art von falsch, die jemandem schadet.
 * Dasselbe nach unten: 5 °C standen bei Grillen auf 74.
 *
 * Es war ausserdem die Ursache dafuer, dass die fuenf Ranglisten einander glichen: ueber die
 * ersten 30 Plaetze zeigten sie am 02.10.2026 zu 92 % dieselben Staedte, weil die heissen,
 * trockenen, wolkenlosen Orte bei JEDER Aktivitaet oben standen — das eigene Wohlfuehlband
 * bewegte die Reihenfolge kaum.
 *
 * Das Tor macht die Temperatur zu dem, was sie ist: der Bedingung, die die anderen drei erst
 * zaehlen laesst. Innerhalb des Bands aendert es nichts (Faktor 1). Darueber hinaus faellt es
 * weich ab — 1/(1+(d/10)²) — statt hart zu schneiden, denn ein Grad ueber dem Band ist kein
 * anderer Tag:
 *
 *       d (K ausserhalb)   0    3    5   10   15   21
 *       Faktor           1,00 0,92 0,80 0,50 0,31 0,19
 *
 * Damit steht Wandern bei 43 °C auf 13 statt 69, und die fuenf Ranglisten trennen sich wieder,
 * weil ihre Baender verschieden sind.
 */
const TEMP_GATE_K = 10;
export function tempGate(temp: number, lo: number, hi: number): number {
  const d = bandDistance(temp, lo, hi);
  if (d === 0) return 1;
  return 1 / (1 + (d / TEMP_GATE_K) ** 2);
}

export function activityScore(a: Activity, i: ActivityInput): number {
  const s = SPECS[a];
  const tempScore = bandScore(i.temp, s.idealLo, s.idealHi, s.falloff);
  const rainScore = Math.max(0, 100 - i.precipProb);
  const windScore = Math.max(0, 100 - i.windSpeed * 2.5); // gentle ≈40 km/h → 0
  const sunScore = Math.max(0, 100 - i.cloudCover);
  let score = tempScore * s.wTemp + rainScore * s.wRain + windScore * s.wWind + sunScore * s.wSun;
  // Die Temperatur wirkt ZUSAETZLICH als Tor auf die Mischung — siehe tempGate. Ohne das hob
  // ein trockener, klarer, windstiller 43-°C-Tag das Wandern auf 69/100.
  score *= tempGate(i.temp, s.idealLo, s.idealHi);
  // Hard weather caps regardless of the blend.
  if (i.weatherCode >= 95) score *= 0.25; // thunderstorm
  else if (i.weatherCode >= 71 && i.weatherCode <= 77) score *= 0.55; // snow / ice
  else if (i.weatherCode >= 51) score *= 0.85; // any drizzle/rain code shaves a little
  return Math.round(Math.max(0, Math.min(100, score)));
}

export type ActivityBand = "excellent" | "good" | "fair" | "poor";
export function activityBand(score: number): ActivityBand {
  return score >= 80 ? "excellent" : score >= 60 ? "good" : score >= 40 ? "fair" : "poor";
}

/** Lucide-ish icon key + accent per activity, for the page UI. */
export const ACTIVITY_META: Record<Activity, { en: string; icon: string }> = {
  hiking: { en: "Hiking", icon: "footprints" },
  running: { en: "Running", icon: "activity" },
  cycling: { en: "Cycling", icon: "bike" },
  camping: { en: "Camping", icon: "tent" },
  grilling: { en: "Grilling", icon: "flame" },
};
