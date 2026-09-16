// Which licence-safe radar (if any) covers a place — drives both the radar block on the city
// nowcast page and whether its title/H1 may say "rain radar".
//
// Coverage is NOT the providers' bounding boxes: DWD's box reaches Paris and FMI's reaches
// Stockholm, where those composites show nothing but a grey mask. The DWD, FMI and MSC grids in
// coverage-data.ts were derived on 17.09.2026 from each service's OWN coverage mask (DWD/FMI: the
// grey no-coverage mask on their radar layer; MSC: GeoMet's RADAR_COVERAGE_RRAI.INV layer, clamped
// to Canada's longitudes/latitudes), eroded by one cell. Regenerate with web/scripts/radar-coverage.py.
// NOAA MRMS covers the contiguous US; its area is the lower-48 outline below (no mask to read).
import { DWD_COVERAGE, FMI_COVERAGE, MSC_COVERAGE } from "./coverage-data";
import { RADAR_PROVIDERS, type RadarProvider, type RadarProviderId } from "./providers";

export interface CoverageGrid {
  west: number;
  south: number;
  step: number;
  cols: number;
  /** South → north; each "from-to" run of covered columns, comma-separated. */
  rows: readonly string[];
}

export function gridCovers(g: CoverageGrid, lat: number, lon: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  const col = Math.floor((lon - g.west) / g.step + 1e-9);
  const row = Math.floor((lat - g.south) / g.step + 1e-9);
  if (row < 0 || row >= g.rows.length || col < 0 || col >= g.cols) return false;
  const line = g.rows[row];
  if (!line) return false;
  for (const run of line.split(",")) {
    const dash = run.indexOf("-");
    const a = Number(run.slice(0, dash));
    const b = Number(run.slice(dash + 1));
    if (col >= a && col <= b) return true;
  }
  return false;
}

/** Contiguous US (lon, lat), drawn along the Canadian and Mexican borders and a little offshore on
 *  the coasts. Border towns with a twin across the line (Windsor/Detroit, Juárez/El Paso) are decided
 *  by the country code in radarProviderFor, not by this outline's precision. */
export const CONUS_OUTLINE: ReadonlyArray<readonly [number, number]> = [
  [-124.9, 48.45], [-123.3, 48.25], [-123.2, 48.7], [-123.3, 49.0], [-95.15, 49.0], [-95.15, 49.4], [-94.8, 49.4],
  [-94.6, 48.7], [-93.3, 48.6], [-92.0, 48.3], [-89.6, 48.0], [-88.4, 48.3], [-84.8, 46.9], [-84.1, 46.5],
  [-83.5, 46.1], [-82.4, 45.3], [-82.45, 43.0], [-82.6, 42.55], [-83.1, 42.1], [-82.5, 41.68], [-81.0, 42.25],
  [-79.8, 42.5], [-78.95, 42.9], [-79.05, 43.25], [-79.2, 43.45], [-76.8, 43.6], [-76.4, 44.1], [-75.8, 44.4],
  [-74.7, 45.0], [-71.5, 45.0], [-71.1, 45.3], [-70.8, 45.4], [-70.2, 46.0], [-70.0, 46.7], [-69.2, 47.45],
  [-68.2, 47.35], [-67.8, 47.07], [-67.8, 45.7], [-67.4, 45.2], [-66.9, 44.8], [-66.9, 44.5], [-69.5, 43.3],
  [-69.7, 41.5], [-70.0, 41.0], [-73.0, 40.5], [-74.0, 39.3], [-75.3, 38.3], [-75.3, 35.2], [-76.5, 34.4],
  [-78.5, 33.5], [-80.5, 32.0], [-80.9, 30.5], [-79.9, 27.0], [-79.8, 25.5], [-80.2, 24.8], [-81.9, 24.35],
  [-83.0, 24.45], [-82.3, 26.5], [-83.0, 29.0], [-84.5, 29.5], [-86.5, 30.2], [-88.5, 30.0], [-89.3, 28.8],
  [-91.0, 28.8], [-93.8, 29.4], [-94.8, 29.0], [-97.0, 27.4], [-97.1, 25.95], [-97.6, 25.88], [-98.3, 26.1],
  [-99.1, 26.4], [-99.5, 27.5], [-100.3, 28.3], [-101.4, 29.78], [-102.4, 29.78], [-103.1, 29.0], [-104.5, 29.6],
  [-106.4, 31.75], [-108.2, 31.78], [-108.2, 31.33], [-111.07, 31.33], [-114.8, 32.49], [-114.72, 32.72],
  [-117.12, 32.535], [-117.4, 32.5], [-120.5, 33.8], [-121.2, 35.5], [-122.8, 37.2], [-123.9, 38.8],
  [-124.6, 40.3], [-124.7, 42.8], [-124.3, 45.0], [-124.4, 46.3],
];

export function pointInPolygon(poly: ReadonlyArray<readonly [number, number]>, lon: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const COVERS: Record<RadarProviderId, (lat: number, lon: number) => boolean> = {
  dwd: (lat, lon) => gridCovers(DWD_COVERAGE, lat, lon),
  fmi: (lat, lon) => gridCovers(FMI_COVERAGE, lat, lon),
  noaa: (lat, lon) => pointInPolygon(CONUS_OUTLINE, lon, lat),
  msc: (lat, lon) => gridCovers(MSC_COVERAGE, lat, lon),
};

/** Order for a place without a country hint (national services first where they overlap). */
const ORDER: readonly RadarProviderId[] = ["dwd", "fmi", "noaa", "msc"];

export function radarProvidersCovering(lat: number, lon: number): RadarProvider[] {
  return ORDER.filter((id) => COVERS[id](lat, lon)).map((id) => RADAR_PROVIDERS[id]);
}

/** The radar for a place, or null. `countryCode` breaks ties toward the national service
 *  (Windsor, CA → msc; Detroit, US → noaa), but never grants radar outside real coverage. */
export function radarProviderFor(lat: number, lon: number, countryCode?: string | null): RadarProvider | null {
  const covering = radarProvidersCovering(lat, lon);
  if (!covering.length) return null;
  const cc = countryCode?.toUpperCase();
  if (cc) {
    const national = covering.find((p) => p.countries.includes(cc));
    if (national) return national;
    // A US place in Canada's composite only (outline imprecision at the border) still gets the
    // composite; a Canadian place inside the CONUS outline without MSC coverage keeps NOAA.
  }
  return covering[0];
}

export const radarProviderIdFor = (lat: number, lon: number, countryCode?: string | null): RadarProviderId | null =>
  radarProviderFor(lat, lon, countryCode)?.id ?? null;
