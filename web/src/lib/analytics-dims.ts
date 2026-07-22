import "server-only";
// Server-side derivation of the aggregated, ANONYMOUS analytics dimensions from a view beacon.
// No IP is stored, no per-visit row is written — the /api/views route folds these into the
// bounded page_stats + dim_stats counters. Everything here is pure + allocation-light (hot path).

// All 34 SEO locales incl. "en" (the explicit /en/ prefix is an alternate of the bare canonical
// English page, so it must fold to the same page key — the bare path stays English by default).
const LOCALES = new Set([
  "en", "de", "es", "fr", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi",
  "nb", "bg", "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa",
  "ja", "zh", "ko", "vi",
]);

/** Canonical page key: drop query/hash, strip a leading locale segment, collapse + cap. So
 *  /de/weather/berlin?x=1 and /en/weather/berlin both fold to /weather/berlin (language is a
 *  SEPARATE dimension). Returns "/" for the home page. Bounded to keep table cardinality sane. */
export function normalizePagePath(raw: string): string {
  let p = (raw || "/").split("?")[0].split("#")[0].trim().toLowerCase();
  // Restrict to URL-path-safe characters (the app's canonical routes are ASCII
  // slugs). Without this an unauthenticated beacon could persist ARBITRARY strings
  // into the bounded page_stats store — table bloat + dashboard pollution (CWE-770).
  // Mirrors normalizeView's charset guard; collapses repeated slashes.
  p = p.replace(/[^a-z0-9/_.-]+/g, "").replace(/\/{2,}/g, "/");
  if (!p.startsWith("/")) p = "/" + p;
  const segs = p.split("/").filter(Boolean);
  if (segs.length && LOCALES.has(segs[0])) segs.shift();
  const path = "/" + segs.join("/");
  return (path === "/" ? "/" : path.replace(/\/+$/, "")).slice(0, 128);
}

/** Category = first path segment of the normalized path (or "home"). */
export function categoryOf(normalizedPath: string): string {
  const seg = normalizedPath.split("/").filter(Boolean)[0];
  return (seg || "home").slice(0, 40);
}

/** Visitor language = a leading locale segment of the RAW (un-normalized) path, else "en". */
export function langFromPath(raw: string): string {
  const seg = (raw || "").split("?")[0].split("/").filter(Boolean)[0];
  return seg && LOCALES.has(seg) ? seg : "en";
}

/** Coarse device class from the User-Agent — the only UA use (not stored raw). */
export function deviceFromUa(ua: string): "bot" | "mobile" | "tablet" | "desktop" {
  const s = (ua || "").toLowerCase();
  if (/bot|crawl|spider|slurp|bingpreview|headless|lighthouse|preview/.test(s)) return "bot";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(s)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/.test(s)) return "mobile";
  return "desktop";
}

/** Search-engine name from the referrer host, or null if it isn't a known search engine. */
export function engineFromHost(host: string): string | null {
  const h = (host || "").toLowerCase().replace(/^www\./, "");
  if (!h) return null;
  if (h.includes("google.")) return "google";
  if (h.includes("bing.com")) return "bing";
  if (h.includes("duckduckgo.")) return "duckduckgo";
  if (h.includes("yahoo.")) return "yahoo";
  if (h.includes("yandex.")) return "yandex";
  if (h.includes("baidu.com")) return "baidu";
  if (h.includes("ecosia.org")) return "ecosia";
  if (h.includes("brave.com") || h.includes("search.brave")) return "brave";
  if (h.includes("startpage.com")) return "startpage";
  if (h.includes("qwant.com")) return "qwant";
  return null;
}

const SOCIAL = /(facebook|fb\.com|instagram|twitter|t\.co|x\.com|reddit|linkedin|pinterest|tiktok|youtube|youtu\.be|whatsapp|telegram|threads\.net)/;

/** Click source = how the visit arrived. `refHost` empty = direct; same host = internal;
 *  a search engine = organic; a social host = social; anything else = referral. */
export function sourceFromRef(refHost: string, ownHost: string): "direct" | "internal" | "organic" | "social" | "referral" {
  const h = (refHost || "").toLowerCase().replace(/^www\./, "");
  if (!h) return "direct";
  if (ownHost && h === ownHost.toLowerCase().replace(/^www\./, "")) return "internal";
  if (engineFromHost(h)) return "organic";
  if (SOCIAL.test(h)) return "social";
  return "referral";
}

/** Coarse ISO country code from a CDN/proxy geo header (Cloudflare/Vercel/nginx-geoip/custom),
 *  else "XX". No IP is read or stored — only a pre-derived country header if the edge sets one. */
export function countryFromHeaders(get: (name: string) => string | null): string {
  const raw = (get("cf-ipcountry") || get("x-vercel-ip-country") || get("x-geo-country") || get("x-country") || "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(raw) ? raw : "XX";
}

/** Parse a referrer URL's host safely (empty string on any failure). */
export function hostOf(ref: string): string {
  try { return ref ? new URL(ref).host : ""; } catch { return ""; }
}
