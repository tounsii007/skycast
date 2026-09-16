import { describe, it, expect } from "vitest";
import { localizedCity, localizedCountry, localizedRegion, canonicalEnglishName } from "./place-i18n";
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

  it("settles a split between the readers by the spelling the page already shows (16.09.2026)", () => {
    // The ten names the two readers split on stayed Latin for a day. The tie went to what the site
    // already printed, so one page never names a place two ways: St. Barts takes the CLDR country
    // label that stands beside it, Koh Phi Phi, the Gili Islands and Ölüdeniz their beach pages'
    // spelling, Cotswolds and Providenciales the Persian running text's.
    expect(localizedCity("St. Barts", "ar", "BL")).toBe(localizedCountry("BL", "ar"));
    expect(localizedCity("Koh Phi Phi", "ar", "TH")).toContain(BEACH_NAMES["phi-phi"]?.ar);
    expect(localizedCity("Gili Islands", "ar", "ID")).toContain(BEACH_NAMES["gili-trawangan"]?.ar?.split(" ")[0]);
    expect(`(${localizedCity("Ölüdeniz", "ar", "TR")})`).toBe(BEACH_NAMES["fethiye-oludeniz"]?.ar?.match(/\(.+\)/)?.[0]);
    expect(localizedCity("Providenciales", "fa", "TC")).toBe("پروویدنسیالس");
    expect(localizedCity("Cotswolds", "fa", "GB")).toBe("کاتسوولدز");
    // Where the site itself was split — the region label كيبك against كيبيك in the running text —
    // Arabic media usage decided, and the region label followed.
    expect(localizedCity("Quebec City", "ar", "CA")).toBe("مدينة كيبيك");
    expect(localizedRegion("Quebec", "ar")).toBe("كيبيك");
  });

  it("makes the new spellings findable in the search box (reverse lookup)", () => {
    expect(canonicalEnglishName("بالي")).toBe("Bali");
    expect(canonicalEnglishName("سیسیل")).toBe("Sicily");
  });
});
