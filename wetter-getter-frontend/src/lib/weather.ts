import type { WeatherKind } from "./types";
import type { Locale } from "@/i18n/config";

// WMO weather interpretation code → coarse visual "kind" that drives backgrounds,
// icons and ambient animation. Matches shared/i18n wmo→kind mapping conceptually.
export function codeToKind(code: number): WeatherKind {
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "clear"; // mainly clear / partly — sunny-ish hero
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 67) return "rain"; // drizzle + rain
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "rain"; // rain showers
  if (code >= 85 && code <= 86) return "snow"; // snow showers
  if (code >= 95) return "storm"; // thunderstorm
  return "cloudy";
}

// Localized condition labels (DE/EN/FR) keyed by WMO code buckets.
const CONDITIONS: Record<Locale, Record<string, string>> = {
  de: {
    clear: "Sonnig",
    mostlyClear: "Überwiegend klar",
    partly: "Teilweise bewölkt",
    cloudy: "Bewölkt",
    fog: "Nebel",
    drizzle: "Nieselregen",
    rain: "Regen",
    lightRain: "Leichter Regen",
    heavyRain: "Starker Regen",
    snow: "Schneefall",
    lightSnow: "Leichter Schneefall",
    showers: "Regenschauer",
    storm: "Gewitter",
  },
  en: {
    clear: "Sunny",
    mostlyClear: "Mostly clear",
    partly: "Partly cloudy",
    cloudy: "Cloudy",
    fog: "Fog",
    drizzle: "Drizzle",
    rain: "Rain",
    lightRain: "Light rain",
    heavyRain: "Heavy rain",
    snow: "Snowfall",
    lightSnow: "Light snow",
    showers: "Rain showers",
    storm: "Thunderstorm",
  },
  fr: {
    clear: "Ensoleillé",
    mostlyClear: "Plutôt clair",
    partly: "Partiellement nuageux",
    cloudy: "Nuageux",
    fog: "Brouillard",
    drizzle: "Bruine",
    rain: "Pluie",
    lightRain: "Pluie légère",
    heavyRain: "Fortes pluies",
    snow: "Chutes de neige",
    lightSnow: "Neige légère",
    showers: "Averses",
    storm: "Orage",
  },
  es: {
    clear: "Soleado",
    mostlyClear: "Mayormente despejado",
    partly: "Parcialmente nublado",
    cloudy: "Nublado",
    fog: "Niebla",
    drizzle: "Llovizna",
    rain: "Lluvia",
    lightRain: "Lluvia débil",
    heavyRain: "Lluvia fuerte",
    snow: "Nevada",
    lightSnow: "Nieve débil",
    showers: "Chubascos",
    storm: "Tormenta",
  },
  it: {
    clear: "Soleggiato",
    mostlyClear: "Prevalentemente sereno",
    partly: "Parzialmente nuvoloso",
    cloudy: "Nuvoloso",
    fog: "Nebbia",
    drizzle: "Pioviggine",
    rain: "Pioggia",
    lightRain: "Pioggia debole",
    heavyRain: "Pioggia forte",
    snow: "Nevicata",
    lightSnow: "Neve debole",
    showers: "Rovesci",
    storm: "Temporale",
  },
  nl: {
    clear: "Zonnig",
    mostlyClear: "Overwegend helder",
    partly: "Half bewolkt",
    cloudy: "Bewolkt",
    fog: "Mist",
    drizzle: "Motregen",
    rain: "Regen",
    lightRain: "Lichte regen",
    heavyRain: "Zware regen",
    snow: "Sneeuwval",
    lightSnow: "Lichte sneeuw",
    showers: "Buien",
    storm: "Onweer",
  },
  tr: {
    clear: "Güneşli",
    mostlyClear: "Çoğunlukla açık",
    partly: "Parçalı bulutlu",
    cloudy: "Bulutlu",
    fog: "Sis",
    drizzle: "Çisenti",
    rain: "Yağmur",
    lightRain: "Hafif yağmur",
    heavyRain: "Şiddetli yağmur",
    snow: "Kar yağışı",
    lightSnow: "Hafif kar",
    showers: "Sağanak",
    storm: "Gök gürültülü fırtına",
  },
  ru: {
    clear: "Солнечно",
    mostlyClear: "Преимущественно ясно",
    partly: "Переменная облачность",
    cloudy: "Облачно",
    fog: "Туман",
    drizzle: "Морось",
    rain: "Дождь",
    lightRain: "Небольшой дождь",
    heavyRain: "Сильный дождь",
    snow: "Снегопад",
    lightSnow: "Небольшой снег",
    showers: "Ливни",
    storm: "Гроза",
  },
  el: {
    clear: "Ηλιοφάνεια",
    mostlyClear: "Κυρίως αίθριος",
    partly: "Μερικώς νεφελώδης",
    cloudy: "Συννεφιά",
    fog: "Ομίχλη",
    drizzle: "Ψιχάλες",
    rain: "Βροχή",
    lightRain: "Ασθενής βροχή",
    heavyRain: "Ισχυρή βροχή",
    snow: "Χιονόπτωση",
    lightSnow: "Ασθενές χιόνι",
    showers: "Μπόρες",
    storm: "Καταιγίδα",
  },
  sv: {
    clear: "Soligt",
    mostlyClear: "Mestadels klart",
    partly: "Delvis molnigt",
    cloudy: "Molnigt",
    fog: "Dimma",
    drizzle: "Duggregn",
    rain: "Regn",
    lightRain: "Lätt regn",
    heavyRain: "Kraftigt regn",
    snow: "Snöfall",
    lightSnow: "Lätt snö",
    showers: "Regnskurar",
    storm: "Åska",
  },
  get "en-us"() { return this.en; },
};

export function codeToLabel(code: number, locale: Locale, isDay = true): string {
  const c = CONDITIONS[locale] ?? CONDITIONS.de;
  if (code === 0) return isDay ? c.clear : (locale === "de" ? "Klar" : locale === "fr" ? "Dégagé" : "Clear");
  if (code === 1) return c.mostlyClear;
  if (code === 2) return c.partly;
  if (code === 3) return c.cloudy;
  if (code === 45 || code === 48) return c.fog;
  if (code >= 51 && code <= 55) return c.drizzle;
  if (code === 56 || code === 57) return c.drizzle;
  if (code === 61 || code === 80) return c.lightRain;
  if (code === 63 || code === 81) return c.rain;
  if (code === 65 || code === 82) return c.heavyRain;
  if (code === 66 || code === 67) return c.rain;
  if (code === 71 || code === 85) return c.lightSnow;
  if (code >= 72 && code <= 77) return c.snow;
  if (code === 86) return c.snow;
  if (code >= 95) return c.storm;
  return c.cloudy;
}

// 8-point compass, localized.
const COMPASS: Record<Locale, string[]> = {
  de: ["N", "NO", "O", "SO", "S", "SW", "W", "NW"],
  en: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
  fr: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  es: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  it: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  nl: ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"],
  tr: ["K", "KD", "D", "GD", "G", "GB", "B", "KB"],
  ru: ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"],
  el: ["Β", "ΒΑ", "Α", "ΝΑ", "Ν", "ΝΔ", "Δ", "ΒΔ"],
  sv: ["N", "NO", "O", "SO", "S", "SV", "V", "NV"],
  get "en-us"() { return this.en; },
};
export function windDirLabel(deg: number, locale: Locale): string {
  const arr = COMPASS[locale] ?? COMPASS.de;
  return arr[Math.round(deg / 45) % 8];
}

export function uvBand(uv: number, locale: Locale): { label: string; color: string } {
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
  if (uv < 3) return { label: t("Niedrig", "Low", "Faible"), color: "#22c55e" };
  if (uv < 6) return { label: t("Mittel", "Moderate", "Modéré"), color: "#facc15" };
  if (uv < 8) return { label: t("Hoch", "High", "Élevé"), color: "#f97316" };
  if (uv < 11) return { label: t("Sehr hoch", "Very high", "Très élevé"), color: "#ef4444" };
  return { label: t("Extrem", "Extreme", "Extrême"), color: "#8b5cf6" };
}

export function aqiBand(aqi: number, locale: Locale): { label: string; color: string } {
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
  if (aqi <= 50) return { label: t("Gut", "Good", "Bon"), color: "#22c55e" };
  if (aqi <= 100) return { label: t("Mäßig", "Moderate", "Modéré"), color: "#facc15" };
  if (aqi <= 150) return { label: t("Ungesund f. Empfindliche", "Unhealthy (sensitive)", "Mauvais (sensibles)"), color: "#f97316" };
  if (aqi <= 200) return { label: t("Ungesund", "Unhealthy", "Mauvais"), color: "#ef4444" };
  if (aqi <= 300) return { label: t("Sehr ungesund", "Very unhealthy", "Très mauvais"), color: "#8b5cf6" };
  return { label: t("Gefährlich", "Hazardous", "Dangereux"), color: "#7f1d1d" };
}

// Formatting helpers -------------------------------------------------------
export function fmtTemp(t: number, unit: "c" | "f" = "c"): string {
  const v = unit === "f" ? t * 9 / 5 + 32 : t;
  return `${Math.round(v)}°`;
}
export function fmtTempUnit(t: number, unit: "c" | "f" = "c"): string {
  const v = unit === "f" ? t * 9 / 5 + 32 : t;
  return `${Math.round(v)}°${unit === "f" ? "F" : "C"}`;
}
export function convertWind(kmh: number, unit: "kmh" | "mph" = "kmh"): number {
  return unit === "mph" ? kmh * 0.621371 : kmh;
}
export function fmtHour(iso: string, locale: Locale): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hour12: false });
}
export function fmtTimeShort(iso: string): string {
  // "05:12" from an ISO/HH:MM string
  if (/^\d{2}:\d{2}/.test(iso)) return iso.slice(0, 5);
  const d = new Date(iso);
  return d.toLocaleTimeString("de", { hour: "2-digit", minute: "2-digit", hour12: false });
}
