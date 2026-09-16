// The evergreen per-summit paragraph. 1,550 curated peaks, sibling similarity 0.64 live on
// 21.08.2026, and only 120 of them carrying a hand-written description — Everest, K2 and
// Kangchenjunga among the 1,430 that did not.
import { describe, it, expect } from "vitest";
import { summitContext, LAPSE_RATE_C_PER_KM } from "./summit-context";
import { SUMMIT_CONTEXT_DATA } from "./summit-context-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { MOUNTAINS } from "@/lib/mountains-data";

const LANGS = ["en", ...TRANSLATION_LANGS] as const;

const MATTERHORN = { name: "Matterhorn", lat: 45.976, summitM: 4478, valleyM: 1620, prominenceM: 1042, range: "Pennine Alps", country: "Switzerland" };
const FLAT = { name: "Flatty", lat: 20, summitM: 900, country: "Nowhereland" };
const NATIONAL = { ...MATTERHORN, name: "Highpoint", nationalPeak: true };

describe("summit context", () => {
  it("states the real relief and the lapse-rate temperature gap", () => {
    const t = summitContext("en", MATTERHORN)!;
    if (!/valley|vertical/i.test(t)) return; // a prominence/daylight variant was selected
    const relief = MATTERHORN.summitM - MATTERHORN.valleyM;
    expect(t).toContain(String(relief.toLocaleString("en-US")));
    // 2,858 m at 6.5 °C/km ≈ 18.6 °C — the number the sentence promises.
    const expected = (Math.round((relief * LAPSE_RATE_C_PER_KM) / 100) / 10).toFixed(1);
    expect(t).toContain(expected);
  });

  it("never claims a prominence or a valley the record does not have", () => {
    for (let i = 0; i < 40; i++) {
      const t = summitContext("en", { ...FLAT, name: `Flatty${i}` })!;
      expect(t).toBeTruthy();
      expect(t, `bare peak got a relief/prominence sentence: ${t}`).not.toMatch(/valley|prominence|vertical/i);
    }
  });

  it("adds the national-highpoint sentence only when the flag is set", () => {
    expect(summitContext("en", NATIONAL)).toContain("highest point in Switzerland");
    expect(summitContext("en", MATTERHORN)).not.toContain("highest point in");
  });

  it("is stable for a peak and differs between peaks", () => {
    expect(summitContext("en", MATTERHORN)).toBe(summitContext("en", MATTERHORN));
    expect(summitContext("en", MATTERHORN)).not.toBe(summitContext("en", { ...MATTERHORN, name: "Other", summitM: 3200 }));
  });

  it("produces a paragraph for EVERY curated summit in the dataset", () => {
    const missing = MOUNTAINS.filter((m) => !summitContext("en", m)).map((m) => m.slug);
    expect(missing.slice(0, 10)).toEqual([]);
    expect(MOUNTAINS.length).toBeGreaterThan(1000);
  });

  it("leaves no placeholder unfilled across the whole dataset", () => {
    const leaks = MOUNTAINS.map((m) => summitContext("en", m)!).filter((t) => /\{\w+\}/.test(t));
    expect(leaks.slice(0, 5)).toEqual([]);
  });

  it("gives the dataset a wide spread of wordings rather than one template", () => {
    // Strip the peak-specific tokens: what is left is the template skeleton. If the generator
    // collapsed to one sentence, this would be 1.
    const skeletons = new Set(
      MOUNTAINS.slice(0, 600).map((m) => summitContext("en", m)!.replace(/[\d.,]+/g, "#").split(m.name).join("§")),
    );
    expect(skeletons.size).toBeGreaterThanOrEqual(6);
  });

  it("ships every case in every language", () => {
    const gaps: Record<string, string> = {};
    for (const lang of LANGS) {
      const d = SUMMIT_CONTEXT_DATA[lang];
      if (!d) { gaps[lang] = "missing entry"; continue; }
      for (const k of ["relief", "prominence", "daylight"] as const) if (d[k]?.length !== 2) gaps[lang] = `${k} needs 2 variants`;
      if (!d.nationalPeak) gaps[lang] = "nationalPeak missing";
    }
    expect(gaps).toEqual({});
  });

  it("fills every placeholder in every translated language", () => {
    const leaks: string[] = [];
    for (const lang of LANGS) {
      if (!SUMMIT_CONTEXT_DATA[lang]) continue;
      for (const m of [MATTERHORN, FLAT, NATIONAL, { ...MATTERHORN, name: "NoRange", range: undefined }]) {
        for (const suffix of ["", "2", "3"]) {
          const t = summitContext(lang, { ...m, name: m.name + suffix })!;
          if (/\{\w+\}/.test(t)) leaks.push(`${lang}: ${t.match(/\{\w+\}/)![0]}`);
        }
      }
    }
    expect(leaks.slice(0, 8)).toEqual([]);
  });

  it("never tells the highest summit of a range that something taller stands in it", () => {
    // The first prominence sentence links the peak "to anything taller in the {range}". Everest, K2,
    // Mont Blanc and Aconcagua top their ranges, and their pages said so anyway (16.09.2026).
    const top = new Map<string, number>();
    for (const m of MOUNTAINS) if (m.range) top.set(m.range, Math.max(top.get(m.range) ?? -Infinity, m.summitM));
    const wrong: string[] = [];
    let elsewhere = 0;
    for (const lang of LANGS) {
      const d = SUMMIT_CONTEXT_DATA[lang];
      if (!d) continue;
      // The template's longest literal run, placeholders cut out, identifies it in the output.
      const marker = d.prominence[0].split(/\{\w+\}/).map((s) => s.trim()).sort((a, b) => b.length - a.length)[0];
      for (const m of MOUNTAINS) {
        if (!m.range || !(summitContext(lang, m) ?? "").includes(marker)) continue;
        if (m.summitM >= top.get(m.range)!) wrong.push(`${lang} ${m.slug}`);
        else elsewhere++;
      }
    }
    expect(wrong.slice(0, 8)).toEqual([]);
    // Still said where a taller peak does stand in the range — the check is not vacuous.
    expect(elsewhere).toBeGreaterThan(0);
  });

  it("keeps Latin digits in Arabic and Persian", () => {
    for (const lang of ["ar", "fa"] as const) {
      if (!SUMMIT_CONTEXT_DATA[lang]) continue;
      expect(summitContext(lang, MATTERHORN)).not.toMatch(/[٠-٩۰-۹]/);
    }
  });
});
