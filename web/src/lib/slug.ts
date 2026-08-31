import { pinnedEnglishRegionName } from "./region-names";

/**
 * Latin letters that are ATOMIC glyphs, not a base letter plus a combining mark.
 *
 * NFKD decomposition handles é → e, ü → u, å → a. It does nothing for ß, ø, ł, đ, þ, æ — those
 * have no decomposition, so they fell through to the "non-alphanumeric → dash" rule and were
 * DELETED from the slug: Gießen became "gie-en", Landstraße "landstra-e", Tromsø "troms",
 * Łódź "odz". The resulting URLs were unreadable and lost the very keyword people search for.
 * Transliterating them the way each language actually romanises them fixes that.
 *
 * Applied BEFORE NFKD so a letter that is both accented and atomic still works.
 *
 * MEASURED BUT DELIBERATELY NOT LISTED — the Azerbaijani schwa (30.08.2026):
 * 184 places and 8 regions still slug through the dash rule (Əhmədbəyli → "hm-db-yli",
 * Daşkəsən → "dask-s-n"), split across BOTH Unicode spellings — U+0259/U+018F in the places
 * table, the lookalike U+01DD/U+018E in the admin1 dump, so a fix has to list all four.
 * Adding them here is a two-line change and was reverted anyway, because this table does not
 * only decide new slugs: `places.slug` is written by the SAME rule (see slugify below), so the
 * two lines desynchronise 191 stored slugs, and the loader's next run renames them with no
 * redirect map behind it. The 17.08.2026 glyph migration that produced `sanl-urfa` shipped
 * fix-atomic-letter-slugs.mjs and gen-slug-redirects.mjs alongside the rule change; this one
 * has neither. It belongs with that apparatus, not in a table edit.
 *
 * Every entry's key MUST be a single character — the keys are spliced into ONE character class
 * below (see TRANSLITERATE_RE), which is what keeps slugify at one pass over the string.
 */
const TRANSLITERATE: ReadonlyArray<readonly [string, string]> = [
  ["ß", "ss"],
  ["æ", "ae"], ["Æ", "AE"],
  ["œ", "oe"], ["Œ", "OE"],
  ["þ", "th"], ["Þ", "TH"],
  ["ø", "o"], ["Ø", "O"],
  ["ł", "l"], ["Ł", "L"],
  ["đ", "d"], ["Đ", "D"],
  ["ð", "d"], ["Ð", "D"],
  ["ħ", "h"], ["Ħ", "H"],
  ["ŧ", "t"], ["Ŧ", "T"],
  ["ı", "i"], ["İ", "I"],
  ["ŀ", "l"], ["Ŀ", "L"],
  ["ĸ", "k"],
];

/**
 * ONE combined matcher for the whole table instead of one full string pass per entry.
 *
 * The table used to be an array of /x/g regexes walked in a loop, so every added letter cost
 * another complete scan of every name slugified — and the table just grew to 28. Measured over
 * 100 000 real place names from prod (1 M calls, node 22, 29.08.2026): 24-entry loop 2430 ms,
 * the same loop at 28 entries 2769 ms, this single pass at 28 entries 788 ms — 3.1× faster
 * WHILE getting bigger. Names without an atomic letter (the overwhelming majority) now pay one
 * scan that finds nothing and returns the subject string unchanged.
 *
 * The keys are letters, but they are escaped anyway so that a future entry for a character that
 * is special inside a class (] \ ^ -) cannot silently turn the class into something else.
 */
const TRANSLITERATE_BY = new Map<string, string>(TRANSLITERATE);
const TRANSLITERATE_RE = new RegExp(
  `[${TRANSLITERATE.map(([ch]) => ch.replace(/[\]\\^-]/g, "\\$&")).join("")}]`,
  "g",
);
const transliterate = (ch: string): string => TRANSLITERATE_BY.get(ch)!;

/** Combining marks left over after NFKD (é → e + U+0301). */
const COMBINING_MARKS = /[̀-ͯ]/g;

/**
 * Punctuation that is ELIDED rather than turned into a dash, because it sits INSIDE a word and
 * a dash there splits one word into two: L'Aquila → laquila, not l-aquila.
 *
 * It covers the plain apostrophe, the dot and the RIGHT curly quote U+2019 — and, measured
 * 30.08.2026 on prod, deliberately not its three siblings, because they are the same trap the
 * schwa is above and the numbers make it much larger:
 *   U+2018 left curly quote    52 880 places (Qo‘qon, Marg‘ilon, Qal‘at Sukkar) + 2 regions
 *   U+02BB ʻokina              29 places (Kakaʻako, Haʻikū, ʻEwa Beach)
 *   U+02BC modifier apostrophe 0 places, 2 regions (BM Smithʼs, Saint Georgeʼs)
 * Two spellings of one mark really do produce two different URLs, and U+2019 (80 088 places) is
 * already elided here while its mirror is not — so this IS an inconsistency, not a preference.
 * Adding the three moves 20 962 stored slugs off their DB value (20 939 of them word-internal
 * U+2018, where the dash splits a word instead of being trimmed at the edge). Twelve of the
 * largest were probed live: six answer a hard 404 under the new spelling, among them
 * An-Nuʿmaniyah (110 000 inhabitants) and Rosh Haʻayin. It needs the migration + 301 apparatus,
 * like the schwa above.
 */
const ELIDED_PUNCT = /[’'.]/g;

/** Everything else collapses to a single dash; leading/trailing dashes are trimmed. */
const NON_ALNUM = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-+|-+$/g;

/**
 * URL-safe slug: atomic Latin letters transliterated, diacritics folded, lowercased,
 * non-alphanumerics → single dash.
 *
 * Kept here (pure, dependency-free) so CLIENT code can build SEO paths (e.g. the
 * "air quality / pollen / best weather for my location" menu redirects) without
 * importing lib/seo/locations, which pulls the server-only 50 MB world-places
 * dataset into the bundle. lib/seo/locations re-exports this so there is one
 * canonical implementation shared by client and server.
 *
 * IMPORTANT: the place store's `slug` column is produced by the SAME rule (see
 * scripts/load-geonames-db.mjs, pinned by slug-parity.test.ts). Changing one without the
 * other silently breaks resolution for every affected place.
 *
 * IMPORTANT #2: a change here also RENAMES LIVE URLs that are not backed by a stored slug, and
 * that half is invisible to slug-parity.test.ts because no DB is involved at all.
 * lib/seo/surf-spots.ts derives /surf-spots/<slug> from slugify(name) at RUNTIME, and three
 * registries (surf-names-l10n, surf-desc-overrides, surfspot-season) are keyed by the result. The
 * reverted ʻokina entry moved Hoʻokipa/Peʻahi/Teahupoʻo off ho-okipa/pe-ahi/teahupo-o: three live
 * 200s would have become 404s with nothing redirecting, and the three registries would have lost
 * their keys silently — localized names in 9 languages, season data, the hand-written lead
 * sentence. surf-desc-overrides.test.ts states the current spelling as an intention, not an
 * accident ("Teahupoʻo becomes 'teahupo-o', because the okina folds to a hyphen"). Read it before
 * touching the table. /beach and /ski are safe: they use lib/seo/curated.ts's own curatedSlug.
 */
export function slugify(s: string): string {
  return s
    .replace(TRANSLITERATE_RE, transliterate)
    .normalize("NFKD")
    .replace(COMBINING_MARKS, "")
    .replace(ELIDED_PUNCT, "")
    .toLowerCase()
    .replace(NON_ALNUM, "-")
    .replace(EDGE_DASHES, "");
}

// One Intl.DisplayNames, built on first use. Constructing it is the expensive part of
// countrySlugFromCode, and the callers that matter build the WHOLE roster in a loop:
// seo/country-canonical maps all 248 countries at module load, and that module is now on the
// proxy's import path, where it runs at every cold start. Lazy rather than eager so a runtime
// without full ICU still only pays on the first call that needs it.
let regionNames: Intl.DisplayNames | null | undefined;
function englishRegionName(cc: string): string {
  if (regionNames === undefined) {
    try {
      regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    } catch {
      regionNames = null;
    }
  }
  if (!regionNames) return "";
  try {
    return regionNames.of(cc) ?? "";
  } catch {
    return "";
  }
}

/** English country slug from an ISO-2 code — MUST match the server's
 *  countrySlug() (slugify of the Intl 'en' region name), so client-built routes
 *  (compare tokens, location redirects) resolve to the same SEO paths. */
export function countrySlugFromCode(cc: string): string {
  // Four codes are pinned because Node and the browser spell them differently — and this
  // function builds URLs, so the two runtimes disagreeing means the client rewrites a link
  // the server already served. See lib/region-names.ts.
  const pinned = pinnedEnglishRegionName(cc);
  if (pinned) return slugify(pinned);
  const en = englishRegionName((cc || "").toUpperCase());
  return en ? slugify(en) : "";
}

/** Client-safe canonical city weather URL from a CANONICAL (English) place name and
 *  ISO-2 country code — the 2-level /weather/<country>/<city> form, which the server
 *  resolver (resolveCityPath) always accepts (it maps a bare slug to the most-populous
 *  same-name city). Lets the dashboard nearby/surroundings/world chips be REAL crawlable
 *  links (SEO + a11y + open-in-new-tab) instead of pure client-side buttons, without
 *  pulling in the server-only 50 MB locations dataset. Returns "" if either part is
 *  empty (caller should then omit href rather than emit a self-linking href=""). */
export function cityWeatherPath(name: string, countryCode: string): string {
  const cs = countrySlugFromCode(countryCode);
  const city = slugify(name);
  return cs && city ? `/weather/${cs}/${city}` : "";
}

/** Canonical compare slug for two tokens: ALWAYS alphabetically ordered, so the same
 *  pair maps to ONE URL regardless of which city is "current" or the click order
 *  (a-vs-b and b-vs-a collapse to one). Pure — shared by the client compare view and
 *  the server compare-pairs / canonical logic so they never diverge. */
export function comparePairSlug(tokenA: string, tokenB: string): string {
  return tokenA <= tokenB ? `${tokenA}-vs-${tokenB}` : `${tokenB}-vs-${tokenA}`;
}
