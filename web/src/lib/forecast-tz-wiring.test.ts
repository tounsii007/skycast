import { describe, it, expect } from "vitest";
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
  "src/components/seo/BeachView.tsx",
  "src/components/seo/BestTimeView.tsx",
  "src/app/airport-weather/[iata]/page.tsx",
  "src/app/faq/[...slug]/page.tsx",
  "src/app/outdoor-weather/[...slug]/page.tsx",
  "src/app/event-weather/[slug]/page.tsx",
  "src/app/hourly-weather/page.tsx",
  "src/app/[lang]/hourly-weather/page.tsx",
  "src/app/weather/[...slug]/page.tsx",
  "src/app/[lang]/weather/[...slug]/page.tsx",
  "src/lib/event-weather-server.ts",
  "src/lib/oktoberfest-server.ts",
  "src/app/api/push/send/route.ts",
];

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

/** Every `getForecastDirect(...)` / `getForecastCached(...)` call in `src`, arguments included. */
function forecastCalls(src: string): string[] {
  const out: string[] = [];
  const re = /getForecast(?:Direct|Cached)\s*\(/g;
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

/** A call carries a zone if it passes a `.timezone` field or resolves one from coordinates. */
const hasZone = (call: string) => /\.timezone\b/.test(call) || /timezoneForCoords\s*\(/.test(call);

describe("forecast calls carry the place's real time zone", () => {
  it.each(CALLERS)("%s", (rel) => {
    const calls = forecastCalls(read(rel));
    expect(calls.length, `${rel} no longer calls getForecast* — remove it from CALLERS`).toBeGreaterThan(0);
    const missing = calls.filter((c) => !hasZone(c)).map((c) => c.replace(/\s+/g, " ").slice(0, 110));
    expect(missing, `${rel} would inherit the longitude-guessed Etc/GMT±N zone`).toEqual([]);
  });

  it("the declared caller list is exhaustive (a new view can't slip past this guard)", () => {
    // Re-derive the callers from the exported helper signatures' usage across src, so adding a
    // view that fetches a forecast without updating CALLERS fails here rather than silently.
    const { execSync } = require("node:child_process") as typeof import("node:child_process");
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
