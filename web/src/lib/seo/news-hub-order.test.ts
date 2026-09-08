import { describe, expect, it } from "vitest";
import { newsTopicGroups } from "@/components/seo/NewsHubView";
import { BUNDESLAND_TOPICS, bundeslandCountry } from "@/lib/seo/bundesland-news";

/**
 * Die Reihenfolge der Länderkarten auf /weather-news.
 *
 * Bis zum 08.09.2026 war sie alphabetisch nach lokalisiertem Ländernamen. Auf der deutschen
 * Seite standen damit Afghanistan, Ägypten, Albanien, Algerien und Angola vorn — fünf Länder
 * mit zusammen zehn Themen — während Deutschlands 34 hinter dem „Mehr"-Knopf lagen. Der
 * Kommentar neben dem Raster behauptete zu der Zeit, die ersten sechs seien „die, die eine
 * deutschsprachige Leserin sucht"; die Sortierung hat das nie eingelöst. Genau diese Lücke
 * zwischen Absicht und Code hält der Test jetzt zu.
 */
describe("Reihenfolge der Gruppen auf /weather-news", () => {
  it("stellt die grenzüberschreitende Gruppe voran", () => {
    for (const lang of ["en", "de", "ja"] as const) {
      expect(newsTopicGroups(lang)[0].cc).toBeNull();
    }
  });

  it("setzt das Land der Sprache an die erste Länderkarte", () => {
    // Jede Sprache mit einem Land, das überhaupt Themen führt.
    const cases: Array<[string, string]> = [["de", "DE"], ["nl", "NL"], ["es", "ES"], ["ja", "JP"], ["pt", "PT"]];
    for (const [lang, cc] of cases) {
      const first = newsTopicGroups(lang as "de").filter((g) => g.cc)[0];
      expect(first.cc, `${lang} muss mit ${cc} öffnen`).toBe(cc);
    }
  });

  it("rankt Englisch rein nach Tiefe — en_US darf die USA nicht nach vorn heben", () => {
    // Die x-default-Seite bedient auch Britannien, Indien, Australien und Nigeria; ein
    // Heimatland wäre dort eine Behauptung, keine Hilfe. Auf Englisch fallen der
    // Sprach- und der Gesamtzähler zusammen, weil jedes Thema Englisch führt.
    const counts = newsTopicGroups("en").filter((g) => g.cc).map((g) => g.topics.length);
    expect([...counts].sort((a, b) => b - a)).toEqual(counts);
  });

  it("sortiert die übrigen Länder nach übersetzter Tiefe, dann Gesamtzahl, dann alphabetisch", () => {
    const loc = new Map<string, number>();
    for (const t of BUNDESLAND_TOPICS) {
      if ((t.copy as Record<string, unknown>).de) {
        const cc = bundeslandCountry(t);
        loc.set(cc, (loc.get(cc) ?? 0) + 1);
      }
    }
    const rest = newsTopicGroups("de").filter((g) => g.cc && g.cc !== "DE");
    for (let i = 1; i < rest.length; i++) {
      const prev = rest[i - 1];
      const cur = rest[i];
      const lp = loc.get(prev.cc!) ?? 0;
      const lc = loc.get(cur.cc!) ?? 0;
      expect(lp, `${prev.heading} vor ${cur.heading}`).toBeGreaterThanOrEqual(lc);
      if (lp !== lc) continue;
      expect(prev.topics.length).toBeGreaterThanOrEqual(cur.topics.length);
      if (prev.topics.length === cur.topics.length) {
        expect(prev.heading.localeCompare(cur.heading, "de")).toBeLessThanOrEqual(0);
      }
    }
  });

  it("haelt englische Chips aus den ersten sechs Karten heraus, so weit der Bestand es zulaesst", () => {
    // Der Befund, der diese Sortierung ausgeloest hat: nach ROHER Themenzahl stand Deutschland
    // mit 2 von 34 uebersetzten Themen auf Platz zwei von /es und /ja — 32 englische Chips
    // allein aus dieser einen Karte. Gemessen wurde damals: es/ja 80, fr 64, de 42.
    for (const [lang, deckel] of [["es", 40], ["ja", 40], ["fr", 40], ["de", 40]] as const) {
      const first6 = newsTopicGroups(lang).filter((g) => g.cc).slice(0, 6);
      const fremd = first6.reduce((n, g) => {
        const ts = BUNDESLAND_TOPICS.filter((t) => bundeslandCountry(t) === g.cc);
        return n + ts.filter((t) => !(t.copy as Record<string, unknown>)[lang]).length;
      }, 0);
      expect(fremd, `${lang}: englische Chips in den ersten sechs Karten`).toBeLessThanOrEqual(deckel);
    }
  });

  it("verliert kein Thema und kein Land beim Umsortieren", () => {
    const groups = newsTopicGroups("de");
    const countries = new Set(BUNDESLAND_TOPICS.map(bundeslandCountry));
    expect(groups.filter((g) => g.cc).length).toBe(countries.size);
    // Die Weltweit-Gruppe kommt aus NEWS_DEFS, deshalb nur die Länderthemen vergleichen.
    const inCards = groups.filter((g) => g.cc).reduce((n, g) => n + g.topics.length, 0);
    expect(inCards).toBe(BUNDESLAND_TOPICS.length);
  });

  it("gibt jeder Länderkarte ein ISO-2-Kürzel für Flagge und Kontinent-Akzent", () => {
    for (const g of newsTopicGroups("de").filter((x) => x.cc)) {
      expect(g.cc).toMatch(/^[A-Z]{2}$/);
    }
  });

  it("bringt die ersten fünf Länderkarten deutlich mehr Themen als die alphabetische Ordnung", () => {
    // Der Grund für den Umbau, als Zahl: 10 Themen sichtbar waren zu wenig für einen Verteiler.
    const top5 = newsTopicGroups("de").filter((g) => g.cc).slice(0, 5);
    expect(top5.reduce((n, g) => n + g.topics.length, 0)).toBeGreaterThan(90);
  });
});
