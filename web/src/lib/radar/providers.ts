// Licence-safe RAIN RADAR providers (research + live check 17.09.2026).
//
// The former radar source's free API forbids commercial use, so the radar on the city nowcast pages and on
// /weather-map comes from national weather services whose licences allow it:
//
//   dwd  Deutscher Wetterdienst, GeoServer WMS dwd:Niederschlagsradar — CC BY 4.0,
//        source note "Datenbasis: Deutscher Wetterdienst". PT5M. The layer's TIME dimension runs
//        +2 h into a FORECAST; REFERENCE_TIME lists the analysed (observed) steps, so only times
//        <= the newest REFERENCE_TIME are observations. Outside its range the layer paints a grey
//        mask (126,126,126,α77), removed in the tile proxy.
//   noaa NOAA/NWS MRMS base reflectivity (conus_bref_qcd) — US government work, public domain.
//        ~2-min irregular steps over 2 h. No endorsement implied.
//   msc  Environment and Climate Change Canada, MSC GeoMet RADAR_1KM_RRAI — ECCC licence allows
//        commercial use with the source note. PT6M over 3 h. Usage policy: no bulk tile retrieval,
//        no no-cache headers → every tile is edge-cached (nginx tiles_cache + immutable URLs).
//   fmi  Finnish Meteorological Institute, openwms Radar:suomi_rr_eureffin — CC BY 4.0. PT5M.
//        Responses carry max-age=86400 even WITHOUT a TIME, so a TIME is always sent. Outside its
//        range it paints a faint grey mask (204,204,204,α38), removed in the tile proxy.
//
// Pure module (no fetch, no server-only APIs): shared by the tile route, the frame-list route,
// the city page (title switch) and the two client maps.
import type { PageLang } from "@/lib/seo/i18n-seo";

export type RadarProviderId = "dwd" | "noaa" | "msc" | "fmi";
export const RADAR_PROVIDER_IDS: readonly RadarProviderId[] = ["dwd", "noaa", "msc", "fmi"];

export interface RadarProvider {
  id: RadarProviderId;
  /** ISO 3166 codes this is THE national service for (tie-break where coverages overlap). */
  countries: readonly string[];
  /** Coarse lon/lat box of the radar composite: tiles outside it are rejected, MapLibre never asks. */
  bounds: readonly [west: number, south: number, east: number, north: number];
  /** WMS GetMap endpoint + layer. */
  wms: string;
  layer: string;
  /** Native step of the TIME dimension in minutes; null = irregular (NOAA MRMS). */
  stepMinutes: number | null;
  /** Deepest zoom we request; deeper map zooms overzoom this level (1-km composites). */
  maxZoom: number;
  /** Exact RGBA of the "no coverage" mask the service paints outside its range (made transparent). */
  maskRgba: readonly [number, number, number, number] | null;
  /** Colour ramp as the tiles paint it, light → heavy (sampled from GetLegendGraphic 17.09.2026). */
  legend: readonly string[];
  /** Unit of the legend and a few class boundaries spread evenly along the ramp (end, middle, end). */
  legendUnit: "mm/h" | "dBZ";
  legendTicks: readonly number[];
  /** Source link for the attribution line. */
  href: string;
}

export const RADAR_PROVIDERS: Record<RadarProviderId, RadarProvider> = {
  dwd: {
    id: "dwd",
    countries: ["DE"],
    bounds: [1.46, 45.68, 18.72, 56.22],
    wms: "https://maps.dwd.de/geoserver/dwd/wms",
    layer: "dwd:Niederschlagsradar",
    stepMinutes: 5,
    maxZoom: 9,
    maskRgba: [126, 126, 126, 77],
    // Legend classes 0.1 … >=150 mm/h.
    legend: ["#33ffff", "#1acc9a", "#019934", "#4db31b", "#99cc01", "#cce601", "#ffff01", "#ffc401", "#ff8901", "#ff4501", "#fe0000", "#e5004c", "#cc0098", "#6600cb", "#0000fe"],
    legendUnit: "mm/h",
    legendTicks: [0.1, 2, 15, 150],
    href: "https://www.dwd.de/",
  },
  noaa: {
    id: "noaa",
    countries: ["US"],
    bounds: [-130, 20, -60, 55],
    wms: "https://opengeo.ncep.noaa.gov/geoserver/conus/conus_bref_qcd/ows",
    layer: "conus_bref_qcd",
    stepMinutes: null,
    maxZoom: 9,
    maskRgba: null,
    // Reflectivity 10 … 70 dBZ.
    legend: ["#5695c1", "#56c8b1", "#28d64a", "#0ca911", "#0a710c", "#fadf00", "#fdb105", "#dc0606", "#a70b0b", "#e993fd", "#9a00f3"],
    legendUnit: "dBZ",
    legendTicks: [10, 30, 50, 70],
    href: "https://www.nssl.noaa.gov/projects/mrms/",
  },
  msc: {
    id: "msc",
    countries: ["CA"],
    bounds: [-141, 41.6, -52, 70],
    wms: "https://geo.weather.gc.ca/geomet",
    layer: "RADAR_1KM_RRAI",
    stepMinutes: 6,
    maxZoom: 9,
    maskRgba: null,
    // Rain rate 0.1 … 200 mm/h (default style Radar-Rain_14colors).
    legend: ["#98cbfe", "#069bfe", "#00d4a5", "#00f655", "#00b600", "#006800", "#8ab800", "#fef600", "#fec700", "#fe8a00", "#fe2f00", "#fe0146", "#d814ab", "#8a24bc", "#4c0073"],
    legendUnit: "mm/h",
    legendTicks: [0.1, 8, 64, 200],
    href: "https://eccc-msc.github.io/open-data/licence/readme_en/",
  },
  fmi: {
    id: "fmi",
    countries: ["FI"],
    bounds: [10.2, 56.75, 37.4, 71.25],
    wms: "https://openwms.fmi.fi/geoserver/Radar/wms",
    layer: "Radar:suomi_rr_eureffin",
    stepMinutes: 5,
    maxZoom: 9,
    maskRgba: [204, 204, 204, 38],
    // Rain rate 0.07 … >25 mm/h.
    legend: ["#cff8fb", "#6cebf3", "#58c797", "#409857", "#f1f35a", "#dfc40a", "#eb951a", "#e85616", "#ce0202", "#830a46"],
    legendUnit: "mm/h",
    legendTicks: [0.1, 2.2, 25],
    href: "https://en.ilmatieteenlaitos.fi/open-data",
  },
};

export const isRadarProviderId = (s: unknown): s is RadarProviderId =>
  typeof s === "string" && (RADAR_PROVIDER_IDS as readonly string[]).includes(s);

/** Radar frame window: observed frames of the last two hours, at most this many, roughly this far apart. */
export const RADAR_WINDOW_MIN = 120;
export const RADAR_MAX_FRAMES = 13;
export const RADAR_FRAME_SPACING_MIN = 10;
/** A tile timestamp older than this (or in the future beyond the slack) is refused by the tile route. */
export const RADAR_TILE_MAX_AGE_MIN = 180;
const FUTURE_SLACK_MIN = 10;

/* ------------------------------------------------------------------------------------------------
 * Attribution. Agency names are proper names, shown as the agencies publish them; only the source
 * note itself follows the page language where the licensor prescribes a wording in that language
 * (DWD: "Datenbasis: Deutscher Wetterdienst"; ECCC: "Data Source / Source des données").
 * ---------------------------------------------------------------------------------------------- */
export function radarAttribution(id: RadarProviderId, lang: PageLang | string): string {
  switch (id) {
    case "dwd":
      return lang === "de" ? "Datenbasis: Deutscher Wetterdienst" : "Radar: Deutscher Wetterdienst (CC BY 4.0)";
    case "noaa":
      return "Radar: NOAA/NWS MRMS";
    case "msc":
      return lang === "fr"
        ? "Source des données\u00a0: Environnement et Changement climatique Canada"
        : "Data Source: Environment and Climate Change Canada";
    case "fmi":
      return lang === "fi" ? "Tutka: Ilmatieteen laitos (CC BY 4.0)" : "Radar: Finnish Meteorological Institute (CC BY 4.0)";
  }
}

/* ------------------------------------------------------------------------------------------------
 * Tile math — XYZ (slippy) tile → EPSG:3857 bbox for a 256 px WMS GetMap.
 * ---------------------------------------------------------------------------------------------- */
export const WEB_MERCATOR_HALF = 20037508.342789244;

export function tileBbox3857(z: number, x: number, y: number): [number, number, number, number] {
  const size = (2 * WEB_MERCATOR_HALF) / 2 ** z;
  const minx = -WEB_MERCATOR_HALF + x * size;
  const maxy = WEB_MERCATOR_HALF - y * size;
  return [minx, maxy - size, minx + size, maxy];
}

/** Tile x/y range (inclusive) covering a lon/lat box at zoom z. */
export function tileRangeFor(bounds: readonly [number, number, number, number], z: number) {
  const n = 2 ** z;
  const lonToX = (lon: number) => Math.floor(((lon + 180) / 360) * n);
  const latToY = (lat: number) => {
    const r = (Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180;
    return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
  };
  const clamp = (v: number) => Math.max(0, Math.min(n - 1, v));
  const [w, s, e, nn] = bounds;
  return { minX: clamp(lonToX(w)), maxX: clamp(lonToX(e)), minY: clamp(latToY(nn)), maxY: clamp(latToY(s)) };
}

/* ------------------------------------------------------------------------------------------------
 * Time handling. Frame times travel in URLs in ISO 8601 BASIC form (20260916T2210Z / with seconds
 * 20260916T221014Z) — no colons in a path segment.
 * ---------------------------------------------------------------------------------------------- */
export function toTimeToken(ms: number): string {
  const iso = new Date(ms).toISOString(); // 2026-09-16T22:10:14.000Z
  const d = iso.slice(0, 10).replace(/-/g, "");
  const hh = iso.slice(11, 13);
  const mm = iso.slice(14, 16);
  const ss = iso.slice(17, 19);
  return `${d}T${hh}${mm}${ss === "00" ? "" : ss}Z`;
}

/** Parse a time token back to epoch ms; null when malformed. */
export function parseTimeToken(tok: string): number | null {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?Z$/.exec(tok);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  const ms = Date.UTC(+y, +mo - 1, +d, +h, +mi, s ? +s : 0);
  const back = new Date(ms);
  // Reject overflowing fields (month 13, 25:00 …) instead of letting Date roll them over.
  if (back.getUTCMonth() !== +mo - 1 || back.getUTCDate() !== +d || back.getUTCHours() !== +h || back.getUTCMinutes() !== +mi) return null;
  return ms;
}

/** Is `ms` a plausible frame time for this provider right now (window + step alignment)? */
export function isValidFrameTime(p: RadarProvider, ms: number, now = Date.now()): boolean {
  if (!Number.isFinite(ms)) return false;
  if (ms < now - RADAR_TILE_MAX_AGE_MIN * 60_000 || ms > now + FUTURE_SLACK_MIN * 60_000) return false;
  if (p.stepMinutes == null) return true; // irregular MRMS steps (nearestValue on the server)
  return ms % (p.stepMinutes * 60_000) === 0;
}

/** Upstream WMS GetMap URL for one 256 px tile. Callers validate id/time/z/x/y first. */
export function wmsTileUrl(p: RadarProvider, ms: number, z: number, x: number, y: number): string {
  const bbox = tileBbox3857(z, x, y).map((v) => v.toFixed(2)).join(",");
  const time = new Date(ms).toISOString().replace(".000Z", "Z");
  const q = new URLSearchParams({
    SERVICE: "WMS",
    VERSION: "1.3.0",
    REQUEST: "GetMap",
    LAYERS: p.layer,
    STYLES: "",
    CRS: "EPSG:3857",
    BBOX: bbox,
    WIDTH: "256",
    HEIGHT: "256",
    FORMAT: "image/png",
    TRANSPARENT: "true",
    TIME: time,
  });
  return `${p.wms}?${q.toString()}`;
}

export function wmsCapabilitiesUrl(p: RadarProvider): string {
  // Layer-scoped capabilities where the server supports it (GeoServer virtual services, GeoMet
  // LAYERS=) — DWD's full document is 863 KB, the scoped one 18 KB.
  switch (p.id) {
    case "dwd":
      return "https://maps.dwd.de/geoserver/dwd/Niederschlagsradar/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities";
    case "noaa":
      return "https://opengeo.ncep.noaa.gov/geoserver/conus/conus_bref_qcd/ows?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities";
    case "msc":
      return "https://geo.weather.gc.ca/geomet?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities&LAYERS=RADAR_1KM_RRAI";
    case "fmi":
      return "https://openwms.fmi.fi/geoserver/Radar/suomi_rr_eureffin/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities";
  }
}

/** Same-origin tile template for MapLibre. */
export function radarTileTemplate(id: RadarProviderId, ms: number): string {
  return `/api/tiles/radar/${id}/${toTimeToken(ms)}/{z}/{x}/{y}.png`;
}

/* ------------------------------------------------------------------------------------------------
 * Capabilities parsing.
 * ---------------------------------------------------------------------------------------------- */
const ISO_DURATION = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/;

/** Expand one WMS dimension value list: "a/b/PT5M" ranges and/or comma lists → sorted epoch ms.
 *  Ranges are expanded only inside [floorMs, ∞) so a 4-day DWD range doesn't build 1,000 entries. */
export function parseTimeDimension(text: string, floorMs = -Infinity): number[] {
  const out = new Set<number>();
  for (const raw of text.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    const bits = part.split("/");
    if (bits.length === 3) {
      const start = Date.parse(bits[0]);
      const end = Date.parse(bits[1]);
      const m = ISO_DURATION.exec(bits[2]);
      if (!Number.isFinite(start) || !Number.isFinite(end) || !m) continue;
      const step = ((+(m[1] ?? 0) * 60 + +(m[2] ?? 0)) * 60 + +(m[3] ?? 0)) * 1000;
      if (step <= 0) continue;
      let t = start;
      if (floorMs > start) t = start + Math.ceil((floorMs - start) / step) * step;
      for (let i = 0; t <= end && i < 5000; t += step, i++) out.add(t);
    } else if (bits.length === 1) {
      const t = Date.parse(part);
      if (Number.isFinite(t) && t >= floorMs) out.add(t);
    }
  }
  return [...out].sort((a, b) => a - b);
}

/** Pull one named <Dimension> of the (first) layer that carries it out of a WMS 1.3.0 capabilities doc. */
export function dimensionText(xml: string, name: string): string | null {
  const re = new RegExp(`<Dimension\\b[^>]*\\bname="${name}"[^>]*>([^<]*)</Dimension>`, "i");
  const m = re.exec(xml);
  return m ? m[1].trim() : null;
}

/** OBSERVED frame times from a capabilities document, newest last.
 *  DWD: TIME includes +2 h forecast steps → cut at the newest REFERENCE_TIME. */
export function observedTimesFromCapabilities(xml: string, now = Date.now()): number[] {
  const timeText = dimensionText(xml, "time");
  if (!timeText) return [];
  const floor = now - RADAR_TILE_MAX_AGE_MIN * 60_000;
  let times = parseTimeDimension(timeText, floor);
  const refText = dimensionText(xml, "REFERENCE_TIME");
  if (refText) {
    const refs = parseTimeDimension(refText);
    const latestRef = refs.length ? refs[refs.length - 1] : null;
    if (latestRef != null) times = times.filter((t) => t <= latestRef);
  }
  // Never a frame from the future, whatever the document claims.
  return times.filter((t) => t <= now);
}

/** Pick the loop: last RADAR_WINDOW_MIN minutes, frames at least ~RADAR_FRAME_SPACING_MIN apart,
 *  walking back from the newest so the newest observation is always included. */
export function pickFrames(times: number[], opts: { windowMin?: number; spacingMin?: number; max?: number } = {}): number[] {
  const windowMs = (opts.windowMin ?? RADAR_WINDOW_MIN) * 60_000;
  const spacingMs = (opts.spacingMin ?? RADAR_FRAME_SPACING_MIN) * 60_000;
  const max = opts.max ?? RADAR_MAX_FRAMES;
  if (!times.length) return [];
  const sorted = [...times].sort((a, b) => a - b);
  const newest = sorted[sorted.length - 1];
  const picked: number[] = [];
  // Small tolerance so irregular MRMS steps (…:07:50, …:10:14) still land ~10 min apart.
  const tol = 90_000;
  for (let i = sorted.length - 1; i >= 0 && picked.length < max; i--) {
    const t = sorted[i];
    if (t < newest - windowMs) break;
    if (!picked.length || picked[picked.length - 1] - t >= spacingMs - tol) picked.push(t);
  }
  return picked.reverse();
}
