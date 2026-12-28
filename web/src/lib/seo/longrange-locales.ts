import type { PageLang } from "@/lib/seo/i18n-seo";
import { LONGRANGE_LOCALES } from "@/lib/seo/longrange-locales-data";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

// SELF-CONTAINED i18n for the per-city long-range page (/long-range-forecast/<city>). Own module
// (not the shared i18n-seo-pages dictionary) so it can't collide with concurrent edits — the view
// imports `lrStr` / `hasLongRangeLocale` only. English authored inline (LONGRANGE_EN); native
// translations in the generated longrange-locales-data.ts. Dates/week-ranges/numbers are localized
// in the view via Intl(BCP47)/fmtNum and passed in as {placeholders}; templates stay neutral.

export const LONGRANGE_EN: Record<string, string> = {
  metaTitle: "{city} Long-Range Weather Forecast — Next 6 Weeks",
  metaDesc: "Long-range weather outlook for {city}, {country}: a detailed 16-day forecast plus the typical conditions expected for weeks 3–6, from ERA5 climatology.",
  home: "Home",
  crumb: "Long-range forecast",
  h1: "{city} Long-Range Weather Forecast — Next 6 Weeks",
  fallbackH1: "{city} Long-Range Weather Forecast",
  fallbackBody: "The long-range outlook is temporarily unavailable. Please refresh in a moment.",
  summaryBase: "The {days}-day forecast for {city}, {country} runs through {forecastTo}.",
  summaryOutlook: "Beyond that, into {outlookTo}, conditions typically average around {mean} °C for the season — shown below as a climatological outlook, not a day-by-day forecast.",
  summaryNoOutlook: "A climatological outlook for the following weeks appears once seasonal normals are available.",
  forecastHigh: "{days}-day forecast — daily high",
  dayByDay: "Day by day",
  thDay: "Day",
  thConditions: "Conditions",
  thHigh: "High",
  thLow: "Low",
  thRain: "Rain",
  outlookTitle: "Weeks 3–6 outlook — typical for the season",
  outlookNote: "Beyond the reliable forecast horizon, this is the climatological normal for {city} — what the weather is typically like in that period (ERA5 1991–2020), not a day-by-day forecast.",
  outlookRain: "~{mm} mm rain",
  moreTitle: "More for {city}",
  linkForecast: "Current forecast",
  linkClimate: "Climate & averages",
  linkHistory: "Weather history",
  faqQ1: "What is the long-range forecast for {city}?",
    faqA1: "The detailed forecast for {city} runs day by day through {forecastTo}, which is as far as numerical models stay genuinely predictive. Beyond that the page switches to the climatological normal for the date — what the season typically brings — because a day-by-day forecast four weeks out would be a guess dressed as a number.",
  faqQ2: "How far ahead is the {city} forecast reliable?",
  faqA2: "Numerical models are genuinely predictive to about 14–16 days. This page shows that detailed forecast first; for weeks 3–6 it shows the climatological normal (what's typical for the date) from ERA5 — a guide, not a precise forecast.",
  faqQ3: "What weather is typical in {city} over the next month?",
  faqA3: "Over the outlook weeks, {city} typically averages about {mean} °C. See the per-week breakdown above for the seasonal norm and typical rainfall.",
};

export { LONGRANGE_LOCALES };

export function hasLongRangeLocale(lang: string): boolean {
  return lang in LONGRANGE_LOCALES;
}

export function lrStr(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = LONGRANGE_LOCALES[lang as PageLang] ?? LONGRANGE_EN;
  let s = dict[key] ?? LONGRANGE_EN[key] ?? "";
  if (vars && lang === "fr") s = frInterpolate(s, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  return maybeClampTitle(key, s, entityOf(vars));
}
