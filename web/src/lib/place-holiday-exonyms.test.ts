import { describe, it, expect } from "vitest";
import { localizedCity, canonicalEnglishName } from "./place-i18n";
import { BEACH_NAMES } from "./seo/beach-names-l10n";

// Probe of 15.09.2026 (dev server, 390 px, ar-SA): /ar/best-time-to-visit/bali was headed "أفضل وقت
// لزيارة Bali", and Mallorca, Sicily, Koh Samui and Krabi stood in Latin in the destination lists on
// /ar and /fa. The city table had no row for them. place-major-exonyms now carries the Arabic and
// Persian names that an author and two independent native reviewers agreed on letter for letter.
describe("holiday destinations in Arabic and Persian (15.09.2026)", () => {
  it("names the destinations the probe found in Latin", () => {
    expect(localizedCity("Bali", "ar", "ID")).toBe("بالي");
    expect(localizedCity("Bali", "fa", "ID")).toBe("بالی");
    expect(localizedCity("Mallorca", "ar", "ES")).toBe("مايوركا");
    expect(localizedCity("Mallorca", "fa", "ES")).toBe("مایورکا");
    expect(localizedCity("Sicily", "ar", "IT")).toBe("صقلية");
    expect(localizedCity("Sicily", "fa", "IT")).toBe("سیسیل");
    // Hurghada had its Arabic name all along; the holiday strip simply never asked for it.
    expect(localizedCity("Hurghada", "ar", "EG")).toBe("الغردقة");
  });

  it("carries the beach page's own spelling where the place is also a curated beach", () => {
    const beaches = [
      ["Koh Samui", "koh-samui"], ["Krabi", "krabi"], ["Punta Cana", "punta-cana"], ["Maui", "maui"],
      ["Waikiki", "waikiki"], ["Algarve", "algarve"], ["Amalfi", "amalfi"], ["Bodrum", "bodrum"], ["Boracay", "boracay"],
    ] as const;
    for (const [en, slug] of beaches) {
      for (const lang of ["ar", "fa"] as const) {
        expect(localizedCity(en, lang), `${en} [${lang}]`).toBe(BEACH_NAMES[slug]?.[lang]);
      }
    }
  });

  it("fills Persian onto an existing entry without touching its Arabic", () => {
    expect(localizedCity("Sousse", "ar", "TN")).toBe("سوسة");
    expect(localizedCity("Sousse", "fa", "TN")).toBe(BEACH_NAMES.sousse?.fa);
    expect(localizedCity("Petra", "ar", "JO")).toBe("البتراء");
    expect(localizedCity("Petra", "fa", "JO")).toBe("پترا");
  });

  it("keeps every name at home — a namesake elsewhere keeps its own name", () => {
    expect(localizedCity("Petra", "ar", "ES")).toBe("Petra"); // the town on Mallorca, not Jordan's Petra
    expect(localizedCity("Bali", "fa", "IN")).toBe("Bali"); // Bāli in Rajasthan
    expect(localizedCity("Zion", "ar", "US")).toBe("زايون"); // the national park, never صهيون
  });

  it("leaves a name in Latin while its two reviewers disagree", () => {
    // Two gates: a spelling ships only when both independent readers accept it letter for letter.
    // These split (كيبك/كيبيك, with or without جزر, ZWNJ or not) and stay Latin until they agree.
    for (const [name, lang] of [["Quebec City", "ar"], ["Galápagos", "ar"], ["St. Barts", "ar"], ["Cotswolds", "fa"], ["Providenciales", "fa"]] as const) {
      expect(localizedCity(name, lang), `${name} [${lang}]`).toBe(name);
    }
  });

  it("makes the new spellings findable in the search box (reverse lookup)", () => {
    expect(canonicalEnglishName("بالي")).toBe("Bali");
    expect(canonicalEnglishName("سیسیل")).toBe("Sicily");
  });
});
