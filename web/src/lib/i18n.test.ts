import { describe, it, expect } from "vitest";
import { LOCALES } from "./i18n";
import { translate } from "./i18n-server";
import { STRINGS } from "./i18n-strings";
// translate is an alias of i18n-server's tstr — one implementation, two names.
import { EXTRA } from "./i18n-extra";

describe("translate(): SSR-safe, language-explicit lookup", () => {
  it("returns the language's own string, not English", () => {
    expect(translate("de", "evh.heading")).not.toBe(translate("en", "evh.heading"));
    expect(translate("de", "evh.heading")).toBe(STRINGS.de?.["evh.heading"] ?? EXTRA.de?.["evh.heading"]);
  });

  it("falls back through base subtag, then English, then the raw key", () => {
    // "de-AT" ships no dictionary of its own — the German one is the right answer.
    expect(translate("de-AT", "evh.heading")).toBe(translate("de", "evh.heading"));
    expect(translate("xx", "evh.heading")).toBe(translate("en", "evh.heading"));
    expect(translate("de", "no.such.key.at.all")).toBe("no.such.key.at.all");
  });

  it("agrees with the provider's t() for every shipping language", () => {
    // Same resolution order as LocaleProvider's t — if these diverge, a localized SSR page
    // and its hydrated client render disagree, which React reports as a hydration mismatch.
    for (const { code } of LOCALES) {
      const viaProvider = STRINGS[code]?.["evh.heading"] ?? EXTRA[code]?.["evh.heading"] ?? STRINGS.en["evh.heading"];
      expect(translate(code, "evh.heading"), code).toBe(viaProvider);
    }
  });
});
