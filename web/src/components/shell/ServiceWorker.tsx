"use client";

import { useEffect } from "react";
import { APP_VERSION } from "@/lib/version";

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

    // MIT DER APP-VERSION IN DER URL (19.09.2026). Zwei Wirkungen, beide noetig:
    //
    //   1. Der Worker liest sie und benennt seine Caches danach, also raeumt sein `activate`
    //      nach jedem Deploy den kompletten alten Bestand weg. Vorher hiess der Cache fest
    //      „v4", ueberlebte jeden Deploy, und Besucher bekamen v1.27.2, waehrend der Server
    //      v1.28.8 hielt — nur ein `unregister()` von Hand half.
    //   2. Die Skript-URL aendert sich mit jedem Build. Der Browser prueft `/sw.js` zwar
    //      ohnehin auf Aenderung, aber eine neue URL macht daraus eine Gewissheit und keine
    //      Frage des HTTP-Caches.
    let reg: ServiceWorkerRegistration | undefined;
    const register = () => {
      navigator.serviceWorker
        .register(`/sw.js?v=${encodeURIComponent(APP_VERSION)}`)
        .then((r) => {
          reg = r;
        })
        .catch(() => {
          // Registration failures are non-fatal — the app works without the SW.
        });
    };

    // Ein Tab, der tagelang offen steht, fragt von sich aus nie nach. Beim Zurueckkehren auf
    // den Tab nachsehen — zusammen mit skipWaiting/claim im Worker uebernimmt die neue Fassung
    // dann beim naechsten Neuladen, ohne dass jemand etwas deregistrieren muss.
    const check = () => {
      if (document.visibilityState === "visible") void reg?.update().catch(() => {});
    };
    document.addEventListener("visibilitychange", check);

    if (document.readyState === "complete") {
      register();
      return () => document.removeEventListener("visibilitychange", check);
    }
    window.addEventListener("load", register, { once: true });
    return () => {
      window.removeEventListener("load", register);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  return null;
}
