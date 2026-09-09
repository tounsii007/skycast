import { describe, expect, it } from "vitest";
import { BUNDESLAND_TOPICS, bundeslandHasLocale, bundeslandMetaTitleRaw } from "./bundesland-news";
import { SEO_LANGS } from "./i18n-seo";
import { absoluteTitle, fullWidthTitle, titleWidth, TITLE_BUDGET, TITLE_BODY_BUDGET } from "./title-clamp";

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

  // ACHTUNG, MESSFALLE: `hatSchwanz` auf dem FERTIGEN Titel pruefen macht den Test wertlos —
  // das angehaengte " — Weathervio" ist selbst ein Trenner und erfuellt die Bedingung, auch wenn
  // der echte Schwanz weg ist. Die erste Fassung dieses Tests meldete deshalb "0 verlieren ihren
  // Schwanz", waehrend es in Wahrheit 909 waren. Immer den Markenzusatz abschneiden.
  const koerperVon = (voll: string) => (voll.endsWith(BRAND) ? voll.slice(0, -BRAND.length) : voll);

  it("verliert einen Schwanz NUR, wenn die Quelle selbst ueber der vollen Breite liegt", () => {
    const unerklaert = paare.filter((p) => {
      if (!hatSchwanz(p.roh) || hatSchwanz(koerperVon(absoluteTitle(p.roh)))) return false;
      return titleWidth(p.roh) <= TITLE_BUDGET;
    });
    expect(unerklaert.slice(0, 12).map((p) => `${p.lang}/${p.slug}`)).toEqual([]);
  });

  it("haelt den Rest-Verlust auf dem gemessenen Stand (Ratsche)", () => {
    // 909 Quellen sind laenger als 62 Einheiten und koennen ihren Schwanz nicht behalten, ohne
    // gekuerzt zu werden — dagegen hilft nur Umschreiben, nicht das Budget. Vorher, am 49er
    // Boden, waren es 6.076. Die Ratsche faengt jede Verschlechterung.
    const verloren = paare.filter((p) => hatSchwanz(p.roh) && !hatSchwanz(koerperVon(absoluteTitle(p.roh))));
    expect(verloren.length).toBeLessThanOrEqual(909);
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

/**
 * Die Social-Felder tragen KEINE Marke — also darf sie ihnen auch nicht vom Budget abgezogen
 * werden. Das war beim ersten Durchgang uebersehen: der SERP-Titel bekam seine Haelfte zurueck,
 * `openGraph.title` und `twitter.title` blieben auf dem 49er-Boden und zahlten weiter eine
 * Markensteuer, die in diesem Zusammenhang niemand erhebt.
 */
describe("Social-Titel zahlen keine Markensteuer", () => {
  const roh: string[] = [];
  for (const lang of LANGS) {
    for (const t of BUNDESLAND_TOPICS) {
      if (lang !== "en" && !bundeslandHasLocale(t, lang)) continue;
      roh.push(bundeslandMetaTitleRaw(t, lang));
    }
  }

  it("traegt nie die Marke", () => {
    expect(roh.filter((r) => fullWidthTitle(r).includes(BRAND)).length).toBe(0);
  });

  it("bleibt in der vollen SERP-Breite", () => {
    expect(roh.filter((r) => titleWidth(fullWidthTitle(r)) > TITLE_BUDGET).length).toBe(0);
  });

  it("verliert einen Schwanz nur bei einer Quelle ueber der vollen Breite", () => {
    const unerklaert = roh.filter((r) => hatSchwanz(r) && !hatSchwanz(fullWidthTitle(r)) && titleWidth(r) <= TITLE_BUDGET);
    expect(unerklaert.slice(0, 8)).toEqual([]);
  });

  it("ist nie kuerzer als der Koerper des Seitentitels", () => {
    for (const r of roh.slice(0, 800)) {
      const voll = absoluteTitle(r);
      const koerper = voll.endsWith(BRAND) ? voll.slice(0, -BRAND.length) : voll;
      expect(fullWidthTitle(r)).toBe(koerper);
    }
  });
});
