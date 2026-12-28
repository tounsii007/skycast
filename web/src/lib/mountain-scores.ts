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
  /**
   * Anfang und ENDE des Fensters als Wanduhrzeit "HH:MM", das Ende EXKLUSIV.
   *
   * Vorher war `end` die Startstunde der letzten Stunde im Fenster. Ein Fenster von einer
   * Stunde kam damit als "08:00–08:00" heraus — eine Spanne mit zwei gleichen Enden, gemessen
   * am 03.10.2026 auf der Mont-Blanc-Seite — und ein Fenster von zwei Stunden als
   * "11:00–12:00", was eine Stunde behauptet. Exklusiv gelesen stimmt beides: eine Stunde ab
   * 08:00 ist "08:00–09:00".
   */
  start: string;
  end: string;
  /** Wie viele Stunden das Fenster umfasst. */
  hours: number;
  /**
   * Der KALENDERTAG des Fensterbeginns ("YYYY-MM-DD"), in der Ortszeit des Gipfels.
   *
   * Der Horizont ist 36 Stunden, und fuer ein Tagessport-Fenster sind nur die Tagstunden
   * zulaessig: wer um 22 Uhr auf die Seite kommt, bekommt zwangslaeufig MORGEN. "Beste Zeit
   * 08:00–20:00" ohne Tag war damit auf der halben Welt — ueberall, wo es gerade dunkel ist —
   * eine Uhrzeit ohne Datum. Die Ansicht setzt den Wochentag davor, sobald er nicht heute ist.
   */
  startDate: string;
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
  /**
   * Die Groesse, die den Wert am staerksten drueckt — oder `null`, wenn keine es tut.
   *
   * Sie ist die Antwort, die der Seite fehlte: eine 5 von 100 war bisher "schlecht" und sonst
   * nichts, obwohl das Produktmodell die Ursache kennt.
   */
  limiting: { key: FactorKey; factor: number } | null;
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
//
// WARUM DIE FAKTOREN BENANNT SIND. Der Wert ist ein PRODUKT, also ist der kleinste Faktor genau
// die Ursache: eine Bewertung von 5 von 100 entsteht nicht aus "ein bisschen alles", sondern aus
// einer Groesse, die fast null ist. Vorher kannte die Seite nur das Ergebnis und konnte zu einer
// 5 nichts weiter sagen als "schlecht" — und schrieb trotzdem ein "bestes Fenster" dazu.
//
// `k: null` heisst: zaehlt ins Produkt, wird aber NIE als Ursache genannt. Das sind die
// Bonusfaktoren, die nach unten gedeckelt sind (das Panorama endet bei 0,78, die Hoehenlage beim
// Sternehimmel bei 0,85) — sie koennen den Tag nicht ruinieren, also sind sie keine Ursache,
// auch wenn sie rechnerisch der kleinste Posten sind.
export type FactorKey = "cold" | "heat" | "wind" | "gust" | "rain" | "whiteout" | "thunder" | "snow" | "snowBase" | "freshSnow" | "cloud" | "humidity" | "moon";

export interface Factor {
  k: FactorKey | null;
  v: number;
}

/** Auf welcher Seite des Wohlfuehlbandes die Temperatur liegt — zu kalt oder zu warm. */
const tempSide = (x: number, plateauLow: number, plateauHigh: number): FactorKey => (x > plateauHigh ? "heat" : x < plateauLow ? "cold" : "cold");

function hikingHour(h: ScoreHour): Factor[] {
  const app = num(h.apparentC, num(h.tempC, 10));
  const vis = num(h.visibilityM, 20000);
  return [
    { k: tempSide(app, 5, 18), v: trap(app, -10, 5, 18, 30) }, // comfortable exertion band
    { k: "wind", v: fall(num(h.windKmh, 0), 18, 60) },
    { k: "gust", v: fall(num(h.gustKmh, num(h.windKmh, 0)), 28, 80) },
    { k: "rain", v: 0.15 + 0.85 * (1 - wetness(h)) },
    { k: "whiteout", v: trap(vis, 200, 2000, 100000, 100001) }, // fog is dangerous underfoot
    // Half the reward of a summit hike is the panorama — a hazy/socked-in day still scores, but less.
    { k: null, v: 0.78 + 0.22 * ramp(vis, 4000, 25000) },
    { k: "thunder", v: isThunder(h.weatherCode) ? 0.08 : 1 },
  ];
}

function climbingHour(h: ScoreHour): Factor[] {
  const app = num(h.apparentC, num(h.tempC, 5));
  return [
    { k: tempSide(app, -6, 14), v: trap(app, -22, -6, 14, 26) }, // alpinists tolerate cold better than heat
    { k: "wind", v: fall(num(h.windKmh, 0), 12, 45) }, // wind is critical on exposed rock/ice
    { k: "gust", v: fall(num(h.gustKmh, num(h.windKmh, 0)), 20, 60) },
    { k: "rain", v: 0.05 + 0.95 * (1 - wetness(h)) }, // wet/iced rock is a hard no
    { k: "snow", v: fall(num(h.snowfallCm, 0), 0.5, 6) }, // fresh snow -> verglas, loaded slopes
    { k: "whiteout", v: trap(num(h.visibilityM, 20000), 300, 3000, 100000, 100001) },
    // Rock friction: very humid air leaves damp, greasy holds even without rain - a climbing-specific
    // sensitivity that keeps a muggy-but-dry day from scoring as a perfect one.
    { k: "humidity", v: 0.7 + 0.3 * fall(num(h.humidity, 60), 85, 100) },
    { k: "thunder", v: isThunder(h.weatherCode) ? 0.03 : 1 },
  ];
}

function trailRunningHour(h: ScoreHour): Factor[] {
  const app = num(h.apparentC, num(h.tempC, 8));
  return [
    { k: tempSide(app, 2, 14), v: trap(app, -8, 2, 14, 26) }, // cooler ideal; heat hits runners hard
    { k: "wind", v: fall(num(h.windKmh, 0), 22, 65) },
    { k: "gust", v: fall(num(h.gustKmh, num(h.windKmh, 0)), 32, 85) },
    { k: "rain", v: 0.2 + 0.8 * (1 - wetness(h)) }, // mud slows but rarely stops
    { k: "whiteout", v: trap(num(h.visibilityM, 20000), 200, 1500, 100000, 100001) },
    { k: "thunder", v: isThunder(h.weatherCode) ? 0.1 : 1 },
  ];
}

function skiingHour(h: ScoreHour, ctx: ScoreContext): Factor[] {
  const app = num(h.apparentC, num(h.tempC, -3));
  // Needs snow to ski on: ground snow or a recent fall.
  const snow = num(ctx.snowDepthCm, 0) + num(ctx.recentSnowfallCm, 0) * 2;
  return [
    { k: tempSide(app, -12, -1), v: trap(app, -22, -12, -1, 6) }, // groomed skiing sweet spot just below freezing
    { k: "wind", v: fall(num(h.windKmh, 0), 20, 55) }, // lifts hold / wind-scoured snow
    { k: "gust", v: fall(num(h.gustKmh, num(h.windKmh, 0)), 30, 70) },
    { k: "rain", v: 0.35 + 0.65 * (1 - clamp01(wetness(h) - clamp01(num(h.snowfallCm, 0) / 4))) }, // rain bad, snow fine
    { k: "whiteout", v: trap(num(h.visibilityM, 20000), 300, 2500, 100000, 100001) }, // flat light / whiteout
    { k: "snowBase", v: ramp(snow, 5, 40) },
  ];
}

function powderHour(h: ScoreHour, ctx: ScoreContext): Factor[] {
  const app = num(h.apparentC, num(h.tempC, -6));
  return [
    { k: "freshSnow", v: ramp(num(ctx.recentSnowfallCm, 0), 5, 35) }, // needs recent dumps
    { k: "heat", v: fall(app, -2, 4) }, // warm -> heavy, sticky snow; cold keeps it light
    { k: "wind", v: fall(num(h.gustKmh, num(h.windKmh, 0)), 15, 45) }, // wind wrecks powder
    { k: "whiteout", v: trap(num(h.visibilityM, 20000), 400, 2500, 100000, 100001) },
  ];
}

function photographyHour(h: ScoreHour): Factor[] {
  const cc = num(h.cloudCover, 40);
  return [
    { k: "whiteout", v: ramp(num(h.visibilityM, 20000), 1500, 12000) },
    { k: "cloud", v: trap(cc, 0, 15, 65, 100) }, // some cloud = drama; total overcast = flat
    { k: "rain", v: 0.3 + 0.7 * (1 - wetness(h)) },
  ];
}

function stargazingHour(h: ScoreHour, ctx: ScoreContext): Factor[] {
  return [
    { k: "cloud", v: fall(num(h.cloudCover, 50), 8, 55) }, // needs a clear sky
    { k: "humidity", v: fall(num(h.humidity, 60), 70, 98) }, // humid haze dims stars
    { k: "moon", v: 0.55 + 0.45 * (1 - clamp01(num(ctx.moonIllumination, 0.5))) }, // dark moon darker sky
    { k: null, v: 0.85 + 0.15 * ramp(ctx.summitM, 800, 3500) }, // thinner, cleaner air up high
    { k: "whiteout", v: h.weatherCode != null && h.weatherCode >= 45 ? 0.4 : 1 }, // fog/precip codes
  ];
}

// ── Hazard index (higher = worse) ────────────────────────────────────────────
export function hazardHour(h: ScoreHour): HazardHour {
  const drivers: Array<{ k: string; v: number }> = [];
  const gust = num(h.gustKmh, num(h.windKmh, 0));
  drivers.push({ k: "wind", v: ramp(gust, 45, 110) });
  drivers.push({ k: "thunder", v: isThunder(h.weatherCode) ? 1 : 0 });
  drivers.push({ k: "whiteout", v: fall(num(h.visibilityM, 20000), 200, 1200) });
  const app = num(h.apparentC, num(h.tempC, 5));
  // Die Obergrenze lag bei -32 °C gefuehlter Temperatur, und dort saettigt der Faktor. Auf
  // einem Achttausender ist das der Normalzustand: der Everest stand damit bei 1,0 und war von
  // einem Nebelfeld im Flachland nicht zu unterscheiden. -45 °C laesst oben Platz.
  drivers.push({ k: "cold", v: ramp(-app, 8, 45) });
  drivers.push({ k: "heat", v: ramp(app, 28, 40) });
  drivers.push({ k: "snow", v: ramp(num(h.snowfallCm, 0), 3, 20) }); // heavy snowfall / loading
  drivers.push({ k: "uv", v: ramp(num(h.uvIndex, 0), 8, 12) });
  // EINE Groesse allein erreicht die 100 NICHT.
  //
  // Vorher war das Gewicht der schlimmsten Gefahr 1,0, und weil `whiteout` bei 200 m Sicht und
  // `thunder` ueberhaupt nur 0 oder 1 kennen, stand der Index bei JEDEM Nebel auf 100 —
  // gemessen am 03.10.2026 an 18 Gipfeln: zwoelf Maxima von genau 100, darunter der Holterberg
  // (60 m hoch, Nebel) und der Snowdon neben dem Everest. Drei verschiedene Werte auf achtzehn
  // Bergen ist kein Index, sondern eine Lampe.
  //
  // Mit 0,8 erreicht eine einzelne Groesse 80 — ernst, aber unterscheidbar — und die 100
  // braucht, was sie behauptet: mehrere Gefahren zugleich, wie am Everest (Kaelte UND Sturm UND
  // Sicht). Die Rangfolge bleibt dieselbe, nur der Kopf der Skala ist wieder frei.
  const sorted = drivers.map((d) => d.v).sort((a, b) => b - a);
  const combined = clamp01(0.8 * sorted[0] + 0.35 * sorted[1] + 0.15 * sorted[2]);
  return {
    time: h.time,
    index: Math.round(combined * 100),
    drivers: drivers.filter((d) => d.v >= 0.35).sort((a, b) => b.v - a.v).map((d) => d.k),
  };
}

// ── Per-hour dispatch ────────────────────────────────────────────────────────
export function hourFactors(key: ActivityKey, h: ScoreHour, ctx: ScoreContext): Factor[] {
  switch (key) {
    case "hiking": return hikingHour(h);
    case "climbing": return climbingHour(h);
    case "trailRunning": return trailRunningHour(h);
    case "skiing": return skiingHour(h, ctx);
    case "powder": return powderHour(h, ctx);
    case "photography": return photographyHour(h);
    case "stargazing": return stargazingHour(h, ctx);
  }
}

function hourScore(key: ActivityKey, h: ScoreHour, ctx: ScoreContext): number {
  let product = 1;
  for (const f of hourFactors(key, h, ctx)) product *= f.v;
  return product * 100;
}

/**
 * Ab welchem Faktorwert eine Groesse ueberhaupt als Ursache gilt.
 *
 * Ueber 0,8 ist sie kein Hemmschuh, sondern nur die kleinste von mehreren guten Zahlen — sie
 * als Ursache zu nennen waere eine erfundene Erklaerung fuer einen guten Tag.
 */
const LIMIT_CUT = 0.8;

/**
 * Welche Groesse den Wert am staerksten drueckt, gemittelt ueber die Stunden, die zaehlen.
 *
 * Bei einem Produkt ist das der kleinste Faktor — und anders als an der Kueste, wo die Teile
 * GEWICHTET zusammengerechnet werden und der kleinste rohe Teilwert deshalb die falsche Auskunft
 * ist, ist er hier die richtige: ein Faktor von 0,05 deckelt das Ergebnis auf 5 von 100, ganz
 * egal, was die anderen sagen.
 */
export function limitingFactor(key: ActivityKey, hours: ScoreHour[], ctx: ScoreContext, eligible: boolean[]): { key: FactorKey; factor: number } | null {
  const sums = new Map<FactorKey, { sum: number; n: number }>();
  for (let i = 0; i < hours.length; i++) {
    if (!eligible[i]) continue;
    for (const f of hourFactors(key, hours[i], ctx)) {
      if (f.k == null) continue;
      const cur = sums.get(f.k) ?? { sum: 0, n: 0 };
      cur.sum += f.v;
      cur.n++;
      sums.set(f.k, cur);
    }
  }
  let worst: { key: FactorKey; factor: number } | null = null;
  for (const [k, { sum, n }] of sums) {
    if (n === 0) continue;
    const avg = sum / n;
    if (avg >= LIMIT_CUT) continue;
    if (!worst || avg < worst.factor) worst = { key: k, factor: avg };
  }
  return worst;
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

/**
 * Das beste zusammenhaengende Fenster — und unter den gleich guten das LAENGSTE.
 *
 * Nur "hoechster Mittelwert" zu nehmen war eine falsche Auskunft an einem gleichmaessig guten
 * Tag: wenn vier Stunden denselben Wert tragen, verbessert eine fuenfte den Mittelwert nicht,
 * also blieb das Fenster bei der Mindestlaenge stehen und die Seite schrieb "beste Zeit
 * 10–12 Uhr" unter einen Tag, der von 10 bis 14 Uhr gut war. Jetzt gewinnt unter allen
 * Fenstern innerhalb eines Punktes vom Besten das laengste, bei Gleichstand das fruehere.
 */
const WINDOW_TIE_C = 1;

function bestWindow(hours: ScoreHour[], scores: number[], eligible: boolean[], minLen: number): BestWindow | null {
  const runs: Array<{ i: number; j: number; avg: number }> = [];
  for (let i = 0; i < hours.length; i++) {
    if (!eligible[i]) continue;
    let sum = 0;
    let count = 0;
    for (let j = i; j < hours.length && eligible[j]; j++) {
      sum += scores[j];
      count++;
      if (count >= minLen) runs.push({ i, j, avg: sum / count });
    }
  }
  const top = runs.reduce<number>((mx, r) => (r.avg > mx ? r.avg : mx), -Infinity);
  let best: { i: number; j: number; avg: number } | null = null;
  for (const r of runs) {
    if (r.avg < top - WINDOW_TIE_C) continue;
    const len = r.j - r.i;
    if (!best || len > best.j - best.i) best = r;
  }
  if (!best) return null;
  // Das Ende ist die Stunde NACH der letzten im Fenster, auf der Wanduhr weitergerechnet. So
  // liest sich auch ein Fenster von einer Stunde richtig, statt als Spanne mit zwei gleichen
  // Enden. NICHT aus der naechsten Reihe genommen: hat die Reihe eine Luecke, behauptet deren
  // Zeitstempel ein Fenster, das die fehlende Stunde mitnimmt.
  const after = plusHour(hours[best.j].time);
  return { start: hhmm(hours[best.i].time), end: hhmm(after), hours: best.j - best.i + 1, startDate: hours[best.i].time.slice(0, 10), score: Math.round(best.avg) };
}

/** "YYYY-MM-DDTHH:MM" plus eine Stunde, rein auf der Wanduhr — ohne Zeitzone und ohne Date. */
function plusHour(t: string): string {
  const m = t.match(/^(.*T)(\d{2}):(\d{2})/);
  if (!m) return t;
  const h = (Number(m[2]) + 1) % 24;
  return `${m[1]}${String(h).padStart(2, "0")}:${m[3]}`;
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
  const found = bestWindow(window, scores, eligible, key === "photography" ? 1 : 2);
  // Representative score blends the best window with the day average, so a day that is only
  // briefly good scores below one that stays good — and two activities on the same day diverge
  // by how their day-averages respond, instead of both pinning at the single best hour.
  const score = found ? Math.round(0.55 * found.score + 0.45 * average) : average;
  const band = bandOf(score);
  // KEIN "bestes Fenster" auf einem schlechten Tag. Der Mont Blanc trug am 03.10.2026 "Powder
  // 0/100 · Poor · Best 12:00–13:00" und "Photography 0/100 · Poor · Best 08:00–08:00" —
  // eine Empfehlung fuer eine Null, die zweite davon als Spanne mit zwei gleichen Enden. Das
  // beste Fenster eines durchweg schlechten Tages ist kein Fenster, sondern der am wenigsten
  // schlechte Moment. Dieselbe Regel wie am Strand (v1.36.41).
  const best = band === 0 ? null : found;
  return { key, score, average, best, band, limiting: limitingFactor(key, window, ctx, eligible) };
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
