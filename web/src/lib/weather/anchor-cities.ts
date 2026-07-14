// A small, fixed set of globally-recognizable cities used as SSR "example" data on the
// geo-gated app-views (map, hourly). Hardcoded on purpose: pulling the ~50 MB world-places
// dataset just to name a dozen cities would be a heavy import on these hot, WebGL-adjacent
// pages. Coordinates are city-centre; names are English (these views are EN-canonical).

export interface AnchorCity {
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
}

export const ANCHOR_CITIES: AnchorCity[] = [
  { name: "London", country: "United Kingdom", countryCode: "GB", lat: 51.5074, lon: -0.1278 },
  { name: "New York", country: "United States", countryCode: "US", lat: 40.7128, lon: -74.006 },
  { name: "Tokyo", country: "Japan", countryCode: "JP", lat: 35.6762, lon: 139.6503 },
  { name: "Paris", country: "France", countryCode: "FR", lat: 48.8566, lon: 2.3522 },
  { name: "Berlin", country: "Germany", countryCode: "DE", lat: 52.52, lon: 13.405 },
  { name: "Dubai", country: "United Arab Emirates", countryCode: "AE", lat: 25.2048, lon: 55.2708 },
  { name: "Singapore", country: "Singapore", countryCode: "SG", lat: 1.3521, lon: 103.8198 },
  { name: "Sydney", country: "Australia", countryCode: "AU", lat: -33.8688, lon: 151.2093 },
  { name: "São Paulo", country: "Brazil", countryCode: "BR", lat: -23.5558, lon: -46.6396 },
  { name: "Cairo", country: "Egypt", countryCode: "EG", lat: 30.0444, lon: 31.2357 },
  { name: "Mumbai", country: "India", countryCode: "IN", lat: 19.076, lon: 72.8777 },
  { name: "Toronto", country: "Canada", countryCode: "CA", lat: 43.6532, lon: -79.3832 },
];

/** The default single anchor for a one-city SSR example (the hourly view). */
export const DEFAULT_ANCHOR: AnchorCity = ANCHOR_CITIES[0];
