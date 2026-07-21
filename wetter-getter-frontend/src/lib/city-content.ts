import "server-only";
import type { ForecastResponse } from "./types";
import type { Locale } from "@/i18n/config";
import { codeToLabel } from "./weather";
import { NARRATIVE_TEMPLATES, DATA_SOURCE_NOTE } from "./narrative-locales";

const BACKEND_URL = process.env.BACKEND_URL;
const INTERNAL_API_TOKEN = process.env.SKYCAST_INTERNAL_API_TOKEN?.trim();
const ARCHIVE_URL = BACKEND_URL
  ? `${BACKEND_URL}/om/archive`
  : "https://archive-api.open-meteo.com/v1/archive";

// Interpolate {placeholders} in a narrative fragment (values are pre-formatted).
const subN = (t: string, v: Record<string, string | number>) =>
  (t ?? "").replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

// Data-driven editorial content for city pages. Every sentence is derived from the
// actual forecast/climate numbers (never invented), so the text is unique per place
// and stays truthful — the pattern the ranking weather portals use at scale.

// ---------------------------------------------------------------------------
// Forecast narrative (from the already-fetched 14-day forecast)
// ---------------------------------------------------------------------------

export interface Narrative { heading: string; paragraphs: string[] }

function dayName(date: string, locale: Locale): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    locale === "en" ? "en-GB" : locale, { weekday: "long" }
  );
}

// Data-driven forecast narrative, assembled from the per-locale fragment templates
// (narrative-locales) + shared branching logic → native prose in ALL 15 locales.
export function forecastNarrative(name: string, f: ForecastResponse, locale: Locale): Narrative {
  const T = NARRATIVE_TEMPLATES[locale] ?? NARRATIVE_TEMPLATES.en;
  const today = f.daily[0];
  const rain = Math.round(today.precipitationProbability);
  const wind = Math.round(today.windSpeedMax);
  const uv = Math.round(today.uvIndexMax);

  const days = f.daily;
  // Snow line (m): freezing level minus ~300 m, only mentioned when snow is forecast.
  const snowToday = (today.snowfallSum ?? 0) >= 0.5;
  const snowLine = snowToday
    ? Math.max(0, Math.round(((f.hourly[0]?.freezingLevel ?? 0) - 300) / 100) * 100)
    : null;
  const warmest = days.reduce((a, b) => (b.tempMax > a.tempMax ? b : a));
  const coolest = days.reduce((a, b) => (b.tempMax < a.tempMax ? b : a));
  const rainDays = days.filter((d) => d.precipitationProbability >= 50).length;
  const week1 = days.slice(0, 7).reduce((s, d) => s + d.tempMax, 0) / Math.min(7, days.length);
  const week2Src = days.slice(7, 14);
  const week2 = week2Src.length ? week2Src.reduce((s, d) => s + d.tempMax, 0) / week2Src.length : week1;
  const deltaRaw = week2 - week1;
  const delta = Math.round(deltaRaw);

  const v = {
    c: name,
    cond: codeToLabel(today.weatherCode, locale, true).toLowerCase(),
    max: Math.round(today.tempMax),
    min: Math.round(today.tempMin),
    rain, wind, uv,
    snowLine: snowLine ?? 0,
    n: days.length,
    warmDay: dayName(warmest.date, locale), warmMax: Math.round(warmest.tempMax),
    coolDay: dayName(coolest.date, locale), coolMax: Math.round(coolest.tempMax),
    rainDays, delta,
  };
  const p1 = subN(T.p1Base, v)
    + subN(rain >= 30 ? T.p1PrecipHigh : T.p1PrecipLow, v)
    + (wind >= 30 ? subN(T.p1Wind, v) : "")
    + (uv >= 8 ? subN(T.p1Uv, v) : "")
    + (snowLine != null ? subN(T.p1Snow, v) : "");
  const p2 = subN(T.p2Base, v)
    + subN(rainDays > 0 ? T.p2RainDays : T.p2NoRain, v)
    + (Math.abs(deltaRaw) >= 2 ? subN(delta > 0 ? T.p2TrendUp : T.p2TrendDown, v) : subN(T.p2TrendFlat, v));
  return { heading: subN(T.heading, v), paragraphs: [p1, p2] };
}

// ---------------------------------------------------------------------------
// Climate summary (Open-Meteo archive, last 12 full months, cached ~30 days)
// ---------------------------------------------------------------------------

export interface MonthClimate {
  month: number; // 0–11
  tMax: number;
  tMin: number;
  rainDays: number;
}

export async function getClimate(lat: number, lon: number): Promise<MonthClimate[] | null> {
  try {
    const now = new Date();
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)); // last day of prev month
    const start = new Date(Date.UTC(end.getUTCFullYear() - 1, end.getUTCMonth() + 1, 1));
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const url =
      `${ARCHIVE_URL}?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
      `&start_date=${fmt(start)}&end_date=${fmt(end)}` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const headers = BACKEND_URL && INTERNAL_API_TOKEN
      ? { "X-Skycast-Internal-Token": INTERNAL_API_TOKEN }
      : undefined;
    const res = await fetch(url, { headers, signal: ctrl.signal, next: { revalidate: 2592000 } });
    clearTimeout(timer);
    if (!res.ok) return null;
    const j = await res.json();
    const dates: string[] = j?.daily?.time ?? [];
    const tmax: (number | null)[] = j?.daily?.temperature_2m_max ?? [];
    const tmin: (number | null)[] = j?.daily?.temperature_2m_min ?? [];
    const prec: (number | null)[] = j?.daily?.precipitation_sum ?? [];
    if (dates.length < 300) return null;

    const agg = Array.from({ length: 12 }, () => ({ max: 0, min: 0, n: 0, rain: 0 }));
    for (let i = 0; i < dates.length; i++) {
      if (tmax[i] == null || tmin[i] == null) continue;
      const m = Number(dates[i].slice(5, 7)) - 1;
      agg[m].max += tmax[i] as number;
      agg[m].min += tmin[i] as number;
      agg[m].n++;
      if ((prec[i] ?? 0) >= 1) agg[m].rain++;
    }
    if (agg.some((a) => a.n === 0)) return null;
    return agg.map((a, month) => ({
      month,
      tMax: a.max / a.n,
      tMin: a.min / a.n,
      rainDays: a.rain,
    }));
  } catch {
    return null; // page renders without the climate section
  }
}

export function monthName(month: number, locale: Locale): string {
  return new Date(Date.UTC(2024, month, 15)).toLocaleDateString(
    locale === "en" ? "en-GB" : locale, { month: "long", timeZone: "UTC" }
  );
}

export interface ClimateLabels { heading: string; colMonth: string; colMax: string; colMin: string; colRain: string }
export interface ClimateProse { current: string; yearly: string }

// Short table labels for ALL 15 locales — the monthly-normals table is localized data and
// stays on every locale (only the free-text prose below is native-only). The heading uses a
// colon form for languages where a prepositional "in <City>" would need noun declension.
const CLIMATE_LABELS: Record<Locale, Omit<ClimateLabels, "heading"> & { head: (n: string) => string }> = {
  de: { head: (n) => `Klima in ${n}`, colMonth: "Monat", colMax: "Ø max", colMin: "Ø min", colRain: "Regentage" },
  en: { head: (n) => `Climate in ${n}`, colMonth: "Month", colMax: "Ø max", colMin: "Ø min", colRain: "Rain days" },
  "en-us": { head: (n) => `Climate in ${n}`, colMonth: "Month", colMax: "Ø max", colMin: "Ø min", colRain: "Rain days" },
  fr: { head: (n) => `Climat à ${n}`, colMonth: "Mois", colMax: "Ø max", colMin: "Ø min", colRain: "Jours de pluie" },
  es: { head: (n) => `Clima en ${n}`, colMonth: "Mes", colMax: "Ø máx", colMin: "Ø mín", colRain: "Días de lluvia" },
  it: { head: (n) => `Clima a ${n}`, colMonth: "Mese", colMax: "Ø max", colMin: "Ø min", colRain: "Giorni di pioggia" },
  nl: { head: (n) => `Klimaat in ${n}`, colMonth: "Maand", colMax: "Ø max", colMin: "Ø min", colRain: "Regendagen" },
  pt: { head: (n) => `Clima em ${n}`, colMonth: "Mês", colMax: "Ø máx", colMin: "Ø mín", colRain: "Dias de chuva" },
  sv: { head: (n) => `Klimat i ${n}`, colMonth: "Månad", colMax: "Ø max", colMin: "Ø min", colRain: "Regndagar" },
  nb: { head: (n) => `Klima i ${n}`, colMonth: "Måned", colMax: "Ø maks", colMin: "Ø min", colRain: "Regndager" },
  pl: { head: (n) => `Klimat: ${n}`, colMonth: "Miesiąc", colMax: "Ø maks.", colMin: "Ø min.", colRain: "Dni z deszczem" },
  ru: { head: (n) => `Климат: ${n}`, colMonth: "Месяц", colMax: "Ø макс", colMin: "Ø мин", colRain: "Дней с дождём" },
  el: { head: (n) => `Κλίμα: ${n}`, colMonth: "Μήνας", colMax: "Ø μέγ", colMin: "Ø ελάχ", colRain: "Ημέρες βροχής" },
  fi: { head: (n) => `Ilmasto: ${n}`, colMonth: "Kuukausi", colMax: "Ø ylin", colMin: "Ø alin", colRain: "Sadepäivät" },
  tr: { head: (n) => `İklim: ${n}`, colMonth: "Ay", colMax: "Ø en yük.", colMin: "Ø en düş.", colRain: "Yağmurlu gün" },
};

/** Localized labels + heading for the monthly-normals table — available in every locale. */
export function climateTableLabels(name: string, locale: Locale): ClimateLabels {
  const l = CLIMATE_LABELS[locale] ?? CLIMATE_LABELS.en;
  return { heading: l.head(name), colMonth: l.colMonth, colMax: l.colMax, colMin: l.colMin, colRain: l.colRain };
}

/** Free-text climate prose — native-language only (null elsewhere, so no foreign prose). */
export function climateProse(name: string, months: MonthClimate[], locale: Locale): ClimateProse {
  const T = NARRATIVE_TEMPLATES[locale] ?? NARRATIVE_TEMPLATES.en;
  const nowMonth = new Date().getUTCMonth();
  const m = months[nowMonth];
  const warm = months.reduce((a, b) => (b.tMax > a.tMax ? b : a));
  const cold = months.reduce((a, b) => (b.tMax < a.tMax ? b : a));
  const v = {
    c: name,
    mn: monthName(nowMonth, locale),
    tmax: Math.round(m.tMax), tmin: Math.round(m.tMin), rainDays: m.rainDays,
    warmMonth: monthName(warm.month, locale), warmMax: Math.round(warm.tMax),
    coolMonth: monthName(cold.month, locale), coolMax: Math.round(cold.tMax),
  };
  return { current: subN(T.climateCurrent, v), yearly: subN(T.climateYearly, v) };
}

// ---------------------------------------------------------------------------
// Quick-Facts labels — a compact, machine-extractable <dl> of stable place facts
// (country, coordinates, timezone, today's range, conditions). Answer engines and
// featured snippets read these key/value pairs directly. Localized in all 15 locales.
// ---------------------------------------------------------------------------

export interface QuickFactLabels { heading: string; country: string; coords: string; timezone: string; today: string; conditions: string }

const QUICK_FACTS: Record<Locale, QuickFactLabels> = {
  de: { heading: "Kurzfakten", country: "Land", coords: "Koordinaten", timezone: "Zeitzone", today: "Heute", conditions: "Wetterlage" },
  en: { heading: "Quick facts", country: "Country", coords: "Coordinates", timezone: "Time zone", today: "Today", conditions: "Conditions" },
  "en-us": { heading: "Quick facts", country: "Country", coords: "Coordinates", timezone: "Time zone", today: "Today", conditions: "Conditions" },
  fr: { heading: "En bref", country: "Pays", coords: "Coordonnées", timezone: "Fuseau horaire", today: "Aujourd'hui", conditions: "Conditions" },
  es: { heading: "Datos rápidos", country: "País", coords: "Coordenadas", timezone: "Zona horaria", today: "Hoy", conditions: "Condiciones" },
  it: { heading: "In breve", country: "Paese", coords: "Coordinate", timezone: "Fuso orario", today: "Oggi", conditions: "Condizioni" },
  nl: { heading: "Snelle feiten", country: "Land", coords: "Coördinaten", timezone: "Tijdzone", today: "Vandaag", conditions: "Omstandigheden" },
  pt: { heading: "Factos rápidos", country: "País", coords: "Coordenadas", timezone: "Fuso horário", today: "Hoje", conditions: "Condições" },
  sv: { heading: "Snabbfakta", country: "Land", coords: "Koordinater", timezone: "Tidszon", today: "Idag", conditions: "Förhållanden" },
  nb: { heading: "Kjappe fakta", country: "Land", coords: "Koordinater", timezone: "Tidssone", today: "I dag", conditions: "Forhold" },
  pl: { heading: "Szybkie fakty", country: "Kraj", coords: "Współrzędne", timezone: "Strefa czasowa", today: "Dziś", conditions: "Warunki" },
  ru: { heading: "Кратко", country: "Страна", coords: "Координаты", timezone: "Часовой пояс", today: "Сегодня", conditions: "Условия" },
  el: { heading: "Γρήγορα στοιχεία", country: "Χώρα", coords: "Συντεταγμένες", timezone: "Ζώνη ώρας", today: "Σήμερα", conditions: "Συνθήκες" },
  fi: { heading: "Pikatiedot", country: "Maa", coords: "Koordinaatit", timezone: "Aikavyöhyke", today: "Tänään", conditions: "Olosuhteet" },
  tr: { heading: "Kısa bilgiler", country: "Ülke", coords: "Koordinatlar", timezone: "Saat dilimi", today: "Bugün", conditions: "Koşullar" },
};

export function quickFactLabels(locale: Locale): QuickFactLabels {
  return QUICK_FACTS[locale] ?? QUICK_FACTS.en;
}

/** E-E-A-T data-provenance + editorial line for a city (localized, {c} → city name). */
export function dataSourceNote(name: string, locale: Locale): string {
  return (DATA_SOURCE_NOTE[locale] ?? DATA_SOURCE_NOTE.en).replace("{c}", name);
}
