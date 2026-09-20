import type { PageLang } from "@/lib/seo/i18n-seo";
import { HISTORY_LOCALES } from "@/lib/seo/history-locales-data";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

// SELF-CONTAINED i18n for the weather-history views (/weather-history/<city> year+recent recap AND
// /weather-history/<city>/<date> single day). Kept in its own module (not the shared
// i18n-seo-pages dictionary) so this localization can't collide with concurrent edits there — the
// views import `histStr` / `hasHistoryLocale` only. English is authored inline (HISTORY_EN); native
// translations live in the generated history-locales-data.ts. Date/month strings and numbers are
// localized in the view via Intl(BCP47) and passed in as {placeholders}; templates stay neutral.

export const HISTORY_EN: Record<string, string> = {
  // ── year + recent recap view ──
  metaTitle: "{city} Weather History — Past 12 Months & Records",
  metaDesc: "Historical weather for {city}, {country}: month-by-month average highs, lows and rainfall over the past year, the warmest, coldest and wettest days of that year, plus a day-by-day recap of the last three weeks.",
  home: "Home",
  crumb: "History",
  h1: "{city} Weather History — Past 12 Months",
  fallbackH1: "{city} Weather History",
  fallbackBody: "Weather history is temporarily unavailable. Please refresh in a moment.",
  yearSummary: "Over the past 12 months in {city}, {country}, daily highs averaged {avgMax} °C and lows {avgMin} °C, with about {precip} mm of rain in total. The hottest day reached {hotV} °C ({hotD}) and the coldest fell to {coldV} °C ({coldD}).",
  recentSummary: "In the last {n} days the average temperature was {mean} °C with {precip} mm of rain, and the trend has been {trend}.",
  trendWarming: "warming",
  trendCooling: "cooling",
  trendSteady: "steady",
  monthlyHigh: "Average high by month — past 12 months",
  monthByMonth: "Month by month in {city}",
  thMonth: "Month",
  thHigh: "Avg high",
  thLow: "Avg low",
  thRain: "Rainfall",
  extremesTitle: "Extremes of the past year",
  extremesHint: "Open a record day for its full recap.",
  recHottest: "Hottest day",
  recColdest: "Coldest day",
  recWettest: "Wettest day",
  recWarmest: "Warmest day",
  recWindiest: "Windiest day",
  last3wTitle: "Last 3 weeks — daily high",
  notableTitle: "Notable days (last 3 weeks)",
  moreTitle: "More for {city}",
  moreBody: "This page shows the weather that actually happened. For long-term month-by-month averages and all-time records over decades, open the climate page.",
  linkForecast: "Weather forecast",
  linkClimate: "Climate & all-time records →",
  faqYearQ: "What has the weather been like in {city} over the past year?",
  faqRecentQ: "What has the weather been like in {city} recently?",
  faqExtremesQ: "What were the temperature extremes in {city} this year?",
  faqExtremesA: "The hottest day hit {hotV} °C on {hotD}, and the coldest dropped to {coldV} °C on {coldD}. Over the year the wettest single day brought {wetV} mm of rain.",
  faqClimateQ: "Where can I find the long-term climate averages for {city}?",
  faqClimateA: "This page shows what the weather actually was — month by month over the past year and day by day over the last three weeks. For the long-term picture — 10-year monthly normals and all-time records — see the climate page for {city}, built from ERA5 reanalysis.",
  // ── single-date view ──
  dateMetaTitle: "Weather in {city} on {date}",
  dateMetaDesc: "The weather in {city}, {country} on {date}: the recorded high, low, rainfall and wind for that day, from ERA5 reanalysis.",
  dateLead: "On {date}, {city}, {country} recorded a high of {max} °C and a low of {min} °C{cond}. About {precip} mm of precipitation fell{wind}.",
  dateLeadCond: " with {condition}",
  dateLeadWind: ", and winds reached up to {w} km/h",
  dateNoteTooRecent: "That date is within the last few days — the reanalysis archive doesn't cover it yet. See the recent day-by-day recap on the {city} weather history page.",
  dateNoteMissing: "The archived weather for {city} on {date} isn't available right now. See the full {city} weather history.",
  dateBackLink: "{city} weather history →",
  dateHigh: "High",
  dateLow: "Low",
  dateRain: "Rainfall",
  dateWind: "Max wind",
  dateAround: "The days around {date}",
  dateMoreTitle: "More weather history for {city}",
  dateLink12mo: "Past 12 months & recent weeks →",
  dateLinkClimate: "Climate & all-time records",
  dateLinkForecast: "Current forecast",
  dateFaqQ1: "What was the weather in {city} on {date}?",
    dateFaqA1: "On {date}, {city} reached a high of {max} °C and dropped to {min} °C, a swing of {swing} degrees between the warmest and coldest part of the day. The figures come from reanalysis of that day's observations rather than a forecast, so they are what actually happened rather than what was expected.",
    dateFaqQ2: "Did it rain in {city} on {date}?",
    dateFaqA2: "{precip} mm of precipitation fell in {city} on {date}, with wind averaging {wind} km/h. A daily total under 1 mm usually means a passing shower rather than a wet day; above 10 mm is enough to change plans. The month-by-month view linked below puts the day in the context of its season.",
  dateFaqQ3: "Where can I see more weather history for {city}?",
  dateFaqA3: "The {city} weather history page has the past 12 months month by month plus the last three weeks day by day; the climate page has 10-year averages and all-time records.",
};

export { HISTORY_LOCALES };

/** Languages with a full native weather-history dictionary → real indexable /<lang> twins. */
export function hasHistoryLocale(lang: string): boolean {
  return lang in HISTORY_LOCALES;
}

/** Localize a weather-history key into `lang` (English fallback), with {placeholder} substitution. */
export function histStr(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = HISTORY_LOCALES[lang as PageLang] ?? HISTORY_EN;
  let s = dict[key] ?? HISTORY_EN[key] ?? "";
  if (vars && lang === "fr") s = frInterpolate(s, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  return maybeClampTitle(key, s, entityOf(vars));
}
