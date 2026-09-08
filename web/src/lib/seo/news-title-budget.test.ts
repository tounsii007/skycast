import { describe, expect, it } from "vitest";
import { BUNDESLAND_TOPICS, bundeslandHasLocale, bundeslandMetaTitleRaw } from "./bundesland-news";
import { SEO_LANGS } from "./i18n-seo";
import { absoluteTitle, titleWidth, TITLE_BUDGET, TITLE_BODY_BUDGET } from "./title-clamp";

const LANGS = ["en", ...SEO_LANGS];
const SEPS = [" — ", " – ", "——", " - ", "：", ": "];
const hatSchwanz = (s: string) => SEPS.some((x) => { const i = s.indexOf(x); return i > 0 && i + x.length < s.length; });
const BRAND = " — Weathervio";

/**
 * Der Titel-Boden der /weather-news-Ranglisten.
 *
 * Bis zum 08.09.2026 klammerte `bundeslandCopy` jeden metaTitle auf 49 Einheiten, weil die
 * Titelvorlage 13 Zeichen Marke anhaengt — und `clampTitle` schuetzt die Marke, indem es den
 * BESCHREIBENDEN SCHWANZ streicht. Die Muttersprachler hatten 10.601 Ganzland-Titel mit einem
 * Median von 52 Einheiten geschrieben; 6.076 davon gingen ohne ihre zweite Haelfte raus.
 * `ar/snow-finland` lag EINE Einheit ueber dem Boden und verlor dafuer 30.
 *
 * Die Messfalle, die das zwei Wochen lang verdeckt hat: wer `clampTitle` auf das Ergebnis von
 * `bundeslandCopy` anwendet, misst nichts — Klammern ist idempotent, und die Verkuerzung sieht
 * aus, als faende sie nicht statt. Der Vergleich muss gegen die QUELLE laufen.
 */
describe("Titelbudget der weather-news-Ranglisten", () => {
  const paare: Array<{ lang: string; slug: string; roh: string }> = [];
  for (const lang of LANGS) {
    for (const t of BUNDESLAND_TOPICS) {
      if (lang !== "en" && !bundeslandHasLocale(t, lang)) continue;
      paare.push({ lang, slug: t.slug, roh: bundeslandMetaTitleRaw(t, lang) });
    }
  }

  it("findet die Titel (schuetzt den Filter selbst)", () => {
    expect(paare.length).toBeGreaterThan(10_000);
  });

  it("kein ausgelieferter Titel ueberschreitet die volle SERP-Breite", () => {
    const zuBreit = paare.filter((p) => titleWidth(absoluteTitle(p.roh)) > TITLE_BUDGET);
    expect(zuBreit.map((p) => `${p.lang}/${p.slug}`)).toEqual([]);
  });

  it("kein Titel verliert seinen beschreibenden Schwanz", () => {
    const verloren = paare.filter((p) => hatSchwanz(p.roh) && !hatSchwanz(absoluteTitle(p.roh)));
    expect(verloren.slice(0, 12).map((p) => `${p.lang}/${p.slug}`)).toEqual([]);
  });

  it("haengt die Marke an, wo sie noch passt — und nur dort", () => {
    for (const p of paare) {
      const voll = absoluteTitle(p.roh);
      const koerper = voll.endsWith(BRAND) ? voll.slice(0, -BRAND.length) : voll;
      if (voll.endsWith(BRAND)) expect(titleWidth(koerper), `${p.lang}/${p.slug}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      else expect(titleWidth(koerper), `${p.lang}/${p.slug} ohne Marke, obwohl sie passen wuerde`).toBeGreaterThan(TITLE_BODY_BUDGET);
    }
  });

  it("laesst kurze Titel unveraendert — nur die Marke kommt dazu", () => {
    const kurz = paare.filter((p) => titleWidth(p.roh) <= TITLE_BODY_BUDGET);
    expect(kurz.length).toBeGreaterThan(3_000);
    for (const p of kurz.slice(0, 500)) expect(absoluteTitle(p.roh)).toBe(`${p.roh}${BRAND}`);
  });

  it("erzeugt innerhalb einer Sprache keine doppelten Titel", () => {
    const jeSprache = new Map<string, Map<string, string>>();
    const doppelt: string[] = [];
    for (const p of paare) {
      const m = jeSprache.get(p.lang) ?? new Map<string, string>();
      const voll = absoluteTitle(p.roh);
      // Zwei Themen desselben Ortes (Hitze/Sturm) sind verschieden; gleiche Titel waeren ein Fehler.
      if (m.has(voll)) doppelt.push(`${p.lang}: "${voll}" (${m.get(voll)} + ${p.slug})`);
      m.set(voll, p.slug);
      jeSprache.set(p.lang, m);
    }
    expect(doppelt.slice(0, 10)).toEqual([]);
  });
});
