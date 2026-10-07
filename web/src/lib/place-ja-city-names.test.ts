import { describe, it, expect } from "vitest";
import { localizedCity, canonicalEnglishName } from "@/lib/place-i18n";
import { JA_CITY_NAMES } from "@/lib/place-ja-city-names";
import { JA_STAEDTE } from "@/lib/seo/ja-city-facts";
import { LOCALES } from "@/lib/i18n";

const LANGS = LOCALES.map((l) => l.code);

// Zeichenklassen, aus denen ein japanischer Ortsname besteht: Kanji, Hiragana, Katakana.
// さいたま und ひたちなか sind Hiragana, つくば ebenso — also keine reine Kanji-Pruefung.
const JAPANISCH = /^[々〆぀-ヿ一-鿿ー]+$/u;

/** Die Bezirksnamen, die ihr 区 BEHALTEN. Gemessen, nicht gewaehlt — siehe
 *  place-ja-city-names.ts: 「港 天気」 schlaegt auf Haefen, 「北 天気」 auf andere Orte.
 *
 *  Zwei kamen am 07.10.2026 mit der Gegenlesung der zweiten Charge hinzu:
 *    千代田区  blankes 千代田 kollidiert mit 千代田町 in Gunma, und beide Gegenleser sagen
 *              unabhaengig, dass bei einem Sonderbezirk das 区 zum gebraeuchlichen Namen
 *              gehoert: niemand sagt 「千代田の天気」.
 *    岩槻区    IST kein Sonderbezirk, sondern ein VERWALTUNGSBEZIRK von さいたま市 — bis 2005
 *              die Stadt 岩槻市. Es kam durch das Sieb, weil die 行政区 der 20 政令指定都市
 *              ebenfalls einen 全国地方公共団体コード tragen (岩槻区 = 11110); das Sieb nahm
 *              „hat einen Code“ fuer „ist eine Gemeinde“. Gemessen tragen 177 Entitaeten die
 *              Klasse 日本の区 (Q137773) gegen 23 der Klasse 日本の特別区 (Q5327704) — die
 *              Tokioter sind echte Gemeinden, die anderen nicht. Das 区 ist hier also nicht nur
 *              Lesbarkeit, es ist die Sachlage. */
const MIT_KU = new Set(["港区", "北区", "中央区", "千代田区", "さいたま市岩槻区"]);

describe("JA_CITY_NAMES — die Tabelle selbst", () => {
  it("ist nicht leer und waechst nur absichtlich", () => {
    // Eine Ratsche, keine Gleichheit: die Zahl darf steigen, und ein EINBRUCH ist ein Befund.
    // 163 Zeilen waren der Stand vom 06.10.2026, 384 der vom 07.10.2026 (Charge 1: 北海道, 東北
    // und 関東). Drei Namen der Charge stehen ABSICHTLICH nicht hier, sondern in CC_EXONYMS —
    // Ōta, Chita und Takeo, deren Schreibweise eine aeltere Exonymtabelle schon beansprucht.
    expect(Object.keys(JA_CITY_NAMES).length).toBeGreaterThanOrEqual(384);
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
    // Yokkaichi ist das 市 Teil des NAMENS („Markt am vierten Tag“), die amtliche Vollform
    // lautet 四日市市 mit zwei 市, und abgestreift wird nur das zweite. Gemessen am 06.10.2026:
    // 「四日市 天気 」 traegt 雨雲レーダー・2週間・1ヶ月・過去・明日, also die volle Reihe.
    // Dieselbe Bauart hat 廿日市 (Hatsukaichi), das im Pool nicht vorkommt — steht hier mit,
    // damit die naechste Charge nicht an derselben Stelle rot wird.
    const LEXIKALISCHES_SHI = new Set(["四日市", "廿日市", "野々市"]);

    // DIESELBE BAUART BEI 町 UND 村 — hier steht die Form im Wortstamm und nicht am Ende als
    // Gemeindeform. Die amtliche Vollform trägt sie dann ZWEIMAL (十日町市, 玉村町), und
    // abgestreift wird nur die letzte. 羽村市, 大村市, 田村市 und 大町市 tragen sie einmal im
    // Stamm und einmal als Form. Gefunden beim Aufbereiten der Chargen, nicht beim Lesen:
    // eine Regel „kein Wert endet auf 村“ hätte 羽村 (Hamura, 54.000 Einwohner) stumm
    // verworfen oder zu 羽 gekürzt.
    const LEXIKALISCHE_FORM = new Set(["羽村", "大村", "玉村", "田村", "大町", "十日町"]);

    // DIE STÄDTE, DEREN GEMEINDEFORM ABSICHTLICH BLEIBT.
    //
    // Die REGEL lautet: ein Name, der ohne seine Gemeindeform als gewöhnliches Wort, als
    // anderer Ort oder in einer anderen Lesung gelesen wird, behält sie. Das ist dieselbe Regel
    // wie bei 港区 und 北区 oben, nur mit 市 und 町 statt 区. Die Autovervollständigung ist dabei
    // ein Indiz, nicht der Maßstab — das hat die Gegenlesung am 07.10.2026 richtiggestellt: sie
    // mißt, was GETIPPT wird, und beantwortet nicht, was im Fließtext LESBAR ist.
    //
    // Gemessen an der japanischen Autovervollständigung (07.10.2026) — die Kurzform zieht einen
    // anderen Ort herbei, oder die Maschine setzt das 市 selbst:
    //   旭  →  nur VIER Vorschläge, darunter 「松本市旭 天気」 — ein Stadtteil von Matsumoto
    //   光  →  「光 天気 予報 山口」 (Suchende setzen die Präfektur) und 「横芝光 天気」 (横芝光町)
    //   関  →  「関 天気 三重」 (das 関町 in Mie) und 「佐賀関 天気」 (佐賀関 in Ōita)
    //   燕  →  「燕市 天気」: die Vervollständigung setzt das 市 von selbst
    //
    // Von der Gegenlesung nachgetragen, jeder Fall an der LESUNG festgemacht und von je einem
    // der beiden Tore am gerenderten Text belegt:
    //   国立市  国立 liest sich zuerst こくりつ, „staatlich“ (国立大学, 国立公園). Gerendert stand
    //           「国立の天気は…」 und 「東京都の国立の平年値」 — „das Wetter des Staatlichen“.
    //   行方市  行方 liest sich zuerst ゆくえ, „Verbleib“ (行方不明); die Stadt heißt なめがた.
    //           Gilt als einer der schwerstlesbaren Gemeindenamen Ibarakis.
    //   下野市  下野 ist der ALTE PROVINZNAME des ganzen 栃木県 — 「下野（栃木県）」 sagt zweimal
    //           dasselbe, und die Zeichenkettenprüfung kann das nicht sehen, weil die beiden
    //           Schriftbilder nichts teilen. Zweite Lesung げや (下野する).
    //   蕨市    蕨 ist der Adlerfarn. 「関東地方の蕨について」 liest sich wie eine Pflanzenangabe.
    //           Hier stand bis zur Gegenlesung KEINE Ausnahme, mit der Begründung, die
    //           Autovervollständigung sei sauber — ein Widerspruch zur Regel oben, den das erste
    //           Tor ausdrücklich bestritten hat. Es hatte recht: 蕨 ist genau der Fall.
    //   みどり市 みどり ist das Wort für „grün“ und trägt keinen Ortscharakter; dazu die vielen
    //           緑区／みどり区 in さいたま, 相模原, 横浜, 千葉.
    //   小川町  小川 heißt „Bach“ und ist ein häufiger Familienname. Hier widersprachen sich die
    //           DATEN selbst: der Ortsspeicher nennt den Ort „Ogawamachi“ und der Slug lautet
    //           `ogawamachi` — die Gemeindeform steckt dort im Namen, nur die Anzeige schnitt
    //           sie ab.
    //
    // Und zwei, bei denen nicht die Lesung, sondern die WORTGRENZE fehlt. Reines Hiragana hat
    // keinen Schriftwechsel, an dem das Auge den Namen findet:
    //   にかほ市  Die Vorlage endet auf 「をもとに」, der Name beginnt mit 「に」 — gerendert stand
    //             「…をもとににかほの座標に…」, drei に in Folge, was wie ein Tippfehler aussieht.
    //   いすみ市  「千葉県のいすみの天気」 ist eine reine Kana-Kette, die man als 「の・いす・みの」
    //             zerlegen kann.
    //
    // 萩 bleibt vorläufig ohne Ausnahme — es liegt in einer späteren Charge, und derselbe
    // Einwand trifft es: 萩 ist der Buschklee. Es wird dort entschieden, nicht hier.
    const MIT_SHI_GEMESSEN = new Set([
      "旭市", "光市", "関市", "燕市",
      "国立市", "行方市", "下野市", "蕨市", "みどり市", "小川町", "にかほ市", "いすみ市",
      // NACH DER NACHKONTROLLE dazu. Die ersten vier aus demselben Grund wie にかほ市 und
      // いすみ市: ein Name, der ausschliesslich aus Hiragana besteht, hat im Fliesstext keine
      // Wortgrenze. 「のかすみがうらの」 sind acht Kana zwischen zwei の. Die Regel ist also nicht
      // „diese Liste", sondern „rein Kana traegt seine Gemeindeform mit".
      //   ひたちなか市 「茨城県のひたちなかの平年値を」
      //   つくばみらい市 「もとにつくばみらいの座標に」
      //   かすみがうら市 「関東地方のかすみがうらの大気汚染を」
      // 西東京市 ist kein Kana-Fall, braucht aber dieselbe Medizin: 「西東京」 ist der gaengige
      // Sammelbegriff fuer den Westen Tokios (西東京バス, 西東京地区), und 「西東京の天気」 liest
      // sich als „das Wetter von West-Tokio". Verschaerft dadurch, dass die Klammer（東京都）bei
      // diesem Namen gerade weggefallen ist — der letzte Hinweis auf eine Gemeinde war damit weg.
      "ひたちなか市", "つくばみらい市", "かすみがうら市", "西東京市",
    ]);

    const mitSuffix = Object.entries(JA_CITY_NAMES)
      .filter(([, ja]) => /[市町村]$/u.test(ja))
      .filter(([, ja]) => !LEXIKALISCHES_SHI.has(ja) && !LEXIKALISCHE_FORM.has(ja)
        && !MIT_SHI_GEMESSEN.has(ja));
    expect(mitSuffix, `Suffix nicht abgestreift: ${JSON.stringify(mitSuffix)}`).toEqual([]);

    // UND DIE GEGENRICHTUNG. Eine Ausnahme, die nicht mehr greift, ist beim nächsten Lauf
    // still verschwunden — der Ort hätte seinen japanischen Namen verloren, und nichts wäre
    // rot geworden. Geprüft wird darum nicht „die Ausnahme steht in der Tabelle“ (das wäre
    // nach einer Charge falsch, weil 光市 und 関市 in späteren Landesteilen liegen), sondern
    // die VERBINDUNG beider Tabellen: ist der Ort in der Faktentabelle angekommen, muss er
    // auch seinen Namen tragen. Genau diese Drift zwischen den zwei Mengen war der Mangel bei
    // `gifu`, den erst der Sitemap-Abgleich fand.
    const AUSNAHME_SLUG: ReadonlyArray<readonly [string, string]> = [
      ["四日市", "yokkaichi"], ["廿日市", "hatsukaichi"], ["野々市", "nonoichi"],
      ["羽村", "hamura"], ["大村", "omura"], ["玉村", "tamamura"], ["田村", "tamura"],
      ["大町", "omachi"], ["十日町", "tokamachi"],
      ["旭市", "asahi"], ["光市", "hikari"], ["関市", "sekimachi"], ["燕市", "tsubame"],
      ["国立市", "kunitachi"], ["行方市", "namegata"], ["下野市", "shimotsuke"],
      ["蕨市", "warabi"], ["みどり市", "midori"], ["小川町", "ogawamachi"],
      ["にかほ市", "nikaho"], ["いすみ市", "isumi"],
      ["千代田区", "chiyoda"], ["さいたま市岩槻区", "iwatsuki"],
      ["ひたちなか市", "hitachi-naka"], ["つくばみらい市", "tsukubamirai"],
      ["かすみがうら市", "kasumigaura"], ["西東京市", "nishi-tokyo-shi"],
    ];
    const werte = new Set(Object.values(JA_CITY_NAMES));
    const tot = AUSNAHME_SLUG
      .filter(([ja, slug]) => slug in JA_STAEDTE && !werte.has(ja))
      .map(([ja, slug]) => `${slug} = ${ja}`);
    expect(tot, `Ort in der Faktentabelle, Ausnahme greift aber nicht: ${JSON.stringify(tot)}`)
      .toEqual([]);
  });

  it("nur die GEMESSENEN Bezirke behalten ihr 区", () => {
    const mitKu = Object.entries(JA_CITY_NAMES).filter(([, ja]) => ja.endsWith("区"));
    for (const [en, ja] of mitKu) {
      expect(MIT_KU.has(ja), `${en} = ${ja} — 区 nur fuer die gemessenen Lageworte`).toBe(true);
    }
    // Und umgekehrt: die Ausnahme muss GREIFEN, sonst ist sie beim naechsten Lauf still weg.
    expect(mitKu.length).toBeGreaterThanOrEqual(5);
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
      // Ein Name, den ZWEI Schluessel teilen (港区 steht fuer „Minato“ und „Minato City“),
      // darf auf einen der beiden zeigen — first-wins, und beide benennen denselben Ort.
      if (!back) verloren.push(`${ja} (${en})`);
    }
    expect(verloren, `kein Rueckweg: ${verloren.join(", ")}`).toEqual([]);
  });
});
