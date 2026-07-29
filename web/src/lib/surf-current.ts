// Pure ocean-current classification — no server/DB imports, shared by the fetch layer and tests.
// The Open-Meteo marine model reports the surface current as a velocity (km/h) and a direction the
// water flows TOWARD (unlike wind/waves, which use the direction they come FROM). A strong current
// means drift and rips to plan the paddle-out and line-up around.

export type CurrentStrength = "slack" | "weak" | "moderate" | "strong";

/** Band the surface-current speed (km/h). Null when there is no reading. Thresholds are chosen so a
 *  typical negligible drift reads "slack" and a rip-worthy flow reads "strong". */
export function currentStrength(velKmh: number | null | undefined): CurrentStrength | null {
  if (velKmh == null || !Number.isFinite(velKmh)) return null;
  const v = Math.abs(velKmh);
  if (v < 0.4) return "slack";
  if (v < 1.5) return "weak";
  if (v < 3.5) return "moderate";
  return "strong";
}
