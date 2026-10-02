/**
 * Alternative spellings to ALSO ask the geocoder for, given what the user typed.
 *
 * The upstream geocoder matches on a place's `name` column only — not on its alternate
 * names — so a user searching in their own language for a foreign city was failed twice
 * over. Measured against production before this module existed:
 *
 *   "Roma"    → Roma/Lesotho, Roma/Texas, Roma/Queensland …  Rome itself absent
 *   "Firenze" → "Firenze Nova" (a hamlet)                     Florence absent
 *   "Napoli"  → a village in Gambia, first                    Naples absent
 *   "Lisboa"  → four villages in Mozambique                   Lisbon absent
 *   "Genève"  → 0 results
 *   "東京" / "Москва" / "القاهرة" / "서울" / "Αθήνα" → 0 results, every time
 *
 * Both correction tables the app already carries are consulted, in order:
 *
 *  1. {@link canonicalEnglishName} — the reverse of the 267-city exonym table in
 *     place-i18n, which covers all 34 UI languages INCLUDING the non-Latin scripts.
 *     This is the one that makes 東京 / Москва / القاهرة resolve.
 *  2. {@link SEARCH_ALIASES} — the slug-level correction table that /search already
 *     used. It carries entries the exonym table does not (danzig→gdansk,
 *     breslau→wroclaw, bombay→mumbai, calcutta→kolkata, madras→chennai,
 *     la-coruna→a-coruna, padova→padua), so it is a genuine second source and not a
 *     duplicate. Its values are slugs, so they are turned back into a name here.
 *
 * Deliberately NOT a third hand-maintained list: every entry returned traces back to a
 * table that is already reviewed and tested elsewhere.
 */
import { canonicalEnglishName, localizedCity } from "./place-i18n";
import { SEARCH_ALIASES } from "./seo/search-aliases";
import { slugify } from "./slug";

/** "the-hague" → "The Hague", "mexico-city" → "Mexico City". The geocoder wants a NAME;
 *  SEARCH_ALIASES stores slugs (that is what the place store is keyed by). */
function unslug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Diacritic/case-insensitive equality, so "Genève" and "geneve" count as the same query
 *  and we never spend an upstream request re-asking for what the user already typed. */
function sameName(a: string, b: string): boolean {
  return slugify(a) === slugify(b);
}

/**
 * "Muenchen" → "München", "Ruegen" → "Rügen", "Bad Toelz" → "Bad Tölz": the ae/oe/ue spelling
 * people type on a keyboard without umlauts. Only ever an EXTRA lookup next to the user's own
 * words — a false expansion ("Queens" → "Qüns") finds nothing and costs one request, while the
 * real one was a guaranteed miss before (live, 12.09.2026: "Ruegen" and "Bad Toelz" → 0 results,
 * "Muenchen" → Munich, North Dakota).
 */
export function umlautVariant(query: string): string | undefined {
  if (!/[aou]e/i.test(query)) return undefined;
  const v = query
    .replace(/Ae/g, "Ä").replace(/Oe/g, "Ö").replace(/Ue/g, "Ü")
    .replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue/g, "ü");
  return v === query ? undefined : v;
}

/**
 * Up to three alternative names worth querying alongside the user's own words, best first.
 * Empty (the overwhelmingly common case) when the query is already the canonical name or
 * is a place neither table knows — then the caller does exactly one upstream lookup, as
 * before.
 *
 * `lang` adds the name in the READER's language. The backend geocoder answers in that language
 * and matches on it, so "Munich" with lang=de found Munich, North Dakota and not München — the
 * German row is called "München" (live, 12.09.2026; "Vienna" likewise returned only US towns).
 * Asking for {@link localizedCity} of the canonical name closes that gap for every curated city.
 */
export function geoQueryAliases(query: string, lang?: string): string[] {
  const q = (query || "").trim();
  if (!q) return [];
  const out: string[] = [];
  const push = (candidate: string | undefined) => {
    const v = (candidate || "").trim();
    if (!v || sameName(v, q)) return;
    if (out.some((existing) => sameName(existing, v))) return;
    out.push(v);
  };

  const canonical = canonicalEnglishName(q);
  push(canonical);
  // No country here and none knowable: this is free search text, and the aliases only WIDEN
  // the query. An exonym that belongs to another country costs a wasted candidate, not a wrong
  // page — the three candidates are matched against the store, which decides.
  if (lang) push(localizedCity(canonical ?? q, lang));

  const aliasSlug = SEARCH_ALIASES[slugify(q)];
  if (aliasSlug) push(unslug(aliasSlug));

  push(umlautVariant(q));

  return out.slice(0, 3);
}
