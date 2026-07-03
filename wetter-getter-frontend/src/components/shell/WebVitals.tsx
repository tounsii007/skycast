"use client";

import { useReportWebVitals } from "next/web-vitals";

// Field Core Web Vitals reporter — beacons the real-user LCP/INP/CLS/FCP/TTFB to
// /api/vitals (first-party Postgres aggregate) as each metric finalizes. Anonymous
// metric name+value+rating only, no cookie, no PII; same-origin so no CSP/preflight.
// sendBeacon survives page unload. Pure measurement of the vitals Google ranks on
// (the Meteored blueprint), owned first-party instead of only in a third-party tool.
export function WebVitals() {
  useReportWebVitals((metric) => {
    try {
      const body = JSON.stringify({ name: metric.name, value: metric.value, rating: metric.rating, id: metric.id });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/vitals", new Blob([body], { type: "application/json" }));
      } else {
        void fetch("/api/vitals", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
      }
    } catch {
      /* best-effort */
    }
  });
  return null;
}
