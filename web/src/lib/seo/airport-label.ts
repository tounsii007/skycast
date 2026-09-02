import type { Airport } from "./airports";
import { localizedRegion } from "@/lib/place-i18n";
import type { PageLang } from "./i18n-seo";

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
export function airportLabel(a: Pick<Airport, "name" | "regionName">, lang: PageLang): string {
  if (!a.regionName) return a.name;
  const region = localizedRegion(a.regionName, lang);
  // A bare name beats an empty parenthesis, and beats one that merely repeats the name.
  return region && region !== a.name ? `${a.name} (${region})` : a.name;
}
