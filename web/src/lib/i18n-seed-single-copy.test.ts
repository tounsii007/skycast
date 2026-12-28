import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mergedDict } from "@/lib/i18n-dict";

/**
 * ── The dictionary ships ONCE per language, per page ──────────────────────────────────────
 *
 * It used to ship three times. A `<script data-wv-i18n>` island is rendered by a SERVER
 * component, so its JSON body appears twice in the response — once as the raw island and once
 * escaped inside the RSC flight payload — and the same dictionary was ALSO passed to
 * RouteDictProvider as a prop, which the flight payload carries as well. A localized page seeded
 * two languages, so five copies. Measured on /de/weather/germany/berlin (25.08.2026): 777 KB of
 * HTML, 151 KB gzipped, roughly 260 KB of it the same two dictionaries repeated. gzip cannot
 * collapse them — the copies sit far outside its 32 KB window.
 *
 * The fix has two halves and neither works alone, so both are asserted here:
 *   1. RouteDictProvider is the OUTER provider, so LocaleProvider can seed itself from the
 *      prop instead of from an island of identical bytes;
 *   2. the route language gets no island at all, and `en` gets one only where it is NOT the
 *      route language (i.e. only on a localized route, as the cross-language fallback).
 */

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("i18n seed: one copy per language", () => {
  const root = read("src/components/shell/RootDocument.tsx");

  it("never seeds an island for the ROUTE language", () => {
    // This is the copy that duplicated the RouteDictProvider prop outright.
    expect(root).not.toMatch(/<I18nSeed locale=\{seedLocale\}/);
  });

  it("seeds `en` only where English is not already the route language", () => {
    // On the un-prefixed tree the route dictionary IS English, so an `en` island would be a
    // byte-for-byte duplicate of data the page already carries.
    expect(root).toMatch(/\{seedLocale && seedLocale !== "en" \? <I18nSeed locale="en" fallbackFor=\{seedLocale\} \/> : null\}/);
    // …and there is exactly one I18nSeed element left in the document.
    expect(root.match(/<I18nSeed /g) ?? []).toHaveLength(1);
  });

  it("mounts RouteDictProvider ABOVE Providers", () => {
    // The order is what makes (1) possible: a context can only be read from below.
    const rdp = root.indexOf("<RouteDictProvider");
    const prov = root.search(/<Providers(?=\s|>)/);
    expect(rdp).toBeGreaterThan(-1);
    expect(prov).toBeGreaterThan(-1);
    expect(rdp, "RouteDictProvider must wrap Providers, not the other way round").toBeLessThan(prov);
  });

  it("hands the provider the locale as well as the dictionary", () => {
    // LocaleProvider files the dictionary under its language; without the locale it cannot.
    expect(root).toMatch(/<RouteDictProvider locale=\{seedLocale \?\? "en"\} dict=\{dict\}>/);
  });

  it("LocaleProvider really does read the route dictionary from context", () => {
    const i18n = read("src/lib/i18n.tsx");
    expect(i18n).toMatch(/useContext\(RouteDictCtx\)/);
    // Consulted inside the lookup rather than copied into state: context already updates on
    // navigation and is already correct during SSR, so mirroring it would only add an effect
    // to keep two copies in sync.
    expect(i18n).toMatch(/fromRoute\(code, key\)/);
    expect(i18n).toMatch(/fromRoute\("en", key\)/);
  });

  it("narrows the English island to what the route language actually lacks", () => {
    // The island insures against a hole in a language table. Measured over all 34 tables on
    // 02.09.2026 the hole is ZERO keys wide — and lib/i18n-coverage.test.ts fails the build if
    // one opens. Seeding all 991 keys anyway cost ~50 KB of HTML on every localized page, 13 %
    // of a /de/ page. The narrowed island carries the DIFFERENCE, so the net still holds while
    // the bytes go away the moment there is nothing to insure.
    const en = mergedDict("en");
    for (const lang of ["de", "ja", "ar", "fi"]) {
      const missing = Object.keys(en).filter((k) => {
        const v = mergedDict(lang)[k];
        return v === undefined || v === "";
      });
      expect(missing, `${lang} would need an English island for: ${missing.slice(0, 5).join(", ")}`).toEqual([]);
    }
  });
});
