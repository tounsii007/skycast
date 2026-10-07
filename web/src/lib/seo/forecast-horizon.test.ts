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
 * Five properties are pinned here:
 *
 *   1. The SSR/SEO fetcher and the client proxy ask for the SAME horizon. They are separate
 *      files, and a change to one is easy to forget — that would show a visitor a different
 *      number of days than the crawler saw.
 *   2. The English copy states that horizon.
 *   3. NO LOCALIZED value still carries the old number. This one exists because the English
 *      check alone is not enough, and that is not hypothetical: the sweep that raised 15 to 16
 *      matched on day-WORDS, and its list was missing "daagse", "dnevna", "zile", "dies",
 *      "dygns", "vrk", "daga" and Chinese 天, while its Persian entry was a Cyrillic look-alike
 *      ("роз" instead of "روز"). Ten locales kept shipping 15; English passed, so nothing failed.
 *      Digits are language-independent — so this reads the NUMBER, not the word.
 *   4. The horizon is inside Open-Meteo's documented range (`forecast_days`, integer 0–16).
 *      Asking for 17 does not fail at build time; it fails at request time, on every forecast
 *      page at once.
 *   5. The section that the `forecast16` heading names renders THE FETCHED DAYS, unsliced. The
 *      heading's number is only right or wrong relative to the rows beneath it, and that was
 *      read off the wrong place once — a `slice(0, 14)` belonging to other sections — which
 *      put the Spanish heading, title, description and FAQ on 14 above a sixteen-row grid.
 *
 * Short windows elsewhere (a 3-day brief, a 5-day beach outlook, a 7-day hub) are deliberate and
 * are not read here — only the keys that name the MAIN forecast.
 */

const root = (p: string) => resolve(process.cwd(), p);
const read = (p: string) => readFileSync(root(p), "utf8");

/** The widest `forecast_days=N` in a file — the full forecast, not its short-window siblings. */
function horizonOf(path: string): number {
  const hits = [...read(path).matchAll(/forecast_days=(\d+)/g)].map((m) => Number(m[1]));
  expect(hits.length, `${path} has no forecast_days at all`).toBeGreaterThan(0);
  return Math.max(...hits);
}

const SSR = "src/lib/forecast-server.ts";
const CLIENT = "src/app/api/forecast/route.ts";

/** The keys whose VALUE states the main forecast horizon, in every language. */
const HORIZON_KEYS = ["home.metaTitle", "home.metaDesc", "home.intro", "sourceNote", "sec.fifteenDay", "okt.gridNote"];
const LOCALE_FILES = [
  "src/lib/seo/home-locales.ts",
  "src/lib/seo/i18n-seo-pages.ts",
  "src/lib/seo/best-time-locales.ts",
  "src/lib/seo/best-time-i18n.ts",
  "src/lib/i18n-strings.ts",
  "src/lib/i18n-extra.ts",
  "src/lib/i18n-locales/ja.ts",
  "src/lib/i18n-locales/ko.ts",
  "src/lib/i18n-locales/vi.ts",
  "src/lib/i18n-locales/zh.ts",
];

/** `15` as a number of its own — never the tail of 2015 or the head of 150. */
const STALE_15 = /(?<!\d)15(?!\d)/;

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

  it("the section the forecast16 heading names renders the FETCHED days, unsliced", () => {
    // The fifth property, and it exists because the absence of it cost a live string.
    //
    // `forecast16` labels one section, and the only question that makes its number right or
    // wrong is how many rows that section renders. On 07.10.2026 that was read off a comment
    // on `days14 = forecastDays.slice(0, 14)` instead — a slice that feeds OTHER sections
    // (the charts, "warmest/coolest day", `hist.dailyBreakdown`), each under its own heading.
    // The conclusion "the page shows 14 days" followed, and the Spanish heading, title,
    // description and FAQ answer went to 14 above a sixteen-row grid (v1.38.61).
    //
    // So this pins the grid to the fetch at the only place where it is decided: the array
    // handed to the component inside that section. A future slice there has to come past this
    // line, and a heading number can be checked against something machine-read.
    const src = read("src/components/seo/CityWeather.tsx");
    const start = src.indexOf('aria-labelledby="city-weather-forecast16"');
    expect(start, "the forecast16 section lost its aria-labelledby — was it restructured?").toBeGreaterThan(-1);
    const section = src.slice(start, src.indexOf("</section>", start));

    const call = section.match(/<CityForecastDays\s+days=\{([A-Za-z0-9_]+)\}/);
    expect(call, `no CityForecastDays in the forecast16 section:\n${section.slice(0, 200)}`).not.toBeNull();
    // `forecastDays` is the full mapped daily payload; anything else is a narrower window and
    // would make the heading's number a claim about rows that are not there.
    expect(call![1], `the forecast16 grid renders ${call![1]}, so the heading no longer describes ${SSR}'s ${ssr} days`).toBe("forecastDays");

    // And the payload itself reaches the component whole — no slice between map and render.
    const mapped = src.match(/const forecastDays: DayDetail\[\] = ([A-Za-z0-9_.]+)\.map\(/);
    expect(mapped, "forecastDays is no longer built by mapping the daily payload").not.toBeNull();
    expect(mapped![1], "forecastDays is built from a sliced source").not.toMatch(/slice|slice\(/);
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
    expect(m, `${what}: pattern ${re} matched nothing in ${path} — was the string reworded?`).not.toBeNull();
    expect(Number(m![1]), `${what} promises ${m![1]} days, but ${SSR} fetches ${ssr}`).toBe(ssr);
  });

  it("no localized value still carries the old horizon number", () => {
    const offenders: string[] = [];
    for (const file of LOCALE_FILES) {
      read(file)
        .split("\n")
        .forEach((line, i) => {
          const m = line.match(/^\s*"?([A-Za-z.]+)"?:\s*"(.*)",?\s*$/);
          if (!m || !HORIZON_KEYS.includes(m[1])) return;
          if (STALE_15.test(m[2])) offenders.push(`${file}:${i + 1} [${m[1]}] ${m[2].slice(0, 64)}`);
        });
    }
    expect(offenders, `${offenders.length} localized values still say 15`).toEqual([]);
  });

  it("every locale's homepage title states the horizon", () => {
    // The counterpart of the check above: not just "no 15 left" but "the right number is there",
    // so a value that loses its horizon entirely is caught too.
    const src = read("src/lib/seo/home-locales.ts");
    const langs = [...src.matchAll(/^ {2}([a-z]{2}): \{$/gm)].map((m) => m[1]);
    expect(langs.length, "no locale blocks found — did home-locales.ts change shape?").toBeGreaterThan(30);

    const missing: string[] = [];
    for (const lang of langs) {
      const start = src.indexOf(`\n  ${lang}: {`);
      const block = src.slice(start, src.indexOf("\n  },", start));
      const title = block.match(/"home\.metaTitle": "([^"]*)"/)?.[1] ?? "";
      if (!new RegExp(`(?<!\\d)${ssr}(?!\\d)`).test(title)) missing.push(`${lang}: "${title}"`);
    }
    expect(missing, `${missing.length} homepage titles do not state ${ssr} days`).toEqual([]);
  });

  it("no shipped English string still advertises the old 15-day horizon", () => {
    // Comments may quote the old title as history; values may not.
    const offenders: string[] = [];
    for (const file of ["src/lib/seo/i18n-seo.ts", ...LOCALE_FILES]) {
      read(file)
        .split("\n")
        .forEach((line, i) => {
          const isComment = /^\s*(\/\/|\*|\/\*)/.test(line);
          if (!isComment && /15[- ]day forecast/i.test(line)) offenders.push(`${file}:${i + 1}`);
        });
    }
    expect(offenders).toEqual([]);
  });
});
