// Server side of the radar frame list: fetch a provider's (layer-scoped) WMS capabilities, keep
// the OBSERVED times, pick the loop. Cached per process for 60 s with in-flight de-duplication,
// so a burst of map loads costs one capabilities request per provider per minute; the last good
// list is served for up to 10 min when the service hiccups.
import {
  RADAR_PROVIDERS,
  observedTimesFromCapabilities,
  pickFrames,
  toTimeToken,
  wmsCapabilitiesUrl,
  type RadarProviderId,
} from "./providers";

export const RADAR_UA = "weathervio.com radar (+https://weathervio.com)";
const FRESH_MS = 60_000;
const STALE_MS = 10 * 60_000;
const TIMEOUT_MS = 10_000;

export interface RadarFramesPayload {
  provider: RadarProviderId;
  /** Frame times, oldest first: epoch ms + the URL token used in tile paths. */
  frames: { time: number; token: string }[];
}

type Entry = { at: number; value: RadarFramesPayload };
const cache = new Map<RadarProviderId, Entry>();
const inflight = new Map<RadarProviderId, Promise<RadarFramesPayload>>();

async function load(id: RadarProviderId): Promise<RadarFramesPayload> {
  const res = await fetch(wmsCapabilitiesUrl(RADAR_PROVIDERS[id]), {
    headers: { "user-agent": RADAR_UA, accept: "text/xml,application/xml" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`capabilities ${id} ${res.status}`);
  const xml = await res.text();
  const times = pickFrames(observedTimesFromCapabilities(xml));
  if (!times.length) throw new Error(`capabilities ${id}: no observed times`);
  return { provider: id, frames: times.map((t) => ({ time: t, token: toTimeToken(t) })) };
}

export async function getRadarFrames(id: RadarProviderId, now = Date.now()): Promise<RadarFramesPayload> {
  const hit = cache.get(id);
  if (hit && now - hit.at < FRESH_MS) return hit.value;
  let p = inflight.get(id);
  if (!p) {
    p = load(id)
      .then((value) => {
        cache.set(id, { at: Date.now(), value });
        return value;
      })
      .finally(() => inflight.delete(id));
    inflight.set(id, p);
  }
  try {
    return await p;
  } catch (e) {
    if (hit && now - hit.at < STALE_MS) return hit.value;
    throw e;
  }
}

/** Test hook. */
export function __resetRadarFramesCache() {
  cache.clear();
  inflight.clear();
}
