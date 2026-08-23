import { describe, it, expect } from "vitest";
import { SHELL_DICT, PAGE_EN_DICT, shellString } from "@/lib/i18n-shell";
import { mergedDict, DICT_LOCALES } from "@/lib/i18n-dict";

// SHELL_DICT is a CACHE, and a cache that is allowed to disagree with its source is a hydration
// bug generator. LocaleProvider resolves every shell string as
//
//   dicts[code]?.[key] ?? dicts[base]?.[key] ?? dicts.en?.[key] ?? shellString(code, key) ?? key
//
// and `dicts` is parsed out of the DOM, so it is EMPTY during SSR and populated right after.
// The server therefore renders shellString(...) — the generated slice — and the client renders
// mergedDict(...) — the live table. Whenever the two disagree on a key, React re-renders that
// text node on hydration and logs #418. It is not a rare race: the shell is on every page, so
// one stale value breaks EVERY page in that language.
//
// Measured live on 2026-08-23 (v1.22.20): 23 values across 14 languages had drifted since the
// slice was last regenerated, plus one in PAGE_EN_DICT. /de/ alone shipped three — the nav rail
// read "Länder-Vorhersage" in the served HTML and "Landesvorhersage" a tick later, which is the
// #418 the audit started from. Nothing had touched the shell; the SOURCE strings had been
// retranslated (m.pressure Druck → Luftdruck, nav.trends Wetterhistorie → Wetterrückblick) and
// no step regenerated the slice, because nothing checked.
//
// So this file asserts the derivation instead of the shape: for every locale we ship and every
// key the slice carries, what the SERVER renders must equal what the CLIENT renders. Fix a
// failure by regenerating, never by hand-editing the generated file:
//
//   npm run dev            # in one terminal
//   node scripts/gen-shell-dict.mjs
const REGEN = "run `node scripts/gen-shell-dict.mjs` against a dev server to refresh the slice";

/** What the client renders once the seeded dictionaries are in scope. */
const hydrated = (code: string, key: string): string | undefined =>
  mergedDict(code)[key] ?? mergedDict("en")[key];

describe("the generated shell slice still matches the dictionary it was derived from", () => {
  // Regional codes (en-US) carry no slice of their own on purpose — the generator ships base
  // subtags only and shellString() collapses en-US onto en. That is correct exactly as long as
  // the regional TABLE does not override a shell key: today en-US is a pure alias of en, but an
  // override added later would render the base value on the server and the override on the
  // client. Checking every locale the dictionary knows, not just the ones with a slice, makes
  // that a test failure instead of a #418.
  const LOCALES = [...new Set([...DICT_LOCALES, ...Object.keys(SHELL_DICT)])].sort();
  // The English slice is the complete key set — every other language is a subset of it, and a
  // key it is missing falls back to English in both paths.
  const SHELL_KEYS = Object.keys(SHELL_DICT.en);

  for (const code of LOCALES) {
    it(`${code}: every shell key renders the same text on the server as after hydration`, () => {
      const drifted = SHELL_KEYS.filter((key) => shellString(code, key) !== hydrated(code, key)).map(
        (key) => `${key}: SSR ${JSON.stringify(shellString(code, key))} vs client ${JSON.stringify(hydrated(code, key))}`,
      );
      expect(drifted, `stale shell values — ${REGEN}; ${drifted.join(" | ")}`).toEqual([]);
    });
  }

  // The English page slice is seeded by the (en) root layout for views that render outside the
  // /<lang>/ tree, and reaches the client through the SAME lookup chain — so it drifts the same
  // way. explore.sub had: the served HTML carried a typographic apostrophe the live table no
  // longer used.
  it("PAGE_EN_DICT matches the English dictionary value for value", () => {
    const en = mergedDict("en");
    const drifted = Object.entries(PAGE_EN_DICT)
      .filter(([key, value]) => en[key] !== value)
      .map(([key, value]) => `${key}: SSR ${JSON.stringify(value)} vs client ${JSON.stringify(en[key])}`);
    expect(drifted, `stale page values — ${REGEN}\n  ${drifted.join("\n  ")}`).toEqual([]);
  });

  // A slice key the live table cannot answer would make shellString() the ONLY source for that
  // string: the server would render it and the client would fall through to the raw key. The
  // generator only writes keys the dictionary defines, so this can only appear via a hand-edit.
  it("no shell key exists solely in the slice", () => {
    const en = mergedDict("en");
    const orphans = Object.keys(SHELL_DICT.en).filter((key) => en[key] === undefined);
    expect(orphans, `keys the app dictionary does not define: ${orphans.join(", ")}`).toEqual([]);
  });

  it("checks a plausible number of keys and locales", () => {
    expect(Object.keys(SHELL_DICT).length, "locale set shrank — did a language get dropped?").toBeGreaterThanOrEqual(34);
    expect(Object.keys(SHELL_DICT.en).length, "shell key set shrank — the generator only ever ADDS").toBeGreaterThanOrEqual(112);
    expect(Object.keys(PAGE_EN_DICT).length, "page key set shrank").toBeGreaterThanOrEqual(196);
  });
});
