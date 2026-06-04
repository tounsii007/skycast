import type { UnitSystem, Units } from "./types";
import { AQI_LABELS, UV_LABELS } from "./weather-i18n";

// Band 6 ("Hazardous", AQI>300) lightened from #a23b4e to #d96073 so the band
// label clears WCAG AA (4.5:1) when rendered as the Gauge text sublabel on glass
// (#a23b4e was 2.93:1; #d96073 is ~5.25:1). Still reads as a deep hazard red.
const AQI_COLORS = ["#38e08a", "#ffd24c", "#ff9f43", "#ff5d6c", "#b06cff", "#d96073"];
const UV_COLORS = ["#38e08a", "#ffd24c", "#ff9f43", "#ff5d6c", "#b06cff"];

export function unitsFor(system: UnitSystem): Units {
  return system === "imperial"
    ? { system, temp: "°F", speed: "mph", distance: "mi" }
    : { system, temp: "°C", speed: "km/h", distance: "km" };
}

export function toTemp(celsius: number, system: UnitSystem): number {
  return system === "imperial" ? celsius * 1.8 + 32 : celsius;
}

export function toSpeed(kmh: number, system: UnitSystem): number {
  return system === "imperial" ? kmh * 0.621371 : kmh;
}

export function toDistance(km: number, system: UnitSystem): number {
  return system === "imperial" ? km * 0.621371 : km;
}

export function fmtTemp(celsius: number, system: UnitSystem, withDeg = true): string {
  const v = Math.round(toTemp(celsius, system));
  return withDeg ? `${v}°` : `${v}`;
}

export function fmtSpeed(kmh: number, system: UnitSystem): string {
  return `${Math.round(toSpeed(kmh, system))}`;
}

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

export function compass(deg: number): string {
  return COMPASS[Math.round(deg / 22.5) % 16];
}

// Magnus-formula dew point (°C) from temperature (°C) and relative humidity (%).
export function dewPoint(tempC: number, rh: number): number {
  if (rh <= 0) return tempC;
  const a = 17.625;
  const b = 243.04;
  const alpha = Math.log(rh / 100) + (a * tempC) / (b + tempC);
  return (b * alpha) / (a - alpha);
}

// US AQI → qualitative band. Label localized in 29 languages (mobile parity).
export function aqiBand(aqi: number, locale = "en"): { label: string; color: string } {
  const i =
    aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5;
  return { label: (AQI_LABELS[locale] ?? AQI_LABELS.en)[i], color: AQI_COLORS[i] };
}

export function uvBand(uv: number, locale = "en"): { label: string; color: string } {
  const i = uv <= 2 ? 0 : uv <= 5 ? 1 : uv <= 7 ? 2 : uv <= 10 ? 3 : 4;
  return { label: (UV_LABELS[locale] ?? UV_LABELS.en)[i], color: UV_COLORS[i] };
}

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Cool→warm temperature ramp. Hoisted to module scope and pre-parsed into RGB
// once so tempColor()/mix() never reallocate the stop list or re-parse hex on
// the hot path (called per grid point, per map-move frame, in WeatherCanvas).
const TEMP_STOPS: number[] = [-15, -5, 3, 10, 17, 24, 31, 38];
const TEMP_RGB: [number, number, number][] = [
  "#7c5cff",
  "#4c7bff",
  "#3fb6ff",
  "#39e0d0",
  "#7ee06a",
  "#ffd24c",
  "#ff9f43",
  "#ff5d6c",
].map(hex);

function mix(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

// Color along a cool→warm ramp for a given °C, used by temperature bars.
export function tempColor(celsius: number): string {
  const last = TEMP_STOPS.length - 1;
  if (celsius <= TEMP_STOPS[0]) return `rgb(${TEMP_RGB[0].join(", ")})`;
  if (celsius >= TEMP_STOPS[last]) return `rgb(${TEMP_RGB[last].join(", ")})`;
  for (let i = 0; i < last; i++) {
    const a = TEMP_STOPS[i];
    const b = TEMP_STOPS[i + 1];
    if (celsius >= a && celsius <= b) {
      return mix(TEMP_RGB[i], TEMP_RGB[i + 1], (celsius - a) / (b - a));
    }
  }
  return `rgb(${TEMP_RGB[last].join(", ")})`;
}
