// THE canonical URL of a place in a view — one rule, one file.
//
// Until now every surface built that URL for itself, and they disagreed. Measured live on
// 2026-08-29:
//   • /flood-risk/turkey/sanl-urfa answered 200 and declared ITSELF canonical. `sanl-urfa` died in
//     the 17.08. glyph-slug migration (Şanlıurfa, 449,549 inhabitants, now `sanliurfa`), but the
//     page echoed `slug.join("/")` instead of naming the RESOLVED place, so the live URL was never
//     stated and no noindex covered the dead one.
//   • /climate/munich canonicalised to /climate/munchen: ClimateCityView builds its path from
//     citySlug() = slugify(name), while the sitemap lists the DB's curated exonym slug (`munich`).
//   • /climate/369490429 canonicalised to the HUB, https://weathervio.com/climate/ — slugify of the
//     store name "桂城街道" is the EMPTY STRING, so `/climate/${slug}` collapsed to `/climate/`.
//     732,909 inhabitants, indexable, in the sitemap, pointing at a directory page.
//   • /flood-risk/Turkey/Sakarya answered 200 with a mixed-case self-canonical AND 70 hreflang
//     entries aimed at that same mixed-case URL — hreflang is a CRAWL instruction, so the wrong
//     casing propagated 34 times per page.
//
// THE RULE IS THE SITEMAP'S RULE, because the sitemap is the list Google is told to fetch. From
// lib/seo/sitemap-source.ts:
//   • country-segmented verticals  →  cityPath(c).replace("/weather/", "/<view>/")
//   • single-segment editorial ones →  `/<view>/${c.slug?.length ? c.slug : slugify(c.name)}`
// Both shapes are reproduced below from the RESOLVED place, never from the request path, so an
// alias, a superseded slug or a wrong-cased segment can no longer become a canonical. The parity
// with cityPath() is not a claim, it is pinned by view-path.test.ts.
//
// PURE AND DEPENDENCY-ARM on purpose. The only import is lib/slug (the shared slugify + the pinned
// country slugs) — no "server-only", no place dataset, and deliberately NOT lib/seo/flood-rivers,
// whose river-name locale table alone is 337 KB. A CLIENT component can therefore build a link
// with the very function the canonical tag uses.
import { slugify, countrySlugFromCode } from "@/lib/slug";

/**
 * A URL path segment we are willing to publish: lowercase, digits, inner hyphens.
 *
 * Module level, not per call — this is on the render path of every link on the page. It exists
 * because two of the four live defects above were a segment nobody looked at: an empty string
 * (`/climate/` — the hub) and a capitalised one (`/flood-risk/Turkey/Sakarya`). Anything that does
 * not match is treated as ABSENT, and an absent segment ends the whole path in `null`.
 */
const SAFE_SEGMENT = /^[a-z0-9][a-z0-9-]*$/;

/**
 * countrySlugFromCode() constructs a fresh `Intl.DisplayNames` on every call for every code that
 * is not one of the four pinned ones. A single city page builds dozens of paths (nearby cities,
 * same-name twins, the vertical cross-link row), so that is dozens of ICU objects per render for
 * ~250 possible answers. Memoized per ISO-2 code; the key space is bounded because only 2-letter
 * codes are cached, so a junk code can never grow the map.
 */
const COUNTRY_SLUG_CACHE = new Map<string, string>();

/**
 * What `Intl.DisplayNames.of()` answers for a code it does not know ("ZZ" → "Unknown Region"), and
 * therefore the one country slug that must never reach a URL: /uv-index/unknown-region/<city> names
 * a country hub that does not exist. It cannot fire on stored data — all 248 distinct country codes
 * in the place store resolve to a real region name (checked 2026-08-29) — but a LIVE-GEOCODED place
 * carries whatever the geocoder returned, and that is the path with no schema behind it.
 */
const UNKNOWN_COUNTRY_SLUG = "unknown-region";

/**
 * The per-city views whose canonical URL carries NO country segment — `/climate/munich`, not
 * `/climate/germany/munich`. The list mirrors the single-segment branch of computeCategories()
 * in sitemap-source.ts exactly; adding a view here without adding it there (or the reverse)
 * re-opens the drift this file closes.
 *
 * NOTE these are the per-CITY verticals only. /ski-weather/<resort>, /beach-weather/<beach> and
 * /surf-spots/<break> are also single-segment, but their slug comes from a curated entity registry
 * (lib/seo/curated, lib/seo/surf-spots), not from a place — they are not PlaceLike and do not
 * belong here.
 */
export const BARE_SLUG_VIEWS: ReadonlySet<string> = new Set([
  "climate",
  "climate-risk",
  "best-time-to-visit",
]);

/**
 * The minimum a place must carry to have a URL. `City` (lib/world-cities) satisfies it, and so
 * does the curated river place from lib/seo/flood-rivers.
 *
 * Deliberately an OBJECT, never a pair of loose slug strings: `ResolvedCity.citySlug` is
 * `segments[segments.length - 1]`, i.e. the REQUEST segment, and feeding that into a canonical is
 * precisely how `/flood-risk/turkey/sanl-urfa` and `/flood-risk/Turkey/Sakarya` came about. There
 * is no overload here that accepts it.
 */
export interface PlaceLike {
  readonly name: string;
  readonly countryCode: string;
  /** The store's canonical slug (a curated exonym for major cities: München → "munich"). */
  readonly slug?: string;
  /** DB `is_shadowed` — a non-primary same-(country,slug) twin, which owns only the 3-level URL. */
  readonly shadowed?: boolean;
  /** admin1 region slug ("hesse"), the middle segment of a shadowed twin's URL. */
  readonly region?: string;
  /**
   * A HAND-WRITTEN country slug that wins over the one derived from `countryCode`. Set only by the
   * curated river register, where the route's country slug is not the derived one for 4 of 96
   * countries / 9 of 385 entries (TR "turkey" vs "turkiye", MM "myanmar" vs "myanmar-burma",
   * CD "dr-congo" vs "congo-kinshasa", BA "bosnia-and-herzegovina" vs "bosnia-herzegovina",
   * measured 2026-08-29). Those nine are the URLs riverPaths() puts in the sitemap.
   */
  readonly countrySlugOverride?: string;
}

/** A curated river as far as URL building is concerned — see riverViewPath. */
export interface RiverPlaceLike {
  readonly slug?: string;
  readonly countrySlugOverride?: string;
}

/**
 * The place's canonical URL slug, or `null` when it has none we can publish.
 *
 * The store slug first (it holds the curated exonym the sitemap lists), slugify(name) as the
 * fallback — the same order as sitemap-source.ts and place-format.cityPath. `null` is the whole
 * point of the function: slugify("桂城街道") is "", and an empty last segment turns a leaf URL into
 * its own hub. A caller that gets `null` must omit the canonical / the link, never emit a path
 * with a hole in it.
 *
 * The sitemap's rule is "empty ⇒ fall back"; here it is "not publishable ⇒ fall back". For stored
 * data the two are the same rule — the loader slugifies the column, and all 7,391,669 rows in the
 * place store match `^[a-z0-9][a-z0-9-]*$` (counted 2026-08-29, zero exceptions) — but this one
 * additionally catches the shape that produced /flood-risk/Turkey/Sakarya.
 */
export function placeSlug(place: PlaceLike): string | null {
  const stored = place.slug;
  if (stored && SAFE_SEGMENT.test(stored)) return stored;
  const derived = place.name ? slugify(place.name) : "";
  return SAFE_SEGMENT.test(derived) ? derived : null;
}

/**
 * The place's country URL segment, or `null` when the code yields none.
 *
 * `countrySlugOverride` wins where it is set, because for the curated rivers the derived slug names
 * a URL that is in no sitemap (see the field's note). Everything else goes through the shared
 * countrySlugFromCode, which is what the sitemap, the resolver and the country hubs all use.
 */
export function placeCountrySlug(place: PlaceLike): string | null {
  const override = place.countrySlugOverride;
  if (override && SAFE_SEGMENT.test(override)) return override;
  const cc = place.countryCode;
  if (!cc) return null;
  const cached = COUNTRY_SLUG_CACHE.get(cc);
  if (cached !== undefined) return cached.length ? cached : null;
  const derived = countrySlugFromCode(cc);
  const safe = derived !== UNKNOWN_COUNTRY_SLUG && SAFE_SEGMENT.test(derived) ? derived : "";
  if (cc.length === 2) COUNTRY_SLUG_CACHE.set(cc, safe);
  return safe.length ? safe : null;
}

/**
 * THE canonical site-relative path of `place` in `view` — `/uv-index/turkiye/sanliurfa`,
 * `/climate/munich`, `/climate/munich/future` — or `null` when the place has no publishable URL
 * in that view.
 *
 * The shape is chosen from BARE_SLUG_VIEWS, so a caller cannot pick the wrong one: pass the view
 * slug exactly as it appears in the URL ("uv-index", "flood-risk", "climate", and "weather" for
 * the primary tree, where the result equals cityPath(place)).
 *
 * `sub` is the optional trailing segment — the climate-change pages (`future`, `heat-risk`, …)
 * and the forecast variants (`tomorrow`, `weekend`, `14-days`, `hourly`).
 *
 * WHY IT CAN RETURN NULL. Every alternative is worse than nothing: an empty city slug points the
 * page at its own hub (live: /climate/369490429 → /climate/), and a shadowed twin without a region
 * slug would claim the 2-level URL that belongs to the PRIMARY place of that name. The caller
 * decides consciously — usually by omitting `alternates` and leaving the page's robots gate to do
 * its job — instead of shipping a canonical that names someone else's page.
 */
export function viewPath(view: string, place: PlaceLike, sub?: string): string | null {
  if (!SAFE_SEGMENT.test(view)) return null;
  const slug = placeSlug(place);
  if (!slug) return null;
  if (sub !== undefined && !SAFE_SEGMENT.test(sub)) return null;
  const tail = sub === undefined ? "" : `/${sub}`;

  if (BARE_SLUG_VIEWS.has(view)) return `/${view}/${slug}${tail}`;

  const cs = placeCountrySlug(place);
  if (!cs) return null;
  if (!place.shadowed) return `/${view}/${cs}/${slug}${tail}`;
  // A twin exists only at its region-qualified URL. No region slug ⇒ no URL of its own, and the
  // 2-level form is the primary's page — see the null note above.
  const region = place.region;
  if (!region || !SAFE_SEGMENT.test(region)) return null;
  return `/${view}/${cs}/${region}/${slug}${tail}`;
}

/**
 * The canonical path of a CURATED RIVER — `/flood-risk/turkey/sakarya`, `/river-weather/…`.
 *
 * Separate from viewPath() so the fallback is impossible rather than merely unlikely: a river's URL
 * is the hand-written `country`/`slug` pair from lib/seo/flood-rivers, which riverPaths() puts in
 * the sitemap, and for 9 of 385 entries that pair is NOT what countrySlugFromCode derives. Falling
 * back to the derived slug would canonicalise those pages onto URLs that exist in no sitemap, so
 * this returns `null` instead when the curated pair is incomplete.
 *
 * This is also what retires the case-blindness: the pair comes from the register, so
 * /flood-risk/Turkey/Sakarya and /flood-risk/turkey/sakarya name the same one canonical.
 */
export function riverViewPath(view: string, river: RiverPlaceLike): string | null {
  if (!SAFE_SEGMENT.test(view)) return null;
  const cs = river.countrySlugOverride;
  const slug = river.slug;
  if (!cs || !slug || !SAFE_SEGMENT.test(cs) || !SAFE_SEGMENT.test(slug)) return null;
  return `/${view}/${cs}/${slug}`;
}

/**
 * Prefix a site-relative path with the page language — the `/de/uv-index/…` form.
 *
 * MECHANICAL only: it does not know whether `lang` has a native copy of the view. That gate is the
 * caller's (isFloodTranslated, hasClimateCityLocale, …), because an untranslated language must
 * canonicalise back to the BARE English path rather than to a prefixed one. Passing "en" (or the
 * "en-US" the climate-risk metadata still carries) returns the path unchanged.
 */
export function withLangPrefix(path: string, lang: string | undefined): string {
  return !lang || lang === "en" || lang === "en-US" ? path : `/${lang}${path}`;
}
