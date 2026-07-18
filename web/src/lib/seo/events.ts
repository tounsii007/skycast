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

  // ── Batch A: annual events with exact, computable dates ──────────────────────────────
  "cologne-carnival": {
    slug: "cologne-carnival",
    name: "Cologne Carnival",
    country: "Germany",
    countryCode: "DE",
    when: "the six days from Fat Thursday to Ash Wednesday (Feb/Mar)",
    blurb: "Germany's biggest street carnival — the 'fifth season' peaks over the Karnevalstage in Cologne",
    // The street-carnival days: Weiberfastnacht (Fat Thursday, Easter − 52) through Ash
    // Wednesday (Easter − 46). Movable but exactly tied to Easter, so the rule is authoritative.
    schedule: { kind: "annual", rule: { type: "easterOffset", startOffset: -52, endOffset: -46 } },
    eventType: "Festival",
    primary: { city: "Cologne", lat: 50.9375, lon: 6.9603 },
  },
  wimbledon: {
    slug: "wimbledon",
    name: "Wimbledon Championships",
    country: "United Kingdom",
    countryCode: "GB",
    when: "the fortnight ending on the second Sunday of July",
    blurb: "the oldest tennis tournament in the world, played on grass at the All England Club",
    // The Championships are scheduled to finish on the second Sunday of July; the fortnight
    // opens 13 days earlier (a Monday). This official framing reproduces the real dates.
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 7, weekday: 0, nth: 2, durationDays: 13, anchor: "end" } },
    eventType: "SportsEvent",
    primary: { city: "London", lat: 51.434, lon: -0.2145 },
  },
  "new-years-eve-berlin": {
    slug: "new-years-eve-berlin",
    name: "New Year's Eve at the Brandenburg Gate",
    country: "Germany",
    countryCode: "DE",
    when: "31 December",
    blurb: "one of the world's largest open-air New Year's Eve parties, on the Straße des 17. Juni",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Berlin", lat: 52.5163, lon: 13.3777 },
  },
  "new-years-eve-london": {
    slug: "new-years-eve-london",
    name: "New Year's Eve Fireworks in London",
    country: "United Kingdom",
    countryCode: "GB",
    when: "31 December",
    blurb: "London's midnight fireworks over the Thames and the London Eye",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "London", lat: 51.5033, lon: -0.1196 },
  },
  "new-years-eve-nyc": {
    slug: "new-years-eve-nyc",
    name: "Times Square New Year's Eve Ball Drop",
    country: "United States",
    countryCode: "US",
    when: "31 December",
    blurb: "the ball drop in Times Square, watched by around a million people in person",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "New York City", lat: 40.758, lon: -73.9855 },
  },
  "new-years-eve-sydney": {
    slug: "new-years-eve-sydney",
    name: "Sydney New Year's Eve",
    country: "Australia",
    countryCode: "AU",
    when: "31 December (southern-hemisphere summer)",
    blurb: "the harbour fireworks off the Sydney Harbour Bridge — among the first big cities to ring in the new year",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Sydney", lat: -33.8523, lon: 151.2108 },
  },
  "reveillon-rio": {
    slug: "reveillon-rio",
    name: "Réveillon de Copacabana",
    country: "Brazil",
    countryCode: "BR",
    when: "31 December (southern-hemisphere summer)",
    blurb: "Rio's Réveillon on Copacabana beach — one of the world's largest New Year's celebrations",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 31, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Rio de Janeiro", lat: -22.9711, lon: -43.1822 },
  },
  "hogmanay-edinburgh": {
    slug: "hogmanay-edinburgh",
    name: "Edinburgh's Hogmanay",
    country: "United Kingdom",
    countryCode: "GB",
    when: "30 December to 1 January",
    blurb: "Scotland's three-day New Year festival — torchlight procession, street party and Loony Dook",
    // A multi-day festival: 30 December through 1 January (the close rolls into the new year).
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 12, startDay: 30, durationDays: 2 } },
    eventType: "Festival",
    primary: { city: "Edinburgh", lat: 55.9533, lon: -3.1883 },
  },
  "christmas-market-nuremberg": {
    slug: "christmas-market-nuremberg",
    name: "Nuremberg Christkindlesmarkt",
    country: "Germany",
    countryCode: "DE",
    when: "the Friday before Advent to 24 December",
    blurb: "one of the oldest and most famous Christmas markets in the world, on Nuremberg's Hauptmarkt",
    // Opens the Friday before the first Sunday of Advent, closes 24 December — the official
    // Christkindlesmarkt convention, reproduced exactly by the Advent rule (no pins needed).
    schedule: { kind: "annual", rule: { type: "advent", openOffset: -2, closeDay: 24 } },
    eventType: "Festival",
    primary: { city: "Nuremberg", lat: 49.4542, lon: 11.0775 },
  },

  // ── More Christmas markets ────────────────────────────────────────────────────────────
  "christmas-market-dresden": {
    slug: "christmas-market-dresden",
    name: "Dresden Striezelmarkt",
    country: "Germany",
    countryCode: "DE",
    when: "the Wednesday before Advent to 24 December",
    blurb: "Germany's oldest documented Christmas market (since 1434), on Dresden's Altmarkt",
    // Traditionally opens the Wednesday before the first Sunday of Advent, closes 24 December.
    schedule: { kind: "annual", rule: { type: "advent", openOffset: -4, closeDay: 24 } },
    eventType: "Festival",
    primary: { city: "Dresden", lat: 51.0504, lon: 13.7373 },
  },
  "christmas-market-cologne": {
    slug: "christmas-market-cologne",
    name: "Cologne Christmas Markets",
    country: "Germany",
    countryCode: "DE",
    when: "late November to 23 December",
    blurb: "the cluster of markets by the Cathedral and across the old town, among Germany's most visited",
    // Opening drifts a little year to year (roughly the Monday ~4 weeks before Christmas), so
    // it's an inexact fallback — surfaces the provisional-dates note.
    schedule: { kind: "annual", rule: { type: "advent", openOffset: -6, closeDay: 23 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Cologne", lat: 50.9413, lon: 6.9583 },
  },
  "christmas-market-vienna": {
    slug: "christmas-market-vienna",
    name: "Vienna Christkindlmarkt",
    country: "Austria",
    countryCode: "AT",
    when: "mid-November to 26 December",
    blurb: "the grand market on Rathausplatz in front of Vienna's City Hall",
    // Opens in mid-November (earlier than Advent) and runs past Christmas — a fixed-window
    // approximation with the announced 2025 dates pinned.
    schedule: {
      kind: "annual",
      rule: { type: "fixed", startMonth: 11, startDay: 15, durationDays: 41 },
      ruleExact: false,
      known: { 2025: ["2025-11-14", "2025-12-26"] },
    },
    eventType: "Festival",
    primary: { city: "Vienna", lat: 48.2108, lon: 16.3573 },
  },
  "christmas-market-strasbourg": {
    slug: "christmas-market-strasbourg",
    name: "Strasbourg Christkindelsmärik",
    country: "France",
    countryCode: "FR",
    when: "late November to 24 December",
    blurb: "the 'Capital of Christmas' — one of Europe's oldest Christmas markets, since 1570",
    schedule: { kind: "annual", rule: { type: "advent", openOffset: -4, closeDay: 24 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Strasbourg", lat: 48.5817, lon: 7.7511 },
  },
  "christmas-market-prague": {
    slug: "christmas-market-prague",
    name: "Prague Christmas Markets",
    country: "Czechia",
    countryCode: "CZ",
    when: "late November to early January",
    blurb: "the markets on Old Town Square and Wenceslas Square, beneath a giant tree",
    // Opens the Saturday before Advent and runs into early January (6 Jan) — the January close
    // rolls into the following year automatically.
    schedule: { kind: "annual", rule: { type: "advent", openOffset: -1, closeMonth: 1, closeDay: 6 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Prague", lat: 50.0875, lon: 14.4213 },
  },

  // ── Marathons: organiser-set single dates that don't follow a clean rule, so the
  //    announced dates are pinned and a weekday rule is only an inexact fallback (which
  //    surfaces the "provisional dates" note). NYC is the exception — reliably the first
  //    Sunday of November — so it uses an exact rule with no pinned dates. ──────────────
  "berlin-marathon": {
    slug: "berlin-marathon",
    name: "Berlin Marathon",
    country: "Germany",
    countryCode: "DE",
    when: "late September",
    blurb: "one of the six World Marathon Majors, famously flat and fast through the heart of Berlin",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 9, weekday: 0, nth: -1, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-09-21", "2025-09-21"], 2026: ["2026-09-20", "2026-09-20"] },
    },
    eventType: "SportsEvent",
    primary: { city: "Berlin", lat: 52.5163, lon: 13.3777 },
  },
  "london-marathon": {
    slug: "london-marathon",
    name: "London Marathon",
    country: "United Kingdom",
    countryCode: "GB",
    when: "late April",
    blurb: "a World Marathon Major from Greenwich to The Mall, one of the largest road races on earth",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 4, weekday: 0, nth: -1, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-04-27", "2025-04-27"], 2026: ["2026-04-26", "2026-04-26"] },
    },
    eventType: "SportsEvent",
    primary: { city: "London", lat: 51.5074, lon: -0.1278 },
  },
  "paris-marathon": {
    slug: "paris-marathon",
    name: "Paris Marathon",
    country: "France",
    countryCode: "FR",
    when: "early April",
    blurb: "a fast spring marathon down the Champs-Élysées and along the Seine",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 4, weekday: 0, nth: 2, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-04-13", "2025-04-13"], 2026: ["2026-04-12", "2026-04-12"] },
    },
    eventType: "SportsEvent",
    primary: { city: "Paris", lat: 48.8566, lon: 2.3522 },
  },
  "new-york-marathon": {
    slug: "new-york-marathon",
    name: "New York City Marathon",
    country: "United States",
    countryCode: "US",
    when: "the first Sunday of November",
    blurb: "the world's largest marathon, run across all five boroughs of New York City",
    // Reliably the first Sunday of November every year — an exact rule, no pins needed.
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 11, weekday: 0, nth: 1, durationDays: 0 } },
    eventType: "SportsEvent",
    primary: { city: "New York City", lat: 40.7681, lon: -73.9776 },
  },

  // ── Batch C: touring / calendar-set events (approximate windows) + a future one-time ──
  "tour-de-france": {
    slug: "tour-de-france",
    name: "Tour de France",
    country: "France",
    countryCode: "FR",
    when: "three weeks in July",
    // The route (and Grand Départ) change every year, so the host cities move; Paris — the
    // traditional Champs-Élysées finish — anchors the climatology. Dates are pinned where
    // announced; the "first Saturday of July + 3 weeks" fallback is inexact.
    blurb: "cycling's greatest race — three weeks around France, finishing on the Champs-Élysées in Paris",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 7, weekday: 6, nth: 1, durationDays: 22 },
      ruleExact: false,
      known: { 2025: ["2025-07-05", "2025-07-27"], 2026: ["2026-07-04", "2026-07-26"] },
    },
    eventType: "SportsEvent",
    primary: { city: "Paris", lat: 48.8566, lon: 2.3522 },
  },
  "formula-1-silverstone": {
    slug: "formula-1-silverstone",
    name: "Formula 1 British Grand Prix",
    country: "United Kingdom",
    countryCode: "GB",
    when: "early July",
    blurb: "the British Grand Prix at Silverstone, one of Formula 1's fastest and most historic circuits",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 7, weekday: 0, nth: 1, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-07-04", "2025-07-06"] },
    },
    eventType: "SportsEvent",
    primary: { city: "Silverstone", lat: 52.0733, lon: -1.0147 },
  },
  "formula-1-monza": {
    slug: "formula-1-monza",
    name: "Formula 1 Italian Grand Prix",
    country: "Italy",
    countryCode: "IT",
    when: "early September",
    blurb: "the Italian Grand Prix at Monza — the 'Temple of Speed', F1's fastest circuit",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 9, weekday: 0, nth: 1, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-09-05", "2025-09-07"] },
    },
    eventType: "SportsEvent",
    primary: { city: "Monza", lat: 45.6156, lon: 9.2811 },
  },
  "summer-olympics-2028": {
    slug: "summer-olympics-2028",
    name: "Los Angeles 2028 Summer Olympics",
    country: "United States",
    countryCode: "US",
    when: "14–30 July 2028",
    blurb: "the Games of the XXXIV Olympiad, hosted across Los Angeles",
    // A future one-time event: fixed dates, and once it concludes the page 301s to the host
    // country's weather hub so it doesn't linger as stale content.
    schedule: { kind: "oneTime", start: "2028-07-14", end: "2028-07-30", concludedRedirect: "/country/united-states" },
    eventType: "SportsEvent",
    primary: { city: "Los Angeles", lat: 34.0522, lon: -118.2437 },
  },

  // ── Football / multi-sport tournaments (one-time, redirect once concluded) ────────────
  "commonwealth-games-2026": {
    slug: "commonwealth-games-2026",
    name: "Glasgow 2026 Commonwealth Games",
    country: "United Kingdom",
    countryCode: "GB",
    when: "23 July to 2 August 2026",
    blurb: "a pared-back Commonwealth Games across four venues in Glasgow",
    // Confirmed exact dates.
    schedule: { kind: "oneTime", start: "2026-07-23", end: "2026-08-02", concludedRedirect: "/weather-countries" },
    eventType: "SportsEvent",
    primary: { city: "Glasgow", lat: 55.8642, lon: -4.2518 },
  },
  "euro-2028": {
    slug: "euro-2028",
    name: "UEFA Euro 2028",
    country: "UK & Ireland",
    countryCode: "GB",
    when: "June to July 2028",
    blurb: "the UEFA European Championship, co-hosted across the UK and Ireland",
    // The tournament window is confirmed but the exact match schedule isn't published yet, so
    // the dates are flagged approximate (provisional-dates note) rather than shown as final.
    schedule: { kind: "oneTime", start: "2028-06-09", end: "2028-07-09", approxDates: true, concludedRedirect: "/weather-countries" },
    eventType: "SportsEvent",
    primary: { city: "London", lat: 51.556, lon: -0.2796 },
    locations: [
      { city: "London", lat: 51.556, lon: -0.2796 },
      { city: "Manchester", lat: 53.4831, lon: -2.2004 },
      { city: "Birmingham", lat: 52.5091, lon: -1.8842 },
      { city: "Newcastle", lat: 54.9756, lon: -1.6216 },
      { city: "Glasgow", lat: 55.8258, lon: -4.2517 },
      { city: "Cardiff", lat: 51.4728, lon: -3.1826 },
      { city: "Dublin", lat: 53.3603, lon: -6.2513 },
    ],
  },
  "world-cup-2030": {
    slug: "world-cup-2030",
    name: "FIFA World Cup 2030",
    country: "Spain, Portugal & Morocco",
    countryCode: "ES",
    when: "June to July 2030",
    blurb: "the centenary World Cup, co-hosted across Spain, Portugal and Morocco (with opening matches in South America)",
    schedule: { kind: "oneTime", start: "2030-06-08", end: "2030-07-21", approxDates: true, concludedRedirect: "/weather-countries" },
    eventType: "SportsEvent",
    primary: { city: "Madrid", lat: 40.4168, lon: -3.7038 },
    locations: [
      { city: "Madrid", lat: 40.4168, lon: -3.7038 },
      { city: "Barcelona", lat: 41.3874, lon: 2.1686 },
      { city: "Lisbon", lat: 38.7223, lon: -9.1393 },
      { city: "Casablanca", lat: 33.5731, lon: -7.5898 },
    ],
  },

  // ── Local & seasonal festivals ────────────────────────────────────────────────────────
  "san-fermin-pamplona": {
    slug: "san-fermin-pamplona",
    name: "San Fermín (Running of the Bulls)",
    country: "Spain",
    countryCode: "ES",
    when: "6–14 July",
    blurb: "Pamplona's festival of the encierro — the running of the bulls — held on the same dates every year",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 7, startDay: 6, durationDays: 8 } },
    eventType: "Festival",
    primary: { city: "Pamplona", lat: 42.8125, lon: -1.6458 },
  },
  "la-tomatina-bunol": {
    slug: "la-tomatina-bunol",
    name: "La Tomatina",
    country: "Spain",
    countryCode: "ES",
    when: "the last Wednesday of August",
    blurb: "the world's biggest tomato fight, in the town of Buñol near Valencia",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 8, weekday: 3, nth: -1, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Buñol", lat: 39.4207, lon: -0.7912 },
  },
  "notting-hill-carnival": {
    slug: "notting-hill-carnival",
    name: "Notting Hill Carnival",
    country: "United Kingdom",
    countryCode: "GB",
    when: "the August bank-holiday weekend",
    blurb: "Europe's biggest street carnival, on the Sunday and Monday of the late-August bank holiday",
    // Runs the Sunday and Monday of the UK August bank holiday (the last Monday of August).
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 8, weekday: 1, nth: -1, durationDays: 1, anchor: "end" } },
    eventType: "Festival",
    primary: { city: "London", lat: 51.5127, lon: -0.2039 },
  },
  "rio-carnival": {
    slug: "rio-carnival",
    name: "Rio Carnival",
    country: "Brazil",
    countryCode: "BR",
    when: "the days before Ash Wednesday (Feb/Mar)",
    blurb: "the world's biggest carnival — the Sambadrome parades and street blocos of Rio de Janeiro",
    // Friday before Ash Wednesday (Easter − 51) through Ash Wednesday (Easter − 46).
    schedule: { kind: "annual", rule: { type: "easterOffset", startOffset: -51, endOffset: -46 } },
    eventType: "Festival",
    primary: { city: "Rio de Janeiro", lat: -22.9068, lon: -43.1729 },
  },
  "venice-carnival": {
    slug: "venice-carnival",
    name: "Venice Carnival",
    country: "Italy",
    countryCode: "IT",
    when: "the ~two weeks ending on Shrove Tuesday (Feb/Mar)",
    blurb: "the Carnevale di Venezia — masked balls and costumes across the city, ending on Mardi Gras",
    // Ends on Shrove Tuesday (Easter − 47); the opening drifts year to year, so it's an
    // inexact fallback that surfaces the provisional-dates note.
    schedule: { kind: "annual", rule: { type: "easterOffset", startOffset: -63, endOffset: -47 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Venice", lat: 45.4408, lon: 12.3155 },
  },
  "songkran-thailand": {
    slug: "songkran-thailand",
    name: "Songkran (Thai New Year)",
    country: "Thailand",
    countryCode: "TH",
    when: "13–15 April",
    blurb: "the Thai New Year water festival, celebrated nationwide on fixed dates",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 4, startDay: 13, durationDays: 2 } },
    eventType: "Festival",
    primary: { city: "Bangkok", lat: 13.7563, lon: 100.5018 },
  },
  "albuquerque-balloon-fiesta": {
    slug: "albuquerque-balloon-fiesta",
    name: "Albuquerque International Balloon Fiesta",
    country: "United States",
    countryCode: "US",
    when: "the first nine days of October",
    blurb: "the world's largest hot-air balloon festival, over the New Mexico high desert",
    // The first Saturday of October, running nine days to the following Sunday.
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 10, weekday: 6, nth: 1, durationDays: 8 } },
    eventType: "Festival",
    primary: { city: "Albuquerque", lat: 35.0844, lon: -106.6504 },
  },

  // ══ EUROPE ═══════════════════════════════════════════════════════════════════════════
  "las-fallas-valencia": {
    slug: "las-fallas-valencia",
    name: "Las Fallas",
    country: "Spain",
    countryCode: "ES",
    when: "15–19 March",
    blurb: "Valencia's fiery festival of giant satirical monuments, ending with the Cremà on 19 March",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 3, startDay: 15, durationDays: 4 } },
    eventType: "Festival",
    primary: { city: "Valencia", lat: 39.4699, lon: -0.3763 },
  },
  "semana-santa-sevilla": {
    slug: "semana-santa-sevilla",
    name: "Semana Santa in Seville",
    country: "Spain",
    countryCode: "ES",
    when: "Holy Week (Palm Sunday to Easter Sunday)",
    blurb: "Seville's Holy Week — solemn processions of ornate pasos through the old city",
    // Palm Sunday (Easter − 7) to Easter Sunday — exactly tied to Easter.
    schedule: { kind: "annual", rule: { type: "easterOffset", startOffset: -7, endOffset: 0 } },
    eventType: "Festival",
    primary: { city: "Seville", lat: 37.3891, lon: -5.9845 },
  },
  "feria-de-abril-sevilla": {
    slug: "feria-de-abril-sevilla",
    name: "Feria de Abril",
    country: "Spain",
    countryCode: "ES",
    when: "about two weeks after Easter (Apr/May)",
    blurb: "Seville's April Fair — casetas, flamenco and horses, two weeks after Holy Week",
    // Roughly two weeks after Easter; Seville nudges the exact week year to year, so it's an
    // inexact fallback that surfaces the provisional-dates note.
    schedule: { kind: "annual", rule: { type: "easterOffset", startOffset: 15, endOffset: 21 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Seville", lat: 37.3826, lon: -5.9803 },
  },
  "st-patricks-day-dublin": {
    slug: "st-patricks-day-dublin",
    name: "St. Patrick's Day in Dublin",
    country: "Ireland",
    countryCode: "IE",
    when: "17 March",
    blurb: "Ireland's national day — the Dublin parade and festival on and around 17 March",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 3, startDay: 17, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Dublin", lat: 53.3498, lon: -6.2603 },
  },
  "kings-day-amsterdam": {
    slug: "kings-day-amsterdam",
    name: "King's Day (Koningsdag)",
    country: "Netherlands",
    countryCode: "NL",
    when: "27 April",
    blurb: "the nationwide orange-clad birthday celebration for the Dutch king, biggest in Amsterdam",
    // 27 April, but moved to 26 April whenever the 27th is a Sunday — the announced 26 Apr
    // years are pinned, with the fixed 27 Apr as the fallback.
    schedule: {
      kind: "annual",
      rule: { type: "fixed", startMonth: 4, startDay: 27, durationDays: 0 },
      ruleExact: false,
      known: { 2025: ["2025-04-26", "2025-04-26"], 2026: ["2026-04-27", "2026-04-27"] },
    },
    eventType: "Festival",
    primary: { city: "Amsterdam", lat: 52.3676, lon: 4.9041 },
  },
  "bastille-day-paris": {
    slug: "bastille-day-paris",
    name: "Bastille Day (Fête nationale)",
    country: "France",
    countryCode: "FR",
    when: "14 July",
    blurb: "France's national day — the Champs-Élysées military parade and evening fireworks at the Eiffel Tower",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 7, startDay: 14, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Paris", lat: 48.8566, lon: 2.3522 },
  },
  "fete-de-la-musique": {
    slug: "fete-de-la-musique",
    name: "Fête de la Musique",
    country: "France",
    countryCode: "FR",
    when: "21 June",
    blurb: "the worldwide day of free open-air music on the summer solstice, born in France",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 6, startDay: 21, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Paris", lat: 48.8566, lon: 2.3522 },
  },
  "palio-di-siena": {
    slug: "palio-di-siena",
    name: "Palio di Siena",
    country: "Italy",
    countryCode: "IT",
    when: "2 July (and 16 August)",
    blurb: "the bareback horse race around Siena's Piazza del Campo — the Palio di Provenzano on 2 July",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 7, startDay: 2, durationDays: 0 } },
    eventType: "SportsEvent",
    primary: { city: "Siena", lat: 43.3188, lon: 11.3308 },
  },
  "vienna-new-year-concert": {
    slug: "vienna-new-year-concert",
    name: "Vienna New Year's Concert",
    country: "Austria",
    countryCode: "AT",
    when: "1 January",
    blurb: "the Vienna Philharmonic's New Year's Day concert at the Musikverein, broadcast worldwide",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 1, startDay: 1, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Vienna", lat: 48.2001, lon: 16.3726 },
  },
  "edinburgh-festival-fringe": {
    slug: "edinburgh-festival-fringe",
    name: "Edinburgh Festival Fringe",
    country: "United Kingdom",
    countryCode: "GB",
    when: "most of August",
    blurb: "the world's largest arts festival, filling Edinburgh through August",
    schedule: {
      kind: "annual",
      rule: { type: "fixed", startMonth: 8, startDay: 1, durationDays: 24 },
      ruleExact: false,
      known: { 2025: ["2025-08-01", "2025-08-25"], 2026: ["2026-08-07", "2026-08-31"] },
    },
    eventType: "Festival",
    primary: { city: "Edinburgh", lat: 55.9533, lon: -3.1883 },
  },
  "tomorrowland-boom": {
    slug: "tomorrowland-boom",
    name: "Tomorrowland",
    country: "Belgium",
    countryCode: "BE",
    when: "the last two weekends of July",
    blurb: "the world's biggest electronic-music festival, staged in Boom near Antwerp",
    schedule: {
      kind: "annual",
      rule: { type: "fixed", startMonth: 7, startDay: 18, durationDays: 9 },
      ruleExact: false,
      known: { 2025: ["2025-07-18", "2025-07-27"], 2026: ["2026-07-17", "2026-07-26"] },
    },
    eventType: "Festival",
    primary: { city: "Boom", lat: 51.0872, lon: 4.3716 },
  },

  // ══ AFRICA ═══════════════════════════════════════════════════════════════════════════
  "abu-simbel-sun-festival": {
    slug: "abu-simbel-sun-festival",
    name: "Abu Simbel Sun Festival",
    country: "Egypt",
    countryCode: "EG",
    when: "22 February (and 22 October)",
    blurb: "the twice-yearly dawn when sunlight reaches the inner sanctuary of Ramses II's temple",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 2, startDay: 22, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "Abu Simbel", lat: 22.3372, lon: 31.6258 },
  },
  "timkat-gondar": {
    slug: "timkat-gondar",
    name: "Timkat (Ethiopian Epiphany)",
    country: "Ethiopia",
    countryCode: "ET",
    when: "19 January",
    blurb: "Ethiopia's Orthodox Epiphany — colourful processions and blessings of water, grandest in Gondar",
    // Usually 19 January, but 20 January in the year before a Gregorian leap year, so the
    // fixed date is an inexact fallback.
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 1, startDay: 19, durationDays: 0 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Gondar", lat: 12.6, lon: 37.4667 },
  },
  "enkutatash-ethiopian-new-year": {
    slug: "enkutatash-ethiopian-new-year",
    name: "Enkutatash (Ethiopian New Year)",
    country: "Ethiopia",
    countryCode: "ET",
    when: "11 September",
    blurb: "the Ethiopian New Year, marking the end of the long rains with flowers and song",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 9, startDay: 11, durationDays: 0 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Addis Ababa", lat: 9.03, lon: 38.74 },
  },
  "durban-july": {
    slug: "durban-july",
    name: "Durban July",
    country: "South Africa",
    countryCode: "ZA",
    when: "the first Saturday of July",
    blurb: "South Africa's biggest horse race and fashion event, at Greyville Racecourse in Durban",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 7, weekday: 6, nth: 1, durationDays: 0 } },
    eventType: "SportsEvent",
    primary: { city: "Durban", lat: -29.8587, lon: 31.0218 },
  },
  "cape-town-cycle-tour": {
    slug: "cape-town-cycle-tour",
    name: "Cape Town Cycle Tour",
    country: "South Africa",
    countryCode: "ZA",
    when: "mid-March",
    blurb: "the world's largest timed cycle race, a 109 km loop around the Cape Peninsula",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 3, weekday: 0, nth: 2, durationDays: 0 }, ruleExact: false },
    eventType: "SportsEvent",
    primary: { city: "Cape Town", lat: -33.9249, lon: 18.4241 },
  },
  "marrakesh-marathon": {
    slug: "marrakesh-marathon",
    name: "Marrakesh Marathon",
    country: "Morocco",
    countryCode: "MA",
    when: "late January",
    blurb: "a flat, fast marathon through the ochre streets and palm groves of Marrakesh",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 1, weekday: 0, nth: -1, durationDays: 0 }, ruleExact: false },
    eventType: "SportsEvent",
    primary: { city: "Marrakesh", lat: 31.6295, lon: -7.9811 },
  },
  "sauti-za-busara": {
    slug: "sauti-za-busara",
    name: "Sauti za Busara",
    country: "Tanzania",
    countryCode: "TZ",
    when: "February",
    blurb: "East Africa's leading music festival, in the Old Fort of Stone Town, Zanzibar",
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 2, startDay: 8, durationDays: 3 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Zanzibar", lat: -6.1659, lon: 39.2026 },
  },

  // ══ UNITED STATES ════════════════════════════════════════════════════════════════════
  "mardi-gras-new-orleans": {
    slug: "mardi-gras-new-orleans",
    name: "Mardi Gras in New Orleans",
    country: "United States",
    countryCode: "US",
    when: "the days before Ash Wednesday (Feb/Mar)",
    blurb: "the Carnival parades and balls of New Orleans, peaking on Fat Tuesday",
    // Friday before Fat Tuesday (Easter − 51) through Fat Tuesday itself (Easter − 47).
    schedule: { kind: "annual", rule: { type: "easterOffset", startOffset: -51, endOffset: -47 } },
    eventType: "Festival",
    primary: { city: "New Orleans", lat: 29.9511, lon: -90.0715 },
  },
  "kentucky-derby": {
    slug: "kentucky-derby",
    name: "Kentucky Derby",
    country: "United States",
    countryCode: "US",
    when: "the first Saturday of May",
    blurb: "'the most exciting two minutes in sports' — the Run for the Roses at Churchill Downs",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 5, weekday: 6, nth: 1, durationDays: 0 } },
    eventType: "SportsEvent",
    primary: { city: "Louisville", lat: 38.2542, lon: -85.7594 },
  },
  "boston-marathon": {
    slug: "boston-marathon",
    name: "Boston Marathon",
    country: "United States",
    countryCode: "US",
    when: "Patriots' Day (third Monday of April)",
    blurb: "the world's oldest annual marathon, run on Patriots' Day from Hopkinton to Boston",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 4, weekday: 1, nth: 3, durationDays: 0 } },
    eventType: "SportsEvent",
    primary: { city: "Boston", lat: 42.3601, lon: -71.0589 },
  },
  "indianapolis-500": {
    slug: "indianapolis-500",
    name: "Indianapolis 500",
    country: "United States",
    countryCode: "US",
    when: "the Sunday of Memorial Day weekend (late May)",
    blurb: "'the Greatest Spectacle in Racing' — the Indy 500 at the Indianapolis Motor Speedway",
    // The Sunday before Memorial Day (the last Monday of May): anchor the last Monday, the
    // race day is the day before it.
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 5, weekday: 1, nth: -1, durationDays: 1, anchor: "end" } },
    eventType: "SportsEvent",
    primary: { city: "Indianapolis", lat: 39.7901, lon: -86.2348 },
  },
  "burning-man": {
    slug: "burning-man",
    name: "Burning Man",
    country: "United States",
    countryCode: "US",
    when: "the nine days ending on Labor Day",
    blurb: "the temporary Black Rock City in the Nevada desert, ending on Labor Day",
    // Ends on Labor Day (the first Monday of September); runs the eight days before.
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 9, weekday: 1, nth: 1, durationDays: 8, anchor: "end" } },
    eventType: "Festival",
    primary: { city: "Black Rock City", lat: 40.7864, lon: -119.2065 },
  },
  "macys-thanksgiving-parade": {
    slug: "macys-thanksgiving-parade",
    name: "Macy's Thanksgiving Day Parade",
    country: "United States",
    countryCode: "US",
    when: "Thanksgiving (fourth Thursday of November)",
    blurb: "the giant-balloon parade through Manhattan on Thanksgiving morning",
    schedule: { kind: "annual", rule: { type: "nthWeekday", month: 11, weekday: 4, nth: 4, durationDays: 0 } },
    eventType: "Festival",
    primary: { city: "New York City", lat: 40.758, lon: -73.9855 },
  },
  "rose-parade-pasadena": {
    slug: "rose-parade-pasadena",
    name: "Rose Parade",
    country: "United States",
    countryCode: "US",
    when: "1 January",
    blurb: "the Tournament of Roses flower-float parade in Pasadena on New Year's Day",
    // 1 January, but moved to 2 January whenever the 1st is a Sunday ('Never on Sunday'), so
    // the fixed date is an inexact fallback.
    schedule: { kind: "annual", rule: { type: "fixed", startMonth: 1, startDay: 1, durationDays: 0 }, ruleExact: false },
    eventType: "Festival",
    primary: { city: "Pasadena", lat: 34.1478, lon: -118.1445 },
  },
  "coachella": {
    slug: "coachella",
    name: "Coachella",
    country: "United States",
    countryCode: "US",
    when: "two weekends in April",
    blurb: "the desert music-and-arts festival in Indio, California, across two weekends",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 4, weekday: 5, nth: 2, durationDays: 9 },
      ruleExact: false,
      known: { 2025: ["2025-04-11", "2025-04-20"], 2026: ["2026-04-10", "2026-04-19"] },
    },
    eventType: "Festival",
    primary: { city: "Indio", lat: 33.6803, lon: -116.2377 },
  },
  "sxsw-austin": {
    slug: "sxsw-austin",
    name: "SXSW (South by Southwest)",
    country: "United States",
    countryCode: "US",
    when: "mid-March",
    blurb: "the music, film and tech festival that takes over Austin, Texas each March",
    schedule: {
      kind: "annual",
      rule: { type: "fixed", startMonth: 3, startDay: 7, durationDays: 9 },
      ruleExact: false,
      known: { 2025: ["2025-03-07", "2025-03-15"] },
    },
    eventType: "Festival",
    primary: { city: "Austin", lat: 30.2672, lon: -97.7431 },
  },
  "comic-con-san-diego": {
    slug: "comic-con-san-diego",
    name: "San Diego Comic-Con",
    country: "United States",
    countryCode: "US",
    when: "late July",
    blurb: "the world's biggest pop-culture convention, at the San Diego Convention Center",
    schedule: {
      kind: "annual",
      rule: { type: "nthWeekday", month: 7, weekday: 4, nth: 4, durationDays: 3 },
      ruleExact: false,
      known: { 2025: ["2025-07-24", "2025-07-27"], 2026: ["2026-07-23", "2026-07-26"] },
    },
    eventType: "Festival",
    primary: { city: "San Diego", lat: 32.7157, lon: -117.1611 },
  },
};

export const EVENT_SLUGS = Object.keys(EVENTS);
