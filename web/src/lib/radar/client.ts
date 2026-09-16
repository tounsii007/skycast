// Browser side of the radar frame list — same-origin /api/radar?provider=… (see app/api/radar).
import { radarTileTemplate, type RadarProviderId } from "./providers";

export interface RadarFrame {
  provider: RadarProviderId;
  /** epoch ms */
  time: number;
  /** MapLibre tile template on our tile proxy. */
  tiles: string;
}

export async function fetchRadarFrames(provider: RadarProviderId, signal?: AbortSignal): Promise<RadarFrame[]> {
  const res = await fetch(`/api/radar?provider=${provider}`, { signal });
  if (!res.ok) throw new Error("radar unavailable");
  const d = (await res.json()) as { frames?: { time: number }[] };
  return (d.frames ?? [])
    .filter((f) => Number.isFinite(f.time))
    .map((f) => ({ provider, time: f.time, tiles: radarTileTemplate(provider, f.time) }));
}
