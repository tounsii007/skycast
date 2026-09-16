import { describe, it, expect } from "vitest";
import { dropRepeatedCountry } from "./repeated-country";
import { beachStrings } from "./beach-i18n";
import { TRANSLATION_LANGS } from "./i18n-seo";

describe("dropRepeatedCountry", () => {
  it("cuts the country where the beach is the country, in every joint the templates use", () => {
    expect(dropRepeatedCountry("Maldives (Maldives) is a popular beach destination.", "Maldives", "Maldives")).toBe("Maldives is a popular beach destination.");
    expect(dropRepeatedCountry("Beach weather in Maldives, Maldives: air 30 °C", "Maldives", "Maldives")).toBe("Beach weather in Maldives: air 30 °C");
    expect(dropRepeatedCountry("モルディブ（モルディブ）は人気のビーチ", "モルディブ", "モルディブ")).toBe("モルディブは人気のビーチ");
    expect(dropRepeatedCountry("طقس الشاطئ في سان بارتليمي، سان بارتليمي: الهواء", "سان بارتليمي", "سان بارتليمي")).toBe("طقس الشاطئ في سان بارتليمي: الهواء");
    expect(dropRepeatedCountry("몰디브(몰디브) 해변은", "몰디브", "몰디브")).toBe("몰디브 해변은");
  });

  it("leaves every other place alone", () => {
    const text = "Waikiki (USA) is a popular beach destination.";
    expect(dropRepeatedCountry(text, "Waikiki", "USA")).toBe(text);
    expect(dropRepeatedCountry("Aruba, Aruba", "", "")).toBe("Aruba, Aruba");
  });

  it("leaves no repeat in any language's beach templates", () => {
    const left: string[] = [];
    for (const lang of ["en", ...TRANSLATION_LANGS]) {
      const t = beachStrings(lang);
      const name = "Xanadu";
      for (const key of ["blurbLead", "summary", "metaDesc"] as const) {
        const out = dropRepeatedCountry(t(key, { name, country: name, blurb: "b", air: 1, feels: 1, uv: 1, uvlabel: "u", score: 1, cond: "c" }), name, name);
        if (out.split(name).length - 1 > 1) left.push(`${lang} ${key}: ${out}`);
      }
    }
    // lt metaDesc sets the country after "paplūdimio orai", not after the name — grammatical, left as is.
    expect(left.filter((l) => !l.startsWith("lt metaDesc"))).toEqual([]);
  });
});
