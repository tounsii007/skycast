// Oktoberfest — Munich's Volksfest gets a dedicated, data-rich event page (richer than
// the generic EventView): the exact edition dates, the Theresienwiese venue, a per-day
// weather card for every single day of the fest, and Bavarian facts. Everything here is
// PURE data / date maths (no server imports) so it can be used from both the server page
// and the client view.
//
// The edition dates are COMPUTED from the official rule, so the page stays correct year
// over year without a manual edit: the fest opens on the first Saturday after 15 September
// and closes on the first Sunday in October — extended to 3 October (German Unity Day)
// when that first Sunday would fall on 1 or 2 October.

export interface OktoberfestEdition {
  year: number;
  /** ISO date (YYYY-MM-DD) of the opening Saturday. */
  start: string;
  /** ISO date of the closing Sunday (or 3 October when extended). */
  end: string;
  /** Every ISO date from start to end inclusive — one per fest day (usually 16–18). */
  dates: string[];
}

const isoDate = (d: Date): string => d.toISOString().slice(0, 10);

/**
 * Compute the Oktoberfest edition for a calendar year from the official schedule rule.
 * Opening = first Saturday strictly after 15 September; closing = first Sunday in October,
 * extended to 3 October when that Sunday is the 1st or 2nd (so it always includes German
 * Unity Day). Verified against recent editions (2025 = 20 Sep–5 Oct, 2026 = 19 Sep–4 Oct).
 */
export function oktoberfestEdition(year: number): OktoberfestEdition {
  // Opening: first Saturday on/after 16 September (i.e. strictly after the 15th).
  const start = new Date(Date.UTC(year, 8, 16));
  while (start.getUTCDay() !== 6) start.setUTCDate(start.getUTCDate() + 1);

  // Closing: first Sunday in October…
  const end = new Date(Date.UTC(year, 9, 1));
  while (end.getUTCDay() !== 0) end.setUTCDate(end.getUTCDate() + 1);
  // …extended to 3 October (German Unity Day) when the first Sunday is the 1st or 2nd.
  if (end.getUTCMonth() === 9 && end.getUTCDate() <= 2) end.setUTCDate(3);

  const dates: string[] = [];
  for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    dates.push(isoDate(new Date(d)));
  }
  return { year, start: isoDate(start), end: isoDate(end), dates };
}

/**
 * The edition to show: this calendar year's fest while it is still upcoming or running,
 * otherwise next year's — so the page always points at the next celebration, never a
 * finished one. `today` is injectable for tests.
 */
export function currentEdition(today: Date = new Date()): OktoberfestEdition {
  const y = today.getUTCFullYear();
  const thisYear = oktoberfestEdition(y);
  return isoDate(today) <= thisYear.end ? thisYear : oktoberfestEdition(y + 1);
}

/** The Theresienwiese — the fixed 42-hectare fairground where the fest is held. */
export const THERESIENWIESE = {
  name: "Theresienwiese",
  city: "Munich",
  country: "Germany",
  countryCode: "DE",
  lat: 48.1315,
  lon: 11.5496,
  /** Postal address, for the venue card + PostalAddress JSON-LD. */
  street: "Theresienwiese",
  postalCode: "80336",
  /** Munich is on Central European (Summer) Time during the fest. */
  timeZone: "Europe/Berlin",
} as const;

/**
 * Structured, language-neutral facts about the fest (numbers + times). Prose labels live
 * in i18n (okt.* keys); these are the values interpolated into them, so a single edit here
 * updates every localized string.
 */
export const OKTOBERFEST_FACTS = {
  /** First held in 1810 (the wedding of Crown Prince Ludwig and Princess Therese). */
  firstHeld: 1810,
  /** Roughly six million visitors a year. */
  visitorsMillions: 6,
  /** Fairground area, hectares. */
  areaHectares: 42,
  /** Big beer tents (plus ~20 smaller ones). */
  bigTents: 14,
  /** Beer is served by the litre — the Maß. */
  litresPerStein: 1,
  /** The mayor taps the first keg — "O'zapft is!" — at 12:00 on the opening Saturday. */
  tappingHour: 12,
  /** Typical tent hours: 10:00–23:30 on weekdays (09:00 opening on weekends/holidays). */
  tentOpenWeekday: "10:00",
  tentCloseWeekday: "23:30",
  tentOpenWeekend: "09:00",
} as const;

/** Canonical path for the fest page (kept stable for SEO — do not change). */
export const OKTOBERFEST_PATH = "/event-weather/oktoberfest";

/** One fest day, either a live forecast or the climatological "typical" reading. Lives in
 *  this pure module so the client view can `import type` it without pulling server code. */
export interface FestDay {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /** Where the numbers come from — drives the "forecast vs typical" badge in the UI. */
  source: "forecast" | "climate";
  tempMax: number | null;
  tempMin: number | null;
  /** Rainfall, mm (climate: mean across years; forecast: expected sum). */
  rainMm: number | null;
  /** Rain likelihood, % (climate: share of years with a wet day; forecast: precip prob). */
  rainProb: number | null;
  /** Max sustained wind, km/h. */
  windMax: number | null;
  /** Peak gust, km/h. */
  windGustMax: number | null;
  /** Dominant wind direction, ° (climate only). */
  windDir: number | null;
  /** Mean cloud cover, % (climate only — no daily cloud aggregate in the live forecast). */
  cloudCover: number | null;
  /** Typical daily sunshine, hours (climate only). */
  sunshineHours: number | null;
  /** Representative WMO weather code (climate: modal; forecast: that day's code). */
  weatherCode: number | null;
  /** Hour-by-hour breakdown — ONLY present for live (forecast) days within the 15-day
   *  window; undefined for climatological days (no hourly climate product). */
  hours?: FestHour[];
}

/** One hour of a live fest day (the expandable detail's hourly strip). */
export interface FestHour {
  /** ISO local hour, e.g. "2026-09-19T14:00". */
  t: string;
  temp: number;
  precipProb: number;
  weatherCode: number;
}
