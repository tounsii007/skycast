// One shared timeline for a map that shows SEVERAL radar composites at once (/weather-map):
// DWD and FMI publish every 5 min, MSC every 6, MRMS every ~2 — the slider needs common steps.
// Slots run back from the newest observation anywhere in RADAR_FRAME_SPACING_MIN steps; each
// provider shows its newest frame at or just after the slot time, and nothing for that slot when
// its newest candidate is older than `staleMin` (a lagging service is hidden, not frozen).
import { RADAR_FRAME_SPACING_MIN, RADAR_MAX_FRAMES, type RadarProviderId } from "./providers";
import type { RadarFrame } from "./client";
import { RADAR_PROVIDERS } from "./providers";

export interface RadarSlot {
  time: number;
  frames: Partial<Record<RadarProviderId, RadarFrame>>;
}

export function buildRadarTimeline(
  lists: RadarFrame[][],
  opts: { spacingMin?: number; maxSlots?: number; staleMin?: number; aheadMin?: number } = {},
): RadarSlot[] {
  const spacing = (opts.spacingMin ?? RADAR_FRAME_SPACING_MIN) * 60_000;
  const maxSlots = opts.maxSlots ?? RADAR_MAX_FRAMES;
  const stale = (opts.staleMin ?? 12) * 60_000;
  const ahead = (opts.aheadMin ?? 3) * 60_000;
  const sorted = lists.filter((l) => l.length).map((l) => [...l].sort((a, b) => a.time - b.time));
  if (!sorted.length) return [];
  const newest = Math.max(...sorted.map((l) => l[l.length - 1].time));
  const slots: RadarSlot[] = [];
  for (let k = 0; k < maxSlots; k++) {
    const t = newest - k * spacing;
    const frames: RadarSlot["frames"] = {};
    for (const list of sorted) {
      let pick: RadarFrame | undefined;
      for (const f of list) if (f.time <= t + ahead) pick = f;
      if (pick && t - pick.time <= stale) frames[pick.provider] = pick;
    }
    if (!Object.keys(frames).length) break;
    slots.push({ time: t, frames });
  }
  return slots.reverse();
}

/** The composite a legend should describe for a view: the one covering the view centre, else the
 *  first whose box intersects the view, else null (no radar on screen → no radar legend). */
export function radarProviderInView(
  center: { lat: number; lon: number },
  view: { west: number; south: number; east: number; north: number },
  covering: (lat: number, lon: number) => RadarProviderId | null,
): RadarProviderId | null {
  const atCenter = covering(center.lat, center.lon);
  if (atCenter) return atCenter;
  for (const p of Object.values(RADAR_PROVIDERS)) {
    const [w, s, e, n] = p.bounds;
    if (w < view.east && e > view.west && s < view.north && n > view.south) return p.id;
  }
  return null;
}
