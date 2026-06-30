/**
 * Localizes country and (well-known) city names so the displayed place follows
 * the active UI language — e.g. "Germany" → Allemagne (fr) / Germania (it),
 * "Köln" → Cologne (fr) / Colonia (it). Pure & dependency-free so it is easy to
 * unit-test. Country names come from the built-in Intl.DisplayNames (covers
 * every country in every language); city exonyms come from the curated table
 * below (cities without an entry — like Marburg — are returned unchanged, which
 * is correct, since most place names are identical across languages).
 */

/* ------------------------------- countries ------------------------------- */

const regionCache = new Map<string, Intl.DisplayNames | null>();
function regionNames(locale: string): Intl.DisplayNames | null {
  if (regionCache.has(locale)) return regionCache.get(locale)!;
  let dn: Intl.DisplayNames | null = null;
  try {
    // fallback:"none" → unknown/invalid codes return undefined (we use our own
    // fallback) instead of a localized "unknown region" placeholder.
    dn = new Intl.DisplayNames([locale, "en"], { type: "region", fallback: "none" });
  } catch {
    dn = null;
  }
  regionCache.set(locale, dn);
  return dn;
}

/** Localized country name from an ISO-3166 alpha-2 code (e.g. "DE","fr" → "Allemagne"). */
export function localizedCountry(code: string | undefined, locale: string, fallback = ""): string {
  const cc = (code || "").trim().toUpperCase();
  if (cc.length !== 2) return fallback;
  try {
    const name = regionNames(locale)?.of(cc);
    if (name && name !== cc) return name;
  } catch {
    /* unsupported code/locale */
  }
  return fallback || cc;
}

/* --------------------------------- cities -------------------------------- */

type Names = Record<string, string>;

/**
 * Well-known cities whose name differs across languages. `names` maps a language
 * code to that city's name; any language not listed falls back to English, then
 * to the looked-up spelling. All listed spellings act as lookup aliases, so a
 * place stored as "Cologne" still localizes to "Köln" in German.
 */
const CITY_EXONYMS: Names[] = [
  { en: "Cologne", de: "Köln", fr: "Cologne", es: "Colonia", it: "Colonia", pt: "Colónia", nl: "Keulen", pl: "Kolonia", ru: "Кёльн", uk: "Кельн", tr: "Köln", el: "Κολωνία", ar: "كولونيا", fa: "کلن" },
  { en: "Munich", de: "München", fr: "Munich", es: "Múnich", it: "Monaco di Baviera", pt: "Munique", nl: "München", pl: "Monachium", ru: "Мюнхен", cs: "Mnichov", el: "Μόναχο", ar: "ميونخ", fa: "مونیخ" },
  { en: "Vienna", de: "Wien", fr: "Vienne", es: "Viena", it: "Vienna", pt: "Viena", nl: "Wenen", pl: "Wiedeń", ru: "Вена", cs: "Vídeň", hu: "Bécs", el: "Βιέννη", ar: "فيينا", fa: "وین" },
  { en: "Rome", de: "Rom", fr: "Rome", es: "Roma", it: "Roma", pt: "Roma", nl: "Rome", pl: "Rzym", ru: "Рим", el: "Ρώμη", ar: "روما", fa: "رم" },
  { en: "Milan", de: "Mailand", fr: "Milan", es: "Milán", it: "Milano", pt: "Milão", nl: "Milaan", pl: "Mediolan", ru: "Милан", el: "Μιλάνο", ar: "ميلانو", fa: "میلان" },
  { en: "Florence", de: "Florenz", fr: "Florence", es: "Florencia", it: "Firenze", pt: "Florença", nl: "Florence", pl: "Florencja", ru: "Флоренция", ar: "فلورنسا", fa: "فلورانس" },
  { en: "Venice", de: "Venedig", fr: "Venise", es: "Venecia", it: "Venezia", pt: "Veneza", nl: "Venetië", pl: "Wenecja", ru: "Венеция", ar: "البندقية", fa: "ونیز" },
  { en: "Naples", de: "Neapel", fr: "Naples", es: "Nápoles", it: "Napoli", pt: "Nápoles", nl: "Napels", pl: "Neapol", ru: "Неаполь", ar: "نابولي", fa: "ناپل" },
  { en: "Turin", de: "Turin", fr: "Turin", es: "Turín", it: "Torino", pt: "Turim", nl: "Turijn", pl: "Turyn", ru: "Турин", ar: "تورينو", fa: "تورین" },
  { en: "Prague", de: "Prag", fr: "Prague", es: "Praga", it: "Praga", pt: "Praga", nl: "Praag", pl: "Praga", ru: "Прага", cs: "Praha", el: "Πράγα", ar: "براغ", fa: "پراگ" },
  { en: "Warsaw", de: "Warschau", fr: "Varsovie", es: "Varsovia", it: "Varsavia", pt: "Varsóvia", nl: "Warschau", pl: "Warszawa", ru: "Варшава", ar: "وارسو", fa: "ورشو" },
  { en: "Cracow", de: "Krakau", fr: "Cracovie", es: "Cracovia", it: "Cracovia", pt: "Cracóvia", nl: "Krakau", pl: "Kraków", ru: "Краков", ar: "كراكوف", fa: "کراکوف" },
  { en: "Lisbon", de: "Lissabon", fr: "Lisbonne", es: "Lisboa", it: "Lisbona", pt: "Lisboa", nl: "Lissabon", pl: "Lizbona", ru: "Лиссабон", ar: "لشبونة", fa: "لیسبون" },
  { en: "Moscow", de: "Moskau", fr: "Moscou", es: "Moscú", it: "Mosca", pt: "Moscovo", nl: "Moskou", pl: "Moskwa", ru: "Москва", uk: "Москва", el: "Μόσχα", ar: "موسكو", fa: "مسکو" },
  { en: "Athens", de: "Athen", fr: "Athènes", es: "Atenas", it: "Atene", pt: "Atenas", nl: "Athene", pl: "Ateny", ru: "Афины", el: "Αθήνα", ar: "أثينا", fa: "آتن" },
  { en: "Copenhagen", de: "Kopenhagen", fr: "Copenhague", es: "Copenhague", it: "Copenaghen", pt: "Copenhaga", nl: "Kopenhagen", pl: "Kopenhaga", da: "København", ru: "Копенгаген", ar: "كوبنهاغن", fa: "کپنهاگ" },
  { en: "Brussels", de: "Brüssel", fr: "Bruxelles", es: "Bruselas", it: "Bruxelles", pt: "Bruxelas", nl: "Brussel", pl: "Bruksela", ru: "Брюссель", ar: "بروكسل", fa: "بروکسل" },
  { en: "Antwerp", de: "Antwerpen", fr: "Anvers", es: "Amberes", it: "Anversa", pt: "Antuérpia", nl: "Antwerpen", pl: "Antwerpia", ar: "أنتويرب", fa: "آنتورپ" },
  { en: "The Hague", de: "Den Haag", fr: "La Haye", es: "La Haya", it: "L'Aia", pt: "Haia", nl: "Den Haag", pl: "Haga", ar: "لاهاي", fa: "لاهه" },
  { en: "Seville", de: "Sevilla", fr: "Séville", es: "Sevilla", it: "Siviglia", pt: "Sevilha", nl: "Sevilla", pl: "Sewilla", ar: "إشبيلية", fa: "سویل" },
  { en: "Nuremberg", de: "Nürnberg", fr: "Nuremberg", es: "Núremberg", it: "Norimberga", pt: "Nuremberga", nl: "Neurenberg", pl: "Norymberga", ar: "نورمبرغ", fa: "نورنبرگ" },
  { en: "Belgrade", de: "Belgrad", fr: "Belgrade", es: "Belgrado", it: "Belgrado", pt: "Belgrado", nl: "Belgrado", pl: "Belgrad", hr: "Beograd", ru: "Белград", ar: "بلغراد", fa: "بلگراد" },
  { en: "Bucharest", de: "Bukarest", fr: "Bucarest", es: "Bucarest", it: "Bucarest", pt: "Bucareste", nl: "Boekarest", pl: "Bukareszt", ro: "București", ru: "Бухарест", ar: "بوخارست", fa: "بخارست" },
  { en: "Gothenburg", de: "Göteborg", fr: "Göteborg", es: "Gotemburgo", it: "Göteborg", pt: "Gotemburgo", nl: "Göteborg", pl: "Göteborg", sv: "Göteborg", ar: "غوتنبرغ", fa: "گوتنبرگ" },

  /* ---- more European capitals & major cities (incl. ar/fa/ru/uk/el) ---- */
  { en: "Paris", de: "Paris", fr: "Paris", es: "París", it: "Parigi", pt: "Paris", nl: "Parijs", pl: "Paryż", ru: "Париж", uk: "Париж", el: "Παρίσι", tr: "Paris", ar: "باريس", fa: "پاریس" },
  { en: "London", de: "London", fr: "Londres", es: "Londres", it: "Londra", pt: "Londres", nl: "Londen", pl: "Londyn", ru: "Лондон", uk: "Лондон", el: "Λονδίνο", tr: "Londra", ar: "لندن", fa: "لندن" },
  { en: "Berlin", de: "Berlin", fr: "Berlin", es: "Berlín", it: "Berlino", pt: "Berlim", nl: "Berlijn", pl: "Berlin", ru: "Берлин", uk: "Берлін", el: "Βερολίνο", tr: "Berlin", ar: "برلين", fa: "برلین" },
  { en: "Madrid", de: "Madrid", fr: "Madrid", es: "Madrid", it: "Madrid", pt: "Madrid", nl: "Madrid", pl: "Madryt", ru: "Мадрид", uk: "Мадрид", el: "Μαδρίτη", tr: "Madrid", ar: "مدريد", fa: "مادرید" },
  { en: "Barcelona", de: "Barcelona", fr: "Barcelone", es: "Barcelona", it: "Barcellona", pt: "Barcelona", nl: "Barcelona", pl: "Barcelona", ru: "Барселона", uk: "Барселона", el: "Βαρκελώνη", ca: "Barcelona", ar: "برشلونة", fa: "بارسلونا" },
  { en: "Amsterdam", de: "Amsterdam", fr: "Amsterdam", es: "Ámsterdam", it: "Amsterdam", pt: "Amesterdão", nl: "Amsterdam", pl: "Amsterdam", ru: "Амстердам", uk: "Амстердам", el: "Άμστερνταμ", ar: "أمستردام", fa: "آمستردام" },
  { en: "Dublin", de: "Dublin", fr: "Dublin", es: "Dublín", it: "Dublino", pt: "Dublin", nl: "Dublin", pl: "Dublin", ru: "Дублин", uk: "Дублін", el: "Δουβλίνο", ar: "دبلن", fa: "دوبلین" },
  { en: "Edinburgh", de: "Edinburgh", fr: "Édimbourg", es: "Edimburgo", it: "Edimburgo", pt: "Edimburgo", nl: "Edinburgh", pl: "Edynburg", ru: "Эдинбург", uk: "Единбург", el: "Εδιμβούργο", ar: "إدنبرة" },
  { en: "Geneva", de: "Genf", fr: "Genève", es: "Ginebra", it: "Ginevra", pt: "Genebra", nl: "Genève", pl: "Genewa", ru: "Женева", uk: "Женева", el: "Γενεύη", ar: "جنيف", fa: "ژنو" },
  { en: "Zurich", de: "Zürich", fr: "Zurich", es: "Zúrich", it: "Zurigo", pt: "Zurique", nl: "Zürich", pl: "Zurych", ru: "Цюрих", uk: "Цюрих", el: "Ζυρίχη", ar: "زيورخ", fa: "زوریخ" },
  { en: "Basel", de: "Basel", fr: "Bâle", es: "Basilea", it: "Basilea", pt: "Basileia", nl: "Bazel", pl: "Bazylea", ru: "Базель" },
  { en: "Bern", de: "Bern", fr: "Berne", es: "Berna", it: "Berna", pt: "Berna", nl: "Bern", pl: "Berno", ru: "Берн" },
  { en: "Frankfurt", de: "Frankfurt", fr: "Francfort", es: "Fráncfort", it: "Francoforte", pt: "Frankfurt", nl: "Frankfurt", pl: "Frankfurt", ru: "Франкфурт", uk: "Франкфурт", ar: "فرانكفورت", fa: "فرانکفورت" },
  { en: "Hamburg", de: "Hamburg", fr: "Hambourg", es: "Hamburgo", it: "Amburgo", pt: "Hamburgo", nl: "Hamburg", pl: "Hamburg", ru: "Гамбург", uk: "Гамбург", ar: "هامبورغ", fa: "هامبورگ" },
  { en: "Stuttgart", de: "Stuttgart", fr: "Stuttgart", es: "Stuttgart", it: "Stoccarda", pt: "Estugarda", nl: "Stuttgart", pl: "Stuttgart", ru: "Штутгарт" },
  { en: "Dresden", de: "Dresden", fr: "Dresde", es: "Dresde", it: "Dresda", pt: "Dresden", nl: "Dresden", pl: "Drezno", ru: "Дрезден" },
  { en: "Genoa", de: "Genua", fr: "Gênes", es: "Génova", it: "Genova", pt: "Génova", nl: "Genua", pl: "Genua", ru: "Генуя" },
  { en: "Bologna", de: "Bologna", fr: "Bologne", es: "Bolonia", it: "Bologna", pt: "Bolonha", nl: "Bologna", pl: "Bolonia", ru: "Болонья" },
  { en: "Stockholm", de: "Stockholm", fr: "Stockholm", es: "Estocolmo", it: "Stoccolma", pt: "Estocolmo", nl: "Stockholm", pl: "Sztokholm", ru: "Стокгольм", uk: "Стокгольм", el: "Στοκχόλμη", ar: "ستوكهولم", fa: "استکهلم" },
  { en: "Oslo", de: "Oslo", fr: "Oslo", es: "Oslo", it: "Oslo", pt: "Oslo", nl: "Oslo", pl: "Oslo", ru: "Осло", uk: "Осло", el: "Όσλο", ar: "أوسلو", fa: "اسلو" },
  { en: "Helsinki", de: "Helsinki", fr: "Helsinki", es: "Helsinki", it: "Helsinki", pt: "Helsínquia", nl: "Helsinki", pl: "Helsinki", ru: "Хельсинки", uk: "Гельсінкі", el: "Ελσίνκι", ar: "هلسنكي", fa: "هلسینکی" },
  { en: "Reykjavik", de: "Reykjavík", fr: "Reykjavik", es: "Reikiavik", it: "Reykjavík", pt: "Reiquiavique", nl: "Reykjavik", pl: "Reykjavik", ru: "Рейкьявик", uk: "Рейк'явік", is: "Reykjavík", ar: "ريكيافيك" },
  { en: "Tallinn", de: "Tallinn", fr: "Tallinn", es: "Tallin", it: "Tallinn", pt: "Tallinn", ru: "Таллин", uk: "Таллінн", et: "Tallinn", ar: "تالين" },
  { en: "Riga", de: "Riga", fr: "Riga", es: "Riga", it: "Riga", pt: "Riga", ru: "Рига", uk: "Рига", lv: "Rīga", ar: "ريغا" },
  { en: "Vilnius", de: "Wilna", fr: "Vilnius", es: "Vilna", it: "Vilnius", pt: "Vilnius", ru: "Вильнюс", uk: "Вільнюс", lt: "Vilnius", pl: "Wilno", ar: "فيلنيوس" },
  { en: "Kyiv", de: "Kiew", fr: "Kiev", es: "Kiev", it: "Kiev", pt: "Kiev", nl: "Kiev", pl: "Kijów", ru: "Киев", uk: "Київ", el: "Κίεβο", tr: "Kiev", ar: "كييف", fa: "کی‌یف" },
  { en: "Saint Petersburg", de: "Sankt Petersburg", fr: "Saint-Pétersbourg", es: "San Petersburgo", it: "San Pietroburgo", pt: "São Petersburgo", nl: "Sint-Petersburg", pl: "Petersburg", ru: "Санкт-Петербург", uk: "Санкт-Петербург", el: "Αγία Πετρούπολη", ar: "سانت بطرسبرغ", fa: "سن پترزبورگ" },
  { en: "Sofia", de: "Sofia", fr: "Sofia", es: "Sofía", it: "Sofia", pt: "Sófia", nl: "Sofia", pl: "Sofia", ru: "София", uk: "Софія", bg: "София", el: "Σόφια", ar: "صوفيا", fa: "صوفیه" },
  { en: "Zagreb", de: "Zagreb", fr: "Zagreb", es: "Zagreb", it: "Zagabria", pt: "Zagreb", nl: "Zagreb", pl: "Zagrzeb", ru: "Загреб", uk: "Загреб", hr: "Zagreb", el: "Ζάγκρεμπ", ar: "زغرب" },
  { en: "Ljubljana", de: "Laibach", fr: "Ljubljana", es: "Liubliana", it: "Lubiana", pt: "Liubliana", ru: "Любляна", uk: "Любляна", sl: "Ljubljana", ar: "ليوبليانا" },
  { en: "Bratislava", de: "Pressburg", fr: "Bratislava", es: "Bratislava", it: "Bratislava", pt: "Bratislava", ru: "Братислава", uk: "Братислава", sk: "Bratislava", hu: "Pozsony", ar: "براتيسلافا" },
  { en: "Budapest", de: "Budapest", fr: "Budapest", es: "Budapest", it: "Budapest", pt: "Budapeste", nl: "Boedapest", pl: "Budapeszt", ru: "Будапешт", uk: "Будапешт", hu: "Budapest", el: "Βουδαπέστη", ar: "بودابست", fa: "بوداپست" },
  { en: "Thessaloniki", de: "Thessaloniki", fr: "Thessalonique", es: "Salónica", it: "Salonicco", pt: "Salonica", ru: "Салоники", uk: "Салоніки", el: "Θεσσαλονίκη", tr: "Selanik", ar: "تسالونيكي" },
  { en: "Istanbul", de: "Istanbul", fr: "Istanbul", es: "Estambul", it: "Istanbul", pt: "Istambul", nl: "Istanboel", pl: "Stambuł", ru: "Стамбул", uk: "Стамбул", el: "Κωνσταντινούπολη", tr: "İstanbul", ar: "إسطنبول", fa: "استانبول" },
  { en: "Ankara", de: "Ankara", fr: "Ankara", es: "Ankara", it: "Ankara", pt: "Ancara", ru: "Анкара", uk: "Анкара", el: "Άγκυρα", tr: "Ankara", ar: "أنقرة", fa: "آنکارا" },
  { en: "Izmir", de: "Izmir", fr: "Izmir", es: "Esmirna", it: "Smirne", pt: "Esmirna", ru: "Измир", el: "Σμύρνη", tr: "İzmir", ar: "إزمير" },
  { en: "Antalya", de: "Antalya", fr: "Antalya", tr: "Antalya", ru: "Анталья", ar: "أنطاليا", fa: "آنتالیا" },
  { en: "Nice", de: "Nizza", fr: "Nice", es: "Niza", it: "Nizza", pt: "Nice", nl: "Nice", pl: "Nicea", ru: "Ницца", uk: "Ніцца", el: "Νίκαια", ar: "نيس", fa: "نیس" },
  { en: "Marseille", de: "Marseille", fr: "Marseille", es: "Marsella", it: "Marsiglia", pt: "Marselha", nl: "Marseille", pl: "Marsylia", ru: "Марсель", uk: "Марсель", ar: "مرسيليا" },
  { en: "Lyon", de: "Lyon", fr: "Lyon", es: "Lyon", it: "Lione", pt: "Lyon", nl: "Lyon", pl: "Lyon", ru: "Лион", uk: "Ліон", ar: "ليون" },
  { en: "Strasbourg", de: "Straßburg", fr: "Strasbourg", es: "Estrasburgo", it: "Strasburgo", pt: "Estrasburgo", nl: "Straatsburg", pl: "Strasburg", ru: "Страсбург" },
  { en: "Bordeaux", de: "Bordeaux", fr: "Bordeaux", es: "Burdeos", it: "Bordeaux", pt: "Bordéus", ru: "Бордо", ar: "بوردو" },

  /* ---- Middle East & North Africa (Arabic-first, the app's MENA pins) ---- */
  { en: "Tunis", fr: "Tunis", de: "Tunis", es: "Túnez", it: "Tunisi", pt: "Túnis", nl: "Tunis", ru: "Тунис", uk: "Туніс", el: "Τύνιδα", tr: "Tunus", ar: "تونس", fa: "تونس" },
  { en: "Sfax", fr: "Sfax", de: "Sfax", es: "Sfax", it: "Sfax", ru: "Сфакс", tr: "Sefakis", ar: "صفاقس", fa: "صفاقس" },
  { en: "Sousse", fr: "Sousse", de: "Sousse", es: "Susa", it: "Susa", ru: "Сус", tr: "Sus", ar: "سوسة" },
  { en: "Kairouan", fr: "Kairouan", de: "Kairouan", es: "Cairuán", it: "Kairouan", ru: "Кайруан", tr: "Kayravan", ar: "القيروان", fa: "قیروان" },
  { en: "Bizerte", fr: "Bizerte", de: "Bizerta", es: "Bizerta", it: "Biserta", ru: "Бизерта", ar: "بنزرت" },
  { en: "Gabès", fr: "Gabès", de: "Gabès", es: "Gabés", it: "Gabes", ar: "قابس" },
  { en: "Djerba", fr: "Djerba", de: "Djerba", es: "Yerba", it: "Gerba", ru: "Джерба", ar: "جربة", fa: "جربه" },
  { en: "Tataouine", fr: "Tataouine", de: "Tataouine", ar: "تطاوين" },
  { en: "Douz", fr: "Douz", de: "Douz", ar: "دوز" },
  { en: "Tozeur", fr: "Tozeur", de: "Tozeur", ar: "توزر" },
  { en: "Algiers", fr: "Alger", de: "Algier", es: "Argel", it: "Algeri", pt: "Argel", nl: "Algiers", pl: "Algier", ru: "Алжир", uk: "Алжир", el: "Αλγέρι", tr: "Cezayir", ar: "الجزائر", fa: "الجزیره" },
  { en: "Oran", fr: "Oran", de: "Oran", es: "Orán", it: "Orano", ru: "Оран", ar: "وهران", fa: "وهران" },
  { en: "Constantine", fr: "Constantine", de: "Constantine", es: "Constantina", it: "Costantina", ru: "Константина", ar: "قسنطينة" },
  { en: "Annaba", fr: "Annaba", de: "Annaba", ru: "Аннаба", ar: "عنابة" },
  { en: "Ghardaïa", fr: "Ghardaïa", de: "Ghardaia", ar: "غرداية" },
  { en: "Tamanrasset", fr: "Tamanrasset", de: "Tamanrasset", ar: "تمنراست" },
  { en: "Ouargla", fr: "Ouargla", de: "Wargla", ar: "ورقلة" },
  { en: "Adrar", fr: "Adrar", de: "Adrar", ar: "أدرار" },
  { en: "Casablanca", fr: "Casablanca", de: "Casablanca", es: "Casablanca", it: "Casablanca", pt: "Casablanca", nl: "Casablanca", pl: "Casablanca", ru: "Касабланка", uk: "Касабланка", el: "Καζαμπλάνκα", tr: "Kazablanka", ar: "الدار البيضاء", fa: "کازابلانکا" },
  { en: "Rabat", fr: "Rabat", de: "Rabat", es: "Rabat", it: "Rabat", pt: "Rabat", ru: "Рабат", uk: "Рабат", el: "Ραμπάτ", tr: "Rabat", ar: "الرباط", fa: "رباط" },
  { en: "Marrakesh", fr: "Marrakech", de: "Marrakesch", es: "Marrakech", it: "Marrakech", pt: "Marraquexe", nl: "Marrakesh", pl: "Marrakesz", ru: "Марракеш", uk: "Марракеш", el: "Μαρακές", tr: "Marakeş", ar: "مراكش", fa: "مراکش" },
  { en: "Fez", fr: "Fès", de: "Fès", es: "Fez", it: "Fès", pt: "Fez", ru: "Фес", uk: "Фес", tr: "Fas", ar: "فاس", fa: "فاس" },
  { en: "Tangier", fr: "Tanger", de: "Tanger", es: "Tánger", it: "Tangeri", pt: "Tânger", nl: "Tanger", ru: "Танжер", uk: "Танжер", el: "Ταγγέρη", tr: "Tanca", ar: "طنجة", fa: "طنجه" },
  { en: "Agadir", fr: "Agadir", de: "Agadir", es: "Agadir", it: "Agadir", ru: "Агадир", ar: "أكادير", fa: "آگادیر" },
  { en: "Meknes", fr: "Meknès", de: "Meknès", es: "Mequinez", it: "Meknès", ru: "Мекнес", ar: "مكناس" },
  { en: "Ouarzazate", fr: "Ouarzazate", de: "Ouarzazate", ar: "ورزازات" },
  { en: "Laâyoune", fr: "Laâyoune", de: "El Aaiún", es: "El Aaiún", ar: "العيون" },
  { en: "Dakhla", fr: "Dakhla", de: "Dakhla", es: "Dajla", ar: "الداخلة" },
  { en: "Cairo", fr: "Le Caire", de: "Kairo", es: "El Cairo", it: "Il Cairo", pt: "Cairo", nl: "Caïro", pl: "Kair", ru: "Каир", uk: "Каїр", el: "Κάιρο", tr: "Kahire", ar: "القاهرة", fa: "قاهره" },
  { en: "Alexandria", fr: "Alexandrie", de: "Alexandria", es: "Alejandría", it: "Alessandria", pt: "Alexandria", nl: "Alexandrië", pl: "Aleksandria", ru: "Александрия", uk: "Александрія", el: "Αλεξάνδρεια", tr: "İskenderiye", ar: "الإسكندرية", fa: "اسکندریه" },
  { en: "Giza", fr: "Gizeh", de: "Gizeh", es: "Guiza", it: "Giza", ru: "Гиза", ar: "الجيزة", fa: "جیزه" },
  { en: "Luxor", fr: "Louxor", de: "Luxor", es: "Luxor", it: "Luxor", ru: "Луксор", uk: "Луксор", ar: "الأقصر", fa: "اقصر" },
  { en: "Aswan", fr: "Assouan", de: "Assuan", es: "Asuán", it: "Assuan", ru: "Асуан", uk: "Асуан", ar: "أسوان", fa: "اسوان" },
  { en: "Asyut", fr: "Assiout", de: "Asyut", es: "Asiut", ar: "أسيوط" },
  { en: "Hurghada", fr: "Hurghada", de: "Hurghada", ru: "Хургада", ar: "الغردقة", fa: "هورگادا" },
  { en: "Port Said", fr: "Port-Saïd", de: "Port Said", es: "Puerto Saíd", it: "Porto Said", ru: "Порт-Саид", ar: "بورسعيد" },
  { en: "Tripoli", fr: "Tripoli", de: "Tripolis", es: "Trípoli", it: "Tripoli", pt: "Trípoli", nl: "Tripoli", ru: "Триполи", uk: "Триполі", el: "Τρίπολη", tr: "Trablus", ar: "طرابلس", fa: "طرابلس" },
  { en: "Benghazi", fr: "Benghazi", de: "Bengasi", es: "Bengasi", it: "Bengasi", pt: "Bengasi", ru: "Бенгази", uk: "Бенгазі", ar: "بنغازي", fa: "بنغازی" },
  { en: "Misrata", fr: "Misrata", de: "Misrata", ru: "Мисурата", ar: "مصراتة" },
  { en: "Khartoum", fr: "Khartoum", de: "Khartum", es: "Jartum", it: "Khartum", pt: "Cartum", nl: "Khartoem", ru: "Хартум", uk: "Хартум", el: "Χαρτούμ", tr: "Hartum", ar: "الخرطوم", fa: "خارطوم" },
  { en: "Port Sudan", fr: "Port-Soudan", de: "Port Sudan", ru: "Порт-Судан", ar: "بورتسودان" },
  { en: "Nouakchott", fr: "Nouakchott", de: "Nouakchott", es: "Nuakchot", ru: "Нуакшот", ar: "نواكشوط" },
  { en: "Beirut", fr: "Beyrouth", de: "Beirut", es: "Beirut", it: "Beirut", pt: "Beirute", nl: "Beiroet", pl: "Bejrut", ru: "Бейрут", uk: "Бейрут", el: "Βηρυτός", tr: "Beyrut", ar: "بيروت", fa: "بیروت" },
  { en: "Damascus", fr: "Damas", de: "Damaskus", es: "Damasco", it: "Damasco", pt: "Damasco", nl: "Damascus", pl: "Damaszek", ru: "Дамаск", uk: "Дамаск", el: "Δαμασκός", tr: "Şam", ar: "دمشق", fa: "دمشق" },
  { en: "Aleppo", fr: "Alep", de: "Aleppo", es: "Alepo", it: "Aleppo", pt: "Alepo", ru: "Алеппо", uk: "Алеппо", el: "Χαλέπι", tr: "Halep", ar: "حلب", fa: "حلب" },
  { en: "Amman", fr: "Amman", de: "Amman", es: "Amán", it: "Amman", pt: "Amã", nl: "Amman", ru: "Амман", uk: "Амман", el: "Αμμάν", tr: "Amman", ar: "عمّان", fa: "امان" },
  { en: "Baghdad", fr: "Bagdad", de: "Bagdad", es: "Bagdad", it: "Baghdad", pt: "Bagdá", nl: "Bagdad", pl: "Bagdad", ru: "Багдад", uk: "Багдад", el: "Βαγδάτη", tr: "Bağdat", ar: "بغداد", fa: "بغداد" },
  { en: "Basra", fr: "Bassorah", de: "Basra", es: "Basora", it: "Bassora", ru: "Басра", ar: "البصرة", fa: "بصره" },
  { en: "Mosul", fr: "Mossoul", de: "Mossul", es: "Mosul", it: "Mosul", ru: "Мосул", ar: "الموصل", fa: "موصل" },
  { en: "Jerusalem", fr: "Jérusalem", de: "Jerusalem", es: "Jerusalén", it: "Gerusalemme", pt: "Jerusalém", nl: "Jeruzalem", pl: "Jerozolima", ru: "Иерусалим", uk: "Єрусалим", el: "Ιερουσαλήμ", tr: "Kudüs", ar: "القدس", fa: "اورشلیم" },
  { en: "Mecca", fr: "La Mecque", de: "Mekka", es: "La Meca", it: "La Mecca", pt: "Meca", nl: "Mekka", ru: "Мекка", uk: "Мекка", el: "Μέκκα", tr: "Mekke", ar: "مكة", fa: "مکه" },
  { en: "Medina", fr: "Médine", de: "Medina", es: "Medina", it: "Medina", pt: "Medina", ru: "Медина", uk: "Медіна", tr: "Medine", ar: "المدينة المنورة", fa: "مدینه" },
  { en: "Riyadh", fr: "Riyad", de: "Riad", es: "Riad", it: "Riad", pt: "Riade", nl: "Riyad", pl: "Rijad", ru: "Эр-Рияд", uk: "Ер-Ріяд", el: "Ριάντ", tr: "Riyad", ar: "الرياض", fa: "ریاض" },
  { en: "Jeddah", fr: "Djeddah", de: "Dschidda", es: "Yeda", it: "Gedda", pt: "Jidá", ru: "Джидда", uk: "Джидда", tr: "Cidde", ar: "جدة", fa: "جده" },
  { en: "Dammam", fr: "Dammam", de: "Dammam", ru: "Эд-Даммам", ar: "الدمام", fa: "دمام" },
  { en: "Dubai", fr: "Dubaï", de: "Dubai", es: "Dubái", it: "Dubai", pt: "Dubai", nl: "Dubai", pl: "Dubaj", ru: "Дубай", uk: "Дубай", el: "Ντουμπάι", tr: "Dubai", ar: "دبي", fa: "دبی" },
  { en: "Abu Dhabi", fr: "Abou Dabi", de: "Abu Dhabi", es: "Abu Dabi", it: "Abu Dhabi", pt: "Abu Dhabi", ru: "Абу-Даби", uk: "Абу-Дабі", el: "Άμπου Ντάμπι", tr: "Abu Dabi", ar: "أبو ظبي", fa: "ابوظبی" },
  { en: "Doha", fr: "Doha", de: "Doha", es: "Doha", it: "Doha", pt: "Doha", ru: "Доха", uk: "Доха", el: "Ντόχα", tr: "Doha", ar: "الدوحة", fa: "دوحه" },
  { en: "Kuwait City", fr: "Koweït", de: "Kuwait-Stadt", es: "Kuwait", it: "Kuwait City", ru: "Эль-Кувейт", uk: "Ель-Кувейт", tr: "Kuveyt", ar: "مدينة الكويت", fa: "کویت" },
  { en: "Manama", fr: "Manama", de: "Manama", es: "Manama", ru: "Манама", ar: "المنامة", fa: "منامه" },
  { en: "Muscat", fr: "Mascate", de: "Maskat", es: "Mascate", it: "Mascate", pt: "Mascate", ru: "Маскат", uk: "Маскат", tr: "Maskat", ar: "مسقط", fa: "مسقط" },
  { en: "Sanaa", fr: "Sanaa", de: "Sanaa", es: "Saná", it: "Sana'a", ru: "Сана", uk: "Сана", tr: "Sana", ar: "صنعاء", fa: "صنعا" },
  { en: "Aden", fr: "Aden", de: "Aden", es: "Adén", it: "Aden", ru: "Аден", ar: "عدن", fa: "عدن" },

  /* ---- Iran (Persian-first) ---- */
  { en: "Tehran", fr: "Téhéran", de: "Teheran", es: "Teherán", it: "Teheran", pt: "Teerã", nl: "Teheran", pl: "Teheran", ru: "Тегеран", uk: "Тегеран", el: "Τεχεράνη", tr: "Tahran", ar: "طهران", fa: "تهران" },
  { en: "Isfahan", fr: "Ispahan", de: "Isfahan", es: "Isfahán", it: "Esfahan", pt: "Isfahan", ru: "Исфахан", uk: "Ісфахан", tr: "İsfahan", ar: "أصفهان", fa: "اصفهان" },
  { en: "Mashhad", fr: "Machhad", de: "Maschhad", es: "Mashhad", it: "Mashhad", ru: "Мешхед", uk: "Мешхед", tr: "Meşhed", ar: "مشهد", fa: "مشهد" },
  { en: "Shiraz", fr: "Chiraz", de: "Schiras", es: "Shiraz", it: "Shiraz", pt: "Xiraz", ru: "Шираз", uk: "Шираз", tr: "Şiraz", ar: "شيراز", fa: "شیراز" },
  { en: "Tabriz", fr: "Tabriz", de: "Täbris", es: "Tabriz", it: "Tabriz", ru: "Тебриз", uk: "Тебриз", tr: "Tebriz", ar: "تبريز", fa: "تبریز" },
  { en: "Qom", fr: "Qom", de: "Ghom", es: "Qom", ru: "Кум", tr: "Kum", ar: "قم", fa: "قم" },
  { en: "Ahvaz", fr: "Ahvaz", de: "Ahvaz", es: "Ahvaz", ru: "Ахваз", ar: "الأهواز", fa: "اهواز" },
  { en: "Bandar Abbas", fr: "Bandar Abbas", de: "Bandar Abbas", ru: "Бендер-Аббас", ar: "بندر عباس", fa: "بندرعباس" },

  /* ---- Asia ---- */
  { en: "Tokyo", fr: "Tokyo", de: "Tokio", es: "Tokio", it: "Tokyo", pt: "Tóquio", nl: "Tokio", pl: "Tokio", ru: "Токио", uk: "Токіо", el: "Τόκιο", tr: "Tokyo", ar: "طوكيو", fa: "توکیو" },
  { en: "Osaka", fr: "Osaka", de: "Osaka", es: "Osaka", ru: "Осака", uk: "Осака", ar: "أوساكا", fa: "اوساکا" },
  { en: "Kyoto", fr: "Kyoto", de: "Kyoto", es: "Kioto", it: "Kyoto", pt: "Quioto", ru: "Киото", uk: "Кіото", ar: "كيوتو" },
  { en: "Beijing", fr: "Pékin", de: "Peking", es: "Pekín", it: "Pechino", pt: "Pequim", nl: "Peking", pl: "Pekin", ru: "Пекин", uk: "Пекін", el: "Πεκίνο", tr: "Pekin", ar: "بكين", fa: "پکن" },
  { en: "Shanghai", fr: "Shanghai", de: "Schanghai", es: "Shanghái", it: "Shanghai", pt: "Xangai", nl: "Sjanghai", ru: "Шанхай", uk: "Шанхай", el: "Σαγκάη", tr: "Şanghay", ar: "شنغهاي", fa: "شانگهای" },
  { en: "Hong Kong", fr: "Hong Kong", de: "Hongkong", es: "Hong Kong", it: "Hong Kong", pt: "Hong Kong", ru: "Гонконг", uk: "Гонконг", el: "Χονγκ Κονγκ", tr: "Hong Kong", ar: "هونغ كونغ", fa: "هنگ‌کنگ" },
  { en: "Seoul", fr: "Séoul", de: "Seoul", es: "Seúl", it: "Seul", pt: "Seul", nl: "Seoel", pl: "Seul", ru: "Сеул", uk: "Сеул", el: "Σεούλ", tr: "Seul", ar: "سيول", fa: "سئول" },
  { en: "Bangkok", fr: "Bangkok", de: "Bangkok", es: "Bangkok", it: "Bangkok", pt: "Banguecoque", nl: "Bangkok", ru: "Бангкок", uk: "Бангкок", el: "Μπανγκόκ", tr: "Bangkok", ar: "بانكوك", fa: "بانکوک" },
  { en: "Singapore", fr: "Singapour", de: "Singapur", es: "Singapur", it: "Singapore", pt: "Singapura", nl: "Singapore", pl: "Singapur", ru: "Сингапур", uk: "Сінгапур", el: "Σιγκαπούρη", tr: "Singapur", ar: "سنغافورة", fa: "سنگاپور" },
  { en: "Jakarta", fr: "Jakarta", de: "Jakarta", es: "Yakarta", it: "Giacarta", pt: "Jacarta", nl: "Jakarta", ru: "Джакарта", uk: "Джакарта", tr: "Cakarta", ar: "جاكرتا", fa: "جاکارتا" },
  { en: "Manila", fr: "Manille", de: "Manila", es: "Manila", it: "Manila", pt: "Manila", ru: "Манила", uk: "Маніла", el: "Μανίλα", ar: "مانيلا", fa: "مانیل" },
  { en: "New Delhi", fr: "New Delhi", de: "Neu-Delhi", es: "Nueva Delhi", it: "Nuova Delhi", pt: "Nova Deli", nl: "New Delhi", ru: "Нью-Дели", uk: "Нью-Делі", el: "Νέο Δελχί", tr: "Yeni Delhi", ar: "نيودلهي", fa: "دهلی نو" },
  { en: "Mumbai", fr: "Bombay", de: "Mumbai", es: "Bombay", it: "Mumbai", pt: "Bombaim", nl: "Mumbai", ru: "Мумбаи", uk: "Мумбаї", el: "Μουμπάι", tr: "Mumbai", ar: "مومباي", fa: "بمبئی" },
  { en: "Kolkata", fr: "Calcutta", de: "Kalkutta", es: "Calcuta", it: "Calcutta", pt: "Calcutá", ru: "Калькутта", uk: "Калькутта", ar: "كولكاتا" },
  { en: "Karachi", fr: "Karachi", de: "Karatschi", es: "Karachi", it: "Karachi", pt: "Carachi", ru: "Карачи", uk: "Карачі", ar: "كراتشي", fa: "کراچی" },
  { en: "Lahore", fr: "Lahore", de: "Lahore", es: "Lahore", it: "Lahore", ru: "Лахор", uk: "Лагор", ar: "لاهور", fa: "لاهور" },
  { en: "Islamabad", fr: "Islamabad", de: "Islamabad", es: "Islamabad", ru: "Исламабад", uk: "Ісламабад", ar: "إسلام آباد", fa: "اسلام‌آباد" },
  { en: "Kabul", fr: "Kaboul", de: "Kabul", es: "Kabul", it: "Kabul", pt: "Cabul", ru: "Кабул", uk: "Кабул", el: "Καμπούλ", tr: "Kabil", ar: "كابول", fa: "کابل" },
  { en: "Tashkent", fr: "Tachkent", de: "Taschkent", es: "Taskent", it: "Tashkent", ru: "Ташкент", uk: "Ташкент", tr: "Taşkent", ar: "طشقند", fa: "تاشکند" },
  { en: "Almaty", fr: "Almaty", de: "Almaty", es: "Almatý", ru: "Алма-Ата", uk: "Алмати", ar: "ألماتي" },
  { en: "Baku", fr: "Bakou", de: "Baku", es: "Bakú", it: "Baku", ru: "Баку", uk: "Баку", el: "Μπακού", tr: "Bakü", ar: "باكو", fa: "باکو" },
  { en: "Tbilisi", fr: "Tbilissi", de: "Tiflis", es: "Tiflis", it: "Tbilisi", ru: "Тбилиси", uk: "Тбілісі", el: "Τιφλίδα", tr: "Tiflis", ar: "تبليسي" },
  { en: "Yerevan", fr: "Erevan", de: "Eriwan", es: "Ereván", it: "Erevan", ru: "Ереван", uk: "Єреван", el: "Ερεβάν", tr: "Erivan", ar: "يريفان" },

  /* ---- Americas ---- */
  { en: "New York", fr: "New York", de: "New York", es: "Nueva York", it: "New York", pt: "Nova Iorque", nl: "New York", pl: "Nowy Jork", ru: "Нью-Йорк", uk: "Нью-Йорк", el: "Νέα Υόρκη", tr: "New York", ar: "نيويورك", fa: "نیویورک" },
  { en: "Toronto", fr: "Toronto", de: "Toronto", es: "Toronto", it: "Toronto", pt: "Toronto", nl: "Toronto", pl: "Toronto", ru: "Торонто", uk: "Торонто", el: "Τορόντο", tr: "Toronto", ar: "تورنتو", fa: "تورنتو" },
  { en: "Los Angeles", fr: "Los Angeles", de: "Los Angeles", es: "Los Ángeles", it: "Los Angeles", pt: "Los Angeles", ru: "Лос-Анджелес", uk: "Лос-Анджелес", el: "Λος Άντζελες", ar: "لوس أنجلوس", fa: "لس‌آنجلس" },
  { en: "Washington", fr: "Washington", de: "Washington", es: "Washington", it: "Washington", pt: "Washington", ru: "Вашингтон", uk: "Вашингтон", el: "Ουάσιγκτον", ar: "واشنطن", fa: "واشنگتن" },
  { en: "Chicago", fr: "Chicago", de: "Chicago", es: "Chicago", it: "Chicago", ru: "Чикаго", uk: "Чикаго", ar: "شيكاغو", fa: "شیکاگو" },
  { en: "San Francisco", fr: "San Francisco", de: "San Francisco", es: "San Francisco", it: "San Francisco", ru: "Сан-Франциско", uk: "Сан-Франциско", ar: "سان فرانسيسكو" },
  { en: "Mexico City", fr: "Mexico", de: "Mexiko-Stadt", es: "Ciudad de México", it: "Città del Messico", pt: "Cidade do México", ru: "Мехико", uk: "Мехіко", el: "Πόλη του Μεξικού", tr: "Meksiko", ar: "مكسيكو", fa: "مکزیکوسیتی" },
  { en: "Havana", fr: "La Havane", de: "Havanna", es: "La Habana", it: "L'Avana", pt: "Havana", nl: "Havana", ru: "Гавана", uk: "Гавана", el: "Αβάνα", tr: "Havana", ar: "هافانا", fa: "هاوانا" },
  { en: "Buenos Aires", fr: "Buenos Aires", de: "Buenos Aires", es: "Buenos Aires", it: "Buenos Aires", pt: "Buenos Aires", ru: "Буэнос-Айрес", uk: "Буенос-Айрес", el: "Μπουένος Άιρες", ar: "بوينس آيرس", fa: "بوئنوس آیرس" },
  { en: "Rio de Janeiro", fr: "Rio de Janeiro", de: "Rio de Janeiro", es: "Río de Janeiro", it: "Rio de Janeiro", pt: "Rio de Janeiro", ru: "Рио-де-Жанейро", uk: "Ріо-де-Жанейро", el: "Ρίο ντε Τζανέιρο", ar: "ريو دي جانيرو", fa: "ریودوژانیرو" },
  { en: "São Paulo", fr: "São Paulo", de: "São Paulo", es: "São Paulo", it: "San Paolo", pt: "São Paulo", ru: "Сан-Паулу", uk: "Сан-Паулу", ar: "ساو باولو", fa: "سائوپائولو" },
  { en: "Lima", fr: "Lima", de: "Lima", es: "Lima", it: "Lima", pt: "Lima", ru: "Лима", uk: "Ліма", el: "Λίμα", ar: "ليما", fa: "لیما" },
  { en: "Bogotá", fr: "Bogota", de: "Bogotá", es: "Bogotá", it: "Bogotà", pt: "Bogotá", ru: "Богота", uk: "Богота", ar: "بوغوتا", fa: "بوگوتا" },
  { en: "Santiago", fr: "Santiago", de: "Santiago", es: "Santiago", it: "Santiago", pt: "Santiago", ru: "Сантьяго", uk: "Сантьяго", ar: "سانتياغو", fa: "سانتیاگو" },

  /* ---- Africa (sub-Saharan capitals the maps reach) ---- */
  { en: "Lagos", fr: "Lagos", de: "Lagos", es: "Lagos", it: "Lagos", pt: "Lagos", ru: "Лагос", uk: "Лагос", ar: "لاغوس", fa: "لاگوس" },
  { en: "Nairobi", fr: "Nairobi", de: "Nairobi", es: "Nairobi", it: "Nairobi", pt: "Nairóbi", ru: "Найроби", uk: "Найробі", ar: "نيروبي", fa: "نایروبی" },
  { en: "Addis Ababa", fr: "Addis-Abeba", de: "Addis Abeba", es: "Adís Abeba", it: "Addis Abeba", pt: "Adis Abeba", ru: "Аддис-Абеба", uk: "Аддис-Абеба", el: "Αντίς Αμπέμπα", tr: "Addis Ababa", ar: "أديس أبابا", fa: "آدیس آبابا" },
  { en: "Dakar", fr: "Dakar", de: "Dakar", es: "Dakar", it: "Dakar", pt: "Dacar", ru: "Дакар", uk: "Дакар", ar: "داكار", fa: "داکار" },
  { en: "Accra", fr: "Accra", de: "Accra", es: "Acra", it: "Accra", pt: "Acra", ru: "Аккра", uk: "Аккра", ar: "أكرا" },
  { en: "Cape Town", fr: "Le Cap", de: "Kapstadt", es: "Ciudad del Cabo", it: "Città del Capo", pt: "Cidade do Cabo", ru: "Кейптаун", uk: "Кейптаун", el: "Κέιπ Τάουν", tr: "Cape Town", ar: "كيب تاون", fa: "کیپ‌تاون" },
  { en: "Johannesburg", fr: "Johannesbourg", de: "Johannesburg", es: "Johannesburgo", it: "Johannesburg", pt: "Joanesburgo", ru: "Йоханнесбург", uk: "Йоганнесбург", ar: "جوهانسبرغ", fa: "ژوهانسبورگ" },

  /* ---- Oceania ---- */
  { en: "Sydney", fr: "Sydney", de: "Sydney", es: "Sídney", it: "Sydney", pt: "Sydney", nl: "Sydney", ru: "Сидней", uk: "Сідней", el: "Σίδνεϊ", tr: "Sidney", ar: "سيدني", fa: "سیدنی" },
  { en: "Melbourne", fr: "Melbourne", de: "Melbourne", es: "Melbourne", it: "Melbourne", ru: "Мельбурн", uk: "Мельбурн", el: "Μελβούρνη", ar: "ملبورن", fa: "ملبورن" },
];

/**
 * Curated exonyms for NEIGHBOURHOODS / city districts (the "nearby" chips and map
 * pins surface these for big metros). Geocoders return them in English/transliterated
 * form with no ar/fa, so without a curated entry an Arabic Dubai page lists its own
 * districts in Latin. Keyed by the EXACT spelling the dataset emits (incl. diacritics:
 * "Jumayrā", "As Saţwah"). Seeded with Dubai; extend per metro as needed. Folded into
 * the same lookup as cities, so localizedCity() resolves them transparently.
 */
const LOCALITY_EXONYMS: Names[] = [
  { en: "Downtown Dubai", ar: "وسط مدينة دبي", fa: "مرکز شهر دبی" },
  { en: "Business Bay", ar: "الخليج التجاري", fa: "خلیج تجاری" },
  { en: "Dubai International Financial Centre", ar: "مركز دبي المالي العالمي", fa: "مرکز مالی بین‌المللی دبی" },
  { en: "Al Wasl", ar: "الوصل", fa: "الوصل" },
  { en: "Al Safa", ar: "الصفا", fa: "الصفا" },
  { en: "Jumayrā", ar: "جميرا", fa: "جمیرا" },
  { en: "As Saţwah", ar: "السطوة", fa: "ستوه" },
  { en: "Al Bada'a", ar: "البدع", fa: "البدع" },
  { en: "Umm Suqaym", ar: "أم سقيم", fa: "ام‌سقیم" },
  { en: "Umm Al Sheif", ar: "أم الشيف", fa: "ام‌الشیف" },
  { en: "Al Safouh", ar: "الصفوح", fa: "صفوح" },
  { en: "International City", ar: "المدينة العالمية", fa: "شهر بین‌المللی" },
  { en: "Dubai Silicon Oasis", ar: "واحة دبي للسيليكون", fa: "واحه سیلیکون دبی" },
  { en: "Al Karama", ar: "الكرامة", fa: "کرامه" },
  { en: "Oud Metha", ar: "عود ميثاء", fa: "عود متا" },
  { en: "Za'abeel", ar: "زعبيل", fa: "زعبیل" },
  { en: "Al Hudaiba", ar: "الحديبة", fa: "حدیبه" },
];

/** alias (lower-cased spelling) → names record. Cities first, then localities, so a
 *  city always wins a same-spelling collision (e.g. a town that shares a district name). */
const CITY_LOOKUP = new Map<string, Names>();
for (const entry of [...CITY_EXONYMS, ...LOCALITY_EXONYMS]) {
  for (const spelling of Object.values(entry)) {
    const key = spelling.toLowerCase();
    if (!CITY_LOOKUP.has(key)) CITY_LOOKUP.set(key, entry);
  }
}

// Trailing locative qualifier on a full canonical name ("Frankfurt am Main",
// "Frankfurt (Oder)", "Marburg an der Lahn") — stripped to recover the base city
// so it still localizes when the dataset/geocoder returns the long form.
const LOCATIVE = /\s+(?:\(.*\)|(?:am|an der|an dem|an|ob der|im|in der|auf|bei)\s+\S.*)$/i;

/**
 * Localized city name for the active language. Returns the input unchanged when
 * the city has no known exonym (the common case, e.g. "Marburg"), falling back
 * to English then to the original spelling for languages not in the entry.
 *
 * A resolved place often carries the FULL canonical name ("Frankfurt am Main"),
 * which the exonym table keys by its base ("Frankfurt"). So on an exact miss we
 * retry with the locative qualifier stripped — "Frankfurt am Main" → "Francfort"
 * in French — while a base with no entry (e.g. "Marburg an der Lahn") is returned
 * unchanged. Only curated cities are affected; everything else is untouched.
 */
export function localizedCity(name: string | undefined, locale: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const entry = CITY_LOOKUP.get(raw.toLowerCase());
  if (entry) return entry[locale] ?? entry.en ?? raw;
  const base = raw.replace(LOCATIVE, "").trim();
  if (base && base.toLowerCase() !== raw.toLowerCase()) {
    const baseEntry = CITY_LOOKUP.get(base.toLowerCase());
    if (baseEntry) {
      const localizedBase = baseEntry[locale] ?? baseEntry.en ?? base;
      // PRESERVE the disambiguating locative qualifier that was stripped to find the
      // exonym, so "Frankfurt am Main" stays "Frankfurt am Main" (NOT shortened to
      // "Frankfurt") and "Frankfurt (Oder)" keeps its "(Oder)" — only the base is
      // translated (de "Frankfurt", fr "Francfort", …).
      const m = raw.match(LOCATIVE);
      const qualifier = m ? m[0].trim() : "";
      return qualifier ? `${localizedBase} ${qualifier}` : localizedBase;
    }
  }
  return raw;
}

/* --------------------------------- regions ------------------------------- */

/**
 * Curated exonyms for admin1 regions whose name is NOT simply their capital
 * city (those are handled by reusing the city table — see `localizedRegion`).
 * Keyed by the English admin1 spelling the geocoder returns (e.g. Open-Meteo's
 * "Al-Qassim Region", "Razavi Khorasan"). Focused on the markets that read RTL —
 * Saudi regions, the Gulf emirates and Iran provinces — so an ar/fa header/search
 * row shows the region natively. Extend as more regions surface; an unlisted
 * region falls back to the capital-city reuse, then to the raw name.
 */
const REGION_EXONYMS: Names[] = [
  /* ---- Saudi Arabia (regions) ---- */
  { en: "Al-Qassim Region", ar: "القصيم", fa: "قصیم" },
  { en: "Eastern Province", ar: "المنطقة الشرقية", fa: "استان شرقی" },
  { en: "Asir Region", ar: "عسير", fa: "عسیر" },
  { en: "Tabuk Region", ar: "تبوك", fa: "تبوک" },
  { en: "Hail Region", ar: "حائل", fa: "حائل" },
  { en: "Najran Region", ar: "نجران", fa: "نجران" },
  { en: "Jazan Region", ar: "جازان", fa: "جازان" },
  { en: "Al Bahah Region", ar: "الباحة", fa: "الباحه" },
  { en: "Al Jawf Region", ar: "الجوف", fa: "جوف" },
  { en: "Northern Borders Region", ar: "الحدود الشمالية", fa: "مرزهای شمالی" },
  { en: "Makkah Region", ar: "مكة المكرمة", fa: "مکه" },
  { en: "Riyadh Region", ar: "الرياض", fa: "ریاض" },
  { en: "Medina Region", ar: "المدينة المنورة", fa: "مدینه" },
  /* ---- United Arab Emirates (emirates) ---- */
  { en: "Sharjah", ar: "الشارقة", fa: "شارجه" },
  { en: "Ajman", ar: "عجمان", fa: "عجمان" },
  { en: "Umm al-Quwain", ar: "أم القيوين", fa: "ام‌القوین" },
  { en: "Ras al-Khaimah", ar: "رأس الخيمة", fa: "راس‌الخیمه" },
  { en: "Ras Al Khaimah", ar: "رأس الخيمة", fa: "راس‌الخیمه" },
  { en: "Fujairah", ar: "الفجيرة", fa: "فجیره" },
  /* ---- Iran (provinces) ---- */
  { en: "Razavi Khorasan", fa: "خراسان رضوی", ar: "خراسان رضوي" },
  { en: "North Khorasan", fa: "خراسان شمالی", ar: "خراسان الشمالية" },
  { en: "South Khorasan", fa: "خراسان جنوبی", ar: "خراسان الجنوبية" },
  { en: "Fars", fa: "فارس", ar: "فارس" },
  { en: "Khuzestan", fa: "خوزستان", ar: "خوزستان" },
  { en: "East Azerbaijan", fa: "آذربایجان شرقی", ar: "أذربيجان الشرقية" },
  { en: "West Azerbaijan", fa: "آذربایجان غربی", ar: "أذربيجان الغربية" },
  { en: "Mazandaran", fa: "مازندران", ar: "مازندران" },
  { en: "Gilan", fa: "گیلان", ar: "جيلان" },
  { en: "Kerman", fa: "کرمان", ar: "كرمان" },
  { en: "Alborz", fa: "البرز", ar: "ألبرز" },
  { en: "Sistan and Baluchestan", fa: "سیستان و بلوچستان", ar: "سيستان وبلوشستان" },
  { en: "Hormozgan", fa: "هرمزگان", ar: "هرمزكان" },
  { en: "Markazi", fa: "مرکزی", ar: "مركزي" },
  { en: "Kermanshah", fa: "کرمانشاه", ar: "كرمانشاه" },
  { en: "Golestan", fa: "گلستان", ar: "غلستان" },
  { en: "Hamadan", fa: "همدان", ar: "همدان" },
  { en: "Lorestan", fa: "لرستان", ar: "لورستان" },
  { en: "Kurdistan", fa: "کردستان", ar: "كردستان" },
  { en: "Yazd", fa: "یزد", ar: "يزد" },
  { en: "Ardabil", fa: "اردبیل", ar: "أردبيل" },
  { en: "Bushehr", fa: "بوشهر", ar: "بوشهر" },
  { en: "Zanjan", fa: "زنجان", ar: "زنجان" },
  { en: "Qazvin", fa: "قزوین", ar: "قزوين" },
  { en: "Semnan", fa: "سمنان", ar: "سمنان" },
  { en: "Ilam", fa: "ایلام", ar: "إيلام" },
  { en: "Chaharmahal and Bakhtiari", fa: "چهارمحال و بختیاری", ar: "جهارمحال وبختياري" },
  { en: "Kohgiluyeh and Boyer-Ahmad", fa: "کهگیلویه و بویراحمد", ar: "كهكيلويه وبوير أحمد" },
];

const REGION_LOOKUP = new Map<string, Names>();
for (const entry of REGION_EXONYMS) {
  for (const spelling of Object.values(entry)) {
    const key = spelling.toLowerCase();
    if (!REGION_LOOKUP.has(key)) REGION_LOOKUP.set(key, entry);
  }
}

// Administrative-level qualifier on an English admin1 ("… Region", "… Province",
// "… Governorate", "Emirate of …") — stripped so a region named after its capital
// can reuse the (vetted) city exonym table, e.g. "Riyadh Region" → "Riyadh" → الرياض,
// "Cairo Governorate" → "Cairo" → القاهرة, "Isfahan Province" → "Isfahan" → اصفهان.
const REGION_SUFFIX = /\s+(Region|Province|Governorate|Emirate|District|Prefecture|County|State|Oblast|Voivodeship|Metropolitan City)$/i;
const REGION_PREFIX = /^(Emirate of|Governorate of|Province of|Muhafazat|Mintaqat|State of)\s+/i;

/**
 * Localized admin1/region name for the active language. Tries, in order: the
 * curated region table; the capital-city exonym after stripping an administrative
 * qualifier ("Riyadh Region" → الرياض); the city exonym on the bare name (an
 * emirate/province named exactly like its city, e.g. "Dubai" → دبي, "Isfahan" →
 * اصفهان). Returns the input unchanged when nothing matches — so the common case
 * (a region with no curated/city translation) is a no-op, never a wrong guess.
 */
export function localizedRegion(name: string | undefined, locale: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const entry = REGION_LOOKUP.get(raw.toLowerCase());
  if (entry) return entry[locale] ?? entry.en ?? raw;
  // Region named after its capital: strip the admin qualifier and reuse the city table.
  const base = raw.replace(REGION_PREFIX, "").replace(REGION_SUFFIX, "").trim();
  if (base && base.toLowerCase() !== raw.toLowerCase()) {
    const c = localizedCity(base, locale);
    if (c !== base) return c;
  }
  // Bare emirate/province spelled exactly like its city (e.g. "Dubai", "Isfahan").
  const c2 = localizedCity(raw, locale);
  if (c2 !== raw) return c2;
  return raw;
}

/** Canonical, unambiguous city name. Some sources emit a bare, ambiguous short
 *  form (Open-Meteo admin3 "Frankfurt", a travel-data "Frankfurt") for places that
 *  have an established full name. This maps them to the disambiguated form using the
 *  region (admin1) or longitude. Currently the two German Frankfurts; extend as
 *  more ambiguous names surface. Non-matching names pass through unchanged. */
export function canonicalCityName(
  name: string | undefined,
  opts: { admin1?: string; countryCode?: string; lon?: number } = {},
): string {
  const raw = (name ?? "").trim();
  if (!raw) return raw;
  if ((opts.countryCode ?? "").toUpperCase() === "DE" && /^frankfurt$/i.test(raw)) {
    const a1 = (opts.admin1 ?? "").toLowerCase();
    if (a1.includes("brandenburg")) return "Frankfurt (Oder)";
    if (a1.includes("hess")) return "Frankfurt am Main";
    if (typeof opts.lon === "number") return opts.lon > 13 ? "Frankfurt (Oder)" : "Frankfurt am Main";
    return "Frankfurt am Main"; // the major one by default
  }
  return raw;
}

/** A disambiguating locality for same-name places — e.g. searching "Höchst"
 *  returns several towns; this resolves "Frankfurt am Main" vs "Odenwaldkreis" vs
 *  "Wetteraukreis". Picks the most useful admin level BELOW the state: admin3
 *  (Kreis / city) first, then admin2 (region), then admin4 (municipality). The
 *  value is canonicalized (bare "Frankfurt" → "Frankfurt am Main") and any value
 *  equal to the place name (after canonicalization) or the state is skipped, so it
 *  never repeats what's already shown. Returns undefined when nothing distinguishes. */
export function placeContext(p: {
  name?: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
  countryCode?: string;
}): string | undefined {
  const nameLow = (p.name ?? "").trim().toLowerCase();
  const stateLow = (p.admin1 ?? "").trim().toLowerCase();
  for (const a of [p.admin3, p.admin2, p.admin4]) {
    const raw = a?.trim();
    if (!raw) continue;
    const v = canonicalCityName(raw, { admin1: p.admin1, countryCode: p.countryCode });
    const low = v.toLowerCase();
    if (low === nameLow || low === stateLow) continue;
    return v;
  }
  return undefined;
}
