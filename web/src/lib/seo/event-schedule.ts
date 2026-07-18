// Generalized event scheduling for /event-weather/<event>. This is the freshness engine
// behind every event page: it computes the *current* edition's exact dates (correct year,
// auto-rolling) from a recurrence rule, so a page is never stuck on a finished date, and it
// derives a lifecycle `phase` (upcoming → forecast-window → running → past) that decides
// whether the page may show a live forecast or must fall back to clearly-labelled climate.
//
// Everything here is PURE date maths (no server / no i18n imports) so it can be imported by
// the server page, unit tests, and — via `import type` — the client view.
//
// Design notes on why this is more than "a month array":
//  - Editors pin authoritative published dates in `known` (organiser-announced, to the day).
//  - A `rule` provides a computed fallback so the page keeps working for years nobody has
//    pinned yet — but rule-derived dates are flagged `exact:false` so the UI never promises
//    a to-the-day forecast for an approximate date.
//  - One-time events (a specific World Cup, a specific Olympics) carry a hard end and an
//    optional redirect target, so the page can 301 to a still-useful hub once concluded
//    instead of rotting in the index.

const isoDate = (d: Date): string => d.toISOString().slice(0, 10);
const atUTC = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const addDays = (iso: string, n: number): string => {
  const d = atUTC(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return isoDate(d);
};
const daysBetween = (a: string, b: string): number => Math.round((atUTC(b).getTime() - atUTC(a).getTime()) / 86_400_000);

/** Weekday numbers match Date.getUTCDay(): 0 = Sunday … 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Anonymous Gregorian (Meeus/Jones/Butcher) computation of Western Easter Sunday. Pure and
 * exact for the Gregorian calendar — the anchor for Carnival and other movable feasts.
 */
export function easterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const mth = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * mth + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * mth + 114) % 31) + 1;
  return isoDate(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * ISO date of the first Sunday of Advent — the 4th Sunday before Christmas Day. Computed as
 * the last Sunday on/before 24 December (the 4th Advent) minus three weeks. Pure and exact.
 */
export function firstAdventSunday(year: number): string {
  const d = new Date(Date.UTC(year, 11, 24)); // 24 December
  while (d.getUTCDay() !== 0) d.setUTCDate(d.getUTCDate() - 1); // back to the 4th Advent Sunday
  d.setUTCDate(d.getUTCDate() - 21); // three Sundays earlier = 1st Advent
  return isoDate(d);
}

/** ISO date of the nth (1-based; -1 = last) `weekday` of `month` (1-12) in `year`. */
export function nthWeekdayOfMonth(year: number, month: number, weekday: Weekday, nth: number): string {
  if (nth > 0) {
    const first = new Date(Date.UTC(year, month - 1, 1));
    const shift = (weekday - first.getUTCDay() + 7) % 7;
    return isoDate(new Date(Date.UTC(year, month - 1, 1 + shift + (nth - 1) * 7)));
  }
  // nth < 0 → count back from the last day of the month.
  const last = new Date(Date.UTC(year, month, 0)); // day 0 of next month = last day of this
  const shift = (last.getUTCDay() - weekday + 7) % 7;
  return isoDate(new Date(Date.UTC(year, month, 0 - shift + (nth + 1) * 7)));
}

/**
 * A recurrence rule that yields one [start, end] window per calendar year. `durationDays` is
 * the count of days AFTER the anchor (so 0 = a single-day event, 15 = a 16-day fest).
 */
export type AnnualRule =
  // The nth weekday of a month, optionally anchored at the END of the window (e.g. Wimbledon
  // finishes on the 2nd Sunday of July → anchor:"end", weekday:0, nth:2, durationDays:13).
  | { type: "nthWeekday"; month: number; weekday: Weekday; nth: number; durationDays: number; anchor?: "start" | "end" }
  // A fixed calendar date each year (e.g. New Year's Eve = Dec 31).
  | { type: "fixed"; startMonth: number; startDay: number; durationDays: number }
  // Days relative to Western Easter Sunday (e.g. Cologne street carnival: Weiberfastnacht is
  // Easter − 52, Ash Wednesday is Easter − 46).
  | { type: "easterOffset"; startOffset: number; endOffset: number }
  // Christmas markets: open a few days before the first Sunday of Advent (openOffset, e.g. −2
  // for the Friday before) and close on a fixed December date (Christmas markets almost always
  // end on 23/24 December). closeMonth defaults to December.
  | { type: "advent"; openOffset: number; closeMonth?: number; closeDay: number };

function evalRule(rule: AnnualRule, year: number): { start: string; end: string } {
  switch (rule.type) {
    case "nthWeekday": {
      const anchor = nthWeekdayOfMonth(year, rule.month, rule.weekday, rule.nth);
      return rule.anchor === "end"
        ? { start: addDays(anchor, -rule.durationDays), end: anchor }
        : { start: anchor, end: addDays(anchor, rule.durationDays) };
    }
    case "fixed": {
      const start = isoDate(new Date(Date.UTC(year, rule.startMonth - 1, rule.startDay)));
      return { start, end: addDays(start, rule.durationDays) };
    }
    case "easterOffset": {
      const easter = easterSunday(year);
      return { start: addDays(easter, rule.startOffset), end: addDays(easter, rule.endOffset) };
    }
    case "advent": {
      const start = addDays(firstAdventSunday(year), rule.openOffset);
      // A January close month belongs to the FOLLOWING year (markets that run past New Year).
      const closeMonth = rule.closeMonth ?? 12;
      const closeYear = closeMonth <= 2 ? year + 1 : year;
      const end = isoDate(new Date(Date.UTC(closeYear, closeMonth - 1, rule.closeDay)));
      return { start, end };
    }
  }
}

/** How the page schedules itself. Annual events auto-roll; one-time events conclude. */
export type EventSchedule =
  | {
      kind: "annual";
      rule: AnnualRule;
      /** Organiser-announced dates, keyed by year — authoritative, override the rule. */
      known?: Record<number, [start: string, end: string]>;
      /** True when the rule reliably reproduces the real schedule (an official date formula,
       *  e.g. Oktoberfest / Carnival). When false, rule-derived years are flagged inexact so
       *  the UI frames them as "around" and never as a to-the-day forecast. */
      ruleExact?: boolean;
    }
  | {
      kind: "oneTime";
      start: string;
      end: string;
      /** Where to 301 once the event has concluded (e.g. a host-country weather hub), so the
       *  page doesn't linger as stale content. Omit to keep an archived page instead. */
      concludedRedirect?: string;
      /** True when the start/end are only an announced WINDOW (e.g. a tournament whose exact
       *  match schedule isn't published yet) — surfaces the provisional-dates note, so the
       *  page never presents an estimate as a confirmed date. */
      approxDates?: boolean;
    };

export interface Edition {
  year: number;
  /** ISO date (YYYY-MM-DD) of the first day. */
  start: string;
  /** ISO date of the last day (inclusive). */
  end: string;
  /** True when the dates are organiser-authoritative (known map or an exact rule). */
  exact: boolean;
  /** True for a one-time event whose end is in the past (page should redirect/archive). */
  concluded: boolean;
}

function annualEditionForYear(s: Extract<EventSchedule, { kind: "annual" }>, year: number): Edition {
  const pinned = s.known?.[year];
  if (pinned) return { year, start: pinned[0], end: pinned[1], exact: true, concluded: false };
  const { start, end } = evalRule(s.rule, year);
  return { year, start, end, exact: s.ruleExact ?? true, concluded: false };
}

/**
 * The edition a page should display for a given day: for an annual event, this year's
 * edition while it is still upcoming or running, otherwise next year's — so the page always
 * points at the next celebration, never a finished one. For a one-time event, its single
 * edition (with `concluded` set once past). `today` is injectable for tests.
 */
export function currentEdition(schedule: EventSchedule, today: Date = new Date()): Edition {
  const todayIso = isoDate(today);
  if (schedule.kind === "oneTime") {
    return { year: atUTC(schedule.start).getUTCFullYear(), start: schedule.start, end: schedule.end, exact: !schedule.approxDates, concluded: todayIso > schedule.end };
  }
  // Scan last year's edition first (it may still be running — e.g. a Christmas market that
  // closes after New Year), then this year's; return the earliest whose end is not yet past.
  // If both have finished, roll forward to next year's. This keeps a cross-year event visible
  // while it runs instead of jumping ahead to the next edition.
  const y = today.getUTCFullYear();
  for (const yy of [y - 1, y]) {
    const ed = annualEditionForYear(schedule, yy);
    if (todayIso <= ed.end) return ed;
  }
  return annualEditionForYear(schedule, y + 1);
}

/** Lifecycle phase of an edition relative to `today`, given the live-forecast window. */
export type EventPhase = "past" | "running" | "forecast" | "upcoming";

/** How many days from `today` until the edition opens (0 while running; negative once past). */
export function daysUntil(edition: Edition, today: Date = new Date()): number {
  return daysBetween(isoDate(today), edition.start);
}

/**
 * Where the edition sits in its lifecycle. `forecastWindowDays` is how far ahead a live
 * forecast is trustworthy (Open-Meteo gives ~16 days) — inside it the page may show a live
 * forecast, outside it must lead with climate normals labelled as "typical".
 */
export function editionPhase(edition: Edition, today: Date = new Date(), forecastWindowDays = 16): EventPhase {
  const todayIso = isoDate(today);
  if (todayIso > edition.end) return "past";
  if (todayIso >= edition.start) return "running";
  return daysUntil(edition, today) <= forecastWindowDays ? "forecast" : "upcoming";
}

/** Calendar months (1-12) an edition spans — drives the climate-normals lookup. */
export function editionMonths(edition: Edition): number[] {
  const months = new Set<number>();
  for (let d = atUTC(edition.start); isoDate(d) <= edition.end; d.setUTCDate(d.getUTCDate() + 1)) {
    months.add(d.getUTCMonth() + 1);
  }
  return [...months].sort((a, b) => a - b);
}

/** Every ISO date from start to end inclusive — one per event day. */
export function editionDates(edition: Edition): string[] {
  const out: string[] = [];
  for (let d = atUTC(edition.start); isoDate(d) <= edition.end; d.setUTCDate(d.getUTCDate() + 1)) {
    out.push(isoDate(new Date(d)));
  }
  return out;
}
