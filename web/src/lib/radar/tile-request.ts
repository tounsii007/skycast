// Validation of a radar tile path — the security boundary of the radar tile proxy (no open relay,
// no bulk harvesting through us): /api/tiles/radar/<provider>/<time token>/<z>/<x>/<y>.png
//   provider  one of the registry ids
//   time      ISO basic token, inside the last 3 h, aligned to the provider's step (MRMS: any second)
//   z         1 … provider.maxZoom
//   x/y       inside the provider's radar box at that zoom
import {
  RADAR_PROVIDERS,
  isRadarProviderId,
  isValidFrameTime,
  parseTimeToken,
  tileRangeFor,
  wmsTileUrl,
  type RadarProvider,
} from "./providers";

export interface RadarTileRequest {
  provider: RadarProvider;
  time: number;
  z: number;
  x: number;
  y: number;
  upstream: string;
}

export const RADAR_MIN_ZOOM = 1;

/** `parts` = the path AFTER "radar/", i.e. [provider, token, z, x, "y.png"]. */
export function parseRadarTilePath(parts: string[], now = Date.now()): RadarTileRequest | null {
  if (parts.length !== 5) return null;
  const [id, token, zs, xs, yFile] = parts;
  if (!isRadarProviderId(id)) return null;
  const provider = RADAR_PROVIDERS[id];
  const time = parseTimeToken(token);
  if (time == null || !isValidFrameTime(provider, time, now)) return null;
  if (!/^\d{1,2}$/.test(zs) || !/^\d{1,4}$/.test(xs)) return null;
  const ym = /^(\d{1,4})\.png$/.exec(yFile);
  if (!ym) return null;
  const z = Number(zs);
  const x = Number(xs);
  const y = Number(ym[1]);
  if (z < RADAR_MIN_ZOOM || z > provider.maxZoom) return null;
  const r = tileRangeFor(provider.bounds, z);
  if (x < r.minX || x > r.maxX || y < r.minY || y > r.maxY) return null;
  return { provider, time, z, x, y, upstream: wmsTileUrl(provider, time, z, x, y) };
}
