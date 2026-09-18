import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Every view that fetches a forecast must hand it the place's real IANA zone.
//
// Without one, the MET Norway fallback (which serves everything whenever Open-Meteo is
// throttled) stamps a longitude-derived `Etc/GMT±N` on the result: no half-hour zones, no DST,
// so the displayed local clock is off by up to 1.5 h. The wiring is easy to forget when a new
// view is added, and nothing fails loudly — the page just quietly shows the wrong time. This
// guard makes that omission a test failure instead.

/** Files that call getForecastDirect / getForecastCached for something the user SEES. */
const CALLERS = [
  "src/components/seo/CityWeather.tsx",
  "src/components/seo/ViewExampleForecast.tsx",
  "src/components/seo/BeachView.tsx",
  "src/components/seo/BestTimeView.tsx",
  // Per-place forecast fetching moved out of the route files and into these view components.
  "src/components/seo/AirportWeatherView.tsx",
  "src/components/seo/FaqCityView.tsx",
  "src/components/seo/OutdoorWeatherView.tsx",
  "src/components/seo/LongRangeCityView.tsx",
  // The event detail page's data fetching moved into the module both its routes share.
  "src/lib/seo/event-page.tsx",
  // Die beiden /hourly-weather-Routen stehen hier NICHT mehr: mit dem London-Beispiel
  // (v1.25.30) ist ihr einziger getForecastDirect-Aufruf weggefallen. Der Waechter hat das
  // gemeldet statt es zu uebersehen — "no longer calls getForecast* — remove it from CALLERS"
  // —, und genau dafuer steht seine erste Zusicherung da.
  "src/app/(en)/weather/[...slug]/page.tsx",
  "src/app/(intl)/[lang]/weather/[...slug]/page.tsx",
  "src/lib/event-weather-server.ts",
  "src/lib/oktoberfest-server.ts",
  "src/app/api/push/send/route.ts",
  // Both verified wired when added here: Pollen passes the DB place's city.timezone straight
  // through, and home-anchor resolves the anchor's zone via timezoneForCoords before fetching.
  "src/components/seo/Pollen.tsx",
  "src/lib/home-anchor.ts",
  // The embeddable widget (v1.26.94) passes the resolved place's city.timezone.
  "src/app/embed/weather/route.ts",
  // 18.09.2026: die Live-Reihe des Flughafen-Hubs und der Ortsblock der Hubs /pollen und
  // /air-quality. Beide loesen die Zone ueber timezoneForCoords auf, bevor sie holen.
  "src/lib/seo/airport-tiles.ts",
  "src/lib/seo/hub-place-block.ts",
];

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

/** Every call to `name(...)` in `src`, arguments included — balanced-paren matched, so a
 *  nested call like AbortSignal.timeout(...) does not truncate the argument list. */
function callsOf(src: string, re: RegExp): string[] {
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    // Walk to the matching ")" so nested calls (await timezoneForCoords(...)) stay intact.
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < src.length && depth > 0; i++) {
      if (src[i] === "(") depth++;
      else if (src[i] === ")") depth--;
    }
    out.push(src.slice(m.index, i));
  }
  return out;
}

const forecastCalls = (src: string) => callsOf(src, /getForecast(?:Direct|Cached)\s*\(/g);
const metnoCalls = (src: string) => callsOf(src, /fetchMetNoForecast\s*\(/g);

/** Split a captured call's arguments on TOP-LEVEL commas (ignoring nested parens). */
function topLevelArgs(call: string): string[] {
  const inner = call.slice(call.indexOf("(") + 1, call.lastIndexOf(")"));
  const args: string[] = [];
  let depth = 0, cur = "";
  for (const ch of inner) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) { args.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

/**
 * A call carries a zone if it passes a `.timezone` field, resolves one inline from coordinates,
 * or passes a local variable that the same file assigned from timezoneForCoords — resolving the
 * zone once and threading the variable through is the preferred shape, not a gap.
 */
function hasZone(call: string, src: string): boolean {
  if (/\.timezone\b/.test(call) || /timezoneForCoords\s*\(/.test(call)) return true;
  const last = topLevelArgs(call).at(-1) ?? "";
  if (!/^[A-Za-z_$][\w$]*$/.test(last)) return false;
  return new RegExp(`\\b(?:const|let|var)\\s+${last}\\s*=\\s*await\\s+timezoneForCoords\\s*\\(`).test(src);
}

describe("forecast calls carry the place's real time zone", () => {
  it.each(CALLERS)("%s", (rel) => {
    const src = read(rel);
    const calls = forecastCalls(src);
    expect(calls.length, `${rel} no longer calls getForecast* — remove it from CALLERS`).toBeGreaterThan(0);
    const missing = calls.filter((c) => !hasZone(c, src)).map((c) => c.replace(/\s+/g, " ").slice(0, 110));
    expect(missing, `${rel} would inherit the longitude-guessed Etc/GMT±N zone`).toEqual([]);
  });

  // The zone must reach the MAPPER, not just the result. met.no returns absolute instants and
  // buckets them into daily min/max BY LOCAL DAY; given no zone it falls back to a
  // longitude-derived solar offset. That is not cosmetic: Kiritimati is UTC+14 but sits at
  // longitude -157°, and Tonga is UTC+13 at -175°, so the guessed offset put their daily
  // buckets a FULL DAY behind the real local date. Relabelling forecast.timezone afterwards
  // cannot repair buckets that were already built wrong.
  it.each([
    "src/lib/forecast-server.ts",
    "src/app/api/forecast/route.ts",
    "src/app/api/brief/route.ts",
  ])("%s passes the zone into fetchMetNoForecast", (rel) => {
    const src = read(rel);
    const calls = metnoCalls(src);
    expect(calls.length, `${rel} no longer calls fetchMetNoForecast`).toBeGreaterThan(0);
    // 4 arguments = lat, lon, signal, tz. Without the 4th the mapper guesses from longitude.
    const missing = calls.filter((c) => topLevelArgs(c).length < 4);
    expect(missing, `${rel} lets the mapper guess the day boundary from longitude`).toEqual([]);
  });

  it("the declared caller list is exhaustive (a new view can't slip past this guard)", () => {
    // Re-derive the callers from the exported helper signatures' usage across src, so adding a
    // view that fetches a forecast without updating CALLERS fails here rather than silently.
    const out = execSync(
      'git grep -l -E "getForecast(Direct|Cached)\\(" -- "src/**/*.ts" "src/**/*.tsx"',
      { cwd: process.cwd(), encoding: "utf8" },
    );
    const found = out
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      // Definitions and tests are not call sites we need to wire.
      .filter((f) => !/\.test\.tsx?$/.test(f))
      .filter((f) => !["src/lib/forecast-server.ts", "src/lib/seo/air-cached.ts"].includes(f));
    const undeclared = found.filter((f) => !CALLERS.includes(f));
    expect(undeclared, "new forecast call site — wire its time zone, then add it to CALLERS").toEqual([]);
  });
});
