/*
 * Weathervio offline service worker.
 *
 * GOAL: give the app a real offline *shell* — the page chrome, fonts, icons and
 * hashed JS/CSS load when the network is gone — WITHOUT ever caching live weather
 * data. Weather freshness is owned elsewhere (the client's localStorage cache),
 * so this SW deliberately never touches /api/*.
 *
 * Registered only in production (see src/components/shell/ServiceWorker.tsx), so
 * it never interferes with the dev server / HMR.
 *
 * Strategy by request class:
 *   - /api/*                      → BYPASS (no fetch interception; always network,
 *                                   never cached — weather staleness is separate).
 *   - /_next/static/*  (immutable)→ cache-first (content-hashed, safe forever).
 *   - navigations (HTML documents)→ network-first, fall back to cached shell, then
 *                                   a synthesized offline page.
 *   - other same-origin GETs      → stale-while-revalidate (icons, svg, fonts).
 *   - cross-origin                → BYPASS (let the network handle it).
 */

/*
 * DIE VERSION KOMMT AUS DER REGISTRIERUNG, nicht aus dieser Datei (19.09.2026).
 *
 * Befund: Besucher bekamen v1.27.2 ausgeliefert, waehrend der Server v1.28.8 hielt, und erst ein
 * `unregister()` von Hand brachte die neue Fassung. `skipWaiting` und `clients.claim` standen
 * dabei die ganze Zeit hier — sie waren nicht die Ursache. Die Ursache waren zwei andere Dinge:
 *
 *   1. `VERSION` war eine Konstante, die ein Deploy nicht anfasst. Solange sie "v4" hiess,
 *      ueberlebte JEDER Cache jeden Deploy, und `activate` loeschte nur, was nicht "v4" war —
 *      also nichts. Jetzt steht die App-Version in der Registrierungs-URL (`/sw.js?v=1.28.10`),
 *      und der Worker liest sie von dort. Ein Deploy aendert damit die Cache-Namen, und der
 *      Aufraeumer unten wirft alles Alte weg, weil es einen anderen Namen traegt.
 *
 *   2. `navigationHandler` rief ein blankes `fetch(request)`. Das darf der Browser aus SEINEM
 *      HTTP-Cache beantworten — dann war die Antwort „network-first" nur dem Namen nach, und das
 *      alte Dokument kam aus einer Schicht, die dieser Worker gar nicht sieht.
 */
const VERSION = (() => {
  try {
    return new URL(self.location.href).searchParams.get("v") || "v4";
  } catch {
    return "v4";
  }
})();
const PRECACHE = `weathervio-precache-${VERSION}`;
const RUNTIME = `weathervio-runtime-${VERSION}`;

// The minimal shell we can cache at install time. "/" warms the app document so a
// cold offline launch still renders the chrome; the icons back the manifest/PWA.
const PRECACHE_URLS = ["/", "/pwa-icon.svg", "/icon-maskable.svg"];

// Cache key for the synthesized offline fallback document.
const OFFLINE_URL = "/__offline";

// A self-contained offline page — no external assets, so it always renders.
const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Offline — Weathervio</title>
<style>
  :root { color-scheme: dark; }
  html, body { margin: 0; height: 100%; }
  body {
    display: flex; align-items: center; justify-content: center;
    background: #060914; color: #e6ebf5;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    text-align: center; padding: 2rem;
  }
  .card { max-width: 28rem; }
  h1 { font-size: 1.35rem; font-weight: 650; margin: 0 0 0.5rem; }
  p { margin: 0 0 1.25rem; color: #9aa6bf; line-height: 1.5; }
  button {
    appearance: none; border: 1px solid rgba(255,255,255,.14);
    background: rgba(255,255,255,.06); color: #e6ebf5;
    border-radius: 0.85rem; padding: 0.6rem 1.1rem; font: inherit;
    font-weight: 550; cursor: pointer;
  }
  button:hover { background: rgba(255,255,255,.1); }
</style>
</head>
<body>
  <div class="card">
    <h1>You're offline</h1>
    <p>Weathervio can't reach the network right now. Your last-loaded forecast may still be available — reconnect to refresh.</p>
    <button onclick="location.reload()">Try again</button>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      // Seed the offline fallback (a synthesized Response, no network needed).
      await cache.put(
        OFFLINE_URL,
        new Response(OFFLINE_HTML, { headers: { "content-type": "text/html; charset=utf-8" } }),
      );
      // Best-effort precache of the shell URLs — never let one 404 abort install.
      await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Drop caches from older versions so a deploy can't serve stale shells.
      // ALLES weg, was nicht zu DIESEM Build gehoert. Die Namen tragen die App-Version, also
      // trifft das nach jedem Deploy den kompletten alten Bestand — genau das, was vorher nie
      // passierte, weil der Name fest "v4" war.
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== PRECACHE && k !== RUNTIME)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

/** Cache-first: serve from cache, else fetch and store. For immutable assets. */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone());
  return response;
}

/** Stale-while-revalidate: serve cache immediately, refresh in the background. */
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

/** Network-first for navigations: fresh document if online, else cached "/" or
 *  the synthesized offline page so a cold offline launch still renders. */
async function navigationHandler(request) {
  const cache = await caches.open(PRECACHE);
  try {
    // `cache: "reload"` umgeht den HTTP-Cache des Browsers. Ohne das durfte der Browser die
    // Antwort selbst liefern, und „network-first" holte in Wahrheit nichts — das ist der Weg,
    // auf dem ein Dokument aus einem alten Build an diesem Worker vorbei ausgeliefert wurde.
    const response = await fetch(request, { cache: "reload" });
    if (response && response.ok) {
      // Unter der EIGENEN Adresse ablegen, nicht unter "/": vorher ueberschrieb jede besuchte
      // Seite die Hulle, und ein kalter Offline-Start auf "/" zeigte irgendeine Ortsseite.
      cache.put(request, response.clone());
      const path = new URL(request.url).pathname;
      if (path === "/") cache.put("/", response.clone());
    }
    return response;
  } catch {
    return (
      (await cache.match(request)) ||
      (await cache.match("/")) ||
      (await cache.match(OFFLINE_URL)) ||
      new Response(OFFLINE_HTML, { headers: { "content-type": "text/html; charset=utf-8" } })
    );
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only ever handle same-origin GETs. POST/PUT, cross-origin, etc. pass through.
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // NEVER cache or intercept the data layer — weather staleness is handled by the
  // app's own localStorage cache, not here.
  if (url.pathname.startsWith("/api/")) return;

  // App navigations (HTML documents) → network-first with an offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(navigationHandler(request));
    return;
  }

  // Immutable, content-hashed build output → cache-first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, RUNTIME));
    return;
  }

  // Bundled country flags → cache-first (like the hashed build output). They are pinned
  // `immutable` (next.config) and never change for a given code, so once cached they are
  // served from the SW cache with NO network — the /countries grid fires ~250 at once, and
  // re-fetching them under that burst (SWR always hits the network) was dropping some. The
  // component still retries a first-load miss, and the cache-busting `?r=` on those retries is
  // treated as a distinct request so a fresh fetch is made.
  if (url.pathname.startsWith("/flags/")) {
    event.respondWith(cacheFirst(request, RUNTIME));
    return;
  }

  // Everything else same-origin (icons, svg, fonts, manifest) → SWR.
  event.respondWith(staleWhileRevalidate(request, RUNTIME));
});

/*
 * WEB PUSH — severe-weather alerts.
 *
 * The server (see /api/push/send) sends a JSON payload describing the top alert
 * for a subscribed location. We render it as a system notification; a tap focuses
 * an open tab (or opens the deep link). Both handlers fail safe: a malformed or
 * bodyless push still shows a generic notification rather than throwing.
 */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Weathervio";
  const options = {
    body: data.body || "",
    tag: data.tag || "weathervio-alert", // collapse repeat alerts for the same place
    renotify: Boolean(data.renotify),
    icon: data.icon || "/pwa-icon.svg",
    badge: "/pwa-icon.svg",
    data: { url: data.url || "/" },
    requireInteraction: data.severity === "warning",
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // Reuse a tab already on our origin if one is open.
      for (const client of all) {
        if (client.url && new URL(client.url).origin === self.location.origin && "focus" in client) {
          await client.focus();
          if ("navigate" in client && target !== "/") {
            try { await client.navigate(target); } catch { /* cross-doc nav blocked — ignore */ }
          }
          return;
        }
      }
      if (self.clients.openWindow) await self.clients.openWindow(target);
    })(),
  );
});
