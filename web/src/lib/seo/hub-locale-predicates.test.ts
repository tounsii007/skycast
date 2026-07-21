import { describe, it, expect } from "vitest";
import { hasBeachLocale } from "./beach-i18n";
import { hasSkiLocale } from "./ski-i18n";
import { hasBestTimeLocale } from "./best-time-i18n";
import { hasHubLocale } from "./hub-i18n";
import { TRANSLATION_LANGS } from "./i18n-seo";

const PREDICATES: Array<[string, (l: string) => boolean]> = [
  ["hasBeachLocale", hasBeachLocale],
  ["hasSkiLocale", hasSkiLocale],
  ["hasBestTimeLocale", hasBestTimeLocale],
  ["hasHubLocale", hasHubLocale],
];
// Langs the app legitimately serves (SEO_LANGS + the English base surfaces).
const ALLOWED = new Set<string>([...TRANSLATION_LANGS, "en", "en-US"]);

describe.each(PREDICATES)("%s — translated-locale predicate", (name, has) => {
  it("returns false for a nonsense language and never throws", () => {
    expect(has("zzz-not-a-lang")).toBe(false);
    expect(() => has("")).not.toThrow();
    expect(typeof has("de")).toBe("boolean");
  });

  it("claims at least one real translated language (translations exist)", () => {
    expect(TRANSLATION_LANGS.some((l) => has(l))).toBe(true);
  });

  it("never claims a language outside the app's known SEO/English surfaces", () => {
    // A true from a bogus/unknown lang would put a dead /<lang>/ hreflang in the sitemap.
    const bogus = ["xx", "zz", "klingon", "de-DE-1996", "EN", "  de "].filter((l) => has(l));
    expect(bogus).toEqual([]);
  });

  it("agrees with the ALLOWED set for the languages it does claim", () => {
    const claimed = TRANSLATION_LANGS.filter((l) => has(l));
    for (const l of claimed) expect(ALLOWED.has(l), `${name} claims non-allowed ${l}`).toBe(true);
  });
});
