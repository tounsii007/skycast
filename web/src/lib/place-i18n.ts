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
  { en: "Cologne", de: "Köln", fr: "Cologne", es: "Colonia", it: "Colonia", pt: "Colónia", nl: "Keulen", pl: "Kolonia", ru: "Кёльн", uk: "Кельн", tr: "Köln", el: "Κολωνία" },
  { en: "Munich", de: "München", fr: "Munich", es: "Múnich", it: "Monaco di Baviera", pt: "Munique", nl: "München", pl: "Monachium", ru: "Мюнхен", cs: "Mnichov", el: "Μόναχο" },
  { en: "Vienna", de: "Wien", fr: "Vienne", es: "Viena", it: "Vienna", pt: "Viena", nl: "Wenen", pl: "Wiedeń", ru: "Вена", cs: "Vídeň", hu: "Bécs", el: "Βιέννη" },
  { en: "Rome", de: "Rom", fr: "Rome", es: "Roma", it: "Roma", pt: "Roma", nl: "Rome", pl: "Rzym", ru: "Рим", el: "Ρώμη" },
  { en: "Milan", de: "Mailand", fr: "Milan", es: "Milán", it: "Milano", pt: "Milão", nl: "Milaan", pl: "Mediolan", ru: "Милан", el: "Μιλάνο" },
  { en: "Florence", de: "Florenz", fr: "Florence", es: "Florencia", it: "Firenze", pt: "Florença", nl: "Florence", pl: "Florencja", ru: "Флоренция" },
  { en: "Venice", de: "Venedig", fr: "Venise", es: "Venecia", it: "Venezia", pt: "Veneza", nl: "Venetië", pl: "Wenecja", ru: "Венеция" },
  { en: "Naples", de: "Neapel", fr: "Naples", es: "Nápoles", it: "Napoli", pt: "Nápoles", nl: "Napels", pl: "Neapol", ru: "Неаполь" },
  { en: "Turin", de: "Turin", fr: "Turin", es: "Turín", it: "Torino", pt: "Turim", nl: "Turijn", pl: "Turyn", ru: "Турин" },
  { en: "Prague", de: "Prag", fr: "Prague", es: "Praga", it: "Praga", pt: "Praga", nl: "Praag", pl: "Praga", ru: "Прага", cs: "Praha", el: "Πράγα" },
  { en: "Warsaw", de: "Warschau", fr: "Varsovie", es: "Varsovia", it: "Varsavia", pt: "Varsóvia", nl: "Warschau", pl: "Warszawa", ru: "Варшава" },
  { en: "Cracow", de: "Krakau", fr: "Cracovie", es: "Cracovia", it: "Cracovia", pt: "Cracóvia", nl: "Krakau", pl: "Kraków", ru: "Краков" },
  { en: "Lisbon", de: "Lissabon", fr: "Lisbonne", es: "Lisboa", it: "Lisbona", pt: "Lisboa", nl: "Lissabon", pl: "Lizbona", ru: "Лиссабон" },
  { en: "Moscow", de: "Moskau", fr: "Moscou", es: "Moscú", it: "Mosca", pt: "Moscovo", nl: "Moskou", pl: "Moskwa", ru: "Москва", uk: "Москва", el: "Μόσχα" },
  { en: "Athens", de: "Athen", fr: "Athènes", es: "Atenas", it: "Atene", pt: "Atenas", nl: "Athene", pl: "Ateny", ru: "Афины", el: "Αθήνα" },
  { en: "Copenhagen", de: "Kopenhagen", fr: "Copenhague", es: "Copenhague", it: "Copenaghen", pt: "Copenhaga", nl: "Kopenhagen", pl: "Kopenhaga", da: "København", ru: "Копенгаген" },
  { en: "Brussels", de: "Brüssel", fr: "Bruxelles", es: "Bruselas", it: "Bruxelles", pt: "Bruxelas", nl: "Brussel", pl: "Bruksela", ru: "Брюссель" },
  { en: "Antwerp", de: "Antwerpen", fr: "Anvers", es: "Amberes", it: "Anversa", pt: "Antuérpia", nl: "Antwerpen", pl: "Antwerpia" },
  { en: "The Hague", de: "Den Haag", fr: "La Haye", es: "La Haya", it: "L'Aia", pt: "Haia", nl: "Den Haag", pl: "Haga" },
  { en: "Seville", de: "Sevilla", fr: "Séville", es: "Sevilla", it: "Siviglia", pt: "Sevilha", nl: "Sevilla", pl: "Sewilla" },
  { en: "Nuremberg", de: "Nürnberg", fr: "Nuremberg", es: "Núremberg", it: "Norimberga", pt: "Nuremberga", nl: "Neurenberg", pl: "Norymberga" },
  { en: "Belgrade", de: "Belgrad", fr: "Belgrade", es: "Belgrado", it: "Belgrado", pt: "Belgrado", nl: "Belgrado", pl: "Belgrad", hr: "Beograd", ru: "Белград" },
  { en: "Bucharest", de: "Bukarest", fr: "Bucarest", es: "Bucarest", it: "Bucarest", pt: "Bucareste", nl: "Boekarest", pl: "Bukareszt", ro: "București", ru: "Бухарест" },
  { en: "Gothenburg", de: "Göteborg", fr: "Göteborg", es: "Gotemburgo", it: "Göteborg", pt: "Gotemburgo", nl: "Göteborg", pl: "Göteborg", sv: "Göteborg" },
];

/** alias (lower-cased spelling) → names record. */
const CITY_LOOKUP = new Map<string, Names>();
for (const entry of CITY_EXONYMS) {
  for (const spelling of Object.values(entry)) {
    const key = spelling.toLowerCase();
    if (!CITY_LOOKUP.has(key)) CITY_LOOKUP.set(key, entry);
  }
}

/**
 * Localized city name for the active language. Returns the input unchanged when
 * the city has no known exonym (the common case, e.g. "Marburg"), falling back
 * to English then to the original spelling for languages not in the entry.
 */
export function localizedCity(name: string | undefined, locale: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const entry = CITY_LOOKUP.get(raw.toLowerCase());
  if (!entry) return raw;
  return entry[locale] ?? entry.en ?? raw;
}
