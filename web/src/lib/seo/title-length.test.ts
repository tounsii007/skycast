import { describe, it, expect } from "vitest";
import { tstr } from "@/lib/i18n-server";
import { VIEW_META_TITLES, viewMetaTitle } from "./view-meta-titles";
import { titleWidth, TITLE_SUFFIX_WIDTH } from "./title-clamp";

// Google renders roughly 55–60 characters of a title. The root layout appends " — Weathervio"
// (13 characters) to every child segment, so a page has ~45 characters of useful room. Several app
// views were supplying 15–22 and throwing half the snippet away: "Hourly Forecast — Weathervio"
// carries none of the words a searcher typed.
//
// The snippet title and the H1 are now separate strings with separate jobs. These tests pin both
// halves, because collapsing them again would either bloat the heading or empty the snippet.

// Measured in RENDERED COLUMNS, not in `.length`. A CJK ideograph occupies two columns and one
// `.length`, so counting characters told this test that a perfectly full Japanese title was
// half empty: "時間別天気予報——48時間を1時間ごとに" is 33 characters and 48 columns. The window is
// about what Google DRAWS, so it has to be measured the way clampTitle and TITLE_BUDGET measure.
// The same `.length` assumption sat in app-view-meta's brand gate until v1.24.92, where it let
// /ja/climate-risk ship 75 columns.
const SUFFIX = TITLE_SUFFIX_WIDTH;
// Am 02.10.2026 um sechs erweitert: /air-quality, /pollen, /climate, /flood-risk,
// /river-weather und /weather-history lieferten 23-30 Zeichen Titel ("Flood Risk — Weathervio")
// und warfen damit die halbe Snippet-Zeile weg.
const VIEWS = ["hourly", "copilot", "pro", "severe", "flight", "air", "pollen", "climate", "flood", "river", "history", "records"] as const;
const HEADING_KEY: Record<string, string> = {
  hourly: "page.hourlyTitle",
  copilot: "page.copilotTitle",
  pro: "page.proTitle",
  severe: "page.severeTitle",
  flight: "page.flightTitle",
  air: "page.airQualityTitle",
  pollen: "page.pollenTitle",
  climate: "page.climateTitle",
  flood: "page.floodRiskTitle",
  river: "page.riverWeatherTitle",
  history: "page.historyTitle",
  // /weather-records traegt kein `page.*Title` — seine Ueberschrift ist das Navigationsetikett.
  records: "nav.records",
};

describe("every configured language covers every view", () => {
  it.each(Object.keys(VIEW_META_TITLES))("%s fuehrt jede Ansicht", (lang) => {
    // A partial language would silently fall back to the short title for the missing views —
    // no error, just a wasted snippet. Either a language is in, or it is absent entirely.
    expect(Object.keys(VIEW_META_TITLES[lang]).sort()).toEqual([...VIEWS].sort());
  });
});

describe("snippet titles fill the window without overflowing it", () => {
  const cases = Object.keys(VIEW_META_TITLES).flatMap((lang) =>
    VIEWS.map((view) => [lang, view] as const),
  );

  it.each(cases)("%s/%s renders within 50–62 characters", (lang, view) => {
    const t = viewMetaTitle(lang, view)!;
    const len = titleWidth(t) + SUFFIX;
    // The floor is 50 rather than 55: German and Italian compounds carry the same meaning in
    // fewer characters, and padding them to hit an English-derived number would read as filler.
    expect(len, `${lang}/${view} = "${t}"`).toBeGreaterThanOrEqual(50);
    expect(len, `${lang}/${view} = "${t}"`).toBeLessThanOrEqual(62);
  });

  it.each(cases)("%s/%s does not repeat the brand the template appends", (lang, view) => {
    expect(viewMetaTitle(lang, view)).not.toMatch(/Weathervio/);
  });
});

describe("the split between heading and snippet holds", () => {
  it.each(VIEWS)("%s: the English snippet is longer than the English heading", (view) => {
    expect(viewMetaTitle("en", view)!.length).toBeGreaterThan(tstr("en", HEADING_KEY[view]).length);
  });

  it.each(VIEWS)("%s: the heading stays short — it is page furniture, not a snippet", (view) => {
    expect(tstr("en", HEADING_KEY[view]).length, HEADING_KEY[view]).toBeLessThanOrEqual(30);
  });
});

describe("a language without an entry keeps its own title", () => {
  it("returns null rather than the English string", () => {
    // This is the whole reason these strings live outside the UI table: tstr() falls back to
    // English for a missing key, which on a <title> would put an English snippet on a Japanese
    // page. Returning null lets the caller keep the translated heading instead.
    //
    // Japanese used to stand here as the live example of an absent language. All 34 are filled
    // in now, so the example has to be a code that will never be one — the mechanism is what
    // this test pins, not which languages happen to be missing today.
    for (const view of VIEWS) {
      expect(viewMetaTitle("xx", view)).toBeNull();
      expect(viewMetaTitle("", view)).toBeNull();
    }
    expect(viewMetaTitle("en", "not-a-view")).toBeNull();
  });

  it("every language that IS configured differs from English", () => {
    for (const lang of Object.keys(VIEW_META_TITLES)) {
      if (lang === "en") continue;
      for (const view of VIEWS) {
        expect(viewMetaTitle(lang, view), `${lang}/${view}`).not.toBe(viewMetaTitle("en", view));
      }
    }
  });
});
