import { describe, it, expect } from "vitest";
import { localizedCity, canonicalEnglishName } from "@/lib/place-i18n";
import { JA_CITY_NAMES } from "@/lib/place-ja-city-names";
import { JA_STAEDTE, praefekturLohnt } from "@/lib/seo/ja-city-facts";
import { slugify } from "@/lib/slug";
import { LOCALES } from "@/lib/i18n";

const LANGS = LOCALES.map((l) => l.code);

// Zeichenklassen, aus denen ein japanischer Ortsname besteht: Kanji, Hiragana, Katakana.
// さいたま und ひたちなか sind Hiragana, つくば ebenso — also keine reine Kanji-Pruefung.
const JAPANISCH = /^[々〆぀-ヿ一-鿿ー]+$/u;

// UND EINE ZWEITE FORM, seit Charge 4a: 「<Ortsname>（<Traegergemeinde>）」.
//
// Die 105 Seiten dieser Charge sind keine Gemeindesitze, sondern Stadtteile (浅草, 秋葉原, 四谷)
// und bis 2006 eingemeindete Altgemeinden (与野, 武生, 今市). Bei ihnen traegt die Gemeindeform
// einen HISTORISCHEN Zustand — 「与野市の天気」 behauptete eine Gemeinde, die seit 2001 nicht mehr
// existiert —, also faellt sie. Damit fehlt aber, was sie geleistet hat: die Wortgrenze und die
// Unterscheidung vom Gattungswort. Der Anker wechselt darum von der Endung auf die heutige
// Traegergemeinde, und die steht in vollbreiten Klammern dahinter.
//
// Der ORTSNAME steht VORNE, weil er das Suchwort ist: 「浅草 天気」 wird getippt,
// 「台東区浅草 天気」 kaum. Behauptet wird nichts Falsches — 浅草 LIEGT in 台東区, und 与野 LIEGT
// in さいたま市, auch wenn 与野市 nicht mehr existiert.
const MIT_TRAEGER = /^([々〆぀-ヿ一-鿿ー]+)（([々〆぀-ヿ一-鿿ー]+)）$/u;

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
const MIT_KU = new Set([
  "港区", "北区", "中央区", "千代田区",
  // DIE KETTE MIT DER STADT fuer die drei 行政区 im Korpus. Sie tragen denselben Gemeindecode wie
  // eine Gemeinde, sind aber keine — und 区 auf Praefekturebene ist den Tokioter 特別区
  // vorbehalten, weil nur die eigene Gebietskoerperschaften sind. Erwartet wird die Kette, die
  // auch auf dem Briefumschlag steht.
  "さいたま市岩槻区", "浜松市浜北区", "京都市上京区",
]);

// Der Anzeigename eines Faktenslugs, auf demselben Weg wie in der Laufzeit: ueber den
// ENGLISCHEN Namen und `localizedCity`. Drei Namen stehen nicht in dieser Tabelle, sondern in
// place-major-exonyms (Ōta, Saitama) beziehungsweise CC_EXONYMS (Chita) — darum der Rueckfall
// ueber den Slug und die kleine Makron-Liste.
const EN_VON_SLUG = new Map<string, string>();
for (const en of Object.keys(JA_CITY_NAMES)) EN_VON_SLUG.set(slugify(en), en);
const EN_MIT_MAKRON: Readonly<Record<string, string>> = { ota: "Ōta" };
function anzeigeNameJa(slug: string): string {
  return localizedCity(EN_VON_SLUG.get(slug) ?? EN_MIT_MAKRON[slug] ?? slug, "ja", "JP");
}

describe("JA_CITY_NAMES — die Tabelle selbst", () => {
  it("ist nicht leer und waechst nur absichtlich", () => {
    // Eine Ratsche, keine Gleichheit: die Zahl darf steigen, und ein EINBRUCH ist ein Befund.
    // 163 Zeilen waren der Stand vom 06.10.2026, 384 nach Charge 1 (北海道, 東北, 関東), 605 nach
    // Charge 2 (中部, 近畿) und 763 nach Charge 3 (中国, 四国, 九州, 沖縄). Vier Namen stehen
    // ABSICHTLICH nicht hier: Ōta und Saitama tragen ihren japanischen Namen in
    // place-major-exonyms, Chita und Takeo in CC_EXONYMS, weil dort eine aeltere Zeile die
    // Schreibweise schon beansprucht.
    //
    // HIER STAND „damit sind ALLE japanischen Gemeindesitze der Sitemap belegt“ — das war falsch,
    // und zwar nicht knapp. Gemessen am 08.10.2026 gegen die Produktions-Sitemap (1.043
    // `/weather/japan/`-URLs) fehlten 244 Slugs, davon 86 die EINZIGE Seite einer heutigen
    // Gemeinde. Sie fehlten, weil ich ihre Slugs nach dem AUSSEHEN als Adressfragmente
    // eingeordnet hatte: 戸田市 heisst im Ortsspeicher `shimotoda`, 八代市 `honmachi`, 白山市
    // `matsuto`. Charge 6 holt die 47 heraus, die unter 2 km vom Rathaus liegen und die
    // Einwohnerzahl ihrer Gemeinde tragen. Was davon noch offen ist, steht im Kopf von Charge 6.
    //
    // Die Zahl ist 919 und nicht 920: eine Regex-Zaehlung ueber die Quelle trifft zusaetzlich
    // die Kommentarzeile 14 der Tabellendatei (`"name":"Himeji"` im JSON-LD-Beispiel). Wer hier
    // nachzaehlt, zaehle `Object.keys`, nicht Zeilen.
    expect(Object.keys(JA_CITY_NAMES).length).toBeGreaterThanOrEqual(919);
  });

  it("jeder Wert ist in japanischer Schrift geschrieben", () => {
    // Das ist die Pruefung, die den eigentlichen Befund festnagelt: eine Zeile, die aus
    // Versehen den lateinischen Namen traegt, waere genau der Mangel, den diese Datei behebt.
    const latein = Object.entries(JA_CITY_NAMES)
      .filter(([, ja]) => !JAPANISCH.test(ja) && !MIT_TRAEGER.test(ja));
    expect(latein, `nicht japanisch: ${JSON.stringify(latein)}`).toEqual([]);
  });

  it("die Traegerklammer nennt eine GEMEINDE und nicht irgendetwas", () => {
    // Die Klammer ist die Stelle, an der diese Charge etwas BEHAUPTET, und darum wird sie
    // geprueft: ihr Inhalt muss auf eine Gemeindeform enden (市/区/町/村). 「浅草（台東区）」 ist
    // eine Aussage ueber die Lage; 「浅草（東京都）」 waere eine ueber die Praefektur und damit
    // Sache der Titelklammer, 「浅草（下町）」 waere gar keine.
    //
    // Die Kette mit einem Verwaltungsbezirk ist ausdruecklich erlaubt und sogar die genauere
    // Form: 「嵐山（京都市右京区）」, 「青葉台（横浜市青葉区）」, 「春田（名古屋市中川区）」 — dort
    // existiert der Bezirk nur als Teil seiner Stadt, und die Adressform nennt beide.
    const schlecht: string[] = [];
    for (const [en, ja] of Object.entries(JA_CITY_NAMES)) {
      const m = MIT_TRAEGER.exec(ja);
      if (!m) continue;
      // Die Klammer nennt eine GEMEINDE — oder, als Rueckfall, die PRAEFEKTUR. Der Rueckfall ist
      // fuer die vier Orte da, deren Traegergemeinde den Ortsnamen ENTHAELT: 「串木野（いちき串木野市）」
      // stellte 串木野 zweimal in neun Zeichen. Ohne Klammer nannten diese Seiten aber in keinem
      // Element ihre Lage, waehrend alle anderen einen Traeger zeigen — also 「串木野（鹿児島県）」.
      // Dazu 「吉岡（宮城県大和町）」: es gibt mehrere 大和町, und 吉岡町 existiert in 群馬県, also
      // traegt die Klammer dort beides.
      if (!/[市区町村県府都]$/u.test(m[2]!)) schlecht.push(`${en} = ${ja}`);
      // Und die Klammer darf nicht wiederholen, was der Name schon sagt.
      if (m[2]!.includes(m[1]!) || m[1]!.includes(m[2]!)) schlecht.push(`${en} = ${ja} (doppelt)`);
    }
    // HIER STANDEN ZWEI NAMEN MIT DEM ANKER VORNE — 西都市妻 und 新潟市巻 —, und die Begruendung
    // war richtig im Befund und falsch im Schluss. Der Befund: 「妻の天気」 heisst woertlich „das
    // Wetter der Ehefrau", 「巻の天気」 „das Wetter der Rolle“. Der Schluss war die Adressform.
    //
    // Das erste Gegenlese-Tor der Charge 4b hat ihn am 09.10.2026 umgeworfen, und zwar mit dem
    // gerenderten Satz: 「西都市妻の天気は今日と明日の…」 traegt dieselbe Lesung weiter. 西都市 ist
    // hochvertraut, danach steht ein EINZELNES Kanji ohne Wortgrenze, und das Auge nimmt es als
    // Fortsetzung. Die Klammer loest das, weil sie die Grenze SICHTBAR macht; der Anker vorne
    // verschiebt sie nur. Dazu war 新潟市巻 nicht einmal die amtliche Adresse — die lautet
    // 新潟市西蒲区巻, das 区 fehlte.
    //
    // Zwei weitere Gruende, die erst mit Charge 4b entstanden: `hatKlammer` greift jetzt
    // (statt der /市./-Regel, die hier nur zufaellig dasselbe tat), und `{nameKurz}` liefert im
    // zweiten Satz eine Kurzform — vorher wiederholte 「…西都市妻の座標に対して計算した値です」 den
    // ganzen Anker, anders als bei allen 102 uebrigen Ortsteilen.
    const TRAEGER_STATT_ANKER: Readonly<Record<string, string>> = {
      Tsuma: "妻（西都市）", Maki: "巻（新潟市西蒲区）",
    };
    for (const [en, erwartet] of Object.entries(TRAEGER_STATT_ANKER)) {
      expect(JA_CITY_NAMES[en], `${en} braucht die Traegerklammer, nicht den Anker`).toBe(erwartet);
    }
    expect(schlecht, `Traegerklammer ohne Gemeinde: ${JSON.stringify(schlecht)}`).toEqual([]);
    // Gegenprobe: es MUSS solche Namen geben, sonst prueft der Test nichts.
    const mit = Object.values(JA_CITY_NAMES).filter((ja) => MIT_TRAEGER.test(ja));
    expect(mit.length, "keine Traegerklammer — steht Charge 4a noch?").toBeGreaterThanOrEqual(100);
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
    const LEXIKALISCHE_FORM = new Set(["羽村", "大村", "玉村", "田村", "十日町"]);
    // 大町 ist hier WEGGEFALLEN: die Gegenlesung der Charge 2 hat ihm sein 市 gegeben, weil
    // der geschnittene Name auf 町 endet und 大町町 in 佐賀県 eine eigene Gemeinde ist. Es
    // steht jetzt in MIT_SHI_GEMESSEN.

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
    //   西東京市 kein Lesungsfall, aber dieselbe Medizin: 「西東京」 ist der gängige Sammelbegriff
    //           für den Westen Tokios (西東京バス, 西東京地区), und 「西東京の天気」 liest sich als
    //           „das Wetter von West-Tokio“. Verschärft dadurch, dass die Klammer（東京都）bei
    //           diesem Namen weggefallen ist — damit war der letzte Hinweis auf eine Gemeinde weg.
    const MIT_SHI_GEMESSEN = new Set([
      "旭市", "光市", "関市", "燕市",
      "国立市", "行方市", "下野市", "蕨市", "みどり市", "小川町", "西東京市",
      // AUS DER GEGENLESUNG DER CHARGE 2:
      //   山梨市  Name der Praefektur, aber nicht ihre Hauptstadt (das ist 甲府市) — und die
      //           Klammer, die es unterschieden haette, ist unterdrueckt. 栃木市 und 沖縄市
      //           dieselbe Lage; sie standen schon mit blankem Namen im Repository.
      //   村上市  einer der haeufigsten japanischen Familiennamen; 「中部地方の村上について」
      //           liest sich als eine Person.
      //   大町市  nach dem Schnitt endet der Name auf 町, der Leser haelt die Stadt fuer eine
      //           Gemeinde anderen Typs — und 大町町 in 佐賀県 ist eine eigene Gemeinde.
      // NICHT dazugekommen sind 十日町 und 野々市: dort hat die Schnittregel richtig entschieden,
      // 野々市 ist der vollstaendige Stamm (野々市市 waere die Doppelung) und 十日町 die
      // etablierte Kurzform.
      "栃木市", "沖縄市", "山梨市", "村上市", "大町市",
      // AUS CHARGE 3: 萩 ist der Buschklee (萩の花, 山萩). Das erste Tor hatte in Charge 1 meine
      // Begruendung bestritten, 萩 duerfe kurz bleiben, weil die Autovervollstaendigung sauber sei
      // — es hatte recht, die Sonde misst was getippt wird und nicht was im Fliesstext lesbar ist.
      //
      // 府中市 behalten BEIDE Staedte ihr 市, und zwar wegen einer DRITTEN Gemeinde. In 広島県
      // liegen 府中市 (36.754) und 府中町 (51.096) — das 町 ist das groessere und oertlich
      // bekanntere, die Stadt liegt gut 50 km weiter oestlich. Ein Leser aus 府中町, der
      // 「府中（広島県）」 sieht, hat keinen Anlass zu zweifeln und bekommt die Werte eines Ortes
      // eine Stunde entfernt; dass 府中町 keine eigene Seite hat (sein Slug ist von Tokios
      // 府中市 belegt), mildert das nicht, sondern verschaerft es — es gibt keine Seite, auf der
      // er richtig landen koennte. Das 市 schliesst das 町 ausdruecklich aus. Tokio traegt es aus
      // Symmetrie mit: beide Staedte schreiben sich selbst so, und bare 府中 zeigt national
      // ohnehin auf Tokio, was die kleinere Seite benachteiligt.
      "萩市", "府中市",
      // AUS CHARGE 5, und beide folgen zwingend aus den frueheren Regeln:
      //   昭和町  昭和 allein ist die SHŌWA-AERA (昭和時代), eines der haeufigsten Woerter der
      //           Sprache. Dieselbe Klasse wie 国立 („staatlich“) und 蕨 (Adlerfarn).
      // 富良野市 stand hier KURZ und ist zurueckgenommen. Die Gegenlesung hatte das 市 als Kuer
      // gemeldet, nicht als Mangel — drei weitere Gemeinden tragen das Element (上富良野町,
      // 中富良野町, 南富良野町) und 富良野 steht fuer die Gegend (富良野地方). Dagegen stand ein
      // konkreter Preis: `ski-names-l10n` fuehrt das Skigebiet als 富良野, und der
      // Deckungswaechter verlangt, dass die Staedtetabelle dem nicht widerspricht. Dass 富良野 im
      // Korpus die etablierte Form IST, ist das Argument gegen das 市 — und bei einer Kuer gibt
      // die belegte Konvention den Ausschlag.
      //
      // 美作市 steht hier NICHT mehr: die Zeile ist gestrichen. 美作 ist zwar der alte
      // Provinzname 美作国 und haette sein 市 gebraucht, aber die SEITE sitzt 7,8 km vom Rathaus
      // und 8,2 km vom Gemeindesitz 林野 entfernt, den Charge 4a schon als 林野（美作市）benannt
      // hat — sie bedient also eine andere Siedlung als die Stadt. Dasselbe bei 日置: 7,5 km vom
      // Rathaus, 6,0 km von 伊集院, und innerhalb von 日置市 gibt es einen Weiler 日置
      // (鹿児島県日置市日吉町日置). Ob der Datensatz die Stadt oder den Weiler meint, ist aus den
      // Daten nicht zu entscheiden, also keine Zeile.
      "昭和町",
      // AUS CHARGE 6. Hier ist der Grund zum ersten Mal GEMESSEN und nicht erlesen: jeder
      // nackte Name wurde gegen alle 1.705 heutigen Gemeinden gestellt (Wikidata P429 + P31).
      // Zehn der 47 kollidieren, und genau die behalten ihre Form — die anderen 37 nicht.
      //   東海村   東海市 愛知県 traegt 東海 und bedient /japan/tokai (113.787 Einwohner, 367 km
      //           entfernt). Dazu ist 東海 ein LANDESTEILNAME: 「東海地方の東海」 waere derselbe
      //           Fehler, den `landesteilLohnt` fuer 沖縄市 abfaengt — nur dass die Funktion hier
      //           nicht greift, weil der Landesteil der Tabelle 中部 heisst und nicht 東海.
      //   太子町   太子町 gibt es AUCH in 大阪府; die Praefekturklammer trennt die beiden, die
      //           Gemeindeform sagt zusaetzlich, dass es kein Ortsteil ist. Der Slug lautet
      //           `ikaruga` — das 鵤 in 太子町, NICHT das 斑鳩町 in 奈良県. Ein frueherer Lauf
      //           hatte diesen Slug darum ganz ausgeschlossen; die Gemeindeform loest es besser.
      //   大田市   大田区 東京都 traegt dieselbe Lesung, und 太田市 群馬県 eine zweite. Hier stand
      //           „drei Schriftbilder, eine Aussprache“ — es sind VIER, und das vierte steht im
      //           Repository: `place-major-exonyms.ts:614` fuehrt **Daejeon** (Suedkorea) mit
      //           `ja: "大田"`. Blankes 大田 waere damit im eigenen Korpus doppelt belegt, nicht
      //           nur in der Landeskunde. Gefunden vom zweiten Gegenlese-Tor, nachgezaehlt.
      //   清水町   清水町 gibt es AUCH in 北海道, und 清水 ist zudem 清水区 in 静岡市 — also in
      //           derselben Praefektur, wo die Klammer nicht hilft. Slug `fushimi` (伏見 in
      //           清水町 駿東郡), nicht das 伏見区 in 京都市.
      //   香美市   香美町 兵庫県; die beiden teilen Schriftbild UND Lesung bis auf die Form.
      //   美里町   美里町 gibt es DREIMAL: 宮城県, 埼玉県, 熊本県.
      //   三郷町   三郷市 埼玉県 steht schon mit blankem 三郷 in dieser Tabelle.
      //   明和町   明和町 gibt es AUCH in 群馬県.
      //   大野町   大野市 福井県; dazu 大野城市 福岡県.
      //   白石町   白石市 宮城県 steht schon mit blankem 白石 in dieser Tabelle.
      //
      // UND DIE FUENFTE KATEGORIE, die beide Gegenlese-Tore erzwungen haben: EIN AELTERER ODER
      // GROESSERER GEGENSTAND TRAEGT DENSELBEN NAMEN, UND ER IST KEINE GEMEINDE.
      //
      // Das ist der Grund, warum die Messung oben allein nicht genuegt. Sie stellt den nackten
      // Namen gegen die 1.705 heutigen GEMEINDEN — eine alte Provinz, eine Hauptstadt des 8.
      // Jahrhunderts, ein Kreis und ein Berg kommen darin per Konstruktion nicht vor. Sechs
      // Namen fallen in diese Klasse, und vier davon hat erst die Gegenlesung gefunden:
      //
      //   播磨町   播磨 ist die alte Provinz 播磨国, also die halbe Praefektur 兵庫県 — 播磨地方,
      //           東播磨, 西播磨, 播磨灘. Gerendert stand 「近畿地方の播磨の大気汚染を…」, also eine
      //           Landschaft und keine Gemeinde von 33.822 Einwohnern. Beide Tore unabhaengig.
      //           Es ist WOERTLICH der 下野市-Fall von oben, den ich hier nicht angewandt hatte.
      //   長岡京市 長岡京 ist die Hauptstadt von 784 bis 794; die Stadt gibt es seit 1972.
      //           Gerendert 「近畿地方の長岡京でベストシーズンを考えるときは」. Tor 1 nannte es eine
      //           Kuer (長岡京駅/長岡京市 sind heute salient), Tor 2 am gerenderten Satz einen
      //           Mangel — und nannte es den naechsten Kandidaten, falls eine Form dazukommt.
      //   南風原町 Lesung はえばる, nicht なんぷうげん; dazu tragen 糸満市南風原 und 八重瀬町 denselben
      //           Ortsnamen. Von Tor 2 gefunden, von der Gemeindemessung nicht zu sehen.
      //   加美町   der Kreis 加美郡 existiert, und in einer NACHBARLISTE steht 「加美」 zwischen
      //           「大崎」 und 「色麻」 — beide liegen in 加美郡, der Name liest sich dort als der
      //           Kreis. Tor 1 hatte auf meine ausdrueckliche Frage „blank ist richtig, aber
      //           knapp" geantwortet und die Gegenargumente selbst aufgezaehlt; Tor 2 hatte den
      //           gerenderten Ort dazu. Nach der Hausregel entscheidet das Urteil je VORKOMMEN.
      //   白山市   der BERG — einer der drei heiligen Berge (2.702 m), Stadt erst seit 2005.
      //           Mein Beleg war falsch zitiert: ich hatte `ski-names-l10n` sondiert, dort drei
      //           Treffer gefunden und sie korrekt als CHINESISCH verworfen (长白山, 大白山,
      //           白山口) — und daraus geschlossen, der 富良野-Preis bestehe nicht. Er besteht,
      //           nur in einer anderen Datei: `seo/mountains-l10n.ts:7703` fuehrt im **ja**-Block
      //           `"mount-haku": "白山"`. Ohne das 市 hiessen Ortsseite und Bergseite gleich.
      //  新ひだか町 gemischte Kana, also greift die Kana-Regel unten nicht (sie verlangt reines
      //           Kana vor der Form). Der tragende Grund ist aber nicht „wird nie ohne 町
      //           geschrieben" (richtig, aber unbelegbar), sondern eine DREIFACHE Kollision:
      //           日高町 北海道 (dieselbe 日高-Region), 日高町 和歌山県, 日高市 埼玉県.
      "白山市", "東海村", "太子町", "大田市", "清水町", "香美市",
      "美里町", "三郷町", "明和町", "大野町", "白石町", "新ひだか町",
      "播磨町", "長岡京市", "南風原町", "加美町",
      // さぬき市 steht hier NICHT: さぬき ist reines Kana, das deckt die Regel unten ab. Der
      // STAERKERE Grund waere allerdings ein anderer, und Tor 1 hat ihn nachgetragen: さぬき ist
      // 讃岐, der alte Provinzname des ganzen 香川県 — also auch der 下野市/播磨町-Fall. Sollte die
      // Kana-Regel je fallen, traegt die Zeile trotzdem.
      //
      // ABGEWOGEN UND NICHT GESETZT: 神埼市. Tor 2 nannte blankes 神埼 „annehmbar“ und das 市
      // „sicherer“ (der Kreis 神埼郡 existiert, und 埼 wird als 崎 verlesen), Tor 1 liess es
      // durchgehen. Nach der Hausregel wird die Frage „ist die ALTE Form falsch?“ getrennt von
      // „ist die neue richtig?“ beantwortet — kein Tor hielt die alte fuer falsch, also bleibt
      // sie. Dasselbe Ergebnis wie beim 富良野-Fall der Charge 5: bei einer Kuer gewinnt die
      // Konvention. 猪名川 (der Fluss) hat Tor 1 selbst als Kuer verworfen.
    ]);

    // UND EINE REGEL, DIE KEINE LISTE IST: REINES KANA TRÄGT SEINE GEMEINDEFORM MIT.
    //
    // Ein Name, der ausschließlich aus Hiragana oder Katakana besteht, hat im Fließtext keine
    // Wortgrenze — kein Schriftwechsel, an dem das Auge den Namen findet. Gerendert und von der
    // Gegenlesung belegt:
    //   「千葉県のいすみの天気」        の + 3 Kana + の, zerlegbar als 「の・いす・みの」
    //   「関東地方のかすみがうらの…」    acht Kana zwischen zwei の
    //   「…をもとににかほの座標に…」     drei に in Folge, liest sich als Tippfehler
    //
    // Hier stand bis zum 07.10.2026 eine LISTE der sechs Namen, die die Gegenlesung namentlich
    // nannte — und vier weitere blieben nackt: いわき und つくば aus der ersten Runde, むつ und
    // つがる aus Charge 1. Der Gegenleser hatte genau davor gewarnt („als Regel, nicht als
    // Liste"), und er hatte recht. Darum prüft der Wächter jetzt die Regel: ein Wert, dessen
    // Gemeindeform abgestreift reines Kana wäre, DARF sie tragen.
    //
    // Gemischte Namen sind nicht betroffen, sie haben einen Kanji-Anker: あきる野, ふじみ野,
    // 南あわじ, 伊豆の国, 紀の川, 鎌ケ谷, 龍ケ崎, 袖ケ浦, 鶴ヶ島, いちき串木野, 南さつま.
    const NUR_KANA = /^[぀-ヿー]+$/u;
    const istKanaMitForm = (ja: string): boolean =>
      /[市町村]$/u.test(ja) && NUR_KANA.test(ja.slice(0, -1));

    const mitSuffix = Object.entries(JA_CITY_NAMES)
      .filter(([, ja]) => /[市町村]$/u.test(ja))
      .filter(([, ja]) => !LEXIKALISCHES_SHI.has(ja) && !LEXIKALISCHE_FORM.has(ja)
        && !MIT_SHI_GEMESSEN.has(ja) && !istKanaMitForm(ja));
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
      ["十日町", "tokamachi"],
      ["旭市", "asahi"], ["光市", "hikari"], ["関市", "sekimachi"], ["燕市", "tsubame"],
      ["国立市", "kunitachi"], ["行方市", "namegata"], ["下野市", "shimotsuke"],
      ["蕨市", "warabi"], ["小川町", "ogawamachi"],
      ["千代田区", "chiyoda"], ["さいたま市岩槻区", "iwatsuki"],
      ["浜松市浜北区", "hamakita"], ["京都市上京区", "kamigyo-ku"],
      ["西東京市", "nishi-tokyo-shi"], ["栃木市", "tochigi"], ["沖縄市", "okinawa"],
      ["山梨市", "yamanashi"], ["村上市", "murakami"], ["大町市", "omachi"],
      ["萩市", "hagi"], ["廿日市", "hatsukaichi"],
      ["昭和町", "showa"],
      ["府中市", "fuchu"], ["府中市", "fuchucho"],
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

  it("wo die Praefekturklammer UNTERDRUECKT wird, traegt der Name seine Gemeindeform", () => {
    // DIE REGEL, die aus der Gegenlesung der Charge 2 kommt, und sie ist die wichtigste dieser
    // Datei: die Klammer war das EINZIGE, was Stadt von Praefektur unterschied. Faellt sie, weil
    // der Name die Praefektur IST oder enthaelt, dann muss das 市 stehen — sonst verspricht der
    // Titel ein ganzes Bundesland und liefert eine Stadt.
    //
    // Gefunden an 「山梨の天気——今日・明日・2週間予報」 fuer 山梨市 (34.000 Einwohner, Hauptstadt
    // der Praefektur ist 甲府市). Es gibt GENAU DREI Staedte, die ihren Namen mit ihrer Praefektur
    // teilen, ohne deren Hauptstadt zu sein: 山梨市, 栃木市 und 沖縄市 — die beiden letzten standen
    // schon mit blankem Namen im Repository. Die neunundzwanzig anderen Namensgleichen SIND
    // Hauptstaedte, und dort traegt der blanke Name: 「京都の天気」, 「富山の天気」, 「広島の天気」
    // sind einwandfrei, weil die Stadt salienter ist als die Praefektur.
    //
    // 東京 ist die benannte Ausnahme: 東京都 ist die Praefektur, 東京市 gibt es seit 1943 nicht
    // mehr, und 「東京の天気」 ist die Form, die jeder tippt.
    // GEPRUEFT WIRD IN ZWEI SCHRITTEN, weil „ist diese Stadt die Hauptstadt ihrer Praefektur“
    // nicht in der Faktentabelle steht und dort auch nichts zu suchen hat.
    //
    // Erstens die drei benannten Faelle: sie MUESSEN ihre Form tragen.
    for (const [slug, erwartet] of [["yamanashi", "山梨市"], ["tochigi", "栃木市"],
      ["okinawa", "沖縄市"]] as const) {
      expect(anzeigeNameJa(slug), `${slug} teilt seinen Namen mit der Praefektur, ist aber nicht `
        + "ihre Hauptstadt — ohne 市 verspricht der Titel ein Bundesland").toBe(erwartet);
    }

    // Zweitens eine Ratsche auf die uebrigen: 34 Namen stehen blank da, wo die Klammer
    // unterdrueckt ist, und alle 35 sind geprueft — 30 Praefekturhauptstaedte (京都, 富山, 広島,
    // 奈良 …), 東京 (東京市 gibt es seit 1943 nicht), und die vier, deren Name die Praefektur nur
    // ENTHAELT (東大阪, 東広島, 北秋田, 北茨城) und die ohne Klammer eindeutig sind. Kommt ein
    // 36. hinzu, ist das entweder eine weitere Hauptstadt oder der naechste 山梨-Fall — und die
    // Meldung nennt ihn beim Namen, was eine Zahl allein nicht taete.
    const nackt: string[] = [];
    for (const [slug, f] of Object.entries(JA_STAEDTE)) {
      const ja = anzeigeNameJa(slug);
      if (!ja || praefekturLohnt(ja, f.pref)) continue;
      if (/[市区町村]$/u.test(ja)) continue;
      nackt.push(`${slug} = ${ja} (${f.pref})`);
    }
    expect(nackt.length, `blanker Name bei unterdrueckter Klammer: ${JSON.stringify(nackt)}`)
      .toBeLessThanOrEqual(35);
  });

  it("nur die DREI Doppellaender-Namen antworten ohne Landescode anders", () => {
    // Die Gegenprobe kommt aus einer Parallelsitzung, die denselben Abgleich fuer Spanisch fuhr:
    // ist `localizedCity(name, lang, "JP")` gleich `localizedCity(name, lang)` ohne Land, dann ist
    // der Name laenderlos UND fuer diesen Ort richtig. Weichen die beiden ab, beansprucht eine
    // FREMDE Zeile die Schreibweise — und `appliesIn` gibt ohne `cc` immer `true` zurueck, also
    // zeigt die japanische Stadt dort den auslaendischen Namen.
    //
    // Gemessen am 07.10.2026 ueber alle Schluessel in ja, zh, ko und ru: GENAU DREI Namen weichen
    // ab, und alle drei gehoeren wirklich zu zwei Laendern —
    //
    //   Chita   JP 知多  ohne Land チタ / 赤塔 / 치타 / Чита   (Tschita, Transbaikalien)
    //   Takeo   JP 武雄  ohne Land タケオ / 茶胶 / 타케오       (Takêo, Kambodscha)
    //   Kochi   JP 高知  ohne Land コーチ / 科钦 / 코치 / Кочин (Kochi, Kerala)
    //
    // Die uebrigen Namen der Schicht sind mit und ohne Land gleich. Das ist die Ratsche: ein
    // VIERTER Name hier ist entweder eine neue Doppelbelegung oder ein Fehler in CC_EXONYMS.
    //
    // Dass die drei ohne Land falsch antworten, ist KEIN Mangel dieser Datei, sondern der
    // bekannte offene Befund zu `appliesIn` — rund zwanzig Aufrufstellen uebergeben das Land
    // nicht (TopBar, CitySurroundings, SeoFooter, RegionCities). Diese Pruefung sagt, WIE GROSS
    // der japanische Teil davon ist: drei Orte, nicht sechshundert.
    const DOPPELLAND = new Set(["Chita", "Takeo", "Kochi", "Kōchi"]);
    const anders = new Set<string>();
    for (const en of [...Object.keys(JA_CITY_NAMES), "Ōta", "Saitama", ...DOPPELLAND]) {
      for (const lang of ["ja", "zh", "ko", "ru"]) {
        if (localizedCity(en, lang, "JP") !== localizedCity(en, lang)) anders.add(en);
      }
    }
    const unerwartet = [...anders].filter((en) => !DOPPELLAND.has(en));
    expect(unerwartet, `ohne Land eine andere Stadt: ${JSON.stringify(unerwartet)}`).toEqual([]);
    // Und die Gegenrichtung: verschwindet der Unterschied, ist das Laendertor ausgefallen.
    expect(anders.size, "die drei Doppelland-Namen MUESSEN abweichen").toBeGreaterThanOrEqual(3);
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
