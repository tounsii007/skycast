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

export function activityScore(a: Activity, i: ActivityInput): number {
  const s = SPECS[a];
  const tempScore = bandScore(i.temp, s.idealLo, s.idealHi, s.falloff);
  const rainScore = Math.max(0, 100 - i.precipProb);
  const windScore = Math.max(0, 100 - i.windSpeed * 2.5); // gentle ≈40 km/h → 0
  const sunScore = Math.max(0, 100 - i.cloudCover);
  let score = tempScore * s.wTemp + rainScore * s.wRain + windScore * s.wWind + sunScore * s.wSun;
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
