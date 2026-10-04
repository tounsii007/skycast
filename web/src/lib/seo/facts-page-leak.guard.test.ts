// Das Schrift-Kriterium auf die Flaeche, die AUSSERHALB von ps() liegt: die elf
// Faktenmotoren, die Kontext-Tabellen und die sechs Seiten-eigenen Zeichenketten-Tabellen.
//
// WARUM DIESE DATEI UEBERHAUPT ENTSTAND. Die Leck-Runde vom 04.10.2026 hatte eine Liste von
// dreizehn "restlichen Familien". Nachgezaehlt sind es rund vierzig i18n-Module, und rund
// fuenfzig `*-locales.ts` liegen gar nicht auf der ps()-Flaeche. Ein Teil davon laeuft durch
// Accessoren, die schon bewacht sind (beach, ski, hub, bestTime, maps, history in
// accessor-english-leak; climate-risk, air-history, legal, hourly-table, blurbs in
// locale-family-leak; activity, climate-change, countries-hub, event-hub, event-meta, nearby,
// compare-suggest, records-hub in accessor-fn-leak). Die hier waren von KEINEM erreicht.
//
// `hub-faq-locales` und `news-faq-locales` fehlen mit Absicht: die erste hat ihr Englisch
// inline in hub-i18n.ts und ist damit Teil der `hub`-Familie in accessor-english-leak; die
// zweite hat ein Tor je MESSWERT, dessen Rueckfall die LOKALISIERTE allgemeine FAQ ist, nicht
// die englische — `newsFaq` wird darum unten eigens geprueft.
//
// Das Kriterium (gleich dem englischen UND in >= 3 nicht lateinisch schreibenden Sprachen) ist
// in locale-family-leak.guard.test.ts gegen zwei erfundene Familien belegt.
import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { CITY_SITE_FACT_DATA } from "./city-site-facts-locales";
import { CLIMATE_CITY_FACT_DATA } from "./climate-city-facts-locales";
import { CLIMATE_FACT_DATA } from "./compare-climate-facts-locales";
import { FARMING_SITE_FACT_DATA } from "./farming-site-facts-locales";
import { FIRE_SITE_FACT_DATA } from "./fire-site-facts-locales";
import { HEATSTRESS_SITE_FACT_DATA } from "./heatstress-site-facts-locales";
import { MOUNTAIN_SITE_FACT_DATA } from "./mountain-site-facts-locales";
import { NOWCAST_SITE_FACT_DATA } from "./nowcast-site-facts-locales";
import { SOLAR_SITE_FACT_DATA } from "./solar-site-facts-locales";
import { UV_SITE_FACT_DATA } from "./uv-site-facts-locales";
import { WIND_SITE_FACT_DATA } from "./wind-site-facts-locales";
import { COLLECTION_FACT_TEMPLATES } from "./collection-facts-locales";
import { COMPARE_CONTEXT_DATA } from "./compare-context-locales";
import { VERTICAL_CONTEXT_DATA } from "./city-vertical-context-locales";
import { SUMMIT_CONTEXT_DATA } from "./summit-context-locales";
import { VARIANT_TEMPLATES } from "./variant-locales";
import { ACTIVITY_GUIDE_TEMPLATES } from "./activity-guide-locales";
import { FAQ_CITY_EN, fqStr } from "./faq-city-locales";
import { LONGRANGE_EN, lrStr } from "./longrange-locales";
import { SEVERE_EN, severeStr } from "./severe-locales";
import { AIRPORT_EN, apStr } from "./airport-locales";
import { AIRPORT_HUB_EN, airportHubStr } from "./airport-hub-locales";
import { OUTDOOR_HUB_EN, outdoorHubStr } from "./outdoor-hub-locales";
import { COPY_UNDER_REVISION as CITY_FACTS_OFF, citySiteParagraph } from "./city-site-facts";
import { COPY_UNDER_REVISION as CLIMATE_FACTS_OFF, climateCityParagraph } from "./climate-city-facts";
import { NEWS_FAQ_EN, NEWS_FAQ_LOCALES, NEWS_FAQ_METRICS } from "./news-faq";

const NON_LATIN = ["ar", "fa", "ja", "zh", "ko", "el", "ru", "uk", "bg"] as const;
const SURE_AT = 3;

const relevant = (s: unknown): s is string =>
  typeof s === "string" && s.replace(/\{[^}]*\}/g, "").replace(/[\s\d·—–:/,.%°|()-]/g, "").length >= 4;

function flat(v: unknown, p = "", out: Map<string, string> = new Map()): Map<string, string> {
  if (typeof v === "string") { out.set(p || "·", v); return out; }
  if (Array.isArray(v)) { v.forEach((x, i) => flat(x, `${p}[${i}]`, out)); return out; }
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v as Record<string, unknown>)) flat(x, p ? `${p}.${k}` : k, out);
  return out;
}

type Fam = { name: string; look: (l: string) => (k: string) => string; keys: string[]; min: number };

/** Eine Familie aus einer Tabelle Record<lang, …>; der Rueckfall ist je SCHLUESSEL, so wie
 *  die Faktenmotoren ihn machen. */
function tbl(name: string, t: unknown, min: number): Fam {
  const per = new Map<string, Map<string, string>>();
  for (const [lang, sub] of Object.entries((t ?? {}) as Record<string, unknown>)) per.set(lang, flat(sub));
  const en = per.get("en") ?? new Map<string, string>();
  return { name, look: (l) => (k) => per.get(l)?.get(k) ?? en.get(k) ?? k, keys: [...en.keys()], min };
}

const FAMILIES: Fam[] = [
  tbl("compare-climate-facts", CLIMATE_FACT_DATA, 9),
  tbl("farming-site-facts", FARMING_SITE_FACT_DATA, 10),
  tbl("fire-site-facts", FIRE_SITE_FACT_DATA, 13),
  tbl("heatstress-site-facts", HEATSTRESS_SITE_FACT_DATA, 12),
  tbl("mountain-site-facts", MOUNTAIN_SITE_FACT_DATA, 11),
  tbl("nowcast-site-facts", NOWCAST_SITE_FACT_DATA, 23),
  tbl("solar-site-facts", SOLAR_SITE_FACT_DATA, 10),
  tbl("uv-site-facts", UV_SITE_FACT_DATA, 10),
  tbl("wind-site-facts", WIND_SITE_FACT_DATA, 16),
  tbl("collection-facts", COLLECTION_FACT_TEMPLATES, 37),
  tbl("compare-context", COMPARE_CONTEXT_DATA, 6),
  tbl("vertical-context", VERTICAL_CONTEXT_DATA, 71),
  tbl("summit-context", SUMMIT_CONTEXT_DATA, 7),
  tbl("variant", VARIANT_TEMPLATES, 42),
  tbl("activity-guide", ACTIVITY_GUIDE_TEMPLATES, 15),
  { name: "faq-city", look: (l) => (k) => fqStr(l, k), keys: Object.keys(FAQ_CITY_EN), min: 43 },
  { name: "longrange", look: (l) => (k) => lrStr(l, k), keys: Object.keys(LONGRANGE_EN), min: 28 },
  { name: "severe", look: (l) => (k) => severeStr(l, k), keys: Object.keys(SEVERE_EN), min: 23 },
  { name: "airport", look: (l) => (k) => apStr(l, k), keys: Object.keys(AIRPORT_EN), min: 130 },
  { name: "airport-hub", look: (l) => (k) => airportHubStr(l, k), keys: Object.keys(AIRPORT_HUB_EN), min: 4 },
  { name: "outdoor-hub", look: (l) => (k) => outdoorHubStr(l, k), keys: Object.keys(OUTDOOR_HUB_EN), min: 2 },
];

function lecksOf(fam: Pick<Fam, "look" | "keys">): string[] {
  const en = fam.look("en");
  const out: string[] = [];
  for (const k of fam.keys) {
    const v = en(k);
    if (!relevant(v)) continue;
    const nl = NON_LATIN.filter((l) => fam.look(l)(k) === v);
    if (nl.length >= SURE_AT) {
      const all = SEO_LANGS.filter((l) => fam.look(l)(k) === v);
      out.push(`${k} (${all.length} Sprachen, ${nl.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 64)}`);
    }
  }
  return out;
}

describe.each(FAMILIES)("$name", (fam) => {
  it("findet den englischen Quellvorrat ueberhaupt", () => {
    const rel = fam.keys.filter((k) => relevant(fam.look("en")(k))).length;
    expect(rel, `${fam.name}: nur ${rel} relevante von ${fam.keys.length}`).toBeGreaterThanOrEqual(fam.min);
  });

  it("kein Satz ist in >= 3 nicht-lateinischen Sprachen englisch", () => {
    const lecks = lecksOf(fam);
    expect(lecks, `${fam.name}:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});

// DIE ZWEI ABGESCHALTETEN MOTOREN.
//
// city-site-facts (10 Schluessel) und climate-city-facts (8) stehen in ALLEN 33 Sprachen auf
// Englisch — und das ist richtig so: beide Dateien tragen `COPY_UNDER_REVISION = true`, weil
// ihre Saetze einen Mechanismus an eine Groesse haengen, die ihn nicht regiert. Der Kopf von
// city-site-facts verlangt ausdruecklich, dass sie vor dem Einschalten neu geschrieben,
// GEGENGELESEN und neu uebersetzt werden. Sie jetzt zu uebersetzen heisst, sachlich falsche
// Saetze in 33 Sprachen zu vervielfachen.
//
// Die Ausnahme haengt deshalb nicht an meinem Wort, sondern am Flag: geht es auf false, wird
// dieser Test rot und verlangt die Uebersetzung. Und solange es steht, wird MITGEPRUEFT, dass
// wirklich nichts auf eine Seite kommt — die beiden Absatz-Funktionen sind die einzigen
// Verbraucher (`citySiteFacts` selbst ist nur fuer die Tests exportiert).
describe("gegatete Faktenmotoren", () => {
  const CITY = tbl("city-site-facts", CITY_SITE_FACT_DATA, 10);
  const CLIM = tbl("climate-city-facts", CLIMATE_CITY_FACT_DATA, 8);

  it("der Vorrat ist da (sonst messen die zwei Tests darunter nichts)", () => {
    expect(CITY.keys.length).toBeGreaterThanOrEqual(10);
    expect(CLIM.keys.length).toBeGreaterThanOrEqual(8);
  });

  it("solange das Flag steht, gibt die Absatz-Funktion in JEDER Sprache null zurueck", () => {
    if (!CITY_FACTS_OFF && !CLIMATE_FACTS_OFF) return;
    const site = { name: "Testort", days: [], hours: [] } as never;
    for (const l of ["en", ...SEO_LANGS]) {
      if (CITY_FACTS_OFF) expect(citySiteParagraph(l as never, site), `city/${l}`).toBeNull();
      if (CLIMATE_FACTS_OFF) expect(climateCityParagraph(l as never, site), `climate/${l}`).toBeNull();
    }
  });

  it("faellt das Flag, muessen die Saetze uebersetzt sein", () => {
    if (CITY_FACTS_OFF && CLIMATE_FACTS_OFF) {
      // Der Befund wird festgehalten, statt verschwiegen: er ist der Grund fuer das Flag.
      expect(lecksOf(CITY).length, "city-site-facts ist unuebersetzt — erwartet, solange COPY_UNDER_REVISION steht").toBeGreaterThan(0);
      expect(lecksOf(CLIM).length, "climate-city-facts ebenso").toBeGreaterThan(0);
      return;
    }
    if (!CITY_FACTS_OFF) expect(lecksOf(CITY), "COPY_UNDER_REVISION ist gefallen — city-site-facts braucht jetzt seine 33 Uebersetzungen").toEqual([]);
    if (!CLIMATE_FACTS_OFF) expect(lecksOf(CLIM), "COPY_UNDER_REVISION ist gefallen — climate-city-facts braucht jetzt seine 33 Uebersetzungen").toEqual([]);
  });
});

// NEWS-FAQ: ein Tor je MESSWERT, kein Rueckfall auf Englisch.
//
// `newsFaq` nimmt den Eintrag der Sprache oder gibt die LOKALISIERTE allgemeine FAQ zurueck.
// Ein fehlender Messwert ist also kein Leck. Das Leck waere: die Sprache HAT den Messwert, und
// seine sechs Zeichenketten sind trotzdem englisch.
describe("news-faq", () => {
  it("der Vorrat ist da", () => {
    expect(NEWS_FAQ_METRICS.length).toBeGreaterThanOrEqual(5);
    expect(Object.keys(NEWS_FAQ_LOCALES).length).toBeGreaterThanOrEqual(25);
  });

  it("ein vorhandener Messwert ist nicht englisch geblieben", () => {
    const lecks: string[] = [];
    for (const m of NEWS_FAQ_METRICS) {
      const en = flat(NEWS_FAQ_EN[m]);
      for (const [k, v] of en) {
        if (!relevant(v)) continue;
        const nl = NON_LATIN.filter((l) => {
          const e = NEWS_FAQ_LOCALES[l]?.[m];
          return e ? flat(e).get(k) === v : false; // fehlt = lokalisierte allgemeine FAQ, kein Leck
        });
        if (nl.length >= SURE_AT) lecks.push(`${m}.${k} (${nl.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 56)}`);
      }
    }
    expect(lecks, `news-faq:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});
