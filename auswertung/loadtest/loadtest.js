import http from "k6/http";
import { check, sleep, group } from "k6";
import { Trend, Counter } from "k6/metrics";

// Load/stress test for Weathervio through the FULL stack (nginx LB → 2 frontend replicas → Java →
// Postgres/Redis). Simulates concurrent USER SESSIONS (VUs) with think-time, on WARM/cached pages —
// so it measures the app's steady-state serving capacity, not the external-API rate limit.
//
// Params (env): BASE, PEAK (target VUs), RAMP (s), HOLD (s), THINK (max think seconds), MIX (warm|api|mixed)
const BASE = __ENV.BASE || "https://localhost:8080";
const PEAK = Number(__ENV.PEAK || 100);
const RAMP = __ENV.RAMP || "20s";
const HOLD = __ENV.HOLD || "40s";
const THINK = Number(__ENV.THINK || 2);
const MIX = __ENV.MIX || "warm";

// WARM pages — popular, already ISR/Redis-cached (representative of real traffic hitting hot URLs).
const WARM = [
  "/de", "/en",
  "/de/weather/germany/berlin", "/de/weather/france/paris", "/de/weather/japan/tokyo",
  "/de/weather/turkiye/istanbul", "/de/weather/china/shanghai",
  "/de/countries", "/de/country/germany", "/de/best-weather/germany",
  "/de/air-quality/france/paris", "/de/climate/tokyo",
];
// Client API (now coord-cached in Redis) — a few fixed popular coordinates.
const API = [
  "/api/forecast?lat=52.52&lon=13.40", "/api/forecast?lat=48.85&lon=2.35",
  "/api/air?lat=52.52&lon=13.40", "/api/brief?lat=35.68&lon=139.69",
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const options = {
  insecureSkipTLSVerify: true, // nginx self-signed cert
  noConnectionReuse: false,
  scenarios: {
    ramp: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: RAMP, target: PEAK },
        { duration: HOLD, target: PEAK },
        { duration: "10s", target: 0 },
      ],
      gracefulStop: "10s",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.05"], // <5% errors
    http_req_duration: ["p(95)<3000"], // p95 < 3s
    checks: ["rate>0.95"],
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "p(99)", "max"],
};

const pageDur = new Trend("page_duration", true);
const cacheHits = new Counter("api_cache_hits");

export default function () {
  let url;
  if (MIX === "api") url = pick(API);
  else if (MIX === "mixed") url = Math.random() < 0.6 ? pick(WARM) : pick(API);
  else url = pick(WARM);

  const res = http.get(BASE + url, { tags: { kind: url.startsWith("/api") ? "api" : "page" } });
  pageDur.add(res.timings.duration);
  if (res.headers["X-Cache"] === "HIT") cacheHits.add(1);
  check(res, {
    "status 200": (r) => r.status === 200,
    "not 5xx": (r) => r.status < 500,
    "has body": (r) => r.body && r.body.length > 500,
  });
  // Think time: a real user reads the page before the next click (0.3 .. THINK s).
  sleep(0.3 + Math.random() * THINK);
}
