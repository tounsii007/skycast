import type { GeoPlace } from "./types";
import { isPollenCoverage } from "./pollen-region";

const LOCAL_VIEWS = new Set([
  "air-quality", "pollen", "uv-index", "heat-stress", "rain-nowcast", "solar-weather",
  "wind-energy", "farming-weather", "fire-weather", "soaring-weather", "forecast-confidence",
  "outdoor-weather", "mountain-weather", "long-range-forecast", "weather-history", "river-weather", "flood-risk",
]);
/** Only use canonical place paths. Never guess a city from its display name. */
export type NavigationPlace = Pick<GeoPlace, "seoPath" | "latitude" | "longitude">;

export function localViewPath(href: string, place: NavigationPlace): string {
  const segment = href.slice(1);
  if (!LOCAL_VIEWS.has(segment) || !place.seoPath?.startsWith("/weather/")) return href;
  if (segment === "pollen" && !isPollenCoverage(place.latitude, place.longitude)) return href;
  return place.seoPath.replace("/weather/", `/${segment}/`);
}
