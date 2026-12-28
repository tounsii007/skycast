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
// Dasselbe gilt für `koto` (die Pool-Zeile liegt bei Kumamoto, 893 km von 江東区).
//
// ── NACHGETRAGEN AM 07.10.2026, UND ZWEI DAVON WIDERLEGEN DEN ABSATZ OBEN ──────────────────
//
// `ota` HAT JETZT EINE ZEILE. Die Vorsicht oben war richtig, die Frage ist nur beantwortet: die
// AUSGELIEFERTE Seite /ja/weather/japan/ota stand auf 35,56126 / 139,71605, und das ist 大田区
// (Q217234) auf 0,0 km — der Datensatz mit 748.081 Einwohnern, also der größte der 39, deren
// Slug `ota` lautet. Nicht der Name hat entschieden, sondern die Seite. 太田市 in Gunma hat
// seinen eigenen Slug und ist davon unberührt.
//
// `misato-saitama` EBENSO. Der Ortsspeicher nennt den Ort „Misato, Saitama“, und 1,8 km davon
// liegt 三郷市 (Q853061). Der frühere Abstand von 73 km galt für 美里町 — also für eine andere
// Gemeinde, nicht für diesen Slug.
//
// ── UND ZWEI, DIE DRAUSSEN BLEIBEN: `kashiwara` UND `kashihara` ────────────────────────────
//
// Hier steht Name gegen Ort, und zwar im Ortsspeicher selbst. Der Datensatz namens „Kashiwara“
// liegt in der Region `nara` bei 34,450 / 135,767 mit 120.922 Einwohnern — das ist 橿原市
// (Kashihara, Nara). Der Datensatz namens „Kashihara“ liegt in `osaka` bei 34,583 / 135,617 —
// das ist 柏原市 (Kashiwara, Osaka); die ausgelieferte Seite bestätigt es mit 34,58333 /
// 135,61667. Die beiden Namen sind gegeneinander vertauscht.
//
// Gefunden hat das die ENTFERNUNG, nicht der Name: beide waren die einzigen beiden Paare über
// 15 km (19,1 und 18,1 km), wo der Median bei 1,3 km liegt, und beim Nachsehen lag die
// nächstgelegene Gemeinde jeweils 1,2 bzw. 2,4 km entfernt und hieß anders. Ein japanischer
// Name wäre hier entweder dem falschen lateinischen Namen oder dem falschen Ort zugeordnet —
// beides bleibt ungetan, bis der Ortsspeicher stimmt.
//
// ── DIE CHARGEN UND IHR SIEB ───────────────────────────────────────────────────────────────
//
// Die erste Runde nahm die 200 größten Orte. Die Chargen nehmen die übrigen 846 japanischen
// Stadtseiten aus der Sitemap und sieben die Stadtteile aus. Das Sieb ist der
// 全国地方公共団体コード (Wikidata P429): jede Gemeinde hat einen, ein Stadtteil nicht —
// 1.980 Entitäten weltweit tragen ihn, 1.978 davon in Japan. 601 der 846 sind ein
// Gemeindesitz, 242 nicht (浅草, 秋葉原, 嵐山, 祇園 — und die eingemeindeten Altgemeinden
// 武生, 与野, 徳山, 下館, 水沢, 黒磯, 今市, 松任).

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

  // ══ CHARGE 1: 北海道・東北・関東 — 217 weitere Gemeinden ══════════════════════════════
  // ── 北海道地方 (20) ──
  "ebetsu": { pref: "北海道", chiho: "北海道", full: "江別市" },
  "kitami": { pref: "北海道", chiho: "北海道", full: "北見市" },
  "otaru": { pref: "北海道", chiho: "北海道", full: "小樽市" },
  "chitose": { pref: "北海道", chiho: "北海道", full: "千歳市" },
  "muroran": { pref: "北海道", chiho: "北海道", full: "室蘭市" },
  "iwamizawa": { pref: "北海道", chiho: "北海道", full: "岩見沢市" },
  "eniwa": { pref: "北海道", chiho: "北海道", full: "恵庭市" },
  "ishikari": { pref: "北海道", chiho: "北海道", full: "石狩市" },
  "kitahiroshima": { pref: "北海道", chiho: "北海道", full: "北広島市" },
  "noboribetsu": { pref: "北海道", chiho: "北海道", full: "登別市" },
  "otofuke": { pref: "北海道", chiho: "北海道", full: "音更町" },
  "takikawa": { pref: "北海道", chiho: "北海道", full: "滝川市" },
  "abashiri": { pref: "北海道", chiho: "北海道", full: "網走市" },
  "wakkanai": { pref: "北海道", chiho: "北海道", full: "稚内市" },
  "nayoro": { pref: "北海道", chiho: "北海道", full: "名寄市" },
  "nemuro": { pref: "北海道", chiho: "北海道", full: "根室市" },
  "nakashibetsu": { pref: "北海道", chiho: "北海道", full: "中標津町" },
  "bibai": { pref: "北海道", chiho: "北海道", full: "美唄市" },
  "rumoi": { pref: "北海道", chiho: "北海道", full: "留萌市" },
  "fukagawa": { pref: "北海道", chiho: "北海道", full: "深川市" },
  // ── 東北地方 (69) ──
  "ishinomaki": { pref: "宮城県", chiho: "東北", full: "石巻市" },
  "osaki": { pref: "宮城県", chiho: "東北", full: "大崎市" },
  "natori-shi": { pref: "宮城県", chiho: "東北", full: "名取市" },
  "tome": { pref: "宮城県", chiho: "東北", full: "登米市" },
  "kurihara": { pref: "宮城県", chiho: "東北", full: "栗原市" },
  "tagajo-shi": { pref: "宮城県", chiho: "東北", full: "多賀城市" },
  "kesennuma": { pref: "宮城県", chiho: "東北", full: "気仙沼市" },
  "shiogama": { pref: "宮城県", chiho: "東北", full: "塩竈市" },
  "tomiya": { pref: "宮城県", chiho: "東北", full: "富谷市" },
  "iwanuma": { pref: "宮城県", chiho: "東北", full: "岩沼市" },
  "higashimatsushima": { pref: "宮城県", chiho: "東北", full: "東松島市" },
  "rifu": { pref: "宮城県", chiho: "東北", full: "利府町" },
  "watari": { pref: "宮城県", chiho: "東北", full: "亘理町" },
  "shiroishi": { pref: "宮城県", chiho: "東北", full: "白石市" },
  "kakuda": { pref: "宮城県", chiho: "東北", full: "角田市" },
  "murata": { pref: "宮城県", chiho: "東北", full: "村田町" },
  "tsuruoka": { pref: "山形県", chiho: "東北", full: "鶴岡市" },
  "sakata": { pref: "山形県", chiho: "東北", full: "酒田市" },
  "yonezawa": { pref: "山形県", chiho: "東北", full: "米沢市" },
  "tendo": { pref: "山形県", chiho: "東北", full: "天童市" },
  "higashine": { pref: "山形県", chiho: "東北", full: "東根市" },
  "sagae": { pref: "山形県", chiho: "東北", full: "寒河江市" },
  "shinjo": { pref: "山形県", chiho: "東北", full: "新庄市" },
  "nanyo": { pref: "山形県", chiho: "東北", full: "南陽市" },
  "kaminoyama": { pref: "山形県", chiho: "東北", full: "上山市" },
  "nagai": { pref: "山形県", chiho: "東北", full: "長井市" },
  "takahata": { pref: "山形県", chiho: "東北", full: "高畠町" },
  "murayama": { pref: "山形県", chiho: "東北", full: "村山市" },
  "oshu": { pref: "岩手県", chiho: "東北", full: "奥州市" },
  "ichinoseki": { pref: "岩手県", chiho: "東北", full: "一関市" },
  "hanamaki": { pref: "岩手県", chiho: "東北", full: "花巻市" },
  "kitakami": { pref: "岩手県", chiho: "東北", full: "北上市" },
  "takizawa": { pref: "岩手県", chiho: "東北", full: "滝沢市" },
  "miyako": { pref: "岩手県", chiho: "東北", full: "宮古市" },
  "ofunato": { pref: "岩手県", chiho: "東北", full: "大船渡市" },
  "kamaishi": { pref: "岩手県", chiho: "東北", full: "釜石市" },
  "kuji": { pref: "岩手県", chiho: "東北", full: "久慈市" },
  "yahaba": { pref: "岩手県", chiho: "東北", full: "矢巾町" },
  "tono": { pref: "岩手県", chiho: "東北", full: "遠野市" },
  "ninohe": { pref: "岩手県", chiho: "東北", full: "二戸市" },
  "hachimantai": { pref: "岩手県", chiho: "東北", full: "八幡平市" },
  "aizu-wakamatsu": { pref: "福島県", chiho: "東北", full: "会津若松市" },
  "sukagawa": { pref: "福島県", chiho: "東北", full: "須賀川市" },
  "shirakawa": { pref: "福島県", chiho: "東北", full: "白河市" },
  "date": { pref: "福島県", chiho: "東北", full: "伊達市" },
  "minami-soma": { pref: "福島県", chiho: "東北", full: "南相馬市" },
  "kitakata": { pref: "福島県", chiho: "東北", full: "喜多方市" },
  "tamura": { pref: "福島県", chiho: "東北", full: "田村市" },
  "soma": { pref: "福島県", chiho: "東北", full: "相馬市" },
  "motomiya": { pref: "福島県", chiho: "東北", full: "本宮市" },
  "namie": { pref: "福島県", chiho: "東北", full: "浪江町" },
  "yokote": { pref: "秋田県", chiho: "東北", full: "横手市" },
  "daisen": { pref: "秋田県", chiho: "東北", full: "大仙市" },
  "yurihonjo": { pref: "秋田県", chiho: "東北", full: "由利本荘市" },
  "odate": { pref: "秋田県", chiho: "東北", full: "大館市" },
  "noshiro": { pref: "秋田県", chiho: "東北", full: "能代市" },
  "yuzawa": { pref: "秋田県", chiho: "東北", full: "湯沢市" },
  "katagami": { pref: "秋田県", chiho: "東北", full: "潟上市" },
  "kita-akita": { pref: "秋田県", chiho: "東北", full: "北秋田市" },
  "oga": { pref: "秋田県", chiho: "東北", full: "男鹿市" },
  "semboku": { pref: "秋田県", chiho: "東北", full: "仙北市" },
  "nikaho": { pref: "秋田県", chiho: "東北", full: "にかほ市" },
  "towada": { pref: "青森県", chiho: "東北", full: "十和田市" },
  "mutsu": { pref: "青森県", chiho: "東北", full: "むつ市" },
  "goshogawara": { pref: "青森県", chiho: "東北", full: "五所川原市" },
  "misawa": { pref: "青森県", chiho: "東北", full: "三沢市" },
  "kuroishi": { pref: "青森県", chiho: "東北", full: "黒石市" },
  "tsugaru": { pref: "青森県", chiho: "東北", full: "つがる市" },
  "hirakawa": { pref: "青森県", chiho: "東北", full: "平川市" },
  // ── 関東地方 (128) ──
  "kisarazu": { pref: "千葉県", chiho: "関東", full: "木更津市" },
  "narita": { pref: "千葉県", chiho: "関東", full: "成田市" },
  "abiko": { pref: "千葉県", chiho: "関東", full: "我孫子市" },
  "kamagaya": { pref: "千葉県", chiho: "関東", full: "鎌ケ谷市" },
  "inzai": { pref: "千葉県", chiho: "関東", full: "印西市" },
  "yotsukaido": { pref: "千葉県", chiho: "関東", full: "四街道市" },
  "mobara": { pref: "千葉県", chiho: "関東", full: "茂原市" },
  "kimitsu": { pref: "千葉県", chiho: "関東", full: "君津市" },
  "katori-shi": { pref: "千葉県", chiho: "関東", full: "香取市" },
  "yachimata": { pref: "千葉県", chiho: "関東", full: "八街市" },
  "sodegaura": { pref: "千葉県", chiho: "関東", full: "袖ケ浦市" },
  "asahi": { pref: "千葉県", chiho: "関東", full: "旭市" },
  "shiroi": { pref: "千葉県", chiho: "関東", full: "白井市" },
  "togane": { pref: "千葉県", chiho: "関東", full: "東金市" },
  "choshi": { pref: "千葉県", chiho: "関東", full: "銚子市" },
  "sanmu": { pref: "千葉県", chiho: "関東", full: "山武市" },
  "oamishirasato": { pref: "千葉県", chiho: "関東", full: "大網白里市" },
  "tateyama": { pref: "千葉県", chiho: "関東", full: "館山市" },
  "futtsu": { pref: "千葉県", chiho: "関東", full: "富津市" },
  "isumi": { pref: "千葉県", chiho: "関東", full: "いすみ市" },
  "minamiboso": { pref: "千葉県", chiho: "関東", full: "南房総市" },
  "sosa": { pref: "千葉県", chiho: "関東", full: "匝瑳市" },
  "kamogawa": { pref: "千葉県", chiho: "関東", full: "鴨川市" },
  "asaka": { pref: "埼玉県", chiho: "関東", full: "朝霞市" },
  "misato-saitama": { pref: "埼玉県", chiho: "関東", full: "三郷市" },
  "konosu": { pref: "埼玉県", chiho: "関東", full: "鴻巣市" },
  "fujimino": { pref: "埼玉県", chiho: "関東", full: "ふじみ野市" },
  "iwatsuki": { pref: "埼玉県", chiho: "関東", full: "岩槻区" },
  "kazo": { pref: "埼玉県", chiho: "関東", full: "加須市" },
  "sakado": { pref: "埼玉県", chiho: "関東", full: "坂戸市" },
  "yashio": { pref: "埼玉県", chiho: "関東", full: "八潮市" },
  "higashi-matsuyama": { pref: "埼玉県", chiho: "関東", full: "東松山市" },
  "wako": { pref: "埼玉県", chiho: "関東", full: "和光市" },
  "hanno": { pref: "埼玉県", chiho: "関東", full: "飯能市" },
  "gyoda": { pref: "埼玉県", chiho: "関東", full: "行田市" },
  "honjo": { pref: "埼玉県", chiho: "関東", full: "本庄市" },
  "shiki": { pref: "埼玉県", chiho: "関東", full: "志木市" },
  "warabi": { pref: "埼玉県", chiho: "関東", full: "蕨市" },
  "okegawa": { pref: "埼玉県", chiho: "関東", full: "桶川市" },
  "yoshikawa": { pref: "埼玉県", chiho: "関東", full: "吉川市" },
  "tsurugashima": { pref: "埼玉県", chiho: "関東", full: "鶴ヶ島市" },
  "chichibu": { pref: "埼玉県", chiho: "関東", full: "秩父市" },
  "kitamoto": { pref: "埼玉県", chiho: "関東", full: "北本市" },
  "hasuda": { pref: "埼玉県", chiho: "関東", full: "蓮田市" },
  "hidaka": { pref: "埼玉県", chiho: "関東", full: "日高市" },
  "hanyu": { pref: "埼玉県", chiho: "関東", full: "羽生市" },
  "shiraoka": { pref: "埼玉県", chiho: "関東", full: "白岡市" },
  "satte": { pref: "埼玉県", chiho: "関東", full: "幸手市" },
  "sugito": { pref: "埼玉県", chiho: "関東", full: "杉戸町" },
  "miyashiro": { pref: "埼玉県", chiho: "関東", full: "宮代町" },
  "yorii": { pref: "埼玉県", chiho: "関東", full: "寄居町" },
  "matsubushi": { pref: "埼玉県", chiho: "関東", full: "松伏町" },
  "ogawamachi": { pref: "埼玉県", chiho: "関東", full: "小川町" },
  "ota": { pref: "東京都", chiho: "関東", full: "大田区" },
  "ome": { pref: "東京都", chiho: "関東", full: "青梅市" },
  "kokubunji": { pref: "東京都", chiho: "関東", full: "国分寺市" },
  "koganei": { pref: "東京都", chiho: "関東", full: "小金井市" },
  "higashikurume": { pref: "東京都", chiho: "関東", full: "東久留米市" },
  "akishima": { pref: "東京都", chiho: "関東", full: "昭島市" },
  "inagi": { pref: "東京都", chiho: "関東", full: "稲城市" },
  "komae": { pref: "東京都", chiho: "関東", full: "狛江市" },
  "higashiyamato": { pref: "東京都", chiho: "関東", full: "東大和市" },
  "akiruno": { pref: "東京都", chiho: "関東", full: "あきる野市" },
  "kiyose": { pref: "東京都", chiho: "関東", full: "清瀬市" },
  "kunitachi": { pref: "東京都", chiho: "関東", full: "国立市" },
  "musashimurayama": { pref: "東京都", chiho: "関東", full: "武蔵村山市" },
  "chiyoda": { pref: "東京都", chiho: "関東", full: "千代田区" },
  "fussa": { pref: "東京都", chiho: "関東", full: "福生市" },
  "hamura": { pref: "東京都", chiho: "関東", full: "羽村市" },
  "nasushiobara": { pref: "栃木県", chiho: "関東", full: "那須塩原市" },
  "sano": { pref: "栃木県", chiho: "関東", full: "佐野市" },
  "kanuma": { pref: "栃木県", chiho: "関東", full: "鹿沼市" },
  "mooka": { pref: "栃木県", chiho: "関東", full: "真岡市" },
  "otawara": { pref: "栃木県", chiho: "関東", full: "大田原市" },
  "shimotsuke": { pref: "栃木県", chiho: "関東", full: "下野市" },
  "mibu": { pref: "栃木県", chiho: "関東", full: "壬生町" },
  "yaita": { pref: "栃木県", chiho: "関東", full: "矢板市" },
  "kaminokawa": { pref: "栃木県", chiho: "関東", full: "上三川町" },
  "nogi": { pref: "栃木県", chiho: "関東", full: "野木町" },
  "nasukarasuyama": { pref: "栃木県", chiho: "関東", full: "那須烏山市" },
  "nasu": { pref: "栃木県", chiho: "関東", full: "那須町" },
  "mashiko": { pref: "栃木県", chiho: "関東", full: "益子町" },
  "ebina": { pref: "神奈川県", chiho: "関東", full: "海老名市" },
  "zama": { pref: "神奈川県", chiho: "関東", full: "座間市" },
  "isehara": { pref: "神奈川県", chiho: "関東", full: "伊勢原市" },
  "ayase": { pref: "神奈川県", chiho: "関東", full: "綾瀬市" },
  "zushi": { pref: "神奈川県", chiho: "関東", full: "逗子市" },
  "miura": { pref: "神奈川県", chiho: "関東", full: "三浦市" },
  "minamiashigara": { pref: "神奈川県", chiho: "関東", full: "南足柄市" },
  "hayama": { pref: "神奈川県", chiho: "関東", full: "葉山町" },
  "oiso": { pref: "神奈川県", chiho: "関東", full: "大磯町" },
  "ninomiya": { pref: "神奈川県", chiho: "関東", full: "二宮町" },
  "yugawara": { pref: "神奈川県", chiho: "関東", full: "湯河原町" },
  "kiryu": { pref: "群馬県", chiho: "関東", full: "桐生市" },
  "tatebayashi": { pref: "群馬県", chiho: "関東", full: "館林市" },
  "shibukawa": { pref: "群馬県", chiho: "関東", full: "渋川市" },
  "fujioka": { pref: "群馬県", chiho: "関東", full: "藤岡市" },
  "annaka": { pref: "群馬県", chiho: "関東", full: "安中市" },
  "midori": { pref: "群馬県", chiho: "関東", full: "みどり市" },
  "tomioka": { pref: "群馬県", chiho: "関東", full: "富岡市" },
  "numata": { pref: "群馬県", chiho: "関東", full: "沼田市" },
  "tamamura": { pref: "群馬県", chiho: "関東", full: "玉村町" },
  "koga": { pref: "茨城県", chiho: "関東", full: "古河市" },
  "toride": { pref: "茨城県", chiho: "関東", full: "取手市" },
  "chikusei": { pref: "茨城県", chiho: "関東", full: "筑西市" },
  "kamisu": { pref: "茨城県", chiho: "関東", full: "神栖市" },
  "ushiku": { pref: "茨城県", chiho: "関東", full: "牛久市" },
  "ryugasaki": { pref: "茨城県", chiho: "関東", full: "龍ケ崎市" },
  "kasama": { pref: "茨城県", chiho: "関東", full: "笠間市" },
  "ishioka": { pref: "茨城県", chiho: "関東", full: "石岡市" },
  "moriya": { pref: "茨城県", chiho: "関東", full: "守谷市" },
  "kashima-shi": { pref: "茨城県", chiho: "関東", full: "鹿嶋市" },
  "joso": { pref: "茨城県", chiho: "関東", full: "常総市" },
  "bando": { pref: "茨城県", chiho: "関東", full: "坂東市" },
  "tsukubamirai": { pref: "茨城県", chiho: "関東", full: "つくばみらい市" },
  "yuki": { pref: "茨城県", chiho: "関東", full: "結城市" },
  "omitama": { pref: "茨城県", chiho: "関東", full: "小美玉市" },
  "ami": { pref: "茨城県", chiho: "関東", full: "阿見町" },
  "hitachi-ota": { pref: "茨城県", chiho: "関東", full: "常陸太田市" },
  "hokota": { pref: "茨城県", chiho: "関東", full: "鉾田市" },
  "shimo-tsuma": { pref: "茨城県", chiho: "関東", full: "下妻市" },
  "kitaibaraki": { pref: "茨城県", chiho: "関東", full: "北茨城市" },
  "kasumigaura": { pref: "茨城県", chiho: "関東", full: "かすみがうら市" },
  "inashiki": { pref: "茨城県", chiho: "関東", full: "稲敷市" },
  "hitachiomiya": { pref: "茨城県", chiho: "関東", full: "常陸大宮市" },
  "namegata": { pref: "茨城県", chiho: "関東", full: "行方市" },
  "itako": { pref: "茨城県", chiho: "関東", full: "潮来市" },
  "takahagi": { pref: "茨城県", chiho: "関東", full: "高萩市" },

  // ══ CHARGE 2: 中部・近畿 — 222 weitere Gemeinden ══════════════════════════════
  // ── 中部地方 (135) ──
  "imizu": { pref: "富山県", chiho: "中部", full: "射水市" },
  "tonami": { pref: "富山県", chiho: "中部", full: "砺波市" },
  "nanto": { pref: "富山県", chiho: "中部", full: "南砺市" },
  "himi": { pref: "富山県", chiho: "中部", full: "氷見市" },
  "uozu": { pref: "富山県", chiho: "中部", full: "魚津市" },
  "kurobe-shi": { pref: "富山県", chiho: "中部", full: "黒部市" },
  "namerikawa": { pref: "富山県", chiho: "中部", full: "滑川市" },
  "oyabe": { pref: "富山県", chiho: "中部", full: "小矢部市" },
  "nyuzen": { pref: "富山県", chiho: "中部", full: "入善町" },
  "kai": { pref: "山梨県", chiho: "中部", full: "甲斐市" },
  "minami-alps": { pref: "山梨県", chiho: "中部", full: "南アルプス市" },
  "fuefuki": { pref: "山梨県", chiho: "中部", full: "笛吹市" },
  "fujiyoshida": { pref: "山梨県", chiho: "中部", full: "富士吉田市" },
  "hokuto": { pref: "山梨県", chiho: "中部", full: "北杜市" },
  "yamanashi": { pref: "山梨県", chiho: "中部", full: "山梨市" },
  "tsuru": { pref: "山梨県", chiho: "中部", full: "都留市" },
  "koshu": { pref: "山梨県", chiho: "中部", full: "甲州市" },
  "nirasaki": { pref: "山梨県", chiho: "中部", full: "韮崎市" },
  "fujikawaguchiko": { pref: "山梨県", chiho: "中部", full: "富士河口湖町" },
  "uenohara": { pref: "山梨県", chiho: "中部", full: "上野原市" },
  "otsuki": { pref: "山梨県", chiho: "中部", full: "大月市" },
  "tajimi": { pref: "岐阜県", chiho: "中部", full: "多治見市" },
  "kani": { pref: "岐阜県", chiho: "中部", full: "可児市" },
  "sekimachi": { pref: "岐阜県", chiho: "中部", full: "関市" },
  "nakatsugawa": { pref: "岐阜県", chiho: "中部", full: "中津川市" },
  "hashima": { pref: "岐阜県", chiho: "中部", full: "羽島市" },
  "minokamo": { pref: "岐阜県", chiho: "中部", full: "美濃加茂市" },
  "mizuho": { pref: "岐阜県", chiho: "中部", full: "瑞穂市" },
  "toki": { pref: "岐阜県", chiho: "中部", full: "土岐市" },
  "ena": { pref: "岐阜県", chiho: "中部", full: "恵那市" },
  "gujo": { pref: "岐阜県", chiho: "中部", full: "郡上市" },
  "mizunami": { pref: "岐阜県", chiho: "中部", full: "瑞浪市" },
  "motosu": { pref: "岐阜県", chiho: "中部", full: "本巣市" },
  "kaizu": { pref: "岐阜県", chiho: "中部", full: "海津市" },
  "gero": { pref: "岐阜県", chiho: "中部", full: "下呂市" },
  "tarui": { pref: "岐阜県", chiho: "中部", full: "垂井町" },
  "ginan": { pref: "岐阜県", chiho: "中部", full: "岐南町" },
  "hida": { pref: "岐阜県", chiho: "中部", full: "飛騨市" },
  "kasamatsucho": { pref: "岐阜県", chiho: "中部", full: "笠松町" },
  "inazawa": { pref: "愛知県", chiho: "中部", full: "稲沢市" },
  "seto": { pref: "愛知県", chiho: "中部", full: "瀬戸市" },
  "handa": { pref: "愛知県", chiho: "中部", full: "半田市" },
  "tokai": { pref: "愛知県", chiho: "中部", full: "東海市" },
  "konan": { pref: "愛知県", chiho: "中部", full: "江南市" },
  "nisshin": { pref: "愛知県", chiho: "中部", full: "日進市" },
  "obu": { pref: "愛知県", chiho: "中部", full: "大府市" },
  "ama": { pref: "愛知県", chiho: "中部", full: "あま市" },
  "kitanagoya": { pref: "愛知県", chiho: "中部", full: "北名古屋市" },
  "chita": { pref: "愛知県", chiho: "中部", full: "知多市" },
  "owariasahi": { pref: "愛知県", chiho: "中部", full: "尾張旭市" },
  "gamagori": { pref: "愛知県", chiho: "中部", full: "蒲郡市" },
  "inuyama": { pref: "愛知県", chiho: "中部", full: "犬山市" },
  "hekinan": { pref: "愛知県", chiho: "中部", full: "碧南市" },
  "chiryu": { pref: "愛知県", chiho: "中部", full: "知立市" },
  "kiyosu": { pref: "愛知県", chiho: "中部", full: "清須市" },
  "toyoake": { pref: "愛知県", chiho: "中部", full: "豊明市" },
  "miyoshi": { pref: "愛知県", chiho: "中部", full: "みよし市" },
  "nagakute": { pref: "愛知県", chiho: "中部", full: "長久手市" },
  "aisai": { pref: "愛知県", chiho: "中部", full: "愛西市" },
  "tsushima": { pref: "愛知県", chiho: "中部", full: "津島市" },
  "tahara": { pref: "愛知県", chiho: "中部", full: "田原市" },
  "tokoname": { pref: "愛知県", chiho: "中部", full: "常滑市" },
  "takahama": { pref: "愛知県", chiho: "中部", full: "高浜市" },
  "iwakura": { pref: "愛知県", chiho: "中部", full: "岩倉市" },
  "shinshiro": { pref: "愛知県", chiho: "中部", full: "新城市" },
  "taketoyo": { pref: "愛知県", chiho: "中部", full: "武豊町" },
  "yatomi": { pref: "愛知県", chiho: "中部", full: "弥富市" },
  "kota": { pref: "愛知県", chiho: "中部", full: "幸田町" },
  "kanie": { pref: "愛知県", chiho: "中部", full: "蟹江町" },
  "fuso": { pref: "愛知県", chiho: "中部", full: "扶桑町" },
  "oharu": { pref: "愛知県", chiho: "中部", full: "大治町" },
  "agui": { pref: "愛知県", chiho: "中部", full: "阿久比町" },
  "oguchi": { pref: "愛知県", chiho: "中部", full: "大口町" },
  "shibata": { pref: "新潟県", chiho: "中部", full: "新発田市" },
  "sanjo": { pref: "新潟県", chiho: "中部", full: "三条市" },
  "kashiwazaki": { pref: "新潟県", chiho: "中部", full: "柏崎市" },
  "tsubame": { pref: "新潟県", chiho: "中部", full: "燕市" },
  "murakami": { pref: "新潟県", chiho: "中部", full: "村上市" },
  "minamiuonuma": { pref: "新潟県", chiho: "中部", full: "南魚沼市" },
  "sado": { pref: "新潟県", chiho: "中部", full: "佐渡市" },
  "tokamachi": { pref: "新潟県", chiho: "中部", full: "十日町市" },
  "gosen": { pref: "新潟県", chiho: "中部", full: "五泉市" },
  "agano": { pref: "新潟県", chiho: "中部", full: "阿賀野市" },
  "itoigawa": { pref: "新潟県", chiho: "中部", full: "糸魚川市" },
  "mitsuke": { pref: "新潟県", chiho: "中部", full: "見附市" },
  "uonuma": { pref: "新潟県", chiho: "中部", full: "魚沼市" },
  "ojiya": { pref: "新潟県", chiho: "中部", full: "小千谷市" },
  "myoko": { pref: "新潟県", chiho: "中部", full: "妙高市" },
  "tainai": { pref: "新潟県", chiho: "中部", full: "胎内市" },
  "kamo": { pref: "新潟県", chiho: "中部", full: "加茂市" },
  "komatsu": { pref: "石川県", chiho: "中部", full: "小松市" },
  "kaga": { pref: "石川県", chiho: "中部", full: "加賀市" },
  "nonoichi": { pref: "石川県", chiho: "中部", full: "野々市市" },
  "nanao": { pref: "石川県", chiho: "中部", full: "七尾市" },
  "nomimachi": { pref: "石川県", chiho: "中部", full: "能美市" },
  "tsubata": { pref: "石川県", chiho: "中部", full: "津幡町" },
  "kahoku": { pref: "石川県", chiho: "中部", full: "かほく市" },
  "wajima": { pref: "石川県", chiho: "中部", full: "輪島市" },
  "hakui": { pref: "石川県", chiho: "中部", full: "羽咋市" },
  "echizen": { pref: "福井県", chiho: "中部", full: "越前市" },
  "sabae": { pref: "福井県", chiho: "中部", full: "鯖江市" },
  "tsuruga": { pref: "福井県", chiho: "中部", full: "敦賀市" },
  "obama": { pref: "福井県", chiho: "中部", full: "小浜市" },
  "awara": { pref: "福井県", chiho: "中部", full: "あわら市" },
  "katsuyama": { pref: "福井県", chiho: "中部", full: "勝山市" },
  "saku": { pref: "長野県", chiho: "中部", full: "佐久市" },
  "iida": { pref: "長野県", chiho: "中部", full: "飯田市" },
  "azumino": { pref: "長野県", chiho: "中部", full: "安曇野市" },
  "shiojiri": { pref: "長野県", chiho: "中部", full: "塩尻市" },
  "ina": { pref: "長野県", chiho: "中部", full: "伊那市" },
  "chikuma": { pref: "長野県", chiho: "中部", full: "千曲市" },
  "chino": { pref: "長野県", chiho: "中部", full: "茅野市" },
  "suzaka": { pref: "長野県", chiho: "中部", full: "須坂市" },
  "suwa": { pref: "長野県", chiho: "中部", full: "諏訪市" },
  "okaya": { pref: "長野県", chiho: "中部", full: "岡谷市" },
  "komoro": { pref: "長野県", chiho: "中部", full: "小諸市" },
  "komagane": { pref: "長野県", chiho: "中部", full: "駒ヶ根市" },
  "tomi": { pref: "長野県", chiho: "中部", full: "東御市" },
  "omachi": { pref: "長野県", chiho: "中部", full: "大町市" },
  "yaizu": { pref: "静岡県", chiho: "中部", full: "焼津市" },
  "fujinomiya": { pref: "静岡県", chiho: "中部", full: "富士宮市" },
  "kakegawa": { pref: "静岡県", chiho: "中部", full: "掛川市" },
  "mishima": { pref: "静岡県", chiho: "中部", full: "三島市" },
  "hamakita": { pref: "静岡県", chiho: "中部", full: "浜北区" },
  "shimada": { pref: "静岡県", chiho: "中部", full: "島田市" },
  "fukuroi": { pref: "静岡県", chiho: "中部", full: "袋井市" },
  "gotemba": { pref: "静岡県", chiho: "中部", full: "御殿場市" },
  "ito": { pref: "静岡県", chiho: "中部", full: "伊東市" },
  "kosai": { pref: "静岡県", chiho: "中部", full: "湖西市" },
  "susono": { pref: "静岡県", chiho: "中部", full: "裾野市" },
  "kikugawa": { pref: "静岡県", chiho: "中部", full: "菊川市" },
  "izunokuni": { pref: "静岡県", chiho: "中部", full: "伊豆の国市" },
  "atami": { pref: "静岡県", chiho: "中部", full: "熱海市" },
  "omaezaki": { pref: "静岡県", chiho: "中部", full: "御前崎市" },
  "izu": { pref: "静岡県", chiho: "中部", full: "伊豆市" },
  // ── 近畿地方 (87) ──
  "kuwana": { pref: "三重県", chiho: "近畿", full: "桑名市" },
  "ise": { pref: "三重県", chiho: "近畿", full: "伊勢市" },
  "iga": { pref: "三重県", chiho: "近畿", full: "伊賀市" },
  "nabari": { pref: "三重県", chiho: "近畿", full: "名張市" },
  "kameyama": { pref: "三重県", chiho: "近畿", full: "亀山市" },
  "shima": { pref: "三重県", chiho: "近畿", full: "志摩市" },
  "komono": { pref: "三重県", chiho: "近畿", full: "菰野町" },
  "inabe": { pref: "三重県", chiho: "近畿", full: "いなべ市" },
  "toin": { pref: "三重県", chiho: "近畿", full: "東員町" },
  "kameoka": { pref: "京都府", chiho: "近畿", full: "亀岡市" },
  "kamigyo-ku": { pref: "京都府", chiho: "近畿", full: "上京区" },
  "maizuru": { pref: "京都府", chiho: "近畿", full: "舞鶴市" },
  "kizugawa": { pref: "京都府", chiho: "近畿", full: "木津川市" },
  "fukuchiyama": { pref: "京都府", chiho: "近畿", full: "福知山市" },
  "joyo": { pref: "京都府", chiho: "近畿", full: "城陽市" },
  "kyotanabe": { pref: "京都府", chiho: "近畿", full: "京田辺市" },
  "yawata": { pref: "京都府", chiho: "近畿", full: "八幡市" },
  "muko": { pref: "京都府", chiho: "近畿", full: "向日市" },
  "kyotango": { pref: "京都府", chiho: "近畿", full: "京丹後市" },
  "ayabe": { pref: "京都府", chiho: "近畿", full: "綾部市" },
  "nantan": { pref: "京都府", chiho: "近畿", full: "南丹市" },
  "sandacho": { pref: "兵庫県", chiho: "近畿", full: "三田市" },
  "ashiya": { pref: "兵庫県", chiho: "近畿", full: "芦屋市" },
  "takasago": { pref: "兵庫県", chiho: "近畿", full: "高砂市" },
  "toyooka": { pref: "兵庫県", chiho: "近畿", full: "豊岡市" },
  "miki": { pref: "兵庫県", chiho: "近畿", full: "三木市" },
  "tatsuno": { pref: "兵庫県", chiho: "近畿", full: "たつの市" },
  "tamba": { pref: "兵庫県", chiho: "近畿", full: "丹波市" },
  "ono": { pref: "兵庫県", chiho: "近畿", full: "小野市" },
  "minamiawaji": { pref: "兵庫県", chiho: "近畿", full: "南あわじ市" },
  "kasai": { pref: "兵庫県", chiho: "近畿", full: "加西市" },
  "awaji": { pref: "兵庫県", chiho: "近畿", full: "淡路市" },
  "sumoto": { pref: "兵庫県", chiho: "近畿", full: "洲本市" },
  "kato": { pref: "兵庫県", chiho: "近畿", full: "加東市" },
  "tamba-sasayama": { pref: "兵庫県", chiho: "近畿", full: "丹波篠山市" },
  "nishiwaki": { pref: "兵庫県", chiho: "近畿", full: "西脇市" },
  "shiso": { pref: "兵庫県", chiho: "近畿", full: "宍粟市" },
  "inami": { pref: "兵庫県", chiho: "近畿", full: "稲美町" },
  "aioi": { pref: "兵庫県", chiho: "近畿", full: "相生市" },
  "yabu": { pref: "兵庫県", chiho: "近畿", full: "養父市" },
  "tanabe": { pref: "和歌山県", chiho: "近畿", full: "田辺市" },
  "hashimoto": { pref: "和歌山県", chiho: "近畿", full: "橋本市" },
  "kinokawa": { pref: "和歌山県", chiho: "近畿", full: "紀の川市" },
  "iwade": { pref: "和歌山県", chiho: "近畿", full: "岩出市" },
  "kainan": { pref: "和歌山県", chiho: "近畿", full: "海南市" },
  "arida": { pref: "和歌山県", chiho: "近畿", full: "有田市" },
  "gobo": { pref: "和歌山県", chiho: "近畿", full: "御坊市" },
  "shirahama": { pref: "和歌山県", chiho: "近畿", full: "白浜町" },
  "minoh": { pref: "大阪府", chiho: "近畿", full: "箕面市" },
  "daito": { pref: "大阪府", chiho: "近畿", full: "大東市" },
  "kadoma": { pref: "大阪府", chiho: "近畿", full: "門真市" },
  "matsubara": { pref: "大阪府", chiho: "近畿", full: "松原市" },
  "tondabayashicho": { pref: "大阪府", chiho: "近畿", full: "富田林市" },
  "habikino": { pref: "大阪府", chiho: "近畿", full: "羽曳野市" },
  "ikeda": { pref: "大阪府", chiho: "近畿", full: "池田市" },
  "kawachi-nagano": { pref: "大阪府", chiho: "近畿", full: "河内長野市" },
  "izumisano": { pref: "大阪府", chiho: "近畿", full: "泉佐野市" },
  "settsu": { pref: "大阪府", chiho: "近畿", full: "摂津市" },
  "kaizuka": { pref: "大阪府", chiho: "近畿", full: "貝塚市" },
  "katano": { pref: "大阪府", chiho: "近畿", full: "交野市" },
  "izumiotsu": { pref: "大阪府", chiho: "近畿", full: "泉大津市" },
  "fujiidera": { pref: "大阪府", chiho: "近畿", full: "藤井寺市" },
  "sennan": { pref: "大阪府", chiho: "近畿", full: "泉南市" },
  "takaishi": { pref: "大阪府", chiho: "近畿", full: "高石市" },
  "shijonawate": { pref: "大阪府", chiho: "近畿", full: "四條畷市" },
  "hannan": { pref: "大阪府", chiho: "近畿", full: "阪南市" },
  "kashihara-shi": { pref: "奈良県", chiho: "近畿", full: "橿原市" },
  "ikoma": { pref: "奈良県", chiho: "近畿", full: "生駒市" },
  "yamatokoriyama": { pref: "奈良県", chiho: "近畿", full: "大和郡山市" },
  "kashiba": { pref: "奈良県", chiho: "近畿", full: "香芝市" },
  "tenri": { pref: "奈良県", chiho: "近畿", full: "天理市" },
  "yamato-takada": { pref: "奈良県", chiho: "近畿", full: "大和高田市" },
  "sakurai": { pref: "奈良県", chiho: "近畿", full: "桜井市" },
  "katsuragi": { pref: "奈良県", chiho: "近畿", full: "葛城市" },
  "tawaramoto": { pref: "奈良県", chiho: "近畿", full: "田原本町" },
  "gojo": { pref: "奈良県", chiho: "近畿", full: "五條市" },
  "gose": { pref: "奈良県", chiho: "近畿", full: "御所市" },
  "oji": { pref: "奈良県", chiho: "近畿", full: "王寺町" },
  "kanmaki": { pref: "奈良県", chiho: "近畿", full: "上牧町" },
  "nagahama": { pref: "滋賀県", chiho: "近畿", full: "長浜市" },
  "hikone": { pref: "滋賀県", chiho: "近畿", full: "彦根市" },
  "koka": { pref: "滋賀県", chiho: "近畿", full: "甲賀市" },
  "moriyama": { pref: "滋賀県", chiho: "近畿", full: "守山市" },
  "omihachiman": { pref: "滋賀県", chiho: "近畿", full: "近江八幡市" },
  "ritto": { pref: "滋賀県", chiho: "近畿", full: "栗東市" },
  "yasu": { pref: "滋賀県", chiho: "近畿", full: "野洲市" },
  "takashima": { pref: "滋賀県", chiho: "近畿", full: "高島市" },

  // ══ CHARGE 3: 中国・四国・九州・沖縄 — 159 weitere Gemeinden ══════════════════════════════
  // ── 中国地方 (38) ──
  "iwakuni": { pref: "山口県", chiho: "中国", full: "岩国市" },
  "hofu": { pref: "山口県", chiho: "中国", full: "防府市" },
  "sanyoonoda": { pref: "山口県", chiho: "中国", full: "山陽小野田市" },
  "kudamatsu": { pref: "山口県", chiho: "中国", full: "下松市" },
  "hikari": { pref: "山口県", chiho: "中国", full: "光市" },
  "hagi": { pref: "山口県", chiho: "中国", full: "萩市" },
  "nagato": { pref: "山口県", chiho: "中国", full: "長門市" },
  "yanai": { pref: "山口県", chiho: "中国", full: "柳井市" },
  "mine": { pref: "山口県", chiho: "中国", full: "美祢市" },
  "tsuyama": { pref: "岡山県", chiho: "中国", full: "津山市" },
  "soja": { pref: "岡山県", chiho: "中国", full: "総社市" },
  "tamano": { pref: "岡山県", chiho: "中国", full: "玉野市" },
  "kasaoka": { pref: "岡山県", chiho: "中国", full: "笠岡市" },
  "akaiwa": { pref: "岡山県", chiho: "中国", full: "赤磐市" },
  "maniwa": { pref: "岡山県", chiho: "中国", full: "真庭市" },
  "ibara": { pref: "岡山県", chiho: "中国", full: "井原市" },
  "setouchi": { pref: "岡山県", chiho: "中国", full: "瀬戸内市" },
  "asakuchi": { pref: "岡山県", chiho: "中国", full: "浅口市" },
  "bizen": { pref: "岡山県", chiho: "中国", full: "備前市" },
  "takahashi": { pref: "岡山県", chiho: "中国", full: "高梁市" },
  "niimi": { pref: "岡山県", chiho: "中国", full: "新見市" },
  "hamada": { pref: "島根県", chiho: "中国", full: "浜田市" },
  "masuda": { pref: "島根県", chiho: "中国", full: "益田市" },
  "yasugicho": { pref: "島根県", chiho: "中国", full: "安来市" },
  "unnan": { pref: "島根県", chiho: "中国", full: "雲南市" },
  "gotsucho": { pref: "島根県", chiho: "中国", full: "江津市" },
  "onomichi": { pref: "広島県", chiho: "中国", full: "尾道市" },
  "hatsukaichi": { pref: "広島県", chiho: "中国", full: "廿日市市" },
  "mihara": { pref: "広島県", chiho: "中国", full: "三原市" },
  "fuchucho": { pref: "広島県", chiho: "中国", full: "府中市" },
  "shobara": { pref: "広島県", chiho: "中国", full: "庄原市" },
  "aki-takata": { pref: "広島県", chiho: "中国", full: "安芸高田市" },
  "otake": { pref: "広島県", chiho: "中国", full: "大竹市" },
  "takehara": { pref: "広島県", chiho: "中国", full: "竹原市" },
  "kumano": { pref: "広島県", chiho: "中国", full: "熊野町" },
  "etajima": { pref: "広島県", chiho: "中国", full: "江田島市" },
  "kurayoshi": { pref: "鳥取県", chiho: "中国", full: "倉吉市" },
  "sakaiminato": { pref: "鳥取県", chiho: "中国", full: "境港市" },
  // ── 四国地方 (26) ──
  "anan": { pref: "徳島県", chiho: "四国", full: "阿南市" },
  "yoshinogawa": { pref: "徳島県", chiho: "四国", full: "吉野川市" },
  "komatsushimacho": { pref: "徳島県", chiho: "四国", full: "小松島市" },
  "awa": { pref: "徳島県", chiho: "四国", full: "阿波市" },
  "mima": { pref: "徳島県", chiho: "四国", full: "美馬市" },
  "ishii": { pref: "徳島県", chiho: "四国", full: "石井町" },
  "niihama": { pref: "愛媛県", chiho: "四国", full: "新居浜市" },
  "saijo": { pref: "愛媛県", chiho: "四国", full: "西条市" },
  "shikokuchuo": { pref: "愛媛県", chiho: "四国", full: "四国中央市" },
  "uwajima": { pref: "愛媛県", chiho: "四国", full: "宇和島市" },
  "ozu": { pref: "愛媛県", chiho: "四国", full: "大洲市" },
  "masaki-cho": { pref: "愛媛県", chiho: "四国", full: "松前町" },
  "iyo": { pref: "愛媛県", chiho: "四国", full: "伊予市" },
  "toon": { pref: "愛媛県", chiho: "四国", full: "東温市" },
  "yawatahama": { pref: "愛媛県", chiho: "四国", full: "八幡浜市" },
  "marugame": { pref: "香川県", chiho: "四国", full: "丸亀市" },
  "mitoyo": { pref: "香川県", chiho: "四国", full: "三豊市" },
  "kanonjicho": { pref: "香川県", chiho: "四国", full: "観音寺市" },
  "sakaidecho": { pref: "香川県", chiho: "四国", full: "坂出市" },
  "zentsujicho": { pref: "香川県", chiho: "四国", full: "善通寺市" },
  "higashikagawa": { pref: "香川県", chiho: "四国", full: "東かがわ市" },
  "tadotsu": { pref: "香川県", chiho: "四国", full: "多度津町" },
  "nankoku": { pref: "高知県", chiho: "四国", full: "南国市" },
  "tosa": { pref: "高知県", chiho: "四国", full: "土佐市" },
  "ino": { pref: "高知県", chiho: "四国", full: "いの町" },
  "susaki": { pref: "高知県", chiho: "四国", full: "須崎市" },
  // ── 九州地方 (83) ──
  "karatsu": { pref: "佐賀県", chiho: "九州", full: "唐津市" },
  "tosu": { pref: "佐賀県", chiho: "九州", full: "鳥栖市" },
  "takeo": { pref: "佐賀県", chiho: "九州", full: "武雄市" },
  "ogi": { pref: "佐賀県", chiho: "九州", full: "小城市" },
  "kashima": { pref: "佐賀県", chiho: "九州", full: "鹿島市" },
  "beppu": { pref: "大分県", chiho: "九州", full: "別府市" },
  "nakatsu": { pref: "大分県", chiho: "九州", full: "中津市" },
  "saiki": { pref: "大分県", chiho: "九州", full: "佐伯市" },
  "hita": { pref: "大分県", chiho: "九州", full: "日田市" },
  "usuki": { pref: "大分県", chiho: "九州", full: "臼杵市" },
  "yufu": { pref: "大分県", chiho: "九州", full: "由布市" },
  "hiji": { pref: "大分県", chiho: "九州", full: "日出町" },
  "kitsuki": { pref: "大分県", chiho: "九州", full: "杵築市" },
  "kunisaki": { pref: "大分県", chiho: "九州", full: "国東市" },
  "bungo-takada-shi": { pref: "大分県", chiho: "九州", full: "豊後高田市" },
  "nobeoka": { pref: "宮崎県", chiho: "九州", full: "延岡市" },
  "hyuga": { pref: "宮崎県", chiho: "九州", full: "日向市" },
  "nichinan": { pref: "宮崎県", chiho: "九州", full: "日南市" },
  "kobayashi": { pref: "宮崎県", chiho: "九州", full: "小林市" },
  "saito": { pref: "宮崎県", chiho: "九州", full: "西都市" },
  "kushima": { pref: "宮崎県", chiho: "九州", full: "串間市" },
  "amakusa": { pref: "熊本県", chiho: "九州", full: "天草市" },
  "tamana": { pref: "熊本県", chiho: "九州", full: "玉名市" },
  "koshi": { pref: "熊本県", chiho: "九州", full: "合志市" },
  "uki": { pref: "熊本県", chiho: "九州", full: "宇城市" },
  "arao": { pref: "熊本県", chiho: "九州", full: "荒尾市" },
  "yamaga": { pref: "熊本県", chiho: "九州", full: "山鹿市" },
  "kikuchi": { pref: "熊本県", chiho: "九州", full: "菊池市" },
  "uto": { pref: "熊本県", chiho: "九州", full: "宇土市" },
  "hitoyoshi": { pref: "熊本県", chiho: "九州", full: "人吉市" },
  "aso": { pref: "熊本県", chiho: "九州", full: "阿蘇市" },
  "minamata": { pref: "熊本県", chiho: "九州", full: "水俣市" },
  "iizuka": { pref: "福岡県", chiho: "九州", full: "飯塚市" },
  "kasuga": { pref: "福岡県", chiho: "九州", full: "春日市" },
  "omuta": { pref: "福岡県", chiho: "九州", full: "大牟田市" },
  "chikushino-shi": { pref: "福岡県", chiho: "九州", full: "筑紫野市" },
  "onojo": { pref: "福岡県", chiho: "九州", full: "大野城市" },
  "itoshima": { pref: "福岡県", chiho: "九州", full: "糸島市" },
  "munakata": { pref: "福岡県", chiho: "九州", full: "宗像市" },
  "dazaifu": { pref: "福岡県", chiho: "九州", full: "太宰府市" },
  "yukuhashi": { pref: "福岡県", chiho: "九州", full: "行橋市" },
  "fukutsu": { pref: "福岡県", chiho: "九州", full: "福津市" },
  "yanagawa": { pref: "福岡県", chiho: "九州", full: "柳川市" },
  "yame": { pref: "福岡県", chiho: "九州", full: "八女市" },
  "ogori": { pref: "福岡県", chiho: "九州", full: "小郡市" },
  "nogata": { pref: "福岡県", chiho: "九州", full: "直方市" },
  "asakura": { pref: "福岡県", chiho: "九州", full: "朝倉市" },
  "chikugo": { pref: "福岡県", chiho: "九州", full: "筑後市" },
  "shime": { pref: "福岡県", chiho: "九州", full: "志免町" },
  "tagawa": { pref: "福岡県", chiho: "九州", full: "田川市" },
  "nakama": { pref: "福岡県", chiho: "九州", full: "中間市" },
  "umi": { pref: "福岡県", chiho: "九州", full: "宇美町" },
  "kanda": { pref: "福岡県", chiho: "九州", full: "苅田町" },
  "miyama": { pref: "福岡県", chiho: "九州", full: "みやま市" },
  "shingu": { pref: "福岡県", chiho: "九州", full: "新宮町" },
  "okawa": { pref: "福岡県", chiho: "九州", full: "大川市" },
  "sasaguri": { pref: "福岡県", chiho: "九州", full: "篠栗町" },
  "sue": { pref: "福岡県", chiho: "九州", full: "須恵町" },
  "ukiha": { pref: "福岡県", chiho: "九州", full: "うきは市" },
  "miyawaka": { pref: "福岡県", chiho: "九州", full: "宮若市" },
  "buzen": { pref: "福岡県", chiho: "九州", full: "豊前市" },
  "isahaya": { pref: "長崎県", chiho: "九州", full: "諫早市" },
  "omura": { pref: "長崎県", chiho: "九州", full: "大村市" },
  "shimabara": { pref: "長崎県", chiho: "九州", full: "島原市" },
  "minamishimabara": { pref: "長崎県", chiho: "九州", full: "南島原市" },
  "unzen": { pref: "長崎県", chiho: "九州", full: "雲仙市" },
  "goto": { pref: "長崎県", chiho: "九州", full: "五島市" },
  "togitsu": { pref: "長崎県", chiho: "九州", full: "時津町" },
  "hirado": { pref: "長崎県", chiho: "九州", full: "平戸市" },
  "saikai": { pref: "長崎県", chiho: "九州", full: "西海市" },
  "iki": { pref: "長崎県", chiho: "九州", full: "壱岐市" },
  "matsuura": { pref: "長崎県", chiho: "九州", full: "松浦市" },
  "kirishima": { pref: "鹿児島県", chiho: "九州", full: "霧島市" },
  "kanoya": { pref: "鹿児島県", chiho: "九州", full: "鹿屋市" },
  "aira": { pref: "鹿児島県", chiho: "九州", full: "姶良市" },
  "ibusuki": { pref: "鹿児島県", chiho: "九州", full: "指宿市" },
  "minamikyushu": { pref: "鹿児島県", chiho: "九州", full: "南九州市" },
  "minamisatsuma": { pref: "鹿児島県", chiho: "九州", full: "南さつま市" },
  "shibushi": { pref: "鹿児島県", chiho: "九州", full: "志布志市" },
  "ichikikushikino": { pref: "鹿児島県", chiho: "九州", full: "いちき串木野市" },
  "isa": { pref: "鹿児島県", chiho: "九州", full: "伊佐市" },
  "makurazaki": { pref: "鹿児島県", chiho: "九州", full: "枕崎市" },
  "akune": { pref: "鹿児島県", chiho: "九州", full: "阿久根市" },
  // ── 沖縄地方 (12) ──
  "uruma": { pref: "沖縄県", chiho: "沖縄", full: "うるま市" },
  "urasoe": { pref: "沖縄県", chiho: "沖縄", full: "浦添市" },
  "ginowan": { pref: "沖縄県", chiho: "沖縄", full: "宜野湾市" },
  "tomigusuku": { pref: "沖縄県", chiho: "沖縄", full: "豊見城市" },
  "nago": { pref: "沖縄県", chiho: "沖縄", full: "名護市" },
  "itoman": { pref: "沖縄県", chiho: "沖縄", full: "糸満市" },
  "nanjo": { pref: "沖縄県", chiho: "沖縄", full: "南城市" },
  "yomitan": { pref: "沖縄県", chiho: "沖縄", full: "読谷村" },
  "nishihara": { pref: "沖縄県", chiho: "沖縄", full: "西原町" },
  "yaese": { pref: "沖縄県", chiho: "沖縄", full: "八重瀬町" },
  "chatan": { pref: "沖縄県", chiho: "沖縄", full: "北谷町" },
  "nakagusuku": { pref: "沖縄県", chiho: "沖縄", full: "中城村" },

  // ══ CHARGE 5: SIEBEN GEMEINDEN, DIE DIE SITEMAP NICHT BEWIRBT ═════════════════
  // Indexierbar, selbstkanonisch, ohne Zeile — und darum mit lateinischem Namen.
  "furano": { pref: "北海道", chiho: "北海道", full: "富良野市" },
  "kazuno": { pref: "秋田県", chiho: "東北", full: "鹿角市" },
  "shisui": { pref: "千葉県", chiho: "関東", full: "酒々井町" },
  "showa": { pref: "山梨県", chiho: "中部", full: "昭和町" },
  "takanabe": { pref: "宮崎県", chiho: "九州", full: "高鍋町" },
  // ══ CHARGE 6: 47 GEMEINDEN UNTER DEM NAMEN IHRES SITZES ═══════════════════════
  // Der Slug ist ein Sitz- oder Ortsteilname, der Satz aber die Gemeinde: 戸田市 unter
  // `shimotoda`, 八代市 unter `honmachi`, 白山市 unter `matsuto`. Live am 08.10.2026: alle
  // antworten mit 200, ohne noindex, kanonisch auf sich selbst — und mit lateinischem
  // Titel. Siehe place-ja-city-names (Charge 6) fuer die drei Messungen.
  "shimotoda": { pref: "埼玉県", chiho: "関東", full: "戸田市" },
  "honmachi": { pref: "熊本県", chiho: "九州", full: "八代市" },
  "youkaichi": { pref: "滋賀県", chiho: "近畿", full: "東近江市" },
  "matsuto": { pref: "石川県", chiho: "中部", full: "白山市" },
  "kotari": { pref: "京都府", chiho: "近畿", full: "長岡京市" },
  "nihommatsu": { pref: "福島県", chiho: "東北", full: "二本松市" },
  "imaricho-ko": { pref: "佐賀県", chiho: "九州", full: "伊万里市" },
  "ogawa": { pref: "愛知県", chiho: "中部", full: "東浦町" },
  "nihammatsu": { pref: "神奈川県", chiho: "関東", full: "寒川町" },
  "shido": { pref: "香川県", chiho: "四国", full: "さぬき市" },
  "morowa": { pref: "愛知県", chiho: "中部", full: "東郷町" },
  "nakatogari": { pref: "静岡県", chiho: "中部", full: "長泉町" },
  "obita": { pref: "長崎県", chiho: "九州", full: "長与町" },
  "kanegusuku": { pref: "沖縄県", chiho: "沖縄", full: "南風原町" },
  "minawa": { pref: "神奈川県", chiho: "関東", full: "愛川町" },
  "funaishikawa": { pref: "茨城県", chiho: "関東", full: "東海村" },
  "maibara": { pref: "滋賀県", chiho: "近畿", full: "米原市" },
  "kamizawa": { pref: "静岡県", chiho: "中部", full: "函南町" },
  "sugai": { pref: "京都府", chiho: "近畿", full: "精華町" },
  "yakami": { pref: "徳島県", chiho: "四国", full: "藍住町" },
  "higashinozoe": { pref: "兵庫県", chiho: "近畿", full: "播磨町" },
  "hikiso": { pref: "奈良県", chiho: "近畿", full: "広陵町" },
  "ikaruga": { pref: "兵庫県", chiho: "近畿", full: "太子町" },
  "yamashita": { pref: "高知県", chiho: "四国", full: "香南市" },
  "odacho-oda": { pref: "島根県", chiho: "中国", full: "大田市" },
  "fushimi": { pref: "静岡県", chiho: "中部", full: "清水町" },
  "kanzakimachi-kanzaki": { pref: "佐賀県", chiho: "九州", full: "神埼市" },
  "minase": { pref: "大阪府", chiho: "近畿", full: "島本町" },
  "yurigaoka": { pref: "福岡県", chiho: "九州", full: "岡垣町" },
  "ishigami": { pref: "埼玉県", chiho: "関東", full: "上里町" },
  "kaitaichi": { pref: "広島県", chiho: "中国", full: "海田町" },
  "kimokawa": { pref: "兵庫県", chiho: "近畿", full: "猪名川町" },
  "hoshakuji": { pref: "栃木県", chiho: "関東", full: "高根沢町" },
  "miyaodai": { pref: "福岡県", chiho: "九州", full: "水巻町" },
  "tosayamadacho-nakano": { pref: "高知県", chiho: "四国", full: "香美市" },
  "kinoshita": { pref: "長野県", chiho: "中部", full: "箕輪町" },
  "oyanomachi-noboritate": { pref: "熊本県", chiho: "九州", full: "上天草市" },
  "kogota-ekimae": { pref: "宮城県", chiho: "東北", full: "美里町" },
  "okawara": { pref: "宮城県", chiho: "東北", full: "大河原町" },
  "tatsuno-kita": { pref: "奈良県", chiho: "近畿", full: "三郷町" },
  "takabo": { pref: "徳島県", chiho: "四国", full: "北島町" },
  "saiku": { pref: "三重県", chiho: "近畿", full: "明和町" },
  "kurono": { pref: "岐阜県", chiho: "中部", full: "大野町" },
  "higashigo": { pref: "佐賀県", chiho: "九州", full: "白石町" },
  "shizunai-furukawacho": { pref: "北海道", chiho: "北海道", full: "新ひだか町" },
  "naka-niida": { pref: "宮城県", chiho: "東北", full: "加美町" },
  "mombetsu": { pref: "北海道", chiho: "北海道", full: "紋別市" },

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
  const slug = place.slug.toLowerCase();
  const stadt = JA_STAEDTE[slug];
  if (stadt) return stadt;
  // Charge 4b: die Ortsteile stehen in ihrer EIGENEN Tabelle, damit `full` in JA_STAEDTE
  // weiterhin „der amtliche Gemeindename“ heisst (siehe den Kopf von JA_ORTSTEILE). Nach aussen
  // sind sie dieselbe Form: `traeger` tritt an die Stelle von `full`, und weil `{full}` in
  // KEINER der 54 Vorlagen vorkommt (gezaehlt 09.10.2026), rendert dieses Feld nirgends — es
  // traegt nur, was die Traegerklammer des Namens ohnehin sagt.
  const ortsteil = JA_ORTSTEILE[slug];
  return ortsteil ? { pref: ortsteil.pref, chiho: ortsteil.chiho, full: ortsteil.traeger } : undefined;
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
 *  Name in zwei Schriften: `"埼玉県".startsWith("さいたま")` ist falsch, obwohl beides „Saitama“
 *  heißt. Gerendert ergab das 「埼玉県のさいたま」 und 「さいたま（埼玉県）」 auf allen Ansichten
 *  der zweitgrößten Stadt des Pools, also genau die Wiederholung, gegen die die Funktion
 *  gebaut ist. Gefunden hat es die zweite Gegenlesung, nicht der Autor.
 *
 *  Eine Liste und keine Regel: eine Lesungstabelle für 47 Präfekturen zu bauen, um einen Fall
 *  zu fangen, wäre teurer als der Fall. Kommt ein zweiter hinzu, steht er hier. */
const PRAEF_GLEICHKLANG: ReadonlySet<string> = new Set(["さいたま"]);

/** Der Name der Präfektur ohne ihr Verwaltungswort — 「茨城県」 → 「茨城」.
 *
 *  北海道 bleibt dabei 北海道: das 道 steht dort nicht hinter dem Namen, es IST der Name
 *  (「北海」 allein ist nichts). Ein Abschneiden ergäbe einen Stamm, der in 北広島, 北斗 und
 *  北見 steckt und die Klammer bei drei Städten grundlos leerte. */
function praefStamm(pref: string): string {
  return pref === "北海道" ? pref : pref.replace(/[県府都]$/u, "");
}

/** Trägt die Präfektur eine eigene Information, oder wiederholt sie nur den Stadtnamen?
 *
 *  「東京（東京都）」「大阪（大阪府）」「広島（広島県）」 sagen zweimal dasselbe, und bei 15 der
 *  47 Präfekturen heißt die Hauptstadt wie ihre Präfektur. Die Klammer bleibt dort leer, statt
 *  Breite für eine Wiederholung auszugeben.
 *
 *  ── UND DER PRÄFIXTEST WAR ZU ENG (07.10.2026) ───────────────────────────────────────────
 *
 *  `pref.startsWith(ja)` fängt nur den Fall, dass der Name AM ANFANG der Präfektur steht. Ein
 *  Name, der die Präfektur ENTHÄLT, lief durch. Gemessen über alle 418 Orte sind das genau
 *  fünf, und alle fünf lasen sich doppelt:
 *
 *      東広島（広島県）   東大阪（大阪府）   西東京（東京都）   北茨城（茨城県）   北秋田（秋田県）
 *
 *  Die ersten drei stehen seit der ersten Runde so in der Auslieferung; gefunden hat sie erst
 *  die Gegenlesung der zweiten Charge. Geprüft wird jetzt gegen den Stamm OHNE 県/府/都, denn
 *  der Name trägt das Verwaltungswort nie mit: 北茨城 enthält 茨城, nicht 茨城県.
 *
 *  Die Richtung ist bewusst nur diese eine. Ein Name, der im Präfekturnamen STECKT, ohne an
 *  seinem Anfang zu stehen, ist etwas anderes — 「和歌山県」 enthält 「歌山」, aber keine Stadt
 *  heißt so, und eine Prüfung in dieser Richtung würde eines Tages eine Klammer leeren, die
 *  etwas sagt. */
export function praefekturLohnt(ja: string, pref: string): boolean {
  // EIN NAME, DER SCHON EINE STADT NENNT, braucht die Präfektur nicht — 「浜松市浜北区（静岡県）」
  // sagt drei Ebenen, wo zwei genügen, und die Adressform lautet 静岡県浜松市浜北区 ohne Klammer.
  // Gemessen kostete die Klammer dort ein Suchwort: mit ihr sind es 51 Einheiten, der Kürzer
  // schlug zu und nahm 「今日」; ohne sie sind es 41 und der Titel bleibt vollständig.
  //
  // DIE BEDINGUNG IST ENG GEFASST, und das ist der Punkt: 市 NICHT AM ENDE. Die Regel „Name
  // enthält 市“ wäre viel zu breit — sie träfe 旭市, 蕨市, 国立市, 四日市, 野々市 und die
  // dreißig anderen, die ihre Gemeindeform behalten, und nähme ihnen die Präfektur, obwohl sie
  // dort ein gemessen starkes Suchwort ist. Gemeint sind nur die drei Bezirksketten
  // (さいたま市岩槻区, 浜松市浜北区, 京都市上京区), bei denen hinter dem 市 noch etwas steht.
  if (/市./u.test(ja)) return false;
  // ENTHAELT, nicht GLEICH — und das ist am 07.10.2026 zweimal aufgefallen. Die Gegenlesung gab
  // さいたま sein 市 (blankes さいたま liest ein Japaner als die PRAEFEKTUR 埼玉 in Kana) und
  // machte aus 岩槻区 die Kette 「さいたま市岩槻区」, weil ein 行政区 nur als Teil seiner Stadt
  // existiert. Beide Namen sind damit nicht mehr GLEICH 「さいたま」, enthalten es aber — und ein
  // Gleichheitstest haette 「さいたま市（埼玉県）」 und 「さいたま市岩槻区（埼玉県）」 erzeugt.
  for (const g of PRAEF_GLEICHKLANG) if (ja.includes(g)) return false;
  if (pref.startsWith(ja)) return false;
  return !ja.includes(praefStamm(pref));
}

/** Dasselbe für den LANDESTEIL — und derselbe Fehler, einen Schritt später gefunden.
 *
 *  `{chiho}` war überhaupt nicht gegatet, und 沖縄市 liegt im Landesteil 沖縄: 「沖縄地方の沖縄」
 *  stand damit auf sieben Ansichten. 北九州 im Landesteil 九州 ist der mildere Fall derselben
 *  Art („九州地方の北九州“), darum prüft die Funktion BEIDE Richtungen — der Name kann im
 *  Landesteilnamen stecken oder ihn enthalten. */
export function landesteilLohnt(ja: string, chiho: string): boolean {
  // ENTHÄLT, nicht nur Präfix — und zwar in beide Richtungen, aus demselben Grund wie bei
  // `praefekturLohnt`. Die beiden Präfixprüfungen fangen 沖縄市 im Landesteil 沖縄 und 九州 im
  // Namen 九州… , aber nicht den Landesteil MITTEN im Namen. Gemessen über alle 799 Orte sind das
  // genau zwei, und beide lasen sich doppelt:
  //
  //     「九州地方の北九州の大気汚染を…」     六 Zeichen, 九州 zweimal
  //     「九州地方の南九州について、…」
  //
  // Gefunden hat es die Gegenlesung an 北九州, und das Gegenbeispiel machte den Mechanismus
  // sichtbar: bei 沖縄市 hatte die Unterdrückung gefeuert, weil Landesteil und Präfektur dort
  // zufällig dieselben Zeichen tragen. Bei 北九州 ist die Präfektur 福岡県, also griff nichts.
  return !chiho.startsWith(ja) && !ja.includes(chiho);
}

/**
 * Anzeigenamen, die ZWEI VERSCHIEDENE Städte tragen — dort muss der Absatz die Lage nennen.
 *
 * Gemessen über alle 799 Orte gibt es vier doppelt belegte Anzeigenamen, aber nur EINER davon
 * benennt zwei verschiedene Orte: 港区 (zwei Slugs für denselben Tokioter Bezirk), 大和 und
 * ひたちなか市 (je zwei Slugs für dieselbe Stadt) sind Dubletten DESSELBEN Ortes, und dort ist
 * derselbe Text richtig. 府中市 dagegen steht in 東京都 (263.000) und in 広島県 (36.754).
 *
 * Die Gegenlesung hat gezeigt, was daraus folgt: beide Seiten hatten dieselbe Vorlage gezogen,
 * und die nennt keine Präfektur — der erste Satz der beiden Absätze war ZEICHENGLEICH. Das ist
 * nicht nur ein Dublettensignal, es nimmt dem Leser den einzigen Satz, der ihm sagen könnte, wo
 * er ist. Für diese Namen wird die Vorlagenwahl darum auf die Varianten eingeschränkt, die
 * `{prefIn}`, `{prefKlammer}` oder `{chihoIn}` tragen; jede Ansicht hat mindestens eine solche.
 */
export const GETEILTER_NAME: ReadonlySet<string> = new Set(["府中市"]);

/**
 * Die Slugs der Charge 6: Seiten, deren BESTANDSNAME der Sitz oder Ortsteil ist und nicht die
 * Gemeinde, die die Seite bedient — `shimotoda` fuer 戸田市, `honmachi` fuer 八代市, `matsuto`
 * fuer 白山市.
 *
 * Gebraucht wird die Liste an genau einer Stelle, und das zweite Gegenlese-Tor hat sie gefunden:
 * `placeLd` setzt den rohen Bestandsnamen als `alternateName` ins JSON-LD. Fuer die 762 aelteren
 * Zeilen ist das wahr (姫路 / „Himeji“ ist derselbe Ort in zwei Schriften), fuer 38 der 47 hier
 * ist es ein ANDERER Ort: 八代市 bekaeme `alternateName: "Honmachi"` (本町, ein Viertel), 清水町
 * `"Fushimi"` (伏見 — die Zeichenfolge des 京都市伏見区), 太子町 `"Ikaruga"` (das nationale
 * Suchwort fuer 斑鳩/法隆寺). `alternateName` ist ein Feld, das Google zur Zusammenfuehrung von
 * Entitaeten liest, also eine strukturierte Falschaussage — und der einzige Ort, an dem diese
 * Charge eine ausliefert. `ld-place-labels` unterdrueckt das Feld fuer diese Slugs.
 *
 * Eine LISTE und keine Regel, weil die Frage „ist X die Romanisierung von Y“ nicht entscheidbar
 * ist: neun der 47 waeren sauber (`nihommatsu`/二本松, `maibara`/米原, `shimotoda`/下戸田 …), und
 * sie mitzunehmen kostet nichts — ein fehlendes `alternateName` ist kein Fehler, ein falsches
 * schon.
 */
export const JA_SITZ_SLUGS: ReadonlySet<string> = new Set([
  "funaishikawa", "fushimi", "higashigo", "higashinozoe", "hikiso", "honmachi", "hoshakuji",
  "ikaruga", "imaricho-ko", "ishigami", "kaitaichi", "kamizawa", "kanegusuku",
  "kanzakimachi-kanzaki", "kimokawa", "kinoshita", "kogota-ekimae", "kotari", "kurono",
  "maibara", "matsuto", "minase", "minawa", "miyaodai", "mombetsu", "morowa", "naka-niida",
  "nakatogari", "nihammatsu", "nihommatsu", "obita", "odacho-oda", "ogawa", "okawara",
  "oyanomachi-noboritate", "saiku", "shido", "shimotoda", "shizunai-furukawacho", "sugai",
  "takabo", "tatsuno-kita", "tosayamadacho-nakano", "yakami", "yamashita", "youkaichi",
  "yurigaoka",
]);

/**
 * CHARGE 4B — die 104 Seiten, die einen japanischen NAMEN haben und keine Faktenzeile.
 *
 * Charge 4a gab ihnen den Namen mit Traegerklammer (浅草（台東区）), weil sie keine Gemeinde
 * sind: Stadtteile, Sitze aufgeloester Gemeinden, vier Faelle, bei denen nur die Praefektur
 * belegbar war. Einen ABSATZ bekamen sie nicht, und damit auch keinen japanischen TITEL —
 * `jaCityTitle` steigt bei `!f` aus. Live am 09.10.2026 trugen sie deshalb die gemeinsame
 * Vorlage: 「浅草（台東区）の天気——今日・時間ごと・16日間予報」 mit 16日間 (0 von 132 gemessenen
 * Listen) und ohne 明日 (125 von 132). Bei 「青葉台（横浜市青葉区）（神奈川）の天気——今日」 kam
 * ein ZWEITES Klammerpaar dazu und der Deckel schnitt alles bis auf 今日 ab.
 *
 * WARUM EINE EIGENE TABELLE und keine Zeilen in JA_STAEDTE: dort heisst `full` „der amtliche
 * Gemeindename“, und ein Waechter nagelt das fest (`ja-city-copy.test.ts`: jedes `full`
 * endet auf 市区町村都). Ein Ortsteil hat keine Gemeindeform — 浅草 ist 浅草, nicht 浅草市 —,
 * und die Zeile mit 「東京都台東区浅草」 zu fuellen waere eine Adresse und kein Name. Die
 * Trennung haelt beide Zusagen scharf: JA_STAEDTE sind Gemeinden, JA_ORTSTEILE sind es nicht.
 *
 * `traeger` ist, was die Klammer des Namens schon sagt, als Feld: die Gemeinde (oder bei den
 * 27 Bezirken die Bezirkskette 横浜市青葉区, bei vier Faellen nur die Praefektur). `pref` kommt
 * aus dem admin1 des Bestandssatzes, `chiho` aus der Praefektur-Zuordnung, die die 851
 * Gemeindezeilen oben schon tragen — eine Quelle, keine zweite Liste.
 */
export interface JaOrtsteilFakten {
  pref: string;
  chiho: Chiho;
  /** Die Gemeinde, in der der Ortsteil liegt — der Inhalt der Traegerklammer des Namens. */
  traeger: string;
}

export const JA_ORTSTEILE: Readonly<Record<string, JaOrtsteilFakten>> = {
  "akatsuka": { pref: "東京都", chiho: "関東", traeger: "板橋区" },
  "akihabara": { pref: "東京都", chiho: "関東", traeger: "千代田区" },
  "amagi": { pref: "福岡県", chiho: "九州", traeger: "朝倉市" },
  "aobadai": { pref: "神奈川県", chiho: "関東", traeger: "横浜市青葉区" },
  "aoto": { pref: "東京都", chiho: "関東", traeger: "葛飾区" },
  "arai": { pref: "新潟県", chiho: "中部", traeger: "妙高市" },
  "arashiyama": { pref: "京都府", chiho: "近畿", traeger: "京都市右京区" },
  "asakusa": { pref: "東京都", chiho: "関東", traeger: "台東区" },
  "enzan": { pref: "山梨県", chiho: "中部", traeger: "甲州市" },
  "fujishiro": { pref: "茨城県", chiho: "関東", traeger: "取手市" },
  "funabori": { pref: "東京都", chiho: "関東", traeger: "江戸川区" },
  "furukawa": { pref: "宮城県", chiho: "東北", traeger: "大崎市" },
  "gion": { pref: "広島県", chiho: "中国", traeger: "広島市" },
  "gohyakkoku": { pref: "富山県", chiho: "中部", traeger: "立山町" },
  "gushikawa": { pref: "沖縄県", chiho: "沖縄", traeger: "うるま市" },
  "hakonegasaki": { pref: "東京都", chiho: "関東", traeger: "瑞穂町" },
  "hanawa": { pref: "秋田県", chiho: "東北", traeger: "鹿角市" },
  "haruta": { pref: "愛知県", chiho: "中部", traeger: "名古屋市中川区" },
  // 神栖市 liegt in 茨城県, nicht in 千葉県 — diese Datei sagt es selbst eine Zeile mit
  // `"kamisu"` weiter oben, und der 4a-Block in place-ja-city-names fuehrt 波崎（神栖市）
  // unter der Marke 「茨城県」. Die einzige solche Abweichung unter den 104, gefunden vom
  // zweiten Gegenlese-Tor; wirkungslos (keine Vorlage liest blankes {pref}), aber sie
  // haette 波崎 in den falschen Praefektur-Hub geschickt.
  "hasaki": { pref: "茨城県", chiho: "関東", traeger: "神栖市" },
  "hayashino": { pref: "岡山県", chiho: "中国", traeger: "美作市" },
  "hikarigaoka": { pref: "東京都", chiho: "関東", traeger: "練馬区" },
  "hirai": { pref: "東京都", chiho: "関東", traeger: "江戸川区" },
  "hirara": { pref: "沖縄県", chiho: "沖縄", traeger: "宮古島市" },
  "hizume": { pref: "岩手県", chiho: "東北", traeger: "紫波町" },
  "horikiri": { pref: "東京都", chiho: "関東", traeger: "葛飾区" },
  "horyuji": { pref: "奈良県", chiho: "近畿", traeger: "斑鳩町" },
  "hotaka": { pref: "長野県", chiho: "中部", traeger: "安曇野市" },
  "ijuin": { pref: "鹿児島県", chiho: "九州", traeger: "日置市" },
  "imaichi": { pref: "栃木県", chiho: "関東", traeger: "日光市" },
  "innoshima": { pref: "広島県", chiho: "中国", traeger: "尾道市" },
  "isawa": { pref: "山梨県", chiho: "中部", traeger: "笛吹市" },
  "ishige": { pref: "茨城県", chiho: "関東", traeger: "常総市" },
  "ishikawa": { pref: "沖縄県", chiho: "沖縄", traeger: "うるま市" },
  "iwai": { pref: "茨城県", chiho: "関東", traeger: "坂東市" },
  "iwase": { pref: "茨城県", chiho: "関東", traeger: "桜川市" },
  "kachidoki": { pref: "東京都", chiho: "関東", traeger: "中央区" },
  "kajiki": { pref: "鹿児島県", chiho: "九州", traeger: "姶良市" },
  "kamata": { pref: "東京都", chiho: "関東", traeger: "大田区" },
  "kamifukuoka": { pref: "埼玉県", chiho: "関東", traeger: "ふじみ野市" },
  "kamiiso": { pref: "北海道", chiho: "北海道", traeger: "北斗市" },
  "kokubu-matsuki": { pref: "鹿児島県", chiho: "九州", traeger: "霧島市" },
  "kurihama": { pref: "神奈川県", chiho: "関東", traeger: "横須賀市" },
  "kurihashi": { pref: "埼玉県", chiho: "関東", traeger: "久喜市" },
  "kuroiso": { pref: "栃木県", chiho: "関東", traeger: "那須塩原市" },
  "kushikino": { pref: "鹿児島県", chiho: "九州", traeger: "鹿児島県" },
  "machiya": { pref: "東京都", chiho: "関東", traeger: "荒川区" },
  "maebaru-chuo": { pref: "福岡県", chiho: "九州", traeger: "糸島市" },
  "maki": { pref: "新潟県", chiho: "中部", traeger: "新潟市" },
  "makuhari": { pref: "千葉県", chiho: "関東", traeger: "千葉市" },
  "maruoka": { pref: "福井県", chiho: "中部", traeger: "坂井市" },
  "matsubase": { pref: "熊本県", chiho: "九州", traeger: "宇城市" },
  "mie": { pref: "大分県", chiho: "九州", traeger: "豊後大野市" },
  "mikuni": { pref: "福井県", chiho: "中部", traeger: "坂井市" },
  "mizusawa": { pref: "岩手県", chiho: "東北", traeger: "奥州市" },
  "morohongo": { pref: "埼玉県", chiho: "関東", traeger: "毛呂山町" },
  "nakamura": { pref: "高知県", chiho: "四国", traeger: "四万十市" },
  "nakatsukuma": { pref: "佐賀県", chiho: "九州", traeger: "みやき町" },
  "narimasu": { pref: "東京都", chiho: "関東", traeger: "板橋区" },
  "naruto": { pref: "千葉県", chiho: "関東", traeger: "山武市" },
  "naze": { pref: "鹿児島県", chiho: "九州", traeger: "奄美市" },
  "nishiarai": { pref: "東京都", chiho: "関東", traeger: "足立区" },
  "oami": { pref: "千葉県", chiho: "関東", traeger: "千葉県" },
  "ogikubo": { pref: "東京都", chiho: "関東", traeger: "杉並区" },
  "oizumimachi": { pref: "東京都", chiho: "関東", traeger: "練馬区" },
  "ojima": { pref: "東京都", chiho: "関東", traeger: "江東区" },
  "omagari": { pref: "秋田県", chiho: "東北", traeger: "大仙市" },
  "omigawa": { pref: "千葉県", chiho: "関東", traeger: "香取市" },
  "onoda": { pref: "山口県", chiho: "中国", traeger: "山口県" },
  "ryuo": { pref: "山梨県", chiho: "中部", traeger: "甲斐市" },
  "sagara": { pref: "静岡県", chiho: "中部", traeger: "牧之原市" },
  "sakuradai": { pref: "東京都", chiho: "関東", traeger: "練馬区" },
  "sawara": { pref: "千葉県", chiho: "関東", traeger: "香取市" },
  "shimoda": { pref: "高知県", chiho: "四国", traeger: "四万十市" },
  "shimodate": { pref: "茨城県", chiho: "関東", traeger: "筑西市" },
  "shirone": { pref: "新潟県", chiho: "中部", traeger: "新潟市" },
  "shobu": { pref: "埼玉県", chiho: "関東", traeger: "久喜市" },
  "sobue": { pref: "愛知県", chiho: "中部", traeger: "稲沢市" },
  "takada": { pref: "岐阜県", chiho: "中部", traeger: "養老町" },
  "takanawa": { pref: "東京都", chiho: "関東", traeger: "港区" },
  "takashimadaira": { pref: "東京都", chiho: "関東", traeger: "板橋区" },
  "takefu": { pref: "福井県", chiho: "中部", traeger: "越前市" },
  "takinomiya": { pref: "香川県", chiho: "四国", traeger: "綾川町" },
  "tanashicho": { pref: "東京都", chiho: "関東", traeger: "西東京市" },
  "tanuma": { pref: "栃木県", chiho: "関東", traeger: "佐野市" },
  "tenno": { pref: "秋田県", chiho: "東北", traeger: "潟上市" },
  "tokuyama": { pref: "山口県", chiho: "中国", traeger: "周南市" },
  "tomobe": { pref: "茨城県", chiho: "関東", traeger: "笠間市" },
  "toyo": { pref: "東京都", chiho: "関東", traeger: "江東区" },
  "toyohama": { pref: "愛知県", chiho: "中部", traeger: "南知多町" },
  "toyosu": { pref: "東京都", chiho: "関東", traeger: "江東区" },
  "tsuma": { pref: "宮崎県", chiho: "九州", traeger: "西都市" },
  "tsurusaki": { pref: "大分県", chiho: "九州", traeger: "大分市" },
  "ujiie": { pref: "栃木県", chiho: "関東", traeger: "さくら市" },
  "ukima": { pref: "東京都", chiho: "関東", traeger: "北区" },
  "uwa": { pref: "愛媛県", chiho: "四国", traeger: "西予市" },
  "wadayama": { pref: "兵庫県", chiho: "近畿", traeger: "朝来市" },
  "yamoto": { pref: "宮城県", chiho: "東北", traeger: "東松島市" },
  "yokaichiba": { pref: "千葉県", chiho: "関東", traeger: "匝瑳市" },
  "yokoshiba": { pref: "千葉県", chiho: "関東", traeger: "千葉県" },
  "yokota": { pref: "東京都", chiho: "関東", traeger: "武蔵村山市" },
  "yono": { pref: "埼玉県", chiho: "関東", traeger: "さいたま市" },
  "yoshioka": { pref: "宮城県", chiho: "東北", traeger: "宮城県大和町" },
  "yotsuya": { pref: "東京都", chiho: "関東", traeger: "新宿区" },
  "yoyogi": { pref: "東京都", chiho: "関東", traeger: "渋谷区" },
};
