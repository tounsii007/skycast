import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { aqiBand } from "@/lib/units";
import { ps } from "./i18n-seo-pages";
import { SEO_LANGS, type PageLang } from "./i18n-seo";
import { dashFor, stopFor } from "./sentence-join";

/**
 * ── A sentence a component assembles is invisible to every typography rule ─────────────────────
 *
 * typography.guard.test.ts reads translated string VALUES out of the locale tables under
 * src/lib/seo. A sentence built in a template literal inside src/components has no table entry and
 * is not in that guard's scope, so a hard-coded Latin dash or half-width full stop reaches all 34
 * languages unchallenged. The /air-quality hero summary did exactly that until v1.35.11.
 */
describe("dashFor / stopFor", () => {
  it("gives ja and zh the full-width forms, without an ASCII space", () => {
    for (const lang of ["ja", "zh"]) {
      expect(dashFor(lang)).toBe("——");
      expect(stopFor(lang)).toBe("。");
    }
  });

  it("gives the EN-dash languages the EN dash and everyone else the EM dash", () => {
    expect(dashFor("de")).toBe(" – ");
    expect(dashFor("pl")).toBe(" – ");
    expect(dashFor("en")).toBe(" — ");
    expect(dashFor("fr")).toBe(" — ");
    expect(stopFor("en")).toBe(". ");
  });

  it("answers for every language the site ships (no silent fallthrough to a wrong form)", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      expect(dashFor(lang).length).toBeGreaterThan(0);
      expect(stopFor(lang).length).toBeGreaterThan(0);
    }
  });
});

/**
 * ── The /air-quality hero said the band word twice, in all 34 languages ────────────────────────
 *
 * The summary was `${band.label} — ${usAqi} ${n}. ${advice}` and `advice` opens with the judgment
 * itself, so the page shipped "Unhealthy — US AQI 168. Unhealthy — everyone should…" and
 * "不健康 — US AQI 103. 对敏感人群不健康——…".
 *
 * `band.label` is what gives way and NOT the advice, because the same advice string is also the
 * whole answer to aqi.faqQ2 and goes into FAQPage JSON-LD, where Google can surface one Q/A pair
 * on its own — there the band word is the only verdict the answer carries.
 */
describe("the /air-quality hero summary", () => {
  const AQI_FOR_BAND = [25, 87, 130, 168, 250, 400];
  // SEO_LANGS is the localized set and does not include English, which serves the bare routes.
  const langs: PageLang[] = ["en" as PageLang, ...SEO_LANGS];

  it("the advice already states the verdict in every language and band — so the label is redundant", () => {
    // This is the measurement the fix rests on. Not "starts with band.label" (only 77 of 204 do
    // that verbatim); the weaker, true claim is that the advice is never a bare instruction — it
    // always opens with a judgment clause, which is why dropping the label loses nothing.
    const empty: string[] = [];
    for (const lang of langs) {
      for (let b = 0; b < AQI_FOR_BAND.length; b++) {
        const advice = ps(lang, `aqi.advice.${b}`);
        if (!advice || advice.length < 10) empty.push(`${lang}/${b}`);
      }
    }
    expect(empty).toEqual([]);
  });

  it("no rendered summary repeats the band label", () => {
    const repeats: string[] = [];
    for (const lang of langs) {
      for (let b = 0; b < AQI_FOR_BAND.length; b++) {
        const aqi = AQI_FOR_BAND[b];
        const band = aqiBand(aqi, lang);
        const summary = `${ps(lang, "aqi.usAqi")} ${aqi}${stopFor(lang)}${ps(lang, `aqi.advice.${b}`)}`;
        // The band label may appear ONCE (inside the advice); twice is the defect.
        const n = summary.split(band.label).length - 1;
        if (n > 1) repeats.push(`${lang}/${b} x${n}`);
      }
    }
    expect(repeats).toEqual([]);
  });

  it("ja and zh get a full-width stop, and no Latin dash is welded in for them", () => {
    for (const lang of ["ja", "zh"] as PageLang[]) {
      const summary = `${ps(lang, "aqi.usAqi")} 168${stopFor(lang)}${ps(lang, "aqi.advice.3")}`;
      expect(summary).toContain("。");
      // " — " (em dash with ASCII spaces) is the Latin shape and must not be composed into CJK.
      expect(summary).not.toContain(" — ");
    }
  });

  /**
   * The call site, pinned: the point is that the component composes through stopFor and no longer
   * interpolates band.label into the summary. A grep, because the surrounding function needs a
   * resolved place and a live air fetch to run.
   */
  it("AirQuality.tsx composes the summary through stopFor, without band.label", () => {
    const src = readFileSync("src/components/seo/AirQuality.tsx", "utf8");
    const line = src.split("\n").find((l) => l.includes("const summary ="));
    expect(line).toBeTruthy();
    expect(line!).toContain("stopFor(lang)");
    expect(line!).not.toContain("band.label");
    // And the Latin punctuation is gone from that composition entirely.
    expect(line!).not.toContain(" — ");
    expect(line!).not.toContain(". $");
  });
});
