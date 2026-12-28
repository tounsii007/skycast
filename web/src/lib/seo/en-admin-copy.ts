// DIE VERWALTUNGSZUORDNUNG AUF DEM ENGLISCHEN BAUM — aus den bereits faktengeprueften Feldern
// der Marktkorpora, nicht aus einer Feder und nicht aus einer Rechnung.
//
// ── WARUM ES DIESE DATEI GIBT, GEMESSEN AM 12.10.2026 ─────────────────────────────────────
//
// Der englische Baum ist der, den der AdSense-Pruefer liest (ohne `Accept-Language` liefert `/`
// `<html lang="en">`, nachgemessen). Und er ist der duenne: jedes Marktkorpus hat ein SPRACHTOR
// (`lang === "de"` / `"fr"` / `"it"` …), also schweigen sie auf Englisch alle.
//
// Gemessen ueber die 3.664 westeuropaeischen Sitemap-Adressen, was auf Englisch einen eigenen
// Absatz hat (Handportraet, Hauptstadtzeile, gb-Fiche, Lagesatz):
//
//     GB     586 Seiten   98,3 %   ← die britische Fiche traegt sie
//     ES     516          71,1 %
//     FR     448          67,2 %
//     NL     229          67,2 %
//     DE     761          64,5 %
//     IT     445          56,4 %
//     DK/SE/NO/FI/GR       8-25 %  ← NULL Lagesaetze: keine dominante Nachbarstadt in 20 km
//     ─────────────────────────────
//     GESAMT 3.664        66,5 %   →  1.228 Seiten OHNE eigenen Absatz
//
// ── WAS ICH VERWORFEN HABE, UND WARUM ────────────────────────────────────────────────────
//
// ERSTER VERSUCH: die Lage im Land aus den Koordinaten RECHNEN („im Suedosten Frankreichs“),
// so wie `en-city-districts` Entfernung und Himmelsrichtung rechnet. Gebaut, an 39 Orten
// geprueft, deren Lage unabhaengig bekannt ist — **24 Treffer von 39**. Und die Fehlschlaege
// sind keine Rechenfehler, sondern Ermessensfragen: ist Brest „west“ oder „north-west“? Ist
// Malmoe „south“ oder „south-west“? Eine Richtungsangabe, die ein Einheimischer bestreiten
// wuerde, ist genau die erfundene Geografie, die der Auftrag verbietet. Der Zweig ist
// geschlossen. (Nebenbei entlarvte dieselbe Pruefung meine eigene Liste: mein „Salamanca“
// traf den Madrider ZWILLING statt der Stadt.)
//
// ZWEITER VERSUCH, verworfen: die Prosa der Marktkorpora uebersetzen. `entorno` (ES), `lage`
// (DE), die italienischen Klauseln — alles faktengeprueft, aber Prosa in ihrer Sprache.
// [[translation-second-pass-pays]] misst, was Maschinenuebersetzung kostet: 40 % Lehnuebersetzungen.
// 799 Absaetze so zu uebertragen ist eine eigene Kampagne, keine Zeile hier.
//
// ── WAS STATTDESSEN IN DEN TABELLEN LAG ──────────────────────────────────────────────────
//
// Die fuenf Marktkorpora fuehren EIGENNAMEN der Verwaltungsebene, und Eigennamen brauchen keine
// Uebersetzung, nur ihre englische Schreibung — die `localizedRegion` schon kennt:
//
//     DE   `land`             13 Werte unter den Luecken (Nordrhein-Westfalen 64, Niedersachsen 45)
//     FR   `dep` + `num`      74 Departements
//     IT   `regione`          20 Regionen
//     ES   `prov` + `ccaa`    44 Paare
//     NL   `prov`             11 Provinzen
//
// Deckung dieser Felder ueber die 835 Luecken in diesen fuenf Laendern: **799, also 95,7 %.**
// Die 36 ohne Feld sind fast alle BEZIRKE — spandau, kalk, mitte, eixample, oost, noord,
// mestre — und es ist richtig, dass die nichts bekommen.
//
// Und der Auftrag verlangt genau das: Abschnitt 3.1 will die Verwaltungszuordnung sichtbar
// haben, und sie stand bisher in der H1 NICHT.
//
// ── DIE GRENZEN, UND SIE SIND ABSICHT ────────────────────────────────────────────────────
//
// * KEIN Wort ueber das Wetter. Diese Schicht sagt, WO ein Ort verwaltungsmaessig liegt, und
//   sonst nichts. Das ist die Bedingung, unter der sie ohne Faktenpruefung ausgeliefert werden
//   darf — dieselbe Enthaltsamkeit wie in `en-city-districts`.
// * KEINE gerechnete Himmelsrichtung (siehe oben).
// * NUR auf dem englischen Baum. Auf Deutsch, Franzoesisch, Italienisch, Spanisch und
//   Niederlaendisch gibt es das jeweilige Marktkorpus, und das ist besser.
// * NUR fuenf Laender. DK/SE/NO/FI/GR haben kein Korpus mit Verwaltungsfeld; fuer sie ist die
//   Luecke gemessen und bleibt offen.
// * Ein geschatteter Zwilling bekommt nichts — seine Seite ist nicht die kanonische des Namens.
import { localizedRegion } from "@/lib/place-i18n";
import { stableHash } from "./stable-hash";
import { deStadtFakten } from "./de-city-facts";
import { esMunicipioAdmin } from "./es-city-facts";
import { frVilleFaits } from "./fr-city-facts";
import { itCittaFatti } from "./it-city-facts";
import { nlStadFeiten } from "./nl-city-facts";
import { daStedFakta } from "./da-city-facts";
import { ptCidadeFactos } from "./pt-city-facts";
import { svCityFacts } from "./sv-city-facts";
import { brCidadeFatos } from "./br-city-facts";
import { trSehirBilgi } from "./tr-city-facts";
import { maghrebVilleFaits } from "./maghreb-city-facts";
import { plMiastoFakty } from "./pl-city-facts";
import { lusoCidadeFactos } from "./lusofonia-city-facts";
import { jaStadtFakten } from "./ja-city-facts";
import { RU_CITY_FACTS } from "./ru-city-facts";

export interface EnAdminPlace {
  countryCode?: string;
  slug?: string;
  name: string;
  shadowed?: boolean;
  /**
   * Der admin1-SLUG des Ortes, wie der Platzspeicher ihn traegt („assam“, „tamil-nadu“) — nicht
   * der Anzeigename. Gebraucht von den Laendern OHNE Marktkorpus, die ihre Verwaltungseinheit
   * nirgends sonst hinterlegt haben; `CityWeather` uebergibt dafuer `city`, das das Feld fuehrt.
   */
  region?: string;
}

/** Was eine Zeile hergibt: die Ebene in ENGLISCHER Schreibung, und was davor gehoert. */
interface Admin {
  /** Der fertige Satzteil hinter „lies in“ — schon mit Artikel und Ebenenwort. */
  where: string;
  /**
   * Der NAME der Einheit, ohne Artikel und ohne Ebenenwort — nur fuer die Tautologie-Pruefung.
   *
   * WARUM ZENTRAL UND NICHT JE ZWEIG: die Regel „wo der Ort wie seine Einheit heisst, schweigt
   * die Schicht" kam in Iteration 3 dazu, und ich habe sie in den Zweigen DANACH gesetzt und in
   * den Zweigen DAVOR vergessen. Gemessen am 12.10.2026 standen deshalb Saetze wie
   *
   *     Aveiro is part of the Aveiro district.          (PT)
   *     Guadalajara lies in the province of Guadalajara, in Castilla-La Mancha.  (ES)
   *     Kemerovo belongs to Kemerovo Oblast.            (RU)
   *     Lublin lies in Lublin Voivodeship.              (PL)
   *     Uppsala lies in Uppsala County.                 (SE)
   *
   * auf der Seite — jeder wahr, keiner eine Auskunft. Fuenf Laender, und in Spanien und Portugal
   * ist es die REGEL, dass die Provinz nach ihrer Hauptstadt heisst. Eine Pruefung, die je Zweig
   * zu setzen ist, wird beim naechsten Zweig wieder vergessen; eine zentrale nicht.
   *
   * Darum liefert jeder Zweig den blanken Namen mit, und `enAdminPhrase` vergleicht EINMAL.
   */
  bare: string;
  /**
   * „lies in“ passt nicht zu dieser Einheit.
   *
   * Betrifft genau die INSELN (Kapverden, São Tomé): „X lies in the island of Santiago“ ist
   * falsches Englisch, „belongs to“ und „is part of“ sind beide richtig. Vier Sitemap-Seiten,
   * und dafuer eine Form weniger zu ziehen ist billiger, als den Satz um die Praeposition
   * herumzubauen.
   */
  nichtLiesIn?: boolean;
}

/**
 * Die englische Schreibung einer Region. `localizedRegion` haelt die Exonyme
 * (Nordrhein-Westfalen → North Rhine-Westphalia, Toscana → Tuscany, Noord-Holland → North
 * Holland) und faellt auf den Originalnamen zurueck, wenn es keines gibt — was fuer die
 * franzoesischen Departements der richtige Fall ist: „Alpes-Maritimes“ IST die englische Form.
 */
const en = (name: string, cc: string) => localizedRegion(name, "en", cc);

/**
 * Heisst der Ort wie seine Verwaltungseinheit? Dann ist der Satz eine Tautologie.
 *
 * Verglichen wird DIAKRITIKAFREI und ohne Trennzeichen, weil die beiden Seiten aus
 * verschiedenen Quellen kommen: der Ortsname aus dem Slug oder der Ortsdatenbank („Sao Paulo“,
 * „Istanbul“), die Einheit aus dem Korpus („São Paulo“, „İstanbul“). Ein Vergleich auf den rohen
 * Zeichenketten haette die Faelle durchgelassen, um die es gerade geht.
 *
 * Das tuerkische grosse I ist der Grund fuer `toLowerCase` NACH der Zerlegung: „İ“ zerfaellt in
 * „I“ plus Punkt, und der Punkt ist ein kombinierendes Zeichen.
 */
const gleich = (a: string | undefined, b: string | undefined): boolean => {
  const n = (s: string) =>
    s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return !!a && !!b && n(a) === n(b);
};

/**
 * „the“ vor einer spanischen Gemeinschaft — oder nichts.
 *
 * DER ARTIKEL VOR EINEM PLATZHALTER STIMMT NIE FUER ALLE WERTE, und das ist in diesem Haus
 * schon einmal teuer geworden: „a {state}“ wurde „a Arizona“ und lief seit der ersten
 * US-Kampagne mit. „in Valencian Community“ ist dieselbe Klasse — richtig ist „in THE Valencian
 * Community", aber „in the Andalusia“ waere falsch.
 *
 * Die Entscheidung haengt am englischen NAMEN, nicht am Platzhalter: sechs der siebzehn
 * Gemeinschaften tragen auf Englisch ein Gattungswort (Community, Country, Islands, Region) und
 * brauchen den Artikel, die uebrigen elf sind reine Eigennamen (Andalusia, Catalonia, Aragon,
 * Galicia, Extremadura, Navarre, Cantabria, Asturias, La Rioja, Castile and León,
 * Castilla-La Mancha). Die Liste ist GESCHLOSSEN — Spanien hat siebzehn —, also ist sie
 * aufzaehlbar und nachpruefbar, und der Waechter zaehlt sie durch.
 */
const THE_CCAA: ReadonlySet<string> = new Set([
  "Valencian Community",
  "Community of Madrid",
  "Basque Country",
  "Balearic Islands",
  "Canary Islands",
  "Region of Murcia",
]);

const artikel = (ccaa: string) => (THE_CCAA.has(ccaa) ? "the " : "");

/**
 * Die 82 russischen Foederationssubjekte auf Englisch.
 *
 * `localizedRegion` ist hier unbrauchbar: **50 der 82 bleiben kyrillisch**
 * („Новосибирская область"), und die 32, die es uebersetzt, sind UNEINHEITLICH —
 *
 *     Краснодарский край  → „Krasnodar Krai"        Ставропольский край → „Stavropol Kray"
 *     Татарстан           → „Tatarstan Republic"    Дагестан           → „Dagestan"
 *     Амурская область    → „Amur"                  ohne Ebenenwort
 *
 * Darum eine Zeile je Subjekt, und die englischen Namen stammen aus der Liste der
 * Foederationssubjekte der englischen Wikipedia. Der Waechter prueft JEDEN Wert gegen diese
 * Liste, damit kein Name aus meiner Feder stammt.
 *
 * ZWEI ENTSCHEIDUNGEN, die genannt gehoeren:
 *
 * „Кузбасс" ist seit 2019 der amtliche Zweitname der Oblast Kemerowo („Кемеровская область —
 * Кузбасс"). Der Korpus fuehrt die Kurzform, der englische Leser kennt aber „Kemerovo Oblast" —
 * und so steht es in der Liste. Also Kemerovo Oblast.
 *
 * „Якутия" steht in der Liste als „Sakha". Bloss „Sakha" ist fuer einen englischen Leser kein
 * erkennbarer Ort, und der amtliche englische Name ist „Sakha Republic" — das ist keine
 * Abweichung von der Wahrheit, nur von der Kurzform der Liste. Der Waechter erlaubt deshalb
 * ausdruecklich die Form „<Listenname> Republic".
 */
const RU_REGION_EN: Readonly<Record<string, string>> = {
  "Московская область": "Moscow Oblast",
  "Краснодарский край": "Krasnodar Krai",
  "Свердловская область": "Sverdlovsk Oblast",
  "Ставропольский край": "Stavropol Krai",
  "Челябинская область": "Chelyabinsk Oblast",
  "Ростовская область": "Rostov Oblast",
  "Башкортостан": "Bashkortostan",
  "Кузбасс": "Kemerovo Oblast",
  "Нижегородская область": "Nizhny Novgorod Oblast",
  "Ханты-Мансийский автономный округ": "Khanty-Mansi Autonomous Okrug",
  "Иркутская область": "Irkutsk Oblast",
  "Татарстан": "Tatarstan",
  "Красноярский край": "Krasnoyarsk Krai",
  "Пермский край": "Perm Krai",
  "Приморский край": "Primorsky Krai",
  "Саратовская область": "Saratov Oblast",
  "Ленинградская область": "Leningrad Oblast",
  "Самарская область": "Samara Oblast",
  "Воронежская область": "Voronezh Oblast",
  "Оренбургская область": "Orenburg Oblast",
  "Тульская область": "Tula Oblast",
  "Тверская область": "Tver Oblast",
  "Новосибирская область": "Novosibirsk Oblast",
  "Дагестан": "Dagestan",
  "Архангельская область": "Arkhangelsk Oblast",
  "Волгоградская область": "Volgograd Oblast",
  "Алтайский край": "Altai Krai",
  "Ивановская область": "Ivanovo Oblast",
  "Владимирская область": "Vladimir Oblast",
  "Пензенская область": "Penza Oblast",
  "Смоленская область": "Smolensk Oblast",
  "Мурманская область": "Murmansk Oblast",
  "Коми": "Komi Republic",
  "Санкт-Петербург": "Saint Petersburg",
  "Удмуртия": "Udmurtia",
  "Ярославская область": "Yaroslavl Oblast",
  "Кировская область": "Kirov Oblast",
  "Калининградская область": "Kaliningrad Oblast",
  "Белгородская область": "Belgorod Oblast",
  "Тамбовская область": "Tambov Oblast",
  "Амурская область": "Amur Oblast",
  "Ингушетия": "Ingushetia",
  "Ямало-Ненецкий автономный округ": "Yamalo-Nenets Autonomous Okrug",
  "Тюменская область": "Tyumen Oblast",
  "Хабаровский край": "Khabarovsk Krai",
  "Томская область": "Tomsk Oblast",
  "Рязанская область": "Ryazan Oblast",
  "Липецкая область": "Lipetsk Oblast",
  "Чувашия": "Chuvashia",
  "Брянская область": "Bryansk Oblast",
  "Калужская область": "Kaluga Oblast",
  "Чечня": "Chechnya",
  "Якутия": "Sakha Republic",
  "Карелия": "Karelia",
  "Костромская область": "Kostroma Oblast",
  "Марий Эл": "Mari El",
  "Кабардино-Балкария": "Kabardino-Balkaria",
  "Сахалинская область": "Sakhalin Oblast",
  "Омская область": "Omsk Oblast",
  "Астраханская область": "Astrakhan Oblast",
  "Курская область": "Kursk Oblast",
  "Бурятия": "Buryatia",
  "Забайкальский край": "Zabaykalsky Krai",
  "Вологодская область": "Vologda Oblast",
  "Северная Осетия": "North Ossetia–Alania",
  "Орловская область": "Oryol Oblast",
  "Новгородская область": "Novgorod Oblast",
  "Псковская область": "Pskov Oblast",
  "Хакасия": "Khakassia",
  "Камчатский край": "Kamchatka Krai",
  "Ульяновская область": "Ulyanovsk Oblast",
  "Мордовия": "Mordovia",
  "Курганская область": "Kurgan Oblast",
  "Москва": "Moscow",
  "Адыгея": "Adygea",
  "Карачаево-Черкесия": "Karachay-Cherkessia",
  "Тыва": "Tuva",
  "Калмыкия": "Kalmykia",
  "Магаданская область": "Magadan Oblast",
  "Еврейская автономная область": "Jewish Autonomous Oblast",
  "Республика Алтай": "Altai Republic",
  "Ненецкий автономный округ": "Nenets Autonomous Okrug",
};

/** Wie viele Subjekte die Tabelle fuehrt — fuer den Waechter. */
export const RU_REGION_EN_COUNT = Object.keys(RU_REGION_EN).length;

/**
 * Die 47 japanischen Praefekturen auf Englisch — die Romanisierung ist aus dem Kanji nicht
 * ableitbar, also eine Zeile je Praefektur.
 *
 * `localizedRegion` loest genau EINE auf (北海道 → Hokkaido) und laesst 46 in japanischer
 * Schrift stehen. Die Liste ist gegen die Praefekturtabelle der englischen Wikipedia geschnitten
 * und stimmt EXAKT: 47 Werte im Korpus, 47 in der Liste, keine Abweichung in beide Richtungen
 * (gemessen 12.10.2026). Der Waechter prueft diesen Schnitt nach, damit ein geaenderter
 * Kanji-Wert nicht still durchfaellt.
 *
 * DAS SUFFIX ENTSCHEIDET DIE FORM, und es ist nicht Kosmetik:
 *
 *     道  Hokkaido        1 Wert   — traegt im Englischen KEIN „Prefecture“
 *     都  Tokyo           1 Wert   — „Tokyo Metropolis“, siehe unten
 *     府  Kyoto, Osaka    2 Werte  — „… Prefecture“
 *     県  die uebrigen   43 Werte  — „… Prefecture“
 *
 * „Tokyo Metropolis“ statt „Tokyo“: das Praefekturgebiet ist groesser als die Stadt, und zu
 * Hachioji oder Machida „lies in Tokyo“ zu sagen waere ungenau. Der Auftrag will die
 * VERWALTUNGSZUORDNUNG, und das ist ihr englischer Name.
 */
const JP_PREF_EN: Readonly<Record<string, string>> = {
  "北海道": "Hokkaido", "青森県": "Aomori", "岩手県": "Iwate", "宮城県": "Miyagi", "秋田県": "Akita",
  "山形県": "Yamagata", "福島県": "Fukushima", "茨城県": "Ibaraki", "栃木県": "Tochigi", "群馬県": "Gunma",
  "埼玉県": "Saitama", "千葉県": "Chiba", "東京都": "Tokyo", "神奈川県": "Kanagawa", "新潟県": "Niigata",
  "富山県": "Toyama", "石川県": "Ishikawa", "福井県": "Fukui", "山梨県": "Yamanashi", "長野県": "Nagano",
  "岐阜県": "Gifu", "静岡県": "Shizuoka", "愛知県": "Aichi", "三重県": "Mie", "滋賀県": "Shiga",
  "京都府": "Kyoto", "大阪府": "Osaka", "兵庫県": "Hyogo", "奈良県": "Nara", "和歌山県": "Wakayama",
  "鳥取県": "Tottori", "島根県": "Shimane", "岡山県": "Okayama", "広島県": "Hiroshima", "山口県": "Yamaguchi",
  "徳島県": "Tokushima", "香川県": "Kagawa", "愛媛県": "Ehime", "高知県": "Kochi", "福岡県": "Fukuoka",
  "佐賀県": "Saga", "長崎県": "Nagasaki", "熊本県": "Kumamoto", "大分県": "Oita", "宮崎県": "Miyazaki",
  "鹿児島県": "Kagoshima", "沖縄県": "Okinawa",
};

/** Wie viele Praefekturen die Tabelle fuehrt — fuer den Waechter. */
export const JP_PREF_EN_COUNT = Object.keys(JP_PREF_EN).length;

/**
 * Die neun japanischen Landesteile auf Englisch.
 *
 * **中国 ist die Region CHŪGOKU, nicht „China“.** Das ist die Falle dieser Tabelle: dasselbe
 * Zeichenpaar heisst im Japanischen beides, und eine maschinelle Uebersetzung schreibt „China“
 * auf die Seite von Hiroshima. Deshalb steht hier eine kuratierte Zeile und kein Lookup.
 *
 * 近畿 ist amtlich „Kinki“, im Englischen aber durchweg „Kansai“ — das ist die Form, die ein
 * englischer Leser kennt.
 */
const JP_CHIHO_EN: Readonly<Record<string, string>> = {
  "北海道": "Hokkaido", "東北": "Tohoku", "関東": "Kanto", "中部": "Chubu", "近畿": "Kansai",
  "中国": "Chugoku", "四国": "Shikoku", "九州": "Kyushu", "沖縄": "Okinawa",
};

/**
 * Die DREI Maghreb-Werte, deren franzoesische Form im Englischen anders heisst.
 *
 * Alle 78 Werte einzeln durchgelesen — 75 sind im Englischen dieselben (Annaba, Batna, Béjaïa,
 * Sétif, Tizi Ouzou, Ariana, Sfax, Casablanca-Settat, Fès-Meknès …), und `localizedRegion`
 * wuerde bei zwoelf davon nur die Diakritika entfernen, was keine Verbesserung ist. Drei sind es
 * nicht, und zwei davon tragen den franzoesischen ARTIKEL, der im Satz zu „the the“ fuehren
 * wuerde:
 *
 *     Alger       → Algiers     die englische Form der Provinz
 *     l'Oriental  → Oriental    sonst „the l'Oriental region“
 *     Le Kef      → Kef         sonst „Le Kef Governorate“
 *
 * Gefunden durch das LESEN der Liste, nicht von einer Regel. Die Menge ist geschlossen (49
 * algerische Provinzen, 10 marokkanische Regionen, 19 tunesische Gouvernorate), und der Waechter
 * zaehlt alle 78 durch — ein nachgetragener Wert mit Artikel wird damit rot.
 */
const MAGHREB_ADM_EN: Readonly<Record<string, string>> = {
  Alger: "Algiers",
  "l'Oriental": "Oriental",
  "Le Kef": "Kef",
};

/**
 * Die sechzehn polnischen Woiwodschaften auf Englisch — die etablierten Namen.
 *
 * Der Korpus fuehrt die polnische ADJEKTIVFORM („mazowieckie“), und `localizedRegion` loest nur
 * sechs der sechzehn auf, diese sechs ausserdem uneinheitlich: „Warmia-Masuria“ (ohne
 * Ebenenwort), „Kujawsko-Pomorskie“ (polnisch gelassen), „Opole Voivodeship“ (mit Ebenenwort),
 * „Lubusz“, „Podlasie“, „Świętokrzyskie“. Zehn bleiben polnisch. Deshalb hier eine kuratierte
 * Zeile je Woiwodschaft, in der Form, die englische Nachschlagewerke benutzen, und das
 * Ebenenwort einheitlich am Satz („… Voivodeship“).
 *
 * Polen hat sechzehn, die Menge ist also geschlossen — der Waechter zaehlt sie durch und wird
 * rot, wenn der Korpus je einen Wert fuehrt, der hier keine Zeile hat.
 */
const PL_WOJ_EN: Readonly<Record<string, string>> = {
  dolnośląskie: "Lower Silesian",
  "kujawsko-pomorskie": "Kuyavian-Pomeranian",
  lubelskie: "Lublin",
  lubuskie: "Lubusz",
  łódzkie: "Łódź",
  małopolskie: "Lesser Poland",
  mazowieckie: "Masovian",
  opolskie: "Opole",
  podkarpackie: "Subcarpathian",
  podlaskie: "Podlaskie",
  pomorskie: "Pomeranian",
  śląskie: "Silesian",
  świętokrzyskie: "Holy Cross",
  "warmińsko-mazurskie": "Warmian-Masurian",
  wielkopolskie: "Greater Poland",
  zachodniopomorskie: "West Pomeranian",
};

/** Wie viele Woiwodschaften die Tabelle fuehrt — fuer den Waechter. */
export const PL_WOJ_EN_COUNT = Object.keys(PL_WOJ_EN).length;

/**
 * Die fuenf brasilianischen Grossregionen auf Englisch — amtliche Namen, geschlossene Menge.
 *
 * `localizedRegion` kennt sie nicht (es sind keine admin1-Einheiten, sondern eine Ebene
 * darueber), und sie stehen im Korpus portugiesisch da. Fuenf Werte, also aufzaehlbar: der
 * Waechter prueft, dass JEDER Wert der Fiche hier eine Zeile hat.
 */
const BR_REGIAO_EN: Readonly<Record<string, string>> = {
  Norte: "North",
  Nordeste: "Northeast",
  "Centro-Oeste": "Central-West",
  Sudeste: "Southeast",
  Sul: "South",
};

/**
 * Das schwedische Laen auf Englisch — „Stockholms län“ wird „Stockholm County“.
 *
 * KEINE Exonymtabelle: `localizedRegion` laesst alle 21 Werte unveraendert stehen, also stuende
 * „Västerås lies in Stockholms län“ auf einer englischen Seite. Die Umformung ist dagegen
 * mechanisch und an ALLEN 21 Werten nachgerechnet (der Waechter zaehlt sie durch):
 *
 *     „ län“ weg, ein genitivisches „s“ am Ende weg, „ County“ dran
 *
 *     Stockholms län        → Stockholm County
 *     Västra Götalands län  → Västra Götaland County
 *     Dalarnas län          → Dalarna County
 *     Skåne län             → Skåne County        (kein Genitiv-s, bleibt)
 *     Kalmar län            → Kalmar County
 *     Örebro län            → Örebro County
 *
 * Das abschliessende „s“ abzuwerfen ist bei diesen 21 sicher, weil KEIN schwedischer
 * Laen-Grundname auf „s“ endet — die Menge ist geschlossen (Schweden hat 21), also ist das
 * nachpruefbar und nicht geraten. Kommt je ein Name mit echtem Schluss-s hinzu, wird der
 * Waechter rot, und das ist der Zweck seiner Vollzaehlung.
 */
export function lanEn(lan: string): string {
  const basis = lan.replace(/\s*län$/i, "").trim();
  return `${basis.replace(/s$/, "")} County`;
}

/**
 * Die AMTLICHE KURZFORM, unter der die Exonymtabelle nicht nachschlaegt.
 *
 * Alle 19 Gemeinschaftswerte der spanischen Fiche einzeln durchgezaehlt (12.10.2026): siebzehn
 * loest `localizedRegion` richtig auf oder laesst sie zu Recht stehen (Asturias, Cantabria,
 * Galicia, Extremadura, La Rioja, Castilla-La Mancha, Ceuta, Melilla sind auch auf Englisch so).
 * ZWEI nicht:
 *
 *     „Canarias“          22 Orte   die Tabelle kennt nur „Islas Canarias“ → „Canary Islands“
 *     „Región de Murcia“  15 Orte   der Lookup lehnt praefixgewickelte Namen ab („Region of …“),
 *                                   und in der Praxis klappt die Doppelungsregel sie ohnehin ein,
 *                                   weil Murcia eine EINPROVINZ-Gemeinschaft ist
 *
 * Der Waechter zaehlt alle 19 durch, damit ein spaeter nachgetragener Wert nicht still auf
 * Spanisch stehenbleibt.
 */
const ES_CCAA_ALIAS: Readonly<Record<string, string>> = {
  Canarias: "Islas Canarias",
  "Región de Murcia": "Region of Murcia",
};

/**
 * INDIEN: DIE EINHEIT KOMMT AUS DEM ORT, NICHT AUS EINEM KORPUS.
 *
 * Indien ist mit **2.688 Stadt-URLs** der groesste Einzelblock des Sitemaps und hat kein
 * Marktkorpus — gemessen am 13.10.2026 am ausgelieferten v1.41.36 trug **1 von 18** Seiten einen
 * eigenen englischen Absatz (die eine war Mumbai, aus der Hauptstadt-Schicht). Am 12.10. hatte ich
 * diesen Block noch als Wand notiert, weil `regionName` in keiner lokalen Tabelle steht und der
 * gezeichnete Satz offline nicht lesbar war. Beides ist jetzt geloest, und zwar anders als
 * gedacht:
 *
 * DER SCHLUESSEL IST DER SLUG, NICHT DER ANZEIGENAME. `/api/map/places` ist die rohe Quelle
 * ([[weathervio-db-von-aussen-messen]]) und liefert `region` als Slug. Ueber 42 Kacheln von
 * 68-98° Ost und 6-37° Nord gezaehlt: **3.620 Ortszeilen, 36 verschiedene admin1-Slugs** — genau
 * Indiens 28 Staaten und 8 Unionsterritorien, kein Ueberschuss, kein Fehlender (eine einzige
 * Zeile, die Insel Bitra, traegt gar keine Region; die bleibt still). Die Tabelle unten ist also
 * GEMESSEN und nicht geraten.
 *
 * Auf dem Slug zu schluesseln umgeht zudem die bekannte Falle: `localizedRegion` bildet
 * Verwaltungsnamen durch die Exonymtabelle ab und hat dabei schon „Nord“ zu „Northern State“ und
 * „Vienne“ zu „Vienna“ gemacht. Der Anzeigename kommt hier aus `bare`, nicht aus dem Speicher.
 *
 * DIE EBENE IST EINE TATSACHE, keine Formulierung: Staat oder Unionsterritorium. Jammu and
 * Kashmir und Ladakh sind seit 2019 Unionsterritorien, Delhi traegt den eigenen Namen
 * „National Capital Territory“. Wo Ort und Einheit gleich heissen (Chandigarh, Delhi, Puducherry),
 * schweigt die Schicht ueber die zentrale Tautologie-Pruefung von selbst.
 */
const IN_STAATEN: Readonly<Record<string, string>> = {
  "andhra-pradesh": "Andhra Pradesh",
  "arunachal-pradesh": "Arunachal Pradesh",
  assam: "Assam",
  bihar: "Bihar",
  chhattisgarh: "Chhattisgarh",
  goa: "Goa",
  gujarat: "Gujarat",
  haryana: "Haryana",
  "himachal-pradesh": "Himachal Pradesh",
  jharkhand: "Jharkhand",
  karnataka: "Karnataka",
  kerala: "Kerala",
  "madhya-pradesh": "Madhya Pradesh",
  maharashtra: "Maharashtra",
  manipur: "Manipur",
  meghalaya: "Meghalaya",
  mizoram: "Mizoram",
  nagaland: "Nagaland",
  odisha: "Odisha",
  punjab: "Punjab",
  rajasthan: "Rajasthan",
  sikkim: "Sikkim",
  "tamil-nadu": "Tamil Nadu",
  telangana: "Telangana",
  tripura: "Tripura",
  "uttar-pradesh": "Uttar Pradesh",
  uttarakhand: "Uttarakhand",
  "west-bengal": "West Bengal",
};

/** Die acht Unionsterritorien. Delhi traegt seinen eigenen Ebenennamen. */
const IN_TERRITORIEN: Readonly<Record<string, string>> = {
  "andaman-and-nicobar": "Andaman and Nicobar Islands",
  chandigarh: "Chandigarh",
  "dadra-and-nagar-haveli-and-daman-and-diu": "Dadra and Nagar Haveli and Daman and Diu",
  "jammu-and-kashmir": "Jammu and Kashmir",
  ladakh: "Ladakh",
  lakshadweep: "Lakshadweep",
  puducherry: "Puducherry",
};

/** Fuer den Waechter: 28 + 7 + Delhi = 36, so viele wie gemessen. */
export const IN_ADMIN_COUNT = Object.keys(IN_STAATEN).length + Object.keys(IN_TERRITORIEN).length + 1;

function indien(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  if (slug === "delhi") {
    return { where: "the National Capital Territory of Delhi", bare: "Delhi" };
  }
  const staat = IN_STAATEN[slug];
  if (staat) return { where: `the Indian state of ${staat}`, bare: staat };
  const ut = IN_TERRITORIEN[slug];
  if (ut) return { where: `the union territory of ${ut}`, bare: ut };
  // Ein unbekannter Slug sagt NICHTS — besser still als eine erfundene Ebene.
  return undefined;
}

/**
 * CHINA: dieselbe Methode, 1.696 Stadt-URLs.
 *
 * Gemessen am 13.10.2026 ueber 66 Kacheln (73-135° Ost, 18-54° Nord): **5.899 Ortszeilen, 31
 * verschiedene admin1-Slugs** (zwei Zeilen ohne Region). 31 ist genau die Zahl der
 * Verwaltungseinheiten auf Provinzebene OHNE Hongkong, Macau und Taiwan — die tragen eigene
 * Laendercodes (HK, MO, TW) und kommen hier gar nicht vor: **22 Provinzen, 5 autonome Gebiete,
 * 4 regierungsunmittelbare Staedte.** Kein Ueberschuss, kein Fehlender.
 *
 * Shanxi und Shaanxi sind ZWEI Provinzen, und beide stehen in der Messung — die Slugs
 * unterscheiden sie, der Anzeigename auch. Wer hier eine Zeile spart, verwechselt sie.
 *
 * Die fuenf autonomen Gebiete tragen ihren amtlichen englischen Namen („the Xinjiang Uygur
 * Autonomous Region“), nicht die Umschreibung „the autonomous region of Xinjiang“: der amtliche
 * Name ist der, unter dem ein englischer Leser sie kennt, und er nennt die Nationalitaet mit.
 */
const CN_PROVINZEN: Readonly<Record<string, string>> = {
  anhui: "Anhui", fujian: "Fujian", gansu: "Gansu", guangdong: "Guangdong", guizhou: "Guizhou",
  hainan: "Hainan", hebei: "Hebei", heilongjiang: "Heilongjiang", henan: "Henan", hubei: "Hubei",
  hunan: "Hunan", jiangsu: "Jiangsu", jiangxi: "Jiangxi", jilin: "Jilin", liaoning: "Liaoning",
  qinghai: "Qinghai", shaanxi: "Shaanxi", shandong: "Shandong", shanxi: "Shanxi",
  sichuan: "Sichuan", yunnan: "Yunnan", zhejiang: "Zhejiang",
};

/** Die fuenf autonomen Gebiete, mit amtlichem englischem Namen und blankem Namen fuer die
 *  Tautologie-Pruefung. */
const CN_AUTONOM: Readonly<Record<string, { voll: string; bare: string }>> = {
  "inner-mongolia": { voll: "the Inner Mongolia Autonomous Region", bare: "Inner Mongolia" },
  guangxi: { voll: "the Guangxi Zhuang Autonomous Region", bare: "Guangxi" },
  ningxia: { voll: "the Ningxia Hui Autonomous Region", bare: "Ningxia" },
  tibet: { voll: "the Tibet Autonomous Region", bare: "Tibet" },
  xinjiang: { voll: "the Xinjiang Uygur Autonomous Region", bare: "Xinjiang" },
};

/** Die vier regierungsunmittelbaren Staedte. Die Stadt selbst schweigt ueber die
 *  Tautologie-Pruefung — „Beijing lies in the municipality of Beijing“ ist keine Auskunft. */
const CN_STAEDTE: Readonly<Record<string, string>> = {
  beijing: "Beijing", chongqing: "Chongqing", shanghai: "Shanghai", tianjin: "Tianjin",
};

/** Fuer den Waechter: 22 + 5 + 4 = 31, so viele wie gemessen. */
export const CN_ADMIN_COUNT =
  Object.keys(CN_PROVINZEN).length + Object.keys(CN_AUTONOM).length + Object.keys(CN_STAEDTE).length;

function china(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  const p = CN_PROVINZEN[slug];
  if (p) return { where: `the Chinese province of ${p}`, bare: p };
  const a = CN_AUTONOM[slug];
  if (a) return { where: a.voll, bare: a.bare };
  const m = CN_STAEDTE[slug];
  if (m) return { where: `the municipality of ${m}`, bare: m };
  return undefined;
}

/**
 * IRAN: 31 Provinzen, und die Slugs sind UNEINHEITLICH.
 *
 * Gemessen am 13.10.2026 ueber 20 Kacheln (44-64° Ost, 25-40° Nord): **2.559 Ortszeilen, 31
 * admin1-Slugs** (dazu sechs Zeilen ohne Region, darunter die Insel Tunb-e Bozorg). 31 ist genau
 * Irans Provinzzahl.
 *
 * ZWOELF der 31 Slugs tragen ein `-province`-Suffix, neunzehn nicht: `gilan-province` neben `kerman`,
 * `qom-province` neben `fars`. Der Anzeigename muss es also abwerfen, und zwar je Zeile — eine
 * Regel „Suffix immer weg“ waere richtig, aber die Tabelle sagt es ausdruecklich, damit kein
 * spaeter nachgetragener Slug still „Yazd Province“ druckt.
 *
 * DASS VIELE PROVINZEN NACH IHRER HAUPTSTADT HEISSEN, ist hier ein Vorteil: Teheran, Buschehr,
 * Yazd, Qazvin, Zanjan, Qom, Kermanshah, Hamadan, Ardabil und Ilam schweigen ueber die zentrale
 * Tautologie-Pruefung von selbst — und die normalisiert dabei auch die Diakritika weg
 * („Hamadān“ gegen „Hamadan“).
 */
const IR_PROVINZEN: Readonly<Record<string, string>> = {
  "alborz-province": "Alborz",
  "ardabil-province": "Ardabil",
  bushehr: "Bushehr",
  "chaharmahal-and-bakhtiari": "Chaharmahal and Bakhtiari",
  "east-azerbaijan": "East Azerbaijan",
  fars: "Fars",
  "gilan-province": "Gilan",
  golestan: "Golestan",
  "hamadan-province": "Hamadan",
  hormozgan: "Hormozgan",
  "ilam-province": "Ilam",
  isfahan: "Isfahan",
  kerman: "Kerman",
  "kermanshah-province": "Kermanshah",
  khuzestan: "Khuzestan",
  "kohgiluyeh-and-boyer-ahmad": "Kohgiluyeh and Boyer-Ahmad",
  "kurdistan-province": "Kurdistan",
  "lorestan-province": "Lorestan",
  markazi: "Markazi",
  mazandaran: "Mazandaran",
  "north-khorasan": "North Khorasan",
  "qazvin-province": "Qazvin",
  "qom-province": "Qom",
  "razavi-khorasan": "Razavi Khorasan",
  semnan: "Semnan",
  "sistan-and-baluchestan": "Sistan and Baluchestan",
  "south-khorasan-province": "South Khorasan",
  tehran: "Tehran",
  "west-azerbaijan": "West Azerbaijan",
  "yazd-province": "Yazd",
  zanjan: "Zanjan",
};

/** Fuer den Waechter. */
export const IR_ADMIN_COUNT = Object.keys(IR_PROVINZEN).length;

function iran(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const n = IR_PROVINZEN[regionSlug.toLowerCase()];
  return n ? { where: `the Iranian province of ${n}`, bare: n } : undefined;
}

/**
 * PAKISTAN: sieben Einheiten, und drei davon sind keine Provinz.
 *
 * Gemessen ueber 20 Kacheln (60-78° Ost, 23-37° Nord): **1.767 Ortszeilen, 7 admin1-Slugs** — und
 * sieben ist genau Pakistans Zahl auf oberster Ebene: vier Provinzen, dazu Gilgit-Baltistan, Azad
 * Kashmir und das Hauptstadtterritorium. Keine Zeile ohne Region.
 *
 * „the Pakistani province of Punjab“ steht ausdruecklich mit Land davor: Punjab heisst in INDIEN
 * genauso, und beide Seiten stehen im Sitemap (IN 82 Orte, PK 303). Ohne das Land waere der Satz
 * fuer einen Leser nicht entscheidbar.
 *
 * Die drei uebrigen tragen ihre eigene Ebene und nicht „province“ — das ist eine Tatsache und
 * keine Formulierung. Islamabad ist Stadt UND Territorium und schweigt ueber die
 * Tautologie-Pruefung.
 */
const PK_PROVINZEN: Readonly<Record<string, string>> = {
  balochistan: "Balochistan",
  "khyber-pakhtunkhwa": "Khyber Pakhtunkhwa",
  punjab: "Punjab",
  sindh: "Sindh",
};

const PK_TERRITORIEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "azad-kashmir": { voll: "the territory of Azad Kashmir", bare: "Azad Kashmir" },
  "gilgit-baltistan": { voll: "the territory of Gilgit-Baltistan", bare: "Gilgit-Baltistan" },
  islamabad: { voll: "the Islamabad Capital Territory", bare: "Islamabad" },
};

/** Fuer den Waechter: 4 + 3 = 7, so viele wie gemessen. */
export const PK_ADMIN_COUNT = Object.keys(PK_PROVINZEN).length + Object.keys(PK_TERRITORIEN).length;

function pakistan(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  const p = PK_PROVINZEN[slug];
  if (p) return { where: `the Pakistani province of ${p}`, bare: p };
  const t = PK_TERRITORIEN[slug];
  return t ? { where: t.voll, bare: t.bare } : undefined;
}

/**
 * INDONESIEN: 38 Provinzen, zwei davon mit eigener Ebene.
 *
 * Gemessen am 13.10.2026 ueber 40 Kacheln (95-141° Ost, 11° Sued bis 6° Nord): **5.017
 * Ortszeilen, 38 admin1-Slugs**, keine ohne Region. 38 ist genau Indonesiens heutige Zahl — die
 * vier papuanischen Provinzen, die 2022 und 2023 dazukamen, sind alle vier dabei
 * (`central-papua`, `highland-papua`, `south-papua`, `southwest-papua`), und `south-papua` ist mit
 * 550 Orten die zweitgroesste Einheit des Landes. Eine aeltere Liste mit 34 Provinzen haette hier
 * 1.000 Orte stumm gelassen.
 *
 * Jakarta und Yogyakarta sind keine gewoehnlichen Provinzen, sondern eine Sonderhauptstadtregion
 * und eine Sonderregion. Beide heissen zudem wie ihre Hauptstadt und schweigen darum fuer DIESEN
 * Ort ueber die Tautologie-Pruefung — die Sonderebene steht trotzdem in der Tabelle, weil die
 * uebrigen Orte in ihnen sie brauchen.
 */
const ID_PROVINZEN: Readonly<Record<string, string>> = {
  aceh: "Aceh",
  bali: "Bali",
  "bangka-belitung-islands": "Bangka Belitung Islands",
  banten: "Banten",
  bengkulu: "Bengkulu",
  "central-java": "Central Java",
  "central-kalimantan": "Central Kalimantan",
  "central-papua": "Central Papua",
  "central-sulawesi": "Central Sulawesi",
  "east-java": "East Java",
  "east-kalimantan": "East Kalimantan",
  "east-nusa-tenggara": "East Nusa Tenggara",
  gorontalo: "Gorontalo",
  "highland-papua": "Highland Papua",
  jambi: "Jambi",
  lampung: "Lampung",
  maluku: "Maluku",
  "north-kalimantan": "North Kalimantan",
  "north-maluku": "North Maluku",
  "north-sulawesi": "North Sulawesi",
  "north-sumatra": "North Sumatra",
  papua: "Papua",
  riau: "Riau",
  "riau-islands": "Riau Islands",
  "south-kalimantan": "South Kalimantan",
  "south-papua": "South Papua",
  "south-sulawesi": "South Sulawesi",
  "south-sumatra": "South Sumatra",
  "southeast-sulawesi": "Southeast Sulawesi",
  "southwest-papua": "Southwest Papua",
  "west-java": "West Java",
  "west-kalimantan": "West Kalimantan",
  "west-nusa-tenggara": "West Nusa Tenggara",
  "west-papua": "West Papua",
  "west-sulawesi": "West Sulawesi",
  "west-sumatra": "West Sumatra",
};

/** Die zwei Sonderregionen. */
const ID_SONDER: Readonly<Record<string, { voll: string; bare: string }>> = {
  jakarta: { voll: "the Special Capital Region of Jakarta", bare: "Jakarta" },
  yogyakarta: { voll: "the Special Region of Yogyakarta", bare: "Yogyakarta" },
};

/** Fuer den Waechter: 36 + 2 = 38, so viele wie gemessen. */
export const ID_ADMIN_COUNT = Object.keys(ID_PROVINZEN).length + Object.keys(ID_SONDER).length;

function indonesien(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  const p = ID_PROVINZEN[slug];
  if (p) return { where: `the Indonesian province of ${p}`, bare: p };
  const s = ID_SONDER[slug];
  return s ? { where: s.voll, bare: s.bare } : undefined;
}

/**
 * PHILIPPINEN: 17 REGIONEN — hier ist admin1 keine Provinz.
 *
 * Gemessen ueber 15 Kacheln (116-127° Ost, 4-21° Nord): **2.045 Ortszeilen, 17 admin1-Slugs**
 * (dazu eine Zeile ohne Region). Die Philippinen haben 82 Provinzen, aber der Platzspeicher
 * fuehrt auf admin1 die 17 REGIONEN — wer hier „province“ schreibt, sagt etwas Falsches ueber
 * jede der 2.045 Zeilen.
 *
 * ZWEI ENTSCHEIDUNGEN, die hier begruendet gehoeren:
 *
 * 1. `autonomous-region-in-muslim-mindanao` ist ein VERALTETER Name. Die ARMM ist 2019 durch die
 *    Bangsamoro Autonomous Region in Muslim Mindanao ersetzt worden. Der Slug bezeichnet dasselbe
 *    Gebiet, also druckt die Zeile den HEUTIGEN Namen — den veralteten zu drucken, weil er im
 *    Slug steht, waere eine falsche Auskunft an 134 Orte.
 *
 * 2. Bei `davao-region` und `zamboanga-peninsula` ist `bare` ABSICHTLICH kuerzer als der
 *    Regionsname: „Davao“ und „Zamboanga“. Sonst stuende auf der Seite der Stadt Davao „Davao
 *    lies in the Davao Region“ — dieselbe leere Auskunft wie „Kemerovo belongs to Kemerovo
 *    Oblast“, die am 12.10. in fuenf Laendern aufgefallen ist
 *    ([[tautologie-ist-keine-auskunft]]). `bare` dient allein der Pruefung, nicht der Ausgabe.
 */
const PH_REGIONEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "autonomous-region-in-muslim-mindanao": {
    voll: "the Bangsamoro Autonomous Region in Muslim Mindanao",
    bare: "Bangsamoro",
  },
  "bicol-region": { voll: "the Bicol Region", bare: "Bicol" },
  "cagayan-valley": { voll: "the Cagayan Valley region", bare: "Cagayan Valley" },
  calabarzon: { voll: "the Calabarzon region", bare: "Calabarzon" },
  caraga: { voll: "the Caraga region", bare: "Caraga" },
  "central-luzon": { voll: "the Central Luzon region", bare: "Central Luzon" },
  "central-visayas": { voll: "the Central Visayas region", bare: "Central Visayas" },
  cordillera: { voll: "the Cordillera Administrative Region", bare: "Cordillera" },
  "davao-region": { voll: "the Davao Region", bare: "Davao" },
  "eastern-visayas": { voll: "the Eastern Visayas region", bare: "Eastern Visayas" },
  ilocos: { voll: "the Ilocos Region", bare: "Ilocos" },
  mimaropa: { voll: "the Mimaropa region", bare: "Mimaropa" },
  "national-capital-region": { voll: "the National Capital Region", bare: "National Capital Region" },
  "northern-mindanao": { voll: "the Northern Mindanao region", bare: "Northern Mindanao" },
  soccsksargen: { voll: "the Soccsksargen region", bare: "Soccsksargen" },
  "western-visayas": { voll: "the Western Visayas region", bare: "Western Visayas" },
  "zamboanga-peninsula": { voll: "the Zamboanga Peninsula region", bare: "Zamboanga" },
};

/** Fuer den Waechter: 17, so viele wie gemessen. */
export const PH_ADMIN_COUNT = Object.keys(PH_REGIONEN).length;

function philippinen(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const r = PH_REGIONEN[regionSlug.toLowerCase()];
  return r ? { where: r.voll, bare: r.bare } : undefined;
}

/**
 * UKRAINE: 24 Oblaste und drei Einheiten, die keines sind.
 *
 * Gemessen am 13.10.2026 ueber 15 Kacheln (22-41° Ost, 44-53° Nord): **1.267 Ortszeilen, 27
 * admin1-Slugs** — genau 24 Oblaste + die Autonome Republik Krim + die beiden Staedte mit
 * Sonderstatus. Keine Zeile ohne Region.
 *
 * VIER der Slugs tragen ein `-oblast`-Suffix und zwanzig nicht (`chernihiv-oblast` neben
 * `poltava`) — dasselbe Muster wie in Iran. Und `kyiv-city` neben `kyiv-oblast` ist die
 * Unterscheidung, die man nicht verlieren darf: die Stadt Kyjiw ist kein Teil des gleichnamigen
 * Oblasts. Sie schweigt ueber die Tautologie-Pruefung, Bila Zerkwa im Oblast bekommt den Satz.
 */
const UA_OBLASTE: Readonly<Record<string, string>> = {
  cherkasy: "Cherkasy",
  "chernihiv-oblast": "Chernihiv",
  chernivtsi: "Chernivtsi",
  dnipropetrovsk: "Dnipropetrovsk",
  donetsk: "Donetsk",
  "ivano-frankivsk": "Ivano-Frankivsk",
  kharkiv: "Kharkiv",
  kherson: "Kherson",
  khmelnytskyi: "Khmelnytskyi",
  kirovohrad: "Kirovohrad",
  "kyiv-oblast": "Kyiv",
  luhansk: "Luhansk",
  lviv: "Lviv",
  mykolaiv: "Mykolaiv",
  odesa: "Odesa",
  poltava: "Poltava",
  "rivne-oblast": "Rivne",
  sumy: "Sumy",
  ternopil: "Ternopil",
  vinnytsia: "Vinnytsia",
  volyn: "Volyn",
  zakarpattia: "Zakarpattia",
  zaporizhzhia: "Zaporizhzhia",
  "zhytomyr-oblast": "Zhytomyr",
};

/** Krim und die zwei Staedte mit Sonderstatus. */
const UA_SONDER: Readonly<Record<string, { voll: string; bare: string }>> = {
  crimea: { voll: "the Autonomous Republic of Crimea", bare: "Crimea" },
  "kyiv-city": { voll: "the city of Kyiv", bare: "Kyiv" },
  "sevastopol-city": { voll: "the city of Sevastopol", bare: "Sevastopol" },
};

/** Fuer den Waechter: 24 + 3 = 27, so viele wie gemessen. */
export const UA_ADMIN_COUNT = Object.keys(UA_OBLASTE).length + Object.keys(UA_SONDER).length;

function ukraine(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  const o = UA_OBLASTE[slug];
  if (o) return { where: `the ${o} oblast`, bare: o };
  const s = UA_SONDER[slug];
  return s ? { where: s.voll, bare: s.bare } : undefined;
}

/**
 * MALAYSIA: 13 Staaten und 3 Bundesterritorien.
 *
 * Gemessen ueber 12 Kacheln (99-120° Ost, 0-8° Nord): **953 Ortszeilen, 16 admin1-Slugs** (dazu
 * eine Zeile ohne Region) — genau Malaysias Zahl.
 *
 * Alle drei Bundesterritorien sind Stadt UND Einheit (Kuala Lumpur, Putrajaya, Labuan) und
 * schweigen darum fuer diesen Ort ueber die Tautologie-Pruefung; die Ebene steht trotzdem in der
 * Tabelle, weil die uebrigen Orte in ihnen sie brauchen.
 *
 * „Melaka“ statt „Malacca“: der Platzspeicher fuehrt die amtliche Schreibung, und die Seite
 * druckt sie im Breadcrumb. Zwei Schreibungen desselben Namens auf einer Seite waeren schlimmer
 * als die weniger traditionelle — dieselbe Regel wie bei den franzoesischen Departements.
 */
const MY_STAATEN: Readonly<Record<string, string>> = {
  johor: "Johor",
  kedah: "Kedah",
  kelantan: "Kelantan",
  melaka: "Melaka",
  "negeri-sembilan": "Negeri Sembilan",
  pahang: "Pahang",
  penang: "Penang",
  perak: "Perak",
  perlis: "Perlis",
  sabah: "Sabah",
  sarawak: "Sarawak",
  selangor: "Selangor",
  terengganu: "Terengganu",
};

const MY_TERRITORIEN: Readonly<Record<string, string>> = {
  "kuala-lumpur": "Kuala Lumpur",
  labuan: "Labuan",
  putrajaya: "Putrajaya",
};

/** Fuer den Waechter: 13 + 3 = 16, so viele wie gemessen. */
export const MY_ADMIN_COUNT = Object.keys(MY_STAATEN).length + Object.keys(MY_TERRITORIEN).length;

function malaysia(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  const s = MY_STAATEN[slug];
  if (s) return { where: `the Malaysian state of ${s}`, bare: s };
  const t = MY_TERRITORIEN[slug];
  return t ? { where: `the federal territory of ${t}`, bare: t } : undefined;
}

/**
 * THAILAND: 76 Provinzen und Bangkok.
 *
 * Gemessen am 13.10.2026 ueber 12 Kacheln (97-106° Ost, 5-21° Nord): **881 Ortszeilen, 77
 * admin1-Slugs** (dazu eine Zeile ohne Region) — genau Thailands Zahl. Bangkok ist keine Provinz,
 * sondern ein Sonderverwaltungsgebiet, und steht darum ausserhalb der Tabelle.
 *
 * Die Tabelle ist aus den GEMESSENEN Slugs erzeugt und danach durchgelesen, nicht abgeschrieben:
 * jeder Anzeigename ist die Titelschreibung seines eigenen Slugs, damit die Seite nicht zwei
 * Schreibungen derselben Provinz traegt. Genau ein Slug fuehrt ein `-province`-Suffix
 * (`ranong-province`), das abgeworfen wird.
 *
 * SEHR VIELE thailaendische Provinzen heissen wie ihre Hauptstadt — Chiang Mai, Phuket, Krabi,
 * Trat, Rayong, Lampang, Nan, Phrae, Tak, Trang, Surin, Yala, Satun und weitere. Fuer DIESE Orte
 * schweigt die Schicht ueber die zentrale Tautologie-Pruefung; die vielen kleineren Orte in
 * denselben Provinzen bekommen den Satz. Das ist der Grund, warum die Zeile hier weniger Seiten
 * gewinnt als in Indien, und es ist richtig so.
 */
const TH_PROVINZEN: Readonly<Record<string, string>> = {
  "amnat-charoen": "Amnat Charoen",
  "ang-thong": "Ang Thong",
  "bueng-kan": "Bueng Kan",
  "buriram": "Buriram",
  "chachoengsao": "Chachoengsao",
  "chai-nat": "Chai Nat",
  "chaiyaphum": "Chaiyaphum",
  "chanthaburi": "Chanthaburi",
  "chiang-mai": "Chiang Mai",
  "chiang-rai": "Chiang Rai",
  "chon-buri": "Chon Buri",
  "chumphon": "Chumphon",
  "kalasin": "Kalasin",
  "kamphaeng-phet": "Kamphaeng Phet",
  "kanchanaburi": "Kanchanaburi",
  "khon-kaen": "Khon Kaen",
  "krabi": "Krabi",
  "lampang": "Lampang",
  "lamphun": "Lamphun",
  "loei": "Loei",
  "lopburi": "Lopburi",
  "mae-hong-son": "Mae Hong Son",
  "maha-sarakham": "Maha Sarakham",
  "mukdahan": "Mukdahan",
  "nakhon-nayok": "Nakhon Nayok",
  "nakhon-pathom": "Nakhon Pathom",
  "nakhon-phanom": "Nakhon Phanom",
  "nakhon-ratchasima": "Nakhon Ratchasima",
  "nakhon-sawan": "Nakhon Sawan",
  "nakhon-si-thammarat": "Nakhon Si Thammarat",
  "nan": "Nan",
  "narathiwat": "Narathiwat",
  "nong-bua-lamphu": "Nong Bua Lamphu",
  "nong-khai": "Nong Khai",
  "nonthaburi": "Nonthaburi",
  "pathum-thani": "Pathum Thani",
  "pattani": "Pattani",
  "phang-nga": "Phang Nga",
  "phatthalung": "Phatthalung",
  "phayao": "Phayao",
  "phetchabun": "Phetchabun",
  "phetchaburi": "Phetchaburi",
  "phichit": "Phichit",
  "phitsanulok": "Phitsanulok",
  "phra-nakhon-si-ayutthaya": "Phra Nakhon Si Ayutthaya",
  "phrae": "Phrae",
  "phuket": "Phuket",
  "prachin-buri": "Prachin Buri",
  "prachuap-khiri-khan": "Prachuap Khiri Khan",
  "ranong-province": "Ranong",
  "ratchaburi": "Ratchaburi",
  "rayong": "Rayong",
  "roi-et": "Roi Et",
  "sa-kaeo": "Sa Kaeo",
  "sakon-nakhon": "Sakon Nakhon",
  "samut-prakan": "Samut Prakan",
  "samut-sakhon": "Samut Sakhon",
  "samut-songkhram": "Samut Songkhram",
  "saraburi": "Saraburi",
  "satun": "Satun",
  "si-sa-ket": "Si Sa Ket",
  "sing-buri": "Sing Buri",
  "songkhla": "Songkhla",
  "sukhothai": "Sukhothai",
  "suphan-buri": "Suphan Buri",
  "surat-thani": "Surat Thani",
  "surin": "Surin",
  "tak": "Tak",
  "trang": "Trang",
  "trat": "Trat",
  "ubon-ratchathani": "Ubon Ratchathani",
  "udon-thani": "Udon Thani",
  "uthai-thani": "Uthai Thani",
  "uttaradit": "Uttaradit",
  "yala": "Yala",
  "yasothon": "Yasothon",
};

/** Fuer den Waechter: 76 Provinzen + Bangkok = 77, so viele wie gemessen. */
export const TH_ADMIN_COUNT = Object.keys(TH_PROVINZEN).length + 1;

function thailand(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  // Bangkok ist keine Provinz. „lies in Bangkok" ist fuer einen Ort im Stadtgebiet richtig und
  // vollstaendig; ein Ebenenwort waere hier eine Behauptung ueber eine Verwaltungsform, die der
  // Leser nicht braucht.
  if (slug === "bangkok") return { where: "Bangkok", bare: "Bangkok" };
  const p = TH_PROVINZEN[slug];
  return p ? { where: `the Thai province of ${p}`, bare: p } : undefined;
}

/**
 * SUEDAFRIKA: neun Provinzen — und der ARTIKEL passt nicht fuer alle.
 *
 * Gemessen am 13.10.2026 ueber 20 Kacheln (16-33° Ost, 22-35° Sued): **2.233 Ortszeilen, 9
 * admin1-Slugs** (dazu eine Zeile ohne Region) — genau Suedafrikas Zahl.
 *
 * HIER STEHT DER GANZE SATZTEIL IN DER TABELLE, nicht nur der Name, und das ist der Grund: fuenf
 * der neun Namen sind beschreibend und tragen im Englischen ihren Artikel („the Eastern Cape“,
 * „the Free State“, „the North West“), vier sind Eigennamen ohne („Limpopo“, „Gauteng“,
 * „Mpumalanga“, „KwaZulu-Natal“). Eine Vorlage `the province of {X}` ergaebe „the province of the
 * Eastern Cape“, eine Vorlage `the {X} province` ergaebe „the Limpopo province“ — jede einzelne
 * Regel ist fuer die eine Haelfte falsch. Dieselbe Klasse wie „a {state}“ → „a Arizona“
 * ([[unbestimmter-artikel-vor-platzhalter]]).
 */
const ZA_PROVINZEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "eastern-cape": { voll: "the Eastern Cape province", bare: "Eastern Cape" },
  "free-state": { voll: "the Free State province", bare: "Free State" },
  gauteng: { voll: "the province of Gauteng", bare: "Gauteng" },
  "kwazulu-natal": { voll: "the province of KwaZulu-Natal", bare: "KwaZulu-Natal" },
  limpopo: { voll: "the province of Limpopo", bare: "Limpopo" },
  mpumalanga: { voll: "the province of Mpumalanga", bare: "Mpumalanga" },
  "north-west": { voll: "the North West province", bare: "North West" },
  "northern-cape": { voll: "the Northern Cape province", bare: "Northern Cape" },
  "western-cape": { voll: "the Western Cape province", bare: "Western Cape" },
};

/** Fuer den Waechter: 9, so viele wie gemessen. */
export const ZA_ADMIN_COUNT = Object.keys(ZA_PROVINZEN).length;

function suedafrika(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const p = ZA_PROVINZEN[regionSlug.toLowerCase()];
  return p ? { where: p.voll, bare: p.bare } : undefined;
}

/**
 * NIGERIA: 36 Staaten und das Hauptstadtterritorium.
 *
 * Gemessen ueber 12 Kacheln (2-15° Ost, 4-14° Nord): **1.328 Ortszeilen, 37 admin1-Slugs**, keine
 * ohne Region — genau Nigerias Zahl.
 *
 * NEUNUNDZWANZIG der 36 Staats-Slugs tragen ein `-state`-Suffix und sieben nicht (`borno-state` neben
 * `bauchi`, `lagos`, `sokoto`, `delta`). Das Suffix wird abgeworfen; durchgereicht ergaebe es
 * „the Nigerian state of Borno State“. `fct` ist ueberhaupt kein Staat.
 *
 * Lagos ist Staat UND Stadt und schweigt fuer diese Stadt ueber die Tautologie-Pruefung — es ist
 * mit Abstand der groesste Ort des Landes, und „Lagos lies in the Nigerian state of Lagos“ waere
 * dort die leere Auskunft.
 */
const NG_STAATEN: Readonly<Record<string, string>> = {
  "abia-state": "Abia",
  adamawa: "Adamawa",
  "akwa-ibom-state": "Akwa Ibom",
  anambra: "Anambra",
  bauchi: "Bauchi",
  "bayelsa-state": "Bayelsa",
  "benue-state": "Benue",
  "borno-state": "Borno",
  "cross-river-state": "Cross River",
  delta: "Delta",
  "ebonyi-state": "Ebonyi",
  "edo-state": "Edo",
  "ekiti-state": "Ekiti",
  "enugu-state": "Enugu",
  "gombe-state": "Gombe",
  "imo-state": "Imo",
  "jigawa-state": "Jigawa",
  "kaduna-state": "Kaduna",
  "kano-state": "Kano",
  "katsina-state": "Katsina",
  kebbi: "Kebbi",
  "kogi-state": "Kogi",
  "kwara-state": "Kwara",
  lagos: "Lagos",
  "nasarawa-state": "Nasarawa",
  "niger-state": "Niger",
  "ogun-state": "Ogun",
  "ondo-state": "Ondo",
  "osun-state": "Osun",
  "oyo-state": "Oyo",
  "plateau-state": "Plateau",
  "rivers-state": "Rivers",
  sokoto: "Sokoto",
  "taraba-state": "Taraba",
  "yobe-state": "Yobe",
  "zamfara-state": "Zamfara",
};

/** Fuer den Waechter: 36 Staaten + FCT = 37, so viele wie gemessen. */
export const NG_ADMIN_COUNT = Object.keys(NG_STAATEN).length + 1;

function nigeria(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  // `bare` ist hier ABSICHTLICH der Territoriumsname und nicht „Abuja“: Abuja LIEGT im
  // Hauptstadtterritorium, es ist nicht dasselbe. „Abuja lies in the Federal Capital Territory“
  // ist eine Auskunft, keine Tautologie — mit `bare: "Abuja"` haette ich die groesste Seite des
  // Landes nach Lagos stumm geschaltet.
  if (slug === "fct") return { where: "the Federal Capital Territory", bare: "Federal Capital Territory" };
  const s = NG_STAATEN[slug];
  return s ? { where: `the Nigerian state of ${s}`, bare: s } : undefined;
}

/**
 * TANSANIA: 31 Regionen, 26 auf dem Festland und 5 auf Sansibar.
 *
 * Gemessen am 13.10.2026 ueber 9 Kacheln (29-41° Ost, 12° Sued bis 1° Nord): **786 Ortszeilen,
 * 31 admin1-Slugs**, keine ohne Region — genau Tansanias Zahl.
 *
 * Drei Namen sind nicht die Titelschreibung ihres Slugs und stehen darum ausdruecklich da:
 * `dar-es-salaam-region` wirft sein Suffix ab, und die beiden sansibarischen Doppelregionen
 * heissen mit Schraegstrich („Zanzibar Central/South“, „Zanzibar Urban/West“) und nicht mit
 * Bindestrich — die Titelschreibung des Slugs ergaebe „Zanzibar Central South“.
 *
 * VIELE tansanische Regionen heissen wie ihre Hauptstadt (Arusha, Mbeya, Dodoma, Tanga, Iringa,
 * Mtwara, Lindi, Tabora, Kigoma, Mwanza, Morogoro) und Dar es Salaam ist der groesste Ort des
 * Landes. Fuer diese Orte schweigt die Schicht ueber die Tautologie-Pruefung.
 */
const TZ_REGIONEN: Readonly<Record<string, string>> = {
  "arusha": "Arusha",
  "dar-es-salaam-region": "Dar es Salaam",
  "dodoma": "Dodoma",
  "geita": "Geita",
  "iringa": "Iringa",
  "kagera": "Kagera",
  "katavi": "Katavi",
  "kigoma": "Kigoma",
  "kilimanjaro": "Kilimanjaro",
  "lindi": "Lindi",
  "manyara": "Manyara",
  "mara": "Mara",
  "mbeya": "Mbeya",
  "morogoro": "Morogoro",
  "mtwara": "Mtwara",
  "mwanza": "Mwanza",
  "njombe": "Njombe",
  "pemba-north": "Pemba North",
  "pemba-south": "Pemba South",
  "pwani": "Pwani",
  "rukwa": "Rukwa",
  "ruvuma": "Ruvuma",
  "shinyanga": "Shinyanga",
  "simiyu": "Simiyu",
  "singida": "Singida",
  "songwe": "Songwe",
  "tabora": "Tabora",
  "tanga": "Tanga",
  "zanzibar-central-south": "Zanzibar Central/South",
  "zanzibar-north": "Zanzibar North",
  "zanzibar-urban-west": "Zanzibar Urban/West",
};

/** Fuer den Waechter: 31, so viele wie gemessen. */
export const TZ_ADMIN_COUNT = Object.keys(TZ_REGIONEN).length;

function tansania(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const r = TZ_REGIONEN[regionSlug.toLowerCase()];
  return r ? { where: `the ${r} region`, bare: r } : undefined;
}

/**
 * MEXIKO: 31 Staaten und Mexiko-Stadt — und zwei Slugs, die man nicht verwechseln darf.
 *
 * Gemessen am 13.10.2026 ueber 28 Kacheln (118-86° West, 14-33° Nord): **3.010 Ortszeilen, 32
 * admin1-Slugs**, keine ohne Region — genau Mexikos Zahl.
 *
 * `mexico` IST NICHT `mexico-city`, UND KEINES VON BEIDEN IST DAS LAND. Der Slug `mexico`
 * bezeichnet den Bundesstaat México, der die Hauptstadt umschliesst; `mexico-city` ist die
 * Hauptstadt selbst, die kein Staat ist. „the Mexican state of Mexico“ waere fuer einen
 * englischen Leser nicht vom Land zu unterscheiden — darum steht dort der Eigenname „the State of
 * México“ mit grossem S. Dieselbe Klasse wie Shanxi/Shaanxi in China.
 *
 * DIE DIAKRITIKA BLEIBEN: Michoacán, Nuevo León, Querétaro, San Luis Potosí, Yucatán. Sie
 * entakzentuiert zu drucken war schon zweimal ein Fehler („Päijät-Häme“, „Çanakkale“), und die
 * Seite fuehrt die akzentuierte Schreibung auch im Breadcrumb.
 */
const MX_STAATEN: Readonly<Record<string, string>> = {
  aguascalientes: "Aguascalientes",
  "baja-california": "Baja California",
  "baja-california-sur": "Baja California Sur",
  campeche: "Campeche",
  chiapas: "Chiapas",
  chihuahua: "Chihuahua",
  coahuila: "Coahuila",
  colima: "Colima",
  durango: "Durango",
  guanajuato: "Guanajuato",
  guerrero: "Guerrero",
  hidalgo: "Hidalgo",
  jalisco: "Jalisco",
  michoacan: "Michoacán",
  morelos: "Morelos",
  nayarit: "Nayarit",
  "nuevo-leon": "Nuevo León",
  oaxaca: "Oaxaca",
  puebla: "Puebla",
  queretaro: "Querétaro",
  "quintana-roo": "Quintana Roo",
  "san-luis-potosi": "San Luis Potosí",
  sinaloa: "Sinaloa",
  sonora: "Sonora",
  tabasco: "Tabasco",
  tamaulipas: "Tamaulipas",
  tlaxcala: "Tlaxcala",
  veracruz: "Veracruz",
  yucatan: "Yucatán",
  zacatecas: "Zacatecas",
};

/** Fuer den Waechter: 30 gewoehnliche + der Staat México + Mexiko-Stadt = 32, so viele wie
 *  gemessen. */
export const MX_ADMIN_COUNT = Object.keys(MX_STAATEN).length + 2;

function mexiko(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  if (slug === "mexico") return { where: "the State of México", bare: "México" };
  if (slug === "mexico-city") return { where: "Mexico City", bare: "Mexico City" };
  const s = MX_STAATEN[slug];
  return s ? { where: `the Mexican state of ${s}`, bare: s } : undefined;
}

/**
 * KANADA: 10 Provinzen und 3 Territorien.
 *
 * Gemessen ueber 48 Kacheln (141-52° West, 42-70° Nord): **2.548 Ortszeilen, 13 admin1-Slugs**,
 * keine ohne Region — genau Kanadas Zahl.
 *
 * DER ARTIKEL IST AUCH HIER JE NAME VERSCHIEDEN: „the Northwest Territories“ ist ein PLURAL und
 * traegt seinen Artikel selbst, Yukon und Nunavut nicht. Eine Vorlage `the territory of {X}`
 * ergaebe „the territory of the Northwest Territories“. Darum steht der ganze Satzteil in der
 * Tabelle — dieselbe Entscheidung wie bei den suedafrikanischen Provinzen.
 */
const CA_PROVINZEN: Readonly<Record<string, string>> = {
  alberta: "Alberta",
  "british-columbia": "British Columbia",
  manitoba: "Manitoba",
  "new-brunswick": "New Brunswick",
  "newfoundland-and-labrador": "Newfoundland and Labrador",
  "nova-scotia": "Nova Scotia",
  ontario: "Ontario",
  "prince-edward-island": "Prince Edward Island",
  quebec: "Quebec",
  saskatchewan: "Saskatchewan",
};

const CA_TERRITORIEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "northwest-territories": { voll: "the Northwest Territories", bare: "Northwest Territories" },
  nunavut: { voll: "the territory of Nunavut", bare: "Nunavut" },
  yukon: { voll: "the territory of Yukon", bare: "Yukon" },
};

/** Fuer den Waechter: 10 + 3 = 13, so viele wie gemessen. */
export const CA_ADMIN_COUNT = Object.keys(CA_PROVINZEN).length + Object.keys(CA_TERRITORIEN).length;

function kanada(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  const p = CA_PROVINZEN[slug];
  if (p) return { where: `the Canadian province of ${p}`, bare: p };
  const t = CA_TERRITORIEN[slug];
  return t ? { where: t.voll, bare: t.bare } : undefined;
}

/**
 * BELGIEN: admin1 ist die REGION, und es sind nur drei.
 *
 * Gemessen am 13.10.2026 ueber 6 Kacheln (2-7° Ost, 49-52° Nord): **476 Ortszeilen, 3
 * admin1-Slugs** (dazu eine Zeile ohne Region). Belgien hat zehn Provinzen, aber der
 * Platzspeicher fuehrt auf admin1 die drei Regionen — wer hier „province“ schreibt, sagt etwas
 * Falsches ueber jede Zeile.
 *
 * Drei Einheiten auf 131 Stadt-URLs sind wenig Abwechslung; die Zeile ist hier die duennste der
 * ganzen Reihe. Sie ist trotzdem richtig, und sie ist das einzige Verwaltungsfeld, das es fuer
 * diese Seiten gibt.
 */
const BE_REGIONEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "brussels-capital": { voll: "the Brussels-Capital Region", bare: "Brussels" },
  flanders: { voll: "Flanders", bare: "Flanders" },
  wallonia: { voll: "Wallonia", bare: "Wallonia" },
};

/** Fuer den Waechter: 3, so viele wie gemessen. */
export const BE_ADMIN_COUNT = Object.keys(BE_REGIONEN).length;

function belgien(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const r = BE_REGIONEN[regionSlug.toLowerCase()];
  return r ? { where: r.voll, bare: r.bare } : undefined;
}

/**
 * UNGARN: 19 Komitate und Budapest.
 *
 * Gemessen ueber 6 Kacheln (16-23° Ost, 45-49° Nord): **435 Ortszeilen, 20 admin1-Slugs**, keine
 * ohne Region — genau Ungarns Zahl.
 *
 * DIE DIAKRITIKA SIND GEPRUEFT, NICHT GERATEN: die Slugs werfen sie ab (`gyor-moson-sopron`), der
 * Platzspeicher fuehrt sie aber. An den indexierbaren Hubs nachgelesen am 13.10.2026:
 * `hungary/gyor-moson-sopron` druckt „Győr-Moson-Sopron“, `hungary/borsod-abauj-zemplen“ druckt
 * „Borsod-Abaúj-Zemplén“, `hungary/fejer` druckt „Fejér“. Die Tabelle schreibt also dasselbe wie
 * der Breadcrumb derselben Seite.
 *
 * Sieben Slugs tragen zusaetzlich ein `-county`-Suffix und dreizehn nicht — dasselbe Muster wie
 * in Iran und der Ukraine.
 */
const HU_KOMITATE: Readonly<Record<string, string>> = {
  "bacs-kiskun": "Bács-Kiskun",
  baranya: "Baranya",
  "bekes-county": "Békés",
  "borsod-abauj-zemplen": "Borsod-Abaúj-Zemplén",
  csongrad: "Csongrád",
  fejer: "Fejér",
  "gyor-moson-sopron": "Győr-Moson-Sopron",
  "hajdu-bihar": "Hajdú-Bihar",
  "heves-county": "Heves",
  "jasz-nagykun-szolnok": "Jász-Nagykun-Szolnok",
  "komarom-esztergom": "Komárom-Esztergom",
  nograd: "Nógrád",
  "pest-county": "Pest",
  "somogy-county": "Somogy",
  "szabolcs-szatmar-bereg": "Szabolcs-Szatmár-Bereg",
  "tolna-county": "Tolna",
  "vas-county": "Vas",
  veszprem: "Veszprém",
  "zala-county": "Zala",
};

/** Fuer den Waechter: 19 Komitate + Budapest = 20, so viele wie gemessen. */
export const HU_ADMIN_COUNT = Object.keys(HU_KOMITATE).length + 1;

function ungarn(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  // Budapest ist kein Komitat. Die Stadt selbst schweigt ueber die Tautologie-Pruefung.
  if (slug === "budapest") return { where: "Budapest", bare: "Budapest" };
  const k = HU_KOMITATE[slug];
  return k ? { where: `${k} County`, bare: k } : undefined;
}

/**
 * GRIECHENLAND: 13 Regionen.
 *
 * Gemessen ueber 12 Kacheln (19-29° Ost, 34-42° Nord): **1.195 Ortszeilen, 13 admin1-Slugs**,
 * keine ohne Region — genau Griechenlands Zahl (der Berg Athos hat einen eigenen Hub, kommt aber
 * in keiner Ortszeile vor).
 *
 * DIE NAMEN SIND AM GEZEICHNETEN TEXT NACHGELESEN, alle dreizehn: der Speicher fuehrt „West
 * Greece“ und „East Macedonia and Thrace“, nicht „Western Greece“ oder „Eastern Macedonia“. Die
 * Tabelle schreibt darum SEINE Schreibung — die idiomatischere waere ein zweiter Name fuer
 * dieselbe Region auf derselben Seite.
 *
 * Der ARTIKEL ist je Name verschieden: vier Namen sind Inselgruppen oder Landschaften und tragen
 * ihn vor dem Namen („the South Aegean region“), neun stehen hinter „the region of“. Darum steht
 * der ganze Satzteil in der Tabelle.
 */
const GR_REGIONEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  attica: { voll: "the region of Attica", bare: "Attica" },
  "central-greece": { voll: "the region of Central Greece", bare: "Central Greece" },
  "central-macedonia": { voll: "the region of Central Macedonia", bare: "Central Macedonia" },
  crete: { voll: "the region of Crete", bare: "Crete" },
  "east-macedonia-and-thrace": {
    voll: "the region of East Macedonia and Thrace",
    bare: "East Macedonia and Thrace",
  },
  epirus: { voll: "the region of Epirus", bare: "Epirus" },
  "ionian-islands": { voll: "the Ionian Islands region", bare: "Ionian Islands" },
  "north-aegean": { voll: "the North Aegean region", bare: "North Aegean" },
  peloponnese: { voll: "the Peloponnese region", bare: "Peloponnese" },
  "south-aegean": { voll: "the South Aegean region", bare: "South Aegean" },
  thessaly: { voll: "the region of Thessaly", bare: "Thessaly" },
  "west-greece": { voll: "the region of West Greece", bare: "West Greece" },
  "west-macedonia": { voll: "the region of West Macedonia", bare: "West Macedonia" },
};

/** Fuer den Waechter: 13, so viele wie gemessen. */
export const GR_ADMIN_COUNT = Object.keys(GR_REGIONEN).length;

function griechenland(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const r = GR_REGIONEN[regionSlug.toLowerCase()];
  return r ? { where: r.voll, bare: r.bare } : undefined;
}

/**
 * RUMAENIEN: 41 Kreise und Bukarest.
 *
 * Gemessen ueber 8 Kacheln (20-30° Ost, 43-49° Nord): **799 Ortszeilen, 42 admin1-Slugs** (dazu
 * eine Zeile ohne Region) — genau Rumaeniens Zahl.
 *
 * DIE DIAKRITIKA SIND GEPRUEFT: an den indexierbaren Hubs nachgelesen druckt `romania/iasi-county`
 * „Iași“, `romania/brasov-county` „Brașov“, `romania/timis-county` „Timiș“ — mit Komma-Cedille,
 * wie es im Rumaenischen richtig ist, und OHNE das Wort „County“. Die Tabelle schreibt also
 * dasselbe wie der Breadcrumb, und das Ebenenwort kommt aus der Zeile.
 *
 * 33 der 42 Slugs tragen ein `-county`-Suffix, neun nicht.
 */
const RO_KREISE: Readonly<Record<string, string>> = {
  alba: "Alba",
  "arad-county": "Arad",
  arges: "Argeș",
  "bacau-county": "Bacău",
  "bihor-county": "Bihor",
  "bistrita-nasaud-county": "Bistrița-Năsăud",
  "botosani-county": "Botoșani",
  "braila-county": "Brăila",
  "brasov-county": "Brașov",
  "buzau-county": "Buzău",
  "calarasi-county": "Călărași",
  "caras-severin-county": "Caraș-Severin",
  "cluj-county": "Cluj",
  "constanta-county": "Constanța",
  "covasna-county": "Covasna",
  "dambovita-county": "Dâmbovița",
  dolj: "Dolj",
  "galati-county": "Galați",
  "giurgiu-county": "Giurgiu",
  "gorj-county": "Gorj",
  "harghita-county": "Harghita",
  "hunedoara-county": "Hunedoara",
  "ialomita-county": "Ialomița",
  "iasi-county": "Iași",
  ilfov: "Ilfov",
  maramures: "Maramureș",
  "mehedinti-county": "Mehedinți",
  "mures-county": "Mureș",
  "neamt-county": "Neamț",
  olt: "Olt",
  prahova: "Prahova",
  "salaj-county": "Sălaj",
  "satu-mare-county": "Satu Mare",
  "sibiu-county": "Sibiu",
  suceava: "Suceava",
  "teleorman-county": "Teleorman",
  "timis-county": "Timiș",
  "tulcea-county": "Tulcea",
  "valcea-county": "Vâlcea",
  "vaslui-county": "Vaslui",
  vrancea: "Vrancea",
};

/** Fuer den Waechter: 41 Kreise + Bukarest = 42, so viele wie gemessen. */
export const RO_ADMIN_COUNT = Object.keys(RO_KREISE).length + 1;

function rumaenien(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  // Bukarest ist kein Kreis. Die Stadt selbst schweigt ueber die Tautologie-Pruefung.
  if (slug === "bucharest") return { where: "Bucharest", bare: "Bucharest" };
  const k = RO_KREISE[slug];
  return k ? { where: `${k} County`, bare: k } : undefined;
}

/**
 * TSCHECHIEN: 13 Regionen und Prag — und der SPEICHER selbst ist hier uneinheitlich.
 *
 * Gemessen am 13.10.2026 ueber 3 Kacheln (12-19° Ost, 48-51° Nord): **241 Ortszeilen, 14
 * admin1-Slugs**, keine ohne Region — genau Tschechiens Zahl.
 *
 * ALLE VIERZEHN NAMEN SIND AM GEZEICHNETEN TEXT NACHGELESEN, und kein anderes Land der Reihe sah
 * so aus:
 *
 *     moravian-silesian-region  → „Moravian-Silesian Region"   Ebenenwort IM Namen
 *     olomouc-region            → „Olomouc Region"             Ebenenwort IM Namen
 *     carlsbad-region           → „Carlsbad Region"            Ebenenwort IM Namen
 *     plzen-region              → „Plzeň"                      ohne
 *     usti-nad-labem-region     → „Ústí nad Labem"             ohne
 *     south-moravian            → „South Moravian"             Adjektiv OHNE Nomen
 *     vysocina                  → „Vysocina"                   UNakzentuiert
 *
 * Drei Namen tragen das Ebenenwort schon — „the region of Olomouc Region" waere der Fehler, auf
 * den eine einzige Vorlage hier laufen wuerde. Darum steht wie bei Suedafrika der GANZE Satzteil
 * in der Tabelle.
 *
 * ZWEI ABWEICHUNGEN VOM SPEICHER, beide bewusst:
 *   • „South Moravian" ist ein Adjektiv ohne Nomen; die Zeile macht „the South Moravian Region"
 *     daraus. Das ist kein anderer Name, sondern das Nomen, das das Adjektiv braucht.
 *   • „Vysocina" ist im Speicher ohne Hatschek, richtig ist „Vysočina". Hier drucke ich die
 *     RICHTIGE Schreibung, obwohl der Breadcrumb derselben Seite die falsche zeigt. Ein Zeichen
 *     Unterschied ist kein zweiter Name — und eine Seite, die den Namen falsch schreibt, soll es
 *     nicht an einer zweiten Stelle wiederholen. Sonst gilt in dieser Reihe die Regel, die
 *     Schreibung des Speichers zu uebernehmen (siehe Griechenland: „West Greece", nicht „Western
 *     Greece"); dies ist die eine begruendete Ausnahme.
 */
const CZ_REGIONEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "carlsbad-region": { voll: "the Carlsbad Region", bare: "Carlsbad" },
  "central-bohemia": { voll: "the region of Central Bohemia", bare: "Central Bohemia" },
  "hradec-kralove-region": { voll: "the region of Hradec Králové", bare: "Hradec Králové" },
  "liberec-region": { voll: "the region of Liberec", bare: "Liberec" },
  "moravian-silesian-region": { voll: "the Moravian-Silesian Region", bare: "Moravian-Silesia" },
  "olomouc-region": { voll: "the Olomouc Region", bare: "Olomouc" },
  "pardubice-region": { voll: "the region of Pardubice", bare: "Pardubice" },
  "plzen-region": { voll: "the region of Plzeň", bare: "Plzeň" },
  "south-bohemian-region": { voll: "the region of South Bohemia", bare: "South Bohemia" },
  "south-moravian": { voll: "the South Moravian Region", bare: "South Moravia" },
  "usti-nad-labem-region": { voll: "the region of Ústí nad Labem", bare: "Ústí nad Labem" },
  vysocina: { voll: "the Vysočina Region", bare: "Vysočina" },
  zlin: { voll: "the region of Zlín", bare: "Zlín" },
};

/** Fuer den Waechter: 13 Regionen + Prag = 14, so viele wie gemessen. */
export const CZ_ADMIN_COUNT = Object.keys(CZ_REGIONEN).length + 1;

function tschechien(regionSlug: string | undefined): Admin | undefined {
  if (!regionSlug) return undefined;
  const slug = regionSlug.toLowerCase();
  // Prag ist keine Region. Die Stadt selbst schweigt ueber die Tautologie-Pruefung.
  if (slug === "prague") return { where: "Prague", bare: "Prague" };
  const r = CZ_REGIONEN[slug];
  return r ? { where: r.voll, bare: r.bare } : undefined;
}

/**
 * KARIBIK UND MITTELAMERIKA: Kuba, Guatemala, Honduras, Dominikanische Republik.
 *
 * Gemessen am 13.10.2026, alle vier treffen die amtliche Zahl:
 *
 *     CU   1.314 Ortszeilen   16 Slugs   15 Provinzen + Isla de la Juventud
 *     DO     722 Ortszeilen   32 Slugs   31 Provinzen + Distrito Nacional
 *     HN     653 Ortszeilen   18 Slugs   18 Departements
 *     GT     235 Ortszeilen   22 Slugs   22 Departements
 *
 * ALLE 88 NAMEN SIND AM GEZEICHNETEN TEXT GELESEN, keiner abgeleitet. 60 Einheiten haben einen
 * indexierbaren Regions-Hub; die uebrigen 28 Hubs sind nur `noindex`, die Seite gibt es trotzdem,
 * und ihre H1 nennt den Namen genauso. Der Speicher fuehrt die vollen spanischen Diakritika —
 * Ciego de Ávila, Camagüey, Sancti Spíritus, Sacatepéquez, Totonicapán, Francisco Morazán,
 * Intibucá, San Pedro de Macorís, Monseñor Nouel, María Trinidad Sánchez —, und die Slugs werfen
 * sie alle ab. Nachlesen war hier also keine Formalie, sondern die ganze Arbeit.
 *
 * DREI NAMEN TRAGEN IHRE EBENE NICHT, und einer ist falsch:
 *   • `isla-de-la-juventud` ist keine Provinz, sondern Kubas Sondergemeinde.
 *   • `bay-islands` ist ein Plural und traegt seinen Artikel selbst („the Bay Islands
 *     department“), wie die Northwest Territories in Kanada.
 *   • `nacional` heisst im Speicher nur „Nacional“ — das ist kein Name, sondern ein Adjektiv.
 *     Gedruckt wird „the Distrito Nacional“. Die Stadt Santo Domingo liegt darin (und NICHT in
 *     der gleichnamigen Provinz), bekommt also eine Auskunft und keine Tautologie.
 *   • `suchitepeque` ist im Speicher BESCHNITTEN; das Departement heisst Suchitepéquez. Hier
 *     drucke ich die richtige Schreibung — dieselbe begruendete Ausnahme wie „Vysočina“ in
 *     Tschechien, und aus demselben Grund: eine Seite soll einen falschen Namen nicht an einer
 *     zweiten Stelle wiederholen.
 *
 * DAS LAND STEHT UEBERALL DABEI („the Cuban province of“, „the Guatemalan department of“), weil
 * sich die Namen zwischen diesen vier Laendern wiederholen — Santa Rosa, La Paz, Santiago, El
 * Progreso. Die eine Ausnahme ist Guatemalas Departement Guatemala: „the Guatemalan department of
 * Guatemala“ waere zirkulaer, dort steht „the Guatemala Department“.
 */
const CU_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  artemisa: { voll: "the Cuban province of Artemisa", bare: "Artemisa" },
  camaguey: { voll: "the Cuban province of Camagüey", bare: "Camagüey" },
  "ciego-de-avila-province": { voll: "the Cuban province of Ciego de Ávila", bare: "Ciego de Ávila" },
  "cienfuegos-province": { voll: "the Cuban province of Cienfuegos", bare: "Cienfuegos" },
  "granma-province": { voll: "the Cuban province of Granma", bare: "Granma" },
  "guantanamo-province": { voll: "the Cuban province of Guantánamo", bare: "Guantánamo" },
  havana: { voll: "the Cuban province of Havana", bare: "Havana" },
  "holguin-province": { voll: "the Cuban province of Holguín", bare: "Holguín" },
  "isla-de-la-juventud": { voll: "the special municipality of Isla de la Juventud", bare: "Isla de la Juventud" },
  "las-tunas-province": { voll: "the Cuban province of Las Tunas", bare: "Las Tunas" },
  "matanzas-province": { voll: "the Cuban province of Matanzas", bare: "Matanzas" },
  mayabeque: { voll: "the Cuban province of Mayabeque", bare: "Mayabeque" },
  "pinar-del-rio": { voll: "the Cuban province of Pinar del Río", bare: "Pinar del Río" },
  "sancti-spiritus-province": { voll: "the Cuban province of Sancti Spíritus", bare: "Sancti Spíritus" },
  "santiago-de-cuba-province": { voll: "the Cuban province of Santiago de Cuba", bare: "Santiago de Cuba" },
  "villa-clara-province": { voll: "the Cuban province of Villa Clara", bare: "Villa Clara" },
};

const GT_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "alta-verapaz": { voll: "the Guatemalan department of Alta Verapaz", bare: "Alta Verapaz" },
  "baja-verapaz": { voll: "the Guatemalan department of Baja Verapaz", bare: "Baja Verapaz" },
  chimaltenango: { voll: "the Guatemalan department of Chimaltenango", bare: "Chimaltenango" },
  chiquimula: { voll: "the Guatemalan department of Chiquimula", bare: "Chiquimula" },
  "el-progreso": { voll: "the Guatemalan department of El Progreso", bare: "El Progreso" },
  escuintla: { voll: "the Guatemalan department of Escuintla", bare: "Escuintla" },
  guatemala: { voll: "the Guatemala Department", bare: "Guatemala Department" },
  huehuetenango: { voll: "the Guatemalan department of Huehuetenango", bare: "Huehuetenango" },
  "izabal-department": { voll: "the Guatemalan department of Izabal", bare: "Izabal" },
  jalapa: { voll: "the Guatemalan department of Jalapa", bare: "Jalapa" },
  jutiapa: { voll: "the Guatemalan department of Jutiapa", bare: "Jutiapa" },
  peten: { voll: "the Guatemalan department of Petén", bare: "Petén" },
  quetzaltenango: { voll: "the Guatemalan department of Quetzaltenango", bare: "Quetzaltenango" },
  quiche: { voll: "the Guatemalan department of Quiché", bare: "Quiché" },
  retalhuleu: { voll: "the Guatemalan department of Retalhuleu", bare: "Retalhuleu" },
  sacatepequez: { voll: "the Guatemalan department of Sacatepéquez", bare: "Sacatepéquez" },
  "san-marcos": { voll: "the Guatemalan department of San Marcos", bare: "San Marcos" },
  "santa-rosa-department": { voll: "the Guatemalan department of Santa Rosa", bare: "Santa Rosa" },
  solola: { voll: "the Guatemalan department of Sololá", bare: "Sololá" },
  suchitepeque: { voll: "the Guatemalan department of Suchitepéquez", bare: "Suchitepéquez" },
  totonicapan: { voll: "the Guatemalan department of Totonicapán", bare: "Totonicapán" },
  zacapa: { voll: "the Guatemalan department of Zacapa", bare: "Zacapa" },
};

const HN_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "atlantida-department": { voll: "the Honduran department of Atlántida", bare: "Atlántida" },
  "bay-islands": { voll: "the Bay Islands department", bare: "Bay Islands" },
  "choluteca-department": { voll: "the Honduran department of Choluteca", bare: "Choluteca" },
  "colon-department": { voll: "the Honduran department of Colón", bare: "Colón" },
  "comayagua-department": { voll: "the Honduran department of Comayagua", bare: "Comayagua" },
  "copan-department": { voll: "the Honduran department of Copán", bare: "Copán" },
  "cortes-department": { voll: "the Honduran department of Cortés", bare: "Cortés" },
  "el-paraiso-department": { voll: "the Honduran department of El Paraíso", bare: "El Paraíso" },
  "francisco-morazan-department": { voll: "the Honduran department of Francisco Morazán", bare: "Francisco Morazán" },
  "gracias-a-dios-department": { voll: "the Honduran department of Gracias a Dios", bare: "Gracias a Dios" },
  "intibuca-department": { voll: "the Honduran department of Intibucá", bare: "Intibucá" },
  "la-paz-department": { voll: "the Honduran department of La Paz", bare: "La Paz" },
  "lempira-department": { voll: "the Honduran department of Lempira", bare: "Lempira" },
  "ocotepeque-department": { voll: "the Honduran department of Ocotepeque", bare: "Ocotepeque" },
  "olancho-department": { voll: "the Honduran department of Olancho", bare: "Olancho" },
  "santa-barbara-department": { voll: "the Honduran department of Santa Bárbara", bare: "Santa Bárbara" },
  "valle-department": { voll: "the Honduran department of Valle", bare: "Valle" },
  "yoro-department": { voll: "the Honduran department of Yoro", bare: "Yoro" },
};

const DO_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "azua-province": { voll: "the Dominican province of Azua", bare: "Azua" },
  "baoruco-province": { voll: "the Dominican province of Baoruco", bare: "Baoruco" },
  "barahona-province": { voll: "the Dominican province of Barahona", bare: "Barahona" },
  dajabon: { voll: "the Dominican province of Dajabón", bare: "Dajabón" },
  "duarte-province": { voll: "the Dominican province of Duarte", bare: "Duarte" },
  "el-seibo": { voll: "the Dominican province of El Seíbo", bare: "El Seíbo" },
  "elias-pina": { voll: "the Dominican province of Elías Piña", bare: "Elías Piña" },
  "espaillat-province": { voll: "the Dominican province of Espaillat", bare: "Espaillat" },
  "hato-mayor-province": { voll: "the Dominican province of Hato Mayor", bare: "Hato Mayor" },
  "hermanas-mirabal": { voll: "the Dominican province of Hermanas Mirabal", bare: "Hermanas Mirabal" },
  independencia: { voll: "the Dominican province of Independencia", bare: "Independencia" },
  "la-altagracia-province": { voll: "the Dominican province of La Altagracia", bare: "La Altagracia" },
  "la-romana": { voll: "the Dominican province of La Romana", bare: "La Romana" },
  "la-vega": { voll: "the Dominican province of La Vega", bare: "La Vega" },
  "maria-trinidad-sanchez": { voll: "the Dominican province of María Trinidad Sánchez", bare: "María Trinidad Sánchez" },
  "monsenor-nouel": { voll: "the Dominican province of Monseñor Nouel", bare: "Monseñor Nouel" },
  "monte-cristi-province": { voll: "the Dominican province of Monte Cristi", bare: "Monte Cristi" },
  "monte-plata-province": { voll: "the Dominican province of Monte Plata", bare: "Monte Plata" },
  nacional: { voll: "the Distrito Nacional", bare: "Distrito Nacional" },
  "pedernales-province": { voll: "the Dominican province of Pedernales", bare: "Pedernales" },
  peravia: { voll: "the Dominican province of Peravia", bare: "Peravia" },
  "puerto-plata": { voll: "the Dominican province of Puerto Plata", bare: "Puerto Plata" },
  samana: { voll: "the Dominican province of Samaná", bare: "Samaná" },
  "san-cristobal": { voll: "the Dominican province of San Cristóbal", bare: "San Cristóbal" },
  "san-jose-de-ocoa": { voll: "the Dominican province of San José de Ocoa", bare: "San José de Ocoa" },
  "san-juan-province": { voll: "the Dominican province of San Juan", bare: "San Juan" },
  "san-pedro-de-macoris": { voll: "the Dominican province of San Pedro de Macorís", bare: "San Pedro de Macorís" },
  "sanchez-ramirez": { voll: "the Dominican province of Sánchez Ramírez", bare: "Sánchez Ramírez" },
  "santiago-province": { voll: "the Dominican province of Santiago", bare: "Santiago" },
  "santiago-rodriguez": { voll: "the Dominican province of Santiago Rodríguez", bare: "Santiago Rodríguez" },
  "santo-domingo-province": { voll: "the Dominican province of Santo Domingo", bare: "Santo Domingo" },
  "valverde-province": { voll: "the Dominican province of Valverde", bare: "Valverde" },
};


// ── ITERATION 21 (13.10.2026): die letzten Korpuslaender ohne Verwaltungszweig ──────────
//
// AEGYPTEN, LIBYEN, DIE SCHWEIZ, OESTERREICH, MAURETANIEN, AUSTRALIEN, FINNLAND — und
// die WESTSAHARA, die KEINEN Zweig bekommt, weil der Speicher dort keine Ebene fuehrt.

/**
 * AEGYPTEN: 27 Gouvernorate — und der Korpus deckt nur die grossen Orte.
 *
 * Gemessen am 13.10.2026: **1.986 Ortszeilen, 27 admin1-Slugs** (dazu sieben Zeilen ohne Region)
 * — genau Aegyptens Zahl. `nafrica-en-city-copy` fuehrt 286 Orte, das Sitemap aber mehr: fuer die
 * Differenz gab es bisher keinen Rueckfall.
 *
 * Elf Gouvernorate heissen wie ihre Hauptstadt (Kairo, Alexandria, Luxor, Sues, Port Said,
 * Damiette, Gizeh, Minya, Assuan, Asyut, Sohag). Dort schweigt die Zeile ueber die
 * Tautologie-Pruefung, und das ist richtig: „Cairo lies in the Cairo Governorate" sagt nichts.
 * Die 226 Orte im Gouvernorat Alexandria, die NICHT Alexandria heissen, bekommen die Auskunft.
 */
const EG_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  alexandria: { voll: "the Alexandria Governorate", bare: "Alexandria" },
  aswan: { voll: "the Aswan Governorate", bare: "Aswan" },
  asyut: { voll: "the Asyut Governorate", bare: "Assiut" },
  beheira: { voll: "the Beheira Governorate", bare: "Beheira" },
  sohag: { voll: "the Sohag Governorate", bare: "Sohag" },
  matruh: { voll: "the Matruh Governorate", bare: "Marsá Maţrūḩ" },
  qena: { voll: "the Qena Governorate", bare: "Qena" },
  sharqia: { voll: "the Sharqia Governorate", bare: "Sharqia" },
  ismailia: { voll: "the Ismailia Governorate", bare: "Ismailia" },
  "red-sea": { voll: "the Red Sea Governorate", bare: "Red Sea" },
  "new-valley": { voll: "the New Valley Governorate", bare: "New Valley" },
  faiyum: { voll: "the Faiyum Governorate", bare: "Al Fayyum" },
  "north-sinai": { voll: "the North Sinai Governorate", bare: "North Sinai" },
  dakahlia: { voll: "the Dakahlia Governorate", bare: "Dakahlia" },
  "beni-suweif": { voll: "the Beni Suweif Governorate", bare: "Banī Suwayf" },
  "port-said": { voll: "the Port Said Governorate", bare: "Port Said" },
  luxor: { voll: "the Luxor Governorate", bare: "Luxor" },
  gharbia: { voll: "the Gharbia Governorate", bare: "Gharbia" },
  suez: { voll: "the Suez Governorate", bare: "Suez" },
  giza: { voll: "the Giza Governorate", bare: "Giza" },
  "kafr-el-sheikh": { voll: "the Kafr el-Sheikh Governorate", bare: "Kafr ash Shaykh" },
  "south-sinai": { voll: "the South Sinai Governorate", bare: "South Sinai" },
  minya: { voll: "the Minya Governorate", bare: "Minya" },
  qalyubia: { voll: "the Qalyubia Governorate", bare: "Qalyubia" },
  monufia: { voll: "the Monufia Governorate", bare: "Monufia" },
  cairo: { voll: "the Cairo Governorate", bare: "Cairo" },
  damietta: { voll: "the Damietta Governorate", bare: "Damietta" },
};

/**
 * LIBYEN: 22 Distrikte (schaʿbiyat).
 *
 * Gemessen: **746 Ortszeilen, 22 admin1-Slugs** (dazu 30 ohne Region) — genau die Zahl der
 * Neugliederung von 2007. Eine aeltere Liste haette hier 32 oder 25 Einheiten gefuehrt.
 *
 * Der Speicher wirft das Ebenenwort ab und traegt die Namen in gemischter Umschrift. Gedruckt
 * wird, was die Seite fuehrt — es sind NAMEN, keine Zeichenfehler.
 */
const LY_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "al-butnan": { voll: "the district of Al Butnan", bare: "Al Butnan" },
  "al-jabal-al-akhdar": { voll: "the district of Al Jabal al Akhdar", bare: "Al Jabal al Akhdar" },
  "al-jafarah": { voll: "the district of Al Jafarah", bare: "Al Jafarah" },
  "al-jufrah": { voll: "the district of Al Jufrah", bare: "Al Jufrah" },
  "al-kufrah": { voll: "the district of Al Kufrah", bare: "Al Kufrah" },
  "al-marj": { voll: "the district of Al Marj", bare: "Al Marj" },
  "al-marqab": { voll: "the district of Al Marqab", bare: "Al Marqab" },
  "al-wahat": { voll: "the district of Al Wahat", bare: "Al Wahat" },
  "an-nuqat-al-khams": { voll: "the district of An Nuqat al Khams", bare: "An Nuqat al Khams" },
  "az-zawiyah": { voll: "the district of Zawiya", bare: "Az Zāwīyah" },
  banghazi: { voll: "the district of Benghazi", bare: "Benghazi" },
  darnah: { voll: "the district of Darnah", bare: "Darnah" },
  ghat: { voll: "the district of Ghat", bare: "Ghat" },
  "jabal-al-gharbi": { voll: "the district of Jabal al Gharbi", bare: "Jabal al Gharbi" },
  misratah: { voll: "the district of Misrata", bare: "Misratah" },
  "murzuq-district": { voll: "the district of Murzuq", bare: "Murzuk" },
  nalut: { voll: "the district of Nālūt", bare: "Nālūt" },
  "sabha-district": { voll: "the district of Sabha", bare: "Sabha" },
  surt: { voll: "the district of Surt", bare: "Sirte" },
  tripoli: { voll: "the district of Tripoli", bare: "Tripoli" },
  "wadi-al-hayat": { voll: "the district of Wadi al Hayat", bare: "Wadi al Hayat" },
  "wadi-ash-shati": { voll: "the district of Wadi ash Shati'", bare: "Wadi ash Shati'" },
};

/**
 * DIE SCHWEIZ: 26 Kantone — hier liegt die Zeile UNTER einem zweisprachigen Korpus.
 *
 * Gemessen: **976 Ortszeilen, 26 admin1-Slugs** (dazu 74 ohne Region) — genau die Zahl der
 * Kantone. `ch-city-copy` fuehrt 35 Orte, das Sitemap 44: die Differenz steht ohne Absatz da.
 *
 * Der Kanton ist in der Schweiz eine echte Auskunft und kein Beiwerk — die Sprachgrenze laeuft
 * entlang der Kantonsgrenzen, und die Kantonsabkuerzung ist Teil der Alltagssprache (gemessen im
 * Keyword-Modell vom 08.10.). Darum traegt die Zeile das Ebenenwort: „the canton of Thurgau".
 *
 * Basel-Stadt und Basel-Landschaft stehen GETRENNT im Speicher, Appenzell ebenso — beide Paare
 * sind eigene Kantone und keine Dubletten.
 */
const CH_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  aargau: { voll: "the canton of Aargau", bare: "Aargau" },
  "appenzell-ausserrhoden": { voll: "the canton of Appenzell Ausserrhoden", bare: "Appenzell Ausserrhoden" },
  "appenzell-innerrhoden": { voll: "the canton of Appenzell Innerrhoden", bare: "Appenzell Innerrhoden" },
  "basel-city": { voll: "the canton of Basel-City", bare: "Basel" },
  "basel-landschaft": { voll: "the canton of Basel-Landschaft", bare: "Basel-Landschaft" },
  bern: { voll: "the canton of Bern", bare: "Bern" },
  fribourg: { voll: "the canton of Fribourg", bare: "Fribourg" },
  geneva: { voll: "the canton of Geneva", bare: "Geneva" },
  glarus: { voll: "the canton of Glarus", bare: "Glarus" },
  grisons: { voll: "the canton of Grisons", bare: "Grisons" },
  jura: { voll: "the canton of Jura", bare: "Jura" },
  lucerne: { voll: "the canton of Lucerne", bare: "Luzern" },
  neuchatel: { voll: "the canton of Neuchâtel", bare: "Neuchâtel" },
  nidwalden: { voll: "the canton of Nidwalden", bare: "Nidwalden" },
  obwalden: { voll: "the canton of Obwalden", bare: "Obwalden" },
  "saint-gallen": { voll: "the canton of St. Gallen", bare: "Sankt Gallen" },
  schaffhausen: { voll: "the canton of Schaffhausen", bare: "Schaffhausen" },
  schwyz: { voll: "the canton of Schwyz", bare: "Schwyz" },
  solothurn: { voll: "the canton of Solothurn", bare: "Solothurn" },
  thurgau: { voll: "the canton of Thurgau", bare: "Thurgau" },
  ticino: { voll: "the canton of Ticino", bare: "Ticino" },
  uri: { voll: "the canton of Uri", bare: "Uri" },
  valais: { voll: "the canton of Valais", bare: "Valais" },
  vaud: { voll: "the canton of Vaud", bare: "Vaud" },
  zug: { voll: "the canton of Zug", bare: "Zug" },
  zurich: { voll: "the canton of Zurich", bare: "Zurich" },
};

/**
 * OESTERREICH: 9 Bundeslaender.
 *
 * Gemessen: **1.997 Ortszeilen, 9 admin1-Slugs** (dazu 113 ohne Region) — genau die Zahl.
 * `at-city-copy` fuehrt 81 Orte, das Sitemap 44 Stadt-URLs; die Luecke sind die
 * Bezirkshauptstaedte, die der Korpus nicht erreicht hat (Befund vom 09.10.).
 *
 * Zwei Slugs tragen das Ebenenwort schon IM Namen: `state-of-salzburg` und `state-of-vienna`,
 * weil Stadt und Land gleich heissen. Die Zeile nennt darum nur „Salzburg" bzw. „Vienna" und
 * setzt das Ebenenwort selbst davor; die STAEDTE Salzburg und Wien schweigen ueber die
 * Tautologie-Pruefung.
 */
const AT_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  burgenland: { voll: "the state of Burgenland", bare: "Burgenland" },
  carinthia: { voll: "the state of Carinthia", bare: "Carinthia" },
  "lower-austria": { voll: "the state of Lower Austria", bare: "Lower Austria" },
  "state-of-salzburg": { voll: "the state of Salzburg", bare: "Salzburg" },
  "state-of-vienna": { voll: "the state of Vienna", bare: "Vienna" },
  styria: { voll: "the state of Styria", bare: "Styria" },
  tyrol: { voll: "the state of Tyrol", bare: "Tyrol" },
  "upper-austria": { voll: "the state of Upper Austria", bare: "Upper Austria" },
  vorarlberg: { voll: "the state of Vorarlberg", bare: "Vorarlberg" },
};

/**
 * MAURETANIEN: 15 Regionen (wilayas) — und meine Annahme war 13.
 *
 * Gemessen: **489 Ortszeilen, 15 admin1-Slugs** (dazu neun ohne Region, darunter Nouakchott
 * selbst). **Dreizehn** waere die Zahl VOR 2014 gewesen; seither ist Nouakchott in drei Regionen
 * geteilt, und der Speicher fuehrt alle drei (`nouakchott-north`, `-west`, `-south`). Haette ich
 * eine Liste abgeschrieben statt zu messen, waeren zwei Einheiten stumm geblieben.
 */
const MR_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  adrar: { voll: "the Adrar region", bare: "Adrar" },
  assaba: { voll: "the Assaba region", bare: "Assaba" },
  brakna: { voll: "the Brakna region", bare: "Brakna" },
  "dakhlet-nouadhibou": { voll: "the Dakhlet Nouadhibou region", bare: "Dakhlet Nouadhibou" },
  gorgol: { voll: "the Gorgol region", bare: "Gorgol" },
  guidimaka: { voll: "the Guidimaka region", bare: "Guidimaka" },
  "hodh-ech-chargi": { voll: "the Hodh Ech Chargi region", bare: "Hodh Ech Chargi" },
  "hodh-el-gharbi": { voll: "the Hodh El Gharbi region", bare: "Hodh El Gharbi" },
  inchiri: { voll: "the Inchiri region", bare: "Inchiri" },
  "nouakchott-north": { voll: "the Nouakchott North region", bare: "Nouakchott North" },
  "nouakchott-south": { voll: "the Nouakchott South region", bare: "Nouakchott South" },
  "nouakchott-west": { voll: "the Nouakchott West region", bare: "Nouakchott West" },
  tagant: { voll: "the Tagant region", bare: "Tagant" },
  "tiris-zemmour": { voll: "the Tiris Zemmour region", bare: "Tiris Zemmour" },
  trarza: { voll: "the Trarza region", bare: "Trarza" },
};

/**
 * AUSTRALIEN: sechs Staaten und zwei Territorien — und die Ebene steht NICHT fuer alle gleich.
 *
 * Gemessen: **5.851 Ortszeilen, 8 admin1-Slugs** — genau die Zahl. Nachgemessen mit Schritt 1°
 * ueber dem dichten Suedosten, weil das grobe Raster am `cap` log: es zaehlte fuer New South Wales
 * **1.046** statt 4.651 Orte und fuer das Hauptstadtterritorium **4** statt 122. Keine Einheit
 * fiel heraus — aber nur, weil Australien bloss acht hat.
 *
 * Das Jervis-Bay-Territorium ist KEIN neunter Slug: seine Zeilen (darunter „Wreck Bay Aboriginal
 * Land") tragen gar keine Region.
 *
 * „the state of Queensland", aber „the Northern Territory" und „the Australian Capital
 * Territory": die beiden Territorien tragen ihre Ebene schon im Namen, und ein „the state of
 * Northern Territory" waere sachlich falsch.
 */
const AU_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "new-south-wales": { voll: "the state of New South Wales", bare: "New South Wales" },
  queensland: { voll: "the state of Queensland", bare: "Queensland" },
  "south-australia": { voll: "the state of South Australia", bare: "South Australia" },
  tasmania: { voll: "the state of Tasmania", bare: "Tasmania" },
  victoria: { voll: "the state of Victoria", bare: "Victoria" },
  "western-australia": { voll: "the state of Western Australia", bare: "Western Australia" },
  "australian-capital-territory": { voll: "the Australian Capital Territory", bare: "Australian Capital Territory" },
  "northern-territory": { voll: "the Northern Territory", bare: "Northern Territory" },
};

/**
 * FINNLAND: 18 Landschaften — die 19. ist Åland und traegt einen eigenen Laendercode.
 *
 * Gemessen: **3.532 Ortszeilen, 18 admin1-Slugs** (dazu eine Zeile ohne Region). Finnland hat 19
 * Maakunnat; Åland (AX) ist in GeoNames ein eigenes Land und faellt darum heraus. 18 ist hier
 * also die vollstaendige Menge und nicht eine fehlende Einheit.
 *
 * EIN ZEICHENFEHLER: `paijat-hame` druckt „Paijat-Hame" OHNE Umlaute, die Schwesterzeile
 * `kanta-hame` aber „Kanta-Häme" MIT. Derselbe Speicher kann die Umlaute also — damit ist das
 * kein anderer Name, sondern eine falsche Schreibung wie „Vysočina" oder „Tharaka - Nithi", und
 * sie wird berichtigt: **Päijät-Häme**.
 */
const FI_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "central-finland": { voll: "the region of Central Finland", bare: "Central Finland" },
  "central-ostrobothnia": { voll: "the region of Central Ostrobothnia", bare: "Central Ostrobothnia" },
  kainuu: { voll: "the region of Kainuu", bare: "Kainuu" },
  "kanta-hame": { voll: "the region of Kanta-Häme", bare: "Kanta-Häme" },
  kymenlaakso: { voll: "the region of Kymenlaakso", bare: "Kymenlaakso" },
  lapland: { voll: "the region of Lapland", bare: "Lapland" },
  "north-karelia": { voll: "the region of North Karelia", bare: "North Karelia" },
  "north-ostrobothnia": { voll: "the region of North Ostrobothnia", bare: "North Ostrobothnia" },
  "north-savo": { voll: "the region of North Savo", bare: "North Savo" },
  ostrobothnia: { voll: "the region of Ostrobothnia", bare: "Ostrobothnia" },
  "paijat-hame": { voll: "the region of Päijät-Häme", bare: "Päijät-Häme" },
  pirkanmaa: { voll: "the region of Pirkanmaa", bare: "Pirkanmaa" },
  satakunta: { voll: "the region of Satakunta", bare: "Satakunta" },
  "south-karelia": { voll: "the region of South Karelia", bare: "South Karelia" },
  "south-ostrobothnia": { voll: "the region of South Ostrobothnia", bare: "South Ostrobothnia" },
  "south-savo": { voll: "the region of South Savo", bare: "South Savo" },
  "southwest-finland": { voll: "the region of Southwest Finland", bare: "Southwest Finland" },
  uusimaa: { voll: "the region of Uusimaa", bare: "Uusimaa" },
};

// WESTSAHARA: KEINE Zeile — und das ist der Befund.
//
// Gemessen: **46 Ortszeilen, NULL admin1-Slugs.** Jede Zeile traegt „(ohne)", auch Laayoune.
// Diese Schicht kann dort nichts sagen, weil der Speicher keine Verwaltungsebene fuehrt. Ein
// erfundenes „the Laâyoune-Sakia El Hamra region" waere genau das, was diese Reihe nicht tut.
// Die vier Sitemap-Seiten bleiben auf dem Korpus angewiesen.

export const EG_ADMIN_COUNT = Object.keys(EG_EINHEITEN).length;
export const LY_ADMIN_COUNT = Object.keys(LY_EINHEITEN).length;
export const CH_ADMIN_COUNT = Object.keys(CH_EINHEITEN).length;
export const AT_ADMIN_COUNT = Object.keys(AT_EINHEITEN).length;
export const MR_ADMIN_COUNT = Object.keys(MR_EINHEITEN).length;
export const AU_ADMIN_COUNT = Object.keys(AU_EINHEITEN).length;
export const FI_ADMIN_COUNT = Object.keys(FI_EINHEITEN).length;

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const CU_ADMIN_COUNT = Object.keys(CU_EINHEITEN).length;
export const GT_ADMIN_COUNT = Object.keys(GT_EINHEITEN).length;
export const HN_ADMIN_COUNT = Object.keys(HN_EINHEITEN).length;
export const DO_ADMIN_COUNT = Object.keys(DO_EINHEITEN).length;

/** Eine Nachschlagefunktion fuer alle vier — die Tabellen tragen den ganzen Satzteil schon. */
function ausTabelle(
  tabelle: Readonly<Record<string, { voll: string; bare: string }>>,
  regionSlug: string | undefined,
): Admin | undefined {
  if (!regionSlug) return undefined;
  const e = tabelle[regionSlug.toLowerCase()];
  return e ? { where: e.voll, bare: e.bare } : undefined;
}

/**
 * SUEDAMERIKA: Kolumbien, Argentinien, Venezuela, Chile.
 *
 * Gemessen am 13.10.2026, alle vier treffen die amtliche Zahl:
 *
 *     CO   1.454 Ortszeilen   33 Einheiten   32 Departements + Bogotá D.C.
 *     VE   1.183 Ortszeilen   25 Einheiten   23 Staaten + Hauptstadtdistrikt + Dependencias
 *     AR   1.801 Ortszeilen   24 Einheiten   23 Provinzen + Stadt Buenos Aires
 *     CL     ?   Ortszeilen   16 Einheiten   16 Regionen
 *
 * DIE KACHELGRENZE HAT KOLUMBIEN ZUERST VERSTUEMMELT. Mit `-80` als Westgrenze kamen 32 Slugs
 * heraus, und 32 sah nach „32 Departements“ richtig aus — in Wahrheit fehlte
 * `san-andres-y-providencia`, weil die Inselgruppe bei 81,7° West liegt. Erst `-82` liefert 33.
 * Eine Kachelmessung ist nur so vollstaendig wie ihr Rahmen; bei Inselgruppen also weit setzen.
 *
 * ALLE 98 NAMEN SIND AM GEZEICHNETEN TEXT GELESEN — und das hat drei Dinge gefunden, die man
 * nicht raten kann:
 *
 * 1. DREI KOLUMBIANISCHE HUB-ADRESSEN SIND STADTSEITEN. `/weather/colombia/narino` loest nicht
 *    das Departement Nariño auf, sondern eine gleichnamige Gemeinde in Antioquia — die Seite
 *    verraet es durch ihren Zusatz „(Antioquia)“. Dasselbe bei `bolivar` („(Santander)“) und
 *    `cordoba` („(Bolívar)“). Der Klammerzusatz ist die Unterscheidung der SEITE und gehoert
 *    nicht zum Namen; was davor steht, ist dasselbe Wort und traegt die richtige Akzentuierung.
 *    Bei `amazonas-department` ist der Zusatz „(Colombia)“ dagegen die eigene Unterscheidung des
 *    Hubs — es IST der Hub, er steht im Sitemap.
 *
 * 2. SECHS NAMEN SIND IM SPEICHER UNAKZENTUIERT: „Entre Rios“, „Tucuman“, „Biobio“,
 *    „Araucania“, „San Andres y Providencia“, „Bogota D.C.“. Hier wird die richtige Schreibung
 *    gedruckt — dieselbe Regel wie bei „Vysočina“ und „Suchitepéquez“: reine Zeichenfehler
 *    werden berichtigt, NAMEN werden nicht geaendert.
 *
 * 3. UND GENAU DARUM BLEIBT VENEZUELAS `vargas` „Vargas“, obwohl der Staat 2019 in La Guaira
 *    umbenannt wurde, und `distrito-federal` bleibt „the Federal District“. Das sind keine
 *    Zeichenfehler, sondern andere Namen; sie zu ersetzen hiesse, dass Fliesstext und Breadcrumb
 *    derselben Seite zwei verschiedene Namen tragen. Die veralteten Namen sind ein Befund an den
 *    DATEN und gehoeren dorthin, nicht in diese Schicht.
 *
 * Argentinien hat denselben Doppelnamen wie Mexiko: `buenos-aires` ist die PROVINZ,
 * `buenos-aires-fd` die Stadt. Die Stadt bekommt ihren amtlichen Namen ausgeschrieben, weil
 * „Buenos Aires F.D.“ im Fliesstext nichts erklaert.
 *
 * Chile traegt sein Ebenenwort hinten („the Maule Region“), wie es dort ueblich ist.
 */
const CO_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "amazonas-department": { voll: "the Colombian department of Amazonas", bare: "Amazonas" },
  antioquia: { voll: "the Colombian department of Antioquia", bare: "Antioquia" },
  "arauca-department": { voll: "the Colombian department of Arauca", bare: "Arauca" },
  atlantico: { voll: "the Colombian department of Atlántico", bare: "Atlántico" },
  "bogota-dc": { voll: "Bogotá D.C.", bare: "Bogotá" },
  bolivar: { voll: "the Colombian department of Bolívar", bare: "Bolívar" },
  boyaca: { voll: "the Colombian department of Boyacá", bare: "Boyacá" },
  "caldas-department": { voll: "the Colombian department of Caldas", bare: "Caldas" },
  caqueta: { voll: "the Colombian department of Caquetá", bare: "Caquetá" },
  "casanare-department": { voll: "the Colombian department of Casanare", bare: "Casanare" },
  "cauca-department": { voll: "the Colombian department of Cauca", bare: "Cauca" },
  "cesar-department": { voll: "the Colombian department of Cesar", bare: "Cesar" },
  choco: { voll: "the Colombian department of Chocó", bare: "Chocó" },
  cordoba: { voll: "the Colombian department of Córdoba", bare: "Córdoba" },
  cundinamarca: { voll: "the Colombian department of Cundinamarca", bare: "Cundinamarca" },
  "guainia-department": { voll: "the Colombian department of Guainía", bare: "Guainía" },
  "guaviare-department": { voll: "the Colombian department of Guaviare", bare: "Guaviare" },
  "huila-department": { voll: "the Colombian department of Huila", bare: "Huila" },
  "la-guajira-department": { voll: "the Colombian department of La Guajira", bare: "La Guajira" },
  "magdalena-department": { voll: "the Colombian department of Magdalena", bare: "Magdalena" },
  "meta-department": { voll: "the Colombian department of Meta", bare: "Meta" },
  narino: { voll: "the Colombian department of Nariño", bare: "Nariño" },
  "norte-de-santander-department": { voll: "the Colombian department of Norte de Santander", bare: "Norte de Santander" },
  "putumayo-department": { voll: "the Colombian department of Putumayo", bare: "Putumayo" },
  "quindio-department": { voll: "the Colombian department of Quindío", bare: "Quindío" },
  "risaralda-department": { voll: "the Colombian department of Risaralda", bare: "Risaralda" },
  "san-andres-y-providencia": { voll: "the Colombian department of San Andrés y Providencia", bare: "San Andrés y Providencia" },
  "santander-department": { voll: "the Colombian department of Santander", bare: "Santander" },
  "sucre-department": { voll: "the Colombian department of Sucre", bare: "Sucre" },
  "tolima-department": { voll: "the Colombian department of Tolima", bare: "Tolima" },
  "valle-del-cauca-department": { voll: "the Colombian department of Valle del Cauca", bare: "Valle del Cauca" },
  vaupes: { voll: "the Colombian department of Vaupés", bare: "Vaupés" },
  "vichada-department": { voll: "the Colombian department of Vichada", bare: "Vichada" },
};

const AR_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "buenos-aires": { voll: "the Argentine province of Buenos Aires", bare: "Buenos Aires" },
  "buenos-aires-fd": { voll: "the Autonomous City of Buenos Aires", bare: "Buenos Aires F.D." },
  catamarca: { voll: "the Argentine province of Catamarca", bare: "Catamarca" },
  chaco: { voll: "the Argentine province of Chaco", bare: "Chaco" },
  chubut: { voll: "the Argentine province of Chubut", bare: "Chubut" },
  cordoba: { voll: "the Argentine province of Córdoba", bare: "Córdoba" },
  corrientes: { voll: "the Argentine province of Corrientes", bare: "Corrientes" },
  "entre-rios": { voll: "the Argentine province of Entre Ríos", bare: "Entre Ríos" },
  formosa: { voll: "the Argentine province of Formosa", bare: "Formosa" },
  jujuy: { voll: "the Argentine province of Jujuy", bare: "Jujuy" },
  "la-pampa": { voll: "the Argentine province of La Pampa", bare: "La Pampa" },
  "la-rioja": { voll: "the Argentine province of La Rioja", bare: "La Rioja" },
  mendoza: { voll: "the Argentine province of Mendoza", bare: "Mendoza" },
  misiones: { voll: "the Argentine province of Misiones", bare: "Misiones" },
  neuquen: { voll: "the Argentine province of Neuquén", bare: "Neuquén" },
  "rio-negro": { voll: "the Argentine province of Río Negro", bare: "Río Negro" },
  salta: { voll: "the Argentine province of Salta", bare: "Salta" },
  "san-juan": { voll: "the Argentine province of San Juan", bare: "San Juan" },
  "san-luis": { voll: "the Argentine province of San Luis", bare: "San Luis" },
  "santa-cruz": { voll: "the Argentine province of Santa Cruz", bare: "Santa Cruz" },
  "santa-fe": { voll: "the Argentine province of Santa Fe", bare: "Santa Fe" },
  "santiago-del-estero": { voll: "the Argentine province of Santiago del Estero", bare: "Santiago del Estero" },
  "tierra-del-fuego": { voll: "the Argentine province of Tierra del Fuego", bare: "Tierra del Fuego" },
  tucuman: { voll: "the Argentine province of Tucumán", bare: "Tucumán" },
};

const VE_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  amazonas: { voll: "the Venezuelan state of Amazonas", bare: "Amazonas" },
  anzoategui: { voll: "the Venezuelan state of Anzoátegui", bare: "Anzoátegui" },
  apure: { voll: "the Venezuelan state of Apure", bare: "Apure" },
  aragua: { voll: "the Venezuelan state of Aragua", bare: "Aragua" },
  barinas: { voll: "the Venezuelan state of Barinas", bare: "Barinas" },
  bolivar: { voll: "the Venezuelan state of Bolívar", bare: "Bolívar" },
  carabobo: { voll: "the Venezuelan state of Carabobo", bare: "Carabobo" },
  cojedes: { voll: "the Venezuelan state of Cojedes", bare: "Cojedes" },
  "delta-amacuro": { voll: "the Venezuelan state of Delta Amacuro", bare: "Delta Amacuro" },
  "dependencias-federales": { voll: "the Federal Dependencies", bare: "Federal Dependencies" },
  "distrito-federal": { voll: "the Federal District", bare: "Federal District" },
  falcon: { voll: "the Venezuelan state of Falcón", bare: "Falcón" },
  guarico: { voll: "the Venezuelan state of Guárico", bare: "Guárico" },
  lara: { voll: "the Venezuelan state of Lara", bare: "Lara" },
  merida: { voll: "the Venezuelan state of Mérida", bare: "Mérida" },
  miranda: { voll: "the Venezuelan state of Miranda", bare: "Miranda" },
  monagas: { voll: "the Venezuelan state of Monagas", bare: "Monagas" },
  "nueva-esparta": { voll: "the Venezuelan state of Nueva Esparta", bare: "Nueva Esparta" },
  portuguesa: { voll: "the Venezuelan state of Portuguesa", bare: "Portuguesa" },
  sucre: { voll: "the Venezuelan state of Sucre", bare: "Sucre" },
  tachira: { voll: "the Venezuelan state of Táchira", bare: "Táchira" },
  trujillo: { voll: "the Venezuelan state of Trujillo", bare: "Trujillo" },
  vargas: { voll: "the Venezuelan state of Vargas", bare: "Vargas" },
  yaracuy: { voll: "the Venezuelan state of Yaracuy", bare: "Yaracuy" },
  zulia: { voll: "the Venezuelan state of Zulia", bare: "Zulia" },
};

const CL_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  antofagasta: { voll: "the Antofagasta Region", bare: "Antofagasta" },
  araucania: { voll: "the Araucanía Region", bare: "Araucanía" },
  "arica-y-parinacota-region": { voll: "the Arica y Parinacota Region", bare: "Arica y Parinacota" },
  atacama: { voll: "the Atacama Region", bare: "Atacama" },
  aysen: { voll: "the Aysén Region", bare: "Aysén" },
  biobio: { voll: "the Biobío Region", bare: "Biobío" },
  "coquimbo-region": { voll: "the Coquimbo Region", bare: "Coquimbo" },
  "los-lagos-region": { voll: "the Los Lagos Region", bare: "Los Lagos" },
  "los-rios-region": { voll: "the Los Ríos Region", bare: "Los Ríos" },
  "maule-region": { voll: "the Maule Region", bare: "Maule" },
  nuble: { voll: "the Ñuble Region", bare: "Ñuble" },
  "ohiggins-region": { voll: "the O'Higgins Region", bare: "O'Higgins" },
  "region-of-magallanes": { voll: "the Magallanes Region", bare: "Magallanes" },
  "santiago-metropolitan": { voll: "the Santiago Metropolitan Region", bare: "Santiago Metropolitan" },
  tarapaca: { voll: "the Tarapacá Region", bare: "Tarapacá" },
  valparaiso: { voll: "the Valparaíso Region", bare: "Valparaíso" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const CO_ADMIN_COUNT = Object.keys(CO_EINHEITEN).length;
export const AR_ADMIN_COUNT = Object.keys(AR_EINHEITEN).length;
export const VE_ADMIN_COUNT = Object.keys(VE_EINHEITEN).length;
export const CL_ADMIN_COUNT = Object.keys(CL_EINHEITEN).length;

/**
 * OSTEUROPA UND NORDEUROPA: Serbien, Bulgarien, Slowakei, Norwegen, Kroatien, Litauen, Irland.
 *
 * Gemessen am 13.10.2026, alle sieben treffen die amtliche Zahl:
 *
 *     BG   443 Ortszeilen   28 Provinzen (Sofia-Stadt getrennt von Sofia-Provinz)
 *     HR   661 Ortszeilen   21 Einheiten (20 Komitate + Stadt Zagreb)
 *     NO 1.033 Ortszeilen   15 Fylker — die Zahl NACH der Reform von 2024
 *     LT   649 Ortszeilen   10 Kreise
 *     SK   246 Ortszeilen    8 Regionen
 *     IE 1.150 Ortszeilen    4 PROVINZEN (nicht die 26 Grafschaften)
 *     RS   346 Ortszeilen    2 Einheiten (Zentralserbien + Vojvodina)
 *
 * NORWEGEN BESTAETIGT, DASS DIE DATEN FRISCH SIND: 15 ist der Stand nach der Reform von 2024
 * (vorher 11, davor 18). Eine abgeschriebene Liste waere hier doppelt veraltet gewesen.
 *
 * ZWEI ADRESSEN LOESTEN EINE STADT AUF, nicht die Einheit — dasselbe wie bei den drei
 * kolumbianischen Slugs:
 *   • `norway/troms` druckt „Tromsø“, die STADT; die Einheit heisst Troms.
 *   • `ireland/munster` druckt „Münster“ — und das ist KEINE Kollision, sondern ein FEHLER in
 *     den Daten: die Seite IST der Hub (ihr Titel sagt „Munster Weather“, sie steht im
 *     Hub-Sitemap), aber H1 und JSON-LD-Breadcrumb tragen den deutschen Stadtnamen. Das ist
 *     `localizedRegion`, das Verwaltungsnamen durch die Exonymtabelle schiebt — dieselbe Klasse
 *     wie „Vienne“ → „Vienna“ und „Nord“ → „Northern State“, hier zum ersten Mal auf dem
 *     ENGLISCHEN Baum erwischt. Diese Schicht druckt „Munster“; der Hub bleibt ein eigener
 *     Befund.
 *
 * `telsiai` ist im Speicher ohne Hatschek („Telsiai“); richtig ist Telšiai — berichtigt, wie
 * „Vysočina“ und „Suchitepéquez“.
 *
 * DIE DOPPELNAMEN: `croatia/zagreb` ist die STADT Zagreb (eine eigene Einheit), `zagreb-county`
 * das Komitat. Beide drucken im Speicher „Zagreb“, also muss die Ebene sie trennen: „the City of
 * Zagreb“ gegen „Zagreb County“. Dasselbe bei Sofia (Provinz gegen Sofia-Capital).
 *
 * UND EINE EHRLICHE EINSCHRAENKUNG: Serbien hat ZWEI Einheiten fuer 40 Stadtseiten, Irland VIER
 * fuer 24. Mit drei Fassungen sind das 6 bzw. 12 verschiedene Saetze — wenig Abwechslung, aber
 * nicht weniger als Belgien (3 Einheiten auf 131 Seiten), und es ist das einzige Verwaltungsfeld,
 * das diese Seiten haben.
 */
const RS_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "central-serbia": { voll: "Central Serbia", bare: "Central Serbia" },
  vojvodina: { voll: "the autonomous province of Vojvodina", bare: "Vojvodina" },
};

const BG_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  blagoevgrad: { voll: "the province of Blagoevgrad", bare: "Blagoevgrad" },
  burgas: { voll: "the province of Burgas", bare: "Burgas" },
  dobrich: { voll: "the province of Dobrich", bare: "Dobrich" },
  gabrovo: { voll: "the province of Gabrovo", bare: "Gabrovo" },
  haskovo: { voll: "the province of Haskovo", bare: "Haskovo" },
  kardzhali: { voll: "the province of Kardzhali", bare: "Kardzhali" },
  kyustendil: { voll: "the province of Kyustendil", bare: "Kyustendil" },
  lovech: { voll: "the province of Lovech", bare: "Lovech" },
  montana: { voll: "the province of Montana", bare: "Montana" },
  pazardzhik: { voll: "the province of Pazardzhik", bare: "Pazardzhik" },
  pernik: { voll: "the province of Pernik", bare: "Pernik" },
  pleven: { voll: "the province of Pleven", bare: "Pleven" },
  plovdiv: { voll: "the province of Plovdiv", bare: "Plovdiv" },
  razgrad: { voll: "the province of Razgrad", bare: "Razgrad" },
  ruse: { voll: "the province of Ruse", bare: "Ruse" },
  shumen: { voll: "the province of Shumen", bare: "Shumen" },
  silistra: { voll: "the province of Silistra", bare: "Silistra" },
  sliven: { voll: "the province of Sliven", bare: "Sliven" },
  smolyan: { voll: "the province of Smolyan", bare: "Smolyan" },
  sofia: { voll: "the province of Sofia", bare: "Sofia" },
  "sofia-capital": { voll: "the Sofia-Capital province", bare: "Sofia-Capital" },
  "stara-zagora": { voll: "the province of Stara Zagora", bare: "Stara Zagora" },
  targovishte: { voll: "the province of Targovishte", bare: "Targovishte" },
  varna: { voll: "the province of Varna", bare: "Varna" },
  "veliko-tarnovo": { voll: "the province of Veliko Tarnovo", bare: "Veliko Tarnovo" },
  vidin: { voll: "the province of Vidin", bare: "Vidin" },
  vratsa: { voll: "the province of Vratsa", bare: "Vratsa" },
  yambol: { voll: "the province of Yambol", bare: "Yambol" },
};

const SK_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "banska-bystrica-region": { voll: "the Banská Bystrica Region", bare: "Banská Bystrica" },
  "bratislava-region": { voll: "the Bratislava Region", bare: "Bratislava" },
  "kosice-region": { voll: "the Košice Region", bare: "Košice" },
  "nitra-region": { voll: "the Nitra Region", bare: "Nitra" },
  "presov-region": { voll: "the Prešov Region", bare: "Prešov" },
  "trencin-region": { voll: "the Trenčín Region", bare: "Trenčín" },
  "trnava-region": { voll: "the Trnava Region", bare: "Trnava" },
  "zilina-region": { voll: "the Žilina Region", bare: "Žilina" },
};

const NO_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  agder: { voll: "the county of Agder", bare: "Agder" },
  akershus: { voll: "the county of Akershus", bare: "Akershus" },
  buskerud: { voll: "the county of Buskerud", bare: "Buskerud" },
  finnmark: { voll: "the county of Finnmark", bare: "Finnmark" },
  innlandet: { voll: "the county of Innlandet", bare: "Innlandet" },
  "more-og-romsdal": { voll: "the county of Møre og Romsdal", bare: "Møre og Romsdal" },
  nordland: { voll: "the county of Nordland", bare: "Nordland" },
  oslo: { voll: "Oslo", bare: "Oslo" },
  ostfold: { voll: "the county of Østfold", bare: "Østfold" },
  rogaland: { voll: "the county of Rogaland", bare: "Rogaland" },
  telemark: { voll: "the county of Telemark", bare: "Telemark" },
  troms: { voll: "the county of Troms", bare: "Troms" },
  trondelag: { voll: "the county of Trøndelag", bare: "Trøndelag" },
  vestfold: { voll: "the county of Vestfold", bare: "Vestfold" },
  vestland: { voll: "the county of Vestland", bare: "Vestland" },
};

const HR_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "bjelovar-bilogora": { voll: "Bjelovar-Bilogora County", bare: "Bjelovar-Bilogora" },
  "brod-posavina": { voll: "Brod-Posavina County", bare: "Brod-Posavina" },
  "county-of-osijek-baranja": { voll: "Osijek-Baranja County", bare: "Osijek-Baranja" },
  "dubrovnik-neretva": { voll: "Dubrovnik-Neretva County", bare: "Dubrovnik-Neretva" },
  istria: { voll: "Istria County", bare: "Istria" },
  karlovac: { voll: "Karlovac County", bare: "Karlovac" },
  "koprivnica-krizevci": { voll: "Koprivnica-Križevci County", bare: "Koprivnica-Križevci" },
  "krapina-zagorje": { voll: "Krapina-Zagorje County", bare: "Krapina-Zagorje" },
  "lika-senj": { voll: "Lika-Senj County", bare: "Lika-Senj" },
  medimurje: { voll: "Međimurje County", bare: "Međimurje" },
  "pozega-slavonia": { voll: "Požega-Slavonia County", bare: "Požega-Slavonia" },
  "primorje-gorski-kotar": { voll: "Primorje-Gorski Kotar County", bare: "Primorje-Gorski Kotar" },
  "sibenik-knin": { voll: "Šibenik-Knin County", bare: "Šibenik-Knin" },
  "sisak-moslavina": { voll: "Sisak-Moslavina County", bare: "Sisak-Moslavina" },
  "split-dalmatia": { voll: "Split-Dalmatia County", bare: "Split-Dalmatia" },
  varazdin: { voll: "Varaždin County", bare: "Varaždin" },
  "virovitica-podravina": { voll: "Virovitica-Podravina County", bare: "Virovitica-Podravina" },
  "vukovar-srijem": { voll: "Vukovar-Srijem County", bare: "Vukovar-Srijem" },
  zadar: { voll: "Zadar County", bare: "Zadar" },
  zagreb: { voll: "the City of Zagreb", bare: "Zagreb" },
  "zagreb-county": { voll: "Zagreb County", bare: "Zagreb County" },
};

const LT_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  alytus: { voll: "Alytus County", bare: "Alytus" },
  kaunas: { voll: "Kaunas County", bare: "Kaunas" },
  "klaipeda-county": { voll: "Klaipėda County", bare: "Klaipėda" },
  "marijampole-county": { voll: "Marijampolė County", bare: "Marijampolė" },
  panevezys: { voll: "Panevėžys County", bare: "Panevėžys" },
  siauliai: { voll: "Šiauliai County", bare: "Šiauliai" },
  "taurage-county": { voll: "Tauragė County", bare: "Tauragė" },
  telsiai: { voll: "Telšiai County", bare: "Telšiai" },
  utena: { voll: "Utena County", bare: "Utena" },
  vilnius: { voll: "Vilnius County", bare: "Vilnius" },
};

const IE_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  connacht: { voll: "the province of Connacht", bare: "Connacht" },
  leinster: { voll: "the province of Leinster", bare: "Leinster" },
  munster: { voll: "the province of Munster", bare: "Munster" },
  ulster: { voll: "the province of Ulster", bare: "Ulster" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const RS_ADMIN_COUNT = Object.keys(RS_EINHEITEN).length;
export const BG_ADMIN_COUNT = Object.keys(BG_EINHEITEN).length;
export const SK_ADMIN_COUNT = Object.keys(SK_EINHEITEN).length;
export const NO_ADMIN_COUNT = Object.keys(NO_EINHEITEN).length;
export const HR_ADMIN_COUNT = Object.keys(HR_EINHEITEN).length;
export const LT_ADMIN_COUNT = Object.keys(LT_EINHEITEN).length;
export const IE_ADMIN_COUNT = Object.keys(IE_EINHEITEN).length;

/**
 * NORDMAZEDONIEN: 71 GEMEINDEN — die beste Abwechslung der ganzen Reihe.
 *
 * Gemessen am 13.10.2026 ueber 4 Kacheln: **436 Ortszeilen, 71 admin1-Slugs**. Nordmazedonien
 * fuehrt auf admin1 seine Gemeinden, nicht die acht Statistikregionen.
 *
 * MEIN ERSTER VERDACHT WAR FALSCH, und das Nachzaehlen hat ihn widerlegt: ich hatte angenommen,
 * jede Gemeinde trage genau ihren namensgleichen Hauptort, der Satz waere also fast immer eine
 * Tautologie. Die Verteilung sagt das Gegenteil — `makedonska-kamenica` 60 Orte, `kratovo` 55,
 * `grad-skopje` 44, `kochani` 22. Nur der namensgleiche Hauptort schweigt; alle uebrigen bekommen
 * ihren Satz. Auf 25 Stadtseiten kommen 71 Einheiten, das ist die hoechste Vielfalt aller
 * 36 Laender.
 *
 * DREI NAMEN STEHEN KYRILLISCH IM SPEICHER: „Петровец", „Арачиново", „Старо Нагоричане" — auf
 * einer ENGLISCHEN Seite. Gedruckt wird die lateinische Umschrift, und zwar die, die der Slug und
 * die uebrigen 68 Namen verwenden („ch" fuer č: Kochani, Chashka). Das ist kein anderer Name,
 * sondern dieselbe Einheit in der Schrift der Seite — dieselbe Klasse wie die 767 russischen
 * Namen, die umgekehrt LATEIN gedruckt wurden.
 *
 * `grad-skopje` heisst wortwoertlich „Stadt Skopje"; auf Englisch ist das „the City of Skopje".
 */
const MK_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  arachinovo: { voll: "the municipality of Arachinovo", bare: "Arachinovo" },
  berovo: { voll: "the municipality of Berovo", bare: "Berovo" },
  bitola: { voll: "the municipality of Bitola", bare: "Bitola" },
  bogdanci: { voll: "the municipality of Bogdanci", bare: "Bogdanci" },
  bogovinje: { voll: "the municipality of Bogovinje", bare: "Bogovinje" },
  bosilovo: { voll: "the municipality of Bosilovo", bare: "Bosilovo" },
  brvenica: { voll: "the municipality of Brvenica", bare: "Brvenica" },
  "centar-zhupa": { voll: "the municipality of Centar Zhupa", bare: "Centar Zhupa" },
  "cesinovo-oblesevo": { voll: "the municipality of Češinovo-Obleševo", bare: "Češinovo-Obleševo" },
  chashka: { voll: "the municipality of Chashka", bare: "Chashka" },
  "chucher-sandevo": { voll: "the municipality of Chucher-Sandevo", bare: "Chucher-Sandevo" },
  debar: { voll: "the municipality of Debar", bare: "Debar" },
  debarca: { voll: "the municipality of Debarca", bare: "Debarca" },
  delchevo: { voll: "the municipality of Delchevo", bare: "Delchevo" },
  "demir-hisar": { voll: "the municipality of Demir Hisar", bare: "Demir Hisar" },
  "demir-kapija": { voll: "the municipality of Demir Kapija", bare: "Demir Kapija" },
  dojran: { voll: "the municipality of Dojran", bare: "Dojran" },
  dolneni: { voll: "the municipality of Dolneni", bare: "Dolneni" },
  gevgelija: { voll: "the municipality of Gevgelija", bare: "Gevgelija" },
  gostivar: { voll: "the municipality of Gostivar", bare: "Gostivar" },
  "grad-skopje": { voll: "the City of Skopje", bare: "Skopje" },
  gradsko: { voll: "the municipality of Gradsko", bare: "Gradsko" },
  ilinden: { voll: "the municipality of Ilinden", bare: "Ilinden" },
  jegunovce: { voll: "the municipality of Jegunovce", bare: "Jegunovce" },
  karbinci: { voll: "the municipality of Karbinci", bare: "Karbinci" },
  kavadarci: { voll: "the municipality of Kavadarci", bare: "Kavadarci" },
  kichevo: { voll: "the municipality of Kichevo", bare: "Kichevo" },
  kochani: { voll: "the municipality of Kochani", bare: "Kochani" },
  konche: { voll: "the municipality of Konche", bare: "Konche" },
  kratovo: { voll: "the municipality of Kratovo", bare: "Kratovo" },
  "kriva-palanka": { voll: "the municipality of Kriva Palanka", bare: "Kriva Palanka" },
  krivogashtani: { voll: "the municipality of Krivogashtani", bare: "Krivogashtani" },
  krushevo: { voll: "the municipality of Krushevo", bare: "Krushevo" },
  kumanovo: { voll: "the municipality of Kumanovo", bare: "Kumanovo" },
  lipkovo: { voll: "the municipality of Lipkovo", bare: "Lipkovo" },
  lozovo: { voll: "the municipality of Lozovo", bare: "Lozovo" },
  "makedonska-kamenica": { voll: "the municipality of Makedonska Kamenica", bare: "Makedonska Kamenica" },
  "makedonski-brod": { voll: "the municipality of Makedonski Brod", bare: "Makedonski Brod" },
  "mavrovo-and-rostusa": { voll: "the municipality of Mavrovo and Rostuša", bare: "Mavrovo and Rostuša" },
  mogila: { voll: "the municipality of Mogila", bare: "Mogila" },
  negotino: { voll: "the municipality of Negotino", bare: "Negotino" },
  novaci: { voll: "the municipality of Novaci", bare: "Novaci" },
  "novo-selo": { voll: "the municipality of Novo Selo", bare: "Novo Selo" },
  ohrid: { voll: "the municipality of Ohrid", bare: "Ohrid" },
  pehchevo: { voll: "the municipality of Pehchevo", bare: "Pehchevo" },
  petrovec: { voll: "the municipality of Petrovec", bare: "Petrovec" },
  plasnica: { voll: "the municipality of Plasnica", bare: "Plasnica" },
  prilep: { voll: "the municipality of Prilep", bare: "Prilep" },
  probishtip: { voll: "the municipality of Probishtip", bare: "Probishtip" },
  radovish: { voll: "the municipality of Radovish", bare: "Radovish" },
  rankovce: { voll: "the municipality of Rankovce", bare: "Rankovce" },
  resen: { voll: "the municipality of Resen", bare: "Resen" },
  rosoman: { voll: "the municipality of Rosoman", bare: "Rosoman" },
  shtip: { voll: "the municipality of Shtip", bare: "Shtip" },
  sopiste: { voll: "the municipality of Sopište", bare: "Sopište" },
  "staro-nagorichane": { voll: "the municipality of Staro Nagorichane", bare: "Staro Nagorichane" },
  struga: { voll: "the municipality of Struga", bare: "Struga" },
  strumica: { voll: "the municipality of Strumica", bare: "Strumica" },
  studenichani: { voll: "the municipality of Studenichani", bare: "Studenichani" },
  "sveti-nikole": { voll: "the municipality of Sveti Nikole", bare: "Sveti Nikole" },
  tearce: { voll: "the municipality of Tearce", bare: "Tearce" },
  tetovo: { voll: "the municipality of Tetovo", bare: "Tetovo" },
  valandovo: { voll: "the municipality of Valandovo", bare: "Valandovo" },
  vasilevo: { voll: "the municipality of Vasilevo", bare: "Vasilevo" },
  veles: { voll: "the municipality of Veles", bare: "Veles" },
  vevchani: { voll: "the municipality of Vevchani", bare: "Vevchani" },
  vinica: { voll: "the municipality of Vinica", bare: "Vinica" },
  vrapchishte: { voll: "the municipality of Vrapchishte", bare: "Vrapchishte" },
  zelenikovo: { voll: "the municipality of Zelenikovo", bare: "Zelenikovo" },
  zhelino: { voll: "the municipality of Zhelino", bare: "Zhelino" },
  zrnovci: { voll: "the municipality of Zrnovci", bare: "Zrnovci" },
};

/**
 * BELARUS: 6 Gebiete und die Stadt Minsk — und zwei Namen, die keine Namen sind.
 *
 * Gemessen ueber 12 Kacheln: **481 Ortszeilen, 7 admin1-Slugs** — genau Belarus' Zahl.
 *
 * ZWEI ENTSCHEIDUNGEN, beide von der Art „South Moravian":
 *   • `homyel-voblasc` heisst im Speicher „Homyel' Voblasc'". „Voblasc'" IST das belarussische
 *     Ebenenwort, unuebersetzt und mit Apostrophen. In einem englischen Satz steht darum „the
 *     Homyel Region" — das Ebenenwort einmal, auf Englisch.
 *   • `grodnenskaya` ist eine Adjektivform ohne Nomen. Sie bekommt ihr Nomen („the Grodnenskaya
 *     Region"), genau wie „South Moravian" in Tschechien. Den STAMM aendere ich NICHT zu
 *     „Grodno" — das waere ein anderer Name, und die Regel der Reihe ist: Zeichenfehler
 *     berichtigen, Namen nicht aendern.
 *
 * `minsk` ist das GEBIET, `minsk-city` die Stadt — derselbe Doppelname wie Zagreb und Mexiko.
 * `bare` ist beim Gebiet darum „Minsk Region" und nicht „Minsk": sonst haette die
 * Tautologie-Pruefung jeden Ort namens Minsk im Gebiet stumm geschaltet, obwohl die Stadt dort
 * gar nicht liegt.
 */
const BY_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  brest: { voll: "the Brest Region", bare: "Brest" },
  grodnenskaya: { voll: "the Grodnenskaya Region", bare: "Grodnenskaya" },
  "homyel-voblasc": { voll: "the Homyel Region", bare: "Homyel" },
  minsk: { voll: "the Minsk Region", bare: "Minsk Region" },
  "minsk-city": { voll: "the city of Minsk", bare: "Minsk" },
  mogilev: { voll: "the Mogilev Region", bare: "Mogilev" },
  vitebsk: { voll: "the Vitebsk Region", bare: "Vitebsk" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const MK_ADMIN_COUNT = Object.keys(MK_EINHEITEN).length;
export const BY_ADMIN_COUNT = Object.keys(BY_EINHEITEN).length;

/**
 * VIETNAM: 34 Einheiten — und die Reform von 2025 ist im Speicher NICHT angekommen.
 *
 * Gemessen am 13.10.2026: **674 Ortszeilen, 34 admin1-Slugs**. 34 ist die Zahl NACH der Reform
 * von 2025 (vorher 63), die Slugmenge ist also aktuell. Die NAMEN sind es nicht ganz.
 *
 * Diese Schicht war zwei Iterationen lang aufgeschoben, weil ich erst am gezeichneten Text sehen
 * wollte, was die Seite selbst fuehrt. Jetzt gelesen, und es sind zwei Befunde:
 *
 * 1. `thua-thien-hue-province` druckt „Thừa Thiên Huế" — den Namen der PROVINZ. Seit 2025 ist das
 *    die Municipality Huế. Der Speicher ist hier also hinterher, und nach der Regel dieser Reihe
 *    wird ein NAME nicht geaendert: gedruckt wird, was die Seite fuehrt, und die Ebene folgt dem
 *    Slug. Als Staedte gelten darum nur die fuenf, die der Speicher selbst so ausweist (`hanoi`,
 *    `ho-chi-minh-city-hcmc`, `da-nang-city`, `can-tho-city`, `hai-phong`). Der Rueckstand ist ein
 *    Befund an den DATEN, kein Grund, hier etwas zu behaupten.
 *
 * 2. ZWOELF der 34 Namen tragen KEINE Diakritika, 22 die vollen: „Quang Tri" und „Dak Lak" neben
 *    „Quảng Ninh" und „Điện Biên". Zwoelf vietnamesische Namen aus dem Gedaechtnis zu
 *    diakritisieren ist etwas anderes, als ein fehlendes Hatschek zu ergaenzen („Vysočina") —
 *    jedes falsch gesetzte Zeichen waere ein anderer Name. Gedruckt wird darum die Schreibung des
 *    Speichers, mit ihrer Ungleichmaessigkeit. Auch das gehoert an die Daten.
 */
const VN_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "an-giang": { voll: "the Vietnamese province of An Giang", bare: "An Giang" },
  "bac-ninh": { voll: "the Vietnamese province of Bắc Ninh", bare: "Bắc Ninh" },
  "ca-mau": { voll: "the Vietnamese province of Cà Mau", bare: "Cà Mau" },
  "can-tho-city": { voll: "the municipality of Can Tho", bare: "Can Tho" },
  "cao-bang-province": { voll: "the Vietnamese province of Cao Bằng", bare: "Cao Bằng" },
  "da-nang-city": { voll: "the municipality of Da Nang", bare: "Da Nang" },
  "dak-lak": { voll: "the Vietnamese province of Dak Lak", bare: "Dak Lak" },
  "dien-bien-province": { voll: "the Vietnamese province of Điện Biên", bare: "Điện Biên" },
  "dong-nai": { voll: "the Vietnamese province of Đồng Nai", bare: "Đồng Nai" },
  "dong-thap": { voll: "the Vietnamese province of Dong Thap", bare: "Dong Thap" },
  "gia-lai": { voll: "the Vietnamese province of Gia Lai", bare: "Gia Lai" },
  "ha-tinh-province": { voll: "the Vietnamese province of Hà Tĩnh", bare: "Hà Tĩnh" },
  "hai-phong": { voll: "the municipality of Hai Phong", bare: "Hai Phong" },
  hanoi: { voll: "the municipality of Hanoi", bare: "Hanoi" },
  "ho-chi-minh-city-hcmc": { voll: "the municipality of Ho Chi Minh City", bare: "Ho Chi Minh City" },
  "hung-yen-province": { voll: "the Vietnamese province of Hưng Yên", bare: "Hưng Yên" },
  "khanh-hoa": { voll: "the Vietnamese province of Khanh Hoa", bare: "Khanh Hoa" },
  "lai-chau-province": { voll: "the Vietnamese province of Lai Châu", bare: "Lai Châu" },
  "lam-dong": { voll: "the Vietnamese province of Lam Dong", bare: "Lam Dong" },
  "lang-son-province": { voll: "the Vietnamese province of Lạng Sơn", bare: "Lạng Sơn" },
  "lao-cai": { voll: "the Vietnamese province of Lào Cai", bare: "Lào Cai" },
  "nghe-an-province": { voll: "the Vietnamese province of Nghệ An", bare: "Nghệ An" },
  "ninh-binh": { voll: "the Vietnamese province of Ninh Bình", bare: "Ninh Bình" },
  "phu-tho": { voll: "the Vietnamese province of Phú Thọ", bare: "Phú Thọ" },
  "quang-ngai": { voll: "the Vietnamese province of Quảng Ngãi", bare: "Quảng Ngãi" },
  "quang-ninh": { voll: "the Vietnamese province of Quảng Ninh", bare: "Quảng Ninh" },
  "quang-tri": { voll: "the Vietnamese province of Quang Tri", bare: "Quang Tri" },
  "son-la-province": { voll: "the Vietnamese province of Sơn La", bare: "Sơn La" },
  "tay-ninh": { voll: "the Vietnamese province of Tây Ninh", bare: "Tây Ninh" },
  "thai-nguyen": { voll: "the Vietnamese province of Thái Nguyên", bare: "Thái Nguyên" },
  "thanh-hoa-province": { voll: "the Vietnamese province of Thanh Hóa", bare: "Thanh Hóa" },
  "thua-thien-hue-province": { voll: "the Vietnamese province of Thừa Thiên Huế", bare: "Thừa Thiên Huế" },
  "tuyen-quang": { voll: "the Vietnamese province of Tuyên Quang", bare: "Tuyên Quang" },
  "vinh-long": { voll: "the Vietnamese province of Vĩnh Long", bare: "Vĩnh Long" },
};

/**
 * AETHIOPIEN: 12 Regionen und 2 Stadtstaaten — drei Namen tragen ihre Ebene schon.
 *
 * Gemessen: **1.103 Ortszeilen, 14 admin1-Slugs**. 14 ist Aethiopiens heutige Zahl nach den
 * Umgliederungen von 2020 bis 2023 — Sidama, South West Ethiopia Peoples', South Ethiopia und
 * Central Ethiopia sind alle vier dabei, eine aeltere Liste haette sie nicht gekannt.
 *
 * Auch dieses Land war aufgeschoben, und zwar zu Recht: die Namen sehen aus wie vier verschiedene
 * Konventionen in einer Tabelle. Gelesen:
 *
 *     south-west-ethiopia-peoples-region  „South West Ethiopia Peoples' Region"  Ebene IM Namen
 *     south-ethiopia-regional-state       „South Ethiopia Regional State"        Ebene IM Namen
 *     central-ethiopia-regional-state     „Central Ethiopia Regional State"      Ebene IM Namen
 *     sidama-region                       „Sidama"                               ohne
 *     gambela                             „Gambēla"                              MAKRON
 *     binshangul-gumuz                    „Bīnshangul Gumuz"                     MAKRON
 *     afar                                „Āfar"                                 MAKRON
 *
 * Darum steht wie bei Suedafrika und Tschechien der GANZE Satzteil je Zeile — eine Vorlage
 * ergaebe „the South Ethiopia Regional State Region". Die Makrons bleiben: sie sind die
 * Umschrift des Speichers, und „Gambela" statt „Gambēla" waere eine Namensaenderung, nicht die
 * Berichtigung eines Zeichenfehlers. Addis Ababa und Dire Dawa sind Stadtstaaten und tragen gar
 * kein Ebenenwort.
 */
const ET_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "addis-ababa": { voll: "Addis Ababa", bare: "Addis Ababa" },
  afar: { voll: "the Āfar Region", bare: "Āfar" },
  amhara: { voll: "the Amhara Region", bare: "Amhara" },
  "binshangul-gumuz": { voll: "the Bīnshangul Gumuz Region", bare: "Bīnshangul Gumuz" },
  "central-ethiopia-regional-state": { voll: "the Central Ethiopia Regional State", bare: "Central Ethiopia Regional State" },
  "dire-dawa": { voll: "Dire Dawa", bare: "Dire Dawa" },
  gambela: { voll: "the Gambēla Region", bare: "Gambēla" },
  harari: { voll: "the Harari Region", bare: "Harari" },
  oromiya: { voll: "the Oromiya Region", bare: "Oromiya" },
  "sidama-region": { voll: "the Sidama Region", bare: "Sidama" },
  somali: { voll: "the Somali Region", bare: "Somali" },
  "south-ethiopia-regional-state": { voll: "the South Ethiopia Regional State", bare: "South Ethiopia Regional State" },
  "south-west-ethiopia-peoples-region": { voll: "the South West Ethiopia Peoples' Region", bare: "South West Ethiopia Peoples' Region" },
  tigray: { voll: "the Tigray Region", bare: "Tigray" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const VN_ADMIN_COUNT = Object.keys(VN_EINHEITEN).length;
export const ET_ADMIN_COUNT = Object.keys(ET_EINHEITEN).length;

/**
 * MYANMAR: 7 Regionen, 7 Staaten, 1 Hauptstadtterritorium — und die EBENE steht nur teils im Slug.
 *
 * Gemessen am 13.10.2026: **1.230 Ortszeilen, 15 admin1-Slugs** — genau Myanmars Zahl.
 *
 * Der Speicher wirft das Ebenenwort ganz ab („Shan", „Kachin", „Tanintharyi"), und die Slugs
 * tragen es NUR ZUR HAELFTE: `shan-state` und `tanintharyi-region` schon, `ayeyarwady` und
 * `yangon` (Regionen) sowie `rakhine` und `mon` (Staaten) nicht. Wer sich hier auf das Suffix
 * verlaesst, macht aus vier Einheiten die falsche Art. Die Zuordnung ist darum ausgeschrieben, und
 * sie ist eine Tatsache: Ayeyarwady, Bago, Magway, Mandalay, Sagaing, Tanintharyi und Yangon sind
 * REGIONEN; Chin, Kachin, Kayah, Kayin, Mon, Rakhine und Shan sind STAATEN; Nay Pyi Taw ist
 * Hauptstadtterritorium.
 */
const MM_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  ayeyarwady: { voll: "the Ayeyarwady Region", bare: "Ayeyarwady" },
  "bago-region": { voll: "the Bago Region", bare: "Bago" },
  "chin-state": { voll: "the Chin State", bare: "Chin" },
  "kachin-state": { voll: "the Kachin State", bare: "Kachin" },
  "kayah-state": { voll: "the Kayah State", bare: "Kayah" },
  "kayin-state": { voll: "the Kayin State", bare: "Kayin" },
  magway: { voll: "the Magway Region", bare: "Magway" },
  "mandalay-region": { voll: "the Mandalay Region", bare: "Mandalay" },
  mon: { voll: "the Mon State", bare: "Mon" },
  "nay-pyi-taw": { voll: "the Nay Pyi Taw Union Territory", bare: "Nay Pyi Taw" },
  rakhine: { voll: "the Rakhine State", bare: "Rakhine" },
  "sagaing-region": { voll: "the Sagaing Region", bare: "Sagaing" },
  "shan-state": { voll: "the Shan State", bare: "Shan" },
  "tanintharyi-region": { voll: "the Tanintharyi Region", bare: "Tanintharyi" },
  yangon: { voll: "the Yangon Region", bare: "Yangon" },
};

/**
 * SUEDKOREA: 9 Provinzen, 6 Metropolen, Seoul und Sejong — und das Ebenenwort steht KOREANISCH im
 * Namen.
 *
 * Gemessen: **708 Ortszeilen, 17 admin1-Slugs** — genau Suedkoreas Zahl.
 *
 * Der Speicher fuehrt „Jeju-do", „Gangwon-do", „Sejong-si": „-do" IST das koreanische Wort fuer
 * Provinz, „-si" das fuer Stadt. In einem englischen Satz ergaebe „the province of Jeju-do“ also
 * „die Provinz Jeju-Provinz". Das Suffix wird darum abgeworfen und das Ebenenwort einmal auf
 * Englisch gesetzt — dieselbe Entscheidung wie bei Belarus' „Homyel' Voblasc'".
 *
 * EINE der neun Provinzen bricht das Muster: `north-chungcheong` heisst im Speicher „North
 * Chungcheong", in englischer Form und ohne Suffix, waehrend ihre Schwester `chungcheongnam-do`
 * koreanisch steht. Beide bekommen ihr „the province of", und die Ungleichmaessigkeit bleibt
 * sichtbar — sie ist die des Speichers.
 */
const KR_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  busan: { voll: "the metropolitan city of Busan", bare: "Busan" },
  "chungcheongnam-do": { voll: "the province of Chungcheongnam", bare: "Chungcheongnam" },
  daegu: { voll: "the metropolitan city of Daegu", bare: "Daegu" },
  daejeon: { voll: "the metropolitan city of Daejeon", bare: "Daejeon" },
  "gangwon-do": { voll: "the province of Gangwon", bare: "Gangwon" },
  gwangju: { voll: "the metropolitan city of Gwangju", bare: "Gwangju" },
  "gyeonggi-do": { voll: "the province of Gyeonggi", bare: "Gyeonggi" },
  "gyeongsangbuk-do": { voll: "the province of Gyeongsangbuk", bare: "Gyeongsangbuk" },
  "gyeongsangnam-do": { voll: "the province of Gyeongsangnam", bare: "Gyeongsangnam" },
  incheon: { voll: "the metropolitan city of Incheon", bare: "Incheon" },
  "jeju-do": { voll: "the province of Jeju", bare: "Jeju" },
  "jeollabuk-do": { voll: "the province of Jeollabuk", bare: "Jeollabuk" },
  "jeollanam-do": { voll: "the province of Jeollanam", bare: "Jeollanam" },
  "north-chungcheong": { voll: "the province of North Chungcheong", bare: "North Chungcheong" },
  "sejong-si": { voll: "the special self-governing city of Sejong", bare: "Sejong" },
  seoul: { voll: "Seoul", bare: "Seoul" },
  ulsan: { voll: "the metropolitan city of Ulsan", bare: "Ulsan" },
};

/**
 * BANGLADESCH: 8 Divisionen, und eine traegt ihr Ebenenwort schon.
 *
 * Gemessen: **357 Ortszeilen, 8 admin1-Slugs** (dazu eine Zeile ohne Region) — genau Bangladeschs
 * Zahl.
 *
 * Sieben Namen stehen ohne („Rangpur", „Khulna"), einer MIT: `dhaka-division` druckt „Dhaka
 * Division". Eine einzige Vorlage ergaebe dort „the Dhaka Division Division". Darum steht der
 * ganze Satzteil je Zeile, wie bei Tschechien und Aethiopien — und `bare` traegt den Namen OHNE
 * das Ebenenwort, damit die Stadt Dhaka ueber die Tautologie-Pruefung schweigt.
 */
const BD_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "barisal-division": { voll: "the Barisal Division", bare: "Barisal" },
  chittagong: { voll: "the Chittagong Division", bare: "Chittagong" },
  "dhaka-division": { voll: "the Dhaka Division", bare: "Dhaka" },
  "khulna-division": { voll: "the Khulna Division", bare: "Khulna" },
  "mymensingh-division": { voll: "the Mymensingh Division", bare: "Mymensingh" },
  "rajshahi-division": { voll: "the Rajshahi Division", bare: "Rajshahi" },
  "rangpur-division": { voll: "the Rangpur Division", bare: "Rangpur" },
  "sylhet-division": { voll: "the Sylhet Division", bare: "Sylhet" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const MM_ADMIN_COUNT = Object.keys(MM_EINHEITEN).length;
export const KR_ADMIN_COUNT = Object.keys(KR_EINHEITEN).length;
export const BD_ADMIN_COUNT = Object.keys(BD_EINHEITEN).length;

/**
 * KONGO-KINSHASA: 26 Provinzen — und der Speicher mischt zwei Sprachen.
 *
 * Gemessen am 13.10.2026: **1.072 Ortszeilen, 26 admin1-Slugs** — genau die Zahl nach der
 * Neugliederung von 2015 (vorher 11). Eine aeltere Liste waere hier um fuenfzehn Einheiten zu
 * kurz.
 *
 * DIE KONVENTIONEN LAUFEN INNERHALB DES LANDES AUSEINANDER, und zwar im Speicher selbst:
 * `north-kivu` und `south-kivu` stehen ENGLISCH da („North Kivu"), `sud-ubangi` und `nord-ubangi`
 * FRANZOESISCH, `east-kasai` englisch neben `kasai-central`. Und `bas-congo` traegt den ALTEN
 * Namen — die Provinz heisst seit 2015 Kongo-Central.
 *
 * Nach der Regel dieser Reihe wird nichts davon geaendert: gedruckt wird, was die Seite fuehrt,
 * denn das sind NAMEN und keine Zeichenfehler. Die Ungleichmaessigkeit und der veraltete Name
 * sind Befunde an den DATEN. Kinshasa ist eine ville-province und heisst darum
 * „the city-province of Kinshasa".
 */
const CD_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "bas-congo": { voll: "the province of Bas-Congo", bare: "Bas-Congo" },
  "bas-uele": { voll: "the province of Bas-Uele", bare: "Bas-Uele" },
  "east-kasai": { voll: "the province of East Kasai", bare: "East Kasai" },
  equateur: { voll: "the province of Équateur", bare: "Équateur" },
  "haut-katanga": { voll: "the province of Haut-Katanga", bare: "Haut-Katanga" },
  "haut-lomami": { voll: "the province of Haut-Lomami", bare: "Haut-Lomami" },
  "haut-uele": { voll: "the province of Haut-Uele", bare: "Haut-Uele" },
  ituri: { voll: "the province of Ituri", bare: "Ituri" },
  kasai: { voll: "the province of Kasai", bare: "Kasai" },
  "kasai-central": { voll: "the province of Kasai-Central", bare: "Kasai-Central" },
  kinshasa: { voll: "the city-province of Kinshasa", bare: "Kinshasa" },
  kwango: { voll: "the province of Kwango", bare: "Kwango" },
  kwilu: { voll: "the province of Kwilu", bare: "Kwilu" },
  lomami: { voll: "the province of Lomami", bare: "Lomami" },
  lualaba: { voll: "the province of Lualaba", bare: "Lualaba" },
  "mai-ndombe": { voll: "the province of Mai-Ndombe", bare: "Mai-Ndombe" },
  maniema: { voll: "the province of Maniema", bare: "Maniema" },
  mongala: { voll: "the province of Mongala", bare: "Mongala" },
  "nord-ubangi": { voll: "the province of Nord-Ubangi", bare: "Nord-Ubangi" },
  "north-kivu": { voll: "the province of North Kivu", bare: "North Kivu" },
  sankuru: { voll: "the province of Sankuru", bare: "Sankuru" },
  "south-kivu": { voll: "the province of South Kivu", bare: "South Kivu" },
  "sud-ubangi": { voll: "the province of Sud-Ubangi", bare: "Sud-Ubangi" },
  tanganyika: { voll: "the province of Tanganyika", bare: "Tanganyika" },
  tshopo: { voll: "the province of Tshopo", bare: "Tshopo" },
  tshuapa: { voll: "the province of Tshuapa", bare: "Tshuapa" },
};

/**
 * PERU: 24 Departamentos, Callao und die Provinz Lima — und „Lima" steht ZWEIMAL.
 *
 * Gemessen: **2.490 Ortszeilen, 26 admin1-Slugs** — genau Perus Zahl.
 *
 * `lima-region` und `lima-province` drucken im Speicher BEIDE „Lima": das Departamento und die
 * Metropolregion. Dasselbe Muster wie Mexiko (`mexico` gegen `mexico-city`) und Zagreb, und die
 * Ebene muss sie trennen:
 *
 *     the department of Lima      das Departamento um die Hauptstadt
 *     the Lima Province           die Metropolregion
 *
 * `bare` ist bei beiden „Lima": die STADT Lima liegt in `lima-province` und schweigt dort ueber
 * die Tautologie-Pruefung; im Departamento gibt es keinen Ort dieses Namens.
 *
 * Callao ist weder Departamento noch Provinz Lima, sondern eine eigene Region.
 */
const PE_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  amazonas: { voll: "the department of Amazonas", bare: "Amazonas" },
  ancash: { voll: "the department of Ancash", bare: "Ancash" },
  "apurimac-department": { voll: "the department of Apurímac", bare: "Apurímac" },
  arequipa: { voll: "the department of Arequipa", bare: "Arequipa" },
  ayacucho: { voll: "the department of Ayacucho", bare: "Ayacucho" },
  "cajamarca-department": { voll: "the department of Cajamarca", bare: "Cajamarca" },
  callao: { voll: "the Callao Region", bare: "Callao" },
  "cuzco-department": { voll: "the department of Cuzco", bare: "Cuzco" },
  huancavelica: { voll: "the department of Huancavelica", bare: "Huancavelica" },
  "huanuco-department": { voll: "the department of Huánuco", bare: "Huánuco" },
  ica: { voll: "the department of Ica", bare: "Ica" },
  junin: { voll: "the department of Junín", bare: "Junín" },
  "la-libertad": { voll: "the department of La Libertad", bare: "La Libertad" },
  lambayeque: { voll: "the department of Lambayeque", bare: "Lambayeque" },
  "lima-province": { voll: "the Lima Province", bare: "Lima" },
  "lima-region": { voll: "the department of Lima", bare: "Lima" },
  loreto: { voll: "the department of Loreto", bare: "Loreto" },
  "madre-de-dios": { voll: "the department of Madre de Dios", bare: "Madre de Dios" },
  "moquegua-department": { voll: "the department of Moquegua", bare: "Moquegua" },
  pasco: { voll: "the department of Pasco", bare: "Pasco" },
  piura: { voll: "the department of Piura", bare: "Piura" },
  puno: { voll: "the department of Puno", bare: "Puno" },
  "san-martin-department": { voll: "the department of San Martín", bare: "San Martín" },
  tacna: { voll: "the department of Tacna", bare: "Tacna" },
  tumbes: { voll: "the department of Tumbes", bare: "Tumbes" },
  ucayali: { voll: "the department of Ucayali", bare: "Ucayali" },
};

/**
 * CÔTE D'IVOIRE: 12 Distrikte und 2 autonome.
 *
 * Gemessen: **1.179 Ortszeilen, 14 admin1-Slugs** (dazu eine Zeile ohne Region) — genau die Zahl
 * des Landes.
 *
 * Der Speicher wirft das Ebenenwort ab („Savanes", „Comoé") und traegt die franzoesischen
 * Diakritika („Denguélé", „Vallée du Bandama"). Abidjan und Yamoussoukro sind AUTONOME Distrikte
 * und bekommen darum ihre eigene Ebene — ein „the Abidjan District" waere die falsche Art.
 */
const CI_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "abidjan-autonomous-district": { voll: "the autonomous district of Abidjan", bare: "Abidjan" },
  "bas-sassandra-district": { voll: "the Bas-Sassandra District", bare: "Bas-Sassandra" },
  "comoe-district": { voll: "the Comoé District", bare: "Comoé" },
  "denguele-district": { voll: "the Denguélé District", bare: "Denguélé" },
  "goh-djiboua": { voll: "the Goh-Djiboua District", bare: "Goh-Djiboua" },
  "lacs-district": { voll: "the Lacs District", bare: "Lacs" },
  "lagunes-district": { voll: "the Lagunes District", bare: "Lagunes" },
  montagnes: { voll: "the Montagnes District", bare: "Montagnes" },
  "sassandra-marahoue": { voll: "the Sassandra-Marahoue District", bare: "Sassandra-Marahoue" },
  "savanes-district": { voll: "the Savanes District", bare: "Savanes" },
  "vallee-du-bandama-district": { voll: "the Vallée du Bandama District", bare: "Vallée du Bandama" },
  woroba: { voll: "the Woroba District", bare: "Woroba" },
  yamoussoukro: { voll: "the autonomous district of Yamoussoukro", bare: "Yamoussoukro" },
  "zanzan-district": { voll: "the Zanzan District", bare: "Zanzan" },
};

/**
 * KENIA: 47 Counties — und zwei Namen sind im Speicher falsch geschrieben.
 *
 * Gemessen: **687 Ortszeilen, 47 admin1-Slugs** (dazu eine Zeile ohne Region) — genau Kenias Zahl
 * seit der Verfassung von 2010.
 *
 * Alle 47 stehen ohne Ebenenwort da, das macht die Zeile einfach. ZWEI sind aber Zeichenfehler,
 * und die werden berichtigt, wie „Vysočina" und „Suchitepéquez":
 *
 *     „Tharaka - Nithi"     → „Tharaka-Nithi"      Leerzeichen um den Bindestrich
 *     „Elegeyo-Marakwet"    → „Elgeyo-Marakwet"    ein „e" zu viel
 *
 * Beides sind dieselben Einheiten, nur falsch geschrieben — kein anderer Name. Murang'a behaelt
 * dagegen seinen typografischen Apostroph, so wie der Speicher ihn fuehrt.
 */
const KE_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  baringo: { voll: "Baringo County", bare: "Baringo" },
  "bomet-county": { voll: "Bomet County", bare: "Bomet" },
  "bungoma-county": { voll: "Bungoma County", bare: "Bungoma" },
  "busia-county": { voll: "Busia County", bare: "Busia" },
  "elegeyo-marakwet": { voll: "Elgeyo-Marakwet County", bare: "Elgeyo-Marakwet" },
  "embu-county": { voll: "Embu County", bare: "Embu" },
  "garissa-county": { voll: "Garissa County", bare: "Garissa" },
  "homa-bay-county": { voll: "Homa Bay County", bare: "Homa Bay" },
  "isiolo-county": { voll: "Isiolo County", bare: "Isiolo" },
  "kajiado-county": { voll: "Kajiado County", bare: "Kajiado" },
  "kakamega-county": { voll: "Kakamega County", bare: "Kakamega" },
  "kericho-county": { voll: "Kericho County", bare: "Kericho" },
  "kiambu-county": { voll: "Kiambu County", bare: "Kiambu" },
  "kilifi-county": { voll: "Kilifi County", bare: "Kilifi" },
  "kirinyaga-county": { voll: "Kirinyaga County", bare: "Kirinyaga" },
  "kisii-county": { voll: "Kisii County", bare: "Kisii" },
  "kisumu-county": { voll: "Kisumu County", bare: "Kisumu" },
  "kitui-county": { voll: "Kitui County", bare: "Kitui" },
  "kwale-county": { voll: "Kwale County", bare: "Kwale" },
  laikipia: { voll: "Laikipia County", bare: "Laikipia" },
  lamu: { voll: "Lamu County", bare: "Lamu" },
  "machakos-county": { voll: "Machakos County", bare: "Machakos" },
  "makueni-county": { voll: "Makueni County", bare: "Makueni" },
  "mandera-county": { voll: "Mandera County", bare: "Mandera" },
  "marsabit-county": { voll: "Marsabit County", bare: "Marsabit" },
  "meru-county": { voll: "Meru County", bare: "Meru" },
  "migori-county": { voll: "Migori County", bare: "Migori" },
  "mombasa-county": { voll: "Mombasa County", bare: "Mombasa" },
  muranga: { voll: "Murang’a County", bare: "Murang’a" },
  "nairobi-county": { voll: "Nairobi County", bare: "Nairobi" },
  "nakuru-county": { voll: "Nakuru County", bare: "Nakuru" },
  nandi: { voll: "Nandi County", bare: "Nandi" },
  "narok-county": { voll: "Narok County", bare: "Narok" },
  "nyamira-county": { voll: "Nyamira County", bare: "Nyamira" },
  "nyandarua-county": { voll: "Nyandarua County", bare: "Nyandarua" },
  "nyeri-county": { voll: "Nyeri County", bare: "Nyeri" },
  "samburu-county": { voll: "Samburu County", bare: "Samburu" },
  "siaya-county": { voll: "Siaya County", bare: "Siaya" },
  "taita-taveta": { voll: "Taita Taveta County", bare: "Taita Taveta" },
  "tana-river-county": { voll: "Tana River County", bare: "Tana River" },
  "tharaka-nithi": { voll: "Tharaka-Nithi County", bare: "Tharaka-Nithi" },
  "trans-nzoia": { voll: "Trans Nzoia County", bare: "Trans Nzoia" },
  "turkana-county": { voll: "Turkana County", bare: "Turkana" },
  "uasin-gishu-county": { voll: "Uasin Gishu County", bare: "Uasin Gishu" },
  "vihiga-county": { voll: "Vihiga County", bare: "Vihiga" },
  "wajir-county": { voll: "Wajir County", bare: "Wajir" },
  "west-pokot-county": { voll: "West Pokot County", bare: "West Pokot" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const CD_ADMIN_COUNT = Object.keys(CD_EINHEITEN).length;
export const PE_ADMIN_COUNT = Object.keys(PE_EINHEITEN).length;
export const CI_ADMIN_COUNT = Object.keys(CI_EINHEITEN).length;
export const KE_ADMIN_COUNT = Object.keys(KE_EINHEITEN).length;

/**
 * DIE USA: 50 Staaten und der District of Columbia — der RUECKFALL hinter dem Korpus.
 *
 * Die USA haben mit `us-city-copy` ein Korpus mit **1.944 handgeschriebenen Orten**, aber das
 * Sitemap fuehrt **2.142** Stadt-URLs. Fuer die Differenz gab es bisher KEINEN Rueckfall: der
 * Korpus schweigt, `enSituationPhrase` auch, und ein admin-Zweig fehlte. Rund zweihundert Seiten
 * standen also ohne eigenen Absatz da — mehr als jedes einzelne der 125 Laender ohne Schicht.
 *
 * DIE MESSUNG HAT MICH ZWEIMAL GETAEUSCHT, und beide Male sah das Ergebnis richtig aus:
 *
 * 1. Das grobe Raster (Schritt 8°) lieferte **50** Slugs — und 50 sah nach „50 Staaten" aus. Es
 *    waren 49 Staaten UND der District of Columbia: **Vermont fehlte.** Nicht der Rahmen war zu
 *    eng wie bei Kolumbien, sondern der CAP: in denselben Kacheln fuellten Massachusetts und New
 *    Hampshire die 500 Zeilen, und Vermonts 510 Orte fielen heraus. Feiner nachgemessen (Schritt
 *    1° ueber dem Nordosten) steht Vermont mit 510 Orten da.
 * 2. ACHT Slugs loesen eine STADTSEITE auf, nicht den Staaten-Hub — es gibt Orte, die wie ein
 *    Staat heissen: „California (Maryland)", „Florida (New York)", „Michigan (North Dakota)",
 *    „Nevada (Missouri)", „Ohio (Illinois)", „Oregon (Ohio)", „Washington (District of
 *    Columbia)", „Wyoming (Michigan)". Der Klammerzusatz ist die Unterscheidung der SEITE; davor
 *    steht dasselbe Wort, also liefert auch die Stadtseite die richtige Schreibung.
 *
 * „the US state of Georgia" nennt das Land, und das ist hier nicht Kosmetik: Georgia ist auch ein
 * STAAT in Europa, und beide stehen im Sitemap. Dasselbe Argument wie bei Punjab (IN gegen PK).
 *
 * Der District of Columbia ist kein Staat. Die Stadt Washington liegt darin und bekommt ihren
 * Satz — wie Abuja im Hauptstadtterritorium.
 */
const US_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  alabama: { voll: "the US state of Alabama", bare: "Alabama" },
  alaska: { voll: "the US state of Alaska", bare: "Alaska" },
  arizona: { voll: "the US state of Arizona", bare: "Arizona" },
  arkansas: { voll: "the US state of Arkansas", bare: "Arkansas" },
  california: { voll: "the US state of California", bare: "California" },
  colorado: { voll: "the US state of Colorado", bare: "Colorado" },
  connecticut: { voll: "the US state of Connecticut", bare: "Connecticut" },
  delaware: { voll: "the US state of Delaware", bare: "Delaware" },
  "district-of-columbia": { voll: "the District of Columbia", bare: "District of Columbia" },
  florida: { voll: "the US state of Florida", bare: "Florida" },
  georgia: { voll: "the US state of Georgia", bare: "Georgia" },
  hawaii: { voll: "the US state of Hawaii", bare: "Hawaii" },
  idaho: { voll: "the US state of Idaho", bare: "Idaho" },
  illinois: { voll: "the US state of Illinois", bare: "Illinois" },
  indiana: { voll: "the US state of Indiana", bare: "Indiana" },
  iowa: { voll: "the US state of Iowa", bare: "Iowa" },
  kansas: { voll: "the US state of Kansas", bare: "Kansas" },
  kentucky: { voll: "the US state of Kentucky", bare: "Kentucky" },
  louisiana: { voll: "the US state of Louisiana", bare: "Louisiana" },
  maine: { voll: "the US state of Maine", bare: "Maine" },
  maryland: { voll: "the US state of Maryland", bare: "Maryland" },
  massachusetts: { voll: "the US state of Massachusetts", bare: "Massachusetts" },
  michigan: { voll: "the US state of Michigan", bare: "Michigan" },
  minnesota: { voll: "the US state of Minnesota", bare: "Minnesota" },
  mississippi: { voll: "the US state of Mississippi", bare: "Mississippi" },
  missouri: { voll: "the US state of Missouri", bare: "Missouri" },
  montana: { voll: "the US state of Montana", bare: "Montana" },
  nebraska: { voll: "the US state of Nebraska", bare: "Nebraska" },
  nevada: { voll: "the US state of Nevada", bare: "Nevada" },
  "new-hampshire": { voll: "the US state of New Hampshire", bare: "New Hampshire" },
  "new-jersey": { voll: "the US state of New Jersey", bare: "New Jersey" },
  "new-mexico": { voll: "the US state of New Mexico", bare: "New Mexico" },
  "new-york": { voll: "the US state of New York", bare: "New York" },
  "north-carolina": { voll: "the US state of North Carolina", bare: "North Carolina" },
  "north-dakota": { voll: "the US state of North Dakota", bare: "North Dakota" },
  ohio: { voll: "the US state of Ohio", bare: "Ohio" },
  oklahoma: { voll: "the US state of Oklahoma", bare: "Oklahoma" },
  oregon: { voll: "the US state of Oregon", bare: "Oregon" },
  pennsylvania: { voll: "the US state of Pennsylvania", bare: "Pennsylvania" },
  "rhode-island": { voll: "the US state of Rhode Island", bare: "Rhode Island" },
  "south-carolina": { voll: "the US state of South Carolina", bare: "South Carolina" },
  "south-dakota": { voll: "the US state of South Dakota", bare: "South Dakota" },
  tennessee: { voll: "the US state of Tennessee", bare: "Tennessee" },
  texas: { voll: "the US state of Texas", bare: "Texas" },
  utah: { voll: "the US state of Utah", bare: "Utah" },
  vermont: { voll: "the US state of Vermont", bare: "Vermont" },
  virginia: { voll: "the US state of Virginia", bare: "Virginia" },
  washington: { voll: "the US state of Washington", bare: "Washington" },
  "west-virginia": { voll: "the US state of West Virginia", bare: "West Virginia" },
  wisconsin: { voll: "the US state of Wisconsin", bare: "Wisconsin" },
  wyoming: { voll: "the US state of Wyoming", bare: "Wyoming" },
};

/**
 * GROSSBRITANNIEN: vier Nationen — und das ist die duennste Zeile der ganzen Reihe.
 *
 * Gemessen: **2.247 Ortszeilen, 4 admin1-Slugs** — England, Scotland, Wales, Northern Ireland.
 * Dazu **548 Ortszeilen OHNE Region**, ein Viertel des Landes; dort schweigt die Schicht ohnehin.
 *
 * DAS IST BEWUSST EINGEBAUT UND BEWUSST ALS BODEN BENANNT. `gb-city-copy` fuehrt 476 Orte, das
 * Sitemap 586 — fuer die ~110 uebrigen ist „Harrogate lies in England" das einzige, was diese
 * Schicht sagen kann. Es ist wahr, und die Nation steht nicht in der H1 (die nennt „United
 * Kingdom"). Aber es ist fuer einen englischsprachigen Leser nahe an keiner Auskunft, anders als
 * „Flanders" in Belgien oder „Central Serbia".
 *
 * DER EIGENTLICHE HEBEL FUER GB IST EIN ANDERER: die ~110 fehlenden KORPUSEINTRAEGE, also echte
 * Prosa mit geprueften Fakten. Das ist Schreibarbeit und nicht Tabellenarbeit, und sie ist nicht
 * blind zu machen. Diese Zeile ersetzt sie nicht — sie verhindert nur das Schweigen.
 */
const GB_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  england: { voll: "England", bare: "England" },
  "northern-ireland": { voll: "Northern Ireland", bare: "Northern Ireland" },
  scotland: { voll: "Scotland", bare: "Scotland" },
  wales: { voll: "Wales", bare: "Wales" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const US_ADMIN_COUNT = Object.keys(US_EINHEITEN).length;
export const GB_ADMIN_COUNT = Object.keys(GB_EINHEITEN).length;

/**
 * USBEKISTAN: 12 Viloyats, die Republik Karakalpakstan und die Stadt Taschkent.
 *
 * Gemessen am 13.10.2026: **8.000 Ortszeilen, 14 admin1-Slugs** — genau die Zahl des Landes.
 * Die Kachelmessung teilt seit dieser Iteration jede Kachel, die GENAU den `cap` liefert, und
 * fragt die vier Viertel nach; 66 der 336 usbekischen Kacheln waren so abgeschnitten. Ohne das
 * haette hier dasselbe passieren koennen wie mit Vermont in den USA.
 *
 * DER SPEICHER FUEHRT DAS EBENENWORT NUR ZUR HAELFTE — dieselbe Falle wie in Myanmar: acht Slugs
 * tragen `-region` (`andijan-region`, `jizzakh-region`, `navoiy-region`, `samarqand-region`,
 * `sirdaryo-region`, `surxondaryo-region`, `tashkent-region`, `xorazm-region`), vier nicht
 * (`fergana`, `namangan`, `bukhara`, `qashqadaryo`). Wer sich auf das Suffix verlaesst, gibt vier
 * Einheiten die falsche Art.
 *
 * UND DIE SCHREIBUNG LAEUFT INNERHALB DES LANDES AUSEINANDER: `Qashqadaryo`, `Surxondaryo`,
 * `Sirdaryo`, `Xorazm`, `Navoiy` und `Samarqand` stehen in usbekischer Lateinschrift da,
 * `Andijan`, `Fergana`, `Bukhara`, `Tashkent` und `Karakalpakstan` in der englischen. Das sind
 * NAMEN, keine Zeichenfehler — gedruckt wird, was die Seite fuehrt.
 *
 * ZWEIMAL „TASHKENT", und die Ebene muss sie trennen (wie `mexico`/`mexico-city` und
 * `lima-region`/`lima-province`): `tashkent` ist die STADT, ein eigenes Subjekt auf admin1,
 * `tashkent-region` das Gebiet ringsum. Beim Gebiet ist `bare` darum „Tashkent Region" und nicht
 * „Tashkent" — die Stadt liegt gar nicht darin, und sonst waere jeder gleichnamige Ort im Gebiet
 * stumm. Dieselbe Entscheidung wie beim Gebiet Minsk.
 *
 * Karakalpakstan ist keine Viloyat, sondern eine autonome Republik. Das ist eine Tatsache, keine
 * Formulierung.
 */
const UZ_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "andijan-region": { voll: "the Andijan Region", bare: "Andijan" },
  bukhara: { voll: "the Bukhara Region", bare: "Bukhara" },
  fergana: { voll: "the Fergana Region", bare: "Fergana" },
  "jizzakh-region": { voll: "the Jizzakh Region", bare: "Jizzakh" },
  karakalpakstan: { voll: "the Republic of Karakalpakstan", bare: "Karakalpakstan" },
  namangan: { voll: "the Namangan Region", bare: "Namangan" },
  "navoiy-region": { voll: "the Navoiy Region", bare: "Navoiy" },
  qashqadaryo: { voll: "the Qashqadaryo Region", bare: "Qashqadaryo" },
  "samarqand-region": { voll: "the Samarqand Region", bare: "Samarqand" },
  "sirdaryo-region": { voll: "the Sirdaryo Region", bare: "Sirdaryo" },
  "surxondaryo-region": { voll: "the Surxondaryo Region", bare: "Surxondaryo" },
  tashkent: { voll: "the city of Tashkent", bare: "Tashkent" },
  "tashkent-region": { voll: "the Tashkent Region", bare: "Tashkent Region" },
  "xorazm-region": { voll: "the Xorazm Region", bare: "Xorazm" },
};

/**
 * IRAK: 19 Gouvernements — und `halabja` steht mit EINER einzigen Ortszeile da.
 *
 * Gemessen: **22.443 Ortszeilen, 19 admin1-Slugs**, dazu eine einzige Zeile ohne Region. 19 ist
 * die Zahl seit 2014, als Halabja aus Sulaimaniyya herausgeloest wurde; eine aeltere Liste fuehrt
 * 18 und waere genau um das Gouvernement zu kurz, das hier am leisesten ist.
 *
 * **Und es waere beinahe durchgefallen:** eine Einheit mit einer einzigen Ortszeile ueberlebt
 * keinen gefuellten `cap`. Gefunden hat sie die Vierteilung dichter Kacheln — 165 der 702
 * irakischen Kacheln waren am Deckel abgeschnitten, und der Irak ist das dichteste Land dieser
 * Iteration.
 *
 * Die Schreibung ist auch hier uneinheitlich: `Al-Qadisiyah` traegt den Artikel, `Anbar`,
 * `Muthanna` und `Basra` nicht, obwohl sie amtlich Al Anbar, Al Muthanna und Al Basrah heissen.
 * Gedruckt wird, was die Seite fuehrt.
 *
 * Fast jedes irakische Gouvernement traegt den Namen seiner Hauptstadt (Baghdad, Erbil, Kirkuk,
 * Najaf, Karbala, Sulaymaniyah, Duhok, Halabja, Basra). Diese Orte bekommen ueber die
 * Tautologie-Pruefung NICHTS, und das ist richtig — dieselbe Lage wie in der Tuerkei.
 */
const IQ_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "al-qadisiyah": { voll: "the Al-Qadisiyah Governorate", bare: "Al-Qadisiyah" },
  anbar: { voll: "the Anbar Governorate", bare: "Anbar" },
  babil: { voll: "the Babil Governorate", bare: "Babil" },
  baghdad: { voll: "the Baghdad Governorate", bare: "Baghdad" },
  basra: { voll: "the Basra Governorate", bare: "Basra" },
  "dhi-qar": { voll: "the Dhi Qar Governorate", bare: "Dhi Qar" },
  diyala: { voll: "the Diyala Governorate", bare: "Diyala" },
  duhok: { voll: "the Duhok Governorate", bare: "Duhok" },
  erbil: { voll: "the Erbil Governorate", bare: "Erbil" },
  halabja: { voll: "the Halabja Governorate", bare: "Halabja" },
  karbala: { voll: "the Karbala Governorate", bare: "Karbala" },
  kirkuk: { voll: "the Kirkuk Governorate", bare: "Kirkuk" },
  maysan: { voll: "the Maysan Governorate", bare: "Maysan" },
  muthanna: { voll: "the Muthanna Governorate", bare: "Muthanna" },
  najaf: { voll: "the Najaf Governorate", bare: "Najaf" },
  nineveh: { voll: "the Nineveh Governorate", bare: "Nineveh" },
  "salah-ad-din": { voll: "the Salah ad Din Governorate", bare: "Salah ad Din" },
  sulaymaniyah: { voll: "the Sulaymaniyah Governorate", bare: "Sulaymaniyah" },
  wasit: { voll: "the Wasit Governorate", bare: "Wasit" },
};

/**
 * UGANDA: vier Regionen — und das ist derselbe BODEN wie bei Grossbritannien.
 *
 * Gemessen: **11.455 Ortszeilen, 4 admin1-Slugs.** Uganda gliedert sich amtlich in ueber 140
 * Distrikte, aber der Speicher fuehrt auf admin1 die vier Regionen, und die Distrikte stehen
 * nirgends. Also ist „Mbale lies in the Eastern Region of Uganda" alles, was diese Schicht hier
 * sagen kann.
 *
 * Es ist wahr, und es ist wenig: 93 Sitemap-Seiten teilen sich vier Auskuenfte. Das gehoert
 * gesagt statt verschwiegen — besser als das Schweigen davor ist es trotzdem.
 *
 * DAS LAND GEHOERT IN DEN SATZ, und zwar zwingend: **Ghana fuehrt dieselben vier
 * Himmelsrichtungen als Regionsnamen**, und beide Laender stehen im selben Sitemap. „the Eastern
 * Region" allein waere zweimal dieselbe Zeichenkette fuer zwei verschiedene Einheiten —
 * dasselbe Argument wie bei Punjab (IN gegen PK).
 */
const UG_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  "central-region": { voll: "the Central Region of Uganda", bare: "Central Region" },
  "eastern-region": { voll: "the Eastern Region of Uganda", bare: "Eastern Region" },
  "northern-region": { voll: "the Northern Region of Uganda", bare: "Northern Region" },
  "western-region": { voll: "the Western Region of Uganda", bare: "Western Region" },
};

/**
 * GHANA: 16 Regionen — die Gliederung von 2019, nicht die alten zehn.
 *
 * Gemessen: **15.964 Ortszeilen, 16 admin1-Slugs.** Ghana hat seine zehn Regionen 2018/19 auf
 * sechzehn aufgeteilt, und der Speicher fuehrt die NEUE Menge: `ahafo`, `bono`, `bono-east`,
 * `north-east`, `oti`, `savannah` und `western-north` sind die sieben, die es vorher nicht gab.
 * Eine abgeschriebene Zehnerliste haette sie stumm gelassen — und waere gruen geblieben; genau
 * der indonesische Fall, nur mit sieben statt vier Einheiten.
 *
 * `oti` steht mit 101 Ortszeilen am unteren Rand, `savannah` mit 452.
 *
 * Das Land steht im Satz, aus demselben Grund wie bei Uganda: `eastern`, `western`, `central`
 * und `northern` heissen in BEIDEN Laendern so.
 */
const GH_EINHEITEN: Readonly<Record<string, { voll: string; bare: string }>> = {
  ahafo: { voll: "the Ahafo Region of Ghana", bare: "Ahafo" },
  ashanti: { voll: "the Ashanti Region of Ghana", bare: "Ashanti" },
  bono: { voll: "the Bono Region of Ghana", bare: "Bono" },
  "bono-east": { voll: "the Bono East Region of Ghana", bare: "Bono East" },
  central: { voll: "the Central Region of Ghana", bare: "Central" },
  eastern: { voll: "the Eastern Region of Ghana", bare: "Eastern" },
  "greater-accra": { voll: "the Greater Accra Region of Ghana", bare: "Greater Accra" },
  "north-east": { voll: "the North East Region of Ghana", bare: "North East" },
  northern: { voll: "the Northern Region of Ghana", bare: "Northern" },
  oti: { voll: "the Oti Region of Ghana", bare: "Oti" },
  savannah: { voll: "the Savannah Region of Ghana", bare: "Savannah" },
  "upper-east": { voll: "the Upper East Region of Ghana", bare: "Upper East" },
  "upper-west": { voll: "the Upper West Region of Ghana", bare: "Upper West" },
  volta: { voll: "the Volta Region of Ghana", bare: "Volta" },
  western: { voll: "the Western Region of Ghana", bare: "Western" },
  "western-north": { voll: "the Western North Region of Ghana", bare: "Western North" },
};

/** Fuer den Waechter — je Land so viele, wie gemessen wurden. */
export const UZ_ADMIN_COUNT = Object.keys(UZ_EINHEITEN).length;
export const IQ_ADMIN_COUNT = Object.keys(IQ_EINHEITEN).length;
export const UG_ADMIN_COUNT = Object.keys(UG_EINHEITEN).length;
export const GH_ADMIN_COUNT = Object.keys(GH_EINHEITEN).length;

function admin(place: EnAdminPlace): Admin | undefined {
  const cc = place.countryCode?.toUpperCase();
  if (!cc || place.shadowed) return undefined;

  if (cc === "UZ") return ausTabelle(UZ_EINHEITEN, place.region);
  if (cc === "IQ") return ausTabelle(IQ_EINHEITEN, place.region);
  if (cc === "UG") return ausTabelle(UG_EINHEITEN, place.region);
  if (cc === "GH") return ausTabelle(GH_EINHEITEN, place.region);
  if (cc === "US") return ausTabelle(US_EINHEITEN, place.region);
  if (cc === "EG") return ausTabelle(EG_EINHEITEN, place.region);
  if (cc === "LY") return ausTabelle(LY_EINHEITEN, place.region);
  if (cc === "CH") return ausTabelle(CH_EINHEITEN, place.region);
  if (cc === "AT") return ausTabelle(AT_EINHEITEN, place.region);
  if (cc === "MR") return ausTabelle(MR_EINHEITEN, place.region);
  if (cc === "AU") return ausTabelle(AU_EINHEITEN, place.region);
  if (cc === "FI") return ausTabelle(FI_EINHEITEN, place.region);
  if (cc === "GB") return ausTabelle(GB_EINHEITEN, place.region);
  if (cc === "CD") return ausTabelle(CD_EINHEITEN, place.region);
  if (cc === "PE") return ausTabelle(PE_EINHEITEN, place.region);
  if (cc === "CI") return ausTabelle(CI_EINHEITEN, place.region);
  if (cc === "KE") return ausTabelle(KE_EINHEITEN, place.region);
  if (cc === "MM") return ausTabelle(MM_EINHEITEN, place.region);
  if (cc === "KR") return ausTabelle(KR_EINHEITEN, place.region);
  if (cc === "BD") return ausTabelle(BD_EINHEITEN, place.region);
  if (cc === "VN") return ausTabelle(VN_EINHEITEN, place.region);
  if (cc === "ET") return ausTabelle(ET_EINHEITEN, place.region);
  if (cc === "MK") return ausTabelle(MK_EINHEITEN, place.region);
  if (cc === "BY") return ausTabelle(BY_EINHEITEN, place.region);
  if (cc === "RS") return ausTabelle(RS_EINHEITEN, place.region);
  if (cc === "BG") return ausTabelle(BG_EINHEITEN, place.region);
  if (cc === "SK") return ausTabelle(SK_EINHEITEN, place.region);
  if (cc === "NO") return ausTabelle(NO_EINHEITEN, place.region);
  if (cc === "HR") return ausTabelle(HR_EINHEITEN, place.region);
  if (cc === "LT") return ausTabelle(LT_EINHEITEN, place.region);
  if (cc === "IE") return ausTabelle(IE_EINHEITEN, place.region);
  if (cc === "CO") return ausTabelle(CO_EINHEITEN, place.region);
  if (cc === "AR") return ausTabelle(AR_EINHEITEN, place.region);
  if (cc === "VE") return ausTabelle(VE_EINHEITEN, place.region);
  if (cc === "CL") return ausTabelle(CL_EINHEITEN, place.region);
  if (cc === "CU") return ausTabelle(CU_EINHEITEN, place.region);
  if (cc === "GT") return ausTabelle(GT_EINHEITEN, place.region);
  if (cc === "HN") return ausTabelle(HN_EINHEITEN, place.region);
  if (cc === "DO") return ausTabelle(DO_EINHEITEN, place.region);
  if (cc === "CZ") return tschechien(place.region);
  if (cc === "BE") return belgien(place.region);
  if (cc === "HU") return ungarn(place.region);
  if (cc === "GR") return griechenland(place.region);
  if (cc === "RO") return rumaenien(place.region);
  if (cc === "MX") return mexiko(place.region);
  if (cc === "CA") return kanada(place.region);
  if (cc === "ZA") return suedafrika(place.region);
  if (cc === "TZ") return tansania(place.region);
  if (cc === "NG") return nigeria(place.region);
  if (cc === "UA") return ukraine(place.region);
  if (cc === "TH") return thailand(place.region);
  if (cc === "MY") return malaysia(place.region);
  if (cc === "IN") return indien(place.region);
  if (cc === "CN") return china(place.region);
  if (cc === "IR") return iran(place.region);
  if (cc === "PK") return pakistan(place.region);
  if (cc === "ID") return indonesien(place.region);
  if (cc === "PH") return philippinen(place.region);

  if (cc === "DE") {
    const land = deStadtFakten(place.slug)?.land;
    // Die drei Stadtstaaten sind kein „state of X“ neben sich selbst: Hamburg liegt nicht im
    // Bundesland Hamburg, es IST es. Dann sagt diese Schicht nichts.
    if (!land) return undefined;
    return { where: `the German state of ${en(land, cc)}`, bare: en(land, cc) };
  }

  if (cc === "FR" || cc === "RE" || cc === "MQ" || cc === "GP" || cc === "GF" || cc === "YT") {
    const f = frVilleFaits(place);
    if (!f?.dep) return undefined;
    // Die Nummer traegt die franzoesische SERP ohnehin („06“, „2A“, „974“) und sie ist ein
    // eigenes Suchzeichen — auf Englisch steht sie in Klammern, nicht als Wort.
    // KEINE Uebersetzung. Die Departementsnamen sind im Englischen die franzoesischen —
    // und `localizedRegion` bildet sie durch die Exonymtabelle ab, mit zwei grob falschen
    // Ergebnissen von 103 (gemessen am 12.10.2026, jeder Wert einzeln geprueft):
    //
    //     Nord     → „Northern State“      falsch
    //     Vienne   → „Vienna“              falsch, und zwar die oesterreichische Stadt
    //
    // 100 der 103 blieben unveraendert, der dritte („Province Sud“ → „South Province“, Neu-
    // kaledonien) ist richtig, aber kein Grund fuer die anderen zwei. Darum woertlich.
    return { where: `the ${f.dep} department${f.num ? ` (${f.num})` : ""}`, bare: f.dep };
  }

  if (cc === "IT") {
    const r = itCittaFatti(place)?.regione;
    if (!r) return undefined;
    return { where: `the Italian region of ${en(r, cc)}`, bare: en(r, cc) };
  }

  if (cc === "ES") {
    const a = esMunicipioAdmin(place);
    if (!a) return undefined;
    // Die PROVINZ woertlich, die GEMEINSCHAFT uebersetzt. Der Grund ist dieselbe Messung:
    // `localizedRegion` hebt zwei Provinznamen auf die falsche EBENE — „Madrid“ wird
    // „Community of Madrid“ und „Valencia“ wird „Valencian Community“, also stuende da „the
    // province of Valencian Community". Die zehn CCAA-Abbildungen dagegen sind alle richtig
    // (Andalucía → Andalusia, Cataluña → Catalonia, País Vasco → Basque Country …).
    const prov = a.prov;
    const ccaa = ES_CCAA_ALIAS[a.ccaa] ? en(ES_CCAA_ALIAS[a.ccaa], cc) || ES_CCAA_ALIAS[a.ccaa] : en(a.ccaa, cc);
    // Sieben spanische Gemeinschaften bestehen aus EINER Provinz gleichen Namens (Murcia,
    // Madrid, Asturias, Cantabria, La Rioja, Navarra, Illes Balears). „die Provinz Murcia in
    // der Region Murcia" ist dann keine zweite Auskunft, sondern eine Wiederholung — der
    // Vergleich ist auf der ENGLISCHEN Form, weil nur die auf der Seite steht.
    // Der Vergleich laeuft auf den SPANISCHEN Formen, nicht auf den englischen. Mein erster
    // Entwurf verglich die englische Gemeinschaft mit der spanischen Provinz — und liess damit
    // genau die Faelle durch, die er abfangen sollte:
    //
    //     „the province of Navarra, in Navarre.“              (Navarra == Navarre)
    //     „the province of Illes Balears, in the Balearic Islands.“
    //
    // Gefunden hat das der eigene Waechter, nicht das Lesen. Die Doppelung ist eine Eigenschaft
    // der DATEN — eine Gemeinschaft aus einer einzigen gleichnamigen Provinz —, und die steht in
    // beiden Feldern in derselben Sprache. Dort gehoert sie gemessen.
    const doppelt =
      a.prov === a.ccaa || a.ccaa.includes(a.prov) || a.prov.includes(a.ccaa);
    return {
      where: doppelt
        ? `the province of ${prov}`
        : `the province of ${prov}, in ${artikel(ccaa)}${ccaa}`,
      bare: prov,
    };
  }

  // ── ITERATION 2 (12.10.2026): DK, PT, SE ────────────────────────────────────────────────
  //
  // Dieselbe Methode, dieselbe Pruefung: jeder Wert jeder Tabelle einzeln durch die englische
  // Abbildung geschickt und gelesen. Was dabei herauskam, steht je Zweig darunter.
  //
  // NICHT dabei, und begruendet:
  //   FI  `maakunta` steht finnisch da, und `localizedRegion` verliert dabei die Diakritika
  //       („Päijät-Häme“ → „Paijat-Hame“). Viele finnische Landschaften haben eine etablierte
  //       englische Form (Keski-Suomi = Central Finland, Pohjois-Savo = North Savo), die in
  //       der Tabelle NICHT steht. Das braucht eine eigene 18er-Zuordnung — eigene Iteration.
  //   GR  `nomos` steht in GRIECHISCHER SCHRIFT und im GENITIV („Αττικής“ = „von Attika“),
  //       36 Werte. Das Feld ist fuer griechische Prosa gebaut und auf Englisch unbrauchbar.
  //   AT  traegt das Bundesland nur INNERHALB der deutschen Prosa (`regionIn: "im Bundesland
  //       Wien"`), kein eigenes Feld. CH traegt ein Kanton-KUERZEL (`kt: "ZH"`), also braucht
  //       es eine 26er-Zuordnung.

  if (cc === "DK") {
    const r = daStedFakta(place)?.region;
    if (!r) return undefined;
    // Alle FUENF danischen Werte bildet `localizedRegion` richtig ab (gemessen, es sind nur
    // fuenf): Region Hovedstaden → Capital Region, Midtjylland → Central Jutland,
    // Nordjylland → North Denmark, Sjælland → Zealand, Syddanmark → South Denmark.
    //
    // Kein Ebenenwort davor: „the Danish region of Capital Region“ waere doppelt. Dafuer der
    // Artikel, und NUR fuer den einen Wert, der ein Gattungswort traegt — dieselbe Regel wie
    // bei den spanischen Gemeinschaften, aus demselben Grund.
    const e = en(r, cc);
    return { where: `${e === "Capital Region" ? "the " : ""}${e}`, bare: e };
  }

  if (cc === "PT") {
    // AUSDRUECKLICH NUR PORTUGAL. `ptCidadeFactos` prueft `PT_CC`, und das ist heute nur „PT“ —
    // aber die Tabelle warnt in ihrem eigenen Kopf vor genau dem Fall: „ein portugiesischer
    // Distrikt, gesagt ueber eine brasilianische Stadt, waere eine falsche Behauptung". Lagoa,
    // Santo António, Braga und Guarda gibt es auf beiden Seiten des Atlantiks. Also steht die
    // Bedingung hier noch einmal, und nicht nur in der fremden Datei.
    const d = ptCidadeFactos(place)?.distrito;
    if (!d) return undefined;
    // WOERTLICH, mit EINER Ausnahme. Gemessen: 17 der 18 Distrikte bleiben unveraendert und
    // sind auch auf Englisch so — aber `localizedRegion` macht aus „Beja“ „Béja“, und das ist
    // eine TUNESISCHE Stadt. Dieselbe Klasse wie „Vienne“ → „Vienna“. Nur „Lisboa“ hat eine
    // echte englische Form.
    const e = d === "Lisboa" ? "Lisbon" : d;
    return { where: `the ${e} district`, bare: e };
  }

  if (cc === "SE") {
    // `svCityFacts` nimmt NUR einen Slug — kein Land, keinen Schattencheck. Beides liegt
    // dennoch vor, und zwar woanders: dieser Zweig greift ausschliesslich fuer `cc === "SE"`,
    // und `admin()` lehnt einen geschatteten Zwilling in seiner ersten Zeile ab. Der Slug wird
    // trotzdem ausdruecklich verlangt und faellt NICHT auf den Namen zurueck — sonst findet ein
    // gleichnamiger Ort die fremde Zeile. (Die Mutationspruefung hat gezeigt, dass der
    // Landes-Teil dieses Kommentars in seiner ersten Fassung ueberzeichnet war: das Tor ist der
    // Zweig, nicht diese Zeile.)
    const lan = place.slug ? svCityFacts(place.slug)?.lan : undefined;
    if (!lan) return undefined;
    return { where: lanEn(lan), bare: lanEn(lan).replace(/ County$/, "") };
  }

  // ── ITERATION 3 (12.10.2026): BR und TR, die zwei groessten Luecken der WELT mit Korpus ──
  //
  // Gemessen ueber alle 24.845 zugeordneten Stadt-URLs des Sitemaps: **17.214 (69,3 %) haben auf
  // Englisch keinen eigenen Absatz.** Die groessten Luecken, und ob ein Korpus existiert:
  //
  //     IN 2.652  kein Korpus          BR 1.602  br-city-facts  ← hier
  //     CN 1.585  kein Korpus          RU   807  ru-city-facts
  //     MX   444  kein Korpus          JP   327  ja-city-facts
  //     PH   419  kein Korpus          TR   317  tr-city-facts  ← hier
  //     ID   404  kein Korpus          DZ   271  maghreb
  //                                    PL   234  pl-city-facts
  //
  // Die korpusgestuetzten sind die, die diese Methode decken kann; fuer IN, CN, MX, PH, ID und
  // die uebrigen ~13.500 Seiten gibt es kein Korpus mit Verwaltungsfeld.

  if (cc === "BR") {
    const f = brCidadeFatos(place);
    if (!f?.estado) return undefined;
    // Alle 27 Staaten einzeln geprueft: 26 bleiben unveraendert, und das ist richtig — die
    // brasilianischen Staatsnamen sind im Englischen dieselben (Bahia, Minas Gerais, Pará,
    // São Paulo). NUR „Distrito Federal“ hat eine englische Form, und der ist auch KEIN Staat,
    // also bekommt er das Ebenenwort nicht.
    if (f.estado === "Distrito Federal") return { where: "the Federal District", bare: "Federal District" };
    // „São Paulo lies in the Brazilian state of São Paulo“ ist wahr und trotzdem keine Auskunft.
    // Betrifft in Brasilien nur DREI Orte (gemessen), also bekommen die die Grossregion allein.
    if (gleich(place.name, f.estado)) {
      const r = BR_REGIAO_EN[f.regiao];
      return r ? { where: `the ${r} of Brazil`, bare: r } : undefined;
    }
    // Die GROSSREGION als zweite Ebene — fuenf Werte, geschlossene Menge, amtliche englische
    // Namen. Sie traegt wenig Vielfalt (576 Orte liegen im Sudeste), aber sie ist eine zweite
    // wahre Auskunft, und bei 314 Orten in São Paulo allein ist jede zweite Ebene etwas wert.
    const region = BR_REGIAO_EN[f.regiao];
    return { where: `the Brazilian state of ${f.estado}${region ? `, in the country's ${region}` : ""}`, bare: f.estado };
  }

  if (cc === "TR") {
    const il = trSehirBilgi(place)?.il;
    if (!il) return undefined;
    // WOERTLICH, mit genau EINER Ausnahme. Alle 81 Provinzen einzeln geprueft: 79 bleiben
    // unveraendert, und `localizedRegion` aendert nur zwei — „İstanbul“ → „Istanbul“ (richtig,
    // das IST die englische Form) und „Çanakkale“ → „Canakkale“ (Diakritikum entfernt, waehrend
    // „İzmir“, „Şanlıurfa“ und „Diyarbakır“ unveraendert blieben). Diese Inkonsequenz ist der
    // Grund, es NICHT der Tabelle zu ueberlassen: türkische Provinznamen tragen im Englischen
    // ihre Zeichen, und nur Istanbul hat eine eigene englische Schreibung.
    //
    // „<Name> Province“ ist die englische Standardform fuer einen türkischen il, und sie
    // braucht keinen Artikel.
    // UND HIER SCHWEIGT DIE SCHICHT FUER EIN DRITTEL DER ORTE, und das ist Absicht: in der
    // Tuerkei traegt JEDE Provinz den Namen ihrer Hauptstadt. „Ankara lies in Ankara Province“
    // ist wahr und trotzdem keine Auskunft — die Ueberschrift sagt schon „Weather in Ankara,
    // Turkey". Gemessen: 64 der 192 Orte mit Fiche (33,3 %) sind dieser Fall, und sie bekommen
    // nichts statt einer Tautologie. Ein Satz, der nichts sagt, ist kein Gewinn, sondern
    // genau das, was der Auftrag „minderwertig“ nennt.
    const ilEn = il === "İstanbul" ? "Istanbul" : il;
    return { where: `${ilEn} Province`, bare: ilEn };
  }

  // ── ITERATION 4 (12.10.2026): der Maghreb und Polen ─────────────────────────────────────
  //
  // Die vier verbleibenden Korpora einzeln geprueft, und das Ergebnis entscheidet, welche zwei
  // hier stehen und welche zwei eine eigene Iteration brauchen:
  //
  //   MAGHREB  78 Werte, FRANZOESISCH — und das IST die englische Schreibung marokkanischer,
  //            algerischer und tunesischer Regionen. `localizedRegion` entfernt bei 12 von 78
  //            nur die Diakritika („Fès-Meknès“ → „Fes-Meknes“), also woertlich. ← hier
  //   PL       16 Werte, polnische ADJEKTIVFORM („mazowieckie“). Sechs uebersetzt die Tabelle,
  //            und zwar inkonsistent („Warmia-Masuria“ gegen „Kujawsko-Pomorskie“ gegen „Opole
  //            Voivodeship"), zehn bleiben polnisch. Also eine kuratierte 16er-Tabelle. ← hier
  //   RU       82 Werte, und **50 bleiben KYRILLISCH** („Новосибирская область“). Die 32
  //            uebersetzten sind ausserdem uneinheitlich: „Krasnodar Krai“ gegen „Stavropol
  //            Kray", „Bashkortostan Republic“ gegen „Dagestan“, und „Амурская область“ wird
  //            „Amur“ ohne Ebenenwort. Das braucht eine kuratierte 82er-Tabelle mit einer
  //            Namenskonvention — eigene Iteration, und sie nuetzt JEDER russischen Seite.
  //   JA       47 Werte, und **46 bleiben in japanischer Schrift** („宮城県“). Die Romanisierung
  //            ist aus dem Kanji nicht ableitbar, also 47 Zeilen Tabelle — eigene Iteration.

  if (cc === "MA" || cc === "DZ" || cc === "TN") {
    const f = maghrebVilleFaits(place);
    if (!f?.adm) return undefined;
    const adm = MAGHREB_ADM_EN[f.adm] ?? f.adm;
    // Das Ebenenwort je Land — die franzoesische Entsprechung steht im Korpus als
    // `SUBDIVISION` (région / wilaya / gouvernorat), hier die englische Form, in der die
    // Einheit im Englischen genannt wird.
    if (cc === "MA") return { where: `the ${adm} region`, bare: adm };
    return { where: `${adm} ${cc === "DZ" ? "Province" : "Governorate"}`, bare: adm };
  }

  if (cc === "PL") {
    const woj = plMiastoFakty(place)?.woj;
    if (!woj) return undefined;
    const en2 = PL_WOJ_EN[woj];
    // Kein Rueckfall auf die polnische Adjektivform: „Rybnik lies in the śląskie Voivodeship“
    // waere halb englisch. Fehlt eine Zeile, schweigt die Schicht — und der Waechter zaehlt
    // alle 16 durch, damit „fehlt“ nicht unbemerkt bleibt.
    return en2 ? { where: `${en2} Voivodeship`, bare: en2 } : undefined;
  }

  // ── ITERATION 5 (12.10.2026): die sechs lusofonen Laender ───────────────────────────────
  //
  // 169 der 175 Sitemap-Orte dieser sechs Laender haben eine Fiche — mehr als die Tuerkei.
  // Aufgeschluesselt: AO 98 von 103, MZ 54 von 55, GW 11 von 11, CV 3, TL 2, ST 1.
  //
  // WOERTLICH, wie beim Maghreb: alle 61 `div`-Werte einzeln geprueft, 57 bleiben unveraendert
  // und sind auch auf Englisch so (Luanda, Bengo, Huambo, Cuando Cubango, Cuanza Sul, Cabinda,
  // Uíge, Malanje, Lunda Norte …). `localizedRegion` aendert vier, und ZWEI davon falsch:
  //
  //     Zambézia → Zambezia     nur Diakritika entfernt
  //     Huíla    → Huila        dasselbe
  //     Díli     → Dili         dasselbe
  //     Bié      → „Bíe“        DER AKZENT WANDERT — die Tabelle hat dort einen Dreher
  //
  // Das Ebenenwort steht im Korpus als `divTipo` und ist je Land eindeutig: AO und MZ fuehren
  // Provinzen, GW Regionen, TL Munizipien, CV und ST Inseln.
  if (cc === "AO" || cc === "MZ" || cc === "CV" || cc === "GW" || cc === "ST" || cc === "TL") {
    const f = lusoCidadeFactos(place);
    if (!f?.div) return undefined;
    switch (f.divTipo) {
      case "província":
        return { where: `the ${f.div} province`, bare: f.div };
      case "região":
        return { where: `the ${f.div} region`, bare: f.div };
      case "município":
        return { where: `the municipality of ${f.div}`, bare: f.div };
      case "ilha":
        // Siehe `nichtLiesIn`: „lies in the island of“ waere falsch.
        return { where: `the island of ${f.div}`, bare: f.div, nichtLiesIn: true };
    }
  }

  // ── ITERATION 6 (12.10.2026): Russland, die letzte korpusgestuetzte Flaeche ──────────────
  //
  // `ruCityFacts` hat ein SPRACHTOR (`lang !== "ru"` → undefined), also wird die Tabelle hier
  // direkt gelesen. Der Schattencheck liegt in `admin()` ganz oben, das Land ist dieser Zweig.
  //
  // Der Korpus laesst `region` fuer Moskau und Sankt Petersburg SELBST weg — „weil es dort den
  // Ortsnamen wiederholen wuerde", sagt sein eigener Kommentar. Die Tautologie-Regel aus
  // Iteration 3 war dort also laengst da, nur nicht benannt.
  if (cc === "RU") {
    const f = RU_CITY_FACTS[place.slug ?? ""];
    if (!f?.region) return undefined;
    const en2 = RU_REGION_EN[f.region];
    // Kein Rueckfall auf das Kyrillische: „Vidnoye lies in Московская область" waere kein
    // englischer Satz. Fehlt eine Zeile, schweigt die Schicht, und der Waechter zaehlt alle 82
    // durch.
    if (!en2) return undefined;
    // „the" vor einer Republik und vor einem autonomen Bezirk, sonst nichts: „in Moscow Oblast"
    // und „in Tatarstan" tragen keinen Artikel, „in the Sakha Republic" und „in the Nenets
    // Autonomous Okrug" schon. Die Entscheidung haengt am ENGLISCHEN Namen, nicht am Subjekt —
    // dieselbe Regel wie bei den spanischen Gemeinschaften, und aus demselben Grund
    // ([[unbestimmter-artikel-vor-platzhalter]]).
    const artikelRu = /\b(?:Republic|Autonomous)\b/.test(en2) ? "the " : "";
    return {
      where: `${artikelRu}${en2}`,
      // OHNE Ebenenwort, sonst faellt „Kemerovo belongs to Kemerovo Oblast" durch.
      bare: en2.replace(/ (?:Oblast|Krai|Republic|Autonomous Okrug)$/, ""),
    };
  }

  if (cc === "JP") {
    const f = jaStadtFakten(place);
    if (!f?.pref) return undefined;
    const pref = JP_PREF_EN[f.pref];
    // Kein Rueckfall auf die japanische Schrift: „Himeji lies in 兵庫県“ waere kein englischer
    // Satz. Fehlt eine Zeile, schweigt die Schicht, und der Waechter zaehlt alle 47 durch.
    if (!pref) return undefined;
    const suffix = f.pref.slice(-1);
    const einheit = suffix === "道" ? pref : suffix === "都" ? `${pref} Metropolis` : `${pref} Prefecture`;
    const region = JP_CHIHO_EN[f.chiho];
    // Die Region als zweite Ebene — dieselbe Entscheidung wie in Brasilien, und derselbe
    // Vorbehalt: 273 der Orte liegen im Kanto, sie traegt also wenig Vielfalt. Sie bleibt,
    // weil sie eine wahre zweite Auskunft ist. Nicht doppelt nennen: in Hokkaido und auf
    // Okinawa heissen Praefektur und Landesteil gleich.
    return {
      where: region && region !== pref ? `${einheit}, in the ${region} region` : einheit,
      bare: pref,
    };
  }

  if (cc === "NL") {
    const p = nlStadFeiten(place)?.prov;
    if (!p) return undefined;
    return { where: `the Dutch province of ${en(p, cc)}`, bare: en(p, cc) };
  }

  return undefined;
}

/**
 * Der Satz — EINER, und er sagt nur, wo der Ort verwaltungsmaessig liegt.
 *
 * Bewusst EINE Fassung und keine drei: die Formvielfalt aus `en-city-districts` loest das
 * Problem von 157 fast gleichen Saetzen desselben Haufens. Hier geht es von NULL auf eins, und
 * ob Vielfalt noetig ist, soll die MESSUNG sagen und nicht meine Vermutung — die Zahl steht im
 * Bericht (auswertung/seo-recovery-westeuropa-verwaltung-2026-10-12.md).
 *
 * `cityLoc` ist der Name, den die Seite in ihrer Kopfzeile zeigt — derselbe Parameter und
 * dieselbe Reihenfolge wie bei `enSituationPhrase`, damit die Kette in CityWeather gleich
 * aussieht.
 */
const FORMS: ReadonlyArray<(name: string, where: string) => string> = [
  (name, where) => `${name} lies in ${where}.`,
  (name, where) => `Administratively, ${name} belongs to ${where}.`,
  (name, where) => `${name} is part of ${where}.`,
];

/** Wie viele Fassungen es gibt — fuer den Waechter. */
export const EN_ADMIN_FORMS = FORMS.length;

export function enAdminPhrase(
  lang: string,
  place: EnAdminPlace,
  cityLoc?: string,
): string | undefined {
  if (lang !== "en") return undefined;
  const a = admin(place);
  if (!a) return undefined;
  // DIE EINE TAUTOLOGIE-PRUEFUNG, fuer alle Laender (Begruendung an `Admin.bare`).
  if (gleich(place.name, a.bare)) return undefined;
  const key = place.slug?.toLowerCase() || place.name.toLowerCase();
  // Bei einer Insel faellt Fassung 0 („lies in“) weg, siehe `nichtLiesIn`. Gezogen wird dann aus
  // den uebrigen, und zwar MIT demselben Streuwert — nicht einfach die erste, sonst traegt jede
  // der vier Inselseiten dieselbe Fassung.
  const erlaubt = a.nichtLiesIn ? FORMS.slice(1) : FORMS;
  return erlaubt[stableHash(key, "en-admin") % erlaubt.length](cityLoc ?? place.name, a.where);
}

/** Fuer den Waechter: traegt dieser Ort ueberhaupt ein Verwaltungsfeld? */
export function hasEnAdmin(place: EnAdminPlace): boolean {
  return !!admin(place);
}
