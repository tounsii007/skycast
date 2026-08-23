// ISO-3166 region names that must NOT come from the runtime's own ICU.
//
// WHY THIS EXISTS. Node and the browser bundle different CLDR releases, so
// `new Intl.DisplayNames([locale], { type: "region" }).of(cc)` is NOT a pure function of
// (cc, locale) — it also depends on WHO is asking. Measured on 2026-08-23 against Node 25.9
// (ICU 78.2) and Chromium 148: of the 280 region codes ICU knows, exactly FOUR disagree, and
// they disagree in EVERY one of the 34 shipped languages:
//
//     FK   Falkland Islands      vs  Falkland Islands (Islas Malvinas)
//     HK   Hong Kong SAR China   vs  Hong Kong
//     MO   Macao SAR China       vs  Macao
//     PS   Palestinian Territories vs Palestine
//
// Every other code matched, in every language. That is a small set with a large blast radius,
// because these names are rendered by CLIENT components inside a HYDRATED tree:
//
//   • /vi/beach-weather threw React #418 — and worse, the href differed too: the served HTML
//     linked /vi/beach-weather/country/falkland-islands while the client rewrote it to
//     …/falkland-islands-islas-malvinas. One of those two URLs does not exist.
//   • /fr/weather-countries mismatched its whole grid: the browse list sorts by the localized
//     name, and "Hong Kong" sorts under H while "R.A.S. chinoise de Hong Kong" sorts under R,
//     so every card after that point moved — a reorder no suppressHydrationWarning can absorb.
//
// PINNED TO THE SERVER SPELLING, deliberately. The browser's is arguably the nicer copy, but
// the whole URL layer is built on Node's: countrySlugFromCode() slugs it, the sitemap ships
// /country/hong-kong-sar-china, and seo/resolve-city-server.ts special-cases those exact
// strings. Adopting the browser's names would silently move indexed URLs. These values are
// therefore what the server ALREADY renders today — the client just stops disagreeing.
//
// The table is a CONSTANT, not something derived at runtime: pinning to whatever ICU the
// current Node happens to carry would put the URL shape at the mercy of a Node upgrade.
// region-names.test.ts locks the values and fails if a runtime drifts away from them.
//
// NOT covered: a browser that lacks a whole locale. Electron 42 ships no Icelandic region
// data (`Intl.DisplayNames.supportedLocalesOf(["is"])` → []), so there it answers /is/ pages
// in English for all 255 codes while the server answers in Icelandic. Fixing that needs the
// route language's region names SEEDED into the page the way the UI dictionary already is;
// suppressHydrationWarning at the render sites is what absorbs it today.

/** The four codes whose CLDR spelling differs between Node and the browser. */
export const PINNED_REGION_CODES = ["FK", "HK", "MO", "PS"] as const;

/** cc → locale → the SERVER's spelling. `en` doubles as the fallback for unlisted locales. */
export const REGION_NAME_PINS: Record<string, Record<string, string>> = {
  FK: {
    en: "Falkland Islands", de: "Falklandinseln", fr: "Îles Malouines", es: "Islas Malvinas",
    it: "Isole Falkland", pt: "Ilhas Malvinas", nl: "Falklandeilanden", pl: "Falklandy",
    ru: "Фолклендские о-ва", uk: "Фолклендські Острови", ro: "Insulele Falkland",
    el: "Νήσοι Φόκλαντ", cs: "Falklandské ostrovy", sk: "Falklandy", hu: "Falkland-szigetek",
    sv: "Falklandsöarna", da: "Falklandsøerne", fi: "Falklandinsaaret", nb: "Falklandsøyene",
    bg: "Фолкландски острови", hr: "Falklandski Otoci", sl: "Falklandski otoki",
    lt: "Folklando salos", lv: "Folklenda salas", et: "Falklandi saared", ca: "Illes Falkland",
    is: "Falklandseyjar", tr: "Falkland Adaları", ar: "جزر فوكلاند", fa: "جزایر فالکلند",
    ja: "フォークランド諸島", zh: "福克兰群岛", ko: "포클랜드 제도", vi: "Quần đảo Falkland",
  },
  HK: {
    en: "Hong Kong SAR China", de: "Sonderverwaltungsregion Hongkong",
    fr: "R.A.S. chinoise de Hong Kong", es: "RAE de Hong Kong (China)", it: "RAS di Hong Kong",
    pt: "Hong Kong, RAE da China", nl: "Hongkong SAR van China", pl: "SRA Hongkong (Chiny)",
    ru: "Гонконг (САР)", uk: "Гонконг, ОАР Китаю", ro: "R.A.S. Hong Kong, China",
    el: "Χονγκ Κονγκ ΕΔΠ Κίνας", cs: "Hongkong – ZAO Číny", sk: "Hongkong – OAO Číny",
    hu: "Hongkong KKT", sv: "Hongkong SAR", da: "SAR Hongkong",
    fi: "Hongkong – Kiinan erityishallintoalue", nb: "Hongkong SAR Kina",
    bg: "Хонконг, САР на Китай", hr: "PUP Hong Kong Kina",
    sl: "Posebno upravno območje Ljudske republike Kitajske Hongkong",
    lt: "Ypatingasis Administracinis Kinijos Regionas Honkongas",
    lv: "Ķīnas īpašās pārvaldes apgabals Honkonga", et: "Hongkongi erihalduspiirkond",
    ca: "Hong Kong (RAE Xina)", is: "sérstjórnarsvæðið Hong Kong", tr: "Çin Hong Kong ÖİB",
    ar: "هونغ كونغ الصينية (منطقة إدارية خاصة)", fa: "هنگ‌کنگ، منطقهٔ ویژهٔ اداری چین",
    ja: "中華人民共和国香港特別行政区", zh: "中国香港特别行政区", ko: "홍콩(중국 특별행정구)",
    vi: "Đặc khu Hành chính Hồng Kông, Trung Quốc",
  },
  MO: {
    en: "Macao SAR China", de: "Sonderverwaltungsregion Macau", fr: "R.A.S. chinoise de Macao",
    es: "RAE de Macao (China)", it: "RAS di Macao", pt: "Macau, RAE da China",
    nl: "Macau SAR van China", pl: "SRA Makau (Chiny)", ru: "Макао (САР)",
    uk: "Макао, ОАР Китаю", ro: "R.A.S. Macao, China", el: "Μακάο ΕΔΠ Κίνας",
    cs: "Macao – ZAO Číny", sk: "Macao – OAO Číny", hu: "Makaó KKT", sv: "Macao SAR",
    da: "SAR Macao", fi: "Macao – Kiinan erityishallintoalue", nb: "Macao SAR Kina",
    bg: "Макао, САР на Китай", hr: "PUP Makao Kina",
    sl: "Posebno upravno območje Kitajske Makav",
    lt: "Ypatingasis Administracinis Kinijos Regionas Makao",
    lv: "ĶTR īpašais administratīvais reģions Makao", et: "Macau erihalduspiirkond",
    ca: "Macau (RAE Xina)", is: "sérstjórnarsvæðið Makaó", tr: "Çin Makao ÖİB",
    ar: "منطقة ماكاو الإدارية الخاصة", fa: "ماکائو، منطقهٔ ویژهٔ اداری چین",
    ja: "中華人民共和国マカオ特別行政区", zh: "中国澳门特别行政区", ko: "마카오(중국 특별행정구)",
    vi: "Đặc khu Hành chính Macao, Trung Quốc",
  },
  PS: {
    en: "Palestinian Territories", de: "Palästinensische Autonomiegebiete",
    fr: "Territoires palestiniens", es: "Territorios Palestinos", it: "Territori Palestinesi",
    pt: "Territórios palestinos", nl: "Palestijnse gebieden", pl: "Terytoria Palestyńskie",
    ru: "Палестинские территории", uk: "Палестинські території", ro: "Teritoriile Palestiniene",
    el: "Παλαιστινιακά Εδάφη", cs: "Palestinská území", sk: "Palestínske územia",
    hu: "Palesztin Autonómia", sv: "Palestinska territorierna", da: "De palæstinensiske områder",
    fi: "Palestiinalaisalue", nb: "Det palestinske området", bg: "Палестински територии",
    hr: "Palestinsko područje", sl: "Palestinsko ozemlje", lt: "Palestinos teritorija",
    lv: "Palestīnas teritorijas", et: "Palestiina alad", ca: "Territoris palestins",
    is: "Heimastjórnarsvæði Palestínumanna", tr: "Filistin Bölgeleri", ar: "الأراضي الفلسطينية",
    fa: "سرزمین‌های فلسطینی", ja: "パレスチナ自治区", zh: "巴勒斯坦领土",
    ko: "팔레스타인 지구", vi: "Lãnh thổ Palestine",
  },
};

/**
 * The pinned name for a region, or `undefined` when the code is not one of the four —
 * callers then keep their own `Intl.DisplayNames` path, which agrees everywhere else.
 *
 * Resolution mirrors the dictionary's: exact locale, then its base subtag (de-AT → de), then
 * English. `cc` is case-insensitive; anything that is not a 2-letter code returns undefined.
 */
export function pinnedRegionName(cc: string | undefined, locale = "en"): string | undefined {
  const code = (cc || "").trim().toUpperCase();
  const pins = REGION_NAME_PINS[code];
  if (!pins) return undefined;
  const loc = (locale || "en").trim();
  return pins[loc] ?? pins[loc.split("-")[0]] ?? pins.en;
}

/** The pinned ENGLISH name — the one every slug/URL is built from. */
export function pinnedEnglishRegionName(cc: string | undefined): string | undefined {
  return pinnedRegionName(cc, "en");
}
