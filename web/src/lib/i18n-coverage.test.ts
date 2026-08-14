import { describe, it, expect } from "vitest";
import { LOCALES } from "@/lib/i18n";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";

const LANGS = LOCALES.map((l) => l.code);

describe("UI string tables are complete for every language", () => {
  it("LOCALES lists 35 unique languages", () => {
    expect(LANGS.length).toBe(35);
    expect(new Set(LANGS).size).toBe(35);
  });

  it("every language provides a translation for every English key (STRINGS ∪ EXTRA = what t() resolves)", () => {
    // t() resolves STRINGS[lang] ?? EXTRA[lang] ?? STRINGS.en ?? EXTRA.en, so a
    // value is "available" if it exists in either table for the language.
    const enKeys = Object.keys({ ...EXTRA.en, ...STRINGS.en });
    for (const lang of LANGS) {
      const dict = { ...EXTRA[lang], ...STRINGS[lang] };
      const missing = enKeys.filter((k) => !(k in dict));
      expect(missing, `${lang} would fall back to English for: ${missing.join(", ")}`).toEqual([]);
    }
  });

  it("every language has every English EXTRA key (search / alerts / prompts / metrics)", () => {
    const enKeys = Object.keys(EXTRA.en);
    for (const lang of LANGS) {
      expect(EXTRA[lang], `EXTRA missing language: ${lang}`).toBeTruthy();
      const missing = enKeys.filter((k) => !(k in EXTRA[lang]));
      expect(missing, `${lang} missing EXTRA keys: ${missing.join(", ")}`).toEqual([]);
    }
  });

  it("no translated value is blank", () => {
    for (const lang of LANGS) {
      for (const [k, v] of Object.entries({ ...STRINGS[lang], ...EXTRA[lang] })) {
        expect(v.trim(), `${lang}.${k} is blank`).not.toBe("");
      }
    }
  });

  it("alert placeholders survive translation in every language", () => {
    const checks: [string, string][] = [
      ["alert.flood.d", "{mm}"],
      ["alert.wind.d", "{gust}"],
      ["alert.heat.d", "{temp}"],
      ["alert.uv.d", "{uv}"],
      ["alert.air.d", "{aqi}"],
    ];
    for (const lang of LANGS) {
      for (const [key, ph] of checks) {
        expect(EXTRA[lang]?.[key] ?? "", `${lang}.${key} dropped ${ph}`).toContain(ph);
      }
    }
  });
});

describe("switching language actually changes values (no accidental English copies)", () => {
  it("distinctive labels differ from English in de / fr / it", () => {
    const sample = ["nav.overview", "m.humidity", "sec.fifteenDay", "lbl.feelsLike"];
    for (const key of sample) {
      expect(STRINGS.de[key], `de ${key}`).not.toBe(STRINGS.en[key]);
      expect(STRINGS.fr[key], `fr ${key}`).not.toBe(STRINGS.en[key]);
      expect(STRINGS.it[key], `it ${key}`).not.toBe(STRINGS.en[key]);
    }
  });

  it("the same key resolves to a different string for at least 20 languages", () => {
    // "sec.severe" (Severe weather) has a distinct word in most languages. Resolve
    // the way t() does (EXTRA ∪ STRINGS) — the machine-first languages (ja/zh/…)
    // carry their UI strings in EXTRA, not STRINGS.
    const values = new Set(LANGS.map((l) => ({ ...EXTRA[l], ...STRINGS[l] })["sec.severe"]));
    expect(values.size).toBeGreaterThanOrEqual(20);
  });
});
