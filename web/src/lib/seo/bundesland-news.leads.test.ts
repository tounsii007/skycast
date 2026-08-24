import { describe, it, expect } from "vitest";
import { BUNDESLAND_TOPICS, BUNDESLAND_METRIC, type BundeslandLang } from "./bundesland-news";
import { METRIC_CFG } from "./news-metrics";

// A topic's lead() is the page's first paragraph and its OG description. Two ways it can be wrong
// are invisible to every other test:
//
//   1. A generated translation is a token template ("… is {city} at {value} °C …") interpolated at
//      render time. A translator who wrote {citiy}, dropped a brace, or localized the token name
//      ships a lead with a literal "{city}" in it — in one language, on one topic, below the fold.
//   2. lead({}) is the pre-data branch. If a copy entry returns the winner sentence there anyway,
//      the page reads "the hottest city is  at 0 °C" before the first fetch lands.
//
// 350+ topics × up to 34 languages is far past reading, so assert it instead. This runs over the
// ASSEMBLED table (inline copy plus the generated locales merged in), which is what actually ships.

// `undefined` and `NaN` are not words in any of the 34 languages, so they always mean a leak.
// A bare `null` does not: it is the ordinary word for zero in German, Norwegian and Estonian, and
// "unter null"/"under null" is exactly how a cold-snap lead says "below freezing". Flagging it there
// would push the copy into worse phrasing to satisfy the check, so those languages are exempt from
// the `null` rule alone — a nullish value reaching one of their templates would still surface as
// `undefined` or `NaN` in the far more common cases.
const NULL_IS_A_WORD = new Set<BundeslandLang>(["de", "nb", "et"]);

const CITY = "Testville";
const VALUE = 37;
const COUNT = 24;

describe("weather-news topic leads", () => {
  it("finds the topics (guards the fixture itself)", () => {
    expect(BUNDESLAND_TOPICS.length).toBeGreaterThan(300);
  });

  it("interpolates every token in every language", () => {
    const bad: string[] = [];
    for (const topic of BUNDESLAND_TOPICS) {
      for (const [lang, copy] of Object.entries(topic.copy) as [BundeslandLang, (typeof topic.copy)["en"]][]) {
        const withCity = copy.lead({ city: CITY, value: VALUE, count: COUNT });
        const empty = copy.lead({});
        for (const [label, text] of [["lead(city)", withCity], ["lead({})", empty]] as const) {
          if (/\{[a-zA-Z]+\}/.test(text)) bad.push(`${topic.slug}/${lang} ${label}: un-interpolated token in "${text.slice(0, 90)}…"`);
          if (/\bundefined\b|\bNaN\b/.test(text)) bad.push(`${topic.slug}/${lang} ${label}: leaked a JS value`);
          if (!NULL_IS_A_WORD.has(lang) && /\bnull\b/.test(text)) bad.push(`${topic.slug}/${lang} ${label}: leaked a JS value`);
          if (!text.trim()) bad.push(`${topic.slug}/${lang} ${label}: empty`);
        }
        // The winner branch must actually name the winner; the empty branch must not invent one.
        if (!withCity.includes(CITY)) bad.push(`${topic.slug}/${lang}: lead(city) never names the city`);
        if (empty.includes(CITY) || empty.includes(String(VALUE))) bad.push(`${topic.slug}/${lang}: lead({}) leaks winner data`);
      }
    }
    expect(bad, `broken leads:\n${bad.slice(0, 40).join("\n")}`).toEqual([]);
  });

  it("keeps the value's unit in the interpolated lead", () => {
    // The unit is written by the translator around the token, so an interpolated lead that ends up
    // with a bare number means the unit was dropped in that language.
    const bad: string[] = [];
    for (const topic of BUNDESLAND_TOPICS) {
      const metric = BUNDESLAND_METRIC[topic.kind];
      // Only metrics whose English copy prints a unit right after the value are checkable this way;
      // an index (UV, AQI, fire score) legitimately stands alone.
      const enLead = topic.copy.en.lead({ city: CITY, value: VALUE, count: COUNT });
      const unitInEn = /37\s?\S/.test(enLead) && !/37[\s ]*[.,;:!?]/.test(enLead);
      if (!unitInEn) continue;
      for (const [lang, copy] of Object.entries(topic.copy)) {
        const text = copy.lead({ city: CITY, value: VALUE, count: COUNT });
        if (/(?:^|[^\d])37[\s ]*[.,;:!?。、，？！؟،]/.test(text)) {
          bad.push(`${topic.slug}/${lang} (${metric}): value has no unit after it — "${text.slice(Math.max(0, text.indexOf("37") - 40), text.indexOf("37") + 30)}"`);
        }
      }
    }
    expect(bad, `leads that dropped the unit:\n${bad.slice(0, 30).join("\n")}`).toEqual([]);
  });

  it("every topic's kind has a metric config", () => {
    for (const topic of BUNDESLAND_TOPICS) {
      expect(METRIC_CFG[BUNDESLAND_METRIC[topic.kind]], `no METRIC_CFG for ${topic.slug} (${topic.kind})`).toBeTruthy();
    }
  });
});
