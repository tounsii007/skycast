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
