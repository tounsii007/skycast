import { NextResponse, type NextRequest } from "next/server";

// App-wide language routing (Next 16 "proxy" = former middleware). Goal: the
// active language is ALWAYS visible in the URL for the in-app views (dashboard,
// /climate, /map, …) — e.g. /de/climate, /en/map — and switching language reloads
// onto the new /<lang>/ route. The big SEO tree (/weather/…, /country/…) keeps its
// existing scheme (en un-prefixed x-default, other langs already /<lang>/…) so the
// ~1.15M canonical URLs are untouched.
//
// Kept self-contained (no shared/client imports) per the proxy guidance; the lists
// mirror lib/i18n (LOCALES), lib/seo/i18n-seo (SEO_LANGS) and app/[lang] (SEO_NATIVE).

const LOCALES = new Set([
  "en", "en-US", "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el",
  "cs", "sk", "hu", "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et",
  "ca", "is", "tr", "ar", "fa", "ja", "zh", "ko", "vi",
]);

// Languages with native /<lang>/ SSR (app/[lang]/…). en/en-US are NOT here — their
// SEO surface is the un-prefixed top-level route (x-default).
const SEO_LANGS = new Set([
  "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "cs", "sk", "hu",
  "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et", "ca", "is", "tr", "ar",
  "fa", "ja", "zh", "ko", "vi",
]);

// First path segment of the SEO routes that have a /<lang>/ counterpart (app/[lang]/…).
const SEO_NATIVE = new Set([
  "weather", "country", "air-quality", "pollen", "best-weather",
  "best-weather-for-camping", "best-weather-for-cycling", "best-weather-for-grilling",
  "best-weather-for-hiking", "best-weather-for-running", "best-time-to-visit", "beach-weather", "ski-weather",
  "weather-maps",
  // App-views with a localized /<lang>/<view> twin (app/[lang]/<view>) — natively
  // translated SSR + reciprocal hreflang instead of the EN-consolidated self-canonical.
  "hourly-weather", "long-range-forecast", "severe-weather", "aviation-weather", "travel-weather", "weather-copilot", "weather-map", "professional-weather", "weather-map-forecast",
]);

// The in-app views (top-level routes with NO language prefix today). These get the
// prefix enforced. Anything not listed here (metadata routes, etc.) is left alone.
const APP_VIEWS = new Set([
  "about", "airport-weather", "aviation-weather", "weather-cities", "climate",
  "weather-compare", "contact", "weather-copilot", "weather-countries", "event-weather", "faq", "weather-history",
  "hourly-weather", "imprint", "long-range-forecast", "weather-map", "weather-news", "outdoor-weather", "weather-map-forecast",
  "privacy", "professional-weather", "search", "severe-weather", "travel-weather", "weather-records",
]);

const COOKIE = "weathervio.locale";

// Renamed app-view URLs → their new descriptive path (Google "simple, descriptive URLs").
// The OLD first-path-segment is 301-redirected to the new one, un-prefixed AND under any
// /<lang>/ prefix, preserving sub-paths (e.g. /outlook/de → /16-day-forecast/de). Keep the
// VIEW_SEO key + the `view` prop unchanged — only the URL moves.
const RENAMED: Record<string, string> = {
  severe: "severe-weather",
  map: "weather-map",
  outlook: "weather-map-forecast",
  "16-day-forecast": "weather-map-forecast",
  longrange: "long-range-forecast",
  travel: "travel-weather",
  copilot: "weather-copilot",
  pro: "professional-weather",
  aviation: "aviation-weather",
  history: "weather-history",
  // IT-U5: hub/app-view URLs given a descriptive weather-bearing path.
  beach: "beach-weather",
  ski: "ski-weather",
  maps: "weather-maps",
  cities: "weather-cities",
  countries: "weather-countries",
  compare: "weather-compare",
  outdoor: "outdoor-weather",
  news: "weather-news",
  airport: "airport-weather",
  hourly: "hourly-weather",
};

/** Best language for a request with no URL prefix: saved cookie → Accept-Language → en. */
function pick(req: NextRequest): string {
  const c = req.cookies.get(COOKIE)?.value;
  if (c && LOCALES.has(c)) return c;
  for (const part of (req.headers.get("accept-language") ?? "").split(",")) {
    const tag = part.split(";")[0].trim();
    if (!tag) continue;
    if (LOCALES.has(tag)) return tag; // exact, e.g. en-US
    const base = tag.split("-")[0].toLowerCase();
    if (LOCALES.has(base)) return base; // base subtag, e.g. de
  }
  return "en";
}

export function proxy(req: NextRequest): NextResponse {
  const url = req.nextUrl;
  const parts = url.pathname.split("/"); // ["", seg1, seg2, …]
  const seg1 = parts[1] ?? "";
  const seg2 = parts[2] ?? "";

  // 301 the OLD app-view paths to their renamed descriptive URL (before any locale logic).
  // Un-prefixed: /severe(/…) → /severe-weather(/…). Prefixed: /<lang>/severe(/…) → /<lang>/severe-weather(/…).
  if (RENAMED[seg1]) {
    const dest = url.clone();
    dest.pathname = "/" + [RENAMED[seg1], ...parts.slice(2)].join("/");
    return NextResponse.redirect(dest, 301);
  }
  if (LOCALES.has(seg1) && RENAMED[seg2]) {
    const dest = url.clone();
    dest.pathname = "/" + [seg1, RENAMED[seg2], ...parts.slice(3)].join("/");
    return NextResponse.redirect(dest, 301);
  }

  if (LOCALES.has(seg1)) {
    // Already prefixed. A /<seoLang>/<seoRoute> path renders natively under app/[lang]/.
    if (SEO_LANGS.has(seg1) && SEO_NATIVE.has(seg2)) {
      const res = NextResponse.next();
      res.cookies.set(COOKIE, seg1, { path: "/", maxAge: 31536000, sameSite: "lax" });
      return res;
    }
    // App view (or /en[-US]/<seoRoute>, or the prefixed root): strip the prefix and
    // let the top-level route render. The URL bar keeps /<lang>/… — the client
    // LocaleProvider reads it. Only rewrite paths we actually own.
    if (seg2 === "" || APP_VIEWS.has(seg2) || SEO_NATIVE.has(seg2)) {
      const dest = url.clone();
      dest.pathname = parts.length <= 2 ? "/" : "/" + parts.slice(2).join("/");
      const res = NextResponse.rewrite(dest);
      res.cookies.set(COOKIE, seg1, { path: "/", maxAge: 31536000, sameSite: "lax" });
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
    if (lang === "en" || lang === "en-US") return NextResponse.next();
    const dest = url.clone();
    dest.pathname = `/${lang}${url.pathname === "/" ? "" : url.pathname}`;
    return NextResponse.redirect(dest);
  }

  // Anything else (metadata, unknown) → untouched.
  return NextResponse.next();
}

export const config = {
  // Skip API, Next internals, and any file with an extension (assets/metadata files).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap|.*\\..*).*)"],
};
