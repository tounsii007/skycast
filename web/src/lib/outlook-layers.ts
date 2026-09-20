// Field layers for the country-outlook heatmap (CountryMap). The map can paint
// the selected day's TEMPERATURE, PRECIPITATION probability, CLOUD cover or WIND
// speed as an IDW raster; each layer brings its own colour ramp + value
// formatter. Temperature reuses the app-wide temp ramp; the others are defined
// here. Cloud cover is derived from the daily weather code (Open-Meteo has no
// daily cloud aggregate), so no extra request is needed for it.

import { fmtPercent, fmtSpeed, fmtTemp } from "./units";
import type { UnitSystem } from "./types";

export type OutlookLayer = "temp" | "precip" | "clouds" | "wind";

type RGB = readonly [number, number, number];

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

/** Build a value→rgb interpolator from sorted [value, rgb] stops. */
function makeRamp(stops: readonly (readonly [number, RGB])[]): (v: number) => RGB {
  return (v: number): RGB => {
    if (!Number.isFinite(v) || v <= stops[0][0]) return stops[0][1];
    const last = stops[stops.length - 1];
    if (v >= last[0]) return last[1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [v0, c0] = stops[i];
      const [v1, c1] = stops[i + 1];
      if (v >= v0 && v <= v1) {
        const t = (v - v0) / (v1 - v0 || 1);
        return [lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t)];
      }
    }
    return last[1];
  };
}

const toHex = (c: RGB) => `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;

// Precipitation PROBABILITY (%): dry navy → blue → violet.
const PRECIP_STOPS: readonly [number, RGB][] = [
  [0, [26, 34, 54]],
  [20, [63, 182, 255]],
  [50, [120, 150, 255]],
  [80, [150, 100, 255]],
  [100, [120, 70, 220]],
];
// Cloud cover (%): clear dark → overcast white.
const CLOUD_STOPS: readonly [number, RGB][] = [
  [0, [24, 32, 52]],
  [40, [80, 104, 150]],
  [75, [150, 170, 205]],
  [100, [226, 236, 255]],
];
// Wind speed (km/h): calm blue → teal → amber → red.
const WIND_STOPS: readonly [number, RGB][] = [
  [0, [90, 150, 230]],
  [20, [90, 210, 180]],
  [40, [255, 210, 76]],
  [60, [255, 140, 66]],
  [90, [255, 93, 108]],
];

// Temperature (°C) — a full meteorological ramp (Ventusky/Windy-inspired) spanning
// the real-world range −30…50 °C: deep VIOLET for extreme cold → indigo → blue →
// light blue → TURQUOISE at freezing → green → yellow → orange → red → dark red →
// a white-hot magenta/white at the top for extreme heat. Anchored on absolute °C
// (not a relative broadcast stretch) so the SAME colour always means the same
// temperature on every view, and smooth enough that the IDW raster reads as a
// continuous field rather than banded blobs.
const TEMP_STOPS: readonly [number, RGB][] = [
  [-30, [142, 68, 173]], // amethyst — extreme cold
  [-24, [116, 72, 194]],
  [-18, [78, 82, 210]], // indigo
  [-12, [50, 108, 224]], // dark blue
  [-6, [48, 148, 236]], // blue
  [0, [96, 198, 238]], // light blue — freezing
  [5, [104, 216, 205]], // turquoise
  [10, [120, 214, 158]], // aqua-green
  [15, [164, 214, 110]], // green
  [20, [220, 216, 100]], // yellow-green
  [24, [248, 206, 78]], // yellow
  [28, [250, 168, 60]], // orange
  [32, [246, 122, 52]], // deep orange
  [36, [236, 78, 52]], // red-orange
  [40, [212, 40, 46]], // red
  [45, [158, 22, 44]], // dark red
  [48, [206, 74, 128]], // magenta
  [50, [244, 226, 234]], // white-hot — extreme heat
];

/** Absolute range the temperature ramp is anchored on (°C). The map legend maps
 *  its gradient + ticks onto exactly this span. */
export const TEMP_RANGE = { min: -30, max: 50 } as const;

/** Legend gradient stops for the temperature ramp: each colour with its exact
 *  position (%) inside TEMP_RANGE, so the legend bar is colour-accurate (not just
 *  evenly spaced) and always matches what the raster paints at a given °C. */
export const tempLegendStops: readonly { hex: string; pos: number }[] = TEMP_STOPS.map(([v, c]) => ({
  hex: toHex(c),
  pos: Math.round(((v - TEMP_RANGE.min) / (TEMP_RANGE.max - TEMP_RANGE.min)) * 100),
}));

const precipRamp = makeRamp(PRECIP_STOPS);
const cloudRamp = makeRamp(CLOUD_STOPS);
const windRamp = makeRamp(WIND_STOPS);
const tempRamp = makeRamp(TEMP_STOPS);

/** Daily weather code → representative cloud-cover % (Open-Meteo daily carries no
 *  cloud aggregate, so derive it from the day's dominant condition). */
export function cloudFromCode(code: number): number {
  const c = Math.round(code);
  if (c === 0) return 5; // clear
  if (c === 1) return 25; // mainly clear
  if (c === 2) return 55; // partly cloudy
  if (c === 3) return 95; // overcast
  if (c === 45 || c === 48) return 100; // fog
  if (c >= 51 && c <= 57) return 90; // drizzle
  if (c >= 61 && c <= 67) return 95; // rain
  if (c >= 71 && c <= 77) return 92; // snow
  if (c >= 80 && c <= 82) return 80; // rain showers
  if (c === 85 || c === 86) return 85; // snow showers
  if (c >= 95) return 90; // thunderstorm
  return 50;
}

export interface LayerSpec {
  key: OutlookLayer;
  /** i18n key for the layer's name (reuses the existing map.layer* keys). */
  labelKey: string;
  /** value → [r,g,b] for the raster. */
  rgb: (v: number) => RGB;
  /** legend gradient stops (low → high). */
  rampHex: readonly string[];
  /** units-aware formatted value (for the legend, hover tooltip and summary). */
  fmt: (v: number, units: UnitSystem, tag: string) => string;
  /** quantization band width in layer units — drives the BANDED raster + the
   *  stepped legend swatches + (for temp) the isotherm thresholds. */
  step: number;
  /** Snap a continuous value to its band representative. Used for the raster
   *  FILL + contour thresholds ONLY — never for the hover chip / readout, which
   *  stay continuous (the two-colorizer invariant), so the tooltip keeps reading
   *  the exact interpolated value. */
  quantize: (v: number) => number;
}

/** A value→band snapper: rounds to the nearest multiple of `step` (the band
 *  representative the ramp then colours). NaN-safe — passes non-finite through
 *  so the caller's own guard handles empties. */
const snapper = (step: number) => (v: number) => (Number.isFinite(v) ? Math.round(v / step) * step : v);

const SPECS: Record<OutlookLayer, LayerSpec> = {
  temp: {
    key: "temp",
    labelKey: "map.layerTemp",
    rgb: tempRamp,
    rampHex: TEMP_STOPS.map((s) => toHex(s[1])),
    fmt: (v, units, tag) => fmtTemp(v, units, true, tag),
    step: 4, // 4 °C isotherm bands
    quantize: snapper(4),
  },
  precip: {
    key: "precip",
    labelKey: "map.layerPrecip",
    rgb: precipRamp,
    rampHex: PRECIP_STOPS.map((s) => toHex(s[1])),
    fmt: (v, _u, tag) => fmtPercent(Math.round(v), tag),
    step: 20, // 0/20/40/60/80/100 % PoP buckets
    quantize: snapper(20),
  },
  clouds: {
    key: "clouds",
    labelKey: "map.layerClouds",
    rgb: cloudRamp,
    rampHex: CLOUD_STOPS.map((s) => toHex(s[1])),
    fmt: (v, _u, tag) => fmtPercent(Math.round(v), tag),
    step: 12.5, // 8-okta cloud bands
    quantize: snapper(12.5),
  },
  wind: {
    key: "wind",
    labelKey: "map.layerWind",
    rgb: windRamp,
    rampHex: WIND_STOPS.map((s) => toHex(s[1])),
    fmt: (v, units, tag) => `${fmtSpeed(v, units, tag)} ${units === "imperial" ? "mph" : "km/h"}`,
    step: 10, // 10 km/h wind bands
    quantize: snapper(10),
  },
};

export const OUTLOOK_LAYERS: OutlookLayer[] = ["temp", "precip", "clouds", "wind"];
export const layerSpec = (layer: OutlookLayer): LayerSpec => SPECS[layer];
