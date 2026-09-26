import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ps } from "./i18n-seo-pages";
import { SEO_LANGS, type PageLang } from "./i18n-seo";
import { clampTitle, titleWidth, titleBudgetFor, TITLE_BODY_BUDGET } from "./title-clamp";

/**
 * ── Two ways the clamp used to give up, both silent ────────────────────────────────────────────
 *
 * `clampTitle` searches the separators twice: the first pass demands a head that is INFORMATIVE
 * (says something besides the entity) and FITS; the second accepts any cut that keeps the entity.
 * Whatever the second pass accepts was, by definition, rejected by the first — so it is either a
 * head that is nothing but the entity, or a head that does not fit. Both were returned as-is.
 *
 * Measured 26.09.2026 over the shipped tables, with real long place names:
 *
 *   bare entity                4 (key, language) pairs — it/pt/el/bg `best.metaTitle`, which are
 *                              written entity-first, "{country}: <intent> — <tail>". With a long
 *                              country the informative head misses the budget by ONE unit:
 *                                "Bosnia and Herzegovina: Melhor Tempo Neste Momento"  50 of 49
 *                              so the fallback shipped "Bosnia and Herzegovina" — no keyword, and
 *                              byte-identical across every view built on that country, which is
 *                              how a clamp manufactures a duplicate-title finding.
 *   over budget                135 (key, language, entity) triples, e.g.
 *                                de "Bestes Wetter in Bosnia and Herzegovina gerade jetzt"   52
 *                                fr "La meilleure météo en Bosnia and Herzegovina en ce moment" 57
 *                              i.e. the clamp reported success on a title that still overruns.
 *
 * Both are now handled by the end-trim the function already had for the no-separator case: cut on a
 * word boundary, keep the entity. 4 → 0 and 135 → 0.
 *
 * ── What is deliberately NOT fixed ─────────────────────────────────────────────────────────────
 *
 * 60 titles in the same sweep are still over budget, and all 60 are uncuttable by construction:
 * 57 end WITH the entity (nothing follows it that could be dropped without cutting the entity
 * itself), and 3 — sk/hr `best.metaTitle` — have a lead-in so long that the prefix up to and
 * including the entity already exceeds the budget ("Najlepšie počasie v krajine " is 27 units).
 * `trimTailKeeping` returns those unchanged on purpose: Google's own ellipsis is better than a cut
 * place name. Shortening them means rewriting the copy, which needs a native reader.
 */

const LONG: Record<string, string[]> = {
  country: ["Germany", "Bosnia and Herzegovina", "Central African Republic", "United Arab Emirates"],
  city: ["Berlin", "Santo Domingo Oeste", "Sant Feliu de Guíxols", "Bosconia (Cundinamarca)"],
  region: ["Bavaria", "Municipality of Škocjan", "Provincia de Buenos Aires"],
  place: ["Berlin", "Santo Domingo Oeste"],
  name: ["Berlin", "Santo Domingo Oeste"],
  mountain: ["Zugspitze", "Kangchenjunga South-West Face"],
  spot: ["Hossegor", "Praia do Cabedelo do Douro"],
  beach: ["Praia", "Praia do Cabedelo do Douro"],
  resort: ["Ischgl", "Alpe d'Huez Grand Domaine"],
  airport: ["Frankfurt", "Bella Bella (Campbell Island)"],
  river: ["Rhine", "Rio Grande de Santiago"],
};
const OTHER: Record<string, string> = {
  iata: "FRA", count: "12", n: "12", year: "2026", month: "May", continent: "Europe",
};

const SRC = fileURLToPath(new URL("./i18n-seo-pages.ts", import.meta.url));
const TITLE_KEYS = [...new Set([...readFileSync(SRC, "utf8").matchAll(/^\s*"([a-zA-Z0-9_.]+)":/gm)].map((m) => m[1]))]
  .filter((k) => /\.metaTitle$/.test(k)).sort();
const LANGS: PageLang[] = ["en" as PageLang, ...SEO_LANGS];

/**
 * Fill ONLY the placeholders a template actually carries.
 *
 * This is not tidiness. Passing `city` and `country` together made `entityOf()` pick `city` — the
 * most specific var — for a template that interpolates only `{country}`, so the clamp protected a
 * token that was not in the title. Two full rounds of measurement were thrown away to that: it
 * invented a duplicate-title pair in Portuguese and an 18-entry "bare entity" list, none of which
 * existed. A probe that hands a function arguments no caller would hand it measures the probe.
 */
function placeholdersOf(lang: PageLang, key: string): string[] {
  return [...new Set([...ps(lang, key, {}).matchAll(/\{(\w+)\}/g)].map((m) => m[1]))];
}

function render(lang: PageLang, key: string, entityPh: string | undefined, entity: string): string {
  const vars: Record<string, string> = {};
  for (const p of placeholdersOf(lang, key)) {
    vars[p] = p === entityPh ? entity : LONG[p]?.[0] ?? OTHER[p] ?? "X";
  }
  return ps(lang, key, vars).trim();
}

interface Rendered { lang: PageLang; key: string; entity: string; entityPh?: string; out: string }

function sweep(): Rendered[] {
  const out: Rendered[] = [];
  for (const lang of LANGS) {
    for (const key of TITLE_KEYS) {
      const phs = placeholdersOf(lang, key);
      const entityPh = phs.find((p) => p in LONG);
      for (const entity of entityPh ? LONG[entityPh] : ["-"]) {
        const s = render(lang, key, entityPh, entity);
        if (!s || s === key || s.includes("{")) continue;
        out.push({ lang, key, entity, entityPh, out: s });
      }
    }
  }
  return out;
}

const ALL = sweep();

describe("no view title collapses to the bare entity", () => {
  it("the sweep really covers the corpus", () => {
    expect(TITLE_KEYS.length).toBeGreaterThanOrEqual(35);
    expect(LANGS.length).toBeGreaterThanOrEqual(34);
    expect(ALL.length).toBeGreaterThan(3000);
  });

  it("no rendered title is nothing but the place name", () => {
    const bare = ALL.filter((r) => r.entityPh && r.out === r.entity).map((r) => `${r.lang} ${r.key} "${r.entity}"`);
    expect(bare).toEqual([]);
  });

  it("the four that used to collapse now keep a keyword", () => {
    for (const lang of ["it", "pt", "el", "bg"] as PageLang[]) {
      const out = render(lang, "best.metaTitle", "country", "Bosnia and Herzegovina");
      expect(out).not.toBe("Bosnia and Herzegovina");
      expect(out.startsWith("Bosnia and Herzegovina")).toBe(true); // the entity survives, first
      expect(titleWidth(out)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

describe("no view title exceeds its own budget while something is still droppable", () => {
  it("every over-budget title is one the clamp cannot shorten without cutting the place name", () => {
    const unexplained: string[] = [];
    for (const r of ALL) {
      if (titleWidth(r.out) <= titleBudgetFor(r.key)) continue;
      // Uncuttable by construction: nothing follows the entity, or the prefix up to and including
      // the entity already fills the budget. Anything else is a clamp that gave up too early.
      const endsWithEntity = !!r.entityPh && r.out.endsWith(r.entity);
      const at = r.entityPh ? r.out.indexOf(r.entity) : -1;
      const prefixTooWide = at >= 0 && titleWidth(r.out.slice(0, at + r.entity.length)) > titleBudgetFor(r.key);
      if (!endsWithEntity && !prefixTooWide) {
        unexplained.push(`${r.lang} ${r.key} w=${titleWidth(r.out)}/${titleBudgetFor(r.key)} "${r.out}"`);
      }
    }
    expect(unexplained).toEqual([]);
  });
});

describe("clampTitle, on the shapes that drove the change", () => {
  it("end-trims an entity-first title instead of returning the entity alone", () => {
    const s = "Bosnia and Herzegovina: Melhor Tempo Neste Momento — Ranking de Cidades em Direto";
    const out = clampTitle(s, TITLE_BODY_BUDGET, "Bosnia and Herzegovina");
    expect(out).not.toBe("Bosnia and Herzegovina");
    expect(titleWidth(out)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
  });

  it("end-trims an over-budget head instead of shipping it", () => {
    const s = "Bestes Wetter in Bosnia and Herzegovina gerade jetzt – Live-Städteranking";
    const out = clampTitle(s, TITLE_BODY_BUDGET, "Bosnia and Herzegovina");
    expect(titleWidth(out)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    expect(out).toContain("Bosnia and Herzegovina");
    expect(out.length).toBeGreaterThan("Bosnia and Herzegovina".length);
  });

  it("still leaves a title alone when the entity ends it (Google's ellipsis beats a cut name)", () => {
    const s = "Índice de actividades al aire libre en Bosconia (Cundinamarca)";
    expect(clampTitle(s, TITLE_BODY_BUDGET, "Bosconia (Cundinamarca)")).toBe(s);
  });

  it("does not touch a title that already fits", () => {
    const s = "Best Weather in Germany Right Now — Live City Ranking";
    expect(clampTitle(s, 62, "Germany")).toBe(s);
  });
});
