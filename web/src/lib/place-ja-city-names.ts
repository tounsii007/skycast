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
//   ACHTUNG, und das erste Gegenlese-Tor der Charge 6 hat zu Recht darauf gezeigt: dieser
//   Satz gilt für DIESE ZWEI SCHLÜSSEL, nicht für 本町 oder 相原 als Schreibweise. Charge 6
//   benennt `Honmachi` (ein ANDERER Schlüssel als `Honchō`) mit 八代 — nach genau dem
//   Kriterium, das hier als unbedenklich abgetan wird. Der Unterschied ist die
//   Entfernungsmessung: `Honchō`/`Aihara` sitzen auf dem Ortsteil, `Honmachi` 0,4 km vom
//   Rathaus von 八代市 und mit dessen Einwohnerzahl (123.067 gegen 122.134). Die
//   Einwohnerzahl allein entscheidet nichts — sie entscheidet ZUSAMMEN mit der Koordinate.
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
 *  384 Zeilen: die 168 der ersten Runde und 216 aus Charge 1 (北海道・東北・関東).
 *  Eingehängt in place-i18n (CITY_LOOKUP + EXONYM_CC auf JP).
 *
 *  ── WIE DIE CHARGEN BELEGT SIND ──────────────────────────────────────────────────────────
 *  Die erste Runde nahm die 200 größten Orte des Pools. Die Chargen nehmen den REST der
 *  japanischen Stadtseiten aus der Sitemap — 846 Slugs, die keine Faktenzeile hatten — und
 *  sieben die Stadtteile daraus aus. Das Sieb ist der 全国地方公共団体コード (Wikidata P429):
 *  jede japanische Gemeinde hat einen, ein Stadtteil nicht. Gemessen am 07.10.2026 tragen ihn
 *  1.980 Entitäten weltweit, 1.978 davon in Japan — er ist also genau dieses Merkmal.
 *
 *  Von den 846 Slugs sind 601 ein Gemeindesitz, 242 nicht. Ausgesiebt wurden damit 浅草,
 *  秋葉原, 嵐山, 祇園, 四谷, 両国 — und ebenso die 2003 bis 2006 eingemeindeten Altgemeinden
 *  武生, 与野, 徳山, 下館, 水沢, 黒磯, 今市, 松任, die zu Recht keinen Code mehr haben.
 *
 *  Die SCHREIBWEISE des Schlüssels kommt nicht aus dem Slug, sondern aus dem Ortsspeicher
 *  selbst (/api/place über die Wikidata-Koordinate, gegengeprüft am vollen Bestand über
 *  /api/map/places). Das ist kein Umstand, sondern Notwendigkeit: 98 der 598 Namen tragen
 *  einen Makron oder ein anderes Zeichen, das der Slug nicht hat (Ōita, Fuchū, Minamibōsō,
 *  Kan’onjichō) — aus dem Slug abgeleitet hätten sie ins Leere gezeigt.
 *
 *  Verbunden wird über Koordinate UND Name, nie über eines allein. Die Koordinate allein lügt:
 *  das Rathaus von 日光市 liegt näher an einem Datensatz namens „Imaichi“ — dem 2006
 *  eingemeindeten Nachbarn — als am eigenen. Der Name allein lügt auch: 42 Slugs sind von
 *  mehreren Gemeinden gleich beansprucht (旭市 Chiba gegen 朝日町 Mie gegen 朝日村 Nagano). */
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
  "Tochigi": "栃木市",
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
  "Fuchū": "府中市",
  "Minato City": "港区",
  "Chōfu": "調布",
  "Bunkyo": "文京",
  "Shibuya": "渋谷",
  "Arakawa": "荒川",
  "Taito": "台東",
  "Nishi-Tokyo-shi": "西東京市",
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
  "Iwaki": "いわき市",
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
  "Tsukuba": "つくば市",
  "Hitachi": "日立",
  "Hitachi-Naka": "ひたちなか市",
  "Katsuta": "ひたちなか市",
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
  "Okinawa": "沖縄市",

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

  // ══ CHARGE 1: 北海道・東北・関東 — 216 weitere Gemeinden (Ōta führt place-major-exonyms) ══════════════════════════════
  // 北海道
  "Ebetsu": "江別",
  "Kitami": "北見",
  "Otaru": "小樽",
  "Chitose": "千歳",
  "Muroran": "室蘭",
  "Iwamizawa": "岩見沢",
  "Eniwa": "恵庭",
  "Ishikari": "石狩",
  "Kitahiroshima": "北広島",
  "Noboribetsu": "登別",
  "Otofuke": "音更",
  "Takikawa": "滝川",
  "Abashiri": "網走",
  "Wakkanai": "稚内",
  "Nayoro": "名寄",
  "Nemuro": "根室",
  "Nakashibetsu": "中標津",
  "Bibai": "美唄",
  "Rumoi": "留萌",
  "Fukagawa": "深川",
  // 宮城県
  "Ishinomaki": "石巻",
  "Ōsaki": "大崎",
  "Natori-shi": "名取",
  "Tome": "登米",
  "Kurihara": "栗原",
  "Tagajō-shi": "多賀城",
  "Kesennuma": "気仙沼",
  "Shiogama": "塩竈",
  "Tomiya": "富谷",
  "Iwanuma": "岩沼",
  "Higashimatsushima": "東松島",
  "Rifu": "利府",
  "Watari": "亘理",
  "Shiroishi": "白石",
  "Kakuda": "角田",
  "Murata": "村田",
  // 山形県
  "Tsuruoka": "鶴岡",
  "Sakata": "酒田",
  "Yonezawa": "米沢",
  "Tendō": "天童",
  "Higashine": "東根",
  "Sagae": "寒河江",
  "Shinjō": "新庄",
  "Nanyō": "南陽",
  "Kaminoyama": "上山",
  "Nagai": "長井",
  "Takahata": "高畠",
  "Murayama": "村山",
  // 岩手県
  "Ōshū": "奥州",
  "Ichinoseki": "一関",
  "Hanamaki": "花巻",
  "Kitakami": "北上",
  "Takizawa": "滝沢",
  "Miyako": "宮古",
  "Ōfunato": "大船渡",
  "Kamaishi": "釜石",
  "Kuji": "久慈",
  "Yahaba": "矢巾",
  "Tōno": "遠野",
  "Ninohe": "二戸",
  "Hachimantai": "八幡平",
  // 福島県
  "Aizu-Wakamatsu": "会津若松",
  "Sukagawa": "須賀川",
  "Shirakawa": "白河",
  "Date": "伊達",
  "Minami-Sōma": "南相馬",
  "Kitakata": "喜多方",
  "Tamura": "田村",
  "Sōma": "相馬",
  "Motomiya": "本宮",
  "Namie": "浪江",
  // 秋田県
  "Yokote": "横手",
  "Daisen": "大仙",
  "Yurihonjō": "由利本荘",
  "Ōdate": "大館",
  "Noshiro": "能代",
  "Yuzawa": "湯沢",
  "Katagami": "潟上",
  "Kita-Akita": "北秋田",
  "Oga": "男鹿",
  "Semboku": "仙北",
  "Nikaho": "にかほ市",
  // 青森県
  "Towada": "十和田",
  "Mutsu": "むつ市",
  "Goshogawara": "五所川原",
  "Misawa": "三沢",
  "Kuroishi": "黒石",
  "Tsugaru": "つがる市",
  "Hirakawa": "平川",
  // 千葉県
  "Kisarazu": "木更津",
  "Narita": "成田",
  "Abiko": "我孫子",
  "Kamagaya": "鎌ケ谷",
  "Inzai": "印西",
  "Yotsukaidō": "四街道",
  "Mobara": "茂原",
  "Kimitsu": "君津",
  "Katori-shi": "香取",
  "Yachimata": "八街",
  "Sodegaura": "袖ケ浦",
  "Asahi": "旭市",
  "Shiroi": "白井",
  "Tōgane": "東金",
  "Choshi": "銚子",
  "Sanmu": "山武",
  "Ōamishirasato": "大網白里",
  "Tateyama": "館山",
  "Futtsu": "富津",
  "Isumi": "いすみ市",
  "Minamibōsō": "南房総",
  "Sōsa": "匝瑳",
  "Kamogawa": "鴨川",
  // 埼玉県
  "Asaka": "朝霞",
  "Misato, Saitama": "三郷",
  "Kōnosu": "鴻巣",
  "Fujimino": "ふじみ野",
  "Iwatsuki": "さいたま市岩槻区",
  "Kazo": "加須",
  "Sakado": "坂戸",
  "Yashio": "八潮",
  "Higashi-Matsuyama": "東松山",
  "Wako": "和光",
  "Hannō": "飯能",
  "Gyōda": "行田",
  "Honjō": "本庄",
  "Shiki": "志木",
  "Warabi": "蕨市",
  "Okegawa": "桶川",
  "Yoshikawa": "吉川",
  "Tsurugashima": "鶴ヶ島",
  "Chichibu": "秩父",
  "Kitamoto": "北本",
  "Hasuda": "蓮田",
  "Hidaka": "日高",
  "Hanyū": "羽生",
  "Shiraoka": "白岡",
  "Satte": "幸手",
  "Sugito": "杉戸",
  "Miyashiro": "宮代",
  "Yorii": "寄居",
  "Matsubushi": "松伏",
  "Ogawamachi": "小川町",
  // 東京都
  "Ōme": "青梅",
  "Kokubunji": "国分寺",
  "Koganei": "小金井",
  "Higashikurume": "東久留米",
  "Akishima": "昭島",
  "Inagi": "稲城",
  "Komae": "狛江",
  "Higashiyamato": "東大和",
  "Akiruno": "あきる野",
  "Kiyose": "清瀬",
  "Kunitachi": "国立市",
  "Musashimurayama": "武蔵村山",
  "Chiyoda": "千代田区",
  "Fussa": "福生",
  "Hamura": "羽村",
  // 栃木県
  "Nasushiobara": "那須塩原",
  "Sano": "佐野",
  "Kanuma": "鹿沼",
  "Mooka": "真岡",
  "Ōtawara": "大田原",
  "Shimotsuke": "下野市",
  "Mibu": "壬生",
  "Yaita": "矢板",
  "Kaminokawa": "上三川",
  "Nogi": "野木",
  "Nasukarasuyama": "那須烏山",
  "Nasu": "那須",
  "Mashiko": "益子",
  // 神奈川県
  "Ebina": "海老名",
  "Zama": "座間",
  "Isehara": "伊勢原",
  "Ayase": "綾瀬",
  "Zushi": "逗子",
  "Miura": "三浦",
  "Minamiashigara": "南足柄",
  "Hayama": "葉山",
  "Ōiso": "大磯",
  "Ninomiya": "二宮",
  "Yugawara": "湯河原",
  // 群馬県
  "Kiryū": "桐生",
  "Tatebayashi": "館林",
  "Shibukawa": "渋川",
  "Fujioka": "藤岡",
  "Annaka": "安中",
  "Midori": "みどり市",
  "Tomioka": "富岡",
  "Numata": "沼田",
  "Tamamura": "玉村",
  // 茨城県
  "Koga": "古河",
  "Toride": "取手",
  "Chikusei": "筑西",
  "Kamisu": "神栖",
  "Ushiku": "牛久",
  "Ryūgasaki": "龍ケ崎",
  "Kasama": "笠間",
  "Ishioka": "石岡",
  "Moriya": "守谷",
  "Kashima-shi": "鹿嶋",
  "Jōsō": "常総",
  "Bandō": "坂東",
  "Tsukubamirai": "つくばみらい市",
  "Yūki": "結城",
  "Omitama": "小美玉",
  "Ami": "阿見",
  "Hitachi-ota": "常陸太田",
  "Hokota": "鉾田",
  "Shimo-tsuma": "下妻",
  "Kitaibaraki": "北茨城",
  "Kasumigaura": "かすみがうら市",
  "Inashiki": "稲敷",
  "Hitachiomiya": "常陸大宮",
  "Namegata": "行方市",
  "Itako": "潮来",
  "Takahagi": "高萩",

  // ══ CHARGE 2: 中部・近畿 — 221 weitere Gemeinden ══════════════════════════════
  // 富山県
  "Imizu": "射水",
  "Tonami": "砺波",
  "Nanto": "南砺",
  "Himi": "氷見",
  "Uozu": "魚津",
  "Kurobe-shi": "黒部",
  "Namerikawa": "滑川",
  "Oyabe": "小矢部",
  "Nyūzen": "入善",
  // 山梨県
  "Kai": "甲斐",
  "Minami-Alps": "南アルプス",
  "Fuefuki": "笛吹",
  "Fujiyoshida": "富士吉田",
  "Hokuto": "北杜",
  "Yamanashi": "山梨市",
  "Tsuru": "都留",
  "Kōshū": "甲州",
  "Nirasaki": "韮崎",
  "Fujikawaguchiko": "富士河口湖",
  "Uenohara": "上野原",
  "Ōtsuki": "大月",
  // 岐阜県
  "Tajimi": "多治見",
  "Kani": "可児",
  "Sekimachi": "関市",
  "Nakatsugawa": "中津川",
  "Hashima": "羽島",
  "Minokamo": "美濃加茂",
  "Mizuho": "瑞穂",
  "Toki": "土岐",
  "Ena": "恵那",
  "Gujō": "郡上",
  "Mizunami": "瑞浪",
  "Motosu": "本巣",
  "Kaizu": "海津",
  "Gero": "下呂",
  "Tarui": "垂井",
  "Ginan": "岐南",
  "Hida": "飛騨",
  "Kasamatsuchō": "笠松",
  // 愛知県
  "Inazawa": "稲沢",
  "Seto": "瀬戸",
  "Handa": "半田",
  "Tōkai": "東海",
  "Kōnan": "江南",
  "Nisshin": "日進",
  "Ōbu": "大府",
  "Ama": "あま市",
  "Kitanagoya": "北名古屋",
  "Owariasahi": "尾張旭",
  "Gamagōri": "蒲郡",
  "Inuyama": "犬山",
  "Hekinan": "碧南",
  "Chiryū": "知立",
  "Kiyosu": "清須",
  "Toyoake": "豊明",
  "Miyoshi": "みよし市",
  "Nagakute": "長久手",
  "Aisai": "愛西",
  "Tsushima": "津島",
  "Tahara": "田原",
  "Tokoname": "常滑",
  "Takahama": "高浜",
  "Iwakura": "岩倉",
  "Shinshiro": "新城",
  "Taketoyo": "武豊",
  "Yatomi": "弥富",
  "Kōta": "幸田",
  "Kanie": "蟹江",
  "Fusō": "扶桑",
  "Ōharu": "大治",
  "Agui": "阿久比",
  "Ōguchi": "大口",
  // 新潟県
  "Shibata": "新発田",
  "Sanjō": "三条",
  "Kashiwazaki": "柏崎",
  "Tsubame": "燕市",
  "Murakami": "村上市",
  "Minamiuonuma": "南魚沼",
  "Sado": "佐渡",
  "Tōkamachi": "十日町",
  "Gosen": "五泉",
  "Agano": "阿賀野",
  "Itoigawa": "糸魚川",
  "Mitsuke": "見附",
  "Uonuma": "魚沼",
  "Ojiya": "小千谷",
  "Myoko": "妙高",
  "Tainai": "胎内",
  "Kamo": "加茂",
  // 石川県
  "Komatsu": "小松",
  "Kaga": "加賀",
  "Nonoichi": "野々市",
  "Nanao": "七尾",
  "Nomimachi": "能美",
  "Tsubata": "津幡",
  "Kahoku": "かほく市",
  "Wajima": "輪島",
  "Hakui": "羽咋",
  // 福井県
  "Echizen": "越前",
  "Sabae": "鯖江",
  "Tsuruga": "敦賀",
  "Obama": "小浜",
  "Awara": "あわら市",
  "Katsuyama": "勝山",
  // 長野県
  "Saku": "佐久",
  "Iida": "飯田",
  "Azumino": "安曇野",
  "Shiojiri": "塩尻",
  "Ina": "伊那",
  "Chikuma": "千曲",
  "Chino": "茅野",
  "Suzaka": "須坂",
  "Suwa": "諏訪",
  "Okaya": "岡谷",
  "Komoro": "小諸",
  "Komagane": "駒ヶ根",
  "Tōmi": "東御",
  "Ōmachi": "大町市",
  // 静岡県
  "Yaizu": "焼津",
  "Fujinomiya": "富士宮",
  "Kakegawa": "掛川",
  "Mishima": "三島",
  "Hamakita": "浜松市浜北区",
  "Shimada": "島田",
  "Fukuroi": "袋井",
  "Gotemba": "御殿場",
  "Itō": "伊東",
  "Kosai": "湖西",
  "Susono": "裾野",
  "Kikugawa": "菊川",
  "Izunokuni": "伊豆の国",
  "Atami": "熱海",
  "Omaezaki": "御前崎",
  "Izu": "伊豆",
  // 三重県
  "Kuwana": "桑名",
  "Ise": "伊勢",
  "Iga": "伊賀",
  "Nabari": "名張",
  "Kameyama": "亀山",
  "Shima": "志摩",
  "Komono": "菰野",
  "Inabe": "いなべ市",
  "Tōin": "東員",
  // 京都府
  "Kameoka": "亀岡",
  "Kamigyō-ku": "京都市上京区",
  "Maizuru": "舞鶴",
  "Kizugawa": "木津川",
  "Fukuchiyama": "福知山",
  "Jōyō": "城陽",
  "Kyōtanabe": "京田辺",
  "Yawata": "八幡",
  "Mukō": "向日",
  "Kyōtango": "京丹後",
  "Ayabe": "綾部",
  "Nantan": "南丹",
  // 兵庫県
  "Sandachō": "三田",
  "Ashiya": "芦屋",
  "Takasago": "高砂",
  "Toyooka": "豊岡",
  "Miki": "三木",
  "Tatsuno": "たつの市",
  "Tamba": "丹波",
  "Ono": "小野",
  "Minamiawaji": "南あわじ",
  "Kasai": "加西",
  "Awaji": "淡路",
  "Sumoto": "洲本",
  "Katō": "加東",
  "Tamba-Sasayama": "丹波篠山",
  "Nishiwaki": "西脇",
  "Shisō": "宍粟",
  "Inami": "稲美",
  "Aioi": "相生",
  "Yabu": "養父",
  // 和歌山県
  "Tanabe": "田辺",
  "Hashimoto": "橋本",
  "Kinokawa": "紀の川",
  "Iwade": "岩出",
  "Kainan": "海南",
  "Arida": "有田",
  "Gobō": "御坊",
  "Shirahama": "白浜",
  // 大阪府
  "Minoh": "箕面",
  "Daitō": "大東",
  "Kadoma": "門真",
  "Matsubara": "松原",
  "Tondabayashichō": "富田林",
  "Habikino": "羽曳野",
  "Ikeda": "池田",
  "Kawachi-Nagano": "河内長野",
  "Izumisano": "泉佐野",
  "Settsu": "摂津",
  "Kaizuka": "貝塚",
  "Katano": "交野",
  "Izumiōtsu": "泉大津",
  "Fujiidera": "藤井寺",
  "Sennan": "泉南",
  "Takaishi": "高石",
  "Shijōnawate": "四條畷",
  "Hannan": "阪南",
  // 奈良県
  "Kashihara-shi": "橿原",
  "Ikoma": "生駒",
  "Yamatokōriyama": "大和郡山",
  "Kashiba": "香芝",
  "Tenri": "天理",
  "Yamato-Takada": "大和高田",
  "Sakurai": "桜井",
  "Katsuragi": "葛城",
  "Tawaramoto": "田原本",
  "Gojō": "五條",
  "Gose": "御所",
  "Oji": "王寺",
  "Kanmaki": "上牧",
  // 滋賀県
  "Nagahama": "長浜",
  "Hikone": "彦根",
  "Kōka": "甲賀",
  "Moriyama": "守山",
  "Ōmihachiman": "近江八幡",
  "Rittō": "栗東",
  "Yasu": "野洲",
  "Takashima": "高島",

  // ══ CHARGE 3: 中国・四国・九州・沖縄 — 158 weitere Gemeinden ══════════════════════════════
  // 山口県
  "Iwakuni": "岩国",
  "Hōfu": "防府",
  "Sanyōonoda": "山陽小野田",
  "Kudamatsu": "下松",
  "Hikari": "光市",
  "Hagi": "萩市",
  "Nagato": "長門",
  "Yanai": "柳井",
  "Mine": "美祢",
  // 岡山県
  "Tsuyama": "津山",
  "Sōja": "総社",
  "Tamano": "玉野",
  "Kasaoka": "笠岡",
  "Akaiwa": "赤磐",
  "Maniwa": "真庭",
  "Ibara": "井原",
  "Setouchi": "瀬戸内",
  "Asakuchi": "浅口",
  "Bizen": "備前",
  "Takahashi": "高梁",
  "Niimi": "新見",
  // 島根県
  "Hamada": "浜田",
  "Masuda": "益田",
  "Yasugichō": "安来",
  "Unnan": "雲南",
  "Gōtsuchō": "江津",
  // 広島県
  "Onomichi": "尾道",
  "Hatsukaichi": "廿日市",
  "Mihara": "三原",
  "Fuchūchō": "府中市",
  "Shōbara": "庄原",
  "Aki-takata": "安芸高田",
  "Ōtake": "大竹",
  "Takehara": "竹原",
  "Kumano": "熊野",
  "Etajima": "江田島",
  // 鳥取県
  "Kurayoshi": "倉吉",
  "Sakaiminato": "境港",
  // 徳島県
  "Anan": "阿南",
  "Yoshinogawa": "吉野川",
  "Komatsushimachō": "小松島",
  "Awa": "阿波",
  "Mima": "美馬",
  "Ishii": "石井",
  // 愛媛県
  "Niihama": "新居浜",
  "Saijō": "西条",
  "Shikokuchūō": "四国中央",
  "Uwajima": "宇和島",
  "Ōzu": "大洲",
  "Masaki-chō": "松前",
  "Iyo": "伊予",
  "Tōon": "東温",
  "Yawatahama": "八幡浜",
  // 香川県
  "Marugame": "丸亀",
  "Mitoyo": "三豊",
  "Kan’onjichō": "観音寺",
  "Sakaidechō": "坂出",
  "Zentsujichó": "善通寺",
  "Higashikagawa": "東かがわ",
  "Tadotsu": "多度津",
  // 高知県
  "Nankoku": "南国",
  "Tosa": "土佐",
  "Ino": "いの町",
  "Susaki": "須崎",
  // 佐賀県
  "Karatsu": "唐津",
  "Tosu": "鳥栖",
  "Ogi": "小城",
  "Kashima": "鹿島",
  // 大分県
  "Beppu": "別府",
  "Nakatsu": "中津",
  "Saiki": "佐伯",
  "Hita": "日田",
  "Usuki": "臼杵",
  "Yufu": "由布",
  "Hiji": "日出",
  "Kitsuki": "杵築",
  "Kunisaki": "国東",
  "Bungo-Takada-shi": "豊後高田",
  // 宮崎県
  "Nobeoka": "延岡",
  "Hyūga": "日向",
  "Nichinan": "日南",
  "Kobayashi": "小林",
  "Saito": "西都",
  "Kushima": "串間",
  // 熊本県
  "Amakusa": "天草",
  "Tamana": "玉名",
  "Kōshi": "合志",
  "Uki": "宇城",
  "Arao": "荒尾",
  "Yamaga": "山鹿",
  "Kikuchi": "菊池",
  "Uto": "宇土",
  "Hitoyoshi": "人吉",
  "Aso": "阿蘇",
  "Minamata": "水俣",
  // 福岡県
  "Iizuka": "飯塚",
  "Kasuga": "春日",
  "Ōmuta": "大牟田",
  "Chikushino-shi": "筑紫野",
  "Ōnojō": "大野城",
  "Itoshima": "糸島",
  "Munakata": "宗像",
  "Dazaifu": "太宰府",
  "Yukuhashi": "行橋",
  "Fukutsu": "福津",
  "Yanagawa": "柳川",
  "Yame": "八女",
  "Ogōri": "小郡",
  "Nōgata": "直方",
  "Asakura": "朝倉",
  "Chikugo": "筑後",
  "Shime": "志免",
  "Tagawa": "田川",
  "Nakama": "中間",
  "Umi": "宇美",
  "Kanda": "苅田",
  "Miyama": "みやま市",
  "Shingū": "新宮",
  "Ōkawa": "大川",
  "Sasaguri": "篠栗",
  "Sue": "須恵",
  "Ukiha": "うきは市",
  "Miyawaka": "宮若",
  "Buzen": "豊前",
  // 長崎県
  "Isahaya": "諫早",
  "Ōmura": "大村",
  "Shimabara": "島原",
  "Minamishimabara": "南島原",
  "Unzen": "雲仙",
  "Gotō": "五島",
  "Togitsu": "時津",
  "Hirado": "平戸",
  "Saikai": "西海",
  "Iki": "壱岐",
  "Matsuura": "松浦",
  // 鹿児島県
  "Kirishima": "霧島",
  "Kanoya": "鹿屋",
  "Aira": "姶良",
  "Ibusuki": "指宿",
  "Minamikyushu": "南九州",
  "Minamisatsuma": "南さつま",
  "Shibushi": "志布志",
  "Ichikikushikino": "いちき串木野",
  "Isa": "伊佐",
  "Makurazaki": "枕崎",
  "Akune": "阿久根",
  // 沖縄県
  "Uruma": "うるま市",
  "Urasoe": "浦添",
  "Ginowan": "宜野湾",
  "Tomigusuku": "豊見城",
  "Nago": "名護",
  "Itoman": "糸満",
  "Nanjō": "南城",
  "Yomitan": "読谷",
  "Nishihara": "西原",
  "Yaese": "八重瀬",
  "Chatan": "北谷",
  "Nakagusuku": "中城",

  // ══ CHARGE 4a: 105 ORTE, DIE KEINE GEMEINDESITZE SIND ═══════════════════════
  // ?
  "Tanashichō": "田無（西東京市）",
  "Akihabara": "秋葉原（千代田区）",
  "Yotsuya": "四谷（新宿区）",
  "Maebaru-chūō": "前原中央（糸島市）",
  "Ōjima": "大島（江東区）",
  "Asakusa": "浅草（台東区）",
  "Kokubu-matsuki": "国分松木（霧島市）",
  "Arashiyama": "嵐山（京都市右京区）",
  "Takashimadaira": "高島平（板橋区）",
  "Toyosu": "豊洲（江東区）",
  "Hirai": "平井（江戸川区）",
  "Morohongō": "毛呂本郷（毛呂山町）",
  "Aobadai": "青葉台（横浜市青葉区）",
  "Tsuma": "妻（西都市）",
  "Haruta": "春田（名古屋市中川区）",
  "Akatsuka": "赤塚（板橋区）",
  "Narimasu": "成増（板橋区）",
  "Machiya": "町屋（荒川区）",
  "Horikiri": "堀切（葛飾区）",
  "Aoto": "青戸（葛飾区）",
  "Kurihashi": "栗橋（久喜市）",
  "Kachidoki": "勝どき（中央区）",
  "Funabori": "船堀（江戸川区）",
  "Hikarigaoka": "光が丘（練馬区）",
  "Tōyō": "東陽（江東区）",
  "Ogikubo": "荻窪（杉並区）",
  "Sakuradai": "桜台（練馬区）",
  "Nakatsukuma": "中津隈（みやき町）",
  "Yoyogi": "代々木（渋谷区）",
  "Ukima": "浮間（北区）",
  "Kamata": "蒲田（大田区）",
  "Takanawa": "高輪（港区）",
  "Ōizumimachi": "大泉（練馬区）",
  "Nishiarai": "西新井（足立区）",
  // 兵庫県
  "Wadayama": "和田山（朝来市）",
  // 北海道
  "Kamiiso": "上磯（北斗市）",
  // 千葉県
  "Ōami": "大網（千葉県）",
  "Sawara": "佐原（香取市）",
  "Yōkaichiba": "八日市場（匝瑳市）",
  "Makuhari": "幕張（千葉市）",
  "Omigawa": "小見川（香取市）",
  "Narutō": "成東（山武市）",
  "Yokoshiba": "横芝（千葉県）",
  // 埼玉県
  "Yono": "与野（さいたま市）",
  "Kamifukuoka": "上福岡（ふじみ野市）",
  "Shōbu": "菖蒲（久喜市）",
  // 大分県
  "Tsurusaki": "鶴崎（大分市）",
  "Mie": "三重町（豊後大野市）",
  // 奈良県
  "Hōryūji": "法隆寺（斑鳩町）",
  // 宮城県
  "Furukawa": "古川（大崎市）",
  "Yamoto": "矢本（東松島市）",
  "Yoshioka": "吉岡（宮城県大和町）",
  // 富山県
  "Gohyakkoku": "五百石（立山町）",
  // 山口県
  "Tokuyama": "徳山（周南市）",
  "Onoda": "小野田（山口県）",
  // 山梨県
  "Ryūō": "竜王（甲斐市）",
  "Isawa": "石和（笛吹市）",
  "Enzan": "塩山（甲州市）",
  // 岐阜県
  "Takada": "高田（養老町）",
  // 岡山県
  "Hayashino": "林野（美作市）",
  // 岩手県
  "Mizusawa": "水沢（奥州市）",
  "Hizume": "日詰（紫波町）",
  // 広島県
  "Gion": "祇園（広島市）",
  "Innoshima": "因島（尾道市）",
  // 愛媛県
  "Uwa": "宇和（西予市）",
  // 愛知県
  "Sobue": "祖父江（稲沢市）",
  "Toyohama": "豊浜（南知多町）",
  // 新潟県
  "Shirone": "白根（新潟市）",
  "Maki": "巻（新潟市西蒲区）",
  "Arai": "新井（妙高市）",
  // 東京都
  "Yokota": "横田（武蔵村山市）",
  "Hakonegasaki": "箱根ヶ崎（瑞穂町）",
  // 栃木県
  "Imaichi": "今市（日光市）",
  "Kuroiso": "黒磯（那須塩原市）",
  "Ujiie": "氏家（さくら市）",
  "Tanuma": "田沼（佐野市）",
  // 沖縄県
  "Gushikawa": "具志川（うるま市）",
  "Hirara": "平良（宮古島市）",
  "Ishikawa": "石川（うるま市）",
  // 熊本県
  "Matsubase": "松橋（宇城市）",
  // 神奈川県
  "Kurihama": "久里浜（横須賀市）",
  // 福井県
  "Takefu": "武生（越前市）",
  "Maruoka": "丸岡（坂井市）",
  "Mikuni": "三国（坂井市）",
  // 福岡県
  "Amagi": "甘木（朝倉市）",
  // 秋田県
  "Ōmagari": "大曲（大仙市）",
  "Hanawa": "花輪（鹿角市）",
  "Tennō": "天王（潟上市）",
  // 茨城県
  "Shimodate": "下館（筑西市）",
  "Iwai": "岩井（坂東市）",
  "Hasaki": "波崎（神栖市）",
  "Iwase": "岩瀬（桜川市）",
  "Tomobe": "友部（笠間市）",
  "Fujishiro": "藤代（取手市）",
  "Ishige": "石下（常総市）",
  // 長野県
  "Hotaka": "穂高（安曇野市）",
  // 静岡県
  "Sagara": "相良（牧之原市）",
  // 香川県
  "Takinomiya": "滝宮（綾川町）",
  // 高知県
  "Nakamura": "中村（四万十市）",
  "Shimoda": "下田（四万十市）",
  // 鹿児島県
  "Naze": "名瀬（奄美市）",
  "Kushikino": "串木野（鹿児島県）",
  "Ijūin": "伊集院（日置市）",
  "Kajiki": "加治木（姶良市）",

  // ══ CHARGE 5: SIEBEN GEMEINDEN, DIE DIE SITEMAP NICHT BEWIRBT ═════════════════
  // Indexierbar, selbstkanonisch, ohne Zeile — und darum mit lateinischem Namen.
  "Kazuno": "鹿角",
  "Furano": "富良野",
  "Shōwa": "昭和町",
  "Shisui": "酒々井",
  "Takanabe": "高鍋",
  // ══ CHARGE 6: 47 GEMEINDEN, DEREN SEITE UNTER DEM NAMEN IHRES SITZES LIEGT ═══════
  //
  // GeoNames fuehrt eine Gemeinde oft unter dem Namen des Ortsteils, in dem ihr Rathaus
  // steht. 戸田市 steht als „Shimotoda“ (下戸田), 東近江市 als „Youkaichi“ (八日市, die 2005
  // aufgeloeste Stadt), 甲賀市 als „Minakuchichō-matoba“. Ich hatte diese 140 Slugs als
  // Adressfragmente eingeordnet und beiseitegelegt — falsch: 86 davon sind die EINZIGE Seite
  // einer heutigen Gemeinde.
  //
  // Dass die Seite die Gemeinde IST und nicht ihren Ortsteil, sagen drei unabhaengige
  // Messungen, die auf dieselben 47 kommen:
  //   (1) Entfernung zum Rathaus unter 2 km (Wikidata P625),
  //   (2) die Einwohnerzahl des Bestandssatzes im 15-%-Band der Gemeinde,
  //   (3) live geprueft: der Slug der Gemeinde selbst fuehrt zu keiner beworbenen Seite.
  // Wo (3) auf eine fremde Seite zeigte (`misato-saitama` fuer 美里町 宮城県, `kami` fuer
  // 加美町, `tokai` fuer 東海村), entschied wieder die Einwohnerzahl — 367 km und 113.787
  // gegen 37.700 sind ein anderer Ort, kein Zwilling.
  //
  // FUENF Gemeinden sind darum NICHT hier: 甲賀市, 合志市, 常総市, 常陸大宮市 und 宍粟市 haben
  // ihre eigene beworbene Seite (koka, koshi, joso, hitachiomiya, shiso) MIT Absatz. Ihre
  // zweite Seite bekommt keinen Namen — zwei Seiten mit demselben Namen sind genau das, was
  // der Waechter „ein Name, den ZWEI Staedte tragen“ verhindert.
  //
  // Die Form (市/町/村) faellt wie immer, ausser mit benanntem Grund — gemessen gegen alle
  // 1.705 heutigen Gemeinden. SIEBZEHN behalten sie: dreizehn nach dieser Messung, VIER weitere
  // erst nach der Gegenlesung — 播磨町, 長岡京市, 南風原町, 加美町. Die Messung kann sie nicht
  // finden, weil der gleichnamige Gegenstand KEINE Gemeinde ist (eine alte Provinz, eine
  // Hauptstadt des 8. Jahrhunderts, ein Kreis). Die Gruende stehen einzeln am Testende.
  //
  // DER PREIS DIESER CHARGE, gemessen und bewusst bezahlt: nachgeschlagen wird ueber den NAMEN,
  // nicht ueber den Slug, und Charge 6 bringt gattungshafte Schluessel ein — `Honmachi` tragen
  // 28 japanische Bestandssaetze, `Yamashita` 26, `Ishigami` 17, `Ogawa` 15. Jeder von ihnen
  // erbt damit den Gemeindenamen des groessten. Gemessen am 08.10.2026 erreicht KEINER dieser
  // Zweitsaetze 20.000 Einwohner (groesster: Ogawa/奈良 15.215), hat also keine indexierbare
  // Seite, und alle teilen den Slug des Gewinners — der Schaden bleibt auf Nachbarlisten und
  // die Suche beschraenkt. Dafuer bekommt 八代市 mit 122.134 Einwohnern seinen Namen.
  "Shimotoda": "戸田",
  "Honmachi": "八代",
  "Youkaichi": "東近江",
  "Matsutō": "白山市",
  "Kōtari": "長岡京市",
  "Nihommatsu": "二本松",
  "Imarichō-kō": "伊万里",
  "Ogawa": "東浦",
  "Nihammatsu": "寒川",
  "Shido": "さぬき市",
  "Morowa": "東郷",
  "Nakatogari": "長泉",
  "Obita": "長与",
  "Kanegusuku": "南風原町",
  "Minawa": "愛川",
  "Funaishikawa": "東海村",
  "Maibara": "米原",
  "Kamizawa": "函南",
  "Sugai": "精華",
  "Yakami": "藍住",
  "Higashinozoe": "播磨町",
  "Hikiso": "広陵",
  "Ikaruga": "太子町",
  "Yamashita": "香南",
  "Ōdachō-ōda": "大田市",
  "Fushimi": "清水町",
  "Kanzakimachi-kanzaki": "神埼",
  "Minase": "島本",
  "Yurigaoka": "岡垣",
  "Ishigami": "上里",
  "Kaitaichi": "海田",
  "Kimokawa": "猪名川",
  "Hōshakuji": "高根沢",
  "Miyaodai": "水巻",
  "Tosayamadachō-nakano": "香美市",
  "Kinoshita": "箕輪",
  "Ōyanomachi-noboritate": "上天草",
  "Kogota-ekimae": "美里町",
  "Ōkawara": "大河原",
  "Tatsuno-kita": "三郷町",
  "Takabō": "北島",
  "Saikū": "明和町",
  "Kurono": "大野町",
  "Higashigō": "白石町",
  "Shizunai-furukawachō": "新ひだか町",
  "Naka-niida": "加美町",
  "Mombetsu": "紋別",

};
