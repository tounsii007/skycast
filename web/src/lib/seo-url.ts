import { isSeoLang } from "./seo/i18n-seo";

// SEO page families that exist as BOTH an EN un-prefixed route (/weather/…) and a
// localized /<lang>/weather/… route (kept in sync with LocaleRedirect.LOCALIZABLE). On
// these the page BODY is server-rendered from the URL's lang segment, so switching the
// language must NAVIGATE — flipping the client locale alone can't re-localize the server
// output (fact labels, level badges, condition text, best-weather, FAQ).
export const SEO_FAMILIES = ["/weather/", "/country/", "/best-weather/", "/air-quality/", "/pollen/"];

/**
 * If `pathname` is a localizable SEO route, return the equivalent URL for `lang`
 * (EN ⇒ un-prefixed, an SEO lang ⇒ /<lang>-prefixed). Returns null when the route is
 * NOT an SEO family (the app shell / client-localized pages like /compare) — the caller
 * then just flips the client locale without navigating. Pure → unit-tested, so the
 * "language change carries across navigation" contract can't silently regress.
 */
export function seoUrlForLang(pathname: string, lang: string): string | null {
  const seg = pathname.split("/")[1] ?? "";
  // Strip any existing lang prefix to get the canonical EN path (/de/weather/… → /weather/…).
  const bare = isSeoLang(seg) ? pathname.slice(seg.length + 1) || "/" : pathname;
  if (!SEO_FAMILIES.some((r) => bare.startsWith(r))) return null; // not an SEO page → no nav
  // EN has no prefix; an SEO lang gets /<lang> in front; an unsupported lang falls back to
  // the EN route so the server still renders something.
  return isSeoLang(lang) ? `/${lang}${bare}` : bare;
}

// Every supported locale code (mirror of lib/i18n LOCALES — keep in sync). The proxy
// now prefixes the in-app views too, so we must strip ANY language prefix, not only
// the SEO ones.
export const ALL_LOCALE_CODES = new Set([
  "en", "en-US", "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "cs",
  "sk", "hu", "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et", "ca", "is",
  "tr", "ar", "fa", "ja", "zh", "ko", "vi",
]);

/**
 * Target URL when switching to `lang` from ANY route. SEO families keep their scheme
 * (EN un-prefixed x-default, an SEO lang ⇒ /<lang>/…); every other in-app view gets
 * the language prefix — including English (/en/climate). The language picker reloads
 * onto this URL so the whole page (and any server-rendered SEO body) re-localizes.
 * Pure → unit-tested.
 */
export function localeUrlForLang(pathname: string, lang: string): string {
  const seg = pathname.split("/")[1] ?? "";
  const bare = ALL_LOCALE_CODES.has(seg) ? pathname.slice(seg.length + 1) || "/" : pathname;
  if (SEO_FAMILIES.some((r) => bare.startsWith(r))) {
    return isSeoLang(lang) ? `/${lang}${bare}` : bare; // SEO: EN stays un-prefixed
  }
  return bare === "/" ? `/${lang}` : `/${lang}${bare}`; // app view / root: always prefixed
}

/** English codes. They get NO prefix from localePath: the un-prefixed tree IS English (the
 *  x-default surface every page canonicalises and every sitemap lists). */
const EN_CODES = new Set(["en", "en-US"]);

// Detail bodies are server-rendered in the URL language, independently of the
// visitor's saved language for the application chrome. Map views are client-localized.
const SERVER_DETAIL_FAMILIES = new Set([
  "air-quality", "air-quality-history", "airport-weather", "beach-weather", "best-time-to-visit", "best-weather",
  "climate", "climate-risk", "country", "event-weather", "faq", "farming-weather", "fire-weather", "flood-risk",
  "forecast-confidence", "heat-stress", "long-range-forecast", "mountain-weather", "mountains", "outdoor-weather",
  "pollen", "rain-nowcast", "river-weather", "severe-weather", "ski-weather", "soaring-weather", "solar-weather",
  "surf-spots", "surf-weather", "uv-index", "weather", "weather-compare", "weather-history", "weather-news",
  "weather-records", "wind-energy",
]);

export function documentLocaleForPath(pathname: string, preferred: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (ALL_LOCALE_CODES.has(segments[0])) return segments[0];
  if (pathname === "/weather-widget" || segments.length > 1 && SERVER_DETAIL_FAMILIES.has(segments[0])) return "en";
  return preferred;
}

/** Prefix an internal in-app-view href with the active language so client
 *  navigation lands on the prefixed route directly (no proxy redirect hop).
 *  Leaves external/anchor hrefs, already-prefixed paths and SEO-family routes
 *  (which keep their own EN-un-prefixed scheme) untouched.
 *
 *  ENGLISH IS NEVER PREFIXED. It used to be, because the guard below only asked whether the
 *  HREF already carried a prefix and never whether the CODE was English — so every English
 *  page emitted /en/… links. The proxy rewrites those to the un-prefixed route, so they answer
 *  200 and cross-canonicalise, which makes them crawlable duplicates of the canonical URL
 *  rather than dead ends. Measured on the live site 25.08.2026: a median of 47 such links on
 *  every page, 114 at the worst, on 99 of 99 sampled URLs — roughly a quarter of each page's
 *  internal linking pointed at addresses that can never accumulate authority, and Google had to
 *  crawl the English half of the tree twice to learn that.
 *
 *  This does NOT change localeUrlForLang: the language PICKER may still navigate to /en/climate
 *  so the choice is visible in the URL bar. That is one user-initiated hop, not a link in the
 *  crawlable graph, and the page it lands on now links onward un-prefixed. */
export function localePath(href: string, code: string): string {
  if (!href.startsWith("/")) return href; // external, hash, mailto, …
  if (EN_CODES.has(code)) return href;
  const seg = href.split("/")[1] ?? "";
  if (ALL_LOCALE_CODES.has(seg)) return href; // already prefixed
  if (SEO_FAMILIES.some((r) => href.startsWith(r))) return href; // SEO has its own scheme
  return href === "/" ? `/${code}` : `/${code}${href}`;
}

/**
 * The SEO city URL for the ACTIVE app language.
 *
 * localePath() deliberately leaves the /weather/ family alone, because on a server-rendered
 * SEO page the un-prefixed URL is the English x-default and the route language decides the
 * prefix. In the CLIENT dashboard, though, the active language is already known, and emitting
 * the bare URL meant a German visitor clicking "Städte in der Nähe" first landed on the
 * English page and only then got bounced to /de/… by LocaleRedirect — a wasted round trip on
 * every such click. Prefixing here removes the hop; English (and any non-SEO language) keeps
 * the bare URL, so the crawlable link graph is unchanged.
 */
export function cityWeatherHref(path: string, code: string): string {
  if (!path) return path;
  const base = code.split("-")[0];
  return isSeoLang(base) ? `/${base}${path}` : path;
}

/**
 * Nav href for a localViewPath() result. localePath() leaves SEO families
 * (/air-quality/…, /pollen/…) un-prefixed, so a German visitor clicking the
 * AQI/Pollen nav entry first landed on the English page and only then got
 * bounced to /de/… — the same wasted hop cityWeatherHref removes for
 * /weather/. Prefix SEO-family results when the active code is an SEO lang;
 * everything else (English, a non-SEO code, an already-prefixed path, a
 * non-SEO view) keeps localePath()'s existing behaviour unchanged.
 */
export function localizedNavHref(href: string, code: string): string {
  if (isSeoLang(code) && SEO_FAMILIES.some((r) => href.startsWith(r))) return `/${code}${href}`;
  return localePath(href, code);
}

/** Strip a leading supported-locale prefix from a pathname ("/de/climate" → "/climate",
 *  "/weather/…" → "/weather/…"). For active-link checks across the prefix. */
export function stripLocale(pathname: string): string {
  const seg = pathname.split("/")[1] ?? "";
  return ALL_LOCALE_CODES.has(seg) ? pathname.slice(seg.length + 1) || "/" : pathname;
}
