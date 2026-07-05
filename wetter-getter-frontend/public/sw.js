/*
 * WetterGetter.de offline service worker.
 *
 * GOAL: a real offline *shell* (chrome + hashed JS/CSS + icons + an offline
 * fallback page) and PWA installability — WITHOUT ever caching live weather data.
 * Weather freshness stays with the server (ISR) + Next data cache, so this SW
 * deliberately never touches /api/*.
 *
 * Registered only in production (see src/components/shell/ServiceWorker.tsx) so it
 * never fights the dev server / HMR.
 *
 * Strategy by request class:
 *   - /api/*                       → BYPASS (always network, never cached).
 *   - /_next/static/*  (immutable) → cache-first (content-hashed, safe forever).
 *   - navigations (HTML documents) → network-first → cached shell → offline page.
 *   - other same-origin GETs       → stale-while-revalidate (icons, svg, fonts, flags).
 *   - cross-origin                 → BYPASS.
 */

const VERSION = "v1";
const PRECACHE = `wettergetter-precache-${VERSION}`;
const RUNTIME = `wettergetter-runtime-${VERSION}`;

// Shell warmed at install: the German home document + a manifest icon so a cold
// offline launch still renders the chrome (root "/" 308-redirects to "/de").
const PRECACHE_URLS = ["/de", "/icon-192.png"];
const OFFLINE_URL = "/__offline";

// Self-contained offline page — no external assets, so it always renders.
const OFFLINE_HTML = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Offline — WetterGetter.de</title>
<style>
  :root { color-scheme: dark; }
  html, body { margin: 0; height: 100%; }
  body {
    display: flex; align-items: center; justify-content: center;
    background: #020817; color: #e8edf9;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    text-align: center; padding: 2rem;
  }
  .card { max-width: 28rem; }
  h1 { font-size: 1.35rem; font-weight: 650; margin: 0 0 0.5rem; }
  p { margin: 0 0 1.25rem; color: #93a0bd; line-height: 1.5; }
  button {
    appearance: none; border: 1px solid rgba(255,255,255,.14);
    background: rgba(255,255,255,.06); color: #e8edf9;
    border-radius: 0.85rem; padding: 0.6rem 1.1rem; font: inherit;
    font-weight: 550; cursor: pointer;
  }
  button:hover { background: rgba(255,255,255,.1); }
</style>
</head>
<body>
  <div class="card">
    <h1>Du bist offline</h1>
    <p>WetterGetter.de erreicht gerade kein Netzwerk. Sobald du wieder verbunden bist, lade die Seite neu für aktuelle Daten.</p>
    <button onclick="location.reload()">Erneut versuchen</button>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      await cache.put(
        OFFLINE_URL,
        new Response(OFFLINE_HTML, { headers: { "content-type": "text/html; charset=utf-8" } }),
      );
      // Best-effort precache — never let one 404 abort install.
      await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== PRECACHE && k !== RUNTIME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  return cached || (await network) || Response.error();
}

async function navigationHandler(request) {
  const cache = await caches.open(PRECACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put("/de", response.clone());
    return response;
  } catch {
    return (
      (await cache.match(request)) ||
      (await cache.match("/de")) ||
      (await cache.match(OFFLINE_URL)) ||
      new Response(OFFLINE_HTML, { headers: { "content-type": "text/html; charset=utf-8" } })
    );
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept the data layer — freshness is owned by the server (ISR), not here.
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(navigationHandler(request));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, RUNTIME));
    return;
  }
  event.respondWith(staleWhileRevalidate(request, RUNTIME));
});
