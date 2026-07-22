"use client";

// Frontend view counter. Mounted once in the AppShell, it beacons one hit to
// POST /api/views on every view load — the initial page (effect on mount) and every
// client navigation (pathname change). Session-independent: there is no dedupe across
// loads, so the backend total reflects raw visits per view (which is the point —
// "which screens are most visited"). De-dupes only same-pathname effect re-runs
// (React strict-mode double-invoke) so one navigation = one hit.
//
// Uses navigator.sendBeacon (non-blocking, survives unload) with a keepalive fetch
// fallback. Analytics must NEVER break the app, so every failure is swallowed.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Mirrors SEO_LANGS in lib/seo/i18n-seo (kept inline to avoid pulling the heavy SEO
// dictionary into the client bundle). Locale-prefixed routes like /de/weather/... map
// to the same view ("weather") as the unprefixed English route.
const LOCALES = new Set([
  "de", "es", "fr", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi",
  "nb", "bg", "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa",
]);

/** Normalized screen name from a pathname: locale prefix dropped, first segment, or "home". */
function viewFromPath(path: string): string {
  const segs = path.split("/").filter(Boolean);
  if (segs.length > 0 && LOCALES.has(segs[0])) segs.shift();
  return segs[0] || "home";
}

export function ViewTracker(): null {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === lastPath.current) return;
    // `entry` = the first beacon of this SPA session (initial page load), vs a later client
    // navigation. The server records the acquisition dimensions (country/lang/device/engine/
    // source) only on entry, so they count sessions — document.referrer is fixed for the session.
    const entry = lastPath.current === null;
    lastPath.current = pathname;
    const view = viewFromPath(pathname);
    const ref = entry && typeof document !== "undefined" ? document.referrer || "" : "";
    const body = JSON.stringify({ view, path: pathname, ref, entry });
    try {
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/views", new Blob([body], { type: "application/json" }));
      } else {
        void fetch("/api/views", {
          method: "POST",
          body,
          keepalive: true,
          headers: { "content-type": "application/json" },
        }).catch(() => {});
      }
    } catch {
      /* never let view tracking surface an error to the user */
    }
  }, [pathname]);

  return null;
}
