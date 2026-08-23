// One locale's COMPLETE region-name table — the country half of the i18n seed.
//
// WHY. `localizedCountry()` resolves through `Intl.DisplayNames`, and that is not a pure
// function of (cc, locale): it is only as good as the CLDR the RUNTIME carries. Two ways it
// diverges between Node and the browser, both measured on 2026-08-23:
//
//   1. Different CLDR releases spell four codes differently — FK, HK, MO, PS, in every one of
//      the 34 languages. That one is closed by pinning (lib/region-names.ts), because the set
//      is tiny and stable.
//   2. A browser can carry no data for a language AT ALL. Electron 42 has neither region names
//      nor collation for Icelandic (`Intl.DisplayNames.supportedLocalesOf(["is"])` → []), so it
//      answered /is/ pages in English for all 255 codes while the server answered in Icelandic.
//      Pinning cannot close that — the gap is the whole table, not four rows of it.
//
// So the server stops asking the client to recompute what it already knows and SENDS the table
// instead, the same way it already sends the UI dictionary (components/i18n/I18nSeed). The
// client then renders the identical string by construction, on any browser, for any language.
//
// COST, measured: 5.2 KB raw / 2.5 KB gzipped for German; 8.1 KB / 3.0 KB for Greek, the worst
// case. The page it rides on already carries 88.7 KB of inline dictionary (42.7 KB `en` + 46.1
// KB for the route language), so this is +5.9% of a payload that is already there, and under
// 2% of the gzipped document. It is emitted ONLY for a non-English route language: English
// needs no seed, since every browser ships English region data and the four divergent codes are
// pinned.
import { localizedCountry } from "./place-i18n";

/** Every 2-letter code ICU might answer for — the table is filtered to the ones it knows. */
const ALL_CODES: string[] = (() => {
  const out: string[] = [];
  for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) out.push(String.fromCharCode(a) + String.fromCharCode(b));
  return out;
})();

// Codes CLDR names but that are not places anyone can have weather in. ZZ is the one that
// matters: it resolves to the literal placeholder "Unknown Region" / "Unbekannte Region", so
// seeding it would ship a string that reads like a country and is not one (seo/country.ts
// already sidesteps it for the same reason, via fallback:"code"). XA/XB are the pseudo-locales
// used for i18n testing; EU/EZ/UN/QO are groupings, not countries. Deprecated ALIASES (AN, BU,
// DD, ZR…) stay: they name real places and a legacy code can still reach a render.
const NOT_A_COUNTRY = new Set(["ZZ", "XA", "XB", "EU", "EZ", "UN", "QO"]);

export type RegionDict = Record<string, string>;

// Built once per locale per process. The server renders the same language on thousands of
// pages, and this is ~280 Intl lookups.
const cache = new Map<string, RegionDict>();

/**
 * cc → country name in `locale`, for every region code this runtime can name.
 *
 * Deliberately built THROUGH `localizedCountry` rather than straight off `Intl.DisplayNames`:
 * that is the function the components call, so the pins and the fallback order are already
 * baked into what gets seeded. The seed is then by definition what the server rendered.
 */
export function regionDict(locale: string): RegionDict {
  const hit = cache.get(locale);
  if (hit) return hit;
  const out: RegionDict = {};
  for (const cc of ALL_CODES) {
    if (NOT_A_COUNTRY.has(cc)) continue;
    // The empty fallback means "no name in any table" comes back as "" and is skipped, so an
    // unassigned code never enters the seed as its own code.
    const name = localizedCountry(cc, locale, "");
    if (name && name !== cc) out[cc] = name;
  }
  cache.set(locale, out);
  return out;
}
