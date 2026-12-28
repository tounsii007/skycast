import { describe, expect, it } from "vitest";
import { SEO_LANGS, seoDict, type PageLang, type SummaryParts } from "./i18n-seo";

const languages: PageLang[] = ["en", ...SEO_LANGS];
const sample: SummaryParts = {
  city: "Example", country: "Example country", temp: -13, cond: "Sample conditions",
  feels: null, humidity: 57, wind: 18, compass: "N", tMin: -17, tMax: -11, precipProb: null,
};

describe("city weather summary precipitation", () => {
  it.each(languages)("keeps the range and includes only usable precipitation probabilities in %s", (lang) => {
    const render = seoDict(lang).summary;
    const withoutProbability = render(sample);

    expect(withoutProbability).toContain("-17");
    expect(withoutProbability).toContain("-11");
    expect(withoutProbability.match(/%/gu)).toHaveLength(1);
    for (const precipProb of [-1, 101, Infinity, NaN]) {
      expect(render({ ...sample, precipProb })).toBe(withoutProbability);
    }

    expect(render({ ...sample, precipProb: 0 }).match(/%/gu)).toHaveLength(2);
    expect(render({ ...sample, precipProb: 36 })).toMatch(/36\s*%|%36/u);
  });

  it("uses a neutral sentence when the input supplies no probability", () => {
    expect(seoDict("en").summary(sample)).toMatch(/Today's range is -17–-11 °C\.$/u);
    expect(seoDict("ro").summary(sample)).toMatch(/Astăzi temperatura variază în intervalul -17–-11 °C\.$/u);
  });
});
