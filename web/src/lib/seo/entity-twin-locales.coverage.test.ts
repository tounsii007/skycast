import { describe, it, expect } from "vitest";
import { CLIMATE_CITY_TRANSLATED } from "./climate-city-i18n";
import { NEWS_TRANSLATED } from "./news-topics-i18n";
import { WEATHER_RECORDS_TRANSLATED } from "./weather-records-i18n";
import { SEO_LANGS } from "./i18n-seo";

// Guards the per-entity localized twins that advertise a native /<lang>/<view>/<slug> URL:
//   /climate/<city>, /weather-news/<topic>, /weather-records/<country>.
// A language is only advertised as a real indexable twin (and joins the hreflang cluster) if it is
// in the TRANSLATED set (= Object.keys of its locale dict). If a language silently drops out, its
// twin de-indexes and the hreflang cluster shrinks. These must cover every SEO language.

const cases: [string, Set<string>][] = [
  ["climate/<city>", CLIMATE_CITY_TRANSLATED as Set<string>],
  ["weather-news/<topic>", NEWS_TRANSLATED as Set<string>],
  ["weather-records/<country>", WEATHER_RECORDS_TRANSLATED as Set<string>],
];

describe("per-entity twin localization coverage", () => {
  for (const [name, set] of cases) {
    it(`${name} is localized in every SEO language`, () => {
      const missing = [...SEO_LANGS].filter((l) => !set.has(l));
      expect(missing.length, `${name} missing [${missing.join(", ")}]`).toBe(0);
    });
  }
});
