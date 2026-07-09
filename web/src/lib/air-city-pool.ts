// Worldwide candidate pool for the AQI / pollen "worldwide" city lists — famous metropolises
// PLUS touristic islands and beach/resort towns (Bora Bora, Malé, Santorini, Ibiza, Phuket,
// Funchal, …), so the rotating list surfaces real holiday destinations, not just capitals.
// Client-safe (pure data from travel-data) → imported by BOTH the server page (deterministic
// SSR slice) and the client WorldAirStrip (reshuffle on every refresh).
import { CITIES, ISLANDS, BEACHES, TOWNS, type Destination } from "@/lib/travel-data";

function dedupe(list: Destination[]): Destination[] {
  const seen = new Set<string>();
  const out: Destination[] = [];
  for (const d of list) {
    const k = `${d.countryCode}:${d.name.toLowerCase()}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(d);
  }
  return out;
}

/** Global pool: notable cities + touristic islands + beach/resort towns. */
export const AIR_WORLD_POOL: Destination[] = dedupe([...CITIES, ...ISLANDS, ...BEACHES, ...TOWNS]);

/** ISO-2 codes with Open-Meteo (CAMS) pollen coverage — Europe + the near neighbourhood.
 *  The pollen "worldwide" list is filtered to these so every chip carries a real badge. */
export const POLLEN_CC = new Set([
  "PT", "ES", "IT", "GR", "FR", "GB", "IE", "NL", "BE", "DE", "AT", "CH", "CZ", "PL",
  "SE", "DK", "NO", "FI", "HU", "RO", "BG", "HR", "SI", "SK", "RS", "UA", "IS", "LT",
  "LV", "EE", "TR", "LU", "MT", "CY", "AL", "MK", "BA", "ME", "MD", "BY", "GE",
]);

/** Deterministic, evenly-spread pick across the pool (server SSR slice → stable + diverse). */
export function spreadPool<T>(arr: readonly T[], n: number): T[] {
  return Array.from({ length: Math.min(n, arr.length) }, (_, i) => arr[Math.floor((i * arr.length) / n)]);
}

/** Fisher–Yates random pick (client reshuffle). Plain Math.random — client-only. */
export function pickRandomPool<T>(arr: readonly T[], n: number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

/** One destination per country (largest-listed first), capped at `n` — diverse worldwide set. */
export function oneCountryEach(pool: readonly Destination[], n: number, exclude?: string): Destination[] {
  const seen = new Set<string>(exclude ? [exclude] : []);
  const out: Destination[] = [];
  for (const d of pool) {
    if (seen.has(d.countryCode)) continue;
    seen.add(d.countryCode);
    out.push(d);
    if (out.length >= n) break;
  }
  return out;
}
