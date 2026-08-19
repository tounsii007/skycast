import { describe, it, expect } from "vitest";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { pathHreflang, localizedHreflang } from "@/lib/seo/i18n-seo";
import { LOCALIZED_SECONDARY_MIN_POP } from "@/lib/seo/robots";

const SITE = "https://weathervio.com";
const PATH = "/air-quality/pakistan/bhawana";

const big = { pop: LOCALIZED_SECONDARY_MIN_POP, shadowed: false };
const thin = { pop: LOCALIZED_SECONDARY_MIN_POP - 1, shadowed: false };

describe("cityHreflang", () => {
  it("keeps the full cluster for a city that clears the localized floor", () => {
    const full = pathHreflang(PATH, SITE);
    expect(cityHreflang(full, big)).toEqual(full);
  });

  it("drops every /<lang>/ alternate below the localized floor", () => {
    // This is the whole point: the twins answer `noindex, follow` there, and hreflang is a
    // crawl instruction — advertising them spends crawl budget that can never yield an index slot.
    const gated = cityHreflang(pathHreflang(PATH, SITE), thin);
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
    expect(gated.en).toBe(`${SITE}${PATH}`);
    expect(gated["x-default"]).toBe(`${SITE}${PATH}`);
  });

  it("drops the alternates of a shadowed twin regardless of population", () => {
    const gated = cityHreflang(pathHreflang(PATH, SITE), { pop: 5_000_000, shadowed: true });
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
  });

  it("never widens a cluster that was already narrowed by a translation gate", () => {
    // The verticals that gate on an authored-translation set (climate / faq / history / …) pass
    // their localizedHreflang result through here, so the two gates have to compose: the result
    // must stay a subset of what the translation gate allowed.
    const authored = localizedHreflang(PATH, SITE, (l) => l === "de" || l === "fr");
    expect(Object.keys(cityHreflang(authored, big)).sort()).toEqual(["de", "en", "fr", "x-default"]);
    expect(Object.keys(cityHreflang(authored, thin)).sort()).toEqual(["en", "x-default"]);
  });

  it("leaves the English self-reference intact so the annotation stays valid", () => {
    // A gated city ends up with exactly what selfHreflang() emits for a single-language page —
    // en + x-default at the page's own URL — never an empty map (which would drop the annotation).
    for (const city of [thin, { pop: 0, shadowed: false }, { pop: NaN, shadowed: false }]) {
      const gated = cityHreflang(pathHreflang(PATH, SITE), city);
      expect(gated.en).toBe(`${SITE}${PATH}`);
      expect(gated["x-default"]).toBe(`${SITE}${PATH}`);
    }
  });
});
