import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { localizedRegion } from "@/lib/place-i18n";
import { EU_REGION_EXONYMS } from "@/lib/place-region-exonyms";

// The place store carries admin1 in English, and Intl.DisplayNames has no subdivision data,
// so the region rung of the breadcrumb read "Deutschland / Bavaria / München" on every
// localized page — and "State of Berlin", which is not the region's name in any language.
describe("localizedRegion", () => {
  it("translates a region into the page language", () => {
    expect(localizedRegion("Bavaria", "de")).toBe("Bayern");
    expect(localizedRegion("Styria", "de")).toBe("Steiermark");
    expect(localizedRegion("Lombardy", "de")).toBe("Lombardei");
    expect(localizedRegion("Lesser Poland", "de")).toBe("Kleinpolen");
    expect(localizedRegion("Bavaria", "fr")).toBe("Bavière");
    expect(localizedRegion("Andalusia", "nl")).toBe("Andalusië");
  });

  // Die Ortsdatenbank fuehrt admin1 teils OHNE Diakritika. Der exakte Lookup lief deshalb ins
  // Leere, und auf /country/germany stand in jeder Sprache "Baden-Wurttemberg" — ein Name, den es
  // weder auf Deutsch noch auf Englisch gibt (gemessen 27.08.2026). normKey faengt das ab.
  it("findet die Zeile auch, wenn die Quelle die Diakritika verloren hat", () => {
    expect(localizedRegion("Baden-Wurttemberg", "de")).toBe("Baden-Württemberg");
    expect(localizedRegion("Baden-Wurttemberg", "fr")).toBe("Bade-Wurtemberg");
    expect(localizedRegion("Baden-Wurttemberg", "pl")).toBe("Badenia-Wirtembergia");
    // Die exakte Schreibweise darf davon unberuehrt bleiben.
    expect(localizedRegion("Baden-Württemberg", "de")).toBe("Baden-Württemberg");
  });

  it("strips the English administrative wrapper the source data adds", () => {
    expect(localizedRegion("State of Berlin", "de")).toBe("Berlin");
    expect(localizedRegion("State of Berlin", "en")).toBe("Berlin");
    expect(localizedRegion("Province of Milan", "en")).toBe("Milan");
    expect(localizedRegion("Free State of Saxony", "de")).toBe("Sachsen");
    expect(localizedRegion("Zeeland Province", "en")).toBe("Zeeland");
  });

  it("resolves a regional locale onto its base language", () => {
    expect(localizedRegion("Bavaria", "de-AT")).toBe("Bayern");
  });

  it("falls back to English, never to a key or an empty string", () => {
    // No row for this region → keep its own name rather than blanking the breadcrumb.
    expect(localizedRegion("Kanagawa", "de")).toBe("Kanagawa");
    // Row exists but the language does not → English. Vorarlberg carries de/fr/es/it and all
    // nine non-Latin scripts, so the gap has to be a language the table does not author at
    // all — Hungarian here. (This assertion used to use ja, until ja was filled in.)
    expect(localizedRegion("Vorarlberg", "hu")).toBe("Vorarlberg");
    expect(localizedRegion("", "de")).toBe("");
    expect(localizedRegion(undefined, "de")).toBe("");
  });

  it("is idempotent — localizing an already-localized name keeps it", () => {
    expect(localizedRegion(localizedRegion("Bavaria", "de"), "de")).toBe("Bayern");
    expect(localizedRegion(localizedRegion("Tuscany", "it"), "it")).toBe("Toscana");
  });

  it("has a German value and a unique English key in every row", () => {
    const seen = new Set<string>();
    for (const row of EU_REGION_EXONYMS) {
      expect(row.en, `row without an en key: ${JSON.stringify(row)}`).toBeTruthy();
      expect(row.de, `${row.en} has no German form`).toBeTruthy();
      expect(seen.has(row.en.toLowerCase()), `duplicate row for ${row.en}`).toBe(false);
      seen.add(row.en.toLowerCase());
      for (const [lang, value] of Object.entries(row)) {
        expect(value.trim(), `${row.en}.${lang} is blank`).not.toBe("");
      }
    }
  });

  // A region is the rung ABOVE the city in the breadcrumb, so one English region name is not
  // one page but every city page under it. All 111 rows carry the nine non-Latin scripts;
  // a new row that forgets one fails here rather than shipping "Deutschland / Bavaria" in zh.
  const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"] as const;

  // Asserted on the RENDERED result, not on the row's shape: a row may legitimately carry no
  // non-Latin value of its own and still render, because localizedRegion strips the English
  // administrative wrapper and reuses the city table ("Region of Murcia" → Murcia → مورسيا).
  // Requiring the fields instead of the output would call that working path a failure.
  it("renders every curated region in all nine non-Latin scripts", () => {
    for (const row of EU_REGION_EXONYMS) {
      for (const lang of NON_LATIN) {
        const out = localizedRegion(row.en, lang);
        expect(/[A-Za-z]/.test(out), `${row.en} [${lang}] still reads ${out}`).toBe(false);
      }
    }
  });

  // Same per-language script gate as the beach table: an all-ASCII check only finds a row
  // nobody translated, not a Cyrillic value with a Latin homoglyph spliced into it.
  type Range = readonly [number, number];
  const SHARED: readonly Range[] = [
    [0x20, 0x20], [0x30, 0x39], [0x28, 0x29], [0xff08, 0xff09],
    [0x2d, 0x2d], [0x2010, 0x2015], [0x2019, 0x2019], [0x27, 0x27],
    [0x2e, 0x2e], [0x2c, 0x2c], [0x26, 0x26], [0x2f, 0x2f], [0xb7, 0xb7],
    [0x200c, 0x200c], [0x64b, 0x652], [0x640, 0x640],
  ];
  const SCRIPT: Record<(typeof NON_LATIN)[number], readonly Range[]> = {
    zh: [[0x4e00, 0x9fff], [0x3000, 0x303f], [0xff01, 0xff5e]],
    ja: [[0x3040, 0x30ff], [0x4e00, 0x9fff], [0x3000, 0x303f], [0xff01, 0xff5e]],
    ko: [[0xac00, 0xd7af], [0x1100, 0x11ff], [0x4e00, 0x9fff], [0x3000, 0x303f]],
    ar: [[0x600, 0x6ff], [0x750, 0x77f], [0xfb50, 0xfdff], [0xfe70, 0xfeff]],
    fa: [[0x600, 0x6ff], [0x750, 0x77f], [0xfb50, 0xfdff], [0xfe70, 0xfeff]],
    el: [[0x370, 0x3ff], [0x1f00, 0x1fff]],
    ru: [[0x400, 0x4ff]],
    uk: [[0x400, 0x4ff]],
    bg: [[0x400, 0x4ff]],
  };
  const inRanges = (cp: number, ranges: readonly Range[]) => ranges.some(([lo, hi]) => cp >= lo && cp <= hi);

  it("keeps every non-Latin value inside its own script", () => {
    for (const row of EU_REGION_EXONYMS) {
      for (const lang of NON_LATIN) {
        const v = row[lang];
        if (!v) continue; // no value of its own — it renders through the city fallback
        const stray = [...v].filter((ch) => {
          const cp = ch.codePointAt(0)!;
          return !inRanges(cp, SCRIPT[lang]) && !inRanges(cp, SHARED);
        });
        expect(stray, `${row.en} [${lang}] = ${v} has ${stray.join("")} from another script`).toEqual([]);
      }
    }
  });

  // Der `db`-Alias existiert nur, damit die Zeile unter der Schreibweise der Ortsdatenbank
  // gefunden wird. Wenn er das nicht leistet, ist er wirkungslos — und genau das faellt sonst
  // niemandem auf, weil die Zeile ja weiterhin unter ihrem `en` antwortet.
  it("findet jede Zeile auch unter ihrer Datenbank-Schreibweise", () => {
    for (const row of EU_REGION_EXONYMS) {
      if (!row.db) continue;
      expect(row.db, `${row.en}: db ist identisch mit en und damit ueberfluessig`).not.toBe(row.en);
      for (const lang of NON_LATIN) {
        const out = localizedRegion(row.db, lang);
        expect(/[A-Za-z]/.test(out), `${row.en} via db="${row.db}" [${lang}] liefert ${out}`).toBe(false);
      }
      expect(localizedRegion(row.db, "de"), `${row.db} [de]`).toBe(row.de);
    }
  });

  it("haelt die Exonym-Tabelle in Bloecken, damit tsc sie noch darstellen kann", () => {
    // Als EIN Literal mit ueber 1.800 Eintraegen brach der Typcheck mit TS2590 ab ("union type
    // that is too complex to represent"). Die Testsuite lief weiter — vitest typprueft nicht —,
    // der Build waere gescheitert. Wer die Bloecke wieder zusammenfuehrt, bekommt denselben
    // Fehler zurueck, und zwar erst im Build.
    const src = readFileSync(new URL("./place-region-exonyms.ts", import.meta.url), "utf8");
    const bloecke = src.match(/const REGION_BLOCK_\d+: Record<string, string>\[\] = \[/g) ?? [];
    expect(bloecke.length, "die Tabelle steht wieder in einem Stueck").toBeGreaterThan(1);
    // Und jeder Block muss in der Ausgabe landen, sonst fehlen seine Regionen still.
    for (let i = 1; i <= bloecke.length; i++) {
      expect(src, `REGION_BLOCK_${i} wird nicht zusammengefuegt`).toContain(`...REGION_BLOCK_${i},`);
    }
  });

  // ALLE 47 JAPANISCHEN PRAEFEKTUREN, nicht eine Stichprobe.
  //
  // Wie sie beantwortet werden, ist zweistufig: 29 haben eine kuratierte Zeile in
  // `place-region-exonyms` (blanker Name, 北海道/青森/栃木/沖縄 — ohne 県, das ist die
  // Hauskonvention), die uebrigen 18 fallen in `localizedRegion` auf die STAEDTEtabelle zurueck.
  // Das traegt meistens, weil 41 der 47 wie ihre Hauptstadt heissen — aber nicht immer, und der
  // Laendercode kann es nicht retten, wenn Praefektur UND gleichnamige Stadt in Japan liegen.
  //
  // Gefunden an einer Live-Sonde am 08.10.2026: /ja/weather/japan/omiya (ein Ortsteil von
  // 常陸大宮市 in IBARAKI) trug im Titel 「Ōmiya（茨木）」 — 茨木市 liegt in 大阪府, 300 km weg.
  //
  // Diese Zusage prueft die GANZE Menge, weil eine Stichprobe genau den Fall verfehlt, der sie
  // ausgeloest hat: meine erste Sonde befragte die Staedtetabelle direkt statt
  // `localizedRegion` und meldete sechs Defekte, von denen fuenf keine waren.
  describe("japanische Praefekturen", () => {
    const PRAEFEKTUREN: Record<string, string> = {
      Hokkaido: "北海道", Aomori: "青森", Iwate: "岩手", Miyagi: "宮城", Akita: "秋田",
      Yamagata: "山形", Fukushima: "福島", Ibaraki: "茨城", Tochigi: "栃木", Gunma: "群馬",
      Saitama: "埼玉", Chiba: "千葉", Tokyo: "東京", Kanagawa: "神奈川", Niigata: "新潟",
      Toyama: "富山", Ishikawa: "石川", Fukui: "福井", Yamanashi: "山梨", Nagano: "長野",
      Gifu: "岐阜", Shizuoka: "静岡", Aichi: "愛知", Mie: "三重", Shiga: "滋賀",
      Kyoto: "京都", Osaka: "大阪", Hyogo: "兵庫", Nara: "奈良", Wakayama: "和歌山",
      Tottori: "鳥取", Shimane: "島根", Okayama: "岡山", Hiroshima: "広島", Yamaguchi: "山口",
      Tokushima: "徳島", Kagawa: "香川", Ehime: "愛媛", Kochi: "高知", Fukuoka: "福岡",
      Saga: "佐賀", Nagasaki: "長崎", Kumamoto: "熊本", Oita: "大分", Miyazaki: "宮崎",
      Kagoshima: "鹿児島", Okinawa: "沖縄",
    };

    it("antworten auf Japanisch mit ihrem eigenen Namen — alle 47", () => {
      const falsch = Object.entries(PRAEFEKTUREN)
        .map(([en, ja]) => ({ en, soll: ja, ist: localizedRegion(en, "ja", "JP") }))
        .filter((x) => x.ist !== x.soll);
      expect(falsch, `Praefekturen mit falschem japanischem Namen:\n${
        falsch.map((x) => `  ${x.en}: ist „${x.ist}“, soll „${x.soll}“`).join("\n")}`).toEqual([]);
    });

    it("der Staedte-Rueckfall traegt die 18 ohne kuratierte Zeile — er darf nicht wegfallen", () => {
      // DER ABSTAND: ohne diese Zusage bliebe die obige auch dann gruen, wenn jemand den
      // Rueckfall entfernt und alle 18 durch kuratierte Zeilen ersetzt — was in Ordnung waere —,
      // aber auch dann, wenn er ihn entfernt und die 18 LATEINISCH stehen bleiben. Diese drei
      // haben KEINE Zeile in place-region-exonyms und kommen allein ueber die Staedtetabelle.
      expect(localizedRegion("Chiba", "ja", "JP")).toBe("千葉");
      expect(localizedRegion("Okayama", "ja", "JP")).toBe("岡山");
      expect(localizedRegion("Kumamoto", "ja", "JP")).toBe("熊本");
    });
  });
});
