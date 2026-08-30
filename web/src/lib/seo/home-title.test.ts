import { describe, expect, it } from "vitest";
import { HOME_LOCALES } from "./home-locales";
import { clampTitle, titleBudgetFor, titleWidth, TITLE_BUDGET } from "./title-clamp";
import { clampMeta } from "./meta-description";
import { ps } from "./i18n-seo-pages";
import { SEO_LANGS, type PageLang } from "./i18n-seo";

/**
 * The homepage is the site's most authoritative URL, and 30 of its 33 localized twins shipped a
 * <title> that Google never saw in full. Two causes, both pinned here:
 *
 *   1. `clampTitle` reserved 13 characters for the " — Weathervio" suffix, which the home route
 *      never gets — it sets `title: { absolute }`. The budget was 49 instead of 62.
 *   2. The titles were written brand-first, so the clamp — which protects the head and drops the
 *      descriptive tail — threw away every keyword. Measured live 30.08.2026:
 *        /de → "Weathervio – Live-Wetter, Radar"   (31 chars)
 *        /ar → "Weathervio"                        (10 chars — the brand alone)
 *
 * The tail-drop is the correct behaviour for a per-place title; it is catastrophic for a title
 * whose head is the brand. So the rule this file enforces is not "clamp less" but "the title must
 * fit, and the brand must be the part that goes last".
 */

const LANGS = Object.keys(HOME_LOCALES);

describe("home.metaTitle fits the SERP without being clamped", () => {
  // SEO_LANGS is the non-English set; English sets its own title in app/(en)/page.tsx.
  it("covers every SEO language", () => {
    expect(LANGS.sort()).toEqual([...SEO_LANGS].sort());
  });

  it.each(LANGS)("%s is inside the full 62-wide budget", (lang) => {
    const t = HOME_LOCALES[lang]["home.metaTitle"];
    expect(titleWidth(t), `${lang}: "${t}"`).toBeLessThanOrEqual(TITLE_BUDGET);
  });

  it.each(LANGS)("%s survives ps() untouched — nothing is dropped", (lang) => {
    const raw = HOME_LOCALES[lang]["home.metaTitle"];
    expect(ps(lang as PageLang, "home.metaTitle"), `${lang} was clamped`).toBe(raw);
  });

  it.each(LANGS)("%s names the brand once, at the end", (lang) => {
    const t = HOME_LOCALES[lang]["home.metaTitle"];
    expect(t.match(/Weathervio/g) ?? [], `${lang}: "${t}"`).toHaveLength(1);
    expect(t.trimEnd().endsWith("Weathervio"), `${lang}: "${t}"`).toBe(true);
  });

  it.each(LANGS)("%s leads with the search intent, not the brand", (lang) => {
    const t = HOME_LOCALES[lang]["home.metaTitle"];
    expect(t.startsWith("Weathervio"), `${lang} still opens with the brand`).toBe(false);
  });
});

describe("home.metaDesc is shown whole, not ellipsised", () => {
  it.each(LANGS)("%s stays under clampMeta's budget", (lang) => {
    const d = HOME_LOCALES[lang]["home.metaDesc"];
    expect(clampMeta(d), `${lang} was cut: "${d}"`).toBe(d);
    expect(d.endsWith("…"), `${lang} ends in an ellipsis`).toBe(false);
  });
});

describe("the clamp mechanism itself", () => {
  it("gives an absolute-title key the full width, not the width minus a suffix", () => {
    expect(titleBudgetFor("home.metaTitle")).toBe(TITLE_BUDGET);
    // A normal per-place key still reserves the suffix Next really does append.
    expect(titleBudgetFor("beach.metaTitle")).toBe(TITLE_BUDGET - 13);
  });

  it("shortens an Arabic tail instead of dropping it", () => {
    // U+060C is the Arabic list comma. Without it in TAIL_BREAKS the whole tail was discarded
    // and the title collapsed to its head — which on the homepage was the bare brand.
    const t = "Weathervio — طقس اليوم، رادار المطر، جودة الهواء، حبوب اللقاح، الأشعة";
    const out = clampTitle(t, 49);
    expect(out).not.toBe("Weathervio");
    expect(out.startsWith("Weathervio — طقس اليوم")).toBe(true);
    expect(titleWidth(out)).toBeLessThanOrEqual(49);
  });
});
