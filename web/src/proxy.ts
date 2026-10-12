import { NextResponse, type NextRequest } from "next/server";
import { canonicalPath } from "@/lib/seo/canonical-path";
import { isUnknownSubhubPath } from "@/lib/seo/subhub-vocab";

// App-wide language routing (Next 16 "proxy" = former middleware). Goal: the
// active language is ALWAYS visible in the URL for the in-app views (dashboard,
// /climate, /map, …) — e.g. /de/climate, /en/map — and switching language reloads
// onto the new /<lang>/ route. The big SEO tree (/weather/…, /country/…) keeps its
// existing scheme (en un-prefixed x-default, other langs already /<lang>/…) so the
// ~1.15M canonical URLs are untouched.
//
// Kept self-contained (no shared/client imports) per the proxy guidance; the lists
// mirror lib/i18n (LOCALES), lib/seo/i18n-seo (SEO_LANGS) and app/(intl)/[lang] (SEO_NATIVE).

const LOCALES = new Set([
  "en", "en-US", "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el",
  "cs", "sk", "hu", "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et",
  "ca", "is", "tr", "ar", "fa", "ja", "zh", "ko", "vi",
]);

// Languages with native /<lang>/ SSR (app/(intl)/[lang]/…). en/en-US are NOT here — their
// SEO surface is the un-prefixed top-level route (x-default). Exported ONLY so a drift test
// (proxy-drift.test.ts) can assert it stays in sync with lib/seo/i18n-seo.SEO_LANGS — the proxy
// keeps its own copy because it must stay import-free.
export const SEO_LANGS = new Set([
  "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "cs", "sk", "hu",
  "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et", "ca", "is", "tr", "ar",
  "fa", "ja", "zh", "ko", "vi",
]);

// First path segment of the SEO routes that have a /<lang>/ counterpart (app/(intl)/[lang]/…).
// Exported ONLY for the drift test, which asserts it equals the real app/(intl)/[lang]/ directories.
export const SEO_NATIVE = new Set([
  "weather", "country", "air-quality", "air-quality-history", "pollen", "solar-weather", "best-weather",
  // River-discharge (GloFAS) views — own their whole /<lang>/<view>/<slug> subtree like
  // air-quality/pollen (localized SSR + reciprocal hreflang).
  "flood-risk", "river-weather",
  // Mountain / altitude weather — global, own /<lang>/<view>/<slug> subtree (localized SSR).
  "mountain-weather",
  // Per-summit pages for named peaks (/mountains/<slug>): full native subtree (hub + [slug]
  // twin under app/(intl)/[lang]/mountains). Untranslated langs consolidate to the EN URL via the
  // SUMMIT_TRANSLATED gate, like flood-risk/river-weather.
  "mountains",
  // Named surf breaks (/surf-spots/<slug>): full native subtree (hub + [slug] twin under
  // app/(intl)/[lang]/surf-spots). Untranslated langs consolidate to the EN URL via hasSurfSpotLocale.
  "surf-spots",
  // Further pro-Open-Meteo per-city views (localized SSR + reciprocal hreflang).
  "rain-nowcast", "soaring-weather", "heat-stress", "farming-weather", "surf-weather", "wind-energy", "forecast-confidence", "fire-weather", "uv-index",
  "best-weather-for-camping", "best-weather-for-cycling", "best-weather-for-grilling",
  "best-weather-for-hiking", "best-weather-for-running", "best-time-to-visit", "beach-weather", "ski-weather",
  "weather-maps",
  // App-views with a localized /<lang>/<view> twin (app/(intl)/[lang]/<view>) — natively
  // translated SSR + reciprocal hreflang instead of the EN-consolidated self-canonical.
  "hourly-weather", "long-range-forecast", "severe-weather", "aviation-weather", "travel-weather", "weather-copilot", "weather-map", "professional-weather", "weather-map-forecast",
  // The event hub: its card list was already client-localized, but the URL was rewritten to
  // the English page, so the title, description and H1 a search result shows stayed English.
  "event-weather",
  // The cities directory: dir.* hub strings ship in all 33 languages, so the localized twin
  // gets a native title + self-canonical instead of the EN-consolidated one.
  "weather-cities",
  // The countries hub: title/description/heading + FAQ localized in all 33 languages
  // (countries-hub-i18n), so its twin is natively indexable too.
  "weather-countries",
  // Weather-records: FULL native now that the HUB twin exists (app/(intl)/[lang]/weather-records/page.tsx,
  // localized via nav.records + localizedCountry) alongside the per-country [country] twin. Graduated
  // from SEO_NATIVE_SUBPAGE_ONLY, where it lived while only the leaves had a localized twin.
  "weather-records",
  // Full native (hub + per-place): the BARE /<lang>/<view> AND the per-place sub-pages
  // (/<lang>/<view>/<slug>) render localized SSR with reciprocal hreflang. climate/<city>,
  // weather-history/<city|date> and weather-compare/<pair> each ship a localized [slug] twin under
  // app/(intl)/[lang], gated (cityDataRobots / indexThis) to self-canonical+indexable only where native
  // copy and real data exist; thin pages stay noindex. (These graduated from SEO_NATIVE_HUB_ONLY.)
  "climate", "weather-history", "weather-compare",
  // Full native (hub + per-city): /<lang>/climate-risk AND /<lang>/climate-risk/<city> render
  // localized SSR with reciprocal hreflang (per-city twin under app/(intl)/[lang]/climate-risk/[slug]).
  "climate-risk",
  // Info/legal single pages (no sub-routes) — their title + intro already ship in all 33
  // languages, so the twins are natively indexable.
  "about", "contact", "imprint", "privacy",
  // /search is the ODD ONE OUT and belongs here for a different reason: this set has to equal
  // the real app/(intl)/[lang]/ directories (the drift test asserts it), and the localized twin
  // now exists. It is native but NOT indexable — app/(intl)/[lang]/search/page.tsx sets
  // robots: { index: false, follow: true }, because an internal search-results page is the
  // textbook thin/duplicate surface. Native here buys the localized SSR, not an index entry.
  "search",
  // Weather news: graduated from SEO_NATIVE_SUBPAGE_ONLY once the HUB twin was built
  // (app/(intl)/[lang]/weather-news/page.tsx) to sit above the ~384 per-topic pages that already
  // had one. Until then there was no hub AT ALL — /weather-news was a 404 and the site's only
  // footer entry into the vertical pointed at /weather-news/weather, the one topic the index gate
  // excludes by name, i.e. a permanently noindex page. Graduating it also takes the un-prefixed
  // URL out of the language-redirect set, which is correct for an x-default SEO surface and makes
  // it edge-cacheable (see the matching removal from nginx's $wv_lang_sensitive map).
  "weather-news",
  // Airports: graduated from SEO_NATIVE_SUBPAGE_ONLY once the HUB twin was built
  // (app/(intl)/[lang]/airport-weather/page.tsx). Its ~8,600 detail pages were sitemap-listed and
  // indexable while /airport-weather itself answered 404, so roughly 7,200 of them had no HTML
  // inbound link at all — the country hub lists six per country and nothing listed the rest.
  "airport-weather",
  // Outdoor: graduated from SEO_NATIVE_SUBPAGE_ONLY once the hub twin was built. Its per-city
  // pages were never orphaned (the city page links them) — what was missing was a page naming the
  // family and gathering the five worldwide activity rankings, which had no index above them.
  "outdoor-weather",
]);

// SEO_NATIVE views whose LOCALIZED twin covers ONLY the bare hub (app/(intl)/[lang]/<view>/page.tsx),
// not the per-place sub-routes: /<lang>/<view> renders the twin, but /<lang>/<view>/<anything>
// falls through to the un-prefixed rewrite (the English sub-page, which self-canonicalises).
// Currently EMPTY — climate, weather-history and weather-compare graduated to full native twins
// (localized [slug] pages now exist under app/(intl)/[lang], see SEO_NATIVE), so their sub-paths route
// natively. The mechanism stays for any future view that localizes only its hub.
export const SEO_NATIVE_HUB_ONLY = new Set<string>([]);

// The INVERSE of hub-only: SEO views whose BARE hub is client-localized (English SSR, no native
// hub twin), but whose per-place SUB-pages ship a localized twin under app/(intl)/[lang]/<view>/<param>.
// For these, /<lang>/<view> falls through to the un-prefixed rewrite (English hub, self-canonical),
// while /<lang>/<view>/<slug> renders the native localized twin (self-canonical + gated hreflang).
// These views therefore stay in APP_VIEWS (for the bare hub) and are NOT in SEO_NATIVE.
// outdoor-weather and faq graduated here (each ships a full 33-language dictionary + per-city twin,
// so /<lang>/<view>/<city> now serves the NATIVE localized page instead of the EN fallback that the
// held-out routing produced). No per-city sub-page twins remain held out.
export const SEO_NATIVE_SUBPAGE_ONLY = new Set(["faq"]);

// The in-app views (top-level routes with NO language prefix today). These get the
// prefix enforced. Anything not listed here (metadata routes, etc.) is left alone.
// Exported ONLY for the drift test, which asserts deploy/nginx.conf's $wv_lang_sensitive
// map lists exactly these paths — nginx must skip its HTML cache on precisely the URLs
// whose response depends on the visitor's language, or the redirect gets cached away.
export const APP_VIEWS = new Set([
  "about", "aviation-weather", "weather-cities", "climate", "climate-risk",
  "weather-compare", "contact", "weather-copilot", "weather-countries", "event-weather", "faq", "weather-history",
  "hourly-weather", "imprint", "long-range-forecast", "weather-map", "weather-map-forecast",
  "privacy", "professional-weather", "search", "severe-weather", "travel-weather", "weather-records",
]);

/**
 * Die Teilmenge von APP_VIEWS, deren Antwort WIRKLICH von der Sprachverhandlung abhaengt.
 *
 * GEMESSEN am 12.10.2026, und das Ergebnis ist kleiner als jede Vermutung: von den 23 APP_VIEWS
 * stehen **22 auch in SEO_NATIVE**, und `route()` prueft SEO_NATIVE zuerst und antwortet dort mit
 * `next()`. Fuer diese 22 ist der Sprachzweig weiter unten unerreichbar. Uebrig bleibt `faq` —
 * und das wird in der Produktion schon vorher von `movedTo()` mit 301 auf /weather-cities
 * geschickt. Faktisch haengt also NUR die Wurzel `/` von der Sprache ab.
 *
 * Alle 23 Hub-Adressen in der Produktion gegengeprueft, `de` gegen `en`, Status UND Rumpf:
 *
 *   /                 de -> 307 /de     en -> 200          <- der einzige Unterschied
 *   /climate /weather-map /weather-cities /travel-weather /hourly-weather /about /contact
 *   /privacy /imprint /search /climate-risk /weather-compare /weather-countries
 *   /weather-history /severe-weather /aviation-weather /professional-weather /weather-copilot
 *   /event-weather /long-range-forecast /weather-map-forecast /weather-records
 *                     de -> 200         en -> 200          Ruempfe BYTE-GLEICH (`cmp`)
 *
 * Das ist auch richtig so: diese Seiten lokalisieren sich clientseitig, und ihre un-praefixierte
 * Adresse ist das, was Canonical, hreflang und Sitemap nennen.
 *
 * WARUM DAS NICHT NUR EINE FUSSNOTE IST: deploy/nginx.conf speist `$wv_lang_sensitive` aus dieser
 * Liste, und `$wv_skip_cache` schaltet darauf den HTML-Cache fuer jeden nicht-englischen Besucher
 * AB. Mit allen 23 Eintraegen umging ein grosser Teil des Publikums dieser Website den
 * Kantencache auf 22 Adressen, deren Antwort gar nicht von der Sprache abhaengt — ausgerechnet auf
 * den meistbesuchten Hub-Seiten, und auch nach der Vergroesserung der Zone auf 12 GB.
 *
 * ABGELEITET, NICHT GEPFLEGT: zwei handgefuehrte Listen waeren genau die Art Dopplung, die
 * auseinanderlaeuft. Wandert eine Ansicht nach SEO_NATIVE, faellt sie hier automatisch heraus, und
 * proxy-drift.test.ts haelt nginx dagegen. (Die erste Fassung dieser Ableitung hatte ich von Hand
 * auf sieben Namen geschaetzt — eine Regex hatte SEO_NATIVE zu frueh abgeschnitten. Der Drift-Test
 * hat es sofort gefangen; genau dafuer ist er da.)
 */
export const LANG_SENSITIVE_VIEWS = new Set([...APP_VIEWS].filter((v) => !SEO_NATIVE.has(v)));

const COOKIE = "weathervio.locale";

/**
 * Stamp the locale cookie ONLY when the request already carries a DIFFERENT one.
 *
 * A Set-Cookie header makes the response uncacheable — nginx refuses to store it
 * (`proxy_no_cache $upstream_http_set_cookie`) — so whoever gets stamped pays for a full
 * re-render on the frontend Node, which is the measured bottleneck.
 *
 * The first version of this guard skipped the stamp when the cookie already held the route
 * language, which fixed the returning visitor and missed the case that matters most: a CRAWLER
 * sends no cookie at all, so `undefined !== lang` was true on every request and every /<lang>/
 * page was stamped anyway. Measured live 25.08.2026: /weather/france/lyon went MISS → HIT → HIT
 * while /de/weather/germany/berlin answered MISS, MISS, MISS — the entire localized tree, 33 of
 * the site's 34 language surfaces, never reached the edge cache.
 *
 * So "no cookie" is now also a reason NOT to stamp, and nothing is lost by it:
 *   • a JS visitor writes the cookie themselves — LocaleRedirect reads the URL segment and calls
 *     setCode(), which sets `weathervio.locale` client-side (see lib/i18n);
 *   • a no-JS visitor keeps their language through `pick()`, which falls back to Accept-Language
 *     when there is no cookie;
 *   • a crawler never wanted a cookie and now gets a cacheable response.
 * What remains stamped is the one case the server genuinely knows better: a visitor whose stored
 * language disagrees with the URL they just opened.
 */
function stampLocale(res: NextResponse, req: NextRequest, lang: string): NextResponse {
  const current = req.cookies.get(COOKIE)?.value;
  if (current !== undefined && current !== lang) {
    res.cookies.set(COOKIE, lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}

// NOTE: the app-view URLs were renamed to descriptive weather-bearing paths (e.g.
// /outlook → /weather-map-forecast, /beach → /beach-weather). Because the app was never
// published, there are NO indexed old URLs to preserve — so no old→new 301 map is kept.
// Every internal link, the sitemap and hreflang emit the new URLs directly; the old
// paths simply 404. (If the app were live, we'd reinstate a RENAMED 301 map here.)

/** Lower-cased tag → the canonical casing we serve it under (e.g. "en-us" → "en-US"). */
const BY_LOWER = new Map<string, string>();
for (const l of LOCALES) BY_LOWER.set(l.toLowerCase(), l);

/** Guard against a pathological Accept-Language: parse at most this many entries. */
const MAX_LANG_ENTRIES = 20;

/**
 * Resolve ONE language tag to a locale the app actually serves, or null.
 * Case-insensitive, and falls back to the base subtag, so de-AT → de, zh-Hant-TW → zh,
 * EN-GB → en. Anything we don't ship returns null (the caller then falls back to English).
 */
export function resolveLocale(tag: string | undefined | null): string | null {
  if (typeof tag !== "string") return null;
  const lower = tag.trim().toLowerCase();
  if (!lower || lower === "*") return null;
  const exact = BY_LOWER.get(lower);
  if (exact) return exact; // e.g. en-US
  const base = lower.split("-")[0];
  return BY_LOWER.get(base) ?? null; // e.g. de-AT → de
}

/**
 * Best supported language from an Accept-Language header, honouring QUALITY values.
 * Browsers normally send their preference in descending q order, but the header is
 * explicitly quality-ordered ("en;q=0.3, de;q=0.9" means German), so we sort rather than
 * trusting position — ties keep the original order. Entries with q=0 mean "not acceptable"
 * and are dropped, "*" is ignored, and malformed pieces are skipped instead of throwing.
 * Returns null when the visitor asks for nothing we ship.
 */
export function pickFromAcceptLanguage(header: string | null | undefined): string | null {
  if (typeof header !== "string" || !header) return null;
  const parsed: Array<{ tag: string; q: number; order: number }> = [];
  const parts = header.split(",");
  for (let i = 0; i < parts.length && parsed.length < MAX_LANG_ENTRIES; i++) {
    const [rawTag, ...params] = parts[i].split(";");
    const tag = rawTag.trim();
    if (!tag || tag === "*") continue;
    let q = 1;
    for (const p of params) {
      const m = /^\s*q\s*=\s*(\d+(?:\.\d+)?)\s*$/i.exec(p);
      if (m) {
        const v = Number.parseFloat(m[1]);
        q = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
      }
    }
    if (q > 0) parsed.push({ tag, q, order: i });
  }
  parsed.sort((a, b) => b.q - a.q || a.order - b.order);
  for (const e of parsed) {
    const hit = resolveLocale(e.tag);
    if (hit) return hit;
  }
  return null;
}

/**
 * Best language for a request with no URL prefix, in strict priority order:
 *   1. the saved `weathervio.locale` cookie — an explicit choice always wins,
 *   2. the browser's Accept-Language (quality-ordered, base-subtag tolerant),
 *   3. English.
 * Only languages the app actually ships can be returned; anything else degrades to "en",
 * so the worst case is always a served English page rather than a broken route.
 */
export function pick(req: NextRequest): string {
  try {
    const fromCookie = resolveLocale(req.cookies.get(COOKIE)?.value);
    if (fromCookie) return fromCookie;
    return pickFromAcceptLanguage(req.headers.get("accept-language")) ?? "en";
  } catch {
    return "en"; // never let language detection break a request
  }
}

export function proxy(req: NextRequest): NextResponse {
  // Belt and braces: language routing must never be able to 500 a page. Any unexpected
  // failure falls through to serving the un-prefixed (English) route.
  try {
    return route(req);
  } catch {
    return NextResponse.next();
  }
}

/**
 * Path with a renamed place slug swapped for its current one, or null when nothing moved.
 *
 * A renamed slug is not confined to one URL: the place has its /weather page, the /hourly,
 * /tomorrow, /weekend and /14-days variants, ~18 vertical routes (/heat-stress/…, /uv-index/…)
 * and all of those again under 33 language prefixes — 1,038 renamed places accounted for 175,005
 * URLs in the live sitemap. Rather than enumerate ~80 static rules per place in next.config, this
 * matches the ONE thing they share: the "<country>/<slug>" segment pair. Every route and language
 * is covered by a single lookup, wherever in the path that pair sits.
 *
 * The rename also writes the old slug into place_aliases, so an un-redirected old URL still
 * resolves 200 rather than 404 — this only upgrades that to an explicit 301, which is what
 * consolidates the old URL's signals fastest.
 */
// The scan itself lives in lib/seo/canonical-path so the SITEMAP can apply the very same test —
// a URL the proxy 301s must never be advertised, and a second copy of this logic would drift out
// of step without anything failing.
//
// TWO rules move a path and canonicalPath applies BOTH to a fixed point: the renamed place slug
// above, and a country's non-canonical slug. Thirty of the 248 countries answer under two slugs,
// because the place store indexes them under a different English name than Intl gives us —
// "turkey" vs "turkiye", "the-netherlands" vs "netherlands", "hong-kong" vs "hong-kong-sar-china".
// The resolver accepts both on purpose so no inbound link ever 404s; what it never did was pick
// one. Measured live 31.08.2026: /country/turkey, /best-weather/turkey and /weather-records/turkey
// all answer 200 while naming the /turkiye form as their canonical, and Ahrefs found the site's
// own sitemap advertising eleven such URLs.
//
// Applying both rules together also removes a chain the site built itself: a renamed place under
// an aliased country used to 301 twice, /weather/turkey/<old> → /weather/turkey/<new> →
// /weather/turkiye/<new>. Now it is one hop.
//
// The language prefix is stripped and re-attached here: canonical-path stays free of the i18n
// surface, and this file already owns the locale set.
function movedTo(pathname: string): string | null {
  const parts = pathname.split("/");
  const prefixed = LOCALES.has(parts[1] ?? "");
  const bare = prefixed ? `/${parts.slice(2).join("/")}` : pathname;
  const canonical = canonicalPath(bare);
  if (canonical === bare) return null;
  return prefixed ? `/${parts[1]}${canonical}` : canonical;
}

/**
 * PARENT paths whose children are indexable but which answer nothing themselves.
 *
 * `/country/germany` is in the sitemap and `/weather-maps/rain` names `/weather-map` as its own
 * breadcrumb parent — yet `/country` and `/weather-maps` both answered 404 (measured live,
 * 25.08.2026). A crawler that walks up from a child, and a visitor who edits the URL bar, both hit
 * a dead end on a path the site's own structure says exists.
 *
 * This is NOT the old RENAMED map. That one 301'd nineteen pre-launch aliases and was removed on
 * purpose (main 5589cd2) because none of them had ever been public, so there was nothing to
 * preserve — that reasoning still holds and those paths still 404. These two are different: their
 * CHILDREN are live, indexed and linked, so the parent is a structural hole rather than a
 * historical one. Each target is the hub that already owns those children.
 *
 * A vertical whose parent is missing AND which has no hub to point at gets a real hub instead —
 * see /weather-news and /airport-weather, and the guard in seo/dead-parent-paths.test.ts,
 * which fails on any dynamic route whose parent segment offers neither.
 */
export const PARENT_ALIAS: Record<string, string> = {
  country: "weather-countries",
  "weather-maps": "weather-map",
  // Air-quality history IS air quality, over time. intent-ownership puts them in one family, and
  // /air-quality is a full hub (intro, FAQ, own-city entry) in all 34 languages, so the parent
  // exists — it just was not wired up. Building a second hub for the same subject would compete
  // with the first.
  "air-quality-history": "air-quality",
  // The per-city weather FAQ is a satellite of the city page, not a family of its own: there is no
  // "all FAQs" concept to put on a page. Its parent is where you go to pick a city. A real hub
  // could replace this later — an index of the questions themselves would be a page worth having,
  // but it needs authored prose in 34 languages, and a redirect beats a thin page in the meantime.
  faq: "weather-cities",
};

/**
 * A first segment shaped like a BCP-47 tag (th, hi, id, pt-BR, zh-Hant, zh-Hant-TW) that we do
 * NOT publish — i.e. a foreign language prefix, not a page.
 *
 * `app/(intl)/[lang]` is a ROOT dynamic segment, so it matches any first segment the (en) tree has
 * no static route for. /th/country/france therefore rendered the localized country page with
 * lang="th", which called notFound() — under loading.tsx's Suspense boundary, after the shell had
 * streamed, so the answer was HTTP 200 + noindex + English root metadata. Measured live 13.09.2026
 * on /th, /th/country/france, /hi/country/germany, /id/country/germany: a soft-404 family that any
 * scraper or hand-typed URL can mint by the hundred thousand (every route × every ISO 639 code).
 *
 * The [lang] layout now calls notFound() itself (above the boundary → a real 404), but a notFound()
 * thrown from a ROOT layout has no boundary to render into and comes out as Next's bare error
 * document. Answering here instead routes the request onto a path no route matches, which Next
 * serves with app/global-not-found.tsx — the branded 404, status 404, before any rendering.
 * 404, not a 301 to the bare path: none of these languages was ever published, so there are no
 * signals to move, and a redirect would advertise a URL family we never want crawled.
 *
 * Top-level routes that happen to fit the pattern are excluded explicitly; the guard test
 * (proxy-unsupported-locale.test.ts) lists app/ and app/(en)/ and fails on any new one.
 */
const LOCALE_SHAPED = /^[a-z]{2,3}(?:-[a-z]{4})?(?:-(?:[a-z]{2}|\d{3}))?$/i;
export const RESERVED_TOP = new Set(["api", "og"]);
export function isUnsupportedLocalePrefix(seg1: string): boolean {
  return (
    LOCALE_SHAPED.test(seg1) &&
    !LOCALES.has(seg1) &&
    !RESERVED_TOP.has(seg1) &&
    !APP_VIEWS.has(seg1) &&
    !SEO_NATIVE.has(seg1) &&
    !SEO_NATIVE_SUBPAGE_ONLY.has(seg1)
  );
}
/** Two segments, and no app/(intl)/[lang]/<child> named like the second — matches NO route. */
export const UNSUPPORTED_LOCALE_TARGET = "/_unsupported-locale/404";

/**
 * Dasselbe Mittel fuer einen Unterhub-Slug, der nie eine Seite sein kann (siehe
 * lib/seo/subhub-vocab.ts): auf einen Pfad umschreiben, den keine Route trifft, damit Next mit
 * app/global-not-found.tsx antwortet — **Status 404, vor dem ersten Byte**. Im Baum selbst ist es
 * dafuer zu spaet, denn `notFound()` im Seitenkoerper liegt unter der loading.tsx-Grenze.
 *
 * Eigenes Ziel, nicht UNSUPPORTED_LOCALE_TARGET: im Zugriffslog sollen die beiden Ursachen
 * auseinanderzuhalten sein. Die Bedingung ist dieselbe — zwei Segmente, und kein
 * app/(intl)/[lang]/<child> heisst wie das zweite.
 */
export const UNKNOWN_SUBHUB_TARGET = "/_unknown-subhub/404";

function route(req: NextRequest): NextResponse {
  const url = req.nextUrl;
  const parts = url.pathname.split("/"); // ["", seg1, seg2, …]
  const seg1 = parts[1] ?? "";
  const seg2 = parts[2] ?? "";

  // A language prefix we don't publish → the branded 404 (see isUnsupportedLocalePrefix). First,
  // so no later rule can turn a foreign prefix into a redirect or a rendered page.
  if (isUnsupportedLocalePrefix(seg1)) {
    const dest = url.clone();
    dest.pathname = UNSUPPORTED_LOCALE_TARGET;
    dest.search = "";
    return NextResponse.rewrite(dest);
  }

  // Renamed place slug and/or a country's non-canonical slug → ONE 301 to the current URL,
  // before any language handling: both moves are orthogonal to the locale, and settling them
  // first keeps the rules from interleaving.
  const moved = movedTo(url.pathname);
  if (moved) {
    const dest = url.clone();
    dest.pathname = moved;
    // 301, not the default 307: this is a permanent move of a canonical URL. A temporary
    // redirect would leave the old URL in the index competing with the new one.
    return NextResponse.redirect(dest, 301);
  }

  // THE REDUNDANT ENGLISH PREFIX. English is the un-prefixed surface: every canonical tag, the
  // hreflang cluster (x-default and `en` both point at the bare path), the sitemap and
  // localePath() all agree on that — and yet /en/<path> answered 200, because the branch below
  // REWRITES it onto the same page. That made a second, complete copy of the English site
  // crawlable, and Google took it: on 27.08.2026 the URL inspector reported
  // /en/event-weather as "Seite ist indexiert" and the performance report credited it with 1,053
  // impressions — more than any other page — while its canonical named /event-weather. A
  // canonical only expresses a preference; a 301 settles it, and it stops the crawler spending a
  // second budget on the twin.
  //
  // Placed before every other rule so the rest operate on the canonical shape. stampLocale keeps
  // today's cookie semantics exactly: a visitor whose cookie says something else has explicitly
  // asked for English by following this URL, so the cookie moves and the un-prefixed page then
  // serves English; a visitor (or crawler) with no cookie gets no Set-Cookie, so nothing here
  // becomes uncacheable.
  if (seg1 === "en" || seg1 === "en-US") {
    const dest = url.clone();
    dest.pathname = parts.length <= 2 ? "/" : "/" + parts.slice(2).join("/");
    return stampLocale(NextResponse.redirect(dest, 301), req, seg1);
  }

  // EIN UNTERHUB-SLUG, DER NIE EINE SEITE SEIN KANN → echter 404, hier und nicht im Baum.
  //
  // Nach dem /en-301 (der Zwilling wird erst kanonisch) und nach movedTo (ein umbenannter Slug
  // behaelt seinen 301), vor der Sprachbehandlung: die Pruefung gilt fuer die un-prefixierte
  // Adresse genauso wie fuer alle 34 Sprachpraefixe, und das sind dieselben drei Pfadsegmente.
  // Reine Zeichenketten-Suche, kein Datenzugriff — siehe lib/seo/subhub-vocab.ts.
  {
    const unprefixed = LOCALES.has(seg1) ? "/" + parts.slice(2).join("/") : url.pathname;
    if (isUnknownSubhubPath(unprefixed)) {
      const dest = url.clone();
      dest.pathname = UNKNOWN_SUBHUB_TARGET;
      dest.search = "";
      return NextResponse.rewrite(dest);
    }
  }

  // A bare parent path with no page of its own → the hub that owns its children. Before the
  // language handling, so /de/country lands on /de/weather-countries in one hop rather than two.
  const aliasSeg = LOCALES.has(seg1) ? seg2 : seg1;
  const aliasAt = LOCALES.has(seg1) ? 2 : 1;
  if (PARENT_ALIAS[aliasSeg] && parts.length === aliasAt + 1) {
    const dest = url.clone();
    dest.pathname = LOCALES.has(seg1) ? `/${seg1}/${PARENT_ALIAS[aliasSeg]}` : `/${PARENT_ALIAS[aliasSeg]}`;
    return NextResponse.redirect(dest, 301);
  }

  if (LOCALES.has(seg1)) {
    // Already prefixed. A /<seoLang>/<seoRoute> path renders natively under app/(intl)/[lang]/.
    // seg2 === "" is the bare /<lang> ROOT. It used to fall through to the rewrite below and
    // render `/`, which served the ENGLISH title, description and H1 on every localized home URL
    // — the exact text a search result shows, on the site's most authoritative page. It now has a
    // native twin (app/(intl)/[lang]/page.tsx) with its own metadata and hreflang cluster.
    // Sub-page-only native: the BARE hub is client-localized (falls through to the rewrite), but a
    // per-place sub-path renders its localized twin under app/(intl)/[lang]/<view>/<param>.
    const subPageNative = SEO_NATIVE_SUBPAGE_ONLY.has(seg2) && parts.length > 3;
    if (SEO_LANGS.has(seg1) && (SEO_NATIVE.has(seg2) || seg2 === "" || subPageNative)) {
      // Hub-only native views localize the BARE hub only; a sub-path (…/<view>/<slug>) has no
      // localized twin, so let it fall through to the rewrite below (serves the English sub-page,
      // which self-canonicalises) rather than 404 under app/(intl)/[lang].
      const hubOnlySubPath = SEO_NATIVE_HUB_ONLY.has(seg2) && parts.length > 3;
      if (!hubOnlySubPath) {
        const res = stampLocale(NextResponse.next(), req, seg1);
        return res;
      }
    }
    // App view (or /en[-US]/<seoRoute>, or the prefixed root): strip the prefix and
    // let the top-level route render. The URL bar keeps /<lang>/… — the client
    // LocaleProvider reads it. Only rewrite paths we actually own.
    if (seg2 === "" || APP_VIEWS.has(seg2) || SEO_NATIVE.has(seg2)) {
      const dest = url.clone();
      dest.pathname = parts.length <= 2 ? "/" : "/" + parts.slice(2).join("/");
      const res = stampLocale(NextResponse.rewrite(dest), req, seg1);
      return res;
    }
    // Unknown segment under a locale prefix (e.g. a metadata route) → leave it.
    return NextResponse.next();
  }

  // No locale prefix.
  // Un-prefixed SEO route (/weather/…) stays the EN x-default — leave it (SEO-safe).
  if (SEO_NATIVE.has(seg1)) return NextResponse.next();

  // An in-app view (/climate) or the root (/): NON-English visitors go to their /<lang>/
  // route so the language is visible in the URL. English — the x-default / canonical surface,
  // and Googlebot's default (no cookie, no/en Accept-Language) — MUST stay on the un-prefixed
  // route and return 200: these un-prefixed URLs are exactly what the pages declare as their
  // canonical + hreflang and what the sitemap lists, so redirecting them (the old behaviour)
  // made every canonical/sitemap URL a 307 → "Page with redirect" in Search Console. Serving
  // 200 directly keeps canonical == served URL.
  if (seg1 === "" || APP_VIEWS.has(seg1)) {
    const lang = pick(req);
    // DIESE Antwort haengt von `Accept-Language` ab — und nur diese. Ob hier 200 oder 307 steht,
    // entscheidet `pick()` aus dem Header (und dem Cookie). Ohne die Zusage darf ein gemeinsamer
    // Zwischenspeicher die englische 200 an einen deutschen Besucher weiterreichen und
    // verschluckt damit die Umleitung. Gemessen am 12.10.2026 nannte `Vary` nur
    // `Accept-Encoding` und die RSC-Felder.
    //
    // NUR hier, nicht global: die ~131.735 Ortsseiten haengen NICHT von der Sprache ab (sie
    // steht im Pfad), und ein `Vary` auf denen wuerde jeden Zwischenspeicher sinnlos zersplittern.
    //
    // Das COOKIE steht bewusst NICHT drin, obwohl `pick()` es zuerst liest. `Vary: Cookie` macht
    // jede Antwort faktisch unteilbar — jeder Besucher traegt andere Kekse —, und dieselbe
    // Unterscheidung trifft die Kante bereits praeziser: `$wv_cookie_foreign` in deploy/nginx.conf
    // teilt in ZWEI Eimer (englisch / moeglicherweise nicht) statt in tausende.
    //
    // Und darum traegt deploy/nginx.conf seit derselben Aenderung `Vary` in
    // `proxy_ignore_headers`: nginx wuerde sonst nach dem ROHEN Headerwert schluesseln, und davon
    // gibt es pro Browser einen eigenen. Die beiden Aenderungen gehoeren zusammen.
    const vary = "Accept-Language";
    if (lang === "en" || lang === "en-US") {
      const res = NextResponse.next();
      res.headers.append("Vary", vary);
      return res;
    }
    const dest = url.clone();
    dest.pathname = `/${lang}${url.pathname === "/" ? "" : url.pathname}`;
    const res = NextResponse.redirect(dest);
    res.headers.append("Vary", vary);
    return res;
  }

  // Anything else (metadata, unknown) → untouched.
  return NextResponse.next();
}

export const config = {
  // Skip API, Next internals, and any file with an extension (assets/metadata files).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap|.*\\..*).*)"],
};
