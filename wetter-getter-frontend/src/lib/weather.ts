import type { WeatherKind } from "./types";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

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

// Open-Meteo's categorical `current.weather_code` can report light rain/drizzle (51/53/55/61/80)
// even when `precipitation` is 0 mm AND the radar nowcast (minutely_15) is dry — a contradiction
// users notice ("Leichter Regen" above a "stays dry" nowcast). When a LIGHT-precip code carries
// no measurable rain now and none in the next ~hour, trust the quantitative data and show the sky
// state from cloud cover instead. Moderate/heavy/freezing/thunderstorm codes are always kept.
export function reconcileCurrentCode(
  code: number, precipNow: number, cloudCover: number,
  minutely?: Array<{ precipitation: number }>,
): number {
  const isLightPrecipCode = code === 51 || code === 53 || code === 55 || code === 61 || code === 80;
  if (!isLightPrecipCode || precipNow >= 0.1) return code;
  const nearTerm = (minutely ?? []).slice(0, 4); // next ~1 h
  const nearTermDry = nearTerm.length === 0 ? true : nearTerm.every((m) => (m.precipitation ?? 0) < 0.1);
  if (!nearTermDry) return code; // rain imminent → keep the rain code
  return cloudCover >= 85 ? 3 : cloudCover >= 50 ? 2 : cloudCover >= 25 ? 1 : 0;
}

// Localized condition labels (DE/EN/FR) keyed by WMO code buckets.
const CONDITIONS: Record<Locale, Record<string, string>> = {
  de: {
    clear: "Sonnig",
    clearNight: "Klar",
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
    clearNight: "Clear",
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
    clearNight: "Dégagé",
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
    clearNight: "Despejado",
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
    clearNight: "Sereno",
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
    clearNight: "Helder",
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
    clearNight: "Açık",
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
    clearNight: "Ясно",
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
    clearNight: "Αίθριος",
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
    clearNight: "Klart",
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
  nb: {
    clear: "Sol",
    clearNight: "Klart",
    mostlyClear: "For det meste klart",
    partly: "Delvis skyet",
    cloudy: "Skyet",
    fog: "Tåke",
    drizzle: "Yr",
    rain: "Regn",
    lightRain: "Lett regn",
    heavyRain: "Kraftig regn",
    snow: "Snø",
    lightSnow: "Lett snø",
    showers: "Regnbyger",
    storm: "Torden",
  },
  fi: {
    clear: "Aurinkoista",
    clearNight: "Selkeää",
    mostlyClear: "Enimmäkseen selkeää",
    partly: "Puolipilvistä",
    cloudy: "Pilvistä",
    fog: "Sumua",
    drizzle: "Tihkusadetta",
    rain: "Sadetta",
    lightRain: "Heikkoa sadetta",
    heavyRain: "Voimakasta sadetta",
    snow: "Lumisadetta",
    lightSnow: "Heikkoa lumisadetta",
    showers: "Sadekuuroja",
    storm: "Ukkosta",
  },
  pl: {
    clear: "Słonecznie",
    clearNight: "Bezchmurnie",
    mostlyClear: "Przeważnie bezchmurnie",
    partly: "Częściowe zachmurzenie",
    cloudy: "Pochmurno",
    fog: "Mgła",
    drizzle: "Mżawka",
    rain: "Deszcz",
    lightRain: "Słaby deszcz",
    heavyRain: "Silny deszcz",
    snow: "Opady śniegu",
    lightSnow: "Słaby śnieg",
    showers: "Przelotne opady",
    storm: "Burza",
  },
  pt: {
    clear: "Céu limpo",
    clearNight: "Noite de céu limpo",
    mostlyClear: "Pouco nublado",
    partly: "Parcialmente nublado",
    cloudy: "Muito nublado",
    fog: "Nevoeiro",
    drizzle: "Chuvisco",
    rain: "Chuva",
    lightRain: "Chuva fraca",
    heavyRain: "Chuva forte",
    snow: "Queda de neve",
    lightSnow: "Neve fraca",
    showers: "Aguaceiros",
    storm: "Trovoada",
  },
  get "en-us"() { return this.en; },
};

export function codeToLabel(code: number, locale: Locale, isDay = true): string {
  const c = CONDITIONS[locale] ?? CONDITIONS.de;
  if (code === 0) return isDay ? c.clear : c.clearNight;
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
  nb: ["N", "NØ", "Ø", "SØ", "S", "SV", "V", "NV"],
  fi: ["P", "KO", "I", "KA", "E", "LO", "L", "LU"],
  pl: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
  pt: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
  get "en-us"() { return this.en; },
};
export function windDirLabel(deg: number, locale: Locale): string {
  const arr = COMPASS[locale] ?? COMPASS.de;
  return arr[Math.round(deg / 45) % 8];
}

export function uvBand(uv: number, locale: Locale): { label: string; color: string } {
  const l = getDict(locale).uvLevels;
  if (uv < 3) return { label: l.low, color: "#22c55e" };
  if (uv < 6) return { label: l.moderate, color: "#facc15" };
  if (uv < 8) return { label: l.high, color: "#f97316" };
  if (uv < 11) return { label: l.veryHigh, color: "#ef4444" };
  return { label: l.extreme, color: "#8b5cf6" };
}

export function aqiBand(aqi: number, locale: Locale): { label: string; color: string } {
  const l = getDict(locale).aqiLevels;
  if (aqi <= 50) return { label: l.good, color: "#22c55e" };
  if (aqi <= 100) return { label: l.moderate, color: "#facc15" };
  if (aqi <= 150) return { label: l.usg, color: "#f97316" };
  if (aqi <= 200) return { label: l.unhealthy, color: "#ef4444" };
  if (aqi <= 300) return { label: l.veryUnhealthy, color: "#8b5cf6" };
  return { label: l.hazardous, color: "#7f1d1d" };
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
