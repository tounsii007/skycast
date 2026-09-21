// Shared E2E foundation (ADR-0006): journeys run DETERMINISTIC by default.
//
// Two seams make that possible without touching app code:
//  1. seedApp() pre-loads localStorage before any page script runs — a saved
//     place short-circuits the IP→device geolocation chain, a saved locale
//     pins the language, a consent choice keeps the GDPR banner out of the
//     click path, and the install-prompt dismissal stays quiet.
//  2. mockWeatherApis() intercepts the app's own same-origin /api/* proxy
//     layer (the seam ADR-0002 created) with Open-Meteo-shaped fixtures built
//     from the SAME field lists the real routes request
//     (src/lib/open-meteo-fields.ts) — so live upstream rate limits can never
//     flake a journey, and a field-list change breaks the fixture loudly.
//
// Specs assert structural, locale-independent signals (URL, roles, dir,
// storage) — never copy — per ADR-0006.

import { expect, type Page } from "@playwright/test";
import { BASE_URL } from "../playwright.config";
import {
  FORECAST_CURRENT_VARS,
  FORECAST_HOURLY_VARS,
  FORECAST_DAILY_VARS,
  AIR_CURRENT_VARS,
  BRIEF_CURRENT_VARS,
  BRIEF_DAILY_VARS,
} from "../src/lib/open-meteo-fields";

/** A stable, real-world place: Berlin. Matches the GeoPlace interface. */
export const BERLIN = {
  id: 2950159,
  name: "Berlin",
  latitude: 52.52,
  longitude: 13.405,
  country: "Germany",
  countryCode: "DE",
  admin1: "Berlin",
  timezone: "Europe/Berlin",
  population: 3426354,
};

export type SeedOptions = {
  /** Saved place (skips IP + device geolocation entirely). Default BERLIN. */
  place?: typeof BERLIN | null;
  /** UI language code, e.g. "en", "de", "ar". Default "en". */
  locale?: string;
  units?: "metric" | "imperial";
  theme?: "dark" | "light" | "system";
  /** A stored choice keeps the GDPR banner from rendering over the UI
   *  ("essential" = consent given for essentials only). */
  consent?: "all" | "essential";
};

/** Pre-hydration storage seed — MUST be called before page.goto(). */
export async function seedApp(page: Page, opts: SeedOptions = {}): Promise<void> {
  const {
    place = BERLIN,
    locale = "en",
    units = "metric",
    theme,
    consent = "essential",
  } = opts;
  // The locale cookie must exist before the FIRST document request — the
  // server routes "/" by cookie, else by Accept-Language (Playwright: en-US,
  // which lands on the en-US landing, not the seeded-locale dashboard).
  await page.context().addCookies([
    { name: "weathervio.locale", value: locale, url: BASE_URL },
  ]);
  await page.addInitScript(
    (seed) => {
      try {
        // Init scripts re-run on EVERY navigation (incl. reload) — seed only
        // once per context, or a reload would wipe the mutations a journey
        // just made (toggled units/theme would silently reset).
        if (window.localStorage.getItem("weathervio.e2e-seeded")) return;
        window.localStorage.setItem("weathervio.e2e-seeded", "1");
        if (seed.place) window.localStorage.setItem("weathervio.place", JSON.stringify(seed.place));
        window.localStorage.setItem("weathervio.locale", seed.locale);
        // The server-side locale routing reads the cookie mirror (the client
        // writes both on change) — seed it too or the first navigation
        // redirects by Accept-Language (Playwright default: en-US).
        document.cookie = `weathervio.locale=${seed.locale}; path=/; samesite=lax`;
        window.localStorage.setItem("weathervio.units", seed.units);
        window.localStorage.setItem("weathervio-consent", seed.consent);
        window.localStorage.setItem("weathervio.install.dismissed", "1");
        if (seed.theme) window.localStorage.setItem("weathervio.theme", seed.theme);
      } catch {
        // storage unavailable — the app has its own fallbacks
      }
    },
    { place, locale, units, theme, consent },
  );
}

// ---------------------------------------------------------------------------
// Open-Meteo-shaped fixtures, generated from the canonical field lists.
// Values are simple deterministic curves (sine-ish day cycle) — realistic
// enough for gauges/charts to render, stable enough to never flake.
// ---------------------------------------------------------------------------

const HOURS = 48;
const DAYS = 16;

/** ISO local-hour stamps bracketing "now" (start: 2h ago) — the dashboard's
 *  current-hour lookup must always find a match. */
function hourlyTimes(): string[] {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() - 2);
  return Array.from({ length: HOURS }, (_, i) => {
    const d = new Date(start.getTime() + i * 3_600_000);
    // Open-Meteo local-time format: YYYY-MM-DDTHH:00
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:00`;
  });
}

function dailyTimes(): string[] {
  const start = new Date();
  return Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(start.getTime() + i * 86_400_000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
}

/** Deterministic per-variable value curves (index-seeded, bounded). */
function hourlyValue(varName: string, i: number): number {
  const wave = Math.sin((i / 24) * Math.PI * 2);
  switch (varName) {
    case "temperature_2m": return Math.round((18 + 6 * wave) * 10) / 10;
    case "apparent_temperature": return Math.round((17 + 6 * wave) * 10) / 10;
    case "weather_code": return i % 7 === 0 ? 61 : i % 3 === 0 ? 2 : 1;
    case "precipitation_probability": return (i * 7) % 60;
    case "precipitation": return i % 7 === 0 ? 0.4 : 0;
    case "is_day": return i % 24 >= 6 && i % 24 < 21 ? 1 : 0;
    case "wind_speed_10m": return 8 + (i % 9);
    case "wind_gusts_10m": return 16 + (i % 12);
    case "uv_index": return Math.max(0, Math.round(5 * wave * 10) / 10);
    case "visibility": return 24_000;
    case "relative_humidity_2m": return 55 + (i % 20);
    case "cloud_cover": return (i * 11) % 90;
    default: return 0;
  }
}

function dailyValue(varName: string, i: number, dates: string[]): number | string {
  switch (varName) {
    case "weather_code": return i % 5 === 0 ? 61 : i % 2 === 0 ? 2 : 1;
    case "temperature_2m_max": return 22 + (i % 5);
    case "temperature_2m_min": return 12 + (i % 4);
    case "sunrise": return `${dates[i]}T05:0${i % 10}`;
    case "sunset": return `${dates[i]}T21:0${i % 10}`;
    case "uv_index_max": return 4 + (i % 4);
    case "precipitation_probability_max": return (i * 13) % 80;
    case "precipitation_sum": return i % 5 === 0 ? 2.4 : 0;
    case "wind_speed_10m_max": return 14 + (i % 8);
    case "wind_gusts_10m_max": return 26 + (i % 10);
    default: return 0;
  }
}

/** /api/forecast payload — exactly the shape the proxy passes through. */
export function forecastFixture(lat = BERLIN.latitude, lon = BERLIN.longitude) {
  const hTimes = hourlyTimes();
  const dTimes = dailyTimes();
  const current: Record<string, number> = {};
  for (const v of FORECAST_CURRENT_VARS.split(",")) {
    current[v] =
      v === "temperature_2m" ? 21.4 :
      v === "relative_humidity_2m" ? 58 :
      v === "apparent_temperature" ? 20.9 :
      v === "is_day" ? 1 :
      v === "precipitation" ? 0 :
      v === "weather_code" ? 2 :
      v === "cloud_cover" ? 40 :
      v === "pressure_msl" ? 1016 :
      v === "wind_speed_10m" ? 11 :
      v === "wind_direction_10m" ? 230 :
      v === "wind_gusts_10m" ? 22 : 0;
  }
  const hourly: Record<string, unknown[]> = { time: hTimes };
  for (const v of FORECAST_HOURLY_VARS.split(",")) {
    hourly[v] = hTimes.map((_, i) => hourlyValue(v, i));
  }
  const daily: Record<string, unknown[]> = { time: dTimes };
  for (const v of FORECAST_DAILY_VARS.split(",")) {
    daily[v] = dTimes.map((_, i) => dailyValue(v, i, dTimes));
  }
  return {
    latitude: lat,
    longitude: lon,
    timezone: BERLIN.timezone,
    utc_offset_seconds: 7200,
    current_units: { temperature_2m: "°C" },
    // `time` GEHÖRT IN `current`, und zwar auf die dritte Stundenmarke: hourlyTimes()
    // beginnt zwei Stunden VOR jetzt, `hTimes[2]` ist also die laufende Stunde.
    //
    // Ohne dieses Feld war die Fixture stumm kaputt. Open-Meteo liefert es immer; die
    // Fixture baute `current` aus FORECAST_CURRENT_VARS, und die Liste enthält nur
    // Messgrößen. mapRawForecast macht daraus `String(undefined)`, und jede Stelle, die
    // gegen „jetzt" filtert, rechnet danach mit NaN. Sichtbare Folge: die Stündliche
    // Vorhersage der Übersicht rendert in JEDEM E2E-Lauf gar nicht — ihr Filter
    // (`time >= now - 1h`) ist mit NaN immer falsch. Gemessen am 21.09.2026, als ein neuer
    // Überlauf-Wächter grün blieb, obwohl der Fehler live sichtbar war.
    current: { ...current, time: hTimes[2], interval: 900 },
    hourly_units: { temperature_2m: "°C" },
    hourly,
    daily_units: { temperature_2m_max: "°C" },
    daily,
  };
}

/** /api/air payload — Open-Meteo air-quality `current` block. */
export function airFixture() {
  const current: Record<string, number> = {};
  for (const v of AIR_CURRENT_VARS.split(",")) {
    current[v] =
      v === "us_aqi" ? 42 :
      v === "pm2_5" ? 8.1 :
      v === "pm10" ? 14.2 :
      v === "ozone" ? 61 :
      v === "grass_pollen" ? 12 : 1;
  }
  return { latitude: BERLIN.latitude, longitude: BERLIN.longitude, current };
}

/** One Open-Meteo brief (current + 1-day daily), the /api/brief(s) unit. */
export function briefFixture(lat: number, lon: number, i = 0) {
  const current: Record<string, number> = {};
  for (const v of BRIEF_CURRENT_VARS.split(",")) {
    current[v] =
      v === "temperature_2m" ? 18 + (i % 12) :
      v === "apparent_temperature" ? 17 + (i % 12) :
      v === "weather_code" ? (i % 4 === 0 ? 61 : i % 2 === 0 ? 2 : 1) :
      v === "is_day" ? 1 :
      v === "wind_speed_10m" ? 9 + (i % 7) :
      v === "relative_humidity_2m" ? 50 + (i % 25) :
      v === "cloud_cover" ? (i * 17) % 90 : 0;
  }
  const today = dailyTimes()[0];
  const daily: Record<string, unknown[]> = { time: [today] };
  for (const v of BRIEF_DAILY_VARS.split(",")) {
    daily[v] = [
      v === "uv_index_max" ? 3 + (i % 5) :
      v === "precipitation_probability_max" ? (i * 13) % 70 :
      v === "temperature_2m_max" ? 21 + (i % 8) :
      v === "temperature_2m_min" ? 11 + (i % 6) : 0,
    ];
  }
  return { latitude: lat, longitude: lon, timezone: BERLIN.timezone, current, daily };
}

/** Intercept the same-origin weather proxies with the fixtures above. Routes
 *  registered here answer BEFORE the dev server, so no upstream is hit. */
export async function mockWeatherApis(page: Page): Promise<void> {
  await page.route("**/api/forecast**", (route) =>
    route.fulfill({ json: forecastFixture() }),
  );
  await page.route("**/api/air**", (route) => route.fulfill({ json: airFixture() }));
  await page.route("**/api/warnings**", (route) => route.fulfill({ json: { warnings: [] } }));
  await page.route("**/api/severe**", (route) => route.fulfill({ json: { warnings: [] } }));
  // Location auto-detect OVERRIDES the saved place on load by design (IP →
  // device geolocation). Unmocked, the live IP lookup replaces the seeded
  // Berlin with the caller's real city at a random moment — the single
  // biggest flake source. Pin both geo endpoints to the seed city.
  await page.route("**/api/location**", (route) => route.fulfill({ json: BERLIN }));
  await page.route("**/api/revgeo**", (route) => route.fulfill({ json: BERLIN }));
  // Batched travel briefs (POST {lats, lons}) — Open-Meteo returns one entry
  // per coordinate; mirror the requested count so ranking code sees a full set.
  await page.route("**/api/briefs**", (route) => {
    let lats: number[] = [];
    let lons: number[] = [];
    try {
      const body = route.request().postDataJSON() as { lats?: number[]; lons?: number[] };
      lats = body?.lats ?? [];
      lons = body?.lons ?? [];
    } catch {
      // GET/malformed → single default entry below
    }
    const n = Math.max(1, Math.min(lats.length || 1, 400));
    const arr = Array.from({ length: n }, (_, i) =>
      briefFixture(lats[i] ?? BERLIN.latitude, lons[i] ?? BERLIN.longitude, i),
    );
    return route.fulfill({ json: arr });
  });
  await page.route("**/api/brief?**", (route) =>
    route.fulfill({ json: briefFixture(BERLIN.latitude, BERLIN.longitude) }),
  );
}

/** Every page must render without Next's error overlay / error boundary.
 *  (In dev, <nextjs-portal> exists even when healthy — assert on the error
 *  DIALOG, not the portal element.) */
export async function expectNoErrorOverlay(page: Page): Promise<void> {
  await expect(page.locator("text=Application error")).toHaveCount(0);
  await expect(page.locator("[data-nextjs-dialog], [data-nextjs-dialog-overlay]")).toHaveCount(0);
}
