import { routeFamilyFromPath } from "./seo/vitals-dimensions";

const FAMILIES = new Set([
  "home", "weather", "weather-map", "weather-map-forecast", "weather-copilot",
  "travel-weather", "rain-nowcast", "hourly-weather", "long-range-forecast",
  "professional-weather", "weather-history", "climate", "severe-weather",
  "air-quality", "pollen", "heat-stress", "uv-index", "flood-risk", "mountains",
  "beach-weather", "ski-weather", "best-time-to-visit", "event-weather",
  "weather-countries", "weather-compare", "weather-cities", "weather-news", "search",
  "forecast-confidence", "solar-weather", "farming-weather", "wind-energy",
  "climate-risk", "airport-weather", "aviation-weather", "soaring-weather",
  "fire-weather", "outdoor-weather", "surf-weather", "surf-spots", "about", "contact",
  "privacy", "imprint", "other",
]);
const METRICS = new Set(["CLS", "LCP", "INP", "FCP", "TTFB", "FID"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);
const DEVICES = new Set(["mobile", "tablet", "desktop"]);

export function vitalRouteFamily(pathname: string): string {
  const family = routeFamilyFromPath(pathname);
  return FAMILIES.has(family) ? family : "other";
}

export function normalizeVitalSample(input: unknown) {
  if (!input || typeof input !== "object") return null;
  const b = input as Record<string, unknown>;
  const name = typeof b.name === "string" ? b.name.toUpperCase() : "";
  const rating = typeof b.rating === "string" ? b.rating : "";
  const value = b.value;
  if (!METRICS.has(name) || !RATINGS.has(rating) || typeof value !== "number" ||
      !Number.isFinite(value) || value < 0 || value > (name === "CLS" ? 10 : 120000)) return null;
  return {
    name, rating, value,
    routeFamily: typeof b.routeFamily === "string" && FAMILIES.has(b.routeFamily) ? b.routeFamily : "other",
    deviceClass: typeof b.deviceClass === "string" && DEVICES.has(b.deviceClass) ? b.deviceClass : "unknown",
  };
}
