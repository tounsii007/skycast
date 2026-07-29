// Pure surf-wind classification — offshore vs onshore, the single biggest wind factor in surf
// quality. No server/DB imports, so it is shared by the view and unit tests.
//
// Physics: swell travels FROM the open sea TO the shore. An OFFSHORE wind blows from the land back
// out to sea — i.e. against the swell's travel — holding the wave face up and clean. An ONSHORE
// wind blows with the swell, from sea to land, crumbling the face. Both are given in the
// meteorological "direction FROM which it comes" convention, so:
//   - wind_from OPPOSITE to swell_from  (angular difference ≈ 180°) → offshore (clean)
//   - wind_from ALIGNED with swell_from (angular difference ≈ 0°)   → onshore (messy)
// The classification therefore needs only the two "from" bearings — no per-break orientation data,
// and it self-adjusts as the swell direction shifts.

export type WindShore = "offshore" | "cross-offshore" | "cross" | "cross-onshore" | "onshore";

export interface WindShoreResult {
  shore: WindShore;
  /** Angular difference between the wind-from and swell-from bearings, 0..180 (180 = fully offshore). */
  angle: number;
  /** 0..1 grooming score: 1 = perfectly offshore (cleans the wave), 0 = straight onshore. */
  score: number;
}

/** Smallest absolute angle (0..180°) between two compass bearings. */
export function bearingDelta(a: number, b: number): number {
  const raw = Math.abs(a - b) % 360;
  return raw > 180 ? 360 - raw : raw;
}

/**
 * Classify the wind relative to the incoming swell. `windFrom` and `swellFrom` are meteorological
 * bearings (degrees, the direction each comes FROM). Returns null when either is unavailable
 * (e.g. flat sea with no swell direction), which the caller renders as "wind only, no read".
 */
export function windShore(
  windFrom: number | null | undefined,
  swellFrom: number | null | undefined,
): WindShoreResult | null {
  if (windFrom == null || swellFrom == null || !Number.isFinite(windFrom) || !Number.isFinite(swellFrom)) return null;
  const angle = bearingDelta(windFrom, swellFrom); // 0 = wind with swell (onshore), 180 = against (offshore)
  const score = angle / 180;
  let shore: WindShore;
  if (angle >= 150) shore = "offshore";
  else if (angle >= 110) shore = "cross-offshore";
  else if (angle >= 70) shore = "cross";
  else if (angle >= 30) shore = "cross-onshore";
  else shore = "onshore";
  return { shore, angle, score };
}
