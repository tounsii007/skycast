// Localized copy for the shared <NearbyCityLink> onward-link block (used by the beach /
// ski / best-time / event verticals). Same {key → template} pattern as the other vertical
// i18n modules. EN + DE inline; the rest merge in from nearby-locales.ts (generated).
import { EXTRA_LOCALES } from "./nearby-locales";
import { frInterpolate } from "./fr-liaison";

const BASE: Record<string, Record<string, string>> = {
  en: { heading: "Nearby weather", aria: "Nearby city weather", cityWeather: "{city} weather", allCities: "All {country} cities" },
  de: { heading: "Wetter in der Nähe", aria: "Wetter in der Nähe", cityWeather: "Wetter in {city}", allCities: "Alle Städte in {country}" },
};

const T: Record<string, Record<string, string>> = { ...BASE, ...EXTRA_LOCALES };

export function hasNearbyLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(T, lang);
}

const sub = (t: string, v: Record<string, string | number>) => (t ?? "").replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export function nearbyStrings(lang: string) {
  const M = T[hasNearbyLocale(lang) ? lang : "en"];
  const EN = T.en;
  return (key: string, vars?: Record<string, string | number>): string => {
    const tpl = M[key] ?? EN[key] ?? key;
    if (!vars) return tpl;
    return lang === "fr" ? frInterpolate(tpl, vars, false) : sub(tpl, vars);
  };
}
