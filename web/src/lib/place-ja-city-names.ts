// ── JAPANISCHE ORTSNAMEN FÜR JAPANISCHE ORTE, NUR FÜR DIE SPRACHE `ja` ─────────────────────
//
// Diese Tabelle gibt japanischen Städten ihren japanischen Namen. Nichts weiter, und für keine
// andere Sprache: jede Zeile trägt `ja`, und `localizedCity` gibt für die übrigen
// dreiunddreißig Sprachen weiter den lateinischen Namen zurück (`entry[locale] ?? entry.en`).
//
// ── DER BEFUND, LIVE GEMESSEN AM 06.10.2026 ───────────────────────────────────────────────
//
// Die japanische Ortsseite schrieb den Namen in LATEINISCHER SCHRIFT. Abruf von
// /ja/weather/japan/himeji:
//
//     <title>Himejiの天気——今日・時間ごと・16日間予報 — Weathervio</title>
//     <h1>Himeji（日本）の天気</h1>
//     JSON-LD: "name":"Himeji"  (BreadcrumbList, City, WebPage und alle fünf FAQ-Fragen)
//
// „Himeji“ stand rund dreißig Mal auf dieser einen Seite. Wer 「姫路 天気」 sucht — und das ist
// die Form, die Google Trends Japan als Anfrage führt —, trifft davon nichts. Von den 200
// japanischen Orten des Pools (lib/outlook-cities) hatten nur 37 ein japanisches Exonym.
// Sichtbar war es sogar INNERHALB einer Zeile: die Nachbarstädte-Liste von Himeji las
// 「Izumiōtsu 21° 堺 20° Kaizuka 20°」 — ein Name in Kanji, die anderen in Umschrift.
//
// Das ist kein Textmangel, den ein besserer Absatz heilt. Es ist der Name der Entität, und er
// steht im Titel, in der H1, in der Beschreibung, im JSON-LD und auf allen neunzehn Ansichten.
// Darum ist dies der erste Schritt der Kampagne vom 06.10.2026 und nicht ihr letzter.
//
// ── WOHER DIE NAMEN KOMMEN, UND WARUM NICHT AUS DEM GEDÄCHTNIS ────────────────────────────
//
// Jede Zeile ist aus WIKIDATA gezogen (`labels.ja`) und über die KOORDINATE bestätigt: der
// Punkt P625 der Entität liegt bei allen Zeilen unter 3 km von der Koordinate, die der Pool
// für den Ort führt. Dazu ein Live-Abruf je Slug (/ja/weather/japan/<slug>): Status 200,
// selbstkanonisch, und die Koordinate aus dem JSON-LD der ausgelieferten Seite.
//
// Drei Wege wurden vorher VERWORFEN, jeder nach einem belegten Fehlschlag:
//
//  1. Aus dem Gedächtnis schreiben — die Kanji eines Ortsnamens sind eine Tatsache, und für
//     eine Sprache, die ich nicht lese, gilt die Hausregel: nicht mein Urteil, sondern eine
//     Quelle (siehe die Gegenlesung unten).
//  2. Die Sprachverknüpfung der englischen Wikipedia allein — 「川崎」「町田」「中野」「明石」
//     「松本」 sind im Japanischen BEGRIFFSKLÄRUNGSSEITEN. Der Name allein benennt keine Stadt.
//  3. Der nächstgelegene geokodierte Wikipedia-Artikel — das lieferte still FALSCHE Namen,
//     und jeder sah tadellos aus:
//         Kawasaki  → 田島町    (aufgelöste Gemeinde in Kanagawa)
//         Ōta       → 九合村    (aufgelöstes Dorf in Gunma)
//         Kawaguchi → 横曽根村  (aufgelöstes Dorf in Saitama)
//         Hitachi   → 日立製作所 (der KONZERN)
//     Wikidata beantwortet dieselbe Frage mit Aussagen statt mit Fließtext: eine
//     Begriffsklärung trägt P31=Q4167410 und MELDET sich damit selbst, eine aufgelöste
//     Gemeinde trägt P576. Darum die Quelle gewechselt und nicht die Regex verschärft.
//
// ── DAS SUFFIX FÄLLT WEG: 横浜, NICHT 横浜市 ──────────────────────────────────────────────
//
// Gemessen über die Google-Autovervollständigung für 「<Stadt> 天気 」, 132 japanische Städte,
// 06.10.2026: getippt wird der BLANKE Name. Das 市 führen die Wettbewerber im Titel
// (tenki.jp: 「札幌市の1時間天気」), die Suchenden nicht. Der Bestand hatte das längst so
// entschieden — 東京, 堺, 世田谷 stehen ohne Suffix in place-i18n und place-major-exonyms —,
// und diese Tabelle folgt ihm. Die Vollform mit 市 lebt in seo/ja-city-facts.ts weiter, wo
// ein Satz sie braucht.
//
// ── WAS HIER ABSICHTLICH NICHT STEHT ──────────────────────────────────────────────────────
//
// • Vier Namen, bei denen der BESTAND recht hat und meine Sonde daneben lag: Tokyo (東京, nicht
//   東京都 — 東京都 ist die Präfektur), Sakai (堺), Honchō (本町) und Aihara (相原). Die
//   letzten beiden sind Ortsteile und keine Städte; der Pool führt sie mit der Einwohnerzahl
//   ihrer Gemeinde (ein GeoNames-Eigenheit), und ihr Name ist trotzdem der richtige.
// • Kochi — steht schon in CC_EXONYMS, weil der Name zu ZWEI Ländern gehört (Kochi, Indien
//   trägt EXONYM_CC-Heimat IN) und darum ein länderscharfes Tor braucht.
// • Kotō und Misato (Saitama) — OHNE BELEG, darum ohne Zeile. Die Pool-Zeile „Kotō“ liegt bei
//   32,78 N / 130,75 O, also bei Kumamoto und 893 km von 江東区 entfernt; sie benennt nicht
//   den Tokioter Bezirk, und was sie benennt, ist nicht belegt. Bei Misato wies die
//   Koordinatenprüfung 美里町 mit 73 km Abstand zurück. Eine fehlende Zeile kostet einen
//   lateinischen Namen; eine falsche behauptet einen Ort.
//
// ── GEGENLESUNG ───────────────────────────────────────────────────────────────────────────
// Japanisch gehört nicht zu den Sprachen, die diese Sitzung liest. Die Namen sind deshalb
// belegt (Wikidata + Koordinate + Live-Seite) und nicht beurteilt. Siehe die Gegenlesung in
// zwei Toren, die das Haus für Sprachbefunde verlangt.

/** Englische Schreibweise, wie der Ortsspeicher sie liefert → japanischer Name.
 *  163 Zeilen. Eingehängt in place-i18n (CITY_LOOKUP + EXONYM_CC auf JP). */
export const JA_CITY_NAMES: Readonly<Record<string, string>> = {
  // 兵庫県
  "Himeji": "姫路",
  "Nishinomiya": "西宮",
  "Amagasaki": "尼崎",
  "Akashi": "明石",
  "Kakogawachō-honmachi": "加古川",
  "Takarazuka": "宝塚",
  "Itami": "伊丹",
  "Kawanishi": "川西",
  // 栃木県
  "Utsunomiya": "宇都宮",
  "Oyama": "小山",
  "Tochigi": "栃木",
  "Ashikaga": "足利",
  // 愛媛県
  "Matsuyama": "松山",
  "Imabari": "今治",
  // 千葉県
  "Matsudo": "松戸",
  "Ichikawa": "市川",
  "Kashiwa": "柏",
  "Ichihara": "市原",
  "Nagareyama": "流山",
  "Yachiyo": "八千代",
  "Narashino": "習志野",
  "Sakura": "佐倉",
  "Urayasu": "浦安",
  "Noda": "野田",
  // 大阪府
  "Higashiosaka": "東大阪",
  "Hirakata": "枚方",
  "Toyonaka": "豊中",
  "Suita": "吹田",
  "Takatsuki": "高槻",
  "Ibaraki": "茨木",
  "Yao": "八尾",
  "Neyagawa": "寝屋川",
  "Kishiwada": "岸和田",
  "Izumi": "和泉",
  "Moriguchi": "守口",
  // 岡山県
  "Kurashiki": "倉敷",
  // 大分県
  "Ōita": "大分",
  // 広島県
  "Fukuyama": "福山",
  "Kure": "呉",
  "Higashihiroshima": "東広島",
  // 石川県
  "Kanazawa": "金沢",
  // 東京都
  "Katsushika": "葛飾",
  "Machida": "町田",
  "Shinagawa": "品川",
  "Minato": "港区",
  "Shinjuku": "新宿",
  "Nakano": "中野",
  "Kita": "北区",
  "Toshima": "豊島",
  "Meguro": "目黒",
  "Sumida": "墨田",
  "Fuchū": "府中",
  "Minato City": "港区",
  "Chōfu": "調布",
  "Bunkyo": "文京",
  "Shibuya": "渋谷",
  "Arakawa": "荒川",
  "Taito": "台東",
  "Nishi-Tokyo-shi": "西東京",
  "Kodaira": "小平",
  "Kamirenjaku": "三鷹",
  "Hino": "日野",
  "Tachikawa": "立川",
  "Chūō": "中央区",
  "Higashimurayama": "東村山",
  "Musashino": "武蔵野",
  "Tama": "多摩",
  // 神奈川県
  "Fujisawa": "藤沢",
  "Yokosuka": "横須賀",
  "Hiratsuka": "平塚",
  "Chigasaki": "茅ヶ崎",
  "Yamato": "大和",
  "Minamirinkan": "大和",
  "Atsugi": "厚木",
  "Odawara": "小田原",
  "Kamakura": "鎌倉",
  "Hadano": "秦野",
  // 愛知県
  "Toyota": "豊田",
  "Okazaki": "岡崎",
  "Ichinomiya": "一宮",
  "Toyohashi": "豊橋",
  "Kasugai": "春日井",
  "Anjō": "安城",
  "Toyokawa": "豊川",
  "Nishio": "西尾",
  "Kariya": "刈谷",
  "Komaki": "小牧",
  // 香川県
  "Takamatsu": "高松",
  // 富山県
  "Toyama": "富山",
  "Takaoka": "高岡",
  // 長崎県
  "Nagasaki": "長崎",
  "Sasebo": "佐世保",
  // 宮崎県
  "Miyazaki": "宮崎",
  "Miyakonojō": "都城",
  // 群馬県
  "Takasaki": "高崎",
  "Maebashi": "前橋",
  "Isesaki": "伊勢崎",
  // 長野県
  "Nagano": "長野",
  "Matsumoto": "松本",
  "Ueda": "上田",
  // 奈良県
  "Nara-shi": "奈良",
  // 福島県
  "Iwaki": "いわき",
  "Kōriyama": "郡山",
  "Fukushima": "福島",
  // 和歌山県
  "Wakayama": "和歌山",
  // 埼玉県
  "Kawagoe": "川越",
  "Koshigaya": "越谷",
  "Tokorozawa": "所沢",
  "Sōka": "草加",
  "Kasukabe": "春日部",
  "Ageo": "上尾",
  "Kumagaya": "熊谷",
  "Niiza": "新座",
  "Sayama": "狭山",
  "Kukichūō": "久喜",
  "Iruma": "入間",
  // 滋賀県
  "Ōtsu": "大津",
  "Kusatsu": "草津",
  // 北海道
  "Asahikawa": "旭川",
  "Hakodate": "函館",
  "Tomakomai": "苫小牧",
  "Kushiro": "釧路",
  "Obihiro": "帯広",
  // 秋田県
  "Akita": "秋田",
  // 三重県
  "Yokkaichi": "四日市",
  "Tsu": "津",
  "Suzuka": "鈴鹿",
  "Matsusaka": "松阪",
  // 福岡県
  "Kurume": "久留米",
  // 青森県
  "Aomori": "青森",
  "Hachinohe": "八戸",
  "Hirosaki": "弘前",
  // 岩手県
  "Morioka": "盛岡",
  // 茨城県
  "Mito": "水戸",
  "Tsukuba": "つくば",
  "Hitachi": "日立",
  "Hitachi-Naka": "ひたちなか",
  "Katsuta": "ひたちなか",
  "Tsuchiura": "土浦",
  // 徳島県
  "Tokushima": "徳島",
  // 新潟県
  "Nagaoka": "長岡",
  "Jōetsu": "上越",
  // 山口県
  "Shimonoseki": "下関",
  "Yamaguchi": "山口",
  "Ube": "宇部",
  "Shūnan": "周南",
  // 福井県
  "Fukui-shi": "福井",
  // 山形県
  "Yamagata": "山形",
  // 静岡県
  "Fuji": "富士",
  "Numazu": "沼津",
  "Iwata": "磐田",
  "Fujieda": "藤枝",
  // 佐賀県
  "Saga": "佐賀",
  // 島根県
  "Matsue": "松江",
  "Izumo": "出雲",
  // 京都府
  "Uji": "宇治",
  // 山梨県
  "Kofu": "甲府",
  // 鳥取県
  "Tottori-shi": "鳥取",
  "Yonago": "米子",
  // 岐阜県
  "Ōgaki": "大垣",
  "Kakamigahara": "各務原",
  "Gifu": "岐阜",
  // 沖縄県
  "Okinawa": "沖縄",

  // ── FÜNF REISEZIELE UNTER DER EINWOHNERSCHWELLE DES POOLS ────────────────────────────────
  //
  // `lib/outlook-cities` endet bei rund 142.000 Einwohnern, diese fünf liegen darunter — und
  // sie haben trotzdem ein handgeschriebenes Stadtporträt in `city-desc-overrides`, also ist
  // ihre Seite gepflegt und wird gesucht. Ihre H1 lautete bis hierher 「Nikkō（日本）の天気」
  // und 「Takayama（日本）の天気」: zwei der bekanntesten Reiseziele Japans mit lateinischem
  // Namen. Gefunden nur durch den Abgleich der Porträt-Slugs gegen die Faktentabelle — die
  // Einwohnerzahl hätte sie nie vorgeschlagen.
  //
  // Dieselbe Belegkette wie die 163 oben: Wikidata-Entität, P131 bis zur Präfektur, und ein
  // Live-Abruf, dessen JSON-LD-Koordinate mit P625 übereinstimmt (0,0 / 2,8 / 1,6 / 8,0 /
  // 1,4 km). Nikkō trägt im Ortsspeicher den MAKRON — der Schlüssel heißt darum „Nikkō“ und
  // nicht „Nikko“; mit der makronlosen Schreibung hätte die Zeile ins Leere gezeigt.
  "Amami": "奄美",          // 鹿児島県
  "Ishigaki": "石垣",       // 沖縄県
  "Miyakojima": "宮古島",   // 沖縄県
  "Nikkō": "日光",          // 栃木県
  "Takayama": "高山",       // 岐阜県
};
