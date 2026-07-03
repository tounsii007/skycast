import { LOCALES, type Locale } from "./config";

// Which UI languages to surface first for a visitor in a given country: the country's own
// language, then the languages of neighbouring / regionally-relevant countries, then the rest.
// Only locales the app actually ships are listed; `orderedLocales` appends everything else in
// the default order so the dropdown is always complete. Keys are ISO-3166 alpha-2.
const COUNTRY_LOCALES: Record<string, Locale[]> = {
  // German-speaking + neighbours
  DE: ["de", "en", "fr", "nl", "pl", "it"],
  AT: ["de", "en", "it"],
  CH: ["de", "fr", "it", "en"],
  LI: ["de", "en"],
  // France + neighbours
  FR: ["fr", "en", "de", "it", "es", "nl"],
  BE: ["nl", "fr", "de", "en"],
  LU: ["fr", "de", "en"],
  MC: ["fr", "en", "it"],
  // Maghreb / francophone North Africa → French first, English second
  TN: ["fr", "en", "it", "de"],
  MA: ["fr", "en", "es", "de"],
  DZ: ["fr", "en", "es"],
  MR: ["fr", "en"],
  // English-speaking
  US: ["en-us", "en", "es", "fr"],
  GB: ["en", "fr", "de", "es"],
  IE: ["en", "fr"],
  CA: ["en", "fr", "en-us"],
  AU: ["en", "en-us"],
  NZ: ["en", "en-us"],
  // Iberia / Lusophone
  ES: ["es", "en", "pt", "fr", "it"],
  PT: ["pt", "en", "es", "fr"],
  BR: ["pt", "en", "es"],
  // Italy
  IT: ["it", "en", "fr", "de"],
  // Low Countries
  NL: ["nl", "en", "de", "fr"],
  // Turkey
  TR: ["tr", "en", "de", "ru"],
  // Slavic / East
  RU: ["ru", "en"],
  BY: ["ru", "en"],
  KZ: ["ru", "en"],
  UA: ["ru", "en", "pl"],
  PL: ["pl", "en", "de", "ru"],
  // Greece / Cyprus
  GR: ["el", "en"],
  CY: ["el", "en"],
  // Nordics
  SE: ["sv", "en", "nb", "fi"],
  NO: ["nb", "en", "sv"],
  DK: ["en", "nb", "sv", "de"],
  FI: ["fi", "sv", "en", "ru"],
  IS: ["en", "nb"],
};

/** The full locale list, ordered for a visitor in `cc`: the country's languages first, then
 *  every remaining locale in the default order. Deduplicated; always contains all locales. */
export function orderedLocales(cc?: string | null): Locale[] {
  const pref = (cc && COUNTRY_LOCALES[cc.toUpperCase()]) || [];
  const seen = new Set<Locale>();
  const out: Locale[] = [];
  for (const l of [...pref, ...LOCALES]) {
    if ((LOCALES as readonly string[]).includes(l) && !seen.has(l)) { seen.add(l); out.push(l); }
  }
  return out;
}

/** The single best UI language for a visitor in `cc` (for first-visit auto-selection). Null when
 *  the country isn't mapped — the caller then keeps the current/default locale. */
export function localeForCountry(cc?: string | null): Locale | null {
  const pref = cc && COUNTRY_LOCALES[cc.toUpperCase()];
  return pref && pref.length ? pref[0] : null;
}
