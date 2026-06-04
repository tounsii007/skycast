import type { CurrentBrief } from "./open-meteo";
import { weatherKind } from "./weather-codes";

// 0–100 "pleasantness" score for general travel.
export function comfortScore(b: CurrentBrief): number {
  let s = 100;
  const t = b.apparentTemperature;
  s -= Math.min(45, Math.abs(t - 22) * 2.4); // ideal ~22°C
  s -= b.precipProbMax * 0.4;
  const kind = weatherKind(b.weatherCode);
  if (kind === "thunder") s -= 30;
  else if (kind === "rain") s -= 18;
  else if (kind === "snow") s -= 16;
  else if (kind === "drizzle" || kind === "fog") s -= 10;
  else if (kind === "clear") s += 6;
  if (b.windSpeed > 35) s -= 12;
  return Math.max(0, Math.min(100, Math.round(s)));
}

// Beach suitability — warmth + sun + dry.
export function beachScore(b: CurrentBrief): number {
  let s = 100;
  const t = b.tempMax;
  if (t < 22) s -= (22 - t) * 5;
  else if (t > 34) s -= (t - 34) * 3;
  s -= b.precipProbMax * 0.5;
  const kind = weatherKind(b.weatherCode);
  if (kind === "clear") s += 8;
  else if (kind === "rain" || kind === "thunder") s -= 35;
  else if (kind === "cloudy") s -= 8;
  if (b.windSpeed > 30) s -= 12;
  return Math.max(0, Math.min(100, Math.round(s)));
}

// Ski suitability — cold, fresh snow, decent visibility.
export function skiScore(b: CurrentBrief): number {
  let s = 60;
  const t = b.tempMax;
  if (t <= 0) s += 25;
  else if (t <= 3) s += 12;
  else if (t > 8) s -= (t - 8) * 6;
  const kind = weatherKind(b.weatherCode);
  if (kind === "snow") s += 25;
  else if (kind === "clear" || kind === "partly") s += 10;
  else if (kind === "rain" || kind === "thunder") s -= 30;
  if (b.windSpeed > 45) s -= 15;
  return Math.max(0, Math.min(100, Math.round(s)));
}

export function scoreLabel(s: number): { label: string; color: string } {
  if (s >= 80) return { label: "Excellent", color: "#38e08a" };
  if (s >= 65) return { label: "Great", color: "#7ee06a" };
  if (s >= 50) return { label: "Good", color: "#ffd24c" };
  if (s >= 35) return { label: "Fair", color: "#ff9f43" };
  return { label: "Poor", color: "#ff5d6c" };
}
