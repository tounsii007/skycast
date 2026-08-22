import { describe, it, expect } from "vitest";
import { VARIANT_TEMPLATES } from "./variant-locales";
import { variantStrings, hasVariantLocale, type ForecastVariant } from "./forecast-variant";
import { TRANSLATION_LANGS } from "./i18n-seo";

// A variant page used to carry its own question and then the CITY page's, so all four shared a
// 172-word tail and /hourly and /14-days both asked "What will the weather be like tomorrow?" —
// a page answering another page's question. Measured live 22.08.2026: cross-variant strict
// similarity 0.530 (mean over 6 pairs x 5 cities), that tail being the largest shared block.
//
// Questions 2 and 3 are now the variant's own. This file locks both halves: they must differ
// between variants, and their answers must carry per-place values rather than being a
// differently-worded shared template.
const VARIANTS: ForecastVariant[] = ["tomorrow", "weekend", "14-days", "hourly"];
const LANGS = ["en", ...TRANSLATION_LANGS] as const;
const NEW_KEYS = ["faqQ2", "faqA2", "faqQ3", "faqA3"] as const;

describe("per-variant FAQ questions 2 and 3", () => {
  it("English defines all of them, plus the no-rain fallback", () => {
    const en = VARIANT_TEMPLATES.en!;
    for (const v of VARIANTS) {
      for (const k of NEW_KEYS) {
        expect(en[`${k}.${v}`], `${k}.${v} missing from English`).toBeTruthy();
      }
    }
    expect(en["faqA2.hourlyDry"], "the no-wet-hour fallback is what keeps the slot answered").toBeTruthy();
  });

  it("no two variants ask the same question", () => {
    const s = variantStrings("en");
    for (const slot of ["faqQ", "faqQ2", "faqQ3"] as const) {
      const asked = VARIANTS.map((v) => s[slot][v]("Berlin"));
      expect(new Set(asked).size, `${slot}: ${asked.join(" | ")}`).toBe(VARIANTS.length);
    }
  });

  it("no variant asks another variant's question in any of its three slots", () => {
    // The actual defect: /hourly asking the /tomorrow question. Compare every slot of every
    // variant against every slot of every OTHER variant.
    const s = variantStrings("en");
    const own = (v: ForecastVariant) => [s.faqQ[v]("Berlin"), s.faqQ2[v]("Berlin"), s.faqQ3[v]("Berlin")];
    const clashes: string[] = [];
    for (const a of VARIANTS) {
      for (const b of VARIANTS) {
        if (a === b) continue;
        for (const q of own(a)) if (own(b).includes(q)) clashes.push(`${a} and ${b} both ask "${q}"`);
      }
    }
    expect(clashes).toEqual([]);
  });

  it("every answer interpolates a per-place value, not just the city name", () => {
    // A question whose answer only slots the name in is still a shared block — the thing this
    // change exists to remove. Each answer must take at least one NON-name placeholder.
    const en = VARIANT_TEMPLATES.en!;
    const thin: string[] = [];
    for (const v of VARIANTS) {
      for (const k of ["faqA2", "faqA3"] as const) {
        const tpl = en[`${k}.${v}`]!;
        const slots = [...tpl.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((x) => x !== "c");
        if (!slots.length) thin.push(`${k}.${v} carries only {c}`);
      }
    }
    expect(thin).toEqual([]);
  });

  it("a language that ships these keys uses exactly English's placeholders", () => {
    // Same rule the rest of the SEO tables follow: a translator may reorder, never invent or drop
    // a slot — a missing {p} renders a sentence with a hole where the number belongs.
    const en = VARIANT_TEMPLATES.en!;
    const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    const bad: string[] = [];
    for (const lang of LANGS) {
      const M = VARIANT_TEMPLATES[lang];
      if (!M) continue;
      for (const key of Object.keys(en)) {
        if (!/^faq[QA][23]\.|^faqA2\.hourlyDry$/.test(key)) continue;
        if (!M[key]) continue; // not translated yet — degrades to no entry, checked below
        if (tokens(M[key]) !== tokens(en[key]!)) {
          bad.push(`${lang}/${key}: {${tokens(M[key])}} vs English {${tokens(en[key]!)}}`);
        }
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });

  it("an untranslated language degrades to no entry rather than an empty one", () => {
    // sub() on an undefined key returns "", and the call site drops a Q&A whose question or
    // answer is empty. That is what makes it safe to ship English first and translate after.
    const missing = LANGS.filter((l) => hasVariantLocale(l) && !VARIANT_TEMPLATES[l]?.["faqQ2.tomorrow"]);
    for (const lang of missing) {
      expect(variantStrings(lang).faqQ2.tomorrow("Berlin"), `${lang} should yield ""`).toBe("");
    }
  });
});
