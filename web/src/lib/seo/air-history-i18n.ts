// Strings for the historical air-quality analysis page (/air-quality-history/<country>/<city>).
// Kept as a self-contained module (EN + DE authored; other SEO languages fall back to English)
// so the feature is complete and shippable on its own; add a language by dropping a table below
// and listing it in AIR_HISTORY_TRANSLATED (which drives the reciprocal hreflang cluster).
import type { PageLang } from "./i18n-seo";
import { AIR_HISTORY_LOCALES } from "./air-history-locales";

type Dict = Record<string, string>;

const EN: Dict = {
  metaTitle: "{city} Air Quality History — Trends, Seasons & PM2.5",
  metaDesc: "Historical air quality for {city}, {country}: multi-year PM2.5 and pollutant trends, the cleanest and most polluted months, daily pollution rhythm, a year-by-year comparison and how the air measures up to WHO and EU limits.",
  h1: "Air Quality History for {city}, {country}",
  breadcrumb: "Air quality history",
  navMore: "Air quality history",
  unavailable: "Historical air-quality data for this location is being prepared. The reanalysis record does not yet cover it with enough depth to publish an analysis.",
  summaryTpl: "Over {years} years of reanalysis data, {city} averaged {pm25} µg/m³ of PM2.5 — {whoTimes}× the WHO annual guideline. The air is typically cleanest in {cleanest} and most polluted in {worst}.",
  periodTpl: "Based on {years} years of hourly reanalysis data ({first}–{last}).",

  hOverview: "The long-term picture",
  hSeason: "Cleanest & most polluted months",
  hYear: "Year-by-year comparison",
  hTrend: "PM2.5 trend",
  hCycle: "Pollution through the day",
  hGuide: "How it compares to WHO & EU limits",
  hCalendar: "Air-quality calendar",
  hCompare: "Compared with other cities",
  hMethod: "How this is calculated",

  lAnnualMean: "Long-run annual mean",
  lPm25: "PM2.5",
  lCleanest: "Cleanest month",
  lWorst: "Most polluted month",
  lPeakHours: "Worst time of day",
  lCleanHours: "Cleanest time of day",
  lWho: "WHO guideline",
  lEu: "EU limit",
  lEu2030: "EU 2030",
  lTimesWho: "× WHO guideline",
  lYtd: "year to date",
  lYear: "Year",
  lHour: "Hour",
  lAqiMean: "Avg US AQI",
  lSamples: "hours sampled",
  lDays: "days",

  trendImproving: "improving",
  trendWorsening: "worsening",
  trendSteady: "broadly steady",
  trendTpl: "PM2.5 is {dir}: {change} µg/m³ over {span} years ({pct}).",

  guideIntro: "Long-run annual means against the WHO 2021 air-quality guidelines and the EU limit values. Green means within the guideline; amber or red means above it.",
  guideWithin: "within guideline",
  guideAbove: "above guideline",
  guideNa: "no annual guideline",

  cycleIntro: "Average PM2.5 by hour of day across all years — the typical daily pollution rhythm (traffic peaks, night-time inversions).",
  calendarIntro: "Daily average US AQI over the last year — each cell is one day, coloured by air-quality band.",
  compareIntro: "Long-run PM2.5 annual mean versus nearby cities and world reference points.",
  compareThis: "this city",

  methodText: "Figures are computed from Open-Meteo's CAMS air-quality reanalysis — hourly concentrations aggregated into monthly, yearly and hour-of-day means. The European domain reaches back to 2013; other regions have a shorter record. WHO values are the 2021 Air Quality Guidelines (annual mean); EU values are the Ambient Air Quality Directive limit values.",
  source: "Source: Open-Meteo CAMS air-quality reanalysis · WHO 2021 Air Quality Guidelines · EU Ambient Air Quality Directive.",

  moreForWeather: "Weather forecast",
  moreForAir: "Live air quality",
  moreForPollen: "Pollen forecast",

  faqQ1: "Has the air quality in {city} improved?",
  faqQ2: "What is the most polluted month in {city}?",
  faqQ3: "How does {city} compare to WHO air-quality guidelines?",
};

const DE: Dict = {
  metaTitle: "{city} Luftqualität – Verlauf, Jahreszeiten & PM2,5",
  metaDesc: "Historische Luftqualität für {city}, {country}: mehrjährige PM2,5- und Schadstofftrends, sauberste und am stärksten belastete Monate, Tagesrhythmus der Belastung, Jahresvergleich und der Abgleich mit WHO- und EU-Grenzwerten.",
  h1: "Luftqualität im Verlauf für {city}, {country}",
  breadcrumb: "Luftqualitäts-Verlauf",
  navMore: "Luftqualitäts-Verlauf",
  unavailable: "Für diesen Ort werden historische Luftqualitätsdaten vorbereitet. Die Reanalyse deckt ihn noch nicht mit genügend Tiefe für eine Auswertung ab.",
  summaryTpl: "Über {years} Jahre Reanalyse-Daten lag {city} im Mittel bei {pm25} µg/m³ PM2,5 — das {whoTimes}-Fache des WHO-Jahresrichtwerts. Am saubersten ist die Luft typischerweise im {cleanest}, am stärksten belastet im {worst}.",
  periodTpl: "Basierend auf {years} Jahren stündlicher Reanalyse-Daten ({first}–{last}).",

  hOverview: "Das langfristige Bild",
  hSeason: "Sauberste & belastetste Monate",
  hYear: "Jahresvergleich",
  hTrend: "PM2,5-Trend",
  hCycle: "Belastung im Tagesverlauf",
  hGuide: "Abgleich mit WHO- & EU-Grenzwerten",
  hCalendar: "Luftqualitäts-Kalender",
  hCompare: "Im Vergleich zu anderen Städten",
  hMethod: "Wie das berechnet wird",

  lAnnualMean: "Langjähriges Jahresmittel",
  lPm25: "PM2,5",
  lCleanest: "Sauberster Monat",
  lWorst: "Belastetster Monat",
  lPeakHours: "Schlechteste Tageszeit",
  lCleanHours: "Sauberste Tageszeit",
  lWho: "WHO-Richtwert",
  lEu: "EU-Grenzwert",
  lEu2030: "EU 2030",
  lTimesWho: "× WHO-Richtwert",
  lYtd: "laufendes Jahr",
  lYear: "Jahr",
  lHour: "Stunde",
  lAqiMean: "Ø US-AQI",
  lSamples: "Stunden erfasst",
  lDays: "Tage",

  trendImproving: "sinkend",
  trendWorsening: "steigend",
  trendSteady: "weitgehend stabil",
  trendTpl: "PM2,5 ist {dir}: {change} µg/m³ über {span} Jahre ({pct}).",

  guideIntro: "Langjährige Jahresmittel im Abgleich mit den WHO-Luftgüteleitlinien 2021 und den EU-Grenzwerten. Grün heißt innerhalb des Richtwerts; Gelb oder Rot bedeutet darüber.",
  guideWithin: "innerhalb Richtwert",
  guideAbove: "über Richtwert",
  guideNa: "kein Jahresrichtwert",

  cycleIntro: "Durchschnittliches PM2,5 nach Tagesstunde über alle Jahre — der typische Tagesrhythmus der Belastung (Verkehrsspitzen, nächtliche Inversionen).",
  calendarIntro: "Täglicher Durchschnitts-US-AQI im letzten Jahr — jede Zelle ist ein Tag, eingefärbt nach Luftgüte-Stufe.",
  compareIntro: "Langjähriges PM2,5-Jahresmittel im Vergleich zu nahegelegenen Städten und weltweiten Referenzpunkten.",
  compareThis: "diese Stadt",

  methodText: "Die Werte werden aus der CAMS-Luftgüte-Reanalyse von Open-Meteo berechnet — stündliche Konzentrationen, aggregiert zu Monats-, Jahres- und Tagesstunden-Mitteln. Die europäische Domäne reicht bis 2013 zurück; andere Regionen haben einen kürzeren Zeitraum. WHO-Werte sind die Luftgüteleitlinien 2021 (Jahresmittel); EU-Werte sind die Grenzwerte der Luftqualitätsrichtlinie.",
  source: "Quelle: Open-Meteo CAMS-Luftgüte-Reanalyse · WHO-Luftgüteleitlinien 2021 · EU-Luftqualitätsrichtlinie.",

  moreForWeather: "Wettervorhersage",
  moreForAir: "Aktuelle Luftqualität",
  moreForPollen: "Pollenflug",

  faqQ1: "Hat sich die Luftqualität in {city} verbessert?",
  faqQ2: "Welcher Monat ist in {city} am stärksten belastet?",
  faqQ3: "Wie schneidet {city} gegenüber den WHO-Luftgütewerten ab?",
};

// DE is authored inline (style reference for the agent translations); the other 32 SEO
// languages are native translations merged from air-history-locales.ts (assembled via
// scratchpad/flood-i18n). Any key missing in a locale still falls back to English in aht().
const TABLES: Partial<Record<PageLang, Dict>> = { de: DE, ...AIR_HISTORY_LOCALES };

/** Languages with an authored translation → drives the reciprocal hreflang cluster (plus en).
 *  Untranslated SEO languages render the English copy and canonicalise back to the English URL,
 *  exactly like the app-view isViewTranslated gate, so 31 duplicate English pages never appear. */
export const AIR_HISTORY_TRANSLATED = new Set<PageLang>([
  "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "cs", "sk", "hu",
  "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et", "ca", "is", "tr", "ar",
  "fa", "ja", "zh", "ko", "vi",
]);
export const isAirHistoryTranslated = (lang: PageLang): boolean => lang === "en" || AIR_HISTORY_TRANSLATED.has(lang);

/** hreflang cluster for an air-quality-history path: English (+ x-default) plus each authored
 *  translation only — so untranslated languages, which canonicalise back to English, are never
 *  advertised as their own indexable URL (no duplicate-content sprawl across 33 languages). */
export function airHistoryLanguages(path: string, siteUrl: string): Record<string, string> {
  const langs: Record<string, string> = { "x-default": `${siteUrl}${path}`, en: `${siteUrl}${path}` };
  for (const l of AIR_HISTORY_TRANSLATED) langs[l] = `${siteUrl}/${l}${path}`;
  return langs;
}

/** Localised string with `{placeholder}` interpolation; English fallback for untranslated keys. */
export function aht(lang: PageLang, key: string, vars?: Record<string, string | number>): string {
  const raw = TABLES[lang]?.[key] ?? EN[key] ?? key;
  return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : raw;
}
