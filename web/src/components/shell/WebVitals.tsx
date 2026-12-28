"use client";

import { useReportWebVitals } from "next/web-vitals";
import { vitalRouteFamily } from "@/lib/vitals-sample";

// Field Core Web Vitals reporter. Streams the real user LCP / INP / CLS / FCP / TTFB
// to Google Analytics via the gtag() that the Consent Mode bootstrap (root layout)
// already defines — no extra library, no new backend, no cookie of its own. This is
// pure measurement: it lets us watch the vitals that Google actually ranks on, per
// route and per device, instead of guessing. Sends nothing until gtag exists (i.e.
// analytics is configured) and carries no personal data — only anonymous metric
// values, flagged non_interaction so it never skews engagement/bounce.
type GtagFn = (command: string, event: string, params: Record<string, unknown>) => void;

const reportVital: Parameters<typeof useReportWebVitals>[0] = (metric) => {
    // 1) First-party OWNED field data → /api/vitals (Postgres aggregate). Independent
    //    of analytics/consent: anonymous metric name+value+rating only, no cookie, no
    //    PII — so we can watch the ranking-relevant vitals even when GA isn't configured
    //    (or a visitor declined analytics). sendBeacon survives page unload.
    try {
      const width = window.innerWidth;
      // Navigation timing entries describe the initial document, even after SPA navigation.
      const navigation = performance.getEntriesByType("navigation")[0];
      const routeFamily = vitalRouteFamily(navigation ? new URL(navigation.name).pathname : window.location.pathname);
      const body = JSON.stringify({ name: metric.name, value: metric.value, rating: metric.rating,
        routeFamily, deviceClass: width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop" });
      // Skip an automated browser before the request is even made. `navigator.webdriver` is set
      // by every CDP/WebDriver-driven Chrome, which is what a rendering crawler is. This is only
      // the cheap first line — a crawler that clears the flag is still dropped SERVER-side by
      // lib/analytics/automated-client, which is the authoritative check; this one just saves the
      // round trip (4.061 of them on 31.08.2026).
      const automated = typeof navigator !== "undefined" && navigator.webdriver === true;
      if (!automated && typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/vitals", new Blob([body], { type: "application/json" }));
      }
    } catch {
      /* best-effort */
    }

    // 2) GA event (only when analytics is configured), for the funnel/segment views.
    const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
    if (typeof gtag !== "function") return;
    gtag("event", metric.name, {
      // CLS is a unitless ratio; scale to an integer so GA's value field is useful.
      value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
      metric_id: metric.id,
      metric_value: metric.value,
      metric_delta: metric.delta,
      metric_rating: metric.rating,
      non_interaction: true,
    });
};

export function WebVitals() {
  useReportWebVitals(reportVital);
  return null;
}
