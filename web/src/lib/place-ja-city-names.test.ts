import { describe, it, expect } from "vitest";
import { localizedCity, canonicalEnglishName } from "@/lib/place-i18n";
import { JA_CITY_NAMES } from "@/lib/place-ja-city-names";
import { LOCALES } from "@/lib/i18n";

const LANGS = LOCALES.map((l) => l.code);

// Zeichenklassen, aus denen ein japanischer Ortsname besteht: Kanji, Hiragana, Katakana.
// さいたま und ひたちなか sind Hiragana, つくば ebenso — also keine reine Kanji-Pruefung.
const JAPANISCH = /^[々〆぀-ヿ一-鿿ー]+$/u;

/** Die vier Bezirksnamen, die ihr 区 BEHALTEN. Gemessen, nicht gewaehlt — siehe
 *  place-ja-city-names.ts: 「港 天気」 schlaegt auf Haefen, 「北 天気」 auf andere Orte. */
const MIT_KU = new Set(["港区", "北区", "中央区"]);

describe("JA_CITY_NAMES — die Tabelle selbst", () => {
  it("ist nicht leer und waechst nur absichtlich", () => {
    // Eine Ratsche, keine Gleichheit: die Zahl darf steigen, und ein EINBRUCH ist ein Befund.
    // 163 Zeilen sind der Stand vom 06.10.2026.
    expect(Object.keys(JA_CITY_NAMES).length).toBeGreaterThanOrEqual(163);
  });

  it("jeder Wert ist in japanischer Schrift geschrieben", () => {
    // Das ist die Pruefung, die den eigentlichen Befund festnagelt: eine Zeile, die aus
    // Versehen den lateinischen Namen traegt, waere genau der Mangel, den diese Datei behebt.
    const latein = Object.entries(JA_CITY_NAMES).filter(([, ja]) => !JAPANISCH.test(ja));
    expect(latein, `nicht japanisch: ${JSON.stringify(latein)}`).toEqual([]);
  });

  it("kein Wert traegt das Suffix 市, 町 oder 村", () => {
    // Gemessen ueber 132 Staedte: getippt wird der blanke Name. Das 市 fuehren die
    // Wettbewerber im Titel, die Suchenden nicht.
    //
    // AUSNAHME 四日市 — und diese Zeile hat der Waechter gefunden, nicht der Autor. Bei
    // Yokkaichi ist das 市 Teil des NAMENS („Markt am vierten Tag"), die amtliche Vollform
    // lautet 四日市市 mit zwei 市, und abgestreift wird nur das zweite. Gemessen am 06.10.2026:
    // 「四日市 天気 」 traegt 雨雲レーダー・2週間・1ヶ月・過去・明日, also die volle Reihe.
    // Dieselbe Bauart hat 廿日市 (Hatsukaichi), das im Pool nicht vorkommt — steht hier mit,
    // damit die naechste Charge nicht an derselben Stelle rot wird.
    const LEXIKALISCHES_SHI = new Set(["四日市", "廿日市"]);
    const mitSuffix = Object.entries(JA_CITY_NAMES)
      .filter(([, ja]) => /[市町村]$/u.test(ja) && !LEXIKALISCHES_SHI.has(ja));
    expect(mitSuffix, `Suffix nicht abgestreift: ${JSON.stringify(mitSuffix)}`).toEqual([]);
  });

  it("nur die GEMESSENEN Bezirke behalten ihr 区", () => {
    const mitKu = Object.entries(JA_CITY_NAMES).filter(([, ja]) => ja.endsWith("区"));
    for (const [en, ja] of mitKu) {
      expect(MIT_KU.has(ja), `${en} = ${ja} — 区 nur fuer die gemessenen Lageworte`).toBe(true);
    }
    // Und umgekehrt: die Ausnahme muss GREIFEN, sonst ist sie beim naechsten Lauf still weg.
    expect(mitKu.length).toBeGreaterThanOrEqual(3);
  });

  it("kein Schluessel ist selbst japanisch geschrieben", () => {
    // Die Tabelle wird mit dem Namen des Ortsspeichers befragt, und der ist lateinisch.
    // Ein japanischer Schluessel waere unerreichbar und sieht beim Lesen richtig aus.
    const falsch = Object.keys(JA_CITY_NAMES).filter((en) => JAPANISCH.test(en));
    expect(falsch, `japanischer Schluessel: ${JSON.stringify(falsch)}`).toEqual([]);
  });
});

describe("localizedCity — japanische Orte auf Japanisch", () => {
  it("loest JEDEN Schluessel der Tabelle fuer ja + JP auf", () => {
    // Die Tabelle zu haben heisst nicht, dass sie erreicht wird: `registerSpellings` ist
    // first-wins, und ein Name, den eine frueher laufende Tabelle schon beansprucht, bekommt
    // den japanischen Wert nicht. Das prueft also die EINHAENGUNG, nicht die Daten.
    const daneben: string[] = [];
    for (const [en, ja] of Object.entries(JA_CITY_NAMES)) {
      const got = localizedCity(en, "ja", "JP");
      if (got !== ja) daneben.push(`${en}: erwartet ${ja}, bekommen ${got}`);
    }
    expect(daneben, daneben.join(" | ")).toEqual([]);
  });

  it("benennt die Staedte des Befunds", () => {
    // Die Seiten, an denen der Mangel live gemessen wurde (06.10.2026).
    expect(localizedCity("Himeji", "ja", "JP")).toBe("姫路");
    expect(localizedCity("Utsunomiya", "ja", "JP")).toBe("宇都宮");
    expect(localizedCity("Kanazawa", "ja", "JP")).toBe("金沢");
    expect(localizedCity("Matsuyama", "ja", "JP")).toBe("松山");
  });

  it("Ibaraki ist 茨木 (Osaka) und nicht 茨城 (die Praefektur)", () => {
    // Der Schluessel bedient den Ort bei 34,82 N / 135,57 O, also 茨木市 in Osaka.
    // 茨城 ist die Praefektur im Kantoo, 400 km entfernt: gleiche Lesung, andere Kanji.
    expect(localizedCity("Ibaraki", "ja", "JP")).toBe("茨木");
  });

  it("die 33 anderen Sprachen bleiben beim lateinischen Namen", () => {
    // Das ist die Zusicherung des Auftrags: NUR Japanisch fuer japanische Orte. Die Zeilen
    // tragen nur `en` und `ja`, also faellt jede andere Sprache auf `entry.en` zurueck.
    for (const lang of LANGS.filter((l) => l !== "ja")) {
      expect(localizedCity("Himeji", lang, "JP"), lang).toBe("Himeji");
      expect(localizedCity("Utsunomiya", lang, "JP"), lang).toBe("Utsunomiya");
      expect(localizedCity("Kakamigahara", lang, "JP"), lang).toBe("Kakamigahara");
    }
  });
});

describe("localizedCity — der japanische Name bleibt in Japan", () => {
  // DIE EIGENTLICHE GEFAHR dieser Tabelle. Ohne Laendertor truege jeder gleichnamige Ort der
  // Welt den japanischen Namen — und unter den 163 stehen Namen, die es mehrfach gibt. Geprueft
  // werden darum die NEGATIVfaelle, nicht die positiven (dieselbe Regel wie bei fr-city-copy,
  // wo die franzoesischsprachigen Nachbarn die gefaehrlichen Faelle sind).
  const MEHRDEUTIG = ["Toyota", "Nara", "Fuji", "Izumi", "Tsu", "Yao", "Hino", "Minato",
                      "Kita", "Chūō", "Sakura", "Noda", "Kure", "Oyama", "Tochigi"];

  it("gibt fuer ein anderes Land den lateinischen Namen zurueck", () => {
    for (const en of MEHRDEUTIG) {
      if (!(en in JA_CITY_NAMES)) continue;
      for (const cc of ["US", "BR", "CN", "KR", "DE", "MX"]) {
        expect(localizedCity(en, "ja", cc), `${en} in ${cc}`).toBe(en);
      }
    }
  });

  it("nennt auch ohne Laenderangabe keinen fremden Ort japanisch, wenn der Name gepinnt ist", () => {
    // Ohne `cc` gilt die alte Nachsicht (appliesIn gibt true), und das ist Absicht: der
    // Aufrufer, der kein Land kennt, bekommt die beste Vermutung. Festgehalten wird hier nur,
    // dass das so IST — damit ein spaeterer Umbau es nicht unbemerkt aendert.
    expect(localizedCity("Himeji", "ja")).toBe("姫路");
  });
});

describe("Rueckweg: wer 姫路 tippt, findet Himeji", () => {
  it("macht die japanische Schreibweise auch als EINGABE erreichbar", () => {
    // Genau der Fehler, den der Kommentar an registerSpellings fuer 東京 beschreibt: ein Name
    // war als AUSGABE erreichbar und als EINGABE nicht, womit die japanische Ortssuche leer
    // blieb. Darum wird die Tabelle wie CJK_EXONYMS eingehaengt und nicht ueber CC_EXONYMS.
    expect(canonicalEnglishName("姫路")).toBe("Himeji");
    expect(canonicalEnglishName("宇都宮")).toBe("Utsunomiya");
    expect(canonicalEnglishName("金沢")).toBe("Kanazawa");
  });

  it("findet jeden Namen der Tabelle zurueck", () => {
    const verloren: string[] = [];
    for (const [en, ja] of Object.entries(JA_CITY_NAMES)) {
      const back = canonicalEnglishName(ja);
      // Ein Name, den ZWEI Schluessel teilen (港区 steht fuer „Minato" und „Minato City"),
      // darf auf einen der beiden zeigen — first-wins, und beide benennen denselben Ort.
      if (!back) verloren.push(`${ja} (${en})`);
    }
    expect(verloren, `kein Rueckweg: ${verloren.join(", ")}`).toEqual([]);
  });
});
