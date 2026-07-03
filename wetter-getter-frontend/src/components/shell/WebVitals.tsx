"use client";

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";

function beacon(body: string) {
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon("/api/vitals", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/vitals", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
    }
  } catch { /* best-effort */ }
}

// A short, PII-free selector for the element behind an interaction (tag#id.class).
function selectorFor(node: EventTarget | null): string {
  if (!(node instanceof Element)) return "";
  const id = node.id ? `#${node.id}` : "";
  const cls = typeof node.className === "string" && node.className.trim()
    ? "." + node.className.trim().split(/\s+/).slice(0, 2).join(".")
    : "";
  return `${node.tagName.toLowerCase()}${id}${cls}`.slice(0, 120);
}

// Field Core Web Vitals reporter — beacons the real-user LCP/INP/CLS/FCP/TTFB to
// /api/vitals (first-party Postgres aggregate) as each metric finalizes. Anonymous
// metric name+value+rating only, no cookie, no PII; same-origin so no CSP/preflight.
// sendBeacon survives page unload. Pure measurement of the vitals Google ranks on
// (the Meteored blueprint), owned first-party instead of only in a third-party tool.
export function WebVitals() {
  useReportWebVitals((metric) => {
    beacon(JSON.stringify({ name: metric.name, value: metric.value, rating: metric.rating, id: metric.id }));
  });

  // INP attribution (dependency-free): watch Event Timing entries, remember the single
  // slowest interaction on the page and, if it crosses the INP "good" line (200 ms), report
  // WHICH element it was. Chromium-only (guarded) — turns the INP tail into an actionable list.
  useEffect(() => {
    if (typeof PerformanceObserver === "undefined") return;
    let worstMs = 0;
    let worstTarget = "";
    let po: PerformanceObserver | undefined;
    try {
      po = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as PerformanceEventTiming[]) {
          if (e.duration > worstMs) { worstMs = e.duration; worstTarget = selectorFor(e.target); }
        }
      });
      po.observe({ type: "event", durationThreshold: 40, buffered: true } as PerformanceObserverInit);
    } catch { return; }
    const flush = () => {
      if (document.visibilityState !== "hidden") return;
      if (worstMs >= 200 && worstTarget) {
        beacon(JSON.stringify({ kind: "inp-target", target: worstTarget, value: Math.round(worstMs) }));
        worstMs = 0; worstTarget = "";
      }
    };
    document.addEventListener("visibilitychange", flush);
    return () => { document.removeEventListener("visibilitychange", flush); try { po?.disconnect(); } catch { /* ignore */ } };
  }, []);

  return null;
}
