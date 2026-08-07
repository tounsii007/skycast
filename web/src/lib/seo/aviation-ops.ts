// Airport operational status — the PURE, unit-tested aviation-operations layer for the
// /airport-weather/<iata> view. Turns a plain surface forecast into three passenger- and
// pilot-facing readouts: takeoff/landing operability (🟢🟡🔴), weather-delay risk, and the
// list of active aviation weather warnings. Every threshold is an explicit constant here so
// the copy and the colours can never drift from the logic, and the view stays a thin renderer.
//
// Units: inputs arrive in the app's native units (km/h, metres, °C, mm, WMO weather code);
// wind is converted to KNOTS and visibility to STATUTE MILES internally because those are the
// bands pilots actually reason in. NOT an operational product — advisory only.
import { kmhToKt, mToSm, oktaLabel } from "@/lib/flugwetter";

/* ------------------------------- WMO code groups ------------------------------- */
// Open-Meteo weather_code (WMO 4677 subset). Grouped so the thresholds read in plain terms.
export const isThunder = (wc: number) => wc >= 95; // 95 thunderstorm, 96/99 with hail
export const isFogCode = (wc: number) => wc === 45 || wc === 48; // fog / depositing rime fog
export const isSnowCode = (wc: number) => (wc >= 71 && wc <= 77) || wc === 85 || wc === 86;
export const isFreezing = (wc: number) => wc === 56 || wc === 57 || wc === 66 || wc === 67; // freezing drizzle/rain
/** Heaviest precipitation intensities (heavy rain/snow/showers, thunderstorm w/ hail). */
export const isHeavyPrecipCode = (wc: number) =>
  wc === 65 || wc === 67 || wc === 75 || wc === 82 || wc === 86 || wc === 99;

/* --------------------------------- shared input -------------------------------- */

export interface OpsInput {
  windKmh: number;
  gustKmh: number;
  /** Surface visibility in METRES. */
  visM: number;
  /** Precipitation in the current hour (mm). */
  precipMm: number;
  weatherCode: number;
  tempC: number;
}

/* ------------------------- takeoff / landing operability ----------------------- */

export type OpsLevel = 0 | 1 | 2; // 0 good (green), 1 limited (amber), 2 critical (red)
/** A factor that is degrading operations, with its own severity. */
export type OpsFactorKey = "gusts" | "wind" | "visibility" | "thunderstorm" | "fog" | "snow" | "freezing";

/**
 * Takeoff/landing operability = the WORST (max-severity) factor among wind, gusts, storm, fog,
 * visibility, precipitation and freezing precip. Green when nothing bites, amber when one factor
 * is marginal, red when any factor is critical. `reasons` lists every factor at severity ≥ 1
 * (most-severe first) so the view can name what is limiting operations.
 */
export function operability(i: OpsInput): { level: OpsLevel; reasons: OpsFactorKey[] } {
  const gustKt = kmhToKt(i.gustKmh);
  const windKt = kmhToKt(i.windKmh);
  const visSm = i.visM > 0 ? mToSm(i.visM) : 10;
  const sev = new Map<OpsFactorKey, OpsLevel>();

  // Gusts drive handling more than steady wind: ≥40 kt critical, ≥25 kt marginal.
  if (gustKt >= 40) sev.set("gusts", 2);
  else if (gustKt >= 25) sev.set("gusts", 1);
  // Strong steady wind alone.
  if (windKt >= 33) sev.set("wind", 2);
  else if (windKt >= 22) sev.set("wind", Math.max(sev.get("wind") ?? 0, 1) as OpsLevel);
  // Visibility bands (LIFR/IFR-ish): <1 SM critical, <3 SM marginal.
  if (visSm < 1) sev.set("visibility", 2);
  else if (visSm < 3) sev.set("visibility", 1);
  // Discrete hazards.
  if (isThunder(i.weatherCode)) sev.set("thunderstorm", 2);
  if (isFogCode(i.weatherCode)) sev.set("fog", (i.visM > 0 && i.visM < 1000 ? 2 : 1) as OpsLevel);
  if (isSnowCode(i.weatherCode)) sev.set("snow", (isHeavyPrecipCode(i.weatherCode) ? 2 : 1) as OpsLevel);
  if (isFreezing(i.weatherCode)) sev.set("freezing", 2); // freezing precip is always critical (airframe icing)

  let level: OpsLevel = 0;
  for (const v of sev.values()) if (v > level) level = v;
  const reasons = [...sev.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  return { level, reasons };
}

/* ------------------------------ weather-delay risk ----------------------------- */

export type DelayLevel = 0 | 1 | 2 | 3; // very low / low / medium / high

/**
 * Passenger-facing risk of WEATHER-driven delays. Correlated with operability but framed for
 * travellers: convective weather and near-zero visibility are the strongest delay drivers, then
 * strong gusts / low visibility / heavy or frozen precipitation, then ordinary marginal weather.
 */
export function delayRisk(i: OpsInput): { level: DelayLevel } {
  const gustKt = kmhToKt(i.gustKmh);
  const visSm = i.visM > 0 ? mToSm(i.visM) : 10;
  let score = 0;
  if (isThunder(i.weatherCode)) score = Math.max(score, 3);
  if (visSm < 1 || gustKt >= 40) score = Math.max(score, 3);
  if (visSm < 3 || gustKt >= 30 || isHeavyPrecipCode(i.weatherCode) || isFreezing(i.weatherCode)) score = Math.max(score, 2);
  if (visSm < 5 || gustKt >= 22 || isSnowCode(i.weatherCode) || i.precipMm >= 2.5) score = Math.max(score, 1);
  return { level: score as DelayLevel };
}

/* -------------------------------- weather warnings ----------------------------- */

export type WarnKey = "thunderstorm" | "wind" | "heat" | "cold" | "fog" | "snow" | "ice";
export type WarnLevel = 1 | 2; // 1 advisory (amber), 2 severe (red)

/**
 * Active aviation weather warnings, most-severe first. Each maps to an animated banner in the
 * view. Thresholds are deliberately conservative (advisory), not regulatory.
 */
export function aviationWarnings(i: OpsInput): Array<{ key: WarnKey; level: WarnLevel }> {
  const gustKt = kmhToKt(i.gustKmh);
  const windKt = kmhToKt(i.windKmh);
  const out: Array<{ key: WarnKey; level: WarnLevel }> = [];
  if (isThunder(i.weatherCode)) out.push({ key: "thunderstorm", level: 2 });
  if (gustKt >= 45 || windKt >= 34) out.push({ key: "wind", level: 2 });
  else if (gustKt >= 32 || windKt >= 25) out.push({ key: "wind", level: 1 });
  if (i.tempC >= 38) out.push({ key: "heat", level: 2 });
  else if (i.tempC >= 32) out.push({ key: "heat", level: 1 });
  if (i.tempC <= -12) out.push({ key: "cold", level: 2 });
  else if (i.tempC <= -5) out.push({ key: "cold", level: 1 });
  if (isFogCode(i.weatherCode) || (i.visM > 0 && i.visM < 1000))
    out.push({ key: "fog", level: (i.visM > 0 && i.visM < 500 ? 2 : 1) as WarnLevel });
  if (isSnowCode(i.weatherCode)) out.push({ key: "snow", level: (isHeavyPrecipCode(i.weatherCode) ? 2 : 1) as WarnLevel });
  if (isFreezing(i.weatherCode)) out.push({ key: "ice", level: 2 });
  return out.sort((a, b) => b.level - a.level);
}

/* ---------------------------- METAR-style coded line --------------------------- */

const pad = (n: number, w: number) => String(Math.max(0, Math.round(n))).padStart(w, "0");
const tt = (c: number) => (c < 0 ? "M" : "") + String(Math.abs(Math.round(c))).padStart(2, "0");

/**
 * Compose a METAR-STYLE coded observation from the model surface data — the familiar
 * `wind vis cloud temp/dew Qnnnn` string pilots read at a glance. NOT a real METAR (no official
 * station report, no ICAO/time guarantee), so callers label it a model estimate. Wind in kt,
 * visibility in metres (capped 9999), cloud as an okta group over the estimated ceiling.
 */
export function metarStyle(p: {
  station: string;
  windDir: number;
  windKmh: number;
  gustKmh: number;
  visM: number;
  cloudPct: number;
  ceilingFt: number;
  tempC: number;
  dewC: number;
  qnhHpa: number;
}): string {
  const windKt = kmhToKt(p.windKmh);
  const gustKt = kmhToKt(p.gustKmh);
  let wind: string;
  if (windKt < 1) wind = "00000KT";
  else {
    let dir = Math.round(p.windDir / 10) * 10;
    dir = ((dir % 360) + 360) % 360 || 360;
    const g = gustKt > windKt + 1 ? `G${pad(gustKt, 2)}` : "";
    wind = `${pad(dir, 3)}${pad(windKt, 2)}${g}KT`;
  }
  const vis = p.visM >= 9999 ? "9999" : pad(p.visM, 4);
  let cloud: string;
  if (!Number.isFinite(p.ceilingFt)) cloud = p.cloudPct < 12 ? "CAVOK" : "NSC";
  else cloud = `${oktaLabel(p.cloudPct)}${pad(p.ceilingFt / 100, 3)}`;
  return `${p.station.toUpperCase()} AUTO ${wind} ${vis} ${cloud} ${tt(p.tempC)}/${tt(p.dewC)} Q${pad(p.qnhHpa, 4)}`;
}

/* ------------------------------- sun / daylight -------------------------------- */

/** Golden/blue-hour windows + a low-sun (pilot glare) flag, from sunrise/sunset in minutes-of-day
 *  and the current minute-of-day. All windows are [startMin, endMin] pairs (may wrap past midnight
 *  in principle, but sunrise/sunset never do here). `glare` is true while the sun sits low. */
export function sunWindows(sunriseMin: number, sunsetMin: number, nowMin: number): {
  goldenAM: [number, number]; goldenPM: [number, number];
  blueAM: [number, number]; bluePM: [number, number];
  isDay: boolean; glare: boolean;
} {
  const goldenAM: [number, number] = [sunriseMin, sunriseMin + 60];
  const goldenPM: [number, number] = [sunsetMin - 60, sunsetMin];
  const blueAM: [number, number] = [sunriseMin - 30, sunriseMin];
  const bluePM: [number, number] = [sunsetMin, sunsetMin + 30];
  const within = (w: [number, number]) => nowMin >= w[0] && nowMin <= w[1];
  const isDay = nowMin >= sunriseMin && nowMin <= sunsetMin;
  const glare = within(goldenAM) || within(goldenPM);
  return { goldenAM, goldenPM, blueAM, bluePM, isDay, glare };
}
