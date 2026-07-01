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
