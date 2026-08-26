// Continent-aware "more comparisons" module for /weather-compare/<a>-vs-<b>.
//
// THE PROBLEM IT REPLACES. CompareView shipped ONE hard-coded array of 32 European cities and
// rendered it unconditionally under the heading "More European comparisons". Measured live on
// 26.08.2026 over 123 sampled comparison pages: the block was present on 123 of 123, and 82 of
// them carried a byte-identical 33-city list. On a pair that has nothing to do with Europe the
// heading was simply false — `mbarara-vs-nansana` (both Uganda) offered the reader "More
// European comparisons".
//
// That is two faults at once. It is duplicate text (the same ~40 words and the same 33 links on
// every page in a 30,000-URL pool), and it is a bad internal link graph: a reader on a Ugandan
// comparison is offered Reykjavik and Vilnius, while Nairobi and Kampala — the comparisons they
// would actually click — are nowhere on the page.
//
// THE FIX. Pick the pool from the PRIMARY city's own continent and say so in the heading. The
// block then differs by continent instead of being constant, and every link is plausibly next
// for the reader who is on that page.
//
// WHY FULL PHRASES AND NOT "More comparisons in {continent}". Several of the 34 languages cannot
// take a continent name as a slot: Hungarian wants the adjective ("további afrikai
// összehasonlítások"), Finnish and the Baltic languages inflect the noun into a locative case
// (Afrikassa / Āfrikā / Afrikoje), Turkish needs the apostrophe before the case suffix
// (Afrika'da), and Catalan needs the elided article (a l'Àfrica). A placeholder would ship
// broken grammar in a third of the corpus, so each language carries seven finished headings.
// The Europe heading is the string CompareView already shipped, so nothing reviewed changes.
import type { Continent } from "@/lib/continents";
import { stableHash } from "./stable-hash";

/** A suggestion pill: canonical English city name + ISO-3166 alpha-2 country code. The name is
 *  slugified into the compare token and localized for display, exactly as before. */
export type SuggestCity = readonly [name: string, countryCode: string];

/**
 * Per-continent suggestion pools. Canonical English names only — CompareView turns each into a
 * COUNTRY-SCOPED token (`uganda_kampala`), so same-name places in different countries (San Jose
 * CR vs US, Queenstown NZ vs ZA) resolve to the intended city rather than to whichever one the
 * bare slug happens to hit.
 */
export const CONTINENT_CITIES: Record<Continent, readonly SuggestCity[]> = {
  // The list CompareView shipped, unchanged — it was right for European pairs all along.
  Europe: [
    ["Paris", "FR"], ["London", "GB"], ["Berlin", "DE"], ["Madrid", "ES"], ["Rome", "IT"],
    ["Amsterdam", "NL"], ["Vienna", "AT"], ["Lisbon", "PT"], ["Prague", "CZ"], ["Barcelona", "ES"],
    ["Copenhagen", "DK"], ["Athens", "GR"], ["Brussels", "BE"], ["Dublin", "IE"], ["Stockholm", "SE"],
    ["Oslo", "NO"], ["Helsinki", "FI"], ["Warsaw", "PL"], ["Budapest", "HU"], ["Bucharest", "RO"],
    ["Bern", "CH"], ["Luxembourg", "LU"], ["Valletta", "MT"], ["Nicosia", "CY"], ["Bratislava", "SK"],
    ["Ljubljana", "SI"], ["Zagreb", "HR"], ["Reykjavik", "IS"], ["Tallinn", "EE"], ["Riga", "LV"],
    ["Vilnius", "LT"], ["Moscow", "RU"], ["Kyiv", "UA"],
  ],
  Africa: [
    ["Cairo", "EG"], ["Lagos", "NG"], ["Nairobi", "KE"], ["Johannesburg", "ZA"], ["Cape Town", "ZA"],
    ["Casablanca", "MA"], ["Marrakesh", "MA"], ["Tunis", "TN"], ["Algiers", "DZ"], ["Accra", "GH"],
    ["Addis Ababa", "ET"], ["Dakar", "SN"], ["Abidjan", "CI"], ["Kinshasa", "CD"], ["Luanda", "AO"],
    ["Dar es Salaam", "TZ"], ["Kampala", "UG"], ["Khartoum", "SD"], ["Rabat", "MA"], ["Alexandria", "EG"],
    ["Durban", "ZA"], ["Port Louis", "MU"], ["Windhoek", "NA"], ["Gaborone", "BW"], ["Harare", "ZW"],
    ["Lusaka", "ZM"], ["Maputo", "MZ"], ["Kigali", "RW"], ["Bamako", "ML"], ["Hurghada", "EG"],
    ["Zanzibar", "TZ"], ["Nouakchott", "MR"],
  ],
  Asia: [
    ["Tokyo", "JP"], ["Seoul", "KR"], ["Beijing", "CN"], ["Shanghai", "CN"], ["Hong Kong", "HK"],
    ["Singapore", "SG"], ["Bangkok", "TH"], ["Kuala Lumpur", "MY"], ["Jakarta", "ID"], ["Manila", "PH"],
    ["Hanoi", "VN"], ["Ho Chi Minh City", "VN"], ["Delhi", "IN"], ["Mumbai", "IN"], ["Bangalore", "IN"],
    ["Dhaka", "BD"], ["Karachi", "PK"], ["Lahore", "PK"], ["Colombo", "LK"], ["Kathmandu", "NP"],
    ["Dubai", "AE"], ["Abu Dhabi", "AE"], ["Doha", "QA"], ["Riyadh", "SA"], ["Jeddah", "SA"],
    ["Muscat", "OM"], ["Tehran", "IR"], ["Baghdad", "IQ"], ["Istanbul", "TR"], ["Taipei", "TW"],
    ["Osaka", "JP"], ["Almaty", "KZ"], ["Tashkent", "UZ"], ["Baku", "AZ"],
  ],
  "N.America": [
    ["New York City", "US"], ["Los Angeles", "US"], ["Chicago", "US"], ["Miami", "US"],
    ["San Francisco", "US"], ["Las Vegas", "US"], ["Seattle", "US"], ["Boston", "US"],
    ["Houston", "US"], ["Denver", "US"], ["Toronto", "CA"], ["Vancouver", "CA"], ["Montreal", "CA"],
    ["Calgary", "CA"], ["Mexico City", "MX"], ["Cancun", "MX"], ["Guadalajara", "MX"],
    ["Monterrey", "MX"], ["Havana", "CU"], ["Kingston", "JM"], ["Santo Domingo", "DO"],
    ["San Juan", "PR"], ["Nassau", "BS"], ["Panama City", "PA"], ["San Jose", "CR"],
    ["Guatemala City", "GT"], ["San Salvador", "SV"], ["Managua", "NI"], ["Bridgetown", "BB"],
    ["Port of Spain", "TT"], ["Oranjestad", "AW"], ["Belize City", "BZ"],
  ],
  "S.America": [
    ["Sao Paulo", "BR"], ["Rio de Janeiro", "BR"], ["Brasilia", "BR"], ["Salvador", "BR"],
    ["Fortaleza", "BR"], ["Recife", "BR"], ["Manaus", "BR"], ["Porto Alegre", "BR"],
    ["Curitiba", "BR"], ["Belo Horizonte", "BR"], ["Buenos Aires", "AR"], ["Cordoba", "AR"],
    ["Rosario", "AR"], ["Mendoza", "AR"], ["Santiago", "CL"], ["Valparaiso", "CL"],
    ["Lima", "PE"], ["Cusco", "PE"], ["Arequipa", "PE"], ["Bogota", "CO"], ["Medellin", "CO"],
    ["Cartagena", "CO"], ["Barranquilla", "CO"], ["Quito", "EC"], ["Guayaquil", "EC"],
    ["Caracas", "VE"], ["Montevideo", "UY"], ["Asuncion", "PY"], ["La Paz", "BO"],
    ["Santa Cruz de la Sierra", "BO"], ["Georgetown", "GY"], ["Paramaribo", "SR"],
  ],
  Oceania: [
    ["Sydney", "AU"], ["Melbourne", "AU"], ["Brisbane", "AU"], ["Perth", "AU"], ["Adelaide", "AU"],
    ["Gold Coast", "AU"], ["Canberra", "AU"], ["Hobart", "AU"], ["Darwin", "AU"], ["Cairns", "AU"],
    ["Townsville", "AU"], ["Newcastle", "AU"], ["Auckland", "NZ"], ["Wellington", "NZ"],
    ["Christchurch", "NZ"], ["Queenstown", "NZ"], ["Dunedin", "NZ"], ["Hamilton", "NZ"],
    ["Suva", "FJ"], ["Nadi", "FJ"], ["Port Moresby", "PG"], ["Noumea", "NC"], ["Papeete", "PF"],
    ["Apia", "WS"], ["Port Vila", "VU"], ["Honiara", "SB"],
  ],
  // A country the continent table does not know (and the handful of territories that fall
  // through it) gets the worldwide metros — the same pool the holiday strip draws on.
  Other: [
    ["London", "GB"], ["Paris", "FR"], ["New York City", "US"], ["Tokyo", "JP"], ["Dubai", "AE"],
    ["Singapore", "SG"], ["Sydney", "AU"], ["Istanbul", "TR"], ["Rome", "IT"], ["Barcelona", "ES"],
    ["Bangkok", "TH"], ["Hong Kong", "HK"], ["Los Angeles", "US"], ["Cairo", "EG"],
    ["Cape Town", "ZA"], ["Rio de Janeiro", "BR"], ["Buenos Aires", "AR"], ["Mexico City", "MX"],
    ["Toronto", "CA"], ["Amsterdam", "NL"], ["Berlin", "DE"], ["Moscow", "RU"], ["Mumbai", "IN"],
    ["Seoul", "KR"], ["Shanghai", "CN"], ["Auckland", "NZ"], ["Nairobi", "KE"], ["Lisbon", "PT"],
  ],
};

export type ContinentHeadings = Record<Continent, string>;

/**
 * Section heading per language and continent. Seven finished phrases each — see the header note
 * on why this is not a `{continent}` template. Missing languages fall back to English, the same
 * local-table pattern as compare-qa-i18n / compare-suggest-i18n (no app-i18n coverage-gate key).
 */
export const CONTINENT_HEADING: Record<string, ContinentHeadings> = {
  en: { Europe: "More European comparisons", Africa: "More comparisons in Africa", Asia: "More comparisons in Asia", "N.America": "More comparisons in North America", "S.America": "More comparisons in South America", Oceania: "More comparisons in Oceania", Other: "More comparisons worldwide" },
  de: { Europe: "Weitere Vergleiche in Europa", Africa: "Weitere Vergleiche in Afrika", Asia: "Weitere Vergleiche in Asien", "N.America": "Weitere Vergleiche in Nordamerika", "S.America": "Weitere Vergleiche in Südamerika", Oceania: "Weitere Vergleiche in Ozeanien", Other: "Weitere Vergleiche weltweit" },
  fr: { Europe: "Autres comparaisons en Europe", Africa: "Autres comparaisons en Afrique", Asia: "Autres comparaisons en Asie", "N.America": "Autres comparaisons en Amérique du Nord", "S.America": "Autres comparaisons en Amérique du Sud", Oceania: "Autres comparaisons en Océanie", Other: "Autres comparaisons dans le monde" },
  es: { Europe: "Más comparaciones en Europa", Africa: "Más comparaciones en África", Asia: "Más comparaciones en Asia", "N.America": "Más comparaciones en América del Norte", "S.America": "Más comparaciones en América del Sur", Oceania: "Más comparaciones en Oceanía", Other: "Más comparaciones en todo el mundo" },
  it: { Europe: "Altri confronti in Europa", Africa: "Altri confronti in Africa", Asia: "Altri confronti in Asia", "N.America": "Altri confronti in Nord America", "S.America": "Altri confronti in Sud America", Oceania: "Altri confronti in Oceania", Other: "Altri confronti nel mondo" },
  pt: { Europe: "Mais comparações na Europa", Africa: "Mais comparações na África", Asia: "Mais comparações na Ásia", "N.America": "Mais comparações na América do Norte", "S.America": "Mais comparações na América do Sul", Oceania: "Mais comparações na Oceania", Other: "Mais comparações pelo mundo" },
  nl: { Europe: "Meer vergelijkingen in Europa", Africa: "Meer vergelijkingen in Afrika", Asia: "Meer vergelijkingen in Azië", "N.America": "Meer vergelijkingen in Noord-Amerika", "S.America": "Meer vergelijkingen in Zuid-Amerika", Oceania: "Meer vergelijkingen in Oceanië", Other: "Meer vergelijkingen wereldwijd" },
  pl: { Europe: "Więcej porównań w Europie", Africa: "Więcej porównań w Afryce", Asia: "Więcej porównań w Azji", "N.America": "Więcej porównań w Ameryce Północnej", "S.America": "Więcej porównań w Ameryce Południowej", Oceania: "Więcej porównań w Oceanii", Other: "Więcej porównań na świecie" },
  ru: { Europe: "Другие сравнения по Европе", Africa: "Другие сравнения по Африке", Asia: "Другие сравнения по Азии", "N.America": "Другие сравнения по Северной Америке", "S.America": "Другие сравнения по Южной Америке", Oceania: "Другие сравнения по Океании", Other: "Другие сравнения по всему миру" },
  uk: { Europe: "Інші порівняння в Європі", Africa: "Інші порівняння в Африці", Asia: "Інші порівняння в Азії", "N.America": "Інші порівняння у Північній Америці", "S.America": "Інші порівняння у Південній Америці", Oceania: "Інші порівняння в Океанії", Other: "Інші порівняння у світі" },
  ro: { Europe: "Mai multe comparații în Europa", Africa: "Mai multe comparații în Africa", Asia: "Mai multe comparații în Asia", "N.America": "Mai multe comparații în America de Nord", "S.America": "Mai multe comparații în America de Sud", Oceania: "Mai multe comparații în Oceania", Other: "Mai multe comparații din întreaga lume" },
  el: { Europe: "Περισσότερες συγκρίσεις στην Ευρώπη", Africa: "Περισσότερες συγκρίσεις στην Αφρική", Asia: "Περισσότερες συγκρίσεις στην Ασία", "N.America": "Περισσότερες συγκρίσεις στη Βόρεια Αμερική", "S.America": "Περισσότερες συγκρίσεις στη Νότια Αμερική", Oceania: "Περισσότερες συγκρίσεις στην Ωκεανία", Other: "Περισσότερες συγκρίσεις σε όλο τον κόσμο" },
  cs: { Europe: "Další srovnání v Evropě", Africa: "Další srovnání v Africe", Asia: "Další srovnání v Asii", "N.America": "Další srovnání v Severní Americe", "S.America": "Další srovnání v Jižní Americe", Oceania: "Další srovnání v Oceánii", Other: "Další srovnání po celém světě" },
  sk: { Europe: "Ďalšie porovnania v Európe", Africa: "Ďalšie porovnania v Afrike", Asia: "Ďalšie porovnania v Ázii", "N.America": "Ďalšie porovnania v Severnej Amerike", "S.America": "Ďalšie porovnania v Južnej Amerike", Oceania: "Ďalšie porovnania v Oceánii", Other: "Ďalšie porovnania z celého sveta" },
  hu: { Europe: "További európai összehasonlítások", Africa: "További afrikai összehasonlítások", Asia: "További ázsiai összehasonlítások", "N.America": "További észak-amerikai összehasonlítások", "S.America": "További dél-amerikai összehasonlítások", Oceania: "További óceániai összehasonlítások", Other: "További összehasonlítások a világ minden tájáról" },
  sv: { Europe: "Fler jämförelser i Europa", Africa: "Fler jämförelser i Afrika", Asia: "Fler jämförelser i Asien", "N.America": "Fler jämförelser i Nordamerika", "S.America": "Fler jämförelser i Sydamerika", Oceania: "Fler jämförelser i Oceanien", Other: "Fler jämförelser i hela världen" },
  da: { Europe: "Flere sammenligninger i Europa", Africa: "Flere sammenligninger i Afrika", Asia: "Flere sammenligninger i Asien", "N.America": "Flere sammenligninger i Nordamerika", "S.America": "Flere sammenligninger i Sydamerika", Oceania: "Flere sammenligninger i Oceanien", Other: "Flere sammenligninger i hele verden" },
  fi: { Europe: "Lisää vertailuja Euroopassa", Africa: "Lisää vertailuja Afrikassa", Asia: "Lisää vertailuja Aasiassa", "N.America": "Lisää vertailuja Pohjois-Amerikassa", "S.America": "Lisää vertailuja Etelä-Amerikassa", Oceania: "Lisää vertailuja Oseaniassa", Other: "Lisää vertailuja ympäri maailmaa" },
  nb: { Europe: "Flere sammenligninger i Europa", Africa: "Flere sammenligninger i Afrika", Asia: "Flere sammenligninger i Asia", "N.America": "Flere sammenligninger i Nord-Amerika", "S.America": "Flere sammenligninger i Sør-Amerika", Oceania: "Flere sammenligninger i Oseania", Other: "Flere sammenligninger i hele verden" },
  bg: { Europe: "Още сравнения в Европа", Africa: "Още сравнения в Африка", Asia: "Още сравнения в Азия", "N.America": "Още сравнения в Северна Америка", "S.America": "Още сравнения в Южна Америка", Oceania: "Още сравнения в Океания", Other: "Още сравнения от цял свят" },
  hr: { Europe: "Više usporedbi u Europi", Africa: "Više usporedbi u Africi", Asia: "Više usporedbi u Aziji", "N.America": "Više usporedbi u Sjevernoj Americi", "S.America": "Više usporedbi u Južnoj Americi", Oceania: "Više usporedbi u Oceaniji", Other: "Više usporedbi iz cijeloga svijeta" },
  sl: { Europe: "Več primerjav v Evropi", Africa: "Več primerjav v Afriki", Asia: "Več primerjav v Aziji", "N.America": "Več primerjav v Severni Ameriki", "S.America": "Več primerjav v Južni Ameriki", Oceania: "Več primerjav v Oceaniji", Other: "Več primerjav z vsega sveta" },
  lt: { Europe: "Daugiau palyginimų Europoje", Africa: "Daugiau palyginimų Afrikoje", Asia: "Daugiau palyginimų Azijoje", "N.America": "Daugiau palyginimų Šiaurės Amerikoje", "S.America": "Daugiau palyginimų Pietų Amerikoje", Oceania: "Daugiau palyginimų Okeanijoje", Other: "Daugiau palyginimų visame pasaulyje" },
  lv: { Europe: "Vairāk salīdzinājumu Eiropā", Africa: "Vairāk salīdzinājumu Āfrikā", Asia: "Vairāk salīdzinājumu Āzijā", "N.America": "Vairāk salīdzinājumu Ziemeļamerikā", "S.America": "Vairāk salīdzinājumu Dienvidamerikā", Oceania: "Vairāk salīdzinājumu Okeānijā", Other: "Vairāk salīdzinājumu visā pasaulē" },
  et: { Europe: "Veel võrdlusi Euroopas", Africa: "Veel võrdlusi Aafrikas", Asia: "Veel võrdlusi Aasias", "N.America": "Veel võrdlusi Põhja-Ameerikas", "S.America": "Veel võrdlusi Lõuna-Ameerikas", Oceania: "Veel võrdlusi Okeaanias", Other: "Veel võrdlusi kogu maailmast" },
  ca: { Europe: "Més comparacions a Europa", Africa: "Més comparacions a l'Àfrica", Asia: "Més comparacions a l'Àsia", "N.America": "Més comparacions a l'Amèrica del Nord", "S.America": "Més comparacions a l'Amèrica del Sud", Oceania: "Més comparacions a Oceania", Other: "Més comparacions arreu del món" },
  is: { Europe: "Fleiri samanburðir í Evrópu", Africa: "Fleiri samanburðir í Afríku", Asia: "Fleiri samanburðir í Asíu", "N.America": "Fleiri samanburðir í Norður-Ameríku", "S.America": "Fleiri samanburðir í Suður-Ameríku", Oceania: "Fleiri samanburðir í Eyjaálfu", Other: "Fleiri samanburðir um allan heim" },
  tr: { Europe: "Avrupa'da daha fazla karşılaştırma", Africa: "Afrika'da daha fazla karşılaştırma", Asia: "Asya'da daha fazla karşılaştırma", "N.America": "Kuzey Amerika'da daha fazla karşılaştırma", "S.America": "Güney Amerika'da daha fazla karşılaştırma", Oceania: "Okyanusya'da daha fazla karşılaştırma", Other: "Dünya genelinde daha fazla karşılaştırma" },
  ar: { Europe: "مزيد من المقارنات في أوروبا", Africa: "مزيد من المقارنات في أفريقيا", Asia: "مزيد من المقارنات في آسيا", "N.America": "مزيد من المقارنات في أمريكا الشمالية", "S.America": "مزيد من المقارنات في أمريكا الجنوبية", Oceania: "مزيد من المقارنات في أوقيانوسيا", Other: "مزيد من المقارنات حول العالم" },
  fa: { Europe: "مقایسه‌های بیشتر در اروپا", Africa: "مقایسه‌های بیشتر در آفریقا", Asia: "مقایسه‌های بیشتر در آسیا", "N.America": "مقایسه‌های بیشتر در آمریکای شمالی", "S.America": "مقایسه‌های بیشتر در آمریکای جنوبی", Oceania: "مقایسه‌های بیشتر در اقیانوسیه", Other: "مقایسه‌های بیشتر در سراسر جهان" },
  ja: { Europe: "ヨーロッパの他の比較", Africa: "アフリカの他の比較", Asia: "アジアの他の比較", "N.America": "北アメリカの他の比較", "S.America": "南アメリカの他の比較", Oceania: "オセアニアの他の比較", Other: "世界各地の他の比較" },
  zh: { Europe: "更多欧洲对比", Africa: "更多非洲对比", Asia: "更多亚洲对比", "N.America": "更多北美洲对比", "S.America": "更多南美洲对比", Oceania: "更多大洋洲对比", Other: "更多全球对比" },
  ko: { Europe: "유럽의 다른 비교", Africa: "아프리카의 다른 비교", Asia: "아시아의 다른 비교", "N.America": "북아메리카의 다른 비교", "S.America": "남아메리카의 다른 비교", Oceania: "오세아니아의 다른 비교", Other: "전 세계의 다른 비교" },
  vi: { Europe: "Thêm so sánh ở châu Âu", Africa: "Thêm so sánh ở châu Phi", Asia: "Thêm so sánh ở châu Á", "N.America": "Thêm so sánh ở Bắc Mỹ", "S.America": "Thêm so sánh ở Nam Mỹ", Oceania: "Thêm so sánh ở châu Đại Dương", Other: "Thêm so sánh trên toàn thế giới" },
};

/** The heading for `continent` in `lang`, falling back to English. */
export function continentHeading(lang: string, continent: Continent): string {
  return (CONTINENT_HEADING[lang] ?? CONTINENT_HEADING.en)[continent] ?? CONTINENT_HEADING.en[continent];
}

/** Stable 32-bit hash of the pair, so every page keeps the same suggestions across crawls. */
export function pairSeed(aToken: string, bToken: string): number {
  return stableHash(aToken, bToken);
}

/**
 * `count` entries from `pool`, starting at a seed-derived offset and wrapping around.
 *
 * A fixed slice would hand every page in a continent the same links — which is exactly the
 * defect this module replaces (82 of 123 sampled pages carried a byte-identical 33-city list).
 * Rotating the window makes the block differ between pairs while staying stable FOR a pair, and
 * it spreads internal link equity across the whole pool instead of piling it on the first N.
 */
export function ringPick<T>(pool: readonly T[], count: number, seed: number): T[] {
  if (pool.length === 0) return [];
  if (pool.length <= count) return pool.slice();
  const start = seed % pool.length;
  return Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length]);
}
