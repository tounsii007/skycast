"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker (`/public/sw.js`) — but ONLY in
 * production. In dev we deliberately skip registration so the SW can never cache
 * stale module graphs or fight Next's HMR / fast-refresh.
 *
 * The SW gives the app a real offline *shell* (chrome + hashed assets + an
 * offline fallback page); it never caches /api/* responses, so live weather
 * freshness stays owned by the client's existing localStorage cache.
 *
 * Renders nothing — it's a mount-time side effect dropped into the root layout.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    // Register after load so the SW install never competes with first paint.
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration failures are non-fatal — the app works without the SW.
      });
    };

    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
