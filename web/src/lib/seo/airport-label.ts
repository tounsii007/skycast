import type { Airport } from "./airports";
import { canonicalEnglishName, localizedCity, localizedRegion } from "@/lib/place-i18n";
import type { PageLang } from "./i18n-seo";
import { parenthesize } from "./place-disambiguation";

// ── The name itself ──────────────────────────────────────────────────────────────────────────
//
// The genus word was never the problem: `apKindStr` has said "Flughafen", "Aeropuerto", "空港" in
// 34 languages all along. What sat untranslated inside it was the NAME — a German page read
// "Flughafen Munich", an Italian one "Aeroporto di Vienna" for the airport in Austria.
//
// The `n` field carries the bare name without a genus word ("Munich", not "Munich Airport"), so
// the fix is not a translation job over 8,601 names but a lookup: 56 % of them are a single word
// and a good part of that is simply the city. That lookup exists, and since the country guard it
// can be trusted with "Milan, Tennessee" and "Moscow, Idaho".
//
// TWO of the three possible paths are used, and the third is deliberately dropped:
//
//   WHOLE NAME   "Munich" → München / Monaco di Baviera. Trivially right when it matches.
//   PREFIX       "Athens Eleftherios Venizelos" → "Athen Eleftherios Venizelos", longest first
//                so "Mexico City Benito Juárez" cannot degrade to "Mexiko City Benito Juárez".
//   SUFFIX       measured and REJECTED. Of 14 hits, 11 were wrong: "Minsk 1" → "Minsk Al Qusais 1",
//                "Pullman-Moscow" → "Pullman-Moskau" (Idaho), "West Sale" → "West Salé"
//                (Morocco), "Figari Sud-Corse" → "Figari Sud-Korsika". The three correct ones —
//                Prague, Rotterdam The Hague, Managua — do not buy eleven wrong headings.
//
// The separator is preserved EXACTLY, never rebuilt. An early version joined with a single
// space and turned "Florence, Peretola" into "Florenz Peretola" and "Whitehorse / Erik Nielsen"
// into "Whitehorse Erik Nielsen" — translating a name is not licence to edit its punctuation.
const NAME_SEP = /([\s–—/,-]+)/;

// The lookup answers a looser question than this one does. It will match a name through ANY of
// its spellings and through a diacritic fold, which is right for a city page — the place is the
// place, however the source spelled it. For an airport name it produced four kinds of wrong:
//
//   Madera (California)          → "Madeira"        es "Madera" is Madeira, so it matched
//   Maurice Bishop (Grenada)     → "Mauritius Bishop"  fr "Maurice" is Mauritius
//   Beja (Portugal)              → "Béja"           the fold reached Tunisia's Béja
//   Guemar–مطار قمار بالوادي     → "Guemar"         the fold ate the Arabic half of the name
//
// and a long tail that renamed nothing but re-transliterated: Aligarh → Alīgarh, San José → San
// Jose, Chişinău → Chisinau. None of that is localisation; the airport register is English, so a
// match on a NON-English spelling is a coincidence, not a translation.
//
// canonicalEnglishName is the exact test for that, because it returns undefined precisely when
// the entry's English name IS the input. It costs three real translations — "Milano Linate"
// (register spelling, en "Milan"), "Kraków John Paul II" (en "Cracow") and "İstanbul" (dotted İ)
// keep their register form. Three names against four wrong ones and the re-transliterations.
function translatable(name: string): boolean {
  return canonicalEnglishName(name) === undefined;
}

/**
 * The airport's name with the city part in the reader's language, or unchanged when nothing in
 * it is a city we have curated. Never invents, never reorders, never touches punctuation.
 */
export function localizedAirportName(name: string, lang: PageLang, cc: string): string {
  if (translatable(name)) {
    const whole = localizedCity(name, lang, cc);
    if (whole !== name) return whole;
  }
  // parts alternate text, separator, text, … — an even index is text.
  const parts = name.split(NAME_SEP);
  for (let end = parts.length - 2; end >= 1; end -= 2) {
    const head = parts.slice(0, end).join("");
    if (!translatable(head)) continue;
    const out = localizedCity(head, lang, cc);
    if (out !== head) return out + parts.slice(end).join("");
  }
  return name;
}

// ── Same-name airports: say WHICH one this is ────────────────────────────────────────────────
//
// Two "Austin" in the US (Nevada and Minnesota), two "Brookings" (South Dakota and Oregon), two
// "Charlottetown" in Canada — 54 names shared by 115 pages, each name correct on its own and
// useless next to its twin. The user's question was whether every airport shows its FULL name;
// a heading that reads the same on two pages is the plain answer that it does not.
//
// This mirrors cityLabelWithRegion, deliberately: same shape, same restraint, same translation
// table. Two things are different, and both make it simpler.
//
//  • The DECISION lives in the data. Only 80 of 8,601 rows carry `r`, and they carry it only
//    where a label actually separates twins — so this function never re-derives ambiguity, it
//    just renders what was decided. The cities need AMBIGUOUS_SLUGS at runtime because a slug
//    collision is a property of the whole corpus; an airport's is a property of its row.
//  • Where the KIND already changes the noun — "Militärflugplatz Fallon" against "Flughafen
//    Fallon" — the row gets no label at all, because the heading has already distinguished them
//    and a parenthesis would only repeat. Ten of the 54 groups resolve that way.
//
// Six groups keep an identical heading on purpose. Indianapolis, Kodiak, Pokhara and Rajkot each
// have two airports in ONE city and one region, so neither region nor municipality separates
// them; what does is the qualifier in their official names (International / Regional / Executive
// / Municipal / Domestic). Those words would have to be translated into 34 languages, and unlike
// region names there is no curated table for them — inventing one is a translation job, not a
// data one. A repeated heading is honest; a half-translated one is not.

/**
 * The airport's display name, with its region appended where the bare name is shared:
 * "Austin" → "Austin (Nevada)". Returns the name unchanged for the other 8,521 airports.
 *
 * Belongs in the title, the H1 and the meta description — the places where the page says which
 * airport it is. NOT in the FAQ or the body prose: there the subject is already established, and
 * a parenthesis on every mention reads like a stutter.
 *
 * In the title this lands next to the code the template already brackets: "Flughafen Austin
 * (Nevada) (ASQ): Wetter". A comma would read better in Latin scripts, and it was tried — but ja
 * and zh set a parenthetical with full-width brackets, not with an ASCII comma, so the comma
 * trades one clumsy pair of brackets in every language for a wrong separator in two. The
 * brackets also keep this identical to what cityLabelWithRegion has printed for years, in all 34,
 * which matters more than the extra pair: two verticals that disambiguate the same way cannot
 * drift into two conventions.
 */
export function airportLabel(
  a: Pick<Airport, "name" | "regionName" | "countryCode">,
  lang: PageLang,
): string {
  const name = localizedAirportName(a.name, lang, a.countryCode);
  if (!a.regionName) return name;
  const region = localizedRegion(a.regionName, lang, a.countryCode);
  // A bare name beats an empty parenthesis, and beats one that merely repeats the name.
  return region && region !== name ? parenthesize(name, region, lang) : name;
}
