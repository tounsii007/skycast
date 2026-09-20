import type { PageLang } from "@/lib/seo/i18n-seo";
import { SEVERE_LOCALES } from "@/lib/seo/severe-locales-data";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

// SELF-CONTAINED i18n for the per-country severe-weather page (/severe-weather/<country>). Kept in
// its own module (not the shared i18n-seo-pages dictionary) so this localization can't collide with
// other sessions editing that large file — the view imports `severeStr` / `hasSevereLocale` only.
// English is authored inline (SEVERE_EN); native translations live in SEVERE_LOCALES and a language
// present there (with the full key set) becomes an indexable /<lang> twin. Placeholders
// ({country}, {n}) are kept verbatim.

export const SEVERE_EN: Record<string, string> = {
  metaTitle: "{country} Weather Warnings — Active Official Alerts",
  metaDesc: "Live official weather warnings for {country}: current storm, wind, rain, snow, heat and cold alerts from the national EUMETNET/Meteoalarm service, updated continuously.",
  crumbHome: "Home",
  crumb: "Weather warnings",
  h1: "{country} Weather Warnings",
  summaryActive: "There are currently {n} active official weather warnings for {country}. Alerts are issued by the national EUMETNET/Meteoalarm service and updated continuously.",
  summaryNone: "There are no active official weather warnings for {country} right now. This page tracks the national EUMETNET/Meteoalarm service and updates within minutes when a new storm, wind, rain, snow, heat or cold alert is issued.",
  sevWarning: "Warning",
  sevWatch: "Watch",
  sevAdvisory: "Advisory",
  noneTitle: "No active warnings",
  noneBody: "No official weather warnings are in force for {country} at the moment. Check back during unsettled weather — this page refreshes continuously from the national EUMETNET/Meteoalarm feed.",
  more: "More for {country}",
  linkWeather: "{country} weather",
  linkExtremes: "Current extremes",
  linkGlobal: "Global severe weather",
  faqQ1: "Are there any weather warnings in {country} right now?",
    faqA1: "Yes — there are {n} active official warnings for {country} right now. They come from the national meteorological service through EUMETNET's Meteoalarm feed, and this page mirrors that feed rather than issuing warnings of its own. Each entry below carries its severity level, the region it covers and the window it runs for.",
    faqA1none: "No — there are no active official warnings for {country} right now. This page mirrors the national meteorological service through EUMETNET's Meteoalarm and updates within minutes of a new storm, wind, rain, snow, heat or cold alert being issued, so an empty list here means an empty list at the source.",
  faqQ2: "Who issues official weather warnings for {country}?",
  faqA2: "Official warnings for {country} are published through EUMETNET's Meteoalarm — the coordinated European system fed by each country's national meteorological service. This page mirrors that feed.",
  faqQ3: "What do the warning levels mean?",
  faqA3: "Warnings escalate from advisory (yellow — be aware) to watch (orange — be prepared) to warning (red — take action). Colours follow the Meteoalarm standard.",
};

// Native translations live in the generated severe-locales-data.ts (filled by the localization
// pass); empty for a language = fall back to English + canonicalise onto the English URL.
export { SEVERE_LOCALES };

/** The set of languages with a full native severe-weather dictionary → real indexable /<lang> twins. */
export function hasSevereLocale(lang: string): boolean {
  return lang in SEVERE_LOCALES;
}

/** Localize a severe-weather key into `lang` (English fallback), with {placeholder} substitution. */
export function severeStr(lang: string, key: string, vars?: Record<string, string | number>): string {
  const dict = SEVERE_LOCALES[lang as PageLang] ?? SEVERE_EN;
  let s = dict[key] ?? SEVERE_EN[key] ?? "";
  if (vars && lang === "fr") s = frInterpolate(s, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  return maybeClampTitle(key, s, entityOf(vars));
}
