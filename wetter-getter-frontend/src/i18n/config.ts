export const LOCALES = ["de", "en", "fr", "es", "it", "nl", "tr", "ru", "el", "en-us", "sv", "nb", "fi", "pl", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "de";

export function isLocale(x: string): x is Locale {
  return (LOCALES as readonly string[]).includes(x);
}

// Per-locale URL vocabulary for SEO-friendly city routes:
//   /de/wetter/deutschland/berlin
//   /en/weather/germany/berlin
//   /fr/meteo/allemagne/berlin
export const ROUTE: Record<Locale, { weather: string }> = {
  de: { weather: "wetter" },
  en: { weather: "weather" },
  fr: { weather: "meteo" },
  es: { weather: "tiempo" },
  it: { weather: "meteo" },
  nl: { weather: "weer" },
  tr: { weather: "hava-durumu" },
  ru: { weather: "pogoda" },
  el: { weather: "kairos" },
  "en-us": { weather: "weather" },
  sv: { weather: "vader" },
  nb: { weather: "vaer" },
  fi: { weather: "saa" },
  pl: { weather: "pogoda" },
  pt: { weather: "tempo" },
};

export const LOCALE_META: Record<Locale, { label: string; flag: string; htmlLang: string; ogLocale: string }> = {
  de: { label: "Deutsch", flag: "🇩🇪", htmlLang: "de", ogLocale: "de_DE" },
  en: { label: "English (UK)", flag: "🇬🇧", htmlLang: "en-GB", ogLocale: "en_GB" },
  fr: { label: "Français", flag: "🇫🇷", htmlLang: "fr", ogLocale: "fr_FR" },
  es: { label: "Español", flag: "🇪🇸", htmlLang: "es", ogLocale: "es_ES" },
  it: { label: "Italiano", flag: "🇮🇹", htmlLang: "it", ogLocale: "it_IT" },
  nl: { label: "Nederlands", flag: "🇳🇱", htmlLang: "nl", ogLocale: "nl_NL" },
  tr: { label: "Türkçe", flag: "🇹🇷", htmlLang: "tr", ogLocale: "tr_TR" },
  ru: { label: "Русский", flag: "🇷🇺", htmlLang: "ru", ogLocale: "ru_RU" },
  el: { label: "Ελληνικά", flag: "🇬🇷", htmlLang: "el", ogLocale: "el_GR" },
  "en-us": { label: "English (US)", flag: "🇺🇸", htmlLang: "en-US", ogLocale: "en_US" },
  sv: { label: "Svenska", flag: "🇸🇪", htmlLang: "sv", ogLocale: "sv_SE" },
  nb: { label: "Norsk", flag: "🇳🇴", htmlLang: "nb", ogLocale: "nb_NO" },
  fi: { label: "Suomi", flag: "🇫🇮", htmlLang: "fi", ogLocale: "fi_FI" },
  pl: { label: "Polski", flag: "🇵🇱", htmlLang: "pl", ogLocale: "pl_PL" },
  pt: { label: "Português", flag: "🇵🇹", htmlLang: "pt-PT", ogLocale: "pt_PT" },
};
