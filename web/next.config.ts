import type { NextConfig } from "next";
import os from "node:os";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Shared ISR/fetch cache across the frontend replicas via Redis (cache-handler.cjs) — enabled only
// when REDIS_URL is set (build arg + runtime env; see Dockerfile + docker-compose `redis`). The
// handler falls back to a bounded in-memory Map when Redis is absent/down, so this is a pure upgrade.
const redisCache: Partial<NextConfig> = process.env.REDIS_URL
  ? { cacheHandler: require.resolve("./cache-handler.cjs"), cacheMaxMemorySize: 0 }
  : {};

// Where the airwatch-api flight backend lives (override for prod/remote).
const AIRWATCH_ORIGIN = process.env.AIRWATCH_API_ORIGIN ?? "http://localhost:18080";

// The browser now talks ONLY to this same-origin app. EVERY external origin —
// weather/air/marine/geocode data, reverse-geocode, the world-atlas, the map
// tiles (Carto/Esri/GIBS/RainViewer) and country flags — is reached SERVER-SIDE
// through our own /api/* routes (data proxies + /api/tiles streaming proxy),
// which are not subject to this page CSP. So connect-src and img-src collapse to
// 'self' and there are no upstream origins to enumerate here anymore.

// Optional WEATHERVIO backend the browser may call directly (src/lib/weathervio-api.ts,
// PRIMARY forecast/air source when configured). Only allowed in connect-src when
// configured — and weathervio-api only calls it then — so the default build neither
// contacts nor whitelists a backend that isn't there. The env name MUST match what
// the client code reads: it had drifted to the pre-rebrand NEXT_PUBLIC_SKYCAST_API,
// which CSP-blocked every backend call even with the backend correctly configured.
const WEATHERVIO_API_ORIGIN = (() => {
  const api = process.env.NEXT_PUBLIC_WEATHERVIO_API;
  if (!api) return null;
  try {
    return new URL(api).origin;
  } catch {
    return null;
  }
})();

/** Build the Content-Security-Policy. A wrong value silently breaks the maps, so
 *  the map/data origins are enumerated explicitly. `'unsafe-eval'` and the HMR
 *  websocket are dev-only.
 *
 *  script-src 'unsafe-inline' — ACCEPTED, ARCHITECTURE-CONSTRAINED RISK (audit L5).
 *  It stays because Next's App Router streams per-page inline bootstrap/RSC scripts
 *  (`self.__next_f.push(...)`) whose content varies per response, so they can't be
 *  covered by static hashes; the only alternative is a per-request nonce. A nonce is
 *  infeasible here: SSR HTML is served from a SHARED nginx micro-cache (one cached
 *  body reused for many visitors), so a per-request nonce baked into the HTML would
 *  mismatch a freshly-generated CSP header and blank every page. Compensating controls
 *  keep residual XSS risk low: all ~50 inline JSON-LD blocks escape `<` (jsonld.ts,
 *  unit-tested), every data origin collapses to 'self' (all upstreams proxied
 *  server-side), and object-src/base-uri/frame-ancestors stay locked down below.
 *  Revisit if the HTML edge-cache strategy changes (then a middleware nonce becomes
 *  viable). style-src 'unsafe-inline' is required for Tailwind/framer-motion/MapLibre
 *  inline styles.
 *
 *  GOOGLE AD ORIGINS. This policy used to end at 'self' on the strength of "AdSense is
 *  used only for revenue REPORTING, not on-page". That stopped being true when the
 *  AdSense loader went into <head> on every public page (components/ads/AdSenseScript),
 *  so the origins it needs are enumerated below. Without them the CSP does not degrade
 *  the ad layer, it deletes it: the browser refuses the loader outright (script-src) and
 *  every creative, which AdSense renders in a cross-origin iframe, dies on frame-src
 *  'none'. Note that the parent CSP does NOT reach inside those iframes — each ad
 *  document carries its own — so this widening buys ads without handing advertiser code
 *  any authority over our page. 'unsafe-eval' is deliberately still NOT granted: the
 *  loader itself does not need it. */

// The Google hosts the on-page ad stack actually contacts. Kept as one list per directive
// (rather than a wildcard like *.googlesyndication.com) so every added origin is a
// deliberate, reviewable line.
const AD_SCRIPT_SRC = [
  "https://pagead2.googlesyndication.com", // the adsbygoogle.js loader itself
  "https://tpc.googlesyndication.com", // creative/companion serving
  "https://googleads.g.doubleclick.net", // ad request + fill
  "https://partner.googleadservices.com", // AFS/partner tag
  "https://adservice.google.com", // ad selection
  "https://www.googletagservices.com", // legacy tag services
  "https://ep2.adtrafficquality.google", // Google's invalid-traffic / spam signals
  // Google's consent platform ("Funding Choices"): the CMP loader that shows the EU/UK consent
  // message and issues the Consent Mode 'update'. It was missing, and the browser refused it on
  // every page — console, live 12.09.2026: "Loading the script 'https://fundingchoicesmessages.
  // google.com/i/ca-pub-…' violates … script-src". No CMP means no consent message, so AdSense
  // in the EEA stayed on the Consent Mode defaults (denied) indefinitely.
  "https://fundingchoicesmessages.google.com",
];
const AD_FRAME_SRC = [
  "https://fundingchoicesmessages.google.com", // the CMP renders its message in an iframe
  // AdSense renders EVERY creative into a cross-origin iframe from one of these. pagead2 is
  // easy to miss because it is also the script host: besides serving adsbygoogle.js, the
  // loader immediately opens a hidden same-host iframe of its own, and leaving it out logs
  // "Framing 'https://pagead2.googlesyndication.com/' violates … frame-src" on every page
  // load (observed against this policy before it was listed).
  "https://pagead2.googlesyndication.com",
  "https://googleads.g.doubleclick.net",
  "https://tpc.googlesyndication.com",
  "https://www.google.com",
  // Google's invalid-traffic subsystem frames from either endpoint and rotates between them.
  "https://ep1.adtrafficquality.google",
  "https://ep2.adtrafficquality.google",
];
const AD_CONNECT_SRC = [
  "https://fundingchoicesmessages.google.com", // CMP config + consent-state requests
  // AdSense's client-side performance beacon ("csi_pagead"). Refused on every ad page once the
  // CMP could load (console, 12.09.2026) — harmless to the ad itself, but a CSP error per view.
  "https://csi.gstatic.com",
  "https://pagead2.googlesyndication.com",
  "https://googleads.g.doubleclick.net",
  "https://tpc.googlesyndication.com",
  "https://adservice.google.com",
  "https://ep1.adtrafficquality.google",
  "https://ep2.adtrafficquality.google",
];
// Ahrefs Web Analytics (components/shell/AhrefsAnalytics). ONE origin, needed in TWO directives:
// script-src for the loader, connect-src for the page-view beacon it sends back. Listing only the
// first is the silent half-failure — the tag loads, the install verifies, and every beacon is then
// refused, so no data ever arrives and nothing on the page says why. Kept in sync with
// AHREFS_ANALYTICS_ORIGIN in src/lib/ahrefs-analytics.ts; hardcoded here rather than imported for
// the same reason the ad origins above are: next.config.ts is loaded outside the app's module
// graph, where the "@/" alias does not resolve.
const AHREFS_ANALYTICS_ORIGIN = "https://analytics.ahrefs.com";
function contentSecurityPolicy(): string {
  const dev = process.env.NODE_ENV !== "production";
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    "frame-ancestors": ["'none'"], // mirrors X-Frame-Options: DENY (who may embed US)
    // The app itself embeds no iframes; the ONLY permitted ones are AdSense creatives.
    // 'self': the widget builder (/weather-widget) previews /embed/weather in an iframe.
    "frame-src": ["'self'", ...AD_FRAME_SRC],
    "form-action": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...AD_SCRIPT_SRC,
      AHREFS_ANALYTICS_ORIGIN, // the analytics.js loader
      ...(dev ? ["'unsafe-eval'"] : []),
    ],
    // Keep inline event-handler attributes blocked even though Next's streamed
    // App Router bootstrap scripts require the documented inline-script allowance.
    "script-src-attr": ["'none'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Tiles + flags are now same-origin (served by /api/tiles), so 'self' covers
    // them; data:/blob: remain for inline icons and MapLibre's blob textures.
    // `https:` is here for ad creatives ONLY: an AdSense image ad and its impression
    // pixels come from whichever advertiser CDN won the auction, so the set is not
    // enumerable. Images carry no execution privilege, so this is the one directive
    // where a scheme-wide source is an acceptable trade for a working ad layer.
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:"],
    "worker-src": ["'self'", "blob:"], // MapLibre GL spins up a blob web worker
    "connect-src": [
      "'self'", // every data/tile fetch goes through our same-origin /api/* routes
      ...(WEATHERVIO_API_ORIGIN ? [WEATHERVIO_API_ORIGIN] : []), // optional backend
      ...AD_CONNECT_SRC, // ad requests + viewability/IVT beacons the loader sends
      AHREFS_ANALYTICS_ORIGIN, // Ahrefs Web Analytics page-view beacon
      ...(dev ? ["ws:", "wss:"] : []), // HMR socket
    ],
    "manifest-src": ["'self'"],
  };
  if (!dev) directives["upgrade-insecure-requests"] = [];
  return Object.entries(directives)
    .map(([k, v]) => (v.length ? `${k} ${v.join(" ")}` : k))
    .join("; ");
}

// Baseline security headers applied to every response.
const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy() },
  { key: "X-Frame-Options", value: "DENY" }, // no embedding → clickjacking protection
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only geolocation is used (the "locate me" controls); deny the rest.
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=(), interest-cohort=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // HSTS is only honoured on HTTPS responses, so it's a no-op on local http dev;
  // gate it to production anyway to avoid pinning a localhost cert.
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]
    : []),
];

/**
 * Headers for the embeddable widget document (/embed/*, app/embed/weather/route.ts). It is the ONE
 * route other sites may frame: no X-Frame-Options, frame-ancestors *. It runs no script and loads
 * nothing, so its own policy can be far tighter than the site's.
 */
const EMBED_CSP = "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors *; base-uri 'none'; form-action 'none'";
const embedHeaders = [
  { key: "Content-Security-Policy", value: EMBED_CSP },
  ...securityHeaders.filter((h) => h.key !== "Content-Security-Policy" && h.key !== "X-Frame-Options"),
];

const nextConfig: NextConfig = {
  // The edge reuses the same HTML for browsers, search and link previews. Keep metadata
  // in the initial head for every cache fill, including those started by a browser.
  htmlLimitedBots: /.*/,
  // Useful on constrained review machines: large persistent packs are optional.
  webpack(config) {
    if (process.env.NO_WEBPACK_FS_CACHE === "1") config.cache = false;
    return config;
  },
  ...(process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "1" ? { devIndicators: false as const } : {}),
  // TEMPORAER (nur zum Messen im Worktree): das node_modules ist eine Junction auf den
  // Haupt-Checkout, und Turbopack lehnt einen Symlink ab, der aus der FS-Wurzel zeigt.
  // Per Env geschaltet, damit die Datei unveraendert committet bleibt.
  ...(process.env.WORKTREE_TP_ROOT ? { turbopack: { root: process.env.WORKTREE_TP_ROOT } } : {}),
  ...redisCache,
  // Self-contained server bundle (.next/standalone/server.js) for a slim runtime
  // container image — see the root Dockerfile.
  output: "standalone",
  outputFileTracingIncludes: {
    "/*": ["./public/fonts/*.ttf", "./public/fonts/OFL-*.txt", "./node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf"],
  },
  // SSG at gazetteer scale: each build worker first inflates the ~3.5M-place SEO
  // dataset (world-places) once, so a page's FIRST render in a worker can far
  // exceed the 60s default; the sitemap chunks additionally scan the full set.
  // 300s keeps the build green — pages aren't broken, just heavy (ADR-0003; the
  // durable fix is the SEO→Postgres migration that retires the in-memory set).
  staticPageGenerationTimeout: 300,
  // Each SSG worker holds its own ~2.3 GB copy of the dataset. 7 workers OOM a
  // 16 GB machine; 3 fit a 16 GB one. Build slower but green. Run builds with
  // NODE_OPTIONS=--max-old-space-size=6144 so a worker's V8 heap cap (default
  // ~4 GB) survives dataset + render peaks.
  //
  // Tunable via NEXT_BUILD_CPUS (Dockerfile build-arg): on a RAM-constrained builder
  // the SSG worker_threads DON'T inherit the parent's --max-old-space-size and cap
  // near ~2 GB — just under the ~2.3 GB dataset peak — so they OOM. Setting it to 1
  // collapses page-data collection into the main process, which DOES honor the 6 GB
  // NODE_OPTIONS cap, so a 10–11 GB builder stays green (slower, single-threaded).
  experimental: {
    // Match the verified production setting on memory-constrained builders.
    webpackMemoryOptimizations: true,
    // Serve app/global-not-found.tsx for URLs that match no route. REQUIRED here, not a nicety:
    // the app has TWO root layouts (app/(en) and app/(intl) — see components/shell/RootDocument),
    // and an unmatched URL belongs to neither route group. Without this flag Next falls back to
    // its built-in bare <html><body> shell for /_not-found, which renders NotFoundView OUTSIDE
    // <Providers> — and useLocale() throws there, turning every 404 into a 500.
    globalNotFound: true,
    // Tree-shake the two barrel packages imported by name across the client tree — lucide-react
    // (~120 files) and framer-motion (~40, incl. every above-the-fold dashboard card). Without this
    // a `import { X } from "lucide-react"` can pull the whole barrel into a shared chunk; per-icon/
    // per-export resolution trims the initial client JS. Safe: it only changes how these are
    // resolved, not what renders. (lucide-react is in Next's default list; framer-motion is pinned
    // explicitly so the guarantee doesn't depend on the default set.)
    optimizePackageImports: ["lucide-react", "framer-motion"],
    // No artificial CPU cap: use ALL cores. `next dev` runs on Turbopack (see the
    // dev script) and renders on-demand in the main process — it does NOT spawn the
    // static-generation worker pool this setting gates, so a high core count does
    // not multiply the ~2.3 GB dataset in dev. The only OOM-sensitive path is a
    // LOCAL `next build` (webpack SSG, one dataset copy per worker); the PROD/Docker
    // build already dials that down via `ENV NEXT_BUILD_CPUS=3`, and anyone building
    // locally on a RAM-tight box can export NEXT_BUILD_CPUS to override.
    cpus: Number(process.env.NEXT_BUILD_CPUS) || os.cpus().length,
    // Dev escape hatch: on slow disks the Turbopack persistent FS cache does
    // multi-minute blocking writes that stall the dev server. Set NO_TP_FS_CACHE=1
    // to keep the dev cache in memory only (default behaviour is unchanged).
    ...(process.env.NO_TP_FS_CACHE ? { turbopackFileSystemCacheForDev: false } : {}),
  },
  // Dev escape hatch: run an isolated second dev server (own build dir → own dev
  // lock) alongside another session's server for responsive screenshotting.
  // AUDIT_DISTDIR=.next-audit yields a distinct .next-audit/dev lock. Inert otherwise.
  ...(process.env.AUDIT_DISTDIR ? { distDir: process.env.AUDIT_DISTDIR } : {}),
  // Lock the canonical URL form: no trailing slash (so /weather/x/ 308-redirects to
  // /weather/x rather than relying on the implicit default).
  trailingSlash: false,
  // Same-origin proxy to airwatch-api so the browser never makes a cross-origin
  // request (no CORS setup needed on the airwatch side). `/airwatch/api/flights`
  // → `http://localhost:18080/api/flights`.
  async rewrites() {
    return {
      beforeFiles: [],
      // afterFiles: consulted only for a path that matched NO filesystem route. That is what keeps
      // the IndexNow rule below from shadowing /robots.txt, /ads.txt, /llms.txt or
      // /indexnow-key.txt — every one of them is a route handler and wins outright.
      afterFiles: [
        { source: "/airwatch/:path*", destination: `${AIRWATCH_ORIGIN}/:path*` },
        // IndexNow verification file at the DEFAULT location, /<key>.txt at the site root.
        //
        // The spec lets the file live anywhere as long as each submission names it in
        // `keyLocation`, and lib/seo/indexnow.ts does that — which is why /indexnow-key.txt is
        // the canonical route and why our own submissions verify. Ahrefs Site Audit submits on
        // our behalf WITHOUT a keyLocation, so it checks the default path and reported
        // "Datei nicht gefunden" on 01.09.2026 for a key that was live and correct.
        //
        // The pattern is deliberately narrow: 8–128 chars from the IndexNow key charset, i.e.
        // exactly what lib/seo/indexnow.ts accepts. It cannot match a shorter name, and the
        // handler serves only the configured key — anything else is a 404.
        { source: "/:key([a-zA-Z0-9-]{8,128}).txt", destination: "/api/indexnow-key/:key" },
        // /favicon.ico ist die einzige Icon-URL, die ein Client OHNE Hinweis aus dem <head>
        // abruft — Browser ohne gesetztes rel="icon", Linkvorschauen, Feedreader, Crawler.
        // Die Seite hat keine solche Datei, der Treffer war deshalb eine 404-SEITE: an
        // weathervio.com gemessen 15.279 B HTML samt CSP-Kopf, fuer eine Anfrage, die ein
        // 2.963-B-Zeichen wollte.
        //
        // UMSCHREIBEN, nicht umleiten. Ein 308 waere die sauberere Auskunft, kann hier aber
        // nicht gespeichert werden: `headers()` gilt nachgemessen NICHT fuer Umleitungen
        // (der 308 kam ohne Cache-Control heraus, obwohl ein Eintrag dafuer dastand), und
        // die nginx-Regel fuer diesen Pfad speichert nur 200er. Jede Sonde fiele also wieder
        // auf Node. Als 200 traegt die Antwort dagegen die Kopfzeile unten und liegt an der
        // Kante. Der Typ ist dabei image/svg+xml, nicht image/x-icon — Clients lesen den
        // Content-Type, nicht die Endung, und die bisherige Antwort war ohnehin HTML.
        { source: "/favicon.ico", destination: "/icon.svg" },
      ],
      fallback: [],
    };
  },
  // Renamed place slugs are NOT handled here. They used to be — a static rule per TN place whose
  // slug was the numeric OSM id — but a rename shows up in far more than the base /weather URL:
  // the /hourly, /tomorrow, /weekend and /14-days variants, ~18 vertical routes and all of those
  // again under 33 language prefixes. next.config only ever caught the base path, so the same
  // logical move answered 308 there and nothing at all elsewhere. src/proxy.ts now matches the
  // "<country>/<slug>" segment pair instead, which covers every shape with one lookup and a
  // consistent 301 — and its generated map already contains all 1,183 of the TN rules with
  // identical targets (pinned by proxy-slug-redirect.test.ts).
  async headers() {
    return [
      // Everything except /embed/* keeps DENY; the widget gets its framable set. Next merges ALL
      // matching entries, so the exclusion has to be in the pattern — a later /embed entry could
      // override the CSP value but never remove X-Frame-Options.
      { source: "/:path((?!embed/).*)", headers: securityHeaders },
      { source: "/embed/:path*", headers: embedHeaders },
      {
        // Country-flag SVGs are IMMUTABLE bundled assets: the filename (cc) is stable and a
        // country's flag never changes for a given code. Next serves /public/* with the default
        // `Cache-Control: public, max-age=0`, so a page firing ~250 flags at once revalidated
        // every one on every visit — a network round-trip per flag that, under the HTTP/1.1
        // 6-connection-per-host burst, left some flags unresolved (the empty placeholders in the
        // /countries grid). Pin them "forever" so repeat visits (and warm tabs) re-fetch nothing.
        source: "/flags/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Dieselbe Lage wie bei den Flaggen, andere Ursache: /pwa-icon.svg und
        // /icon-maskable.svg liegen in /public und bekommen deshalb Nexts
        // `Cache-Control: public, max-age=0`. Beide werden vom `install` des Service Workers
        // precacht (public/sw.js), und /pwa-icon.svg dient dem Worker zusaetzlich als
        // `icon` und `badge` jeder Push-Nachricht — ein wiederkehrender Besucher validierte
        // sie bei jedem Deploy und jeder Neuinstallation des Workers neu.
        //
        // `immutable` ist hier ohne Risiko, obwohl das Markenzeichen sich - anders als eine
        // Laenderflagge - aendern KANN: die Dateien stehen ausschliesslich im Manifest
        // (app/manifest.ts) und in sw.js, beide traegt kein Browser dauerhaft im Cache
        // (`/manifest.webmanifest` liefert max-age=0, must-revalidate, und die Worker-URL
        // fuehrt die App-Version). Ein neues Icon braucht deshalb einen neuen Dateinamen -
        // genau wie bei jedem anderen mit Jahresfrist gecachten Asset.
        //
        // Die grosse Masse dieser Abrufe kam von Bots und ist mit v1.34.98 weg (dort steht
        // die Messung). Hier bleibt der Teil, der ECHTE Wiederbesucher betrifft.
        //
        // ZWEI woertliche Eintraege statt eines Musters mit Alternative: Next 16 loest
        // `source` ueber path-to-regexp 8 auf, und dort gibt es die eigene Regex im
        // Parameter (`/:file(a|b)`) nicht mehr. Ein Muster, das nicht greift, faellt hier
        // nicht auf - die Antwort traegt einfach weiter max-age=0.
        source: "/pwa-icon.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/icon-maskable.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // /icon.svg und /apple-icon sind METADATEN-Routen (app/icon.svg, app/apple-icon.tsx),
        // keine /public-Dateien. Next gibt ihnen `public, max-age=0, must-revalidate` — und,
        // an der Produktion gemessen, WEDER ETag NOCH Last-Modified. Eine Revalidierung ohne
        // Validator kann nie mit 304 enden: der Server schickt jedes Mal den ganzen Rumpf.
        // Gemessen an weathervio.com: /icon.svg 2.963 B, /apple-icon 29.745 B, zusammen
        // 32.708 B, die jeder Seitenaufruf eines Wiederbesuchers erneut holt.
        //
        // Die Jahresfrist ist hier aus demselben Grund sicher wie bei /pwa-icon.svg oben, nur
        // traegt den Dateinamen diesmal Next: der <head> verweist auf
        // `/icon.svg?icon.<hash>.svg` und `/apple-icon?<hash>`, und der Hash haengt am INHALT.
        // Nachgemessen, nicht angenommen: ein einziges zusaetzliches Attribut in app/icon.svg
        // schob ihn von `icon.1b13a18ig7f50.svg` auf `icon.0c37q_1onxoks.svg`, ein Kommentar
        // in app/apple-icon.tsx `6a7745c1f628d43f` auf `30372355cd23057d`. Eine neue Marke
        // bekommt also eine neue URL; kein Browser bleibt auf dem alten Zeichen sitzen.
        source: "/icon.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/apple-icon",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // /favicon.ico wird auf /icon.svg umgeschrieben (siehe rewrites()). Die Umschreibung
        // erbt die Kopfzeile des ZIELS nicht — `headers()` entscheidet am angefragten Pfad,
        // und der heisst hier /favicon.ico. Ohne diesen Eintrag traege die Antwort Nexts
        // `max-age=0, must-revalidate` und jede Sonde holte die 2.963 B erneut.
        //
        // KEINE Jahresfrist wie oben: dieser Pfad traegt keinen Inhalts-Hash, ueber den eine
        // neue Marke ankaeme. Ein Tag ist die Grenze, an der das noch stimmt.
        source: "/favicon.ico",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
      // /manifest.webmanifest bleibt ABSICHTLICH bei max-age=0, must-revalidate: der
      // Kommentar bei /pwa-icon.svg stuetzt dessen Jahresfrist genau darauf, dass das
      // Manifest — die einzige Stelle, die diese Datei nennt — bei jedem Besuch neu geholt
      // wird. Eine laengere Frist hier wuerde die Jahresfrist dort unsicher machen.
    ];
  },
};

export default nextConfig;
