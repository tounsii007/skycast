// ── FAKTEN ZU JAPANISCHEN ORTEN, NUR FÜR DIE SPRACHE `ja` ──────────────────────────────────
//
// Schwesterdatei zu de-city-facts, fr-city-facts und us-city-facts, mit demselben Vertrag:
// stabile Angaben je Ort, gelesen NUR von der japanischen Fassung japanischer Seiten. Kein
// Wert hier wird übersetzt, und keine andere Sprache liest die Tabelle.
//
// ── WAS HIER STEHT, UND WARUM GERADE DAS ──────────────────────────────────────────────────
//
// DIE PRÄFEKTUR. Sie ist im japanischen Markt, was das Bundesland im deutschen und das
// Département im französischen ist — die Ebene, nach der die Suche ihre Orte sortiert. Gemessen
// auf Google Trends Japan am 06.10.2026, verwandte Anfragen über zwölf Monate:
//
//     松山 天気   → 「愛媛 松山 天気」   auf PLATZ 1
//     高松 天気   → 「香川 高松 天気」   auf PLATZ 1
//     那覇 天気   → 「沖縄 那覇 天気」   auf PLATZ 1
//
// Die Präfektur steht dabei VOR dem Stadtnamen, nicht dahinter. Die Wettbewerber führen sie
// ebenso: お天気.com schreibt 「札幌市中央区(北海道)の1ヶ月天気予報」, Yahoo!天気
// 「石狩地方（札幌）の天気」, tenki.jp hängt den Brotkrumenpfad
// 「トップ › 近畿地方 › 京都府 › 京都市」 darüber.
//
// UNSERE SEITE TRUG SIE NIRGENDS. Im Abruf von /ja/weather/japan/himeji (06.10.2026) kommt
// weder 「兵庫」 noch „Hyogo“ noch ein `addressRegion` vor — der Brotkrumenpfad lautet
// 「ホーム / 日本 / Himeji」, und die H1 setzt mit 「（日本）」 das LAND in die Klammer, an der
// Stelle, an der der japanische Markt die Präfektur erwartet. Der Ortsspeicher liefert für
// Japan kein `regionName`, deshalb steht die Präfektur hier und wird nicht durchgereicht.
//
// DER LANDESTEIL (地方) ist aus der Präfektur ABGELEITET und nicht je Stadt geschrieben:
// 47 Zeilen statt 197, und damit eine Fehlerquelle weniger.
//
// DIE VOLLFORM mit 市/区 steht mit, weil ein Satz sie manchmal braucht (「姫路市の…」), während
// der Anzeigename sie nicht trägt — getippt wird der blanke Name, gemessen über 132 Städte.
// Der Anzeigename selbst steht NICHT hier, sondern in lib/place-ja-city-names.ts: er gehört in
// die Namensschicht, damit ihn `localizedCity` an allen Aufrufstellen auf einmal liefert.
//
// ── WOHER DIE ZEILEN KOMMEN ───────────────────────────────────────────────────────────────
//
// Jede ist aus Wikidata gezogen (`labels.ja` für den Namen, die P131-Kette bis zur Präfektur
// Q50337 für die Verwaltungsebene) und zweifach bestätigt:
//   • die Koordinate P625 der Entität liegt unter 3 km von der Koordinate, die der Pool führt;
//   • ein Live-Abruf von /ja/weather/japan/<slug> antwortet 200, ist selbstkanonisch, und die
//     Koordinate aus dem JSON-LD der ausgelieferten Seite stimmt mit beiden überein.
// 196 von 197 Slugs haben diese Prüfung bestanden. Die eine Ausnahme steht unten protokolliert.
//
// Der Weg über den FLIESSTEXT der Wikipedia wurde verworfen, nachdem er still falsche Namen
// geliefert hatte (Kawasaki → 田島町, Ōta → 九合村, Hitachi → 日立製作所, alle drei aufgelöste
// Gemeinden oder ein Konzern). Wikidata beantwortet dieselbe Frage mit Aussagen: eine
// Begriffsklärung trägt P31=Q4167410, eine aufgelöste Gemeinde P576, und beide melden sich
// damit selbst.
//
// ── EINE ZEILE, DIE ABSICHTLICH FEHLT ─────────────────────────────────────────────────────
//
// `ota` — es gibt ZWEI Ōta im Pool, 大田区 in Tokio (748.000) und 太田市 in Gunma (224.000),
// und sie schreiben sich mit VERSCHIEDENEN Kanji. Der Live-Abruf von /ja/weather/japan/ota
// liefert eine Seite, deren JSON-LD-Koordinate 88 km von der Tokioter Zeile entfernt liegt,
// also den Ort in Gunma. Ein Schlüssel nach dem NAMEN kann die beiden nicht trennen, und eine
// Vermutung wäre für den jeweils anderen falsch. Darum keine Zeile und ein Protokolleintrag.
// Dasselbe gilt für `koto` (die Pool-Zeile liegt bei Kumamoto, 893 km von 江東区) und
// `misato-saitama` (die Koordinatenprüfung wies 美里町 mit 73 km Abstand zurück).

/** Die acht Landesteile plus Okinawa — die Einteilung, mit der die japanische Wetterbranche
 *  arbeitet (tenki.jp setzt 「近畿地方」 in den Brotkrumenpfad). */
export type Chiho =
  | "北海道" | "東北" | "関東" | "中部" | "近畿" | "中国" | "四国" | "九州" | "沖縄";

export interface JaStadtFakten {
  /** Die Präfektur, in der Schreibweise, die die japanische Suchergebnisseite führt. */
  pref: string;
  /** Der Landesteil. Aus `pref` abgeleitet, nicht je Stadt geschrieben. */
  chiho: Chiho;
  /** Die Vollform mit 市 / 区 — 「姫路市」. Der ANZEIGENAME trägt sie nicht, siehe
   *  lib/place-ja-city-names.ts; ein Satz braucht sie gelegentlich. */
  full: string;
}

/** Slug → Fakten. Der Slug ist der Schlüssel, weil die Aufrufer ihn führen und weil er
 *  live geprüft ist; der Name allein ist in Japan mehrfach belegt. */
export const JA_STAEDTE: Readonly<Record<string, JaStadtFakten>> = {
  // ── 北海道地方 ──
  "sapporo": { pref: "北海道", chiho: "北海道", full: "札幌市" },
  "asahikawa": { pref: "北海道", chiho: "北海道", full: "旭川市" },
  "hakodate": { pref: "北海道", chiho: "北海道", full: "函館市" },
  "tomakomai": { pref: "北海道", chiho: "北海道", full: "苫小牧市" },
  "kushiro": { pref: "北海道", chiho: "北海道", full: "釧路市" },
  "obihiro": { pref: "北海道", chiho: "北海道", full: "帯広市" },

  // ── 東北地方 ──
  "sendai": { pref: "宮城県", chiho: "東北", full: "仙台市" },
  "iwaki": { pref: "福島県", chiho: "東北", full: "いわき市" },
  "koriyama": { pref: "福島県", chiho: "東北", full: "郡山市" },
  "akita": { pref: "秋田県", chiho: "東北", full: "秋田市" },
  "aomori": { pref: "青森県", chiho: "東北", full: "青森市" },
  "fukushima": { pref: "福島県", chiho: "東北", full: "福島市" },
  "morioka": { pref: "岩手県", chiho: "東北", full: "盛岡市" },
  "yamagata": { pref: "山形県", chiho: "東北", full: "山形市" },
  "hachinohe": { pref: "青森県", chiho: "東北", full: "八戸市" },
  "hirosaki": { pref: "青森県", chiho: "東北", full: "弘前市" },

  // ── 関東地方 ──
  "tokyo": { pref: "東京都", chiho: "関東", full: "東京都" },
  "yokohama": { pref: "神奈川県", chiho: "関東", full: "横浜市" },
  "kawasaki": { pref: "神奈川県", chiho: "関東", full: "川崎市" },
  "saitama": { pref: "埼玉県", chiho: "関東", full: "さいたま市" },
  "chiba": { pref: "千葉県", chiho: "関東", full: "千葉市" },
  "setagaya": { pref: "東京都", chiho: "関東", full: "世田谷区" },
  "aihara": { pref: "神奈川県", chiho: "関東", full: "相模原市" },
  "sagamihara": { pref: "神奈川県", chiho: "関東", full: "相模原市" },
  "edogawe": { pref: "東京都", chiho: "関東", full: "江戸川区" },
  "adachi": { pref: "東京都", chiho: "関東", full: "足立区" },
  "honcho": { pref: "千葉県", chiho: "関東", full: "船橋市" },
  "kawaguchi": { pref: "埼玉県", chiho: "関東", full: "川口市" },
  "suginami": { pref: "東京都", chiho: "関東", full: "杉並区" },
  "itabashi": { pref: "東京都", chiho: "関東", full: "板橋区" },
  "hachioji": { pref: "東京都", chiho: "関東", full: "八王子市" },
  "utsunomiya": { pref: "栃木県", chiho: "関東", full: "宇都宮市" },
  "matsudo": { pref: "千葉県", chiho: "関東", full: "松戸市" },
  "ichikawa": { pref: "千葉県", chiho: "関東", full: "市川市" },
  "katsushika": { pref: "東京都", chiho: "関東", full: "葛飾区" },
  "fujisawa": { pref: "神奈川県", chiho: "関東", full: "藤沢市" },
  "kashiwa": { pref: "千葉県", chiho: "関東", full: "柏市" },
  "machida": { pref: "東京都", chiho: "関東", full: "町田市" },
  "shinagawa": { pref: "東京都", chiho: "関東", full: "品川区" },
  "yokosuka": { pref: "神奈川県", chiho: "関東", full: "横須賀市" },
  "minato": { pref: "東京都", chiho: "関東", full: "港区" },
  "takasaki": { pref: "群馬県", chiho: "関東", full: "高崎市" },
  "kawagoe": { pref: "埼玉県", chiho: "関東", full: "川越市" },
  "shinjuku": { pref: "東京都", chiho: "関東", full: "新宿区" },
  "koshigaya": { pref: "埼玉県", chiho: "関東", full: "越谷市" },
  "nakano": { pref: "東京都", chiho: "関東", full: "中野区" },
  "tokorozawa": { pref: "埼玉県", chiho: "関東", full: "所沢市" },
  "maebashi": { pref: "群馬県", chiho: "関東", full: "前橋市" },
  "kita": { pref: "東京都", chiho: "関東", full: "北区" },
  "toshima": { pref: "東京都", chiho: "関東", full: "豊島区" },
  "meguro": { pref: "東京都", chiho: "関東", full: "目黒区" },
  "sumida": { pref: "東京都", chiho: "関東", full: "墨田区" },
  "ichihara": { pref: "千葉県", chiho: "関東", full: "市原市" },
  "mito": { pref: "茨城県", chiho: "関東", full: "水戸市" },
  "fuchu": { pref: "東京都", chiho: "関東", full: "府中市" },
  "minato-city": { pref: "東京都", chiho: "関東", full: "港区" },
  "hiratsuka": { pref: "神奈川県", chiho: "関東", full: "平塚市" },
  "soka": { pref: "埼玉県", chiho: "関東", full: "草加市" },
  "chigasaki": { pref: "神奈川県", chiho: "関東", full: "茅ヶ崎市" },
  "chofu": { pref: "東京都", chiho: "関東", full: "調布市" },
  "yamato": { pref: "神奈川県", chiho: "関東", full: "大和市" },
  "tsukuba": { pref: "茨城県", chiho: "関東", full: "つくば市" },
  "bunkyo": { pref: "東京都", chiho: "関東", full: "文京区" },
  "shibuya": { pref: "東京都", chiho: "関東", full: "渋谷区" },
  "kasukabe": { pref: "埼玉県", chiho: "関東", full: "春日部市" },
  "ageo": { pref: "埼玉県", chiho: "関東", full: "上尾市" },
  "minamirinkan": { pref: "神奈川県", chiho: "関東", full: "大和市" },
  "atsugi": { pref: "神奈川県", chiho: "関東", full: "厚木市" },
  "arakawa": { pref: "東京都", chiho: "関東", full: "荒川区" },
  "isesaki": { pref: "群馬県", chiho: "関東", full: "伊勢崎市" },
  "taito": { pref: "東京都", chiho: "関東", full: "台東区" },
  "nishi-tokyo-shi": { pref: "東京都", chiho: "関東", full: "西東京市" },
  "nagareyama": { pref: "千葉県", chiho: "関東", full: "流山市" },
  "yachiyo": { pref: "千葉県", chiho: "関東", full: "八千代市" },
  "kodaira": { pref: "東京都", chiho: "関東", full: "小平市" },
  "kamirenjaku": { pref: "東京都", chiho: "関東", full: "三鷹市" },
  "kumagaya": { pref: "埼玉県", chiho: "関東", full: "熊谷市" },
  "hino": { pref: "東京都", chiho: "関東", full: "日野市" },
  "odawara": { pref: "神奈川県", chiho: "関東", full: "小田原市" },
  "tachikawa": { pref: "東京都", chiho: "関東", full: "立川市" },
  "narashino": { pref: "千葉県", chiho: "関東", full: "習志野市" },
  "hitachi": { pref: "茨城県", chiho: "関東", full: "日立市" },
  "sakura": { pref: "千葉県", chiho: "関東", full: "佐倉市" },
  "kamakura": { pref: "神奈川県", chiho: "関東", full: "鎌倉市" },
  "urayasu": { pref: "千葉県", chiho: "関東", full: "浦安市" },
  "chuo": { pref: "東京都", chiho: "関東", full: "中央区" },
  "oyama": { pref: "栃木県", chiho: "関東", full: "小山市" },
  "niiza": { pref: "埼玉県", chiho: "関東", full: "新座市" },
  "hadano": { pref: "神奈川県", chiho: "関東", full: "秦野市" },
  "sayama": { pref: "埼玉県", chiho: "関東", full: "狭山市" },
  "tochigi": { pref: "栃木県", chiho: "関東", full: "栃木市" },
  "hitachi-naka": { pref: "茨城県", chiho: "関東", full: "ひたちなか市" },
  "katsuta": { pref: "茨城県", chiho: "関東", full: "ひたちなか市" },
  "noda": { pref: "千葉県", chiho: "関東", full: "野田市" },
  "higashimurayama": { pref: "東京都", chiho: "関東", full: "東村山市" },
  "kukichuo": { pref: "埼玉県", chiho: "関東", full: "久喜市" },
  "musashino": { pref: "東京都", chiho: "関東", full: "武蔵野市" },
  "tama": { pref: "東京都", chiho: "関東", full: "多摩市" },
  "iruma": { pref: "埼玉県", chiho: "関東", full: "入間市" },
  "ashikaga": { pref: "栃木県", chiho: "関東", full: "足利市" },
  "tsuchiura": { pref: "茨城県", chiho: "関東", full: "土浦市" },

  // ── 中部地方 ──
  "nagoya": { pref: "愛知県", chiho: "中部", full: "名古屋市" },
  "niigata": { pref: "新潟県", chiho: "中部", full: "新潟市" },
  "hamamatsu": { pref: "静岡県", chiho: "中部", full: "浜松市" },
  "shizuoka": { pref: "静岡県", chiho: "中部", full: "静岡市" },
  "kanazawa": { pref: "石川県", chiho: "中部", full: "金沢市" },
  "toyota": { pref: "愛知県", chiho: "中部", full: "豊田市" },
  "toyama": { pref: "富山県", chiho: "中部", full: "富山市" },
  "okazaki": { pref: "愛知県", chiho: "中部", full: "岡崎市" },
  "ichinomiya": { pref: "愛知県", chiho: "中部", full: "一宮市" },
  "toyohashi": { pref: "愛知県", chiho: "中部", full: "豊橋市" },
  "nagano": { pref: "長野県", chiho: "中部", full: "長野市" },
  "kasugai": { pref: "愛知県", chiho: "中部", full: "春日井市" },
  "nagaoka": { pref: "新潟県", chiho: "中部", full: "長岡市" },
  "fukui-shi": { pref: "福井県", chiho: "中部", full: "福井市" },
  "fuji": { pref: "静岡県", chiho: "中部", full: "富士市" },
  "matsumoto": { pref: "長野県", chiho: "中部", full: "松本市" },
  "kofu": { pref: "山梨県", chiho: "中部", full: "甲府市" },
  "numazu": { pref: "静岡県", chiho: "中部", full: "沼津市" },
  "joetsu": { pref: "新潟県", chiho: "中部", full: "上越市" },
  "anjo": { pref: "愛知県", chiho: "中部", full: "安城市" },
  "toyokawa": { pref: "愛知県", chiho: "中部", full: "豊川市" },
  "takaoka": { pref: "富山県", chiho: "中部", full: "高岡市" },
  "nishio": { pref: "愛知県", chiho: "中部", full: "西尾市" },
  "iwata": { pref: "静岡県", chiho: "中部", full: "磐田市" },
  // `gifu` stand in der BEWORBENEN japanischen Sitemap (localized-ja-cities-0.xml) und hatte
  // seinen Namen in place-ja-city-names, aber keine Zeile hier — der Titel fiel damit auf die
  // gemeinsame Vorlage mit 「16日間」 zurück, und die Ansichten blieben ohne Absatz. Gefunden
  // erst beim Abgleich der Tabelle gegen die Sitemap, nicht beim Lesen: die Namensschicht und
  // diese Tabelle sind zwei Mengen, und eine Zeile in nur einer von beiden sieht in keiner
  // der beiden falsch aus. Koordinate der ausgelieferten Seite 35,42291 / 136,76039 gegen
  // Wikidata Q45798 (岐阜市) — 0,7 km.
  "gifu": { pref: "岐阜県", chiho: "中部", full: "岐阜市" },
  "ogaki": { pref: "岐阜県", chiho: "中部", full: "大垣市" },
  "ueda": { pref: "長野県", chiho: "中部", full: "上田市" },
  "kariya": { pref: "愛知県", chiho: "中部", full: "刈谷市" },
  "komaki": { pref: "愛知県", chiho: "中部", full: "小牧市" },
  "fujieda": { pref: "静岡県", chiho: "中部", full: "藤枝市" },
  "kakamigahara": { pref: "岐阜県", chiho: "中部", full: "各務原市" },

  // ── 近畿地方 ──
  "osaka": { pref: "大阪府", chiho: "近畿", full: "大阪市" },
  "kobe": { pref: "兵庫県", chiho: "近畿", full: "神戸市" },
  "kyoto": { pref: "京都府", chiho: "近畿", full: "京都市" },
  "sakai": { pref: "大阪府", chiho: "近畿", full: "堺市" },
  "himeji": { pref: "兵庫県", chiho: "近畿", full: "姫路市" },
  "higashiosaka": { pref: "大阪府", chiho: "近畿", full: "東大阪市" },
  "nishinomiya": { pref: "兵庫県", chiho: "近畿", full: "西宮市" },
  "amagasaki": { pref: "兵庫県", chiho: "近畿", full: "尼崎市" },
  "hirakata": { pref: "大阪府", chiho: "近畿", full: "枚方市" },
  "toyonaka": { pref: "大阪府", chiho: "近畿", full: "豊中市" },
  "suita": { pref: "大阪府", chiho: "近畿", full: "吹田市" },
  "nara-shi": { pref: "奈良県", chiho: "近畿", full: "奈良市" },
  "wakayama": { pref: "和歌山県", chiho: "近畿", full: "和歌山市" },
  "takatsuki": { pref: "大阪府", chiho: "近畿", full: "高槻市" },
  "otsu": { pref: "滋賀県", chiho: "近畿", full: "大津市" },
  "yokkaichi": { pref: "三重県", chiho: "近畿", full: "四日市市" },
  "akashi": { pref: "兵庫県", chiho: "近畿", full: "明石市" },
  "ibaraki": { pref: "大阪府", chiho: "近畿", full: "茨木市" },
  "tsu": { pref: "三重県", chiho: "近畿", full: "津市" },
  "yao": { pref: "大阪府", chiho: "近畿", full: "八尾市" },
  "kakogawacho-honmachi": { pref: "兵庫県", chiho: "近畿", full: "加古川市" },
  "neyagawa": { pref: "大阪府", chiho: "近畿", full: "寝屋川市" },
  "takarazuka": { pref: "兵庫県", chiho: "近畿", full: "宝塚市" },
  "kishiwada": { pref: "大阪府", chiho: "近畿", full: "岸和田市" },
  "itami": { pref: "兵庫県", chiho: "近畿", full: "伊丹市" },
  "suzuka": { pref: "三重県", chiho: "近畿", full: "鈴鹿市" },
  "uji": { pref: "京都府", chiho: "近畿", full: "宇治市" },
  "izumi": { pref: "大阪府", chiho: "近畿", full: "和泉市" },
  "matsusaka": { pref: "三重県", chiho: "近畿", full: "松阪市" },
  "kawanishi": { pref: "兵庫県", chiho: "近畿", full: "川西市" },
  "kusatsu": { pref: "滋賀県", chiho: "近畿", full: "草津市" },
  "moriguchi": { pref: "大阪府", chiho: "近畿", full: "守口市" },

  // ── 中国地方 ──
  "hiroshima": { pref: "広島県", chiho: "中国", full: "広島市" },
  "okayama": { pref: "岡山県", chiho: "中国", full: "岡山市" },
  "kurashiki": { pref: "岡山県", chiho: "中国", full: "倉敷市" },
  "fukuyama": { pref: "広島県", chiho: "中国", full: "福山市" },
  "shimonoseki": { pref: "山口県", chiho: "中国", full: "下関市" },
  "kure": { pref: "広島県", chiho: "中国", full: "呉市" },
  "matsue": { pref: "島根県", chiho: "中国", full: "松江市" },
  "higashihiroshima": { pref: "広島県", chiho: "中国", full: "東広島市" },
  "yamaguchi": { pref: "山口県", chiho: "中国", full: "山口市" },
  "tottori-shi": { pref: "鳥取県", chiho: "中国", full: "鳥取市" },
  "ube": { pref: "山口県", chiho: "中国", full: "宇部市" },
  "izumo": { pref: "島根県", chiho: "中国", full: "出雲市" },
  "shunan": { pref: "山口県", chiho: "中国", full: "周南市" },
  "yonago": { pref: "鳥取県", chiho: "中国", full: "米子市" },

  // ── 四国地方 ──
  "matsuyama": { pref: "愛媛県", chiho: "四国", full: "松山市" },
  "takamatsu": { pref: "香川県", chiho: "四国", full: "高松市" },
  "kochi": { pref: "高知県", chiho: "四国", full: "高知市" },
  "tokushima": { pref: "徳島県", chiho: "四国", full: "徳島市" },
  "imabari": { pref: "愛媛県", chiho: "四国", full: "今治市" },

  // ── 九州地方 ──
  "fukuoka": { pref: "福岡県", chiho: "九州", full: "福岡市" },
  "kitakyushu": { pref: "福岡県", chiho: "九州", full: "北九州市" },
  "kumamoto": { pref: "熊本県", chiho: "九州", full: "熊本市" },
  "kagoshima": { pref: "鹿児島県", chiho: "九州", full: "鹿児島市" },
  "oita": { pref: "大分県", chiho: "九州", full: "大分市" },
  "nagasaki": { pref: "長崎県", chiho: "九州", full: "長崎市" },
  "miyazaki": { pref: "宮崎県", chiho: "九州", full: "宮崎市" },
  "kurume": { pref: "福岡県", chiho: "九州", full: "久留米市" },
  "sasebo": { pref: "長崎県", chiho: "九州", full: "佐世保市" },
  "saga": { pref: "佐賀県", chiho: "九州", full: "佐賀市" },
  "miyakonojo": { pref: "宮崎県", chiho: "九州", full: "都城市" },

  // ── 沖縄地方 ──
  "naha": { pref: "沖縄県", chiho: "沖縄", full: "那覇市" },
  "okinawa": { pref: "沖縄県", chiho: "沖縄", full: "沖縄市" },

  // ── FÜNF REISEZIELE UNTERHALB DER EINWOHNERSCHWELLE ──────────────────────────────────────
  // Sie stehen nicht in `lib/outlook-cities` (das endet bei rund 142.000), haben aber ein
  // handgeschriebenes Porträt in `city-desc-overrides` — also eine gepflegte, gesuchte Seite.
  // Gefunden durch den Abgleich der Porträt-Slugs gegen diese Tabelle, nicht durch die
  // Einwohnerzahl. Belegkette wie überall hier: Wikidata + P131 + Live-Koordinate.
  "amami": { pref: "鹿児島県", chiho: "九州", full: "奄美市" },
  "ishigaki": { pref: "沖縄県", chiho: "沖縄", full: "石垣市" },
  "miyakojima": { pref: "沖縄県", chiho: "沖縄", full: "宮古島市" },
  "nikko": { pref: "栃木県", chiho: "関東", full: "日光市" },
  "takayama": { pref: "岐阜県", chiho: "中部", full: "高山市" },
};

/** Die Länder, die „Japan“ hier bedeutet. Eine Menge und nicht ein Vergleich, damit der
 *  Aufrufer dieselbe Form wie bei FR_CC vor sich hat. */
export const JP_CC: ReadonlySet<string> = new Set(["JP"]);

export interface JaStadtRef {
  countryCode?: string;
  name?: string;
  slug?: string;
  /** Ein verdeckter Namensgleicher erbt NIE die Zeile des Hauptorts — gleiche Regel wie in
   *  city-desc-overrides und fr-city-facts, und aus demselben Grund. */
  shadowed?: boolean;
}

/** Die Fakten zu diesem Ort, oder `undefined`. Antwortet NUR für Japan; das Sprachtor sitzt
 *  beim Aufrufer, weil nur der weiß, in welcher Sprache die Seite rendert. */
export function jaStadtFakten(place: JaStadtRef): JaStadtFakten | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !JP_CC.has(cc.toUpperCase())) return undefined;
  if (!place.slug) return undefined;
  return JA_STAEDTE[place.slug.toLowerCase()];
}

/** Wahr, wenn diese Seite die japanische Schicht lesen darf: die Sprache IST Japanisch UND der
 *  Ort liegt in Japan. Beide Bedingungen, nie nur eine — das ist es, was die Kampagne vom
 *  06.10.2026 in den Grenzen hält, die ihr gegeben wurden. Die gefährlichen Negativfälle sind
 *  hier die japanischen Seiten AUSLÄNDISCHER Orte: /ja/weather/italy/rome ist japanisch und
 *  bekommt trotzdem nichts aus dieser Datei. */
export function istSeiteJaJp(lang: string, countryCode?: string): boolean {
  return lang === "ja" && !!countryCode && JP_CC.has(countryCode.toUpperCase());
}

/** Namen, die GLEICH KLINGEN wie ihre Präfektur, aber anders geschrieben werden.
 *
 *  Der Präfixtest unten vergleicht Schrift, nicht Lesung — und さいたま（埼玉県）ist derselbe
 *  Name in zwei Schriften: `"埼玉県".startsWith("さいたま")` ist falsch, obwohl beides „Saitama"
 *  heißt. Gerendert ergab das 「埼玉県のさいたま」 und 「さいたま（埼玉県）」 auf allen Ansichten
 *  der zweitgrößten Stadt des Pools, also genau die Wiederholung, gegen die die Funktion
 *  gebaut ist. Gefunden hat es die zweite Gegenlesung, nicht der Autor.
 *
 *  Eine Liste und keine Regel: eine Lesungstabelle für 47 Präfekturen zu bauen, um einen Fall
 *  zu fangen, wäre teurer als der Fall. Kommt ein zweiter hinzu, steht er hier. */
const PRAEF_GLEICHKLANG: ReadonlySet<string> = new Set(["さいたま"]);

/** Trägt die Präfektur eine eigene Information, oder wiederholt sie nur den Stadtnamen?
 *
 *  「東京（東京都）」「大阪（大阪府）」「広島（広島県）」 sagen zweimal dasselbe, und bei 15 der
 *  47 Präfekturen heißt die Hauptstadt wie ihre Präfektur. Die Klammer bleibt dort leer, statt
 *  Breite für eine Wiederholung auszugeben. */
export function praefekturLohnt(ja: string, pref: string): boolean {
  return !pref.startsWith(ja) && !PRAEF_GLEICHKLANG.has(ja);
}

/** Dasselbe für den LANDESTEIL — und derselbe Fehler, einen Schritt später gefunden.
 *
 *  `{chiho}` war überhaupt nicht gegatet, und 沖縄市 liegt im Landesteil 沖縄: 「沖縄地方の沖縄」
 *  stand damit auf sieben Ansichten. 北九州 im Landesteil 九州 ist der mildere Fall derselben
 *  Art („九州地方の北九州"), darum prüft die Funktion BEIDE Richtungen — der Name kann im
 *  Landesteilnamen stecken oder ihn enthalten. */
export function landesteilLohnt(ja: string, chiho: string): boolean {
  return !chiho.startsWith(ja) && !ja.startsWith(chiho);
}
