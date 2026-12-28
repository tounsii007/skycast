import { describe, expect, it } from "vitest";
import data from "./review-copy-data.json";
import { reviewCopy, REVIEW_LOCALES } from "./review-copy";
import { ALL_LOCALE_CODES } from "./seo-url";

describe("product-state translations", () => {
  it("covers every shipped language with every product-state key", () => {
    expect(new Set(REVIEW_LOCALES)).toEqual(new Set([...ALL_LOCALE_CODES].map(l => l.split("-")[0])));
    for (const [lang, dict] of Object.entries(data)) {
      expect(Object.keys(dict).sort(), lang).toEqual(Object.keys(data.en).sort());
      for (const [key, text] of Object.entries(dict)) {
        expect(text.trim().length, `${lang}.${key}`).toBeGreaterThan(0);
        if (lang !== "en") expect(text, `${lang}.${key}`).not.toBe(data.en[key as keyof typeof data.en]);
      }
    }
  });
  it("normalizes regional tags and falls back for unknown languages", () => {
    expect(reviewCopy("pt-BR")).toEqual(data.pt);
    expect(reviewCopy("DE_de")).toEqual(data.de);
    expect(reviewCopy("unknown")).toEqual(data.en);
  });
  it("keeps the community sample counts in every language", () => {
    for (const copy of Object.values(data)) expect(copy.feedbackSample).toContain("{accurate}/{total}");
  });
});
