// Native translations for the historical air-quality analysis page. The English source of truth
// lives in air-history-i18n.ts; each locale below only needs the keys it translates (missing keys
// fall back to English). Placeholders in {braces} MUST be preserved verbatim. "PM2.5", "US AQI",
// "WHO", "EU", "µg/m³" and year/number tokens are technical and stay as-is (only spell the decimal
// separator per locale, e.g. PM2,5 in de/fr). Added a language here also enables its self-canonical
// /<lang>/ twin + reciprocal hreflang (see AIR_HISTORY_TRANSLATED).
import type { PageLang } from "./i18n-seo";
import { LOC_ROMANCE } from "./air-history-loc-romance";
import { LOC_GERMANIC } from "./air-history-loc-germanic";
import { LOC_SLAVIC } from "./air-history-loc-slavic";
import { LOC_OTHER } from "./air-history-loc-other";
import { LOC_CJK } from "./air-history-loc-cjk";
import { LOC_RTL } from "./air-history-loc-rtl";

type Dict = Record<string, string>;

const de: Dict = {
  metaTitle: "{city} Luftqualität – Verlauf, Jahreszeiten & PM2,5",
  metaDesc: "Historische Luftqualität für {city}, {country}: mehrjährige PM2,5- und Schadstofftrends, sauberste und am stärksten belastete Monate, Tagesrhythmus der Belastung, Jahresvergleich und der Abgleich mit WHO- und EU-Grenzwerten.",
  h1: "Luftqualität im Verlauf für {city}, {country}",
  breadcrumb: "Luftqualitäts-Verlauf",
  navMore: "Luftqualitäts-Verlauf",
  kicker: "Mehrjährige Luftqualitäts-Analyse",
  unavailable: "Für diesen Ort werden historische Luftqualitätsdaten vorbereitet. Die Reanalyse deckt ihn noch nicht mit genügend Tiefe für eine Auswertung ab.",
  summaryTpl: "Über {years} Jahre Reanalyse-Daten lag {city} im Mittel bei {pm25} µg/m³ PM2,5 — das {whoTimes}-Fache des WHO-Jahresrichtwerts. Am saubersten ist die Luft typischerweise im {cleanest}, am stärksten belastet im {worst}.",
  periodTpl: "Basierend auf {years} Jahren stündlicher Reanalyse-Daten ({first}–{last}).",
  coverageShort: "Die globale Reanalyse beginnt um 2022; europäische Städte reichen bis 2013 zurück.",
  lYearsData: "Jahre Daten",
  verdictGood: "Insgesamt saubere Luft",
  verdictFair: "Mäßige Luftqualität",
  verdictElevated: "Erhöhte Belastung",
  verdictHigh: "Hohe Belastung",
  trendFit: "Anpassung",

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

export const AIR_HISTORY_LOCALES: Partial<Record<PageLang, Dict>> = {
  de,
  ...(LOC_ROMANCE as Partial<Record<PageLang, Dict>>),
  ...(LOC_GERMANIC as Partial<Record<PageLang, Dict>>),
  ...(LOC_SLAVIC as Partial<Record<PageLang, Dict>>),
  ...(LOC_OTHER as Partial<Record<PageLang, Dict>>),
  ...(LOC_CJK as Partial<Record<PageLang, Dict>>),
  ...(LOC_RTL as Partial<Record<PageLang, Dict>>),
};
