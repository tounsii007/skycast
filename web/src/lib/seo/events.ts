// Curated events for /event-weather/<event>. Each has a primary location (and, for
// multi-city events, a host list) so the page can show live weather where the event
// happens, framed by when it runs.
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
  when: string;
  blurb: string;
  /** Calendar months the event spans (1-12). Drives the "typical weather during the
   *  event" climatology, since most events fall outside the 16-day live forecast. */
  months: number[];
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
    months: [9, 10],
    blurb: "the world's largest Volksfest, held each year on Munich's Theresienwiese",
    primary: { city: "Munich", lat: 48.131, lon: 11.549 },
  },
  "formula-1-monaco": {
    slug: "formula-1-monaco",
    name: "Formula 1 Monaco Grand Prix",
    country: "Monaco",
    countryCode: "MC",
    when: "late May",
    months: [5],
    blurb: "the most prestigious race on the Formula 1 calendar, run through the streets of Monte Carlo",
    primary: { city: "Monaco", lat: 43.738, lon: 7.424 },
  },
  "world-cup": {
    slug: "world-cup",
    name: "FIFA World Cup 2026",
    country: "USA, Canada & Mexico",
    countryCode: "US",
    when: "June to July 2026",
    months: [6, 7],
    blurb: "the FIFA World Cup, co-hosted across North America",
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
