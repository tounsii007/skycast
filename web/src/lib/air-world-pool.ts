// DER AUFLOESUNGS-VORRAT — jedes Ziel, das je verlinkt war, damit es eine lebende Seite behaelt.
//
// Abgetrennt von `air-city-pool.ts` am 12.10.2026 (docs/pagespeed-plan-2026-10-12.md, B13).
// Grund: er entsteht aus `CITIES + ISLANDS + BEACHES + TOWNS`, zieht also die ~2.400 Straende
// und damit das ganze `travel-data` mit — und `air-city-pool` wird von fuenf
// CLIENT-Komponenten gelesen (`WorldAirStrip`, `AirQuality`, `Pollen`, `SolarWeather`,
// `HubAirCities`), die davon nur `AIR_LINK_POOL` brauchen. Ein Importpfad holt aber das ganze
// Modul ins Buendel, also zahlten sie die Straende mit.
//
// Gelesen wird er ausschliesslich serverseitig: `lib/seo/resolve-city-server.ts` keyt seinen
// Slug-Rueckfall darauf. `import "server-only"` haelt das fest.
import "server-only";
import { BEACHES, ISLANDS, TOWNS } from "./travel-data";
import { CITIES } from "./travel-cities";
import { dedupeDestinations } from "./air-city-pool";
import type { Destination } from "./travel-cities";

/** Global pool: notable cities + touristic islands + beach/resort towns. RESOLUTION ONLY since
 *  v1.26.4 — resolve-city-server keys its slug fallback on it, so every destination that was
 *  ever linked keeps a live page. Do not link from it; use AIR_LINK_POOL. */
export const AIR_WORLD_POOL: Destination[] = dedupeDestinations([
  ...CITIES,
  ...ISLANDS,
  ...BEACHES,
  ...TOWNS,
]);
