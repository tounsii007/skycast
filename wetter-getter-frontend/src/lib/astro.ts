import type { Locale } from "@/i18n/config";

// Moon phase from a known new moon epoch (2000-01-06 18:14 UTC), synodic month.
const SYNODIC = 29.530588853;
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14) / 86400000;

export interface MoonInfo {
  phase: number; // 0..1
  illumination: number; // 0..100
  name: string;
  emoji: string;
}

const PHASE_NAMES: Record<Locale, string[]> = {
  de: ["Neumond", "Zunehmende Sichel", "Zunehmender Halbmond", "Zunehmender Mond", "Vollmond", "Abnehmender Mond", "Abnehmender Halbmond", "Abnehmende Sichel"],
  en: ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
  fr: ["Nouvelle lune", "Premier croissant", "Premier quartier", "Lune gibbeuse croissante", "Pleine lune", "Lune gibbeuse décroissante", "Dernier quartier", "Dernier croissant"],
  es: ["Luna nueva", "Luna creciente", "Cuarto creciente", "Gibosa creciente", "Luna llena", "Gibosa menguante", "Cuarto menguante", "Luna menguante"],
  it: ["Luna nuova", "Luna crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Luna calante"],
  nl: ["Nieuwe maan", "Wassende sikkel", "Eerste kwartier", "Wassende maan", "Volle maan", "Afnemende maan", "Laatste kwartier", "Afnemende sikkel"],
  tr: ["Yeni ay", "Büyüyen hilal", "İlk dördün", "Büyüyen şişkin ay", "Dolunay", "Küçülen şişkin ay", "Son dördün", "Küçülen hilal"],
  ru: ["Новолуние", "Растущий серп", "Первая четверть", "Растущая луна", "Полнолуние", "Убывающая луна", "Последняя четверть", "Убывающий серп"],
  el: ["Νέα σελήνη", "Αύξων μηνίσκος", "Πρώτο τέταρτο", "Αύξουσα αμφίκυρτος", "Πανσέληνος", "Φθίνουσα αμφίκυρτος", "Τελευταίο τέταρτο", "Φθίνων μηνίσκος"],
  sv: ["Nymåne", "Tilltagande skära", "Första kvarteret", "Tilltagande måne", "Fullmåne", "Avtagande måne", "Sista kvarteret", "Avtagande skära"],
  nb: ["Nymåne", "Voksende månesigd", "Første kvarter", "Voksende måne", "Fullmåne", "Minkende måne", "Siste kvarter", "Minkende månesigd"],
  fi: ["Uusikuu", "Kasvava sirppi", "Ensimmäinen neljännes", "Kasvava kuu", "Täysikuu", "Vähenevä kuu", "Viimeinen neljännes", "Vähenevä sirppi"],
  pl: ["Nów", "Sierp przybywający", "Pierwsza kwadra", "Księżyc przybywający", "Pełnia", "Księżyc ubywający", "Ostatnia kwadra", "Sierp ubywający"],
  pt: ["Lua nova", "Lua crescente", "Quarto crescente", "Gibosa crescente", "Lua cheia", "Gibosa minguante", "Quarto minguante", "Lua minguante"],
  get "en-us"() { return this.en; },
};
const PHASE_EMOJI = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];

export function moonInfo(date: Date, locale: Locale): MoonInfo {
  const days = date.getTime() / 86400000 - NEW_MOON_EPOCH;
  const phase = ((days % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC; // 0..1
  const illumination = Math.round((1 - Math.cos(phase * 2 * Math.PI)) / 2 * 100);
  const idx = Math.round(phase * 8) % 8;
  return {
    phase,
    illumination,
    name: (PHASE_NAMES[locale] ?? PHASE_NAMES.de)[idx],
    emoji: PHASE_EMOJI[idx],
  };
}

// Geometry for a rendered moon: the terminator is a half-ellipse whose x-radius shrinks
// to 0 at the quarters. Returns the two arc parameters used to build the lit-area SVG
// path (outer = bright limb semicircle, inner = terminator ellipse). Verified against the
// four cardinal phases: new→zero lit, quarters→half, full→whole disc.
export function moonPhaseGeometry(phase: number, R = 48): { rx: number; outerSweep: number; innerSweep: number } {
  const rx = Math.cos(phase * 2 * Math.PI) * R; // signed: +R new, 0 quarters, -R full
  const outerSweep = phase <= 0.5 ? 1 : 0;       // waxing → right limb lit, waning → left
  const innerSweep = rx > 0 ? 1 - outerSweep : outerSweep; // crescent hugs the limb, gibbous bulges past centre
  return { rx, outerSweep, innerSweep };
}

export function nextFullMoon(from: Date): Date {
  const days = from.getTime() / 86400000 - NEW_MOON_EPOCH;
  const phase = ((days % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;
  const toFull = ((0.5 - phase + 1) % 1) * SYNODIC;
  return new Date(from.getTime() + toFull * 86400000);
}
export function nextNewMoon(from: Date): Date {
  const days = from.getTime() / 86400000 - NEW_MOON_EPOCH;
  const phase = ((days % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;
  const toNew = ((1 - phase) % 1) * SYNODIC;
  return new Date(from.getTime() + (toNew || SYNODIC) * 86400000);
}

// ── Moonrise / moonset ─────────────────────────────────────────────────────────────
// Low-precision lunar position + horizon-crossing search (after Montenbruck/Pfleger, as
// popularised by SunCalc). Accurate to a couple of minutes — plenty for a weather app.
const RAD = Math.PI / 180;
function toDays(date: Date) { return date.valueOf() / 86400000 - 0.5 + 2440588 - 2451545; }
function moonRaDec(d: number) {
  const L = RAD * (218.316 + 13.176396 * d);
  const M = RAD * (134.963 + 13.064993 * d);
  const F = RAD * (93.272 + 13.229350 * d);
  const lng = L + RAD * 6.289 * Math.sin(M);
  const lat = RAD * 5.128 * Math.sin(F);
  const e = RAD * 23.4397; // obliquity of the ecliptic
  const ra = Math.atan2(Math.sin(lng) * Math.cos(e) - Math.tan(lat) * Math.sin(e), Math.cos(lng));
  const dec = Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lng));
  return { ra, dec };
}
function moonAltitude(date: Date, lat: number, lon: number) {
  const lw = RAD * -lon, phi = RAD * lat, d = toDays(date), c = moonRaDec(d);
  const H = RAD * (280.16 + 360.9856235 * d) - lw - c.ra; // local hour angle
  return Math.asin(Math.sin(phi) * Math.sin(c.dec) + Math.cos(phi) * Math.cos(c.dec) * Math.cos(H));
}
// Returns the moonrise/moonset instants (UTC Date) for the UTC day of `date`, or null when
// the moon does not cross the horizon that day (circumpolar up/down).
export function moonTimes(date: Date, lat: number, lon: number): { rise: Date | null; set: Date | null } {
  const t = new Date(date); t.setUTCHours(0, 0, 0, 0);
  const hc = 0.133 * RAD; // moon mean semidiameter + refraction at the horizon
  const at = (h: number) => new Date(t.getTime() + h * 3600000);
  let h0 = moonAltitude(t, lat, lon) - hc;
  let rise = 0, set = 0;
  for (let i = 1; i <= 24; i += 2) {
    const h1 = moonAltitude(at(i), lat, lon) - hc;
    const h2 = moonAltitude(at(i + 1), lat, lon) - hc;
    const a = (h0 + h2) / 2 - h1, b = (h2 - h0) / 2;
    const xe = -b / (2 * a), ye = (a * xe + b) * xe + h1;
    const d2 = b * b - 4 * a * h1;
    let roots = 0, x1 = 0, x2 = 0;
    if (d2 >= 0) {
      const dx = Math.sqrt(d2) / (Math.abs(a) * 2);
      x1 = xe - dx; x2 = xe + dx;
      if (Math.abs(x1) <= 1) roots++;
      if (Math.abs(x2) <= 1) roots++;
      if (x1 < -1) x1 = x2;
    }
    if (roots === 1) { if (h0 < 0) rise = i + x1; else set = i + x1; }
    else if (roots === 2) { rise = i + (ye < 0 ? x2 : x1); set = i + (ye < 0 ? x1 : x2); }
    if (rise && set) break;
    h0 = h2;
  }
  return { rise: rise ? at(rise) : null, set: set ? at(set) : null };
}

// Parse "HH:MM" or ISO "...THH:MM" to minutes-of-day; offset and reformat to "HH:MM".
function toMinutes(s: string): number {
  const m = /(\d{2}):(\d{2})/.exec(s);
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}
export function offsetTime(s: string, deltaMin: number): string {
  let t = (toMinutes(s) + deltaMin) % 1440;
  if (t < 0) t += 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

// Fraction (0..1) of the day elapsed between sunrise and sunset for the sun-arc.
export function sunArcProgress(sunrise: string, sunset: string, now = new Date()): number {
  const parse = (s: string) => {
    if (/^\d{2}:\d{2}/.test(s)) {
      const [h, m] = s.slice(0, 5).split(":").map(Number);
      const d = new Date(now); d.setHours(h, m, 0, 0); return d.getTime();
    }
    return new Date(s).getTime();
  };
  const a = parse(sunrise), b = parse(sunset), t = now.getTime();
  if (t <= a) return 0;
  if (t >= b) return 1;
  return (t - a) / (b - a);
}
