import { describe, it, expect } from "vitest";
import { BUNDESLAND_TOPICS, bundeslandHasLocale } from "./bundesland-news";
import { TRANSLATION_LANGS } from "./i18n-seo";

// A whole-country /weather-news ranking is a national-audience page: the country's own readers reach
// it in their language, and everyone else reaches it in theirs. It only earns an indexable /<lang>
// twin and an hreflang alternate in a language it actually authors (weatherNewsMetadata gates on
// bundeslandHasLocale), so a language missing from one topic silently de-indexes that twin and
// shrinks the cluster — invisible in the UI, and visible in Search Console only months later.
//
// That is exactly how the three fog rankings sat at two languages each from the day they shipped:
// their metric is visibility in metres written as kilometres, the generated table had no token for
// that conversion, and nothing failed to say so.
//
// The subnational region topics are deliberately NOT covered here: a German state or a US state
// ships its own native tongue plus English by design (see bundesland-news.ts) and falls back to the
// English body elsewhere. Only the whole-country rankings promise the full language set.

const WHOLE_COUNTRY = BUNDESLAND_TOPICS.filter((t) => t.wholeCountry);

describe("whole-country weather-news locale coverage", () => {
  it("finds the whole-country topics (guards the filter itself)", () => {
    expect(WHOLE_COUNTRY.length).toBeGreaterThan(200);
  });

  it("every whole-country topic authors English", () => {
    const missing = WHOLE_COUNTRY.filter((t) => !t.copy.en).map((t) => t.slug);
    expect(missing, `no English copy: ${missing.join(", ")}`).toEqual([]);
  });

  it("every whole-country topic is localized in every SEO language", () => {
    const gaps: string[] = [];
    for (const t of WHOLE_COUNTRY) {
      const missing = TRANSLATION_LANGS.filter((l) => !bundeslandHasLocale(t, l));
      if (missing.length) gaps.push(`${t.slug}: missing [${missing.join(", ")}]`);
    }
    expect(gaps, `whole-country topics with locale gaps:\n${gaps.join("\n")}`).toEqual([]);
  });
});
