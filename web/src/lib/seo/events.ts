// Curated events for /event-weather/<event>. Each has a primary location (and, for
// multi-city events, a host list) so the page can show live weather where the event
// happens, framed by WHEN it runs. The `schedule` is the freshness engine (see
// event-schedule.ts): it computes the current edition's exact dates (correct year,
// auto-rolling) and a lifecycle phase, so a page never lingers on a finished date and
// only shows a live forecast once the event is actually within the forecast window.
import type { EventSchedule } from "./event-schedule";

export interface EventLoc {
  city: string;
  lat: number;
  lon: number;
}

export interface SkyEvent {
  slug: string;
  name: string;
  country: string;
  countryCode: string; // ISO-2, for localizing the country name
  /** Human "season" label for prose (e.g. "late May") — the exact dates come from `schedule`. */
  when: string;
  blurb: string;
  /** Recurrence / one-time schedule. Drives the edition dates, phase and climate months. */
  schedule: EventSchedule;
  /** schema.org event @type — a festival vs a sporting event, for the Event JSON-LD. */
  eventType: "Festival" | "SportsEvent";
  primary: EventLoc;
  locations?: EventLoc[];
}

export const EVENTS: Record<string, SkyEvent> = {
  oktoberfest: {
    slug: "oktoberfest",
    name: "Oktoberfest",
    country: "Germany",
    countryCode: "DE",
    when: "mid-September to early October",
    blurb: "the world's largest Volksfest, held each year on Munich's Theresienwiese",
    // Oktoberfest has its own dedicated, data-rich page + edition module; this schedule is a
    // fallback so the registry stays uniform. Official rule lives in lib/seo/oktoberfest.ts.
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 9, weekday: 6, nth: 3, durationDays: 16 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Munich", lat: 48.131, lon: 11.549 },
  },
  "formula-1-monaco": {
    slug: "formula-1-monaco",
    name: "Formula 1 Monaco Grand Prix",
    country: "Monaco",
    countryCode: "MC",
    when: "late May / early June",
    blurb: "the most prestigious race on the Formula 1 calendar, run through the streets of Monte Carlo",
    // Race dates are set by the FIA each season and don't follow a clean rule (2025 = 25 May,
    // 2026 = 7 Jun), so the announced dates are pinned; the "last Sunday of May" rule is only
    // an inexact fallback for unpinned future seasons.
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 5, weekday: 0, nth: -1, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-05-23", "2025-05-25"], 2026: ["2026-06-05", "2026-06-07"] },
    },
    eventType: "SportsEvent",
    primary: { city: "Monaco", lat: 43.738, lon: 7.424 },
  },
  "world-cup": {
    slug: "world-cup",
    name: "FIFA World Cup 2026",
    country: "USA, Canada & Mexico",
    countryCode: "US",
    when: "June to July 2026",
    blurb: "the FIFA World Cup, co-hosted across North America",
    // A one-time event: after the final it should not linger as stale content, so it 301s to
    // the host-country weather hub once concluded.
    schedule: { kind: "oneTime", start: "2026-06-11", end: "2026-07-19", concludedRedirect: "/weather-countries" },
    eventType: "SportsEvent",
    primary: { city: "New York / New Jersey", lat: 40.81, lon: -74.07 },
    locations: [
      { city: "New York / New Jersey", lat: 40.81, lon: -74.07 },
      { city: "Los Angeles", lat: 33.95, lon: -118.34 },
      { city: "Mexico City", lat: 19.3, lon: -99.15 },
      { city: "Toronto", lat: 43.64, lon: -79.39 },
      { city: "Miami", lat: 25.96, lon: -80.24 },
      { city: "Dallas", lat: 32.75, lon: -97.09 },
    ],
  },
};

export const EVENT_SLUGS = Object.keys(EVENTS);
