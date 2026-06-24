// Same-origin streaming TILE proxy. Map tiles load as <img>/MapLibre raster (not
// fetch), so to keep img-src/connect-src at 'self' they must also be same-origin.
// This catch-all maps an INTERNAL path to the correct upstream tile URL from a
// SERVER-SIDE allowlist, fetches the tile, and streams it back with the upstream
// Content-Type and a long, immutable Cache-Control. Anything not matching the
// allowlist is rejected (404) — a tile proxy must never become an open relay.
//
// Internal → upstream mapping (see TILE_BUILDERS):
//   /api/tiles/carto/<layer>/<z>/<x>/<y>.png[@2x]  → *.basemaps.cartocdn.com
//   /api/tiles/arcgis/<z>/<y>/<x>                  → server.arcgisonline.com
//   /api/tiles/gibs/<date>/<z>/<y>/<x>.jpg         → gibs.earthdata.nasa.gov
//   /api/tiles/rainviewer/<rest...>               → tilecache.rainviewer.com
//   /api/tiles/flag/<cc>.svg                       → flagcdn.com (country flags)

import { BACKEND } from "../../_upstream";

// Cache hard: a tile for a given path never changes (rainviewer paths are
// timestamped, carto/arcgis/gibs are spatially fixed).
const TILE_CACHE = "public, max-age=86400, s-maxage=86400, immutable";

const UPSTREAM_TIMEOUT_MS = 12_000;

// Carto raster layers actually used by the maps. Voyager layers live under a
// `rastertiles/` prefix upstream; the allowlist maps our short key to the real
// upstream sub-path so the client never names a raw upstream URL.
const CARTO_LAYERS: Record<string, string> = {
  dark_only_labels: "dark_only_labels",
  dark_nolabels: "dark_nolabels",
  light_only_labels: "light_only_labels",
  light_nolabels: "light_nolabels",
  voyager_nolabels: "rastertiles/voyager_nolabels",
  voyager_only_labels: "rastertiles/voyager_only_labels",
};

// Esri (ArcGIS Online) MapServer raster basemaps — free, key-less, all served
// from the SAME host under .../<service>/MapServer/tile/{z}/{y}/{x}. Exposed by a
// SHORT internal key so the client never names a raw upstream service path, and
// only these allowlisted services resolve (no SSRF / arbitrary service access).
// These back the unified weather map's basemap-style palette.
const ESRI_SERVICES: Record<string, string> = {
  imagery: "World_Imagery", // true-colour satellite (app default)
  street: "World_Street_Map", // self-labelled streets
  topo: "World_Topo_Map", // self-labelled topographic / terrain
  ocean: "Ocean/World_Ocean_Base", // bathymetry / ocean (under the Ocean/ service folder)
  natgeo: "NatGeo_World_Map", // self-labelled National Geographic
  physical: "World_Physical_Map", // shaded relief, label-less
  graydark: "Canvas/World_Dark_Gray_Base", // muted dark canvas
  graylight: "Canvas/World_Light_Gray_Base", // muted light canvas
};

const isInt = (s: string) => /^\d{1,3}$/.test(s);
const isZ = (s: string) => /^\d{1,2}$/.test(s);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
// Two-letter ISO country code for flags.
const isCc = (s: string) => /^[a-z]{2}$/.test(s);

/** Build the upstream URL for an internal tile path, or null if it isn't on the
 *  allowlist (every segment is validated so no path traversal / SSRF is possible). */
function upstreamFor(parts: string[]): string | null {
  const [provider, ...rest] = parts;

  if (provider === "carto") {
    // carto/<layer>/<z>/<x>/<y>.png  (the y may carry an @2x retina suffix)
    if (rest.length !== 4) return null;
    const [layer, z, x, yFile] = rest;
    const sub = CARTO_LAYERS[layer];
    if (!sub) return null;
    const m = yFile.match(/^(\d{1,3})(@2x)?\.png$/);
    if (!m || !isZ(z) || !isInt(x)) return null;
    const y = m[1];
    const retina = m[2] ?? "";
    // Carto serves the same tile from a/b/c subdomains; pick one deterministically.
    const host = ["a", "b", "c"][(Number(x) + Number(y)) % 3];
    return `https://${host}.basemaps.cartocdn.com/${sub}/${z}/${x}/${y}${retina}.png`;
  }

  if (provider === "arcgis") {
    // arcgis/<service>/<z>/<y>/<x>  (Esri MapServer rasters — note z/y/x order).
    // Back-compat: arcgis/<z>/<y>/<x> with no service segment = World Imagery,
    // so existing 3-segment callers keep working.
    let service: string;
    let z: string;
    let y: string;
    let x: string;
    if (rest.length === 4) {
      [service, z, y, x] = rest;
    } else if (rest.length === 3) {
      service = "imagery";
      [z, y, x] = rest;
    } else {
      return null;
    }
    const svc = ESRI_SERVICES[service];
    if (!svc || !isZ(z) || !isInt(y) || !isInt(x)) return null;
    return `https://server.arcgisonline.com/ArcGIS/rest/services/${svc}/MapServer/tile/${z}/${y}/${x}`;
  }

  if (provider === "gibs") {
    // gibs/<date>/<z>/<y>/<x>.jpg  (NASA GIBS true-colour)
    if (rest.length !== 4) return null;
    const [date, z, y, xFile] = rest;
    const m = xFile.match(/^(\d{1,3})\.jpg$/);
    if (!isDate(date) || !isZ(z) || !isInt(y) || !m) return null;
    const x = m[1];
    return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`;
  }

  if (provider === "rainviewer") {
    // rainviewer/<rest...> — the rest is RainViewer's own opaque path
    // (/v2/radar/<id>/256/<z>/<x>/<y>/<color>/<opts>.png). Validate that every
    // segment is a safe token and that it ends in .png so this can't be coerced
    // into fetching an arbitrary upstream resource.
    if (rest.length < 3) return null;
    for (const seg of rest) {
      if (!/^[A-Za-z0-9_.-]+$/.test(seg)) return null;
    }
    if (!rest[rest.length - 1].endsWith(".png")) return null;
    return `https://tilecache.rainviewer.com/${rest.join("/")}`;
  }

  if (provider === "flag") {
    // flag/<cc>.svg → flagcdn country flag
    if (rest.length !== 1) return null;
    const m = rest[0].match(/^([a-z]{2})\.svg$/);
    if (!m || !isCc(m[1])) return null;
    return `https://flagcdn.com/${m[1]}.svg`;
  }

  return null;
}

export async function GET(
  req: Request,
  // Explicit context type (the catch-all gives a string[]); avoids depending on
  // Next's generated `RouteContext` global, so a standalone `tsc --noEmit` (no
  // prior build / no .next/types) type-checks cleanly too.
  ctx: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path } = await ctx.params;
  const parts = Array.isArray(path) ? path : [path];
  const upstream = upstreamFor(parts);
  if (!upstream) {
    return new Response("not_found", { status: 404, headers: { "cache-control": "no-store" } });
  }

  // Route the tile fetch through the backend's allow-listed tile streamer when a
  // backend origin is configured, so no client (server included) touches a tile host
  // directly; else fetch the upstream tile directly (default).
  const fetchUrl = BACKEND ? `${BACKEND}/api/v1/tiles?url=${encodeURIComponent(upstream)}` : upstream;
  // Flags are small + stable and a page like /travel requests dozens at once, so the
  // upstream occasionally drops one under that burst — retry a few times (with a short
  // backoff) so every country resolves. Map tiles fetch once (a retry storm there is worse
  // than a single dropped tile, which the map re-requests on the next pan anyway).
  const isFlag = parts[0] === "flag";
  const attempts = isFlag ? 4 : 1;
  let res: Response | null = null;
  let lastName: string | undefined;
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await fetch(fetchUrl, {
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        // A couple of upstreams (notably RainViewer/jsDelivr-style CDNs) are picky
        // about a missing/odd UA; send a stable identifying one.
        headers: { "user-agent": "skycast-suite (open-source weather app)" },
      });
      if (r.ok && r.body) {
        res = r;
        break;
      }
    } catch (e) {
      lastName = (e as { name?: string })?.name;
    }
    if (isFlag && i < attempts - 1) await new Promise((s) => setTimeout(s, 150 * (i + 1)));
  }
  if (!res) {
    return new Response("upstream_error", {
      status: lastName === "TimeoutError" ? 504 : 502,
      headers: { "cache-control": "no-store" },
    });
  }

  // Stream the bytes straight through with the upstream content-type and our
  // long cache. Default to image/png for tiles that omit a content-type.
  return new Response(res.body, {
    status: 200,
    headers: {
      "content-type": res.headers.get("content-type") ?? "image/png",
      "cache-control": TILE_CACHE,
    },
  });
}
