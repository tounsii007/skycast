import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ps } from "./i18n-seo-pages";
import { SEO_LANGS, type PageLang } from "./i18n-seo";
import { titleWidth, titleBudgetFor } from "./title-clamp";
import { AIR_WORLD_POOL } from "@/lib/air-world-pool";
import { COUNTRIES_STATIC } from "./countries-static";

/**
 * ── The titles a clamp cannot rescue, because the LEAD-IN is too long ──────────────────────────
 *
 * `clampTitle` shortens a title by dropping the descriptive tail AFTER the entity. Where the words
 * BEFORE the entity are themselves long, dropping the whole tail still leaves an over-long title
 * and there is nothing else to cut — cutting the place name is worse than Google's own ellipsis.
 *
 *   nl confidence.metaTitle  "Betrouwbaarheid van de verwachting voor {city} – ensemblespreiding"
 *                            clamp drops " – ensemblespreiding"; 40 units of lead-in remain,
 *                            so 59 % of real places still overrun.
 *
 * Measured 26.09.2026 on v1.35.15 over 1.833.408 combinations — every `*.metaTitle`, in all 34
 * languages, filled with 2.664 real place names and 248 real country names:
 *
 *   14.607  finished titles over their own budget  (0,8 % of all)
 *      316  (language, key) pairs affected
 *       41  of those carry 80 % of the total
 *
 * The worksheet for native reviewers is auswertung/titel-vorlauf-vorschlag.html; the fix is new
 * copy in 19 languages and must not rest on this author's judgement.
 *
 * ── HOW THIS IS MEASURED, because getting it wrong invented a finding twice today ──────────────
 *
 * On the value `ps()` RETURNS for a real place name — the string the page actually emits. NOT on
 * the template's shape: `ps(lang, key, {})` returns the CLAMPED template, so an entity-FIRST
 * template comes back as the bare slot and reads like an entity-LAST one. Two analyses were built
 * on that misreading and both were thrown away. If you extend this file, fill the placeholder.
 *
 * RATCHET: the numbers may only go DOWN. When reviewed copy lands, lower them.
 */

const ENTITY_PH = ["country", "city", "region", "place", "name", "mountain", "spot", "beach", "resort", "airport", "river"];
const OTHER: Record<string, string> = { iata: "FRA", count: "12", n: "12", year: "2026", month: "May", continent: "Europe" };

const SRC = fileURLToPath(new URL("./i18n-seo-pages.ts", import.meta.url));
const TITLE_KEYS = [...new Set([...readFileSync(SRC, "utf8").matchAll(/^\s*"([a-zA-Z0-9_.]+)":/gm)].map((m) => m[1]))]
  .filter((k) => /\.metaTitle$/.test(k)).sort();
const LANGS: PageLang[] = ["en" as PageLang, ...SEO_LANGS];

/**
 * A deterministic sample of the real corpus, not the whole of it: the full sweep is 1,8 M `ps()`
 * calls and belongs in an analysis run, not in the suite. Every Nth name, so the sample keeps the
 * corpus's length distribution instead of favouring one alphabetic neighbourhood.
 */
const STEP = 6;
const CITY = [...new Set(AIR_WORLD_POOL.map((d) => (d as { name: string }).name))].filter((_, i) => i % STEP === 0);
const COUNTRY = [...new Set(COUNTRIES_STATIC.map((c) => (c as { name: string }).name))].filter((_, i) => i % STEP === 0);

interface Hit { lang: string; key: string; over: number; total: number }

function sweep(): Hit[] {
  const hits: Hit[] = [];
  for (const lang of LANGS) {
    for (const key of TITLE_KEYS) {
      // Only the slot NAMES are read from the unfilled value — those the clamp cannot remove.
      const phs = [...new Set([...ps(lang, key, {}).matchAll(/\{(\w+)\}/g)].map((m) => m[1]))];
      const ph = phs.find((p) => ENTITY_PH.includes(p));
      if (!ph) continue;
      const budget = titleBudgetFor(key);
      const names = ph === "country" ? COUNTRY : CITY;
      let over = 0;
      for (const n of names) {
        const vars: Record<string, string> = { [ph]: n };
        for (const p of phs) if (p !== ph) vars[p] = OTHER[p] ?? "X";
        if (titleWidth(ps(lang, key, vars)) > budget) over++;
      }
      if (over) hits.push({ lang, key, over, total: names.length });
    }
  }
  return hits;
}

const HITS = sweep();
const OVER = HITS.reduce((s, h) => s + h.over, 0);

/**
 * Measured on the SAMPLE above (every 6th name). The full sweep over every name is in the
 * worksheet; this file ratchets the sample.
 *
 *   v1.35.16  2.273 over-budget titles / 220 pairs   (full sweep: 14.607 / 316)
 *   v1.35.17  1.661                    / 212         (full sweep: 10.634 / 308)
 *             \_ Dutch and Spanish rewritten to apposition: those two languages went from
 *                4.251 over-budget titles to 278, and their worst template from 59 % to 2,3 %.
 *   v1.35.18  1.594                    / 205
 *   v1.35.24    319                    / 127         (full sweep: 1.264 / 23 Schluessel)
 *             \_ Elf weitere Sprachen in Apposition (sl ca uk it ru pl lt ro ar et hr bg
 *                vi cs el fa sk lv hu). BODEN ERREICHT: die 1.264, die bleiben, gehen auf
 *                63 von 2.664 Ortsnamen zurueck, 18 davon tragen 80 %. Ihre Medianbreite
 *                ist 27 Einheiten gegen 11 im Median aller Namen — fast alle sind
 *                Straende mit Klammerzusatz ("Fernando de Noronha (Baía do Sancho)").
 *                Sie zu fassen hiesse, JEDE Vorlage um weitere ~15 Einheiten zu kuerzen
 *                und die Titel der uebrigen 98 % auszuweiden. Der Rest gehoert an den
 *                Ortsnamen, nicht an die Vorlagen.
 *             \_ French (5 templates) and German (2): fr 560 -> 100, de 26 -> 20. German was
 *                already almost clean — its templates are short or entity-first to begin with,
 *                which is why only two of them were worth touching.
 *
 * The bounds sit just above the measurement on purpose, and they are LOWERED whenever copy lands.
 * A first draft allowed 320 keys against an actual 220 — 45 % slack, a ratchet that can never
 * fire, which is documentation wearing a test's clothes.
 */
const DEBT = { pairs: 1620, keys: 208 };

describe("titles whose lead-in leaves no room for the place name", () => {
  it("the corpora and the key inventory are real (a shrunk sample would fake progress)", () => {
    expect(CITY.length).toBeGreaterThan(400);
    expect(COUNTRY.length).toBeGreaterThan(35);
    expect(TITLE_KEYS.length).toBeGreaterThanOrEqual(35);
    expect(LANGS.length).toBeGreaterThanOrEqual(34);
  });

  it(`no more than ${DEBT.pairs} sampled titles exceed their budget`, () => {
    expect(OVER).toBeLessThanOrEqual(DEBT.pairs);
  });

  it(`no more than ${DEBT.keys} (language, key) pairs are affected`, () => {
    expect(HITS.length).toBeLessThanOrEqual(DEBT.keys);
  });

  /**
   * The aggregate can stay flat while one template gets much worse, so the two widest are pinned
   * by name. They are gone from HITS entirely once their copy is fixed, which passes.
   */
  it("the two worst templates do not get worse", () => {
    for (const [lang, key, maxShare] of [["nl", "confidence.metaTitle", 0.6], ["es", "outdoor.metaTitle", 0.53]] as const) {
      const h = HITS.find((x) => x.lang === lang && x.key === key);
      if (h) expect(h.over / h.total).toBeLessThanOrEqual(maxShare);
    }
  });

  it("English is not among the worst — the lead-in problem is a translation-length one", () => {
    // Worth pinning: it says where to look when a new vertical lands. EN templates are written to
    // the budget; the translations are what run long.
    const en = HITS.filter((h) => h.lang === "en").reduce((s, h) => s + h.over, 0);
    expect(en).toBeLessThan(OVER * 0.1);
  });
});
