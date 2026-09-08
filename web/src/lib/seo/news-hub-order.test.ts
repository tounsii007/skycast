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

  it("zeigt in keiner Sprache mehr einen englischen Themen-Titel als Chip", () => {
    // Der Befund, der die Sortierung ausgeloest hat, und die Behebung, die ihn erledigt hat:
    // subnationale Regionen schreiben nur ihre Landessprache, also stand auf /es „Heatwave in
    // California" zwischen spanischen Chips. `regionChipLabel` setzt jetzt einen lokalisierten
    // Wegweiser zusammen; hier faellt auf, wenn irgendwo doch noch der englische Kopf steht.
    const englischeKoepfe = new Set(
      BUNDESLAND_TOPICS.filter((t) => !t.wholeCountry).map((t) => t.copy.en!.title.split(" — ")[0]),
    );
    for (const lang of ["es", "ja", "fr", "ru", "ar", "de"] as const) {
      const treffer = newsTopicGroups(lang)
        .flatMap((g) => g.topics)
        .filter((t) => englischeKoepfe.has(t.label));
      expect(treffer.map((t) => t.slug), `${lang}: englische Chips`).toEqual([]);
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

  it("schneidet den beschreibenden Titelschwanz in JEDER Sprache ab", () => {
    // Japanisch und Chinesisch setzen den Gedankenstrich ohne Zwischenraum („熱波——リアルタイム
    // 気温"), also griff keine der vier gesperrten Regeln und der Chip trug den ganzen Titel.
    // 328 von 432 japanischen und 322 chinesischen Themen, seit es den Hub gibt.
    for (const lang of ["ja", "zh", "ko", "de", "ru", "ar"] as const) {
      const zulang = newsTopicGroups(lang)
        .flatMap((g) => g.topics)
        .filter((t) => /[—–]/.test(t.label));
      expect(zulang.map((t) => t.label).slice(0, 5), `${lang}: Chip mit Gedankenstrich`).toEqual([]);
    }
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
