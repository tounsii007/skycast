import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The forecast horizon the site PROMISES must be the one it FETCHES.
 *
 * It was not, from v1.9.17 until 30.08.2026. Both fetchers asked Open-Meteo for
 * `forecast_days=15` while 181 strings across 34 languages — every city-page `<title>`, every
 * meta description, the section heading, the FAQ answers — said "16-day forecast". The pages
 * rendered 15 rows under a 16-day heading, and the wrong number sat in the indexed title of
 * roughly a million URLs. Nothing failed, because nothing compared the two.
 *
 * Three properties are pinned here, and the second is the one that was missing:
 *
 *   1. The SSR/SEO fetcher and the client proxy ask for the SAME horizon. They are separate
 *      files, and a change to one is easy to forget — that would show a visitor a different
 *      number of days than the crawler saw.
 *   2. The English copy states that horizon. The other 33 languages follow the English source
 *      strings through the same tables, so pinning English pins the claim.
 *   3. The horizon is inside Open-Meteo's documented range (`forecast_days`, integer 0–16).
 *      Asking for 17 does not fail loudly at build time; it fails at request time, on every
 *      forecast page at once.
 *
 * Short windows elsewhere (a 3-day brief, a 5-day beach outlook, a 7-day hub) are deliberate
 * and are not read here — only the strings that name the MAIN forecast.
 */

const root = (p: string) => resolve(process.cwd(), p);
const read = (p: string) => readFileSync(root(p), "utf8");

/** The single `forecast_days=N` in a fetcher that requests the full forecast. */
function horizonOf(path: string): number {
  const src = read(path);
  const hits = [...src.matchAll(/forecast_days=(\d+)/g)].map((m) => Number(m[1]));
  // Both files also build short-window queries (briefs, marine, snow). The FULL forecast is the
  // widest of them — and the one the copy talks about.
  expect(hits.length, `${path} has no forecast_days at all`).toBeGreaterThan(0);
  return Math.max(...hits);
}

const SSR = "src/lib/forecast-server.ts";
const CLIENT = "src/app/api/forecast/route.ts";

describe("the forecast horizon is one number, everywhere", () => {
  const ssr = horizonOf(SSR);
  const client = horizonOf(CLIENT);

  it("the SSR fetcher and the client proxy request the same number of days", () => {
    expect(client, `${SSR} asks for ${ssr}, ${CLIENT} for ${client}`).toBe(ssr);
  });

  it("stays inside Open-Meteo's documented range for forecast_days", () => {
    // https://open-meteo.com/en/docs — "forecast_days | Integer (0-16)".
    expect(ssr).toBeGreaterThanOrEqual(1);
    expect(ssr).toBeLessThanOrEqual(16);
  });

  // Each entry: the file, and a regex whose first capture group is the number the copy claims.
  const CLAIMS: Array<[string, RegExp, string]> = [
    ["src/lib/i18n-strings.ts", /"sec\.fifteenDay":\s*"(\d+)-day forecast"/, "the dashboard section heading"],
    ["src/lib/seo/i18n-seo.ts", /forecast16:\s*"(\d+)-Day Forecast"/, "the city-page section label"],
    ["src/lib/seo/i18n-seo.ts", /metaTitle:\s*\(c\) =>[^\n]*?(\d+)-Day Forecast/, "the city-page <title>"],
    ["src/lib/seo/i18n-seo.ts", /the hourly and (\d+)-day forecast/, "the city-page meta description"],
    ["src/lib/seo/i18n-seo-pages.ts", /"home\.metaTitle":\s*"[^"]*?(\d+)-Day Forecast/, "the homepage <title>"],
    ["src/lib/seo/i18n-seo-pages.ts", /"home\.metaDesc":\s*"[^"]*?hourly and (\d+)-day forecast/, "the homepage description"],
    ["src/app/(en)/page.tsx", /HOME_TITLE = "[^"]*?(\d+)-Day Forecast/, "the English homepage title literal"],
  ];

  it.each(CLAIMS)("%s: %s states the fetched horizon", (path, re, what) => {
    const m = read(path).match(re);
    expect(m, `${what}: pattern ${re} found nothing in ${path} — did the string get reworded?`).not.toBeNull();
    expect(
      Number(m![1]),
      `${what} promises ${m![1]} days, but ${SSR} fetches ${ssr}`,
    ).toBe(ssr);
  });

  it("no shipped English string still advertises the old 15-day horizon", () => {
    // Comments may quote the old title as history; values may not.
    const files = [
      "src/lib/i18n-strings.ts",
      "src/lib/i18n-extra.ts",
      "src/lib/seo/i18n-seo.ts",
      "src/lib/seo/i18n-seo-pages.ts",
      "src/lib/seo/home-locales.ts",
      "src/lib/seo/best-time-i18n.ts",
    ];
    const offenders: string[] = [];
    for (const f of files) {
      read(f)
        .split("\n")
        .forEach((line, i) => {
          const isComment = /^\s*(\/\/|\*|\/\*)/.test(line);
          if (!isComment && /15[- ]day forecast/i.test(line)) offenders.push(`${f}:${i + 1}`);
        });
    }
    expect(offenders).toEqual([]);
  });
});
