"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker (`/public/sw.js`) — ONLY in production, so it
 * can never cache a stale module graph or fight Next's HMR in dev. The SW gives the
 * app a real offline shell + PWA installability; it never caches /api/* (weather
 * freshness stays server-owned). Renders nothing.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Non-fatal — the app works without the SW.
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
