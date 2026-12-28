import { readPrecipitationProbability } from "@/lib/precipitation-probability";
import type { WeatherKind } from "./types";
import { CONDITIONS } from "./weather-i18n";

export interface WeatherInfo {
  label: string;
  short: string;
  kind: WeatherKind;
}

// WMO weather interpretation codes used by Open-Meteo.
const TABLE: Record<number, WeatherInfo> = {
  0: { label: "Clear sky", short: "Clear", kind: "clear" },
  1: { label: "Mainly clear", short: "Mostly clear", kind: "partly" },
  2: { label: "Partly cloudy", short: "Partly cloudy", kind: "partly" },
  3: { label: "Overcast", short: "Cloudy", kind: "cloudy" },
  45: { label: "Fog", short: "Fog", kind: "fog" },
  48: { label: "Rime fog", short: "Rime fog", kind: "fog" },
  51: { label: "Light drizzle", short: "Drizzle", kind: "drizzle" },
  53: { label: "Moderate drizzle", short: "Drizzle", kind: "drizzle" },
  55: { label: "Dense drizzle", short: "Drizzle", kind: "drizzle" },
  56: { label: "Light freezing drizzle", short: "Icy drizzle", kind: "drizzle" },
  57: { label: "Dense freezing drizzle", short: "Icy drizzle", kind: "drizzle" },
  61: { label: "Slight rain", short: "Light rain", kind: "rain" },
  63: { label: "Moderate rain", short: "Rain", kind: "rain" },
  65: { label: "Heavy rain", short: "Heavy rain", kind: "rain" },
  66: { label: "Light freezing rain", short: "Freezing rain", kind: "rain" },
  67: { label: "Heavy freezing rain", short: "Freezing rain", kind: "rain" },
  71: { label: "Slight snowfall", short: "Light snow", kind: "snow" },
  73: { label: "Moderate snowfall", short: "Snow", kind: "snow" },
  75: { label: "Heavy snowfall", short: "Heavy snow", kind: "snow" },
  77: { label: "Snow grains", short: "Snow grains", kind: "snow" },
  80: { label: "Slight rain showers", short: "Showers", kind: "rain" },
  81: { label: "Moderate rain showers", short: "Showers", kind: "rain" },
  82: { label: "Violent rain showers", short: "Heavy showers", kind: "rain" },
  85: { label: "Slight snow showers", short: "Snow showers", kind: "snow" },
  86: { label: "Heavy snow showers", short: "Snow showers", kind: "snow" },
  95: { label: "Thunderstorm", short: "Thunderstorm", kind: "thunder" },
  96: { label: "Thunderstorm with hail", short: "Storm + hail", kind: "thunder" },
  99: { label: "Thunderstorm with heavy hail", short: "Severe storm", kind: "thunder" },
};

const FALLBACK: WeatherInfo = { label: "Unknown", short: "—", kind: "cloudy" };

export function weatherInfo(code: number): WeatherInfo {
  return TABLE[code] ?? FALLBACK;
}

export function weatherKind(code: number): WeatherKind {
  return (TABLE[code] ?? FALLBACK).kind;
}

/**
 * Localized, kind-level condition label (29 languages) — keeps the web in
 * parity with the Flutter app, which also labels at the WeatherKind level.
 * Pass the active locale from `useLocale()`.
 */
export function conditionLabel(kind: WeatherKind, locale = "en"): string {
  return CONDITIONS[locale]?.[kind] ?? CONDITIONS.en[kind] ?? kind;
}

/** Localized condition label straight from a WMO weather code. */
export function localizedCondition(code: number, locale = "en"): string {
  return conditionLabel(weatherKind(code), locale);
}

/** The kinds German labels with an ADJECTIVE (klar, teils bewölkt, bewölkt). The rest — Nebel,
 *  Nieselregen, Regen, Schnee, Gewitter — are nouns, and German capitalizes a noun wherever it
 *  stands. */
const DE_ADJECTIVAL = new Set<WeatherKind>(["clear", "partly", "cloudy"]);

/**
 * A condition label for use INSIDE a sentence ("it is {cond} in Berlin"), as opposed to standing
 * alone in a chip or under an icon, where the capitalized form is right.
 *
 * The FAQ answers got this wrong in both directions. Beach and city passed the label untouched,
 * so a capital landed mid-sentence in every Latin-script language — "un temps Nuageux". Airport
 * and ski called .toLowerCase() on it, which is right everywhere except the one language where it
 * matters most: German turned "bei Nebel" into "bei nebel". Locale-aware, because Turkish
 * lower-cases I to ı and a plain toLowerCase() would not.
 */
export function inlineCondition(code: number, locale = "en"): string {
  const kind = weatherKind(code);
  const label = conditionLabel(kind, locale);
  if (locale.startsWith("de")) return DE_ADJECTIVAL.has(kind) ? label.toLocaleLowerCase("de") : label;
  return label.toLocaleLowerCase(locale);
}

// Accent color tuned to the sky condition — drives gauges, glows, chips.
export function kindAccent(kind: WeatherKind, isDay = true): string {
  switch (kind) {
    case "clear":
      return isDay ? "#ffd36b" : "#7aa2ff";
    case "partly":
      return isDay ? "#8fd3ff" : "#8aa0ff";
    case "cloudy":
      return "#9fb2d6";
    case "fog":
      return "#b9c4dc";
    case "drizzle":
      return "#6fb6ff";
    case "rain":
      return "#4c9dff";
    case "snow":
      return "#bfe6ff";
    case "thunder":
      return "#b69cff";
    default:
      return "#9fb2d6";
  }
}

/**
 * A representative precipitation probability for a WMO weather code — used ONLY as a
 * fallback when the upstream omits the real probability (reports 0/null). Open-Meteo's
 * POP product runs out past ~7 days and the MET Norway feed ships none, so a clearly
 * rainy/snowy hour can arrive with precipitationProbability = 0, which then renders a
 * misleading "0%" beside a rain icon. Genuinely dry codes (clear/partly/cloudy/fog)
 * stay 0. Single source of truth (StatsChart, CityWeather, the dashboard cards use it).
 */
export function popForCode(code: number): number {
  if (code >= 95) return 85; // thunderstorm
  if (code >= 85) return 75; // snow showers
  if (code >= 80) return 65; // rain showers
  if (code >= 71) return 80; // snow
  if (code >= 61) return 80; // rain (+ freezing rain)
  if (code >= 51) return 55; // drizzle (+ freezing drizzle)
  return 0; // clear · partly · cloudy · fog
}

/**
 * The precipitation probability to SHOW for an hour/day: the real upstream value when
 * present, else a code-derived fallback so "it's raining now" never reads as "0%".
 * A measured precipitation amount (mm) is treated as proof it's wet even if the feed
 * shipped neither a probability nor a precip code.
 */
export function effectivePop(
  precipitationProbability: number | null | undefined,
  weatherCode: number,
  precipitationMm?: number | null,
): number {
  const p = precipitationProbability ?? 0;
  if (p > 0) return p;
  const fromCode = popForCode(weatherCode);
  if (fromCode === 0 && (precipitationMm ?? 0) > 0) return 60;
  return fromCode;
}

/** Keep the display/export shape while only reporting provider values. */
export function precipitationChance(probability: number | null | undefined) {
  return { value: readPrecipitationProbability(probability), estimated: false };
}
