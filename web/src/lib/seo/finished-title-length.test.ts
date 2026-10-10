import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET, TITLE_BUDGET, SEPARATORS } from "./title-clamp";
import { BUNDESLAND_SLUGS, getBundeslandTopic, bundeslandCopy } from "./bundesland-news";
import { WHOLE_COUNTRY_EXTRA } from "./bundesland-news-extra-locales";
import { APP_DIR } from "@/test/app-tree";

/**
 * ── The clamp has to run on the FINISHED title, not on the template ───────────────────────────
 *
 * maybeClampTitle already clamps every `*.metaTitle` value in the locale TABLES, and
 * per-place-title-length.test.ts pins that for the secondary verticals. It cannot help the titles
 * that are built by interpolating a place name into a template: the template fits, the finished
 * string does not, and a long place name is exactly what pushes it over.
 *
 * Measured live on 01.09.2026 over a 330-URL sample (10 per sitemap category), 13 titles exceeded
 * the 70 characters Ahrefs flags — and where they sat says which templates were missing the clamp:
 *
 *   6  region-qualified city pages   "Bosconia (Cundinamarca) Weather — Today, Hourly & 14-Day Forecast — Weathervio"  (78)
 *   2  airports                      "Bella Bella (Campbell Island) Airport (ZEL) Weather & Flight Category — …"      (82)
 *   2  plain city pages              "Santo Domingo Oeste Weather — Today, Hourly & 14-Day Forecast — Weathervio"      (74)
 *   2  compare                       "New York City vs Los Angeles Weather — Side-by-Side Comparison — Weathervio"     (75)
 *   1  region hub                    "Municipality of Škocjan Weather — Forecasts for Every City — Weathervio"         (71)
 *
 * The site's own budget is stricter than Ahrefs' threshold (TITLE_BUDGET 62 including the
 * " — Weathervio" suffix), so clamping to it clears the finding with room to spare.
 *
 * 09.10.2026: the city template's horizon word went from "16-Day" to "14-Day" (the measured
 * English search term — see forecast-horizon.test.ts). The strings here are updated so they
 * still quote what the site actually ships, and the 01.09.2026 measurement is untouched by it:
 * both words are six characters, so every width and every clamp decision below is the same one.
 *
 * The AIRPORT template needed more than a clamp: it carried NO separator at all, so there was
 * nothing to drop and the clamp returned it untouched however long the airport name was. It now
 * reads "{airport} Airport ({iata}) — Weather & Flight Category" — the "{entity} — {enumeration}"
 * shape the rest of the site uses. Its 33 localized twins already separated with ": ", which the
 * clamp did not recognise either; SEPARATORS learned the colon in the same change. Both shapes are
 * in the table below so neither can regress alone.
 */

/** The real, measured titles — body only, i.e. before Next appends " — Weathervio". */
const MEASURED = [
  "Bosconia (Cundinamarca) Weather — Today, Hourly & 14-Day Forecast",
  "Gwangju (Gyeonggi-do) Weather — Today, Hourly & 14-Day Forecast",
  "Ma’anshan (Guangdong) Weather — Today, Hourly & 14-Day Forecast",
  "Santo Domingo Oeste Weather — Today, Hourly & 14-Day Forecast",
  "Des Moines (Iowa) Weather — Today, Hourly & 14-Day Forecast",
  "Bella Bella (Campbell Island) Airport (ZEL) — Weather & Flight Category",
  "AA Bere Tallo (Haliwen) Airport (ABU) — Weather & Flight Category",
  // Colon-separated, the shape the airport title takes in de/nl/sv/da/nb/is.
  "Flughafen Bella Bella (Campbell Island) (ZEL): Wetter & Flugkategorie",
  "New York City vs Los Angeles Weather — Side-by-Side Comparison",
  "Berlin vs Puerto del Carmen Weather — Side-by-Side Comparison",
  "Municipality of Škocjan Weather — Forecasts for Every City",
];

describe("clamping the finished title", () => {
  it("every measured over-long title comes back within budget, or has nothing left to drop", () => {
    const stillOver: string[] = [];
    for (const t of MEASURED) {
      const out = clampTitle(t);
      // The contract is NOT "always fits": a title whose ENTITY alone is long cannot be shortened
      // without cutting the part that has to survive. What is guaranteed is that nothing
      // droppable is left — no separator, hence no descriptive tail.
      const fits = titleWidth(out) <= TITLE_BODY_BUDGET;
      const nothingLeft = !/ [—–·-] /.test(out);
      if (!fits && !nothingLeft) stillOver.push(`${titleWidth(out)} ${out}`);
    }
    expect(stillOver, "still over budget WITH a droppable tail").toEqual([]);
  });

  // By VALUE, not by index: the list grows, and an index-keyed assertion silently starts testing
  // a different string when it does.
  it("keeps the entity — the place name always survives", () => {
    const of = (needle: string) => clampTitle(MEASURED.find((t) => t.includes(needle))!);
    expect(of("Bosconia")).toContain("Bosconia (Cundinamarca)");
    expect(of("Campbell Island) Airport")).toContain("Bella Bella (Campbell Island)");
    expect(of("Flughafen")).toContain("Bella Bella (Campbell Island)");
    expect(of("New York City")).toContain("New York City vs Los Angeles");
    expect(of("Škocjan")).toContain("Municipality of Škocjan");
  });

  it("leaves a title that already fits byte-identical", () => {
    const ok = "Marburg Weather — Today, Hourly & 14-Day Forecast";
    expect(titleWidth(ok)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    expect(clampTitle(ok)).toBe(ok);
  });

  it("the full SERP line stays inside the budget the hub views are held to", () => {
    for (const t of MEASURED) {
      const full = `${clampTitle(t)} — Weathervio`;
      const nothingLeft = !/ [—–·-] /.test(clampTitle(t));
      if (!nothingLeft) expect(titleWidth(full), full).toBeLessThanOrEqual(TITLE_BUDGET);
    }
  });
});

/**
 * ── The whole-country /weather-news titles ────────────────────────────────────────────────────
 *
 * `bundeslandCopy` was the one per-view locale accessor that did not end in the clamp. Its sibling
 * branch in WeatherNewsView goes through ps(), which clamps because the key ends in ".metaTitle";
 * a Bundesland or whole-country topic read its title straight off the object instead, so nothing
 * shortened it. Measured over all 10,601 generated templates (02.09.2026): 6,730 (63.5 %) over the
 * 49-character body budget and 2,627 (24.8 %) over the 70 characters Ahrefs flags once Next
 * appends " — Weathervio". French was worst, 241 of 322.
 *
 * The separator half of the same bug: 652 templates carried no separator the clamp recognises, so
 * even with the clamp wired they could not be shortened. All 640 ja/zh titles set their subtitle
 * with the prose dash "——" (2連ダーシ) rather than the full-width colon a CJK heading uses, and 12
 * Latin/Cyrillic ones had drifted off their family's pattern onto a comma or a question mark.
 * Both are fixed in the per-language JSON under ./wc-locales, NOT in the generated table.
 */
describe("the whole-country /weather-news titles", () => {
  const topics = BUNDESLAND_SLUGS.map((s) => getBundeslandTopic(s)!);

  it("every metaTitle carries a separator the clamp can cut at", () => {
    // Over the RAW copy, inline and generated alike: `topic.copy` holds what was authored, and the
    // inline half wins over the merged table wherever a topic authors its own native tongue. Reading
    // the clamped value here instead would be circular — a separator the clamp CONSUMED looks
    // exactly like one that was never written.
    const without: string[] = [];
    for (const topic of topics) {
      const copy = topic.copy as Record<string, { metaTitle: string }>;
      for (const lang of Object.keys(copy)) {
        if (!SEPARATORS.some((s) => copy[lang].metaTitle.includes(s))) without.push(`${lang}/${topic.slug}: ${copy[lang].metaTitle}`);
      }
    }
    // A title the clamp cannot cut is returned untouched however long it is — the failure mode is
    // silent, which is why it is pinned exhaustively rather than left to a spot check.
    expect(without, "metaTitle values with no clampable separator").toEqual([]);
  });

  it("covers the generated table as well as the inline copy", () => {
    // Guards the test above against becoming vacuous: if the merge or the assembler ever stopped
    // populating WHOLE_COUNTRY_EXTRA, the loop over `topic.copy` would quietly shrink to the
    // inline languages and still pass.
    const generated = Object.values(WHOLE_COUNTRY_EXTRA).reduce((n, byLang) => n + Object.keys(byLang).length, 0);
    expect(generated).toBeGreaterThan(10_000);
    const merged = topics.reduce((n, t) => n + Object.keys(t.copy).length, 0);
    expect(merged).toBeGreaterThan(10_000);
  });

  it("every shipped title fits the SERP line the hub views are held to", () => {
    const over: string[] = [];
    for (const topic of topics) {
      for (const lang of Object.keys(topic.copy)) {
        const title = bundeslandCopy(topic, lang).metaTitle;
        if (titleWidth(`${title} — Weathervio`) > TITLE_BUDGET) over.push(`${lang}/${topic.slug}: ${title}`);
      }
    }
    expect(over, "shipped titles over TITLE_BUDGET").toEqual([]);
  });

  it("every shipped meta description fits what Google renders", () => {
    // Same accessor, same gap: ps() clamps every `*.metaDesc`, this one clamped none. 3.772 of
    // 10.601 shipped over 160 characters, the longest at 231.
    const over: string[] = [];
    for (const topic of topics) {
      for (const lang of Object.keys(topic.copy)) {
        const d = bundeslandCopy(topic, lang).metaDesc;
        if (d.length > 160) over.push(`${lang}/${topic.slug}: ${d.length}`);
      }
    }
    expect(over, "meta descriptions over 160 characters").toEqual([]);
  });

  it("leaves the VISIBLE lead long — only the meta description is clamped", () => {
    // The lead is body copy, not a SERP line. Clamping it would be a content regression, and the
    // two live on the same object.
    const topic = getBundeslandTopic("air-quality-china")!;
    const lead = bundeslandCopy(topic, "en").lead({ city: "Beijing", value: 180, count: 40 });
    expect(lead.length).toBeGreaterThan(160);
    expect(lead).not.toContain("…");
  });

  it("clamping never eats the topic's own head — country and metric survive", () => {
    // The head is what makes one of these ~10,600 pages not the next one. Cutting into it would
    // give whole families the same title, the duplicate-title problem the airport clamp hit.
    const es = bundeslandCopy(getBundeslandTopic("air-quality-china")!, "es").metaTitle;
    expect(es).toContain("China");
    const ja = bundeslandCopy(getBundeslandTopic("tropical-nights-italy")!, "ja").metaTitle;
    expect(ja).toContain("イタリア");
  });

  it("reads the copy without writing the clamp back onto the shared table", () => {
    // An untranslated language falls back to `topic.copy.en`, so a clamp assigned through that
    // reference would shorten the English original for every other caller too.
    const topic = getBundeslandTopic("air-quality-china")!;
    const before = topic.copy.en.metaTitle;
    bundeslandCopy(topic, "en");
    bundeslandCopy(topic, "en");
    expect(topic.copy.en.metaTitle).toBe(before);
  });
});

describe("the templates that build a title from a place name run it through the clamp", () => {
  // Grep, not execution: these live inside route modules that pull the place datasets, and the
  // point is that the CALL SITE is wrapped — which is exactly what was missing.
  const CASES: Array<[file: string, needle: RegExp]> = [
    // Since v1.37.61 the English city title has a US branch in front of the shared template
    // (lib/seo/us-city-copy, usCityTitle), since 06.10.2026 a capital/world-city branch behind
    // it (lib/seo/capital-city-copy, capitalCityTitle), and since 08.10.2026 a UK branch and an AUSTRALIAN one
    // between them (lib/seo/gb-city-copy, gbCityTitle — the British horizon word is fourteen
    // days, not the shared sixteen or the American ten). ALL FIVE have to sit inside the one
    // clamp call, which is what this needle pins: every `??` must be INSIDE clampTitle(, not
    // around it.
    // Und seit 10.10.2026 ein nordafrikanischer Zweig dazwischen (lib/seo/nafrica-en-city-copy,
    // naCityTitle): „16-Day" steht in der gemeinsamen Vorlage und kommt in NULL von 286
    // gemessenen Vorschlagslisten dieses Marktes vor, `hourly` in vier. SECHS Zweige also, und
    // die Nadel ist in DERSELBEN Aenderung nachgezogen wie die Kette — die achte Beruehrung
    // dieser Zusage, und die erste, die nicht als rotes main aufgefallen ist, sondern in der
    // Vollprobe der aendernden Sitzung.
    [join(APP_DIR, "(en)", "weather", "[...slug]", "page.tsx"),
     /clampTitle\(usCityTitle\([^)]*\) \?\? gbCityTitle\([^)]*\) \?\? auCityTitle\([^)]*\) \?\? naCityTitle\([^)]*\) \?\? capitalCityTitle\([^)]*\) \?\? t\.metaTitle\(label\)\)/],
    [join(APP_DIR, "(en)", "weather", "[...slug]", "page.tsx"), /clampTitle\(`\$\{reg\.regionName\}/],
    // Seit 06.10.2026 steht in BEIDEN Zweigen dieser Route eine deutsche Schicht vor der
    // gemeinsamen Vorlage (deCityTitle / deVariantTitle, gegated auf de+DE), inzwischen
    // gefolgt von der franzoesischen, der portugiesischen, der niederlaendischen, der
    // japanischen, der italienischen und der spanischen. Am 06.10.2026 sind binnen einer
    // Stunde VIER Schichten gelandet, und zweimal verlor diese Nadel beim Rebase ein Glied,
    // ohne dass ein Konflikt entstand — wer hier ergaenzt, liest die Kette im Quelltext nach
    // und schreibt sie ab, statt sie aus dem Gedaechtnis zu tippen.
    // Dieselbe Zusage wie beim US-Zweig darueber: das `??` gehoert INNERHALB von
    // clampTitle(, nicht darum.
    //
    // Die Kette steht hier WOERTLICH, und das ist kein Formalismus: am 06.10.2026 haengte
    // die portugiesische Schicht ptTitle/ptFbTitle ein, ohne diese Zeile nachzuziehen, und
    // main war dadurch rot. Wer hier eine Schicht ergaenzt, ergaenzt sie auch hier.
    // Am 08.10.2026 kam maghrebTitle dazu — und zwar OHNE diese Zeile nachzuziehen, womit main
    // zum dritten Mal an derselben Stelle rot stand. Nur der erste Zweig fuehrt die Schicht:
    // sie ist die franzoesische fuer den Maghreb, und frTitle hat im Rueckfallzweig ebenfalls
    // kein Gegenstueck. Die zweite Nadel bleibt deshalb unveraendert.
    // Am 07.10.2026 kam die griechische Schicht (elTitle / elFbTitle) dazu. Sie stand beim
    // Rebase vor der Wahl, diese Nadel wieder schichtunabhaengig zu machen — und hat sich
    // dagegen entschieden: die woertliche Kette ist das einzige, was das Auslassen einer
    // Schicht in der Route ueberhaupt bemerkt. Die Zusage ist teurer zu pflegen und faengt
    // dafuer einen Fehler, den die lockere Fassung durchgelassen haette.
    [join(APP_DIR, "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"),
     // `chTitle` prepended 08.10.2026 with the Swiss layer (v1.40.4), which added it to BOTH
     // chains of this route and left the two needles here untouched — so this test was red on
     // main until it was read. A literal needle is only as current as the last person who
     // changed the chain, which is the price of pinning the shape instead of the behaviour.
     // `lusoTitle`/`lusoFbTitle` eingehaengt 09.10.2026 (die sechs uebrigen portugiesisch-
     // sprachigen Laender, lib/seo/lusofonia-city-copy) — diesmal in DERSELBEN Aenderung wie
     // die Kette, und in beiden Zweigen, weil die Schicht in beiden steht.
     // `chTitle` → `alpineTitle` umbenannt in ee5ac7c6 (aus der Schweizer Schicht wurde eine
     // Alpenraum-Schicht, Oesterreich und Liechtenstein dazu), ohne diese Nadel nachzuziehen —
     // main war davon rot. Das ist die VIERTE Verletzung derselben Zusage (chTitle,
     // maghrebTitle, lusoTitle, jetzt die Umbenennung), und sie bestaetigt beide Haelften der
     // oben dokumentierten Abwaegung: die woertliche Kette faengt tatsaechlich jede Aenderung an
     // der Route — und sie faengt sie als ROTES MAIN, nicht im Lauf der aendernden Sitzung. Die
     // Entscheidung dagegen, sie zu lockern, bleibt die der griechischen Schicht; hier werden
     // nur die zwei Token nachgezogen.
     // `fiTitle`/`fiFbTitle` eingehaengt 09.10.2026 (finnische Ortsschicht,
     // lib/seo/fi-city-copy), in DERSELBEN Aenderung wie die Kette. Und diesmal hat die
     // woertliche Nadel ihren Preis zurueckgezahlt: die erste Kette war verdrahtet, die
     // ZWEITE nicht, und nur die zweite Nadel hat es gesagt. Ohne sie haette der finnische
     // Titel auf dem Rueckfallzweig gefehlt — still, und nur dort.
     // SECHSTE UND SIEBTE Verletzung, am selben Tag: `svTitle`/`svFbTitle` (schwedische
     // Schicht) und `ruTitle`/`ruFbTitle` (russische). DREI Sprachchargen liefen an diesem
     // Tag parallel — fi, sv, ru — und alle drei haben hier aufgeschlagen; beim
     // Zusammenfuehren kollidierten genau diese Nadeln, zweimal hintereinander. Das ist die
     // praeziseste Fassung des Preises, den dieser Waechter kostet: er verwandelt jede neue
     // Sprachschicht in einen Merge-Konflikt an EINER Stelle. Dass er dafuer auf dem
     // Rueckfallzweig schon eine echte Luecke gefunden hat, bleibt das Gegenargument.
     // `ruTitle`/`ruFbTitle` eingehaengt am selben Tag (russische Ortsschicht,
     // lib/seo/ru-city-copy), ebenfalls in DERSELBEN Aenderung und in beiden Zweigen — und
     // ebenfalls in beiden Nadeln. Die beiden Schichten sind im Merge aufeinandergetroffen:
     // genau diese zwei Zeilen waren der Konflikt, und er war lauter als jedes stille
     // Auslassen. Das ist die sechste Beruehrung dieser Zusage.
     /clampTitle\(alpineTitle \?\? deTitle \?\? frTitle \?\? maghrebTitle \?\? ptTitle \?\? brTitle \?\? lusoTitle \?\? nlTitle \?\? plTitle \?\? fiTitle \?\? svTitle \?\? daTitle \?\? jaTitle \?\? itTitle \?\? elTitle \?\? ruTitle \?\? trTitle \?\? \(vs \?/],
    [join(APP_DIR, "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"),
     /clampTitle\(alpineFbTitle \?\? deFbTitle \?\? ptFbTitle \?\? brFbTitle \?\? lusoFbTitle \?\? nlFbTitle \?\? plFbTitle \?\? fiFbTitle \?\? svFbTitle \?\? daFbTitle \?\? jaFbTitle \?\? itFbTitle \?\? elFbTitle \?\? ruFbTitle \?\? trFbTitle \?\? \(vs \?/],
    ["src/components/seo/AirportWeatherView.tsx", /clampTitle\(s\("metaTitle"/],
    ["src/components/seo/CompareDetailView.tsx", /clampTitle\(interp\(tstr\(lang, "cmp\.metaTitle"\)/],
  ];
  for (const [file, needle] of CASES) {
    it(`${file.replace(/\\/g, "/")} clamps`, () => {
      expect(readFileSync(file, "utf8")).toMatch(needle);
    });
  }
});
