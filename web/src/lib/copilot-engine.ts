import type { AirQuality, Forecast, GeoPlace, HourPoint, UnitSystem } from "./types";
import { dtf } from "@/lib/intl-cache";
import { weatherInfo } from "./weather-codes";
import { compass, fmtNum, fmtSpeed, fmtTemp, fmtZoned, toTemp } from "./units";
import { CopilotL10n } from "./copilot-i18n";
import { localeTag } from "./i18n";
import { latnDigits } from "./intl-cache";
import { uvBandOf, type UvBand } from "./weather/uv-scale";
import { currentAirAvailable, currentPollenAvailable } from "./air-availability";
import { reviewCopy } from "./review-copy";
import type { WarningResult } from "./warnings";

export interface CopilotContext {
  place: GeoPlace;
  forecast: Forecast;
  air?: AirQuality | null;
  /** Amtlicher Warnstatus (useOfficialWarnings). Fehlt er, darf die Engine
   *  keine Warnlage behaupten — nur "nicht prüfbar" (siehe answer/warn). */
  warnings?: WarningResult | null;
  units: UnitSystem;
  /** UI language (BCP-47 short code). Defaults to English. */
  lang?: string;
}

export interface Recommendation {
  status?: "unknown";
  icon: string; // emoji
  title: string;
  detail: string;
}

// WHO bands from the shared scale (lib/weather/uv-scale). The old local copy cut at
// `<= 2 / <= 5 / <= 7 / <= 10`, which matched on whole numbers but not on the decimals
// Open-Meteo reports — so the copilot could name a different band than the UV card beside it.
// The copilot prints `Math.round(c.uvIndex)`, hence the integer precision.
const uvKey = (uv: number): UvBand => uvBandOf(uv, 0) ?? "low";
// EPA 6-band (matches aqiBand / AQI_LABELS): 101–150 is "Unhealthy for sensitive
// groups", NOT plain "unhealthy" (which starts at 151). The old 5-band scheme
// mislabelled 101–150 and disagreed with the Air-Quality card for the same value.
const aqiKey = (aqi: number) =>
  aqi <= 50 ? "good" : aqi <= 100 ? "moderate" : aqi <= 150 ? "unhealthySens" : aqi <= 200 ? "unhealthy" : aqi <= 300 ? "veryUnhealthy" : "hazardous";
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/* ----------------------- one-line situation summary ----------------------- */

export function summarize(ctx: CopilotContext): string {
  const l = new CopilotL10n(ctx.lang ?? "en");
  const tag = localeTag(ctx.lang ?? "en");
  const { forecast: f, units } = ctx;
  const c = f.current;
  const temp = Math.round(toTemp(c.temperature, units));
  const feels = Math.round(toTemp(c.apparentTemperature, units));
  const kind = weatherInfo(c.weatherCode).kind;

  const parts: string[] = [
    // Degree-format the current temp ("16°") so the lead reads consistently with the
    // day-range clause below — a bare "16" next to "16°" looks like a typo. (`temp`/
    // `feels` stay numeric above for the >=3 gap comparison.)
    l.fmt("s.condTemp", { cond: cap(l.condition(kind)), temp: fmtTemp(c.temperature, units, true, tag), place: ctx.place.name }),
  ];
  if (Math.abs(feels - temp) >= 3) parts.push(l.fmt("s.feels", { feels: fmtTemp(c.apparentTemperature, units, true, tag) }));

  const rain = nextRainHour(f, l);
  if (rain) parts.push(l.fmt("s.rain", { prob: rain.prob, label: rain.label, when: rain.when }));
  else parts.push(l.p("s.noRain"));

  const today = f.daily[0];
  if (today) parts.push(l.fmt("s.today", { max: fmtTemp(today.tempMax, units, true, tag), min: fmtTemp(today.tempMin, units, true, tag) }));
  if (c.uvIndex >= 6) parts.push(l.fmt("s.uv", { band: l.uv(uvKey(c.uvIndex)) }));
  return parts.join(" ");
}

/* --------------------------- recommendation sets -------------------------- */

export function recommendations(ctx: CopilotContext): {
  clothing: Recommendation[];
  activity: Recommendation[];
  health: Recommendation[];
  allergy: Recommendation[];
} {
  const l = new CopilotL10n(ctx.lang ?? "en");
  const { forecast: f, air } = ctx;
  const c = f.current;
  const feelsC = c.apparentTemperature;
  const wet = ["rain", "drizzle", "thunder"].includes(weatherInfo(c.weatherCode).kind);

  const r = (icon: string, key: string) => rec(icon, l.p(`${key}.t`), l.p(`${key}.d`));

  const clothing: Recommendation[] = [];
  if (feelsC <= 0) clothing.push(r("🧥", "r.cloth.heavy"));
  else if (feelsC <= 8) clothing.push(r("🧥", "r.cloth.jacket"));
  else if (feelsC <= 15) clothing.push(r("🧶", "r.cloth.light"));
  else if (feelsC <= 23) clothing.push(r("👕", "r.cloth.mild"));
  else if (feelsC <= 30) clothing.push(r("🩳", "r.cloth.breathable"));
  else clothing.push(r("🥵", "r.cloth.minimal"));
  if (wet) clothing.push(r("☔", "r.cloth.rain"));

  const activity: Recommendation[] = activityRecs(ctx, l);

  const health: Recommendation[] = [];
  if (c.uvIndex >= 6) {
    health.push(rec("🧴", l.fmt("r.hlth.uv.t", { band: l.uv(uvKey(c.uvIndex)) }), l.p("r.hlth.uv.d")));
  }
  if (c.temperature >= 32) health.push(r("🥵", "r.hlth.heat"));
  if (c.temperature <= -5) health.push(r("🥶", "r.hlth.cold"));
  if (currentAirAvailable(air) && air.aqi > 100) {
    health.push(rec("😷",
      l.fmt("r.hlth.air.t", { cat: l.aqi(aqiKey(air.aqi)) }),
      l.fmt("r.hlth.air.d", { aqi: Math.round(air.aqi) })));
  }
  if (!currentAirAvailable(air)) {
    health.push({ ...rec("?", reviewCopy(ctx.lang ?? "en").airUnknown, l.p("a.airNoData")), status: "unknown" });
  } else if (health.length === 0) health.push(r("✅", "r.hlth.none"));

  return { clothing, activity, health, allergy: pollenAdvice(air, l, ctx.lang ?? "en") };
}

/** Weather-appropriate activity ideas (three per condition) — keyed off the
 *  current weather kind + feels-like temperature + wind + UV, so a thunderstorm
 *  suggests indoor plans, a snowy day winter activities, a hot day swimming and
 *  shade, etc. Replaces the old single score-only "great / decent / indoors" line.
 *  Pure + synchronous over already-fetched fields → SSR-safe. */
function activityRecs(ctx: CopilotContext, l: CopilotL10n): Recommendation[] {
  const c = ctx.forecast.current;
  const kind = weatherInfo(c.weatherCode).kind;
  const feels = c.apparentTemperature;
  const wind = c.windSpeed; // km/h
  const uv = c.uvIndex;
  const out: Recommendation[] = [];
  const r = (icon: string, key: string) => out.push(rec(icon, l.p(`${key}.t`), l.p(`${key}.d`)));
  if (kind === "thunder") { r("🏛️", "r.act2.museum"); r("☕", "r.act2.cafe"); r("🎬", "r.act2.movie"); return out; }
  if (kind === "rain") { r("🖼️", "r.act2.gallery"); r("🛍️", "r.act2.shop"); r("🍳", "r.act2.cook"); return out; }
  if (kind === "drizzle") { r("☂️", "r.act2.briskwalk"); r("☕", "r.act2.cafe"); r("📚", "r.act2.library"); return out; }
  if (kind === "snow") {
    if (feels <= -2) { r("⛷️", "r.act2.ski"); r("☃️", "r.act2.snowman"); r("🍫", "r.act2.cocoa"); }
    else { r("🥾", "r.act2.snowwalk"); r("📸", "r.act2.snowphoto"); r("☕", "r.act2.cafe"); }
    return out;
  }
  if (kind === "fog") { r("🚶", "r.act2.fogwalk"); r("📷", "r.act2.fogphoto"); r("🧘", "r.act2.yoga"); return out; }
  if (wind > 50) { r("🪁", "r.act2.kite"); r("🏛️", "r.act2.museum"); r("🧗", "r.act2.climbgym"); return out; }
  if (feels >= 30) {
    r("🏊", "r.act2.swim"); r("🌳", "r.act2.shadepark");
    if (uv >= 8) r("🌅", "r.act2.dawnwalk"); else r("🍦", "r.act2.icecream");
    return out;
  }
  if (feels <= 0) { r("⛸️", "r.act2.skate"); r("🥾", "r.act2.briskhike"); r("☕", "r.act2.cafe"); return out; }
  if (feels <= 8) { r("🥾", "r.act2.hike"); r("🚴", "r.act2.cycle"); r("📷", "r.act2.photo"); return out; }
  if (kind === "cloudy") { r("🚶", "r.act2.walk"); r("🚴", "r.act2.cycle"); r("🏃", "r.act2.run"); return out; }
  r("🏃", "r.act2.run"); r("🥾", "r.act2.hike"); r("🧺", "r.act2.picnic"); return out;
}

function pollenAdvice(air: AirQuality | null | undefined, l: CopilotL10n, lang: string): Recommendation[] {
  const lowCard = () => rec("🌿", l.p("r.alg.low.t"), l.p("r.alg.low.d"));
  const unknown = (): Recommendation => ({ ...rec("?", reviewCopy(lang).pollenUnknown, reviewCopy(lang).unavailable), status: "unknown" });
  if (!air || air.provenance?.status === "stale") return [unknown()];
  const p = air.pollen as Record<string, number | undefined>;
  // `k` is the ALLERGEN KEY, not display text — it is translated via l.pollenType() below.
  // It used to be the hard-coded English genus, which leaked straight into every language
  // ("Mugwort Pollen: Niedrig" on the German dashboard).
  const items = [
    { k: "grass", v: p.grass },
    { k: "birch", v: p.birch },
    { k: "alder", v: p.alder },
    { k: "olive", v: p.olive },
    { k: "ragweed", v: p.ragweed },
    { k: "mugwort", v: p.mugwort },
  ].filter((x) => typeof x.v === "number" && Number.isFinite(x.v) && x.v > 0) as { k: string; v: number }[];
  if (items.length === 0) return [currentPollenAvailable(air) ? lowCard() : unknown()];
  return items
    .sort((a, b) => b.v - a.v)
    .slice(0, 3)
    .map((x) => {
      const levelKey = x.v > 50 ? "High" : x.v > 20 ? "Moderate" : "Low";
      return rec(
        levelKey === "High" ? "🤧" : "🌼",
        `${l.pollenType(x.k)} ${l.pollenLevel("pollen")}: ${l.pollenLevel(levelKey)}`,
        l.pollenLevel("grain").replace("{n}", fmtNum(Math.round(x.v), l.tag)),
      );
    });
}

/* ------------------------------- Q&A engine ------------------------------- */

/** True when the question asks about OFFICIAL warnings. Checked before every
 *  other intent: a question mentioning both rain and warnings must never be
 *  answered from rain probability (production bug 2026-12-28: 40 % rain was
 *  presented as a severe-weather warning while DWD reported none). */
// Bewusst NICHT in copilot-i18n.ts: deren Coverage-Test verlangt jeden Key in
// allen 35 Sprachen. Warntexte sind sicherheitskritisch und starten mit DE/EN;
// andere Sprachen fallen auf Englisch zurück, bis sie übersetzt sind.
const WARN_KEYWORDS = [
  "unwetterwarnung", "wetterwarnung", "amtliche warnung", "warnungen", "warnung", "unwetter",
  "official warning", "weather warning", "severe weather warning", "storm warning", "warnings", "warning",
];
const WARN_COPY = {
  en: {
    none: (place: string, checked: string) => `No official weather warnings are currently in effect for ${place} (checked ${checked}).`,
    active: (place: string, warnings: string, checked: string) => `Yes — official weather warnings are in effect for ${place}: ${warnings} (checked ${checked}). Please follow local authorities.`,
    unknown: (place: string) => `I can't verify official weather warnings for ${place} right now, so I won't guess. Please check the severe-weather page or local authorities.`,
    rainNote: (prob: number, label: string, when: string) => `Separately, the forecast shows a ${prob}% chance of ${label} around ${when}; that is a model probability, not an official warning.`,
  },
  de: {
    none: (place: string, checked: string) => `Für ${place} liegen aktuell keine amtlichen Wetterwarnungen vor (Stand ${checked}).`,
    active: (place: string, warnings: string, checked: string) => `Ja – für ${place} liegen amtliche Wetterwarnungen vor: ${warnings} (Stand ${checked}). Bitte beachte die Hinweise der Behörden.`,
    unknown: (place: string) => `Amtliche Wetterwarnungen für ${place} kann ich gerade nicht prüfen, deshalb rate ich nicht. Bitte sieh auf der Unwetter-Seite oder bei den Behörden nach.`,
    rainNote: (prob: number, label: string, when: string) => `Unabhängig davon zeigt die Vorhersage ${prob} % Wahrscheinlichkeit für ${label} gegen ${when}; das ist eine Modellwahrscheinlichkeit, keine amtliche Warnung.`,
  },
} as const;

export function isOfficialWarningQuestion(question: string, _lang?: string): boolean {
  const q = question.toLowerCase();
  return WARN_KEYWORDS.some((w) => q.includes(w));
}

function warningAnswer(ctx: CopilotContext, l: CopilotL10n): string {
  const w = ctx.warnings;
  const checked = w?.checkedAt
    ? (() => {
        try {
          return dtf(latnDigits(l.lang), { hour: "numeric", minute: "2-digit", timeZone: ctx.forecast.timezone }).format(new Date(w.checkedAt));
        } catch {
          return w.checkedAt;
        }
      })()
    : "—";
  // Only authority-issued entries count; derived advisories never become an
  // "official warning" here.
  const official = (w?.warnings ?? []).filter((x) => x.source && !x.derived);
  const copy = l.lang === "de" ? WARN_COPY.de : WARN_COPY.en;
  let main: string;
  if ((w?.status === "ok" || w?.status === "partial") && official.length > 0) {
    const list = official.map((x) => (x.area ? `${x.title} (${x.area})` : x.title)).join("; ");
    main = copy.active(ctx.place.name, list, checked);
  } else if (w?.status === "ok") {
    main = copy.none(ctx.place.name, checked);
  } else {
    // loading / unavailable / unsupported / partial-without-official / no data:
    // never an all-clear, never a warning claim.
    main = copy.unknown(ctx.place.name);
  }
  const rain = nextRainHour(ctx.forecast, l);
  return rain ? `${main} ${copy.rainNote(rain.prob, rain.label, rain.when)}` : main;
}

export function answer(question: string, ctx: CopilotContext): string {
  const l = new CopilotL10n(ctx.lang ?? "en");
  const tag = localeTag(ctx.lang ?? "en");
  const q = question.toLowerCase();
  const { forecast: f, units, air } = ctx;
  const c = f.current;
  const spd = units === "imperial" ? "mph" : "km/h";
  const has = (intent: string) => l.keywords(intent).some((w) => q.includes(w));

  if (isOfficialWarningQuestion(question, ctx.lang)) return warningAnswer(ctx, l);
  if (has("rain")) {
    const r = nextRainHour(f, l);
    return r
      ? l.fmt("a.umbrellaYes", { prob: r.prob, label: r.label, when: r.when, place: ctx.place.name })
      : l.fmt("a.umbrellaNo", { place: ctx.place.name });
  }
  if (has("swim")) {
    const kind = weatherInfo(c.weatherCode).kind;
    const ok = c.temperature >= 24 && c.windSpeed < 25 && !["thunder", "rain", "drizzle"].includes(kind);
    return l.fmt(ok ? "a.swimYes" : "a.swimNo", { place: ctx.place.name, temp: fmtTemp(c.temperature, units, true, tag) });
  }
  if (has("wear")) {
    return recommendations(ctx).clothing.map((r) => `${r.icon} ${r.title} — ${r.detail}`).join("  ");
  }
  if (has("outdoor")) {
    const s = outdoorScore(ctx);
    const verdict = l.p(s >= 75 ? "v.great" : s >= 50 ? "v.okay" : "v.poor");
    return l.fmt("a.outdoor", {
      verdict, score: s, cond: l.condition(weatherInfo(c.weatherCode).kind),
      temp: fmtTemp(c.temperature, units, true, tag), wind: fmtSpeed(c.windSpeed, units, tag), spd,
    });
  }
  if (has("uv")) {
    return l.fmt("a.uv", { uv: Math.round(c.uvIndex), band: l.uv(uvKey(c.uvIndex)), advice: l.p(c.uvIndex >= 6 ? "a.uvHigh" : "a.uvLow") });
  }
  if (has("air")) {
    if (!air) return l.p("a.airNoData");
    return l.fmt("a.air", { cat: l.aqi(aqiKey(air.aqi)), aqi: Math.round(air.aqi), pm: Math.round(air.pm25), note: l.p(air.aqi > 100 ? "a.airHigh" : "a.airOk") });
  }
  if (has("allergy")) {
    return recommendations(ctx).allergy.map((r) => `${r.icon} ${r.title} — ${r.detail}`).join("  ");
  }
  if (has("wind")) {
    return l.fmt("a.wind", { wind: fmtSpeed(c.windSpeed, units, tag), spd, dir: compass(c.windDirection, tag), gust: fmtSpeed(c.windGusts, units, tag) });
  }
  if (has("tomorrow") && f.daily.length > 1) {
    const d = f.daily[1];
    return l.fmt("a.tomorrow", { place: ctx.place.name, cond: l.condition(weatherInfo(d.weatherCode).kind), min: fmtTemp(d.tempMin, units, true, tag), max: fmtTemp(d.tempMax, units, true, tag), prob: d.precipitationProbability ?? "\u2014" });
  }
  if (has("week") && f.daily.length > 0) {
    // Mirrors the mobile copilot's 'week' branch: the next 5 days, one line
    // each, with the weekday in the LOCATION's zone (fmtZoned) so it reads
    // correctly across the viewer's timezone.
    const lines = f.daily.slice(0, 5).map((d) =>
      l.fmt("a.weekDay", {
        day: cap(fmtZoned(d.date, tag, { weekday: "short" }, f.timezone)),
        cond: l.condition(weatherInfo(d.weatherCode).kind),
        min: fmtTemp(d.tempMin, units, true, tag),
        max: fmtTemp(d.tempMax, units, true, tag),
        prob: d.precipitationProbability ?? "\u2014",
      }),
    ).join("\n");
    return l.fmt("a.week", { place: ctx.place.name, days: lines });
  }
  if (has("temp")) {
    return l.fmt("a.temp", { temp: fmtTemp(c.temperature, units, true, tag), place: ctx.place.name, feels: fmtTemp(c.apparentTemperature, units, true, tag), cond: l.condition(weatherInfo(c.weatherCode).kind) });
  }
  if (has("greeting")) {
    return l.fmt("a.greeting", { place: ctx.place.name });
  }
  if (has("where") || /\bin\s+[a-zà-ÿ]/.test(q)) {
    const loc = ctx.place.country ? `${ctx.place.name}, ${ctx.place.country}` : ctx.place.name;
    return l.fmt("a.location", { place: loc });
  }
  return l.fmt("a.fallback", { place: ctx.place.name });
}

/* ------------------------------- internals -------------------------------- */

function rec(icon: string, title: string, detail: string): Recommendation {
  return { icon, title, detail };
}

/**
 * Highest precipitation probability over the next few hours (0-100), or 0 when the
 * caller passed no hourly series.
 *
 * `current` has no probability field, so rain that has not started yet is invisible
 * to the score: a clear afternoon two hours ahead of a 70 %-likely thunderstorm read
 * exactly like a settled one. The window is deliberately short — this score answers
 * "should I go out now", not "how is the day".
 */
function nearTermRainRisk(ctx: CopilotContext): number {
  const hours = ctx.forecast.hourly;
  if (!hours?.length) return 0;
  const now = Date.parse(ctx.forecast.current.time);
  const ahead = Number.isFinite(now) ? hours.filter((h) => Date.parse(h.time) >= now) : [];
  const window = (ahead.length ? ahead : hours).slice(0, 3);
  return window.reduce((m, h) => Math.max(m, h.precipitationProbability ?? 0), 0);
}

export function outdoorScore(ctx: CopilotContext): number {
  const c = ctx.forecast.current;
  const info = weatherInfo(c.weatherCode);
  let s = 100;
  if (info.kind === "thunder") s -= 70;
  else if (info.kind === "rain") s -= 45;
  else if (info.kind === "snow") s -= 40;
  else if (info.kind === "drizzle") s -= 25;
  else if (info.kind === "fog") s -= 20;
  else if (info.kind === "cloudy") s -= 8;
  const t = c.apparentTemperature;
  if (t < -5 || t > 35) s -= 35;
  else if (t < 3 || t > 30) s -= 18;
  else if (t < 8 || t > 27) s -= 8;
  // Escalating wind penalty (was a flat −25 for anything ≥46 km/h, so a 60 km/h
  // near-gale tied the ≥75 "great" cutoff and a 120 km/h storm scored the same).
  if (c.windSpeed > 88) s -= 60;
  else if (c.windSpeed > 60) s -= 45;
  else if (c.windSpeed > 45) s -= 30;
  else if (c.windSpeed > 30) s -= 12;
  if (c.uvIndex >= 9) s -= 12;
  // Rain that is coming but has not arrived. Humidity deliberately has NO term of its
  // own: apparentTemperature is computed from it (see apparentTemp), so the bands above
  // already carry it — 30 °C reads as 28 °C felt at 25 % RH and 38 °C at 95 %.
  const rainRisk = nearTermRainRisk(ctx);
  if (rainRisk >= 70) s -= 20;
  else if (rainRisk >= 40) s -= 10;
  else if (rainRisk >= 20) s -= 4;
  return Math.max(0, Math.min(100, Math.round(s)));
}

/* ------------------------- hourly outdoor window -------------------------- */

export interface HourScore {
  time: string;
  score: number;
  isDay: boolean;
  /** Hour temperature (°C), weather code and precip probability — carried so the
   *  hourly strip can overlay a temperature line + a richer per-hour tooltip. */
  temp: number;
  code: number;
  pop: number | null;
}

/** Per-hour outdoor-suitability score (0-100) for the next `n` hours, starting
 * at the current hour. Mirrors outdoorScore() but uses the hourly fields that
 * exist on HourPoint (no apparent-temp / per-hour UV available). */
export function hourlyOutdoor(ctx: CopilotContext, n = 14): HourScore[] {
  const f = ctx.forecast;
  const now = new Date(f.current.time).getTime();
  const out: HourScore[] = [];
  for (const h of f.hourly) {
    // Skip only hours strictly before the current one (matches nextRainHour),
    // so the current hour's bar stays for the whole hour.
    if (new Date(h.time).getTime() < now - 3600_000) continue;
    out.push({ time: h.time, score: hourScore(h), isDay: h.isDay, temp: h.temperature, code: h.weatherCode, pop: h.precipitationProbability });
    if (out.length >= n) break;
  }
  return out;
}

function hourScore(h: HourPoint): number {
  const kind = weatherInfo(h.weatherCode).kind;
  let s = 100;
  if (kind === "thunder") s -= 70;
  else if (kind === "rain") s -= 45;
  else if (kind === "snow") s -= 40;
  else if (kind === "drizzle") s -= 25;
  else if (kind === "fog") s -= 20;
  else if (kind === "cloudy") s -= 8;
  if ((h.precipitationProbability ?? 0) >= 60) s -= 22;
  else if ((h.precipitationProbability ?? 0) >= 30) s -= 10;
  const t = h.temperature;
  if (t < -5 || t > 35) s -= 35;
  else if (t < 3 || t > 30) s -= 18;
  else if (t < 8 || t > 27) s -= 8;
  if (h.windSpeed > 88) s -= 60;
  else if (h.windSpeed > 60) s -= 45;
  else if (h.windSpeed > 45) s -= 30;
  else if (h.windSpeed > 30) s -= 12;
  if (!h.isDay) s -= 6; // prefer daylight for "outdoor"
  return Math.max(0, Math.min(100, Math.round(s)));
}

/** Best contiguous `len`-hour outdoor window among the scored hours. */
export function bestOutdoorWindow(
  hours: HourScore[],
  len = 3,
): { startTime: string; endTime: string; score: number } | null {
  if (hours.length === 0 || len < 1) return null;
  const w = Math.min(len, hours.length);
  let bestI = 0;
  let bestAvg = -1;
  for (let i = 0; i + w <= hours.length; i++) {
    let sum = 0;
    for (let j = i; j < i + w; j++) sum += hours[j].score;
    const avg = sum / w;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestI = i;
    }
  }
  return { startTime: hours[bestI].time, endTime: hours[bestI + w - 1].time, score: Math.round(bestAvg) };
}

function nextRainHour(
  f: Forecast,
  l: CopilotL10n,
): { prob: number; when: string; label: string } | null {
  const now = new Date(f.current.time).getTime();
  for (const h of f.hourly) {
    const t = new Date(h.time).getTime();
    if (t < now - 3600_000) continue;
    if (h.precipitationProbability != null && h.precipitationProbability >= 40) {
      return {
        prob: h.precipitationProbability,
        when: hourLabel(h.time, l.lang, f.timezone),
        label: l.condition(weatherInfo(h.weatherCode).kind),
      };
    }
    if (t > now + 14 * 3600_000) break;
  }
  return null;
}

/** Hour label in the LOCATION's local clock, correct across the viewer's zone:
 *  naive-local Open-Meteo strings render verbatim (UTC-pinned), met.no UTC-Z
 *  instants format in `tz`. (Was browser-local for both → wrong cross-zone hour.) */
function hourLabel(iso: string, lang: string, tz?: string): string {
  // Force Western digits for ar/fa (latnDigits) so the hour matches the rest of
  // the UI's Latin numerals instead of rendering Arabic-Indic / Persian.
  const tag = latnDigits(lang);
  try {
    if (/(Z|[+-]\d\d:?\d\d)$/.test(iso)) {
      return dtf(tag, { hour: "numeric", timeZone: tz }).format(new Date(iso));
    }
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(iso);
    if (!m) return "";
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? "0"), +(m[5] ?? "0")));
    return dtf(tag, { hour: "numeric", timeZone: "UTC" }).format(d);
  } catch {
    return "";
  }
}
