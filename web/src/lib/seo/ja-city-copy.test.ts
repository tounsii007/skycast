import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { jaCityTitle } from "./ja-city-copy";
import { JA_STAEDTE, istSeiteJaJp, jaStadtFakten, praefekturLohnt } from "./ja-city-facts";
import { clampTitle, titleWidth, TITLE_BUDGET, TITLE_SUFFIX_WIDTH } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import { LOCALES } from "@/lib/i18n";

const LANGS = LOCALES.map((l) => l.code);
const jp = (slug: string) => ({ countryCode: "JP", slug, name: slug });

describe("das Tor — Sprache UND Land, nie nur eines", () => {
  it("antwortet fuer ja + JP", () => {
    expect(jaCityTitle("姫路", "ja", jp("himeji"))).toBeTruthy();
    expect(istSeiteJaJp("ja", "JP")).toBe(true);
    expect(istSeiteJaJp("ja", "jp")).toBe(true);
  });

  it("schweigt in jeder anderen Sprache, auch fuer einen japanischen Ort", () => {
    for (const lang of LANGS.filter((l) => l !== "ja")) {
      expect(jaCityTitle("姫路", lang, jp("himeji")), lang).toBeUndefined();
    }
  });

  it("schweigt fuer einen auslaendischen Ort, auch auf Japanisch", () => {
    // DER GEFAEHRLICHE NEGATIVFALL: /ja/weather/italy/rome ist japanisch und darf nichts aus
    // dieser Schicht bekommen. Dieselbe Regel wie bei fr-city-copy, wo die
    // franzoesischsprachigen Nachbarn die gefaehrlichen Faelle sind.
    for (const cc of ["IT", "US", "DE", "KR", "CN", "TW", "FR"]) {
      expect(jaCityTitle("ローマ", "ja", { countryCode: cc, slug: "rome" }), cc).toBeUndefined();
    }
  });

  it("schweigt ohne Land, ohne Slug und fuer einen verdeckten Zwilling", () => {
    expect(jaCityTitle("姫路", "ja", { slug: "himeji" })).toBeUndefined();
    expect(jaCityTitle("姫路", "ja", { countryCode: "JP" })).toBeUndefined();
    expect(jaCityTitle("姫路", "ja", { ...jp("himeji"), shadowed: true })).toBeUndefined();
  });

  it("schweigt fuer einen japanischen Ort OHNE Fakteneintrag", () => {
    // Faellt eine der vier Bedingungen, rendert die Seite wie vorher. Das ist die Obergrenze
    // des Risikos dieser Datei: schlimmstenfalls fehlt der eigene Titel, nie steht ein falscher.
    expect(jaCityTitle("どこか", "ja", jp("nirgendwo-das-es-nicht-gibt"))).toBeUndefined();
    // `ota` ist absichtlich NICHT in der Tabelle — zwei Ōta mit verschiedenen Kanji.
    expect(jaCityTitle("大田", "ja", jp("ota"))).toBeUndefined();
  });
});

describe("der Titel traegt, was die japanische Suche tippt", () => {
  it("setzt die Praefektur in vollbreite Klammern, wenn sie etwas sagt", () => {
    expect(jaCityTitle("姫路", "ja", jp("himeji")))
      .toBe("姫路（兵庫県）の天気——今日・明日・2週間予報");
    expect(jaCityTitle("松山", "ja", jp("matsuyama")))
      .toBe("松山（愛媛県）の天気——今日・明日・2週間予報");
    // 「愛媛 松山 天気」 war auf Trends JP die Anfrage auf Platz 1 — genau dieser Fall.
    expect(jaCityTitle("高松", "ja", jp("takamatsu")))
      .toBe("高松（香川県）の天気——今日・明日・2週間予報");
  });

  it("laesst die Praefektur weg, wenn sie nur den Stadtnamen wiederholt", () => {
    expect(jaCityTitle("大阪", "ja", jp("osaka"))).toBe("大阪の天気——今日・明日・2週間予報");
    expect(jaCityTitle("京都", "ja", jp("kyoto"))).toBe("京都の天気——今日・明日・2週間予報");
    expect(jaCityTitle("広島", "ja", jp("hiroshima"))).toBe("広島の天気——今日・明日・2週間予報");
    expect(praefekturLohnt("大阪", "大阪府")).toBe(false);
    expect(praefekturLohnt("姫路", "兵庫県")).toBe(true);
  });

  it("haengt keine zweite Klammer an einen schon geklammerten Namen", () => {
    // `cityLabelWithRegion` klammert mehrdeutige Orte selbst. Zwei Klammerpaare hintereinander
    // sind keine Information, sondern ein Satzzeichenfehler.
    const mit = jaCityTitle("府中（東京都）", "ja", jp("fuchu"));
    expect(mit).toBe("府中（東京都）の天気——今日・明日・2週間予報");
    expect((mit!.match(/（/g) ?? []).length).toBe(1);
  });
});

describe("das gemessene Vokabular, ueber ALLE Orte der Tabelle", () => {
  const titel = Object.keys(JA_STAEDTE).map((slug) => {
    const f = JA_STAEDTE[slug]!;
    // Der Anzeigename kommt aus der Namensschicht, wie im Aufrufer.
    const label = localizedCity(f.full.replace(/[市区町村]$/u, ""), "ja", "JP");
    return { slug, label, titel: jaCityTitle(label, "ja", jp(slug))! };
  });

  it("deckt die ganze Tabelle ab", () => {
    expect(titel.length).toBeGreaterThanOrEqual(190);
    expect(titel.every((t) => !!t.titel)).toBe(true);
  });

  it("KEIN Titel sagt 16日間 — null von 132 gemessenen Listen fuehren es", () => {
    const schlimm = titel.filter((t) => t.titel.includes("16日間"));
    expect(schlimm.map((t) => t.slug)).toEqual([]);
  });

  it("JEDER Titel fuehrt 明日 und 2週間", () => {
    // 125 von 132 Listen tragen 明日, 121 von 132 tragen 2週間 (52 Mal auf Platz 1).
    const ohne = titel.filter((t) => !t.titel.includes("明日") || !t.titel.includes("2週間"));
    expect(ohne.map((t) => t.slug)).toEqual([]);
  });

  it("JEDER Titel fuehrt den Ortsnamen und 天気", () => {
    const ohne = titel.filter((t) => !t.titel.startsWith(t.label) || !t.titel.includes("天気"));
    expect(ohne.map((t) => `${t.slug}: ${t.titel}`)).toEqual([]);
  });

  it("JEDER fertige Titel bleibt im Laengenbudget", () => {
    // Das ist die Messung, die der deutsche Lauf teuer gelernt hat: geprueft wird der FERTIGE
    // Titel samt Markenzusatz, nicht die Vorlage. 「ひたちなか（茨城県）」 ist der laengste Kopf.
    const zu_breit = titel
      .map((t) => ({ ...t, fertig: clampTitle(t.titel) }))
      .filter((t) => titleWidth(t.fertig) + TITLE_SUFFIX_WIDTH > TITLE_BUDGET);
    expect(zu_breit.map((t) => `${t.slug}: ${titleWidth(t.fertig) + TITLE_SUFFIX_WIDTH} ${t.fertig}`))
      .toEqual([]);
  });

  it("der Deckel kuerzt die LISTE, nicht den Ortsnamen", () => {
    // `clampTitle` wirft den Schwanz hinter dem Trennzeichen weg. Steht das Trennzeichen vor der
    // Fensterliste, verliert ein langer Name die Liste und behaelt Name, Praefektur und 天気.
    for (const t of titel) {
      expect(clampTitle(t.titel).startsWith(t.label), `${t.slug}: ${clampTitle(t.titel)}`).toBe(true);
    }
  });

  it("setzt keine halbbreite Klammer und kein ASCII-Satzzeichen in den japanischen Satz", () => {
    // lib/i18n-punctuation hat fuer `ja` die vollbreiten Formen festgelegt, nachdem zwei
    // Muttersprachler die halbbreiten unabhaengig als Defekt bestaetigt hatten.
    const schlimm = titel.filter((t) => /[(),;:?]/.test(t.titel.replace(/\d/g, "")));
    expect(schlimm.map((t) => t.titel)).toEqual([]);
  });
});

describe("die Fakten selbst", () => {
  it("jede Zeile traegt Praefektur, Landesteil und Vollform", () => {
    for (const [slug, f] of Object.entries(JA_STAEDTE)) {
      expect(f.pref, slug).toMatch(/^.{2,5}[都道府県]$/u);
      expect(f.chiho, slug).toBeTruthy();
      // 都 steht mit, und das hat der Test gefunden, nicht der Autor: Tokio ist eine
      // METROPOLREGION (東京都) und keine Gemeinde, also ist dort `full` gleich `pref`. Die
      // Titelvorlage faellt deswegen richtig aus — `praefekturLohnt` sieht, dass 東京都 mit
      // 東京 beginnt, und laesst die Klammer weg.
      expect(f.full, slug).toMatch(/[市区町村都]$/u);
    }
  });

  it("jaStadtFakten antwortet nur fuer Japan", () => {
    expect(jaStadtFakten(jp("himeji"))?.pref).toBe("兵庫県");
    expect(jaStadtFakten({ countryCode: "KR", slug: "himeji" })).toBeUndefined();
    expect(jaStadtFakten({ slug: "himeji" })).toBeUndefined();
  });

  it("der Landesteil passt zur Praefektur", () => {
    // Der Landesteil ist aus der Praefektur ABGELEITET. Diese Pruefung haelt fest, dass die
    // Ableitung nicht durch eine Handkorrektur auseinandergelaufen ist.
    const gesehen = new Map<string, string>();
    for (const [slug, f] of Object.entries(JA_STAEDTE)) {
      const vorher = gesehen.get(f.pref);
      if (vorher) expect(f.chiho, `${slug}: ${f.pref}`).toBe(vorher);
      else gesehen.set(f.pref, f.chiho);
    }
    expect(gesehen.get("兵庫県")).toBe("近畿");
    expect(gesehen.get("北海道")).toBe("北海道");
    expect(gesehen.get("福岡県")).toBe("九州");
  });
});

describe("die Einhaengung in die Route", () => {
  it("jaCityTitle steht in BEIDEN Zweigen der Metadaten", () => {
    // Dieselbe Zusicherung, die de-city-copy.test fuer deCityTitle fuehrt: der kuratierte und
    // der geokodierte Zweig bauen den Titel getrennt, und beim deutschen Gegenstueck bekam
    // zuerst nur einer von beiden den eigenen Titel.
    const route = readFileSync(
      join(process.cwd(), "src/app/(intl)/[lang]/weather/[...slug]/page.tsx"), "utf8");
    expect((route.match(/jaCityTitle\(/g) ?? []).length,
      "jaCityTitle muss in beiden Zweigen stehen").toBeGreaterThanOrEqual(2);
    expect(route).toContain('from "@/lib/seo/ja-city-copy"');
  });
});
