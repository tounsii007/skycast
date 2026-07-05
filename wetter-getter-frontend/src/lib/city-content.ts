import "server-only";
import type { ForecastResponse } from "./types";
import type { Locale } from "@/i18n/config";
import { codeToLabel } from "./weather";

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

// Locales that have a hand-written NATIVE narrative. For every other locale we return
// null so the page renders NO prose in the wrong language (the localized data tables,
// FAQ and metadata still cover the page) — correct-language-thin beats full-but-foreign.
const NATIVE_PROSE: ReadonlySet<Locale> = new Set(["de", "en", "fr"] as Locale[]);

export function forecastNarrative(name: string, f: ForecastResponse, locale: Locale): Narrative | null {
  if (!NATIVE_PROSE.has(locale)) return null;
  const today = f.daily[0];
  const cond = codeToLabel(today.weatherCode, locale, true).toLowerCase();
  const max = Math.round(today.tempMax);
  const min = Math.round(today.tempMin);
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
  const delta = week2 - week1;

  if (locale === "en") {
    const p1 =
      `Today in ${name} the weather is ${cond}, with highs around ${max}°C and lows near ${min}°C.` +
      (rain >= 30 ? ` The chance of precipitation reaches ${rain}%.` : ` Precipitation is unlikely (${rain}%).`) +
      (wind >= 30 ? ` Wind picks up to ${wind} km/h.` : "") +
      (uv >= 8 ? ` UV levels are very high (index ${uv}) — sun protection is advisable.` : "") +
      (snowLine != null ? ` Snow is expected; the snow line sits at roughly ${snowLine} m.` : "");
    const p2 =
      `Over the next ${days.length} days, ${dayName(warmest.date, locale)} looks warmest at around ${Math.round(warmest.tempMax)}°C, ` +
      `while ${dayName(coolest.date, locale)} stays coolest at about ${Math.round(coolest.tempMax)}°C. ` +
      (rainDays > 0
        ? `Rain is likely on ${rainDays} of ${days.length} days.`
        : `No day currently shows a high rain risk.`) +
      (Math.abs(delta) >= 2
        ? delta > 0
          ? ` The trend points to warmer weather in the second week (+${Math.round(delta)}°C).`
          : ` The trend points to cooler weather in the second week (${Math.round(delta)}°C).`
        : ` Temperatures stay fairly steady across both weeks.`);
    return { heading: `What will the weather be like in ${name}?`, paragraphs: [p1, p2] };
  }

  if (locale === "fr") {
    const p1 =
      `Aujourd'hui à ${name}, le temps est ${cond}, avec des maximales autour de ${max}°C et des minimales proches de ${min}°C.` +
      (rain >= 30 ? ` La probabilité de précipitations atteint ${rain} %.` : ` Les précipitations sont peu probables (${rain} %).`) +
      (wind >= 30 ? ` Le vent se renforce jusqu'à ${wind} km/h.` : "") +
      (uv >= 8 ? ` L'indice UV est très élevé (${uv}) — protection solaire recommandée.` : "") +
      (snowLine != null ? ` De la neige est attendue ; la limite pluie-neige se situe vers ${snowLine} m.` : "");
    const p2 =
      `Sur les ${days.length} prochains jours, ${dayName(warmest.date, locale)} sera la journée la plus chaude avec environ ${Math.round(warmest.tempMax)}°C, ` +
      `tandis que ${dayName(coolest.date, locale)} restera la plus fraîche avec près de ${Math.round(coolest.tempMax)}°C. ` +
      (rainDays > 0
        ? `De la pluie est probable ${rainDays} jours sur ${days.length}.`
        : `Aucune journée ne présente actuellement un fort risque de pluie.`) +
      (Math.abs(delta) >= 2
        ? delta > 0
          ? ` La tendance est au réchauffement en deuxième semaine (+${Math.round(delta)}°C).`
          : ` La tendance est au rafraîchissement en deuxième semaine (${Math.round(delta)}°C).`
        : ` Les températures restent stables sur les deux semaines.`);
    return { heading: `Quel temps fera-t-il à ${name} ?`, paragraphs: [p1, p2] };
  }

  const p1 =
    `Heute ist es in ${name} ${cond} bei Höchstwerten um ${max}°C und Tiefstwerten nahe ${min}°C.` +
    (rain >= 30 ? ` Die Regenwahrscheinlichkeit erreicht ${rain}%.` : ` Niederschlag ist unwahrscheinlich (${rain}%).`) +
    (wind >= 30 ? ` Der Wind frischt auf bis zu ${wind} km/h auf.` : "") +
    (uv >= 8 ? ` Die UV-Belastung ist sehr hoch (Index ${uv}) — Sonnenschutz ist ratsam.` : "") +
    (snowLine != null ? ` Es wird Schnee erwartet — die Schneefallgrenze liegt bei etwa ${snowLine} m.` : "");
  const p2 =
    `In den kommenden ${days.length} Tagen wird der ${dayName(warmest.date, locale)} mit rund ${Math.round(warmest.tempMax)}°C der wärmste Tag, ` +
    `der ${dayName(coolest.date, locale)} bleibt mit etwa ${Math.round(coolest.tempMax)}°C am kühlsten. ` +
    (rainDays > 0
      ? `An ${rainDays} von ${days.length} Tagen ist Regen wahrscheinlich.`
      : `Aktuell zeigt kein Tag ein hohes Regenrisiko.`) +
    (Math.abs(delta) >= 2
      ? delta > 0
        ? ` Der Trend zeigt in der zweiten Woche nach oben (+${Math.round(delta)}°C).`
        : ` Der Trend zeigt in der zweiten Woche nach unten (${Math.round(delta)}°C).`
      : ` Die Temperaturen bleiben über beide Wochen weitgehend stabil.`);
  return { heading: `Wie wird das Wetter in ${name}?`, paragraphs: [p1, p2] };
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
      `https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
      `&start_date=${fmt(start)}&end_date=${fmt(end)}` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, { signal: ctrl.signal, next: { revalidate: 2592000 } });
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
export function climateProse(name: string, months: MonthClimate[], locale: Locale): ClimateProse | null {
  if (!NATIVE_PROSE.has(locale)) return null;
  const nowMonth = new Date().getUTCMonth();
  const m = months[nowMonth];
  const mn = monthName(nowMonth, locale);
  const warm = months.reduce((a, b) => (b.tMax > a.tMax ? b : a));
  const cold = months.reduce((a, b) => (b.tMax < a.tMax ? b : a));
  if (locale === "en") return {
    current: `In ${mn}, ${name} typically sees daytime temperatures around ${Math.round(m.tMax)}°C and nights near ${Math.round(m.tMin)}°C, with rain on about ${m.rainDays} days (measured over the last 12 months).`,
    yearly: `The warmest month of the year is ${monthName(warm.month, locale)} (Ø ${Math.round(warm.tMax)}°C), the coolest is ${monthName(cold.month, locale)} (Ø ${Math.round(cold.tMax)}°C).`,
  };
  if (locale === "fr") return {
    current: `En ${mn}, ${name} connaît généralement des températures diurnes autour de ${Math.round(m.tMax)}°C et des nuits proches de ${Math.round(m.tMin)}°C, avec de la pluie environ ${m.rainDays} jours (mesuré sur les 12 derniers mois).`,
    yearly: `Le mois le plus chaud de l'année est ${monthName(warm.month, locale)} (Ø ${Math.round(warm.tMax)}°C), le plus frais est ${monthName(cold.month, locale)} (Ø ${Math.round(cold.tMax)}°C).`,
  };
  return {
    current: `Im ${mn} liegen die Tagestemperaturen in ${name} typischerweise um ${Math.round(m.tMax)}°C, nachts um ${Math.round(m.tMin)}°C — an etwa ${m.rainDays} Tagen fällt Regen (gemessen über die letzten 12 Monate).`,
    yearly: `Der wärmste Monat des Jahres ist der ${monthName(warm.month, locale)} (Ø ${Math.round(warm.tMax)}°C), am kühlsten bleibt der ${monthName(cold.month, locale)} (Ø ${Math.round(cold.tMax)}°C).`,
  };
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
