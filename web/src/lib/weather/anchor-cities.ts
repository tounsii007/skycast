// A small, fixed set of globally-recognizable cities used as SSR "example" data on the
// geo-gated app-views (map, hourly). Hardcoded on purpose: pulling the ~50 MB world-places
// dataset just to name a dozen cities would be a heavy import on these hot, WebGL-adjacent
// pages. Coordinates are city-centre; names are English (these views are EN-canonical).
//
// Die Auswahl folgt seit 26.09.2026 dem Betreiberzuschnitt (lib/seo/suggest-scope): Westeuropa,
// Grossbritannien, USA, Kanada, Japan. Dubai, Singapur, Sydney, Sao Paulo, Kairo und Mumbai sind
// dafuer Madrid, Rom, Amsterdam, Los Angeles, Chicago und Osaka gewichen — jede der neuen sechs
// hat eine kuratierte /weather-Seite (dieselben Pfade wie HOME_EXPLORE_CITIES bzw.
// popular-cities.ts), die Zeile verweist also weiter auf Seiten, die es gibt.
//
// Die Liste steht hier als DATEN und wird nicht aus SUGGEST_CC abgeleitet: sie traegt
// Koordinaten und englische Landesnamen, die keine Laenderliste liefern kann. Ein Test haelt
// sie gegen den Zuschnitt (anchor-cities.test.ts).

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
  { name: "Madrid", country: "Spain", countryCode: "ES", lat: 40.4168, lon: -3.7038 },
  { name: "Rome", country: "Italy", countryCode: "IT", lat: 41.9028, lon: 12.4964 },
  { name: "Amsterdam", country: "Netherlands", countryCode: "NL", lat: 52.3676, lon: 4.9041 },
  { name: "Los Angeles", country: "United States", countryCode: "US", lat: 34.0522, lon: -118.2437 },
  { name: "Chicago", country: "United States", countryCode: "US", lat: 41.8781, lon: -87.6298 },
  { name: "Osaka", country: "Japan", countryCode: "JP", lat: 34.6937, lon: 135.5023 },
  { name: "Toronto", country: "Canada", countryCode: "CA", lat: 43.6532, lon: -79.3832 },
];

/** The default single anchor for a one-city SSR example (the hourly view). */
export const DEFAULT_ANCHOR: AnchorCity = ANCHOR_CITIES[0];
