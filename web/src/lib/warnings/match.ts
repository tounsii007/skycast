// Geometry matching for OFFICIAL warnings whose CAP <area> carries real geometry
// (polygon / circle), so a user's lat/lon can be tested against the warned area
// directly — no fragile name-string matching (see /api/warnings Meteoalarm path).
//
// CAP 1.2 area geometry (OASIS standard, stable):
//   <polygon>  whitespace-separated "lat,lon" vertices, first == last (closed ring).
//   <circle>   "lat,lon radius" where radius is in KILOMETRES.
// A warning may repeat <polygon>/<circle> for multi-part areas; a point inside ANY
// part is a hit.
import { distanceKm } from "../travel";

export interface CapArea {
  /** Closed rings of [lat, lon] vertices parsed from CAP <polygon> elements. */
  polygons: Array<Array<[number, number]>>;
  /** CAP <circle> elements as { lat, lon, radiusKm }. */
  circles: Array<{ lat: number; lon: number; radiusKm: number }>;
}

/** Parse one CAP <polygon> body ("lat,lon lat,lon …") into a [lat,lon][] ring.
 *  Tolerates arbitrary whitespace and drops malformed vertices rather than throwing. */
export function parsePolygon(body: string): Array<[number, number]> {
  const ring: Array<[number, number]> = [];
  for (const pair of body.trim().split(/\s+/)) {
    const [latS, lonS] = pair.split(",");
    const lat = Number(latS);
    const lon = Number(lonS);
    if (Number.isFinite(lat) && Number.isFinite(lon)) ring.push([lat, lon]);
  }
  return ring;
}

/** Parse one CAP <circle> body ("lat,lon radiusKm") → centre + radius, or null. */
export function parseCircle(body: string): { lat: number; lon: number; radiusKm: number } | null {
  const m = body.trim().match(/^(-?[\d.]+),(-?[\d.]+)\s+([\d.]+)$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lon = Number(m[2]);
  const radiusKm = Number(m[3]);
  if (![lat, lon, radiusKm].every(Number.isFinite)) return null;
  return { lat, lon, radiusKm };
}

/** Ray-casting point-in-polygon for a single closed ring of [lat, lon] vertices.
 *  Treats lon as x and lat as y; the small distortion from not projecting is
 *  immaterial at warning-area scale. A vertex/edge point counts as inside. */
export function pointInRing(lat: number, lon: number, ring: Array<[number, number]>): boolean {
  if (ring.length < 3) return false;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i];
    const [yj, xj] = ring[j];
    const intersects =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/** True when (lat, lon) falls inside ANY polygon ring or circle of the area.
 *  An area with no usable geometry returns false (caller falls back to name match). */
export function pointInArea(lat: number, lon: number, area: CapArea): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  for (const ring of area.polygons) if (pointInRing(lat, lon, ring)) return true;
  for (const c of area.circles) if (distanceKm(lat, lon, c.lat, c.lon) <= c.radiusKm) return true;
  return false;
}

/** Whether the area carries any geometry at all (so callers can decide between a
 *  geometric test and a name-string fallback). */
export const hasGeometry = (area: CapArea): boolean =>
  area.polygons.length > 0 || area.circles.length > 0;
