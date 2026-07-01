"use client";

import { useReportWebVitals } from "next/web-vitals";

// Field Core Web Vitals reporter. Streams the real user LCP / INP / CLS / FCP / TTFB
// to Google Analytics via the gtag() that the Consent Mode bootstrap (root layout)
// already defines — no extra library, no new backend, no cookie of its own. This is
// pure measurement: it lets us watch the vitals that Google actually ranks on, per
// route and per device, instead of guessing. Sends nothing until gtag exists (i.e.
// analytics is configured) and carries no personal data — only anonymous metric
// values, flagged non_interaction so it never skews engagement/bounce.
type GtagFn = (command: string, event: string, params: Record<string, unknown>) => void;

export function WebVitals() {
  useReportWebVitals((metric) => {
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
  });
  return null;
}
