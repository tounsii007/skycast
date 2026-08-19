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
 *  mismatch a freshly-generated CSP header and blank every page. There are NO external
 *  ad/script origins (AdSense is used only for revenue REPORTING, not on-page), so
 *  'unsafe-inline' does not widen script loading to any third party. Compensating
 *  controls keep residual XSS risk low: all ~50 inline JSON-LD blocks escape `<`
 *  (jsonld.ts, unit-tested), every data/img/connect origin collapses to 'self'
 *  (all upstreams proxied server-side), and object-src/base-uri/frame-src/
 *  frame-ancestors are locked down below. Revisit if the HTML edge-cache strategy
 *  changes (then a middleware nonce becomes viable). style-src 'unsafe-inline' is
 *  required for Tailwind/framer-motion/MapLibre inline styles. */
function contentSecurityPolicy(): string {
  const dev = process.env.NODE_ENV !== "production";
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    "frame-ancestors": ["'none'"], // mirrors X-Frame-Options: DENY (who may embed US)
    "frame-src": ["'none'"], // the app embeds no iframes → block any injected one
    "form-action": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Tiles + flags are now same-origin (served by /api/tiles), so 'self' covers
    // them; data:/blob: remain for inline icons and MapLibre's blob textures.
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    "worker-src": ["'self'", "blob:"], // MapLibre GL spins up a blob web worker
    "connect-src": [
      "'self'", // every data/tile fetch goes through our same-origin /api/* routes
      ...(WEATHERVIO_API_ORIGIN ? [WEATHERVIO_API_ORIGIN] : []), // optional backend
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

const nextConfig: NextConfig = {
  ...redisCache,
  // Self-contained server bundle (.next/standalone/server.js) for a slim runtime
  // container image — see the root Dockerfile.
  output: "standalone",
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
    return [
      { source: "/airwatch/:path*", destination: `${AIRWATCH_ORIGIN}/:path*` },
    ];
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
      { source: "/:path*", headers: securityHeaders },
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
    ];
  },
};

export default nextConfig;
