import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { RETIRED_VIEWS, RETIRED_SEGMENTS, RETIRED_ROBOTS, isRetiredPath, retireMetadata } from "./retired-views";

/**
 * RATCHET — der Ruhestand ist UNBEDINGT, und er wird auf DREI verschiedenen Wegen durchgesetzt.
 *
 * Woher dieser Waechter kommt: am 09.10.2026 wurde an lebenden Seiten gemessen, dass acht
 * per-Ort-Vertikalen fuer JEDEN Ort der Welt `noindex, follow` tragen — auch fuer Moskau mit
 * 10,4 Millionen und fuer Muenchen. Die naheliegende Vermutung war ein Verdrahtungsfehler: das
 * `hasData`-Argument von `cityDataRobotsLang` sei fuer diese Familien immer falsch. Die Vermutung
 * war falsch, und das Nachverfolgen kostete eine halbe Stunde, weil der Ruhestand NICHT an einer
 * Stelle durchgesetzt wird, sondern an drei — und `retired-views.ts` sagte nirgends, an welchen.
 * Dieser Waechter schreibt die Zuordnung fest, damit die naechste Spur drei Minuten dauert.
 *
 * Die drei Wege, und warum es drei sind (nicht einer):
 *
 *   `retireMetadata(...)`   die vier Varianten-Familien. Sie bauen ihr Metadata-Objekt in einer
 *                           gemeinsamen Komponente, die (en)- UND (intl)-Wurzel benutzen; die
 *                           Huelle legt `robots` zuletzt fest und entfernt den hreflang-Verbund.
 *   `RETIRED_ROBOTS`        mountain-weather und wind-energy. Ternaer AM SEITENRAND, vor dem
 *                           Datenabruf-Tor — es gibt keine gemeinsame Komponente.
 *   `microNicheRobots(...)` die drei Mikro-Nischen. Das Tor selbst antwortet `RETIRED_ROBOTS`,
 *                           sobald alle drei stillgelegt sind (robots.ts, MICRO_NICHE_VIEWS).
 *
 * WAS DER WAECHTER FAENGT: eine Familie steht weiter in `RETIRED_VIEWS`, aber ihr
 * Durchsetzungsweg ist beim Umbau verlorengegangen — dann indexiert sie still wieder, gegen die
 * Betreiberentscheidung, und niemand sieht es, weil `RETIRED_VIEWS` unveraendert aussieht.
 * Umgekehrt: wer eine Familie absichtlich reaktiviert, nimmt sie aus `RETIRED_VIEWS` UND hier
 * heraus — dann ist es eine Entscheidung und kein Versehen.
 *
 * WAS ER NICHT KANN: er holt keine Seite. Der empirische Teil ist die Live-Abnahme (jede mit
 * `Cookie: wv_ok=1`, sonst antwortet die eigene Lastbremse 429 — und eine 429-Seite traegt
 * ebenfalls `noindex`). Gemessen am 10.10.2026, alle mit Status 200:
 *
 *   /ru/{alle neun}/russia/moscow            noindex, follow
 *   /{alle acht}/united-states/new-york      noindex, follow   (englische Wurzel, kein Sprachtor)
 *   /de|/ /long-range-forecast/germany/munich  noindex, follow
 *   /ru/long-range-forecast/russia/kazan     noindex, follow
 *   Kontrolle /ru/air-quality/russia/kazan   INDEXIERBAR  — gegen /…/anadyr: noindex
 *
 * Die Kontrolle ist der Teil, der die Messung erst zur Messung macht: dasselbe Tor unterscheidet
 * auf einer LEBENDEN Ansicht zwischen Kasan und Anadyr. Bei den neun unterscheidet es nichts.
 */

/** Ruhestandsschluessel → die Dateien, die seinen Weg in das robots-Meta tragen, und der Beleg. */
const DURCHSETZUNG: Record<string, { dateien: string[]; markierung: string }> = {
  // Die vier Varianten-Familien (19.09.2026). Eine Komponente je Familie, von beiden Wurzeln benutzt.
  longrange: { dateien: ["../../components/seo/LongRangeCityView.tsx"], markierung: "retireMetadata(" },
  history: { dateien: ["../../components/seo/HistoryCityView.tsx", "../../components/seo/HistoryDateView.tsx"], markierung: "retireMetadata(" },
  outdoor: { dateien: ["../../components/seo/OutdoorWeatherView.tsx"], markierung: "retireMetadata(" },
  faq: { dateien: ["../../components/seo/FaqCityView.tsx"], markierung: "retireMetadata(" },
  // Die zwei mit Ternaer am Seitenrand (16.09.2026) — beide Wurzeln einzeln, keine gemeinsame Huelle.
  mountain: {
    dateien: ["../../app/(en)/mountain-weather/[...slug]/page.tsx", "../../app/(intl)/[lang]/mountain-weather/[...slug]/page.tsx"],
    markierung: "RETIRED_ROBOTS",
  },
  windenergy: {
    dateien: ["../../app/(en)/wind-energy/[...slug]/page.tsx", "../../app/(intl)/[lang]/wind-energy/[...slug]/page.tsx"],
    markierung: "RETIRED_ROBOTS",
  },
  // Die drei Mikro-Nischen (16.09.2026) — das Tor selbst antwortet, die Seite ruft nur auf.
  soaring: {
    dateien: ["../../app/(en)/soaring-weather/[...slug]/page.tsx", "../../app/(intl)/[lang]/soaring-weather/[...slug]/page.tsx"],
    markierung: "microNicheRobots(",
  },
  confidence: {
    dateien: ["../../app/(en)/forecast-confidence/[...slug]/page.tsx", "../../app/(intl)/[lang]/forecast-confidence/[...slug]/page.tsx"],
    markierung: "microNicheRobots(",
  },
  "air-history": {
    dateien: ["../../app/(en)/air-quality-history/[...slug]/page.tsx", "../../app/(intl)/[lang]/air-quality-history/[...slug]/page.tsx"],
    markierung: "microNicheRobots(",
  },
};

describe("retired-views — der Ruhestand ist unbedingt", () => {
  it("jede stillgelegte Familie erklaert, WO ihr noindex entsteht", () => {
    // Beide Richtungen, sonst faellt eine neue Familie durch das Sieb: kein Schluessel ohne
    // Zuordnung, und keine Zuordnung ohne Schluessel.
    expect([...RETIRED_VIEWS].sort()).toEqual(Object.keys(DURCHSETZUNG).sort());
  });

  it("der erklaerte Weg steht auch wirklich in der Datei", () => {
    for (const [view, { dateien, markierung }] of Object.entries(DURCHSETZUNG)) {
      for (const d of dateien) {
        const p = resolve(__dirname, d);
        const src = readFileSync(p, "utf8");
        expect(src.includes(markierung), `${view}: ${d} traegt "${markierung}" nicht mehr`).toBe(true);
      }
    }
  });

  it("jeder Ruhestandsschluessel hat genau ein Wegsegment, und isRetiredPath findet es", () => {
    for (const view of RETIRED_VIEWS) {
      const segmente = Object.entries(RETIRED_SEGMENTS).filter(([, v]) => v === view).map(([s]) => s);
      expect(segmente, `${view} hat kein Wegsegment in RETIRED_SEGMENTS`).toHaveLength(1);
      // Mit und ohne Sprachpraefix — die Falle, die "faq" als Sprachcode missdeutete.
      expect(isRetiredPath(`/${segmente[0]}/russia/moscow`), segmente[0]).toBe(true);
      expect(isRetiredPath(`/ru/${segmente[0]}/russia/moscow`), `ru/${segmente[0]}`).toBe(true);
    }
  });
});

describe("retireMetadata — ueberschreibt, statt zu ergaenzen", () => {
  it("setzt noindex auch dann, wenn der Aufrufer schon indexierbar entschieden hat", () => {
    // DAS ist der Grund, warum das `hasData`-Tor dieser Familien nichts entscheidet: die
    // Aufrufer berechnen `robots` weiter ueber cityDataRobotsLang (fuer den hreflang-Zweig),
    // und die Huelle wirft das Ergebnis danach weg. Wer das umbaut, muss beides anfassen.
    expect(retireMetadata({ robots: undefined }).robots).toEqual(RETIRED_ROBOTS);
    expect(retireMetadata({ robots: { index: true, follow: true } }).robots).toEqual(RETIRED_ROBOTS);
  });

  it("entfernt den hreflang-Verbund und behaelt den Canonical", () => {
    // Ein alternates-Satz auf einer noindex-Seite ist eine Crawl-Einladung fuer 33 weitere
    // noindex-URLs — genau der Rueckstand, den die Stilllegung abbauen sollte.
    const m = retireMetadata({ alternates: { canonical: "https://weathervio.com/x", languages: { de: "/de/x" } } });
    expect(m.alternates).toEqual({ canonical: "https://weathervio.com/x" });
  });

  it("ohne Canonical bleibt kein leerer alternates-Block stehen", () => {
    expect(retireMetadata({ title: "x" }).alternates).toBeUndefined();
  });
});
