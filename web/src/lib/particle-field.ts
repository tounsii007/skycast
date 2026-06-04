// Pure helper for the wind-particle motion used by WeatherCanvas.
//
// The headless preview pauses requestAnimationFrame, so the on-canvas animation
// can't be observed frame-by-frame in CI. Extracting the integration step as a
// pure function lets us PROVE deterministically that particles move with the
// wind (direction, magnitude, the latitude correction, and cumulative motion
// over many frames) without needing a canvas or a compositor.

/**
 * Advect one wind particle a single step.
 *
 * Given a particle at [lng, lat] (degrees) and the local wind vector (`u` east,
 * `v` north, in field units) plus the per-frame step constant `k`, returns the
 * next `[lng, lat]`. The `cos(lat)` divisor keeps the *visual* longitudinal
 * speed roughly uniform away from the equator (a degree of longitude spans less
 * ground near the poles); it is floored at 0.2 so particles near the poles don't
 * shoot across the globe. With zero wind the position is unchanged.
 */
export function advect(
  lng: number,
  lat: number,
  u: number,
  v: number,
  k: number,
): [number, number] {
  const latR = (lat * Math.PI) / 180;
  return [lng + (u * k) / Math.max(0.2, Math.cos(latR)), lat + v * k];
}
