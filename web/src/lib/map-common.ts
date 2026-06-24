// Shared, data-free map types + helpers used by BOTH the server DB layer
// (lib/db/places.ts) and the client fetchers (lib/map-cities-client.ts). Imports
// only the City TYPE (erased at build), so this module ships no data to the
// browser — safe to import from a "use client" module.
import type { City } from "@/lib/world-cities";
export type { City };

export interface MapBBox {
  /** west / min longitude */ w: number;
  /** south / min latitude */ s: number;
  /** east / max longitude */ e: number;
  /** north / max latitude */ n: number;
}

export interface CountryAnchor {
  cc: string;
  lat: number;
  lon: number;
  pop: number;
}

/** Population floor for a place to appear at a given map zoom (eases down as the
 *  user zooms in). Applied server-side in the SQL WHERE clause. */
export function popFloor(zoom: number): number {
  if (zoom <= 3) return 3_000_000;
  if (zoom <= 4) return 1_200_000;
  if (zoom <= 5) return 500_000;
  if (zoom <= 6) return 50_000;
  return 0;
}
