import { describe, it, expect } from "vitest";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { TRANSLATION_LANGS } from "@/lib/seo/i18n-seo";

// Outside CAMS-Europe the pollen page has no data. It used to answer TWO different questions with
// the SAME sentence — "Pollen data is not currently available for New York City." — and put both
// into the FAQ JSON-LD. Measured live 22.08.2026 on New York, Tokyo and São Paulo.
//
// The pages are already noindex there, so this was never an indexing problem; it was a worthless
// answer for whoever followed an internal link. The fix pairs the "no data" statement with the
// reason, which is the useful half and was already translated.
describe("pollen: the no-data answer", () => {
  const LANGS = ["en", ...TRANSLATION_LANGS] as const;

  it("states both the fact and the reason, in every language", () => {
    const gaps: string[] = [];
    for (const lang of LANGS) {
      const fact = ps(lang, "pollen.adviceNone", { city: "Testort" });
      const why = ps(lang, "pollen.noData");
      if (!fact || fact === "pollen.adviceNone") gaps.push(`${lang}: no adviceNone`);
      if (!why || why === "pollen.noData") gaps.push(`${lang}: no noData`);
      // The reason must be a sentence, not a label — it is half the answer. The floor is
      // SCRIPT-AWARE: Chinese says the same thing in 23 characters that English needs 70 for
      // ("花粉数据在欧洲覆盖最为完整；部分地区暂无数据。"), so one Latin-sized floor would
      // fail a perfectly good translation. Counting clauses would be better still, but the
      // separator differs per language; a lower floor for dense scripts is honest and enough.
      const dense = /[぀-ヿ㐀-鿿가-힯]/.test(why);
      if (why && why.length < (dense ? 12 : 25)) gaps.push(`${lang}: noData too short (${why.length})`);
    }
    expect(gaps).toEqual([]);
  });

  it("the fact names the place and the reason does not repeat it", () => {
    // The two halves are concatenated, so a reason that also slotted the city would read
    // "…not available for Bergen. Coverage in Bergen is…" — repetition where the second
    // sentence should be widening the frame instead.
    for (const lang of LANGS) {
      expect(ps(lang, "pollen.adviceNone", { city: "Bergen" }), lang).toContain("Bergen");
      expect(ps(lang, "pollen.noData"), lang).not.toContain("Bergen");
      expect(ps(lang, "pollen.noData"), lang).not.toContain("{city}");
    }
  });

  it("never leaves a placeholder in either half", () => {
    for (const lang of LANGS) {
      const combined = `${ps(lang, "pollen.adviceNone", { city: "Bergen" })} ${ps(lang, "pollen.noData")}`;
      expect(combined, lang).not.toMatch(/\{\w+\}/);
    }
  });
});
