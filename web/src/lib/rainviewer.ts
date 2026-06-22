// RainViewer public radar/satellite — reached SAME-ORIGIN: the frame metadata
// comes from /api/radar (proxies api.rainviewer.com server-side) and the tiles
// stream through /api/tiles/rainviewer/* (proxies tilecache.rainviewer.com), so
// the browser never names a RainViewer origin. No key.

export interface RadarFrame {
  time: number; // unix seconds
  path: string; // e.g. /v2/radar/<id>
  kind: "past" | "nowcast";
}

export interface RainViewerData {
  host: string;
  radar: RadarFrame[];
  satellite: { time: number; path: string }[];
}

// Same-origin tile-proxy prefix. RainViewer's frame `path` (e.g. "/v2/radar/<id>")
// is appended to this by the tile builders below, and the proxy maps it back to
// tilecache.rainviewer.com from its server-side allowlist.
const TILE_PROXY = "/api/tiles/rainviewer";

/** The (subset of the) raw RainViewer maps payload we consume, via /api/radar. */
interface RawFrame {
  time: number;
  path: string;
}
interface RawRainViewer {
  host?: string;
  radar?: { past?: RawFrame[]; nowcast?: RawFrame[] };
  satellite?: { infrared?: RawFrame[] };
}

export async function getRainViewer(signal?: AbortSignal): Promise<RainViewerData> {
  const res = await fetch("/api/radar", { signal });
  if (!res.ok) throw new Error("RainViewer unavailable");
  const d = (await res.json()) as RawRainViewer;
  const past: RadarFrame[] = (d.radar?.past ?? []).map((f) => ({
    time: f.time,
    path: f.path,
    kind: "past" as const,
  }));
  const nowcast: RadarFrame[] = (d.radar?.nowcast ?? []).map((f) => ({
    time: f.time,
    path: f.path,
    kind: "nowcast" as const,
  }));
  return {
    // The host is now our own tile proxy — callers build tile templates against it.
    host: TILE_PROXY,
    radar: [...past, ...nowcast],
    satellite: d.satellite?.infrared ?? [],
  };
}

// color: 0 BW, 1 original, 2 universal blue, 3 TITAN, 4 weather channel, 6 NEXRAD…
// `host` is the same-origin tile-proxy prefix; `path` is RainViewer's frame path,
// so the result is e.g. /api/tiles/rainviewer/v2/radar/<id>/256/{z}/{x}/{y}/4/1_1.png.
export function radarTileUrl(host: string, path: string, color = 4, snow = true): string {
  return `${host}${path}/256/{z}/{x}/{y}/${color}/1_${snow ? 1 : 0}.png`;
}

export function satelliteTileUrl(host: string, path: string): string {
  return `${host}${path}/256/{z}/{x}/{y}/0/0_0.png`;
}
