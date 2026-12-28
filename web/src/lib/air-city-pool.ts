// Worldwide candidate pool for the AQI / pollen "worldwide" city lists — famous metropolises
// PLUS touristic islands and beach/resort towns (Bora Bora, Malé, Santorini, Ibiza, Phuket,
// Funchal, …), so the rotating list surfaces real holiday destinations, not just capitals.
// Client-safe → imported by BOTH the server page (deterministic SSR slice) and the client
// WorldAirStrip (reshuffle on every refresh).
//
// CLIENT-SICHER IST ES SEIT DEM 12.10.2026 AUCH IM WORTSINN (docs/pagespeed-plan-2026-10-12.md,
// B13): es liest nur noch `travel-cities` (die kuratierten Grossstaedte, ~130 Zeilen) statt des
// ganzen `travel-data` mit seinen ~2.400 Straenden. `AIR_WORLD_POOL`, der die Straende braucht,
// ist nach `air-world-pool.ts` ausgezogen und dort `server-only` — gelesen wird er ohnehin nur
// von `seo/resolve-city-server.ts`. Vorher zahlten die fuenf Client-Komponenten, die hier
// `AIR_LINK_POOL` holen, die Straende mit.
import { CITIES, type Destination } from "@/lib/travel-cities";
import { SUGGEST_CC } from "@/lib/seo/suggest-scope";

/** Entdoppelt nach Land + kleingeschriebenem Namen. Exportiert fuer `air-world-pool`. */
export function dedupeDestinations(list: Destination[]): Destination[] {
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

/**
 * What the "worldwide" strips (air quality, pollen, solar) LINK to: the curated metropolises only.
 *
 * They drew from AIR_WORLD_POOL, and once BEACHES grew to ~2,400 entries the pool was nine-tenths
 * individual beaches: Marburg's air-quality page offered "Mangel Halto", "Bamburi Beach",
 * "Honeymoon Island (Palau)" — every one a noindex page (measured live 11.09.2026), so the strip
 * spent its links on pages that cannot rank and read as nonsense ("air quality in Tiwi Beach").
 * Islands are out too: even their capitals (Praia, Valletta) are below the localized population
 * gate. Of the metros a live sample indexed 8 of 12. Alias rows ("Lisbon (Sintra)",
 * "Bali (Denpasar)") are dropped — they duplicate a city under a second name.
 *
 * Seit 26.09.2026 zusaetzlich auf SUGGEST_CC eingegrenzt (Westeuropa, GB, USA, Kanada, Japan;
 * keine chinesischen Ziele) — Betreiberentscheidung, Begruendung und Preis stehen in
 * lib/seo/suggest-scope.ts. 37 statt 119 Zielen, dafür alles Großstädte über jeder
 * Indexschwelle: die Randziele stellten die noindex-Fälle.
 */
export const AIR_LINK_POOL: Destination[] = dedupeDestinations(
  CITIES.filter((c) => !c.name.includes("(") && SUGGEST_CC.has(c.countryCode)),
);

/** ISO-2 codes with Open-Meteo (CAMS) pollen coverage — Europe + the near neighbourhood.
 *  The pollen "worldwide" list is filtered to these so every chip carries a real badge. */
export const POLLEN_CC = new Set([
  "PT", "ES", "IT", "GR", "FR", "GB", "IE", "NL", "BE", "DE", "AT", "CH", "CZ", "PL",
  "SE", "DK", "NO", "FI", "HU", "RO", "BG", "HR", "SI", "SK", "RS", "UA", "IS", "LT",
  "LV", "EE", "TR", "LU", "MT", "CY", "AL", "MK", "BA", "ME", "MD", "BY", "GE",
]);

/** Deterministic, evenly-spread pick across the pool (server SSR slice → stable + diverse).
 *  Spacing divides by the ACTUAL output length, not the requested `n`: when `n > arr.length`
 *  dividing by `n` collapses several slots onto index 0 (duplicates of the first element);
 *  dividing by the clamped count instead yields the whole array, distinct and in order. */
export function spreadPool<T>(arr: readonly T[], n: number): T[] {
  const count = Math.min(n, arr.length);
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, i) => arr[Math.floor((i * arr.length) / count)]);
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
