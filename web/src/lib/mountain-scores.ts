// Mountain activity scoring engine — PURE, deterministic, and unit-tested. Given per-hour
// weather already referenced to the SUMMIT (see summit-server.ts, which interpolates the
// pressure-level fields to the peak's real height), it produces 0–100 scores for the
// activities a mountain visitor actually plans around, each with a "best window" — the
// contiguous stretch of hours when conditions peak — plus a hazard index.
//
// Design: every factor is a trapezoid in one variable (0 outside, ramping to 1 across an
// ideal plateau) and the activity score is their PRODUCT ×100. Multiplication is deliberate:
// on a mountain a single bad variable (a gale, a thunderstorm, a whiteout) ruins the day no
// matter how perfect everything else is — an average would wrongly paper over it. Bands and
// window labels are returned as data; all user-facing text is localised in the component.

export interface ScoreHour {
  time: string; // ISO local wall-clock "YYYY-MM-DDTHH:mm"
  isDay: boolean;
  /** Temperature at the summit (°C). */
  tempC: number | null;
  /** Apparent/feels-like temperature at the summit (°C). */
  apparentC: number | null;
  windKmh: number | null;
  gustKmh: number | null;
  /** Precipitation amount for the hour (mm). */
  precipMm: number | null;
  /** Precipitation probability (%). */
  precipProb: number | null;
  snowfallCm: number | null;
  cloudCover: number | null; // %
  visibilityM: number | null;
  uvIndex: number | null;
  humidity: number | null; // %
  weatherCode: number | null;
}

export interface ScoreContext {
  summitM: number;
  lat: number;
  /** Snow currently on the ground at the summit (cm), if known. */
  snowDepthCm?: number | null;
  /** Fresh snow over roughly the last three days (cm), if known — drives the powder score. */
  recentSnowfallCm?: number | null;
  /** Moon illumination fraction 0..1 (0 = new moon), if known — drives stargazing. */
  moonIllumination?: number | null;
}

export type ActivityKey = "hiking" | "climbing" | "trailRunning" | "skiing" | "powder" | "photography" | "stargazing";

export interface BestWindow {
  /** Start/end ISO times of the best contiguous window (inclusive of the last hour). */
  start: string;
  end: string;
  /** Average score across the window (0–100, rounded). */
  score: number;
}

export interface ActivityScore {
  key: ActivityKey;
  /** Representative score (the best window's average, or the day average if no window), 0–100. */
  score: number;
  /** Mean score across the relevant upcoming hours (day hours for day sports, night for stargazing). */
  average: number;
  best: BestWindow | null;
  /** Qualitative band: 0 poor · 1 fair · 2 moderate · 3 good · 4 excellent. */
  band: 0 | 1 | 2 | 3 | 4;
}

export interface HazardHour {
  time: string;
  /** 0–100, higher = more hazardous. */
  index: number;
  /** Dominant hazard driver keys (localised in UI): wind, thunder, whiteout, cold, snow, uv, heat. */
  drivers: string[];
}

// ── Small numeric helpers ────────────────────────────────────────────────────
export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);

/** Trapezoid membership: 0 below `a`, ramps 0→1 across [a,b], 1 on [b,c], ramps 1→0 across [c,d], 0 above `d`. */
export function trap(x: number, a: number, b: number, c: number, d: number): number {
  if (x <= a || x >= d) return 0;
  if (x >= b && x <= c) return 1;
  if (x < b) return (x - a) / (b - a);
  return (d - x) / (d - c);
}

/** Rising ramp: 0 at/below `a`, 1 at/above `b`. */
export function ramp(x: number, a: number, b: number): number {
  if (a === b) return x >= b ? 1 : 0;
  return clamp01((x - a) / (b - a));
}

/** Falling ramp: 1 at/below `a`, 0 at/above `b`. */
export function fall(x: number, a: number, b: number): number {
  if (a === b) return x <= a ? 1 : 0;
  return clamp01((b - x) / (b - a));
}

const num = (v: number | null | undefined, fallback: number): number => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const isThunder = (code: number | null): boolean => code === 95 || code === 96 || code === 99;

/** Precipitation "wetness" 0..1 for the hour, from amount when present else probability. */
function wetness(h: ScoreHour): number {
  if (typeof h.precipMm === "number" && Number.isFinite(h.precipMm)) return clamp01(h.precipMm / 3); // 3 mm/h ≈ soaked
  if (typeof h.precipProb === "number" && Number.isFinite(h.precipProb)) return clamp01(h.precipProb / 100) * 0.8;
  return 0;
}

// ── Per-hour activity factors (each 0..1) ────────────────────────────────────
function hikingHour(h: ScoreHour): number {
  const app = num(h.apparentC, num(h.tempC, 10));
  const fTemp = trap(app, -10, 5, 18, 30); // comfortable exertion band
  const fWind = fall(num(h.windKmh, 0), 18, 60);
  const fGust = fall(num(h.gustKmh, num(h.windKmh, 0)), 28, 80);
  const fDry = 0.15 + 0.85 * (1 - wetness(h));
  const fVis = trap(num(h.visibilityM, 20000), 200, 2000, 100000, 100001); // fog is dangerous underfoot
  // Half the reward of a summit hike is the panorama — a hazy/socked-in day still scores, but less.
  const fView = 0.78 + 0.22 * ramp(num(h.visibilityM, 20000), 4000, 25000);
  const fThunder = isThunder(h.weatherCode) ? 0.08 : 1;
  return fTemp * fWind * fGust * fDry * fVis * fView * fThunder;
}

function climbingHour(h: ScoreHour): number {
  const app = num(h.apparentC, num(h.tempC, 5));
  const fTemp = trap(app, -22, -6, 14, 26); // alpinists tolerate cold better than heat
  const fWind = fall(num(h.windKmh, 0), 12, 45); // wind is critical on exposed rock/ice
  const fGust = fall(num(h.gustKmh, num(h.windKmh, 0)), 20, 60);
  const fDry = 0.05 + 0.95 * (1 - wetness(h)); // wet/iced rock is a hard no
  const fSnow = fall(num(h.snowfallCm, 0), 0.5, 6); // fresh snow → verglas, loaded slopes
  const fVis = trap(num(h.visibilityM, 20000), 300, 3000, 100000, 100001);
  // Rock friction: very humid air leaves damp, greasy holds even without rain — a climbing-specific
  // sensitivity that keeps a muggy-but-dry day from scoring as a perfect one.
  const fRock = 0.7 + 0.3 * fall(num(h.humidity, 60), 85, 100);
  const fThunder = isThunder(h.weatherCode) ? 0.03 : 1;
  return fTemp * fWind * fGust * fDry * fSnow * fVis * fRock * fThunder;
}

function trailRunningHour(h: ScoreHour): number {
  const app = num(h.apparentC, num(h.tempC, 8));
  const fTemp = trap(app, -8, 2, 14, 26); // cooler ideal; heat hits runners hard
  const fWind = fall(num(h.windKmh, 0), 22, 65);
  const fGust = fall(num(h.gustKmh, num(h.windKmh, 0)), 32, 85);
  const fDry = 0.2 + 0.8 * (1 - wetness(h)); // mud slows but rarely stops
  const fVis = trap(num(h.visibilityM, 20000), 200, 1500, 100000, 100001);
  const fThunder = isThunder(h.weatherCode) ? 0.1 : 1;
  return fTemp * fWind * fGust * fDry * fVis * fThunder;
}

function skiingHour(h: ScoreHour, ctx: ScoreContext): number {
  const app = num(h.apparentC, num(h.tempC, -3));
  const fTemp = trap(app, -22, -12, -1, 6); // groomed skiing sweet spot just below freezing
  const fWind = fall(num(h.windKmh, 0), 20, 55); // lifts hold / wind-scoured snow
  const fGust = fall(num(h.gustKmh, num(h.windKmh, 0)), 30, 70);
  const fDry = 0.35 + 0.65 * (1 - clamp01(wetness(h) - clamp01(num(h.snowfallCm, 0) / 4))); // rain bad, snow fine
  const fVis = trap(num(h.visibilityM, 20000), 300, 2500, 100000, 100001); // flat light / whiteout
  // Needs snow to ski on: ground snow or a recent fall.
  const snow = num(ctx.snowDepthCm, 0) + num(ctx.recentSnowfallCm, 0) * 2;
  const fBase = ramp(snow, 5, 40);
  return fTemp * fWind * fGust * fDry * fVis * fBase;
}

function powderHour(h: ScoreHour, ctx: ScoreContext): number {
  const fFresh = ramp(num(ctx.recentSnowfallCm, 0), 5, 35); // needs recent dumps
  const app = num(h.apparentC, num(h.tempC, -6));
  const fCold = fall(app, -2, 4); // warm → heavy, sticky snow; cold keeps it light
  const fWind = fall(num(h.gustKmh, num(h.windKmh, 0)), 15, 45); // wind wrecks powder
  const fVis = trap(num(h.visibilityM, 20000), 400, 2500, 100000, 100001);
  return fFresh * fCold * fWind * fVis;
}

function photographyHour(h: ScoreHour): number {
  const fVis = ramp(num(h.visibilityM, 20000), 1500, 12000);
  const cc = num(h.cloudCover, 40);
  const fCloud = trap(cc, 0, 15, 65, 100); // some cloud = drama; total overcast = flat
  const fDry = 0.3 + 0.7 * (1 - wetness(h));
  return fVis * fCloud * fDry;
}

function stargazingHour(h: ScoreHour, ctx: ScoreContext): number {
  const fClear = fall(num(h.cloudCover, 50), 8, 55); // needs a clear sky
  const fDry = fall(num(h.humidity, 60), 70, 98); // humid haze dims stars
  const fMoon = 0.55 + 0.45 * (1 - clamp01(num(ctx.moonIllumination, 0.5))); // dark moon darker sky
  const fAlt = 0.85 + 0.15 * ramp(ctx.summitM, 800, 3500); // thinner, cleaner air up high
  const fDry2 = h.weatherCode != null && h.weatherCode >= 45 ? 0.4 : 1; // fog/precip codes
  return fClear * fDry * fMoon * fAlt * fDry2;
}

// ── Hazard index (higher = worse) ────────────────────────────────────────────
export function hazardHour(h: ScoreHour): HazardHour {
  const drivers: Array<{ k: string; v: number }> = [];
  const gust = num(h.gustKmh, num(h.windKmh, 0));
  drivers.push({ k: "wind", v: ramp(gust, 45, 110) });
  drivers.push({ k: "thunder", v: isThunder(h.weatherCode) ? 1 : 0 });
  drivers.push({ k: "whiteout", v: fall(num(h.visibilityM, 20000), 200, 1200) });
  const app = num(h.apparentC, num(h.tempC, 5));
  drivers.push({ k: "cold", v: ramp(-app, 8, 32) }); // windchill below ~ -8 → -32 °C
  drivers.push({ k: "heat", v: ramp(app, 28, 40) });
  drivers.push({ k: "snow", v: ramp(num(h.snowfallCm, 0), 3, 20) }); // heavy snowfall / loading
  drivers.push({ k: "uv", v: ramp(num(h.uvIndex, 0), 8, 12) });
  // Combine: the worst single hazard dominates, others add a little. Bounded to 100.
  const sorted = drivers.map((d) => d.v).sort((a, b) => b - a);
  const combined = clamp01(sorted[0] + 0.35 * sorted[1] + 0.15 * sorted[2]);
  return {
    time: h.time,
    index: Math.round(combined * 100),
    drivers: drivers.filter((d) => d.v >= 0.35).sort((a, b) => b.v - a.v).map((d) => d.k),
  };
}

// ── Per-hour dispatch ────────────────────────────────────────────────────────
function hourScore(key: ActivityKey, h: ScoreHour, ctx: ScoreContext): number {
  switch (key) {
    case "hiking": return hikingHour(h) * 100;
    case "climbing": return climbingHour(h) * 100;
    case "trailRunning": return trailRunningHour(h) * 100;
    case "skiing": return skiingHour(h, ctx) * 100;
    case "powder": return powderHour(h, ctx) * 100;
    case "photography": return photographyHour(h) * 100;
    case "stargazing": return stargazingHour(h, ctx) * 100;
  }
}

const DAY_ACTIVITIES: ActivityKey[] = ["hiking", "climbing", "trailRunning", "skiing", "powder", "photography"];

function bandOf(score: number): 0 | 1 | 2 | 3 | 4 {
  if (score >= 80) return 4;
  if (score >= 62) return 3;
  if (score >= 42) return 2;
  if (score >= 22) return 1;
  return 0;
}

const hhmm = (t: string): string => (t.length >= 16 ? t.slice(11, 16) : t);

/** Best contiguous window (max average over any run of ≥ minLen eligible hours). */
function bestWindow(hours: ScoreHour[], scores: number[], eligible: boolean[], minLen: number): BestWindow | null {
  let best: { i: number; j: number; avg: number } | null = null;
  for (let i = 0; i < hours.length; i++) {
    if (!eligible[i]) continue;
    let sum = 0;
    let count = 0;
    for (let j = i; j < hours.length && eligible[j]; j++) {
      sum += scores[j];
      count++;
      if (count >= minLen) {
        const avg = sum / count;
        if (!best || avg > best.avg + 0.001) best = { i, j, avg };
      }
    }
  }
  if (!best) return null;
  return { start: hhmm(hours[best.i].time), end: hhmm(hours[best.j].time), score: Math.round(best.avg) };
}

/**
 * Score one activity over an upcoming horizon of summit-referenced hours.
 * `horizonHours` bounds how far ahead to look (default 36 h). Day sports consider daylight
 * hours; stargazing considers night hours.
 */
export function scoreActivity(key: ActivityKey, hours: ScoreHour[], ctx: ScoreContext, horizonHours = 36): ActivityScore {
  const window = hours.slice(0, Math.max(1, horizonHours));
  const wantDay = key !== "stargazing";
  const scores = window.map((h) => hourScore(key, h, ctx));
  const eligible = window.map((h) => (wantDay ? h.isDay : !h.isDay));
  const elig = scores.filter((_, i) => eligible[i]);
  const average = elig.length ? Math.round(elig.reduce((a, b) => a + b, 0) / elig.length) : 0;
  const best = bestWindow(window, scores, eligible, key === "photography" ? 1 : 2);
  // Representative score blends the best window with the day average, so a day that is only
  // briefly good scores below one that stays good — and two activities on the same day diverge
  // by how their day-averages respond, instead of both pinning at the single best hour.
  const score = best ? Math.round(0.55 * best.score + 0.45 * average) : average;
  return { key, score, average, best, band: bandOf(score) };
}

/** Score every activity in one pass. */
export function scoreAllActivities(hours: ScoreHour[], ctx: ScoreContext, horizonHours = 36): Record<ActivityKey, ActivityScore> {
  const keys: ActivityKey[] = [...DAY_ACTIVITIES, "stargazing"];
  const out = {} as Record<ActivityKey, ActivityScore>;
  for (const k of keys) out[k] = scoreActivity(k, hours, ctx, horizonHours);
  return out;
}

/** Peak hazard over the next `horizonHours`, plus the hour it occurs. */
export function peakHazard(hours: ScoreHour[], horizonHours = 36): HazardHour {
  const window = hours.slice(0, Math.max(1, horizonHours));
  let worst: HazardHour = { time: window[0]?.time ?? "", index: 0, drivers: [] };
  for (const h of window) {
    const hz = hazardHour(h);
    if (hz.index > worst.index) worst = hz;
  }
  return worst;
}

// ── Astronomy: moon phase (pure, from a date) ────────────────────────────────
/**
 * Moon age (0..29.53 days) and illuminated fraction for a given date, from a simple
 * synodic-month reference (new moon 2000-01-06). Accurate to ~1 day — plenty for a
 * "dark sky tonight?" read. Deterministic: pass the forecast's own date string, never a
 * host clock, so it stays stable under ISR.
 */
export function moonPhase(dateISO: string): { age: number; illumination: number; phaseIndex: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 } {
  const d = new Date(`${dateISO.slice(0, 10)}T12:00:00Z`);
  const synodic = 29.530588853;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14) / 86400000; // days since epoch of a known new moon
  const days = d.getTime() / 86400000;
  let age = (days - knownNew) % synodic;
  if (age < 0) age += synodic;
  const illumination = (1 - Math.cos((2 * Math.PI * age) / synodic)) / 2;
  const phaseIndex = (Math.floor((age / synodic) * 8 + 0.5) % 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  return { age, illumination, phaseIndex };
}

/**
 * Interpolate a value known at surface + a set of higher levels to a target altitude.
 * Used to reference the model's pressure-level temps/winds to a peak's real summit height.
 * `samples` must be ascending-ish in altitude; we pick the pair bracketing `targetM` and
 * lerp, extrapolating with the nearest gradient beyond the ends. Returns null if <1 sample.
 */
export function interpToAltitude(surfaceM: number, surfaceVal: number | null, samples: Array<{ altM: number | null; val: number | null }>, targetM: number): number | null {
  const pts = [{ altM: surfaceM, val: surfaceVal }, ...samples]
    .filter((p): p is { altM: number; val: number } => typeof p.altM === "number" && Number.isFinite(p.altM) && typeof p.val === "number" && Number.isFinite(p.val))
    .sort((a, b) => a.altM - b.altM);
  if (pts.length === 0) return null;
  if (pts.length === 1) return pts[0].val;
  if (targetM <= pts[0].altM) {
    const [p0, p1] = [pts[0], pts[1]];
    const g = (p1.val - p0.val) / (p1.altM - p0.altM || 1);
    return p0.val + g * (targetM - p0.altM);
  }
  const last = pts.length - 1;
  if (targetM >= pts[last].altM) {
    const [p0, p1] = [pts[last - 1], pts[last]];
    const g = (p1.val - p0.val) / (p1.altM - p0.altM || 1);
    return p1.val + g * (targetM - p1.altM);
  }
  for (let i = 0; i < last; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    if (targetM >= p0.altM && targetM <= p1.altM) {
      const f = (targetM - p0.altM) / (p1.altM - p0.altM || 1);
      return p0.val + f * (p1.val - p0.val);
    }
  }
  return pts[last].val;
}
