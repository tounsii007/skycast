// Open-Meteo's pollen data comes from the CAMS EUROPEAN model, which only covers a European
// bounding box — outside it every pollen reading is null (no data at all). Used to hide the
// "Pollen" menu entry and to noindex pollen pages where it would only ever show "no data".
// (Air quality, by contrast, is global.)
//
// IMPORTANT: coverage is GEOGRAPHIC (a lat/lon box), not political. A country can straddle the
// edge — e.g. mainland Spain (≈36–43°N) has pollen, but the Canary Islands (Santa Cruz de
// Tenerife ≈28.5°N) are Spanish yet SOUTH of the domain and return only nulls. So prefer the
// coordinate check (isPollenCoverage) wherever lat/lon are known; the country set below is the
// coarse fallback for callers that only have a country code.
const POLLEN_CC = new Set([
  "AL", "AD", "AT", "BA", "BE", "BG", "BY", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR",
  "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MD", "ME", "MK", "MT", "NL",
  "NO", "PL", "PT", "RO", "RS", "SE", "SI", "SK", "SM", "UA", "VA", "XK",
]);

// The CAMS European air-quality (pollen) domain, as served by Open-Meteo: latitude 30°N–72°N,
// longitude 25°W–45°E. Verified empirically — Santa Cruz de Tenerife (28.5°N) returns all-null
// pollen and is excluded; Aarhus (56°N) and Madrid (40°N) are inside and return values.
const POLLEN_BOX = { minLat: 30, maxLat: 72, minLon: -25, maxLon: 45 } as const;

/** True when a coordinate lies in the CAMS European pollen domain (where Open-Meteo has data). */
export const isPollenCoverage = (lat?: number, lon?: number): boolean =>
  lat != null && lon != null &&
  lat >= POLLEN_BOX.minLat && lat <= POLLEN_BOX.maxLat &&
  lon >= POLLEN_BOX.minLon && lon <= POLLEN_BOX.maxLon;

/** True only when at least one real current allergen reading exists. Zero is valid data;
 * missing/all-null pollen payloads are not. Kept structural so callers need no server type. */
export function hasPollenData(value: unknown): boolean {
  if (!value || typeof value !== "object" || !("current" in value)) return false;
  const current = (value as { current?: { pollen?: Record<string, unknown> } }).current;
  const pollen = current?.pollen;
  return !!pollen && Object.values(pollen).some((v) => typeof v === "number" && Number.isFinite(v));
}

/** True when the country has Open-Meteo pollen coverage (Europe). Coarse fallback — prefer
 *  isPollenCoverage(lat, lon) when coordinates are available (it handles overseas territories). */
export const isPollenRegion = (countryCode?: string): boolean =>
  !!countryCode && POLLEN_CC.has(countryCode.toUpperCase());
