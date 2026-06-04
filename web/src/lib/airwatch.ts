/**
 * Client for the airwatch-api flight backend (C:/projects/airwatch-api). It
 * polls live aircraft from Airlabs and exposes a normalized `GET /api/flights`.
 * We reach it through the same-origin `/airwatch` proxy (see next.config.ts) so
 * there is no CORS to configure. Every call degrades gracefully to an empty
 * result when the backend is not running, so the weather app never breaks.
 */

const BASE = process.env.NEXT_PUBLIC_AIRWATCH_API || "/airwatch";

/** A live aircraft — mirrors com.airwatch.model.Aircraft. */
export interface Aircraft {
  icao24: string;
  callsign?: string;
  airlineIcao?: string;
  airlineIata?: string;
  aircraftType?: string;
  depIata?: string;
  arrIata?: string;
  latitude: number;
  longitude: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  verticalSpeed?: number;
  status?: string;
  flag?: string;
  updated?: number;
}

interface FlightList {
  count: number;
  timestamp: number;
  data: Aircraft[];
}

export interface FlightBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

function inBounds(a: Aircraft, b: FlightBounds): boolean {
  return a.latitude >= b.minLat && a.latitude <= b.maxLat && a.longitude >= b.minLon && a.longitude <= b.maxLon;
}

/**
 * Fetches live aircraft, optionally restricted to a viewport and capped for
 * render performance (airwatch can return thousands at once). Returns `[]` on
 * any failure (backend down, CORS, malformed payload). `fetchImpl` is injectable
 * for tests.
 */
export async function getFlights(
  bounds?: FlightBounds,
  max = 600,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<Aircraft[]> {
  try {
    const res = await fetchImpl(`${BASE}/api/flights`, { signal });
    if (!res.ok) return [];
    const j = (await res.json()) as FlightList;
    let list = Array.isArray(j?.data) ? j.data : [];
    list = list.filter(
      (a) => Number.isFinite(a.latitude) && Number.isFinite(a.longitude),
    );
    if (bounds) list = list.filter((a) => inBounds(a, bounds));
    // Prefer airborne aircraft, then cap.
    list.sort((a, b) => (b.altitude ?? 0) - (a.altitude ?? 0));
    return list.length > max ? list.slice(0, max) : list;
  } catch {
    return [];
  }
}

/** Whether the airwatch backend currently answers (for a status badge). */
export async function airwatchOnline(
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const res = await fetchImpl(`${BASE}/api/health`, { signal });
    return res.ok;
  } catch {
    return false;
  }
}
