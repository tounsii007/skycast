import { describe, it, expect } from "vitest";
import { AIR_HISTORY_LOCALES } from "./air-history-locales";
import { AIR_HISTORY_EN, AIR_HISTORY_EN_KEYS, AIR_HISTORY_TRANSLATED } from "./air-history-i18n";
import { SEO_LANGS } from "./i18n-seo";

// Guards the historical air-quality page's native localization: every SEO language must be present,
// complete, keep the same {placeholders}, and (for non-Latin scripts) not be contaminated with
// stray Latin letters — the recurring failure modes of machine/mixed translations.

const placeholders = (s: string): Set<string> => new Set((s.match(/\{(\w+)\}/g) ?? []).sort());
const eq = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((x) => b.has(x));

// Technical tokens that legitimately appear as Latin/ASCII inside every language's copy.
const TECH = /US AQI|WHO|EU|CAMS|Open-Meteo|PM2[.,]5|PM10|NO₂|O₃|µg\/m³|R²|\{[^}]+\}|\d|[–—·×%()/,.\s:-]/gu;

describe("air-quality-history localization", () => {
  it("covers every SEO language natively (self-canonical twins)", () => {
    const missing = [...SEO_LANGS].filter((l) => !AIR_HISTORY_LOCALES[l as keyof typeof AIR_HISTORY_LOCALES]);
    expect(missing, `languages without a translation: ${missing.join(", ")}`).toEqual([]);
    // AIR_HISTORY_TRANSLATED must equal exactly the SEO language set.
    expect([...AIR_HISTORY_TRANSLATED].sort()).toEqual([...SEO_LANGS].sort());
  });

  it("each locale has every key and preserves the {placeholders}", () => {
    for (const [lang, dict] of Object.entries(AIR_HISTORY_LOCALES)) {
      const d = dict as Record<string, string>;
      for (const key of AIR_HISTORY_EN_KEYS) {
        expect(d[key], `${lang}.${key} missing`).toBeTypeOf("string");
        expect(d[key].trim().length, `${lang}.${key} empty`).toBeGreaterThan(0);
        expect(eq(placeholders(d[key]), placeholders(AIR_HISTORY_EN[key])), `${lang}.${key} placeholder drift`).toBe(true);
      }
    }
  });

  it("Cyrillic/Greek locales are not contaminated with stray Latin letters", () => {
    const nonLatin = ["ru", "uk", "bg", "el"] as const;
    const offenders: string[] = [];
    for (const lang of nonLatin) {
      const d = AIR_HISTORY_LOCALES[lang] as Record<string, string> | undefined;
      if (!d) continue;
      for (const key of AIR_HISTORY_EN_KEYS) {
        const stray = d[key].replace(TECH, "").match(/[A-Za-z]/g);
        if (stray) offenders.push(`${lang}.${key} → "${d[key]}" [stray: ${stray.join("")}]`);
      }
    }
    expect(offenders, offenders.join("\n")).toEqual([]);
  });
});
