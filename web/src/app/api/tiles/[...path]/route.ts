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

import { withApiCounter } from "@/lib/api-stats";
import { BACKEND } from "../../_upstream";
import { upstreamFor } from "@/lib/tile-allowlist";

// Cache hard: a tile for a given path never changes (rainviewer paths are
// timestamped, carto/arcgis/gibs are spatially fixed).
const TILE_CACHE = "public, max-age=86400, s-maxage=86400, immutable";
// Country flags are TRULY immutable (the image at /flag/<cc>.svg never changes) and are
// requested across many views (countries, travel, outlook, compare…), so cache them for a
// DECADE — once a flag is fetched it is never re-requested over the wire again. They are
// vector SVG streamed through verbatim (no transcoding/resampling), so caching never
// affects their quality — they stay pixel-perfect crisp at any zoom.
const FLAG_CACHE = "public, max-age=315360000, s-maxage=315360000, immutable";

const UPSTREAM_TIMEOUT_MS = 12_000;

// A 1×1 fully-transparent PNG. Weather raster tiles (radar/satellite) legitimately
// 404 where there is NO data (e.g. radar tiles over open ocean) — the correct render
// there is "nothing", i.e. transparent, NOT an error. Serving this on an upstream 404
// keeps MapLibre from firing a tile-load `error` for every empty tile, which was the
// root cause of the persistent "map data could not be loaded" toast. Genuine upstream
// outages (5xx / timeout / network) still return an error status below so a real
// failure can still surface. Flags are excluded — their component wants the 404 so it
// can fall back to the ISO code.
const TRANSPARENT_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

async function __GET(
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
  let lastStatus = 0;
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await fetch(fetchUrl, {
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        // A couple of upstreams (notably RainViewer/jsDelivr-style CDNs) are picky
        // about a missing/odd UA; send a stable identifying one.
        headers: { "user-agent": "weathervio-suite (open-source weather app)" },
      });
      if (r.ok && r.body) {
        res = r;
        break;
      }
      lastStatus = r.status;
    } catch (e) {
      lastName = (e as { name?: string })?.name;
    }
    if (isFlag && i < attempts - 1) await new Promise((s) => setTimeout(s, 150 * (i + 1)));
  }
  if (!res) {
    // Missing weather tile (upstream 404) → serve a transparent PNG, not an error, so
    // the map renders "no data here" silently instead of tripping a failure toast.
    // Flags keep the 404 (their component falls back to the ISO code).
    if (!isFlag && lastStatus === 404) {
      return new Response(TRANSPARENT_PNG, {
        status: 200,
        headers: { "content-type": "image/png", "cache-control": TILE_CACHE },
      });
    }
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
      "cache-control": isFlag ? FLAG_CACHE : TILE_CACHE,
    },
  });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("tiles", "GET", __GET);
