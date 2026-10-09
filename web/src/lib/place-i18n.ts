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

import { MENA_EXONYMS } from "./place-mena-exonyms";
import { JA_CITY_NAMES } from "./place-ja-city-names";
import { DEST_EXONYMS } from "./place-dest-exonyms";
import { MAJOR_EXONYMS, QUALIFIED_NAME_EXONYMS } from "./place-major-exonyms";
import { GREEK_EXONYMS } from "./place-greek-exonyms";
import { RUSSIAN_EXONYMS } from "./place-russian-exonyms";
import { CH_CITY_NAMES } from "./place-ch-city-names";
import { EU_REGION_EXONYMS } from "./place-region-exonyms";
// Das Sprachgebiet einer Kampagne — `ru` fuehrt dort RU/BY/KZ/KG, `el` GR/CY, `ar` die 24
// arabischen Laender. Nur ein TYP-Import geht in die andere Richtung, also kein Zyklus.
import { langMatchesCountry } from "./seo/lang-country";
import { pinnedRegionName } from "./region-names";

// The server serializes the route language's region-name table into the page
// (components/i18n/RegionSeed) so the client never has to recompute a name its own ICU may not
// have. Read lazily and cached: the data island is inert JSON that is already in the parsed
// document before React hydrates, so the very first lookup during the hydration render sees it.
//
// On the SERVER `document` is undefined and this returns undefined — there the ICU tables ARE
// the source, and the seed is built FROM them. A locale we did not seed also returns undefined
// and falls through to the same path as before, so this is purely additive.
let seededRegions: Record<string, Record<string, string>> | null = null;
function seededRegionName(cc: string, locale: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  if (!seededRegions) {
    seededRegions = {};
    try {
      document.querySelectorAll<HTMLScriptElement>("script[data-wv-regions]").forEach((el) => {
        const loc = el.dataset.wvRegions;
        if (!loc || !el.textContent) return;
        try {
          seededRegions![loc] = JSON.parse(el.textContent) as Record<string, string>;
        } catch {
          /* a truncated island is not worth failing a render over — fall back to ICU */
        }
      });
    } catch {
      /* no DOM access (worker, test harness) → ICU as before */
    }
  }
  const base = locale.split("-")[0];
  return seededRegions[locale]?.[cc] ?? seededRegions[base]?.[cc];
}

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
  // What the SERVER rendered wins, when it sent it. Intl.DisplayNames is not a pure function of
  // (cc, locale) — it is only as good as the runtime's CLDR — so on a localized route the client
  // reads the server's own table instead of recomputing. Closes the case pinning cannot: a
  // browser with NO data for the language (Electron has none for `is`) answered in English for
  // all 255 codes where the server answered natively.
  const seeded = seededRegionName(cc, locale);
  if (seeded) return seeded;
  // Then the pins: four codes whose CLDR spelling differs between every Node and every browser,
  // which turns a hydrated country label into a #418 and — because the browse lists SORT by this
  // string — reorders whole grids. See lib/region-names.ts. (The seed already contains them; this
  // covers the English tree and anything rendered before a seed exists.)
  const pinned = pinnedRegionName(cc, locale);
  if (pinned) return pinned;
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
  { en: "Cologne", de: "Köln", fr: "Cologne", es: "Colonia", it: "Colonia", pt: "Colónia", nl: "Keulen", pl: "Kolonia", ru: "Кёльн", uk: "Кельн", tr: "Köln", el: "Κολωνία", ar: "كولونيا", fa: "کلن", cs: "Kolín nad Rýnem", sk: "Kolín nad Rýnom", lt: "Kelnas", lv: "Ķelne", ca: "Colònia" },
  { en: "Munich", de: "München", fr: "Munich", es: "Múnich", it: "Monaco di Baviera", pt: "Munique", nl: "München", pl: "Monachium", ru: "Мюнхен", cs: "Mnichov", el: "Μόναχο", ar: "ميونخ", fa: "مونیخ", sk: "Mníchov", lt: "Miunchenas", lv: "Minhene", ca: "Múnic", tr: "Münih" },
  { en: "Vienna", de: "Wien", fr: "Vienne", es: "Viena", it: "Vienna", pt: "Viena", nl: "Wenen", pl: "Wiedeń", ru: "Вена", cs: "Vídeň", hu: "Bécs", ca: "Viena", el: "Βιέννη", ar: "فيينا", fa: "وین" },
  { en: "Rome", de: "Rom", ca: "Roma", fr: "Rome", es: "Roma", it: "Roma", pt: "Roma", nl: "Rome", pl: "Rzym", ru: "Рим", el: "Ρώμη", ar: "روما", fa: "رم", cs: "Řím", sk: "Rím", hu: "Róma", hr: "Rim", sl: "Rim", et: "Rooma", fi: "Rooma", is: "Róm" },
  { en: "Milan", de: "Mailand", fr: "Milan", es: "Milán", it: "Milano", pt: "Milão", nl: "Milaan", pl: "Mediolan", ru: "Милан", el: "Μιλάνο", ar: "ميلانو", fa: "میلان", sk: "Miláno", hu: "Milánó", lt: "Milanas", lv: "Milāna", is: "Mílanó", ca: "Milà" },
  { en: "Florence", de: "Florenz", fr: "Florence", es: "Florencia", it: "Firenze", pt: "Florença", nl: "Florence", pl: "Florencja", ru: "Флоренция", ar: "فلورنسا", fa: "فلورانس", cs: "Florencie", ro: "Florența", hr: "Firenca", sl: "Firence", lt: "Florencija", sv: "Florens", is: "Flórens", ca: "Florència" },
  { en: "Venice", de: "Venedig", fr: "Venise", es: "Venecia", it: "Venezia", pt: "Veneza", nl: "Venetië", pl: "Wenecja", ru: "Венеция", ar: "البندقية", fa: "ونیز", cs: "Benátky", sk: "Benátky", hu: "Velence", ro: "Veneția", hr: "Venecija", sl: "Benetke", lt: "Venecija", lv: "Venēcija", et: "Veneetsia", fi: "Venetsia", is: "Feneyjar", ca: "Venècia", tr: "Venedik" },
  { en: "Naples", de: "Neapel", fr: "Naples", es: "Nápoles", it: "Napoli", pt: "Nápoles", nl: "Napels", pl: "Neapol", ru: "Неаполь", ar: "نابولي", fa: "ناپل", hu: "Nápoly", hr: "Napulj", sl: "Neapelj", lt: "Neapolis", lv: "Neapole", is: "Napólí", ca: "Nàpols" },
  { en: "Turin", de: "Turin", fr: "Turin", es: "Turín", it: "Torino", pt: "Turim", nl: "Turijn", pl: "Turyn", ru: "Турин", ar: "تورينو", fa: "تورین", lt: "Turinas", lv: "Turīna", is: "Tórínó", ca: "Torí" },
  // Padua e Mantua mancavano del tutto a questa tabella, e l'archivio dei luoghi le scrive con
  // il loro ESONIMO INGLESE — misurato il 06.10.2026 in lib/outlook-cities: ["Padua","IT",…].
  // Senza una riga qui localizedCity restituisce il nome grezzo, e la pagina ITALIANA di una
  // citta italiana si intitolava «Padua» invece di «Padova». Padova e un capoluogo di provincia
  // con 203.725 abitanti: e la prima cosa da cui un lettore italiano vede che la pagina non e
  // scritta per lui.
  //
  // Qui entra SOLO `it`, perche l'incarico del 06.10.2026 riguarda l'italiano e nient'altro.
  // Per ogni altra lingua il risultato non cambia di una virgola: senza la riga ricevevano il
  // nome grezzo «Padua», con la riga ricevono `entry.en`, che e la stessa parola. Le altre
  // lingue hanno i loro esonimi (fr «Padoue», pl «Padwa», pt «Padua») e li aggiungera chi
  // lavorera su quelle — aggiungerli adesso sarebbe il contrario di «solo in italiano».
  { en: "Padua", it: "Padova" },
  { en: "Mantua", it: "Mantova" },
  // ── Valle d'Aosta: otto nomi che l'archivio scrive senza i segni che li compongono ──────
  //
  // Questi NON sono esonimi. «Verrès» e «Verres» sono la stessa parola, e la seconda non e una
  // grafia italiana del nome francese: e il nome con l'accento caduto. Misurato il 07.10.2026
  // leggendo il <title> delle 43 pagine comunali valdostane in italiano: 35 sono corrette, 8 no.
  //
  //   Chatillon            →  Châtillon        (circonflesso assente)
  //   Etroubles            →  Étroubles        (accento assente sulla maiuscola)
  //   Hone                 →  Hône             (circonflesso assente)
  //   Jovencan             →  Jovençan         (cediglia assente)
  //   Verres               →  Verrès           (accento assente)
  //   Antey-Saint-Andrè    →  Antey-Saint-André  (grave invece di acuto)
  //   Saint Marcel         →  Saint-Marcel     (trattino assente)
  //   Prè Saint Didier     →  Pré-Saint-Didier (accento sbagliato E due trattini assenti)
  //
  // Gli ultimi tre sono i piu gravi: un accento girato e un nome composto spezzato non sono una
  // semplificazione tipografica, sono un errore ortografico sul nome proprio del comune — e sta
  // nel titolo, nell'h1 e in ogni frase che nomina il luogo.
  //
  // RADICE INDIVIDUATA, 07.10.2026 — e non e un'esonimia ne una normalizzazione nostra: GeoNames
  // scrive male la colonna `name` di questi record, e scrive BENE la stessa parola altrove nello
  // stesso file (la riga ADM3 del comune, oppure la colonna alternateNames: 3177330 porta
  // `Etroble,Etroubles,Étroubles` e si chiama «Etroubles»). Il loader copia `name` alla lettera, e
  // li sta il difetto. L'apparato per ripararlo esiste ora: scripts/lib/place-name-fixes.mjs (la
  // tabella, dodici nomi valdostani — quattro in piu degli otto visti qui, perche la rilevazione
  // sui titoli live ne aveva mancati quattro sotto i 200 abitanti), applicata dal loader e
  // retro-applicabile a un archivio gia caricato con scripts/fix-place-names.mjs. QUESTE RIGHE SI
  // CANCELLANO quando quello script ha girato sull'archivio di produzione: allora il nome e giusto
  // in tutte le 34 lingue e non solo in italiano, e tenerle qui coprirebbe il prossimo errore
  // d'archivio. Fino a quel momento restano, perche l'archivio non e raggiungibile da qui.
  //
  // Come per Padova entra SOLO `it`: le altre lingue ricevevano il nome grezzo e ora ricevono
  // `entry.en`, che e la stessa parola. Il difetto resta quindi visibile fuori dall'italiano, e
  // questo e detto apposta: la radice sta nell'archivio dei luoghi, non qui, e qui c'e il rimedio
  // per l'incarico in corso. Nessuna riga ha bisogno del vincolo di paese: dove questi nomi
  // esistono anche in Francia o in Svizzera, la grafia con l'accento e corretta anche la.
  { en: "Chatillon", it: "Châtillon" },
  { en: "Etroubles", it: "Étroubles" },
  { en: "Hone", it: "Hône" },
  { en: "Jovencan", it: "Jovençan" },
  { en: "Verres", it: "Verrès" },
  { en: "Antey-Saint-Andrè", it: "Antey-Saint-André" },
  { en: "Saint Marcel", it: "Saint-Marcel" },
  { en: "Prè Saint Didier", it: "Pré-Saint-Didier" },
  { en: "Prague", de: "Prag", ca: "Praga", fr: "Prague", es: "Praga", it: "Praga", pt: "Praga", nl: "Praag", pl: "Praga", ru: "Прага", cs: "Praha", el: "Πράγα", ar: "براغ", fa: "پراگ", hu: "Prága", lv: "Prāga" },
  { en: "Warsaw", de: "Warschau", fr: "Varsovie", es: "Varsovia", it: "Varsavia", pt: "Varsóvia", nl: "Warschau", pl: "Warszawa", ru: "Варшава", ar: "وارسو", fa: "ورشو", cs: "Varšava", sk: "Varšava", hu: "Varsó", ro: "Varșovia", hr: "Varšava", sl: "Varšava", lt: "Varšuva", lv: "Varšava", et: "Varssavi", fi: "Varsova", is: "Varsjá", ca: "Varsòvia", tr: "Varşova" },
  { en: "Cracow", ca: "Cracòvia", de: "Krakau", fr: "Cracovie", es: "Cracovia", it: "Cracovia", pt: "Cracóvia", nl: "Krakau", pl: "Kraków", ru: "Краков", ar: "كراكوف", fa: "کراکوف" },
  { en: "Lisbon", de: "Lissabon", fr: "Lisbonne", es: "Lisboa", it: "Lisbona", pt: "Lisboa", nl: "Lissabon", pl: "Lizbona", ru: "Лиссабон", ar: "لشبونة", fa: "لیسبون", cs: "Lisabon", sk: "Lisabon", hu: "Lisszabon", ro: "Lisabona", hr: "Lisabon", lt: "Lisabona", lv: "Lisabona", tr: "Lizbon" },
  { en: "Moscow", de: "Moskau", fr: "Moscou", es: "Moscú", it: "Mosca", pt: "Moscovo", nl: "Moskou", pl: "Moskwa", ru: "Москва", uk: "Москва", el: "Μόσχα", ar: "موسكو", fa: "مسکو", cs: "Moskva", sk: "Moskva", hu: "Moszkva", ro: "Moscova", hr: "Moskva", sl: "Moskva", lt: "Maskva", lv: "Maskava", et: "Moskva", fi: "Moskova", da: "Moskva", sv: "Moskva", nb: "Moskva", is: "Moskva", tr: "Moskova", vi: "Moskva" },
  { en: "Athens", de: "Athen", fr: "Athènes", es: "Atenas", it: "Atene", pt: "Atenas", nl: "Athene", pl: "Ateny", ru: "Афины", el: "Αθήνα", ar: "أثينا", fa: "آتن", cs: "Athény", sk: "Atény", hu: "Athén", ro: "Atena", hr: "Atena", lt: "Atėnai", lv: "Atēnas", et: "Ateena", fi: "Ateena", sv: "Aten", is: "Aþena", ca: "Atenes", tr: "Atina" },
  { en: "Copenhagen", de: "Kopenhagen", fr: "Copenhague", es: "Copenhague", it: "Copenaghen", pt: "Copenhaga", nl: "Kopenhagen", pl: "Kopenhaga", da: "København", ru: "Копенгаген", ar: "كوبنهاغن", fa: "کپنهاگ", cs: "Kodaň", sk: "Kodaň", hu: "Koppenhága", lv: "Kopenhāgena", et: "Kopenhaagen", fi: "Kööpenhamina", sv: "Köpenhamn", is: "Kaupmannahöfn", ca: "Copenhaguen", tr: "Kopenhag" },
  { en: "Brussels", de: "Brüssel", fr: "Bruxelles", es: "Bruselas", it: "Bruxelles", pt: "Bruxelas", nl: "Brussel", pl: "Bruksela", ru: "Брюссель", ar: "بروكسل", fa: "بروکسل", cs: "Brusel", sk: "Brusel", hu: "Brüsszel", sl: "Bruselj", lt: "Briuselis", lv: "Brisele", fi: "Bryssel", sv: "Bryssel", ca: "Brussel·les", tr: "Brüksel" },
  { en: "Antwerp", de: "Antwerpen", fr: "Anvers", es: "Amberes", it: "Anversa", pt: "Antuérpia", nl: "Antwerpen", pl: "Antwerpia", ar: "أنتويرب", fa: "آنتورپ", cs: "Antverpy", sk: "Antverpy", lt: "Antverpenas", lv: "Antverpene" },
  // "Almere Stad" is de GeoNames-naam van het CENTRALE STADSDEEL, niet van de stad. In het
  // Nederlands heet de plaats Almere, en de zoekopdracht bevestigt dat: "weer almere " vult
  // aan met 14 dagen, morgen en per uur, terwijl "weer almere stad " alleen rariteiten geeft
  // ("weer almere stad almere"). Alleen `nl` krijgt de correctie — de campagne van
  // 06.10.2026 raakt de Nederlandse pagina's van Nederlandse plaatsen en verder niets, dus de
  // overige drieendertig talen vallen zoals altijd terug op de Engelse schrijfwijze.
  { en: "Almere Stad", nl: "Almere" },
  { en: "The Hague", de: "Den Haag", fr: "La Haye", es: "La Haya", it: "L'Aia", pt: "Haia", nl: "Den Haag", pl: "Haga", ar: "لاهاي", fa: "لاهه", cs: "Haag", sk: "Haag", hu: "Hága", hr: "Haag", sl: "Haag", lv: "Hāga", et: "Haag", fi: "Haag", da: "Haag", sv: "Haag", nb: "Haag", is: "Haag", ca: "La Haia", tr: "Lahey" },
  { en: "Seville", de: "Sevilla", fr: "Séville", es: "Sevilla", it: "Siviglia", pt: "Sevilha", nl: "Sevilla", pl: "Sewilla", ar: "إشبيلية", fa: "سویل" },
  { en: "Nuremberg", de: "Nürnberg", fr: "Nuremberg", es: "Núremberg", it: "Norimberga", pt: "Nuremberga", nl: "Neurenberg", pl: "Norymberga", ar: "نورمبرغ", fa: "نورنبرگ", cs: "Norimberk", sk: "Norimberg", lt: "Niurnbergas", lv: "Nirnberga" },
  { en: "Belgrade", de: "Belgrad", fr: "Belgrade", es: "Belgrado", it: "Belgrado", pt: "Belgrado", nl: "Belgrado", pl: "Belgrad", hr: "Beograd", ru: "Белград", ar: "بلغراد", fa: "بلگراد", cs: "Bělehrad", sk: "Belehrad", hu: "Belgrád", lt: "Belgradas", lv: "Belgrada" },
  { en: "Bucharest", de: "Bukarest", fr: "Bucarest", es: "Bucarest", it: "Bucarest", pt: "Bucareste", nl: "Boekarest", pl: "Bukareszt", ro: "București", ru: "Бухарест", ar: "بوخارست", fa: "بخارست", cs: "Bukurešť", sk: "Bukurešť", hr: "Bukurešt", sl: "Bukarešta", lt: "Bukareštas", lv: "Bukareste", is: "Búkarest", tr: "Bükreş" },
  { en: "Gothenburg", de: "Göteborg", fr: "Göteborg", es: "Gotemburgo", it: "Göteborg", pt: "Gotemburgo", nl: "Göteborg", pl: "Göteborg", sv: "Göteborg", ar: "غوتنبرغ", fa: "گوتنبرگ", lt: "Geteborgas", lv: "Gēteborga", is: "Gautaborg" },

  /* ---- more European capitals & major cities (incl. ar/fa/ru/uk/el) ---- */
  { en: "Paris", de: "Paris", fr: "Paris", es: "París", it: "Parigi", pt: "Paris", nl: "Parijs", pl: "Paryż", ru: "Париж", uk: "Париж", el: "Παρίσι", tr: "Paris", ar: "باريس", fa: "پاریس", cs: "Paříž", sk: "Paríž", hu: "Párizs", hr: "Pariz", sl: "Pariz", lt: "Paryžius", lv: "Parīze", et: "Pariis", fi: "Pariisi" },
  { en: "London", de: "London", fr: "Londres", es: "Londres", it: "Londra", pt: "Londres", nl: "Londen", pl: "Londyn", ru: "Лондон", uk: "Лондон", el: "Λονδίνο", tr: "Londra", ar: "لندن", fa: "لندن", cs: "Londýn", sk: "Londýn", lt: "Londonas", lv: "Londona", fi: "Lontoo" },
  { en: "Berlin", de: "Berlin", fr: "Berlin", es: "Berlín", it: "Berlino", pt: "Berlim", nl: "Berlijn", pl: "Berlin", ru: "Берлин", uk: "Берлін", el: "Βερολίνο", tr: "Berlin", ar: "برلين", fa: "برلین", lt: "Berlynas", lv: "Berlīne", et: "Berliin", fi: "Berliini" },
  { en: "Madrid", de: "Madrid", fr: "Madrid", es: "Madrid", it: "Madrid", pt: "Madrid", nl: "Madrid", pl: "Madryt", ru: "Мадрид", uk: "Мадрид", el: "Μαδρίτη", tr: "Madrid", ar: "مدريد", fa: "مادرید" },
  { en: "Barcelona", de: "Barcelona", fr: "Barcelone", es: "Barcelona", it: "Barcellona", pt: "Barcelona", nl: "Barcelona", pl: "Barcelona", ru: "Барселона", uk: "Барселона", el: "Βαρκελώνη", ca: "Barcelona", ar: "برشلونة", fa: "بارسلونا", lt: "Barselona", lv: "Barselona", is: "Barselóna", tr: "Barselona" },
  { en: "Amsterdam", de: "Amsterdam", fr: "Amsterdam", es: "Ámsterdam", it: "Amsterdam", pt: "Amesterdão", nl: "Amsterdam", pl: "Amsterdam", ru: "Амстердам", uk: "Амстердам", el: "Άμστερνταμ", ar: "أمستردام", fa: "آمستردام", hu: "Amszterdam", lt: "Amsterdamas", lv: "Amsterdama" },
  { en: "Dublin", de: "Dublin", fr: "Dublin", es: "Dublín", it: "Dublino", pt: "Dublin", nl: "Dublin", pl: "Dublin", ru: "Дублин", uk: "Дублін", el: "Δουβλίνο", ar: "دبلن", fa: "دوبلین", lt: "Dublinas", lv: "Dublina", is: "Dyflinn" },
  { en: "Edinburgh", de: "Edinburgh", fr: "Édimbourg", es: "Edimburgo", it: "Edimburgo", pt: "Edimburgo", nl: "Edinburgh", pl: "Edynburg", ru: "Эдинбург", uk: "Единбург", el: "Εδιμβούργο", ar: "إدنبرة", sl: "Edinburg", lt: "Edinburgas", lv: "Edinburga", is: "Edinborg", ca: "Edimburg" },
  { en: "Geneva", de: "Genf", fr: "Genève", es: "Ginebra", it: "Ginevra", pt: "Genebra", nl: "Genève", pl: "Genewa", ru: "Женева", uk: "Женева", el: "Γενεύη", ar: "جنيف", fa: "ژنو" },
  { en: "Zurich", de: "Zürich", fr: "Zurich", es: "Zúrich", it: "Zurigo", pt: "Zurique", nl: "Zürich", pl: "Zurych", ru: "Цюрих", uk: "Цюрих", el: "Ζυρίχη", ar: "زيورخ", fa: "زوریخ", ca: "Zúric" },
  { en: "Basel", de: "Basel", fr: "Bâle", es: "Basilea", it: "Basilea", pt: "Basileia", nl: "Bazel", pl: "Bazylea", ru: "Базель", cs: "Basilej", sk: "Bazilej", hu: "Bázel", lt: "Bazelis", lv: "Bāzele" },
  { en: "Bern", de: "Bern", fr: "Berne", es: "Berna", it: "Berna", pt: "Berna", nl: "Bern", pl: "Berno", ru: "Берн" },
  { en: "Frankfurt", de: "Frankfurt", fr: "Francfort", es: "Fráncfort", it: "Francoforte", pt: "Frankfurt", nl: "Frankfurt", pl: "Frankfurt", ru: "Франкфурт", uk: "Франкфурт", ar: "فرانكفورت", fa: "فرانکفورت", lt: "Frankfurtas prie Maino", lv: "Frankfurte pie Mainas" },
  { en: "Hamburg", de: "Hamburg", fr: "Hambourg", es: "Hamburgo", it: "Amburgo", pt: "Hamburgo", nl: "Hamburg", pl: "Hamburg", ru: "Гамбург", uk: "Гамбург", ar: "هامبورغ", fa: "هامبورگ", cs: "Hamburk", lt: "Hamburgas", lv: "Hamburga", fi: "Hampuri", da: "Hamborg", is: "Hamborg" },
  { en: "Stuttgart", de: "Stuttgart", fr: "Stuttgart", es: "Stuttgart", it: "Stoccarda", pt: "Estugarda", nl: "Stuttgart", pl: "Stuttgart", ru: "Штутгарт", lt: "Štutgartas", lv: "Štutgarte" },
  { en: "Dresden", de: "Dresden", fr: "Dresde", es: "Dresde", it: "Dresda", pt: "Dresden", nl: "Dresden", pl: "Drezno", ru: "Дрезден", cs: "Drážďany", sk: "Drážďany", hu: "Drezda", lt: "Dresdenas", lv: "Drēzdene" },
  { en: "Genoa", de: "Genua", fr: "Gênes", es: "Génova", it: "Genova", pt: "Génova", nl: "Genua", pl: "Genua", ru: "Генуя", cs: "Janov", sk: "Janov", lt: "Genuja", lv: "Dženova", is: "Genúa", ca: "Gènova", tr: "Cenova" },
  { en: "Bologna", de: "Bologna", fr: "Bologne", es: "Bolonia", it: "Bologna", pt: "Bolonha", nl: "Bologna", pl: "Bolonia", ru: "Болонья" },
  { en: "Stockholm", de: "Stockholm", fr: "Stockholm", es: "Estocolmo", it: "Stoccolma", pt: "Estocolmo", nl: "Stockholm", pl: "Sztokholm", ru: "Стокгольм", uk: "Стокгольм", el: "Στοκχόλμη", ar: "ستوكهولم", fa: "استکهلم", sk: "Štokholm", lt: "Stokholmas", lv: "Stokholma", fi: "Tukholma", is: "Stokkhólmur", ca: "Estocolm" },
  { en: "Oslo", de: "Oslo", fr: "Oslo", es: "Oslo", it: "Oslo", pt: "Oslo", nl: "Oslo", pl: "Oslo", ru: "Осло", uk: "Осло", el: "Όσλο", ar: "أوسلو", fa: "اسلو", lt: "Oslas", is: "Ósló" },
  { en: "Helsinki", de: "Helsinki", fr: "Helsinki", es: "Helsinki", it: "Helsinki", pt: "Helsínquia", nl: "Helsinki", pl: "Helsinki", ru: "Хельсинки", uk: "Гельсінкі", el: "Ελσίνκι", ar: "هلسنكي", fa: "هلسینکی", cs: "Helsinky", lt: "Helsinkis", et: "Helsingi", da: "Helsingfors", sv: "Helsingfors", nb: "Helsingfors", ca: "Hèlsinki" },
  { en: "Reykjavik", de: "Reykjavík", fr: "Reykjavik", es: "Reikiavik", it: "Reykjavík", pt: "Reiquiavique", nl: "Reykjavik", pl: "Reykjavik", ru: "Рейкьявик", uk: "Рейк'явік", is: "Reykjavík", ar: "ريكيافيك" },
  { en: "Tallinn", de: "Tallinn", fr: "Tallinn", es: "Tallin", it: "Tallinn", pt: "Tallinn", ru: "Таллин", uk: "Таллінн", et: "Tallinn", ar: "تالين", sl: "Talin", lt: "Talinas", lv: "Tallina", fi: "Tallinna" },
  { en: "Riga", de: "Riga", fr: "Riga", es: "Riga", it: "Riga", pt: "Riga", ru: "Рига", uk: "Рига", lv: "Rīga", ar: "ريغا", lt: "Ryga", et: "Riia", fi: "Riika", is: "Ríga" },
  { en: "Vilnius", de: "Vilnius", fr: "Vilnius", es: "Vilna", it: "Vilnius", pt: "Vilnius", ru: "Вильнюс", uk: "Вільнюс", lt: "Vilnius", pl: "Wilno", ar: "فيلنيوس", lv: "Viļņa", is: "Vilníus", ca: "Vílnius" },
  { en: "Kyiv", de: "Kiew", fr: "Kiev", es: "Kiev", it: "Kiev", pt: "Kiev", nl: "Kiev", pl: "Kijów", ru: "Киев", uk: "Київ", el: "Κίεβο", tr: "Kiev", ar: "كييف", fa: "کی‌یف", cs: "Kyjev", sk: "Kyjev", hu: "Kijev", hr: "Kijev", sl: "Kijev", lt: "Kijevas", lv: "Kijiva", et: "Kiiev", fi: "Kiova", da: "Kyiv", is: "Kænugarður", ca: "Kíiv" },
  { en: "Saint Petersburg", de: "Sankt Petersburg", fr: "Saint-Pétersbourg", es: "San Petersburgo", it: "San Pietroburgo", pt: "São Petersburgo", nl: "Sint-Petersburg", pl: "Petersburg", ru: "Санкт-Петербург", uk: "Санкт-Петербург", el: "Αγία Πετρούπολη", ar: "سانت بطرسبرغ", fa: "سن پترزبورگ", cs: "Petrohrad", sk: "Petrohrad", hu: "Szentpétervár", hr: "Sankt-Peterburg", sl: "Sankt Peterburg", lt: "Sankt Peterburgas", lv: "Sanktpēterburga", et: "Peterburi", fi: "Pietari", da: "Sankt Petersborg", is: "Sankti Pétursborg", ca: "Sant Petersburg", tr: "Sankt-Peterburg", vi: "Sankt-Peterburg" },
  { en: "Sofia", de: "Sofia", fr: "Sofia", es: "Sofía", it: "Sofia", pt: "Sófia", nl: "Sofia", pl: "Sofia", ru: "София", uk: "Софія", bg: "София", el: "Σόφια", ar: "صوفيا", fa: "صوفیه", cs: "Sofie", hu: "Szófia", hr: "Sofija", sl: "Sofija", lt: "Sofija", lv: "Sofija", is: "Sófía", tr: "Sofya" },
  { en: "Zagreb", de: "Zagreb", fr: "Zagreb", es: "Zagreb", it: "Zagabria", pt: "Zagreb", nl: "Zagreb", pl: "Zagrzeb", ru: "Загреб", uk: "Загреб", hr: "Zagreb", el: "Ζάγκρεμπ", ar: "زغرب", cs: "Záhřeb", sk: "Záhreb", hu: "Zágráb", lt: "Zagrebas", lv: "Zagreba" },
  { en: "Ljubljana", de: "Ljubljana", fr: "Ljubljana", es: "Liubliana", it: "Lubiana", pt: "Liubliana", ru: "Любляна", uk: "Любляна", sl: "Ljubljana", ar: "ليوبليانا", cs: "Lublaň", sk: "Ľubľana", lv: "Ļubļana" },
  { en: "Bratislava", de: "Bratislava", fr: "Bratislava", es: "Bratislava", it: "Bratislava", pt: "Bratislava", ru: "Братислава", uk: "Братислава", sk: "Bratislava", hu: "Pozsony", ar: "براتيسلافا" },
  { en: "Budapest", de: "Budapest", fr: "Budapest", es: "Budapest", it: "Budapest", pt: "Budapeste", nl: "Boedapest", pl: "Budapeszt", ru: "Будапешт", uk: "Будапешт", hu: "Budapest", el: "Βουδαπέστη", ar: "بودابست", fa: "بوداپست", cs: "Budapešť", sk: "Budapešť", ro: "Budapesta", hr: "Budimpešta", sl: "Budimpešta", lt: "Budapeštas", lv: "Budapešta", is: "Búdapest", tr: "Budapeşte" },
  { en: "Thessaloniki", de: "Thessaloniki", fr: "Thessalonique", es: "Salónica", it: "Salonicco", pt: "Salónica", ru: "Салоники", uk: "Салоніки", el: "Θεσσαλονίκη", tr: "Selanik", ar: "تسالونيكي", cs: "Soluň", sk: "Solún", hu: "Szaloniki", ro: "Salonic", hr: "Solun", sl: "Solun", lt: "Salonikai", lv: "Saloniki", et: "Thessaloníki", sv: "Thessaloníki", is: "Þessaloníka", ca: "Tessalònica" },
  { en: "Istanbul", de: "Istanbul", fr: "Istanbul", es: "Estambul", it: "Istanbul", pt: "Istambul", nl: "Istanboel", pl: "Stambuł", ru: "Стамбул", uk: "Стамбул", el: "Κωνσταντινούπολη", tr: "İstanbul", ar: "إسطنبول", fa: "استانبول", hu: "Isztambul", sl: "Carigrad", lt: "Stambulas", lv: "Stambula", is: "Istanbúl" },
  { en: "Ankara", de: "Ankara", fr: "Ankara", es: "Ankara", it: "Ankara", pt: "Ancara", ru: "Анкара", uk: "Анкара", el: "Άγκυρα", tr: "Ankara", ar: "أنقرة", fa: "آنکارا" },
  { en: "Izmir", de: "Izmir", fr: "Izmir", es: "Esmirna", it: "Smirne", pt: "Esmirna", ru: "Измир", el: "Σμύρνη", tr: "İzmir", ar: "إزمير" },
  { en: "Antalya", de: "Antalya", fr: "Antalya", tr: "Antalya", ru: "Анталья", ar: "أنطاليا", fa: "آنتالیا", lt: "Antalija", lv: "Antalja" },
  { en: "Nice", de: "Nizza", fr: "Nice", es: "Niza", it: "Nizza", pt: "Nice", nl: "Nice", pl: "Nicea", ru: "Ницца", uk: "Ніцца", el: "Νίκαια", ar: "نيس", fa: "نیس", ro: "Nisa", hr: "Nica", sl: "Nica", lt: "Nica", lv: "Nica", ca: "Niça" },
  { en: "Marseille", de: "Marseille", fr: "Marseille", es: "Marsella", it: "Marsiglia", pt: "Marselha", nl: "Marseille", pl: "Marsylia", ru: "Марсель", uk: "Марсель", ar: "مرسيليا" },
  { en: "Lyon", de: "Lyon", fr: "Lyon", es: "Lyon", it: "Lione", pt: "Lyon", nl: "Lyon", pl: "Lyon", ru: "Лион", uk: "Ліон", ar: "ليون", lt: "Lionas", lv: "Liona", ca: "Lió" },
  { en: "Strasbourg", de: "Straßburg", fr: "Strasbourg", es: "Estrasburgo", it: "Strasburgo", pt: "Estrasburgo", nl: "Straatsburg", pl: "Strasburg", ru: "Страсбург", cs: "Štrasburk", sk: "Štrasburg", lt: "Strasbūras", lv: "Strasbūra", is: "Strassborg", ca: "Estrasburg", tr: "Strazburg" },
  { en: "Bordeaux", de: "Bordeaux", fr: "Bordeaux", es: "Burdeos", it: "Bordeaux", pt: "Bordéus", ru: "Бордо", ar: "بوردو", lt: "Bordo", lv: "Bordo", ca: "Bordeus" },

  /* ---- Middle East & North Africa (Arabic-first, the app's MENA pins) ---- */
  { en: "Tunis", fr: "Tunis", de: "Tunis", es: "Túnez", it: "Tunisi", pt: "Túnis", nl: "Tunis", ru: "Тунис", uk: "Туніс", el: "Τύνιδα", tr: "Tunus", ar: "تونس", fa: "تونس", hu: "Tunisz", lt: "Tunisas", lv: "Tunisa" },
  { en: "Sfax", fr: "Sfax", de: "Sfax", es: "Sfax", it: "Sfax", ru: "Сфакс", tr: "Safakis", ar: "صفاقس", fa: "صفاقس" },
  { en: "Sousse", fr: "Sousse", de: "Sousse", es: "Susa", it: "Susa", ru: "Сус", tr: "Sus", ar: "سوسة" },
  { en: "Kairouan", fr: "Kairouan", de: "Kairouan", es: "Cairuán", it: "Kairouan", ru: "Кайруан", tr: "Kayravan", ar: "القيروان", fa: "قیروان" },
  { en: "Bizerte", fr: "Bizerte", de: "Bizerta", es: "Bizerta", it: "Biserta", ru: "Бизерта", ar: "بنزرت", tr: "Benzert" },
  { en: "Gabès", fr: "Gabès", de: "Gabès", es: "Gabés", it: "Gabes", ar: "قابس" },
  { en: "Djerba", fr: "Djerba", de: "Djerba", es: "Yerba", it: "Gerba", ru: "Джерба", ar: "جربة", fa: "جربه" },
  { en: "Tataouine", fr: "Tataouine", de: "Tataouine", ar: "تطاوين" },
  { en: "Douz", fr: "Douz", de: "Douz", ar: "دوز" },
  { en: "Tozeur", fr: "Tozeur", de: "Tozeur", ar: "توزر" },
  { en: "Algiers", fr: "Alger", de: "Algier", es: "Argel", it: "Algeri", pt: "Argel", nl: "Algiers", pl: "Algier", ru: "Алжир", uk: "Алжир", el: "Αλγέρι", tr: "Cezayir", ar: "الجزائر", fa: "الجزیره", cs: "Alžír", sk: "Alžír", hu: "Algír", hr: "Alžir", sl: "Alžir", lt: "Alžyras", lv: "Alžīra", et: "Alžiir", is: "Algeirsborg" },
  { en: "Oran", fr: "Oran", de: "Oran", es: "Orán", it: "Orano", ru: "Оран", ar: "وهران", fa: "وهران", lt: "Oranas", lv: "Orāna", ca: "Orà", tr: "Vehran" },
  { en: "Constantine", fr: "Constantine", de: "Constantine", es: "Constantina", it: "Costantina", ru: "Константина", ar: "قسنطينة", hu: "Constantine", lt: "Konstantina", lv: "Konstantina", tr: "Kostantine" },
  { en: "Annaba", fr: "Annaba", de: "Annaba", ru: "Аннаба", ar: "عنابة", lt: "Anaba", lv: "Annāba", tr: "Bune" },
  { en: "Ghardaïa", fr: "Ghardaïa", de: "Ghardaia", ar: "غرداية" },
  { en: "Tamanrasset", fr: "Tamanrasset", de: "Tamanrasset", ar: "تمنراست", lt: "Tamanrasetas", ca: "Tamanràsset", vi: "Tamenghasset" },
  { en: "Ouargla", fr: "Ouargla", de: "Wargla", ar: "ورقلة", lt: "Uargla", lv: "Uargla" },
  { en: "Adrar", fr: "Adrar", de: "Adrar", ar: "أدرار", lt: "Adraras" },
  { en: "Casablanca", fr: "Casablanca", de: "Casablanca", es: "Casablanca", it: "Casablanca", pt: "Casablanca", nl: "Casablanca", pl: "Casablanca", ru: "Касабланка", uk: "Касабланка", el: "Καζαμπλάνκα", tr: "Kazablanka", ar: "الدار البيضاء", fa: "کازابلانکا", lt: "Kasablanka", lv: "Kasablanka" },
  { en: "Rabat", fr: "Rabat", de: "Rabat", es: "Rabat", it: "Rabat", pt: "Rabat", ru: "Рабат", uk: "Рабат", el: "Ραμπάτ", tr: "Rabat", ar: "الرباط", fa: "رباط", lt: "Rabatas", lv: "Rabāta" },
  { en: "Marrakesh", fr: "Marrakech", de: "Marrakesch", es: "Marrakech", it: "Marrakech", pt: "Marraquexe", nl: "Marrakesh", pl: "Marrakesz", ru: "Марракеш", uk: "Марракеш", el: "Μαρακές", tr: "Marakeş", ar: "مراكش", fa: "مراکش" },
  { en: "Fez", fr: "Fès", de: "Fès", es: "Fez", it: "Fès", pt: "Fez", ru: "Фес", uk: "Фес", tr: "Fes", ar: "فاس", fa: "فاس", sk: "Fás", lt: "Fesas", lv: "Fēsa" },
  { en: "Tangier", fr: "Tanger", de: "Tanger", es: "Tánger", it: "Tangeri", pt: "Tânger", nl: "Tanger", ru: "Танжер", uk: "Танжер", el: "Ταγγέρη", tr: "Tanca", ar: "طنجة", fa: "طنجه", lt: "Tanžeras", lv: "Tanžera", ca: "Tànger" },
  { en: "Agadir", fr: "Agadir", de: "Agadir", es: "Agadir", it: "Agadir", ru: "Агадир", ar: "أكادير", fa: "آگادیر", cs: "Agádír", lt: "Agadiras", lv: "Agādīra" },
  { en: "Meknes", fr: "Meknès", de: "Meknès", es: "Mequinez", it: "Meknès", ru: "Мекнес", ar: "مكناس", hu: "Meknesz", lt: "Meknesas", lv: "Miknēsa", tr: "Miknas" },
  { en: "Ouarzazate", fr: "Ouarzazate", de: "Ouarzazate", ar: "ورزازات" },
  { en: "Laâyoune", fr: "Laâyoune", de: "El Aaiún", es: "El Aaiún", ar: "العيون" },
  { en: "Dakhla", fr: "Dakhla", de: "Dakhla", es: "Dajla", ar: "الداخلة", cs: "Dachla", sl: "Dakla", lt: "Dahla", lv: "Dahla", et: "Ed Dâkhla", sv: "al-Dakhla" },
  { en: "Cairo", fr: "Le Caire", de: "Kairo", es: "El Cairo", it: "Il Cairo", pt: "Cairo", nl: "Caïro", pl: "Kair", ru: "Каир", uk: "Каїр", el: "Κάιρο", tr: "Kahire", ar: "القاهرة", fa: "قاهره", cs: "Káhira", sk: "Káhira", hu: "Kairó", lt: "Kairas", lv: "Kaira", is: "Kaíró", ca: "el Caire" },
  { en: "Alexandria", fr: "Alexandrie", de: "Alexandria", es: "Alejandría", it: "Alessandria", pt: "Alexandria", nl: "Alexandrië", pl: "Aleksandria", ru: "Александрия", uk: "Александрія", el: "Αλεξάνδρεια", tr: "İskenderiye", ar: "الإسكندرية", fa: "اسکندریه", hr: "Aleksandrija", sl: "Aleksandrija", lt: "Aleksandrija", lv: "Aleksandrija", is: "Alexandría" },
  { en: "Giza", fr: "Gizeh", de: "Gizeh", es: "Guiza", it: "Giza", ru: "Гиза", ar: "الجيزة", fa: "جیزه", cs: "Gíza", sk: "Gíza", hu: "Gíza", lv: "Gīza", tr: "Gize" },
  { en: "Luxor", fr: "Louxor", de: "Luxor", es: "Luxor", it: "Luxor", ru: "Луксор", uk: "Луксор", ar: "الأقصر", fa: "اقصر", hr: "Luksor", sl: "Luksor", lt: "Luksoras", lv: "Luksora", is: "Lúxor", tr: "Luksor" },
  { en: "Aswan", fr: "Assouan", de: "Assuan", es: "Asuán", it: "Assuan", ru: "Асуан", uk: "Асуан", ar: "أسوان", fa: "اسوان", sk: "Aswán", hu: "Asszuán", hr: "Asuan", sl: "Asuan", lt: "Asuanas", lv: "Asuāna", et: "Aswān", tr: "Asvan" },
  { en: "Asyut", fr: "Assiout", de: "Asyut", es: "Asiut", ar: "أسيوط", cs: "Asijút", sk: "Asjút", hu: "Aszjút", ro: "Assiut", sl: "Asjut", lt: "Asjutas", lv: "Asjūta", et: "Asyūţ", fi: "Assiut", ca: "Assiut" },
  { en: "Hurghada", fr: "Hurghada", de: "Hurghada", ru: "Хургада", ar: "الغردقة", fa: "هورگادا", sk: "Hurghada", hu: "Hurghada", sl: "Hurgada", lt: "Hurgada", lv: "Hurgada", et: "Al-Ghardaqah", tr: "Hurgada" },
  { en: "Port Said", fr: "Port-Saïd", de: "Port Said", es: "Puerto Saíd", it: "Porto Said", ru: "Порт-Саид", ar: "بورسعيد", hu: "Port Szaíd", lt: "Port Saidas", lv: "Portsaīda", is: "Port Saíd", ca: "Port Saïd" },
  { en: "Tripoli", fr: "Tripoli", de: "Tripolis", es: "Trípoli", it: "Tripoli", pt: "Trípoli", nl: "Tripoli", ru: "Триполи", uk: "Триполі", el: "Τρίπολη", tr: "Trablus", ar: "طرابلس", fa: "طرابلس", lv: "Tripole", is: "Trípólí" },
  { en: "Benghazi", fr: "Benghazi", de: "Bengasi", es: "Bengasi", it: "Bengasi", pt: "Bengasi", ru: "Бенгази", uk: "Бенгазі", ar: "بنغازي", fa: "بنغازی", cs: "Benghází", sk: "Bengázi", hu: "Bengázi", hr: "Bengazi", sl: "Bengazi", lt: "Bengazis", lv: "Bengāzī", et: "Banghāzī", tr: "Bingazi" },
  { en: "Misrata", fr: "Misrata", de: "Misrata", ru: "Мисурата", ar: "مصراتة", cs: "Misuráta", sk: "Misráta", hu: "Miszráta", ro: "Misratah", lv: "Misrāta", et: "Mişrātah", fi: "Misrata", da: "Misrata", nb: "Misrata", ca: "Misratah", tr: "Mısrate" },
  { en: "Khartoum", fr: "Khartoum", de: "Khartum", es: "Jartum", it: "Khartum", pt: "Cartum", nl: "Khartoem", ru: "Хартум", uk: "Хартум", el: "Χαρτούμ", tr: "Hartum", ar: "الخرطوم", fa: "خارطوم", cs: "Chartúm", sk: "Chartúm", hu: "Kartúm", sl: "Kartum", lt: "Chartumas", lv: "Hartūma", is: "Kartúm" },
  { en: "Port Sudan", fr: "Port-Soudan", de: "Port Sudan", ru: "Порт-Судан", ar: "بورتسودان", hu: "Port Szudán", lt: "Port Sudanas", lv: "Portsudāna" },
  { en: "Nouakchott", fr: "Nouakchott", de: "Nouakchott", es: "Nuakchot", ru: "Нуакшот", ar: "نواكشوط", cs: "Nuakšott", lt: "Nuakšotas", lv: "Nuakšota", is: "Núaksjott", tr: "Nuakşot" },
  { en: "Beirut", fr: "Beyrouth", de: "Beirut", es: "Beirut", it: "Beirut", pt: "Beirute", nl: "Beiroet", pl: "Bejrut", ru: "Бейрут", uk: "Бейрут", el: "Βηρυτός", tr: "Beyrut", ar: "بيروت", fa: "بیروت", cs: "Bejrút", sk: "Bejrút", hu: "Bejrút", lt: "Beirutas", lv: "Beirūta", is: "Beirút" },
  { en: "Damascus", fr: "Damas", de: "Damaskus", es: "Damasco", it: "Damasco", pt: "Damasco", nl: "Damascus", pl: "Damaszek", ru: "Дамаск", uk: "Дамаск", el: "Δαμασκός", tr: "Şam", ar: "دمشق", fa: "دمشق", cs: "Damašek", sk: "Damask", hu: "Damaszkusz", ro: "Damasc", hr: "Damask", sl: "Damask", lt: "Damaskas", lv: "Damaska", fi: "Damaskos", ca: "Damasc" },
  { en: "Aleppo", fr: "Alep", de: "Aleppo", es: "Alepo", it: "Aleppo", pt: "Alepo", ru: "Алеппо", uk: "Алеппо", el: "Χαλέπι", tr: "Halep", ar: "حلب", fa: "حلب", sk: "Aleppo", hu: "Aleppó", lt: "Alepas", lv: "Haleba", et: "Ḩalab", is: "Aleppó" },
  { en: "Amman", fr: "Amman", de: "Amman", es: "Amán", it: "Amman", pt: "Amã", nl: "Amman", ru: "Амман", uk: "Амман", el: "Αμμάν", tr: "Amman", ar: "عمّان", fa: "امان", cs: "Ammán", sk: "Ammán", hu: "Ammán", sl: "Aman", lt: "Amanas", lv: "Ammāna" },
  { en: "Baghdad", fr: "Bagdad", de: "Bagdad", es: "Bagdad", it: "Baghdad", pt: "Bagdade", nl: "Bagdad", pl: "Bagdad", ru: "Багдад", uk: "Багдад", el: "Βαγδάτη", tr: "Bağdat", ar: "بغداد", fa: "بغداد", cs: "Bagdád", lt: "Bagdadas", lv: "Bagdāde" },
  { en: "Basra", fr: "Bassorah", de: "Basra", es: "Basora", it: "Bassora", ru: "Басра", ar: "البصرة", fa: "بصره", hu: "Baszra", et: "Al-Başrah", ca: "Bàssora" },
  { en: "Mosul", fr: "Mossoul", de: "Mossul", es: "Mosul", it: "Mosul", ru: "Мосул", ar: "الموصل", fa: "موصل", hu: "Moszul", lt: "Mosulas", lv: "Mosula", is: "Mósúl", tr: "Musul" },
  { en: "Jerusalem", fr: "Jérusalem", de: "Jerusalem", es: "Jerusalén", it: "Gerusalemme", pt: "Jerusalém", nl: "Jeruzalem", pl: "Jerozolima", ru: "Иерусалим", uk: "Єрусалим", el: "Ιερουσαλήμ", tr: "Kudüs", ar: "القدس", fa: "اورشلیم", cs: "Jeruzalém", hu: "Jeruzsálem", ro: "Ierusalim", lt: "Jeruzalė", lv: "Jeruzaleme", et: "Jeruusalemm", is: "Jerúsalem" },
  { en: "Mecca", fr: "La Mecque", de: "Mekka", es: "La Meca", it: "La Mecca", pt: "Meca", nl: "Mekka", ru: "Мекка", uk: "Мекка", el: "Μέκκα", tr: "Mekke", ar: "مكة", fa: "مکه" },
  { en: "Medina", fr: "Médine", de: "Medina", es: "Medina", it: "Medina", pt: "Medina", ru: "Медина", uk: "Медіна", tr: "Medine", ar: "المدينة المنورة", fa: "مدینه", cs: "Medína", lv: "Medīna", et: "Mediina" },
  { en: "Riyadh", fr: "Riyad", de: "Riad", es: "Riad", it: "Riad", pt: "Riade", nl: "Riyad", pl: "Rijad", ru: "Эр-Рияд", uk: "Ер-Ріяд", el: "Ριάντ", tr: "Riyad", ar: "الرياض", fa: "ریاض", cs: "Rijád", sk: "Rijád", hu: "Rijád", lt: "Rijadas", lv: "Rijāda", et: "Ar-Riyāḑ", is: "Ríad" },
  { en: "Jeddah", fr: "Djeddah", de: "Dschidda", es: "Yeda", it: "Gedda", pt: "Jidá", ru: "Джидда", uk: "Джидда", tr: "Cidde", ar: "جدة", fa: "جده", cs: "Džidda", sk: "Džidda", hu: "Dzsidda", hr: "Džida", sl: "Džeda", lt: "Džida", lv: "Džida", et: "Jiddah", fi: "Jidda", sv: "Jidda", nb: "Jidda", ca: "Jiddah" },
  { en: "Dammam", fr: "Dammam", de: "Dammam", ru: "Эд-Даммам", ar: "الدمام", fa: "دمام", cs: "Dammám", hu: "Dammám", sl: "Damam", lt: "Damamas", lv: "Dammāma", tr: "Dammam" },
  { en: "Dubai", fr: "Dubaï", de: "Dubai", es: "Dubái", it: "Dubai", pt: "Dubai", nl: "Dubai", pl: "Dubaj", ru: "Дубай", uk: "Дубай", el: "Ντουμπάι", tr: "Dubai", ar: "دبي", fa: "دبی", lt: "Dubajus", lv: "Dubaija", is: "Dúbaí" },
  { en: "Abu Dhabi", fr: "Abou Dabi", de: "Abu Dhabi", es: "Abu Dabi", it: "Abu Dhabi", pt: "Abu Dhabi", ru: "Абу-Даби", uk: "Абу-Дабі", el: "Άμπου Ντάμπι", tr: "Abu Dabi", ar: "أبو ظبي", fa: "ابوظبی", cs: "Abú Zabí", sk: "Abú Zabí", hu: "Abu-Dzabi", lt: "Abu Dabis", lv: "Abū Dabī", is: "Abú Dabí" },
  { en: "Doha", fr: "Doha", de: "Doha", es: "Doha", it: "Doha", pt: "Doha", ru: "Доха", uk: "Доха", el: "Ντόχα", tr: "Doha", ar: "الدوحة", fa: "دوحه", cs: "Dauhá", sk: "Dauha" },
  { en: "Kuwait City", fr: "Koweït", de: "Kuwait-Stadt", es: "Kuwait", it: "Kuwait City", ru: "Эль-Кувейт", uk: "Ель-Кувейт", tr: "Kuveyt", ar: "مدينة الكويت", fa: "کویت", cs: "Kuvajt", sk: "Kuvajt", hu: "Kuvaitváros", ro: "Orașul Kuweit", sl: "Kuvajt", lt: "Kuveitas", lv: "Kuveita", et: "Al-Kuwayt", is: "Kúveitborg", ca: "Al-Kuwait" },
  { en: "Manama", fr: "Manama", de: "Manama", es: "Manama", ru: "Манама", ar: "المنامة", fa: "منامه", cs: "Manáma", sk: "Manáma", hu: "Manáma", lt: "Manama", lv: "Manāma", et: "Al-Manāmah", ca: "Al-Manama", tr: "Manama" },
  { en: "Muscat", fr: "Mascate", de: "Maskat", es: "Mascate", it: "Mascate", pt: "Mascate", ru: "Маскат", uk: "Маскат", tr: "Maskat", ar: "مسقط", fa: "مسقط", hu: "Maszkat", hr: "Muskat", sl: "Maskat", lt: "Maskatas", lv: "Maskata", et: "Masqaţ", fi: "Masqat", sv: "Muskat", nb: "Muskat", is: "Múskat", ca: "Masqat" },
  { en: "Sanaa", fr: "Sanaa", de: "Sanaa", es: "Saná", it: "Sana'a", ru: "Сана", uk: "Сана", tr: "Sana", ar: "صنعاء", fa: "صنعا", hu: "Szanaa", da: "Sanaa", ca: "Sanà" },
  { en: "Aden", fr: "Aden", de: "Aden", es: "Adén", it: "Aden", ru: "Аден", ar: "عدن", fa: "عدن", hu: "Áden", lt: "Adenas", lv: "Adena" },

  /* ---- Iran (Persian-first) ---- */
  { en: "Tehran", fr: "Téhéran", de: "Teheran", es: "Teherán", it: "Teheran", pt: "Teerão", nl: "Teheran", pl: "Teheran", ru: "Тегеран", uk: "Тегеран", el: "Τεχεράνη", tr: "Tahran", ar: "طهران", fa: "تهران", lt: "Teheranas", lv: "Teherāna" },
  { en: "Isfahan", fr: "Ispahan", de: "Isfahan", es: "Isfahán", it: "Isfahan", pt: "Isfahan", ru: "Исфахан", uk: "Ісфахан", tr: "İsfahan", ar: "أصفهان", fa: "اصفهان", hu: "Iszfahán", lt: "Isfahanas", lv: "Isfahāna", et: "Eşfahān", fi: "Isfahan" },
  { en: "Mashhad", fr: "Machhad", de: "Maschhad", es: "Mashhad", it: "Mashhad", ru: "Мешхед", uk: "Мешхед", tr: "Meşhed", ar: "مشهد", fa: "مشهد" },
  { en: "Shiraz", fr: "Chiraz", de: "Schiras", es: "Shiraz", it: "Shiraz", pt: "Xiraz", ru: "Шираз", uk: "Шираз", tr: "Şiraz", ar: "شيراز", fa: "شیراز" },
  { en: "Tabriz", fr: "Tabriz", de: "Täbris", es: "Tabriz", it: "Tabriz", ru: "Тебриз", uk: "Тебриз", tr: "Tebriz", ar: "تبريز", fa: "تبریز" },
  { en: "Qom", fr: "Qom", de: "Ghom", es: "Qom", ru: "Кум", tr: "Kum", ar: "قم", fa: "قم" },
  { en: "Ahvaz", fr: "Ahvaz", de: "Ahvaz", es: "Ahvaz", ru: "Ахваз", ar: "الأهواز", fa: "اهواز", cs: "Ahváz", hu: "Ahváz", lt: "Ahvazas", lv: "Ahvāza", et: "Ahvāz", fi: "Ahvaz", ca: "Ahwaz" },
  { en: "Bandar Abbas", fr: "Bandar Abbas", de: "Bandar Abbas", ru: "Бендер-Аббас", ar: "بندر عباس", fa: "بندرعباس", cs: "Bandar Abbás", hu: "Bandar-Abbász", hr: "Bandar Abas", sl: "Bandar Abas", lt: "Bender Abasas", lv: "Bandarabāsa", tr: "Benderabbas", vi: "Bandar-Abbas" },

  /* ---- Asia ---- */
  { en: "Tokyo", fr: "Tokyo", de: "Tokio", es: "Tokio", it: "Tokyo", pt: "Tóquio", nl: "Tokio", pl: "Tokio", ru: "Токио", uk: "Токіо", el: "Τόκιο", tr: "Tokyo", ar: "طوكيو", fa: "توکیو", hu: "Tokió", lt: "Tokijas", lv: "Tokija", et: "Tōkyō", is: "Tókýó", ca: "Tòquio" },
  { en: "Osaka", fr: "Osaka", de: "Osaka", es: "Osaka", ru: "Осака", uk: "Осака", ar: "أوساكا", fa: "اوساکا", cs: "Ósaka", hu: "Oszaka", et: "Ōsaka", vi: "Ōsaka" },
  { en: "Kyoto", fr: "Kyoto", de: "Kyoto", es: "Kioto", it: "Kyoto", pt: "Quioto", ru: "Киото", uk: "Кіото", ar: "كيوتو", cs: "Kjóto", sk: "Kjóto", hu: "Kiotó", sl: "Kjoto", lt: "Kiotas", et: "Kyōto", vi: "Kyoto" },
  { en: "Beijing", fr: "Pékin", de: "Peking", es: "Pekín", it: "Pechino", pt: "Pequim", nl: "Peking", pl: "Pekin", ru: "Пекин", uk: "Пекін", el: "Πεκίνο", tr: "Pekin", ar: "بكين", fa: "پکن", lt: "Pekinas", lv: "Pekina", ca: "Pequín" },
  { en: "Shanghai", fr: "Shanghai", de: "Schanghai", es: "Shanghái", it: "Shanghai", pt: "Xangai", nl: "Sjanghai", ru: "Шанхай", uk: "Шанхай", el: "Σαγκάη", tr: "Şanghay", ar: "شنغهاي", fa: "شانگهای", cs: "Šanghaj", sk: "Šanghaj", hu: "Sanghaj", hr: "Šangaj", sl: "Šanghaj", lt: "Šanchajus", lv: "Šanhaja", is: "Sjanghæ" },
  { en: "Hong Kong", fr: "Hong Kong", de: "Hongkong", es: "Hong Kong", it: "Hong Kong", pt: "Hong Kong", ru: "Гонконг", uk: "Гонконг", el: "Χονγκ Κονγκ", tr: "Hong Kong", ar: "هونغ كونغ", fa: "هنگ‌کنگ", lt: "Honkongas", lv: "Honkonga" },
  { en: "Seoul", fr: "Séoul", de: "Seoul", es: "Seúl", it: "Seul", pt: "Seul", nl: "Seoel", pl: "Seul", ru: "Сеул", uk: "Сеул", el: "Σεούλ", tr: "Seul", ar: "سيول", fa: "سئول", cs: "Soul", sk: "Soul", hu: "Szöul", lt: "Seulas", lv: "Seula", et: "Soul", fi: "Soul", ca: "Seül" },
  { en: "Bangkok", fr: "Bangkok", de: "Bangkok", es: "Bangkok", it: "Bangkok", pt: "Banguecoque", nl: "Bangkok", ru: "Бангкок", uk: "Бангкок", el: "Μπανγκόκ", tr: "Bangkok", ar: "بانكوك", fa: "بانکوک", lt: "Bankokas", lv: "Bangkoka", vi: "Băng Cốc" },
  { en: "Singapore", fr: "Singapour", de: "Singapur", es: "Singapur", it: "Singapore", pt: "Singapura", nl: "Singapore", pl: "Singapur", ru: "Сингапур", uk: "Сінгапур", el: "Σιγκαπούρη", tr: "Singapur", ar: "سنغافورة", fa: "سنگاپور", hu: "Szingapúr", lt: "Singapūras", lv: "Singapūra", is: "Singapúr" },
  { en: "Jakarta", fr: "Jakarta", de: "Jakarta", es: "Yakarta", it: "Giacarta", pt: "Jacarta", nl: "Jakarta", ru: "Джакарта", uk: "Джакарта", tr: "Cakarta", ar: "جاكرتا", fa: "جاکارتا", sl: "Džakarta", lt: "Džakarta", lv: "Džakarta", is: "Djakarta" },
  { en: "Manila", fr: "Manille", de: "Manila", es: "Manila", it: "Manila", pt: "Manila", ru: "Манила", uk: "Маніла", el: "Μανίλα", ar: "مانيلا", fa: "مانیل", is: "Maníla" },
  { en: "New Delhi", fr: "New Delhi", de: "Neu-Delhi", es: "Nueva Delhi", it: "Nuova Delhi", pt: "Nova Deli", nl: "New Delhi", ru: "Нью-Дели", uk: "Нью-Делі", el: "Νέο Δελχί", tr: "Yeni Delhi", ar: "نيودلهي", fa: "دهلی نو", cs: "Nové Dillí", sk: "Naí Dillí", hu: "Újdelhi", lt: "Naujasis Delis", lv: "Ņūdeli", is: "Nýja Delí", ca: "Nova Delhi" },
  { en: "Mumbai", fr: "Bombay", de: "Mumbai", es: "Bombay", it: "Mumbai", pt: "Bombaim", nl: "Mumbai", ru: "Мумбаи", uk: "Мумбаї", el: "Μουμπάι", tr: "Mumbai", ar: "مومباي", fa: "بمبئی", cs: "Bombaj", sk: "Bombaj", sl: "Mumbaj", lt: "Mumbajus", lv: "Mumbaja", ca: "Bombai" },
  { en: "Kolkata", fr: "Calcutta", de: "Kalkutta", es: "Calcuta", it: "Calcutta", pt: "Calcutá", ru: "Калькутта", uk: "Калькутта", ar: "كولكاتا", cs: "Kalkata", sk: "Kalkata", sl: "Kalkuta", tr: "Kalküta" },
  { en: "Karachi", fr: "Karachi", de: "Karatschi", es: "Karachi", it: "Karachi", pt: "Carachi", ru: "Карачи", uk: "Карачі", ar: "كراتشي", fa: "کراچی", cs: "Karáčí", sk: "Karáči", hu: "Karacsi", sl: "Karači", lt: "Karačis", lv: "Karāči", tr: "Karaçi" },
  { en: "Lahore", fr: "Lahore", de: "Lahore", es: "Lahore", it: "Lahore", ru: "Лахор", uk: "Лагор", ar: "لاهور", fa: "لاهور", cs: "Láhaur", sk: "Láhaur", hu: "Lahor", lt: "Lahoras", lv: "Lahora", tr: "Lahor" },
  { en: "Islamabad", fr: "Islamabad", de: "Islamabad", es: "Islamabad", ru: "Исламабад", uk: "Ісламабад", ar: "إسلام آباد", fa: "اسلام‌آباد", cs: "Islámábád", hu: "Iszlámábád", lt: "Islamabadas", lv: "Islāmābāda", et: "Islāmābād", tr: "İslamabad" },
  { en: "Kabul", fr: "Kaboul", de: "Kabul", es: "Kabul", it: "Kabul", pt: "Cabul", ru: "Кабул", uk: "Кабул", el: "Καμπούλ", tr: "Kabil", ar: "كابول", fa: "کابل", cs: "Kábul", sk: "Kábul", lt: "Kabulas", lv: "Kabula", is: "Kabúl" },
  { en: "Tashkent", fr: "Tachkent", de: "Taschkent", es: "Taskent", it: "Tashkent", ru: "Ташкент", uk: "Ташкент", tr: "Taşkent", ar: "طشقند", fa: "تاشکند", cs: "Taškent", sk: "Taškent", ro: "Tașkent", hr: "Taškent", sl: "Taškent", lt: "Taškentas", lv: "Taškenta", et: "Taškent", fi: "Taškent", da: "Tasjkent", sv: "Tasjkent", nb: "Tasjkent", ca: "Taixkent" },
  { en: "Almaty", fr: "Almaty", de: "Almaty", es: "Almatý", ru: "Алма-Ата", uk: "Алмати", ar: "ألماتي", sk: "Almaty", hu: "Almati", hr: "Almati", sl: "Almati", lt: "Almata", lv: "Almati", et: "Almatõ", tr: "Almatı" },
  { en: "Baku", fr: "Bakou", de: "Baku", es: "Bakú", it: "Baku", ru: "Баку", uk: "Баку", el: "Μπακού", tr: "Bakü", ar: "باكو", fa: "باکو", et: "Bakuu" },
  { en: "Tbilisi", fr: "Tbilissi", de: "Tiflis", es: "Tiflis", it: "Tbilisi", ru: "Тбилиси", uk: "Тбілісі", el: "Τιφλίδα", tr: "Tiflis", ar: "تبليسي", hu: "Tbiliszi", lt: "Tbilisis", et: "Thbilisi", is: "Tíblisi" },
  { en: "Yerevan", fr: "Erevan", de: "Eriwan", es: "Ereván", it: "Erevan", ru: "Ереван", uk: "Єреван", el: "Ερεβάν", tr: "Erivan", ar: "يريفان", cs: "Jerevan", sk: "Jerevan", hu: "Jereván", lt: "Jerevanas", lv: "Erevāna", et: "Jerevan", fi: "Jerevan", da: "Jerevan", sv: "Jerevan", nb: "Jerevan", is: "Jerevan" },

  /* ---- Americas ---- */
  { en: "New York", fr: "New York", de: "New York", es: "Nueva York", it: "New York", pt: "Nova Iorque", nl: "New York", pl: "Nowy Jork", ru: "Нью-Йорк", uk: "Нью-Йорк", el: "Νέα Υόρκη", tr: "New York", ar: "نيويورك", fa: "نیویورک" },
  { en: "Toronto", fr: "Toronto", de: "Toronto", es: "Toronto", it: "Toronto", pt: "Toronto", nl: "Toronto", pl: "Toronto", ru: "Торонто", uk: "Торонто", el: "Τορόντο", tr: "Toronto", ar: "تورنتو", fa: "تورنتو", lt: "Torontas", is: "Torontó" },
  { en: "Los Angeles", fr: "Los Angeles", de: "Los Angeles", es: "Los Ángeles", it: "Los Angeles", pt: "Los Angeles", ru: "Лос-Анджелес", uk: "Лос-Анджелес", el: "Λος Άντζελες", ar: "لوس أنجلوس", fa: "لس‌آنجلس", lt: "Los Andželas", lv: "Losandželosa" },
  { en: "Washington", fr: "Washington", de: "Washington", es: "Washington", it: "Washington", pt: "Washington", ru: "Вашингтон", uk: "Вашингтон", el: "Ουάσιγκτον", ar: "واشنطن", fa: "واشنگتن" },
  { en: "Chicago", fr: "Chicago", de: "Chicago", es: "Chicago", it: "Chicago", ru: "Чикаго", uk: "Чикаго", ar: "شيكاغو", fa: "شیکاگو", lt: "Čikaga", lv: "Čikāga", tr: "Şikago" },
  { en: "San Francisco", fr: "San Francisco", de: "San Francisco", es: "San Francisco", it: "San Francisco", ru: "Сан-Франциско", uk: "Сан-Франциско", ar: "سان فرانسيسكو", lt: "San Fransiskas", lv: "Sanfrancisko" },
  { en: "Mexico City", fr: "Mexico", de: "Mexiko-Stadt", es: "Ciudad de México", it: "Città del Messico", pt: "Cidade do México", ru: "Мехико", uk: "Мехіко", el: "Πόλη του Μεξικού", tr: "Meksiko", ar: "مكسيكو", fa: "مکزیکوسیتی", hu: "Mexikóváros", lt: "Meksikas", lv: "Mehiko", et: "México", fi: "México", nb: "Mexico by", is: "Mexíkóborg", ca: "Ciutat de Mèxic", vi: "Thành phố México" },
  { en: "Havana", fr: "La Havane", de: "Havanna", es: "La Habana", it: "L'Avana", pt: "Havana", nl: "Havana", ru: "Гавана", uk: "Гавана", el: "Αβάνα", tr: "Havana", ar: "هافانا", fa: "هاوانا", ca: "l'Havana" },
  { en: "Buenos Aires", fr: "Buenos Aires", de: "Buenos Aires", es: "Buenos Aires", it: "Buenos Aires", pt: "Buenos Aires", ru: "Буэнос-Айрес", uk: "Буенос-Айрес", el: "Μπουένος Άιρες", ar: "بوينس آيرس", fa: "بوئنوس آیرس", lt: "Buenos Airės", lv: "Buenosairesa", is: "Búenos Aíres" },
  { en: "Rio de Janeiro", fr: "Rio de Janeiro", de: "Rio de Janeiro", es: "Río de Janeiro", it: "Rio de Janeiro", pt: "Rio de Janeiro", ru: "Рио-де-Жанейро", uk: "Ріо-де-Жанейро", el: "Ρίο ντε Τζανέιρο", ar: "ريو دي جانيرو", fa: "ریودوژانیرو", lt: "Rio de Žaneiras", lv: "Riodežaneiro" },
  { en: "São Paulo", fr: "São Paulo", de: "São Paulo", es: "São Paulo", it: "San Paolo", pt: "São Paulo", ru: "Сан-Паулу", uk: "Сан-Паулу", ar: "ساو باولو", fa: "سائوپائولو", lt: "San Paulas", lv: "Sanpaulu" },
  { en: "Lima", fr: "Lima", de: "Lima", es: "Lima", it: "Lima", pt: "Lima", ru: "Лима", uk: "Ліма", el: "Λίμα", ar: "ليما", fa: "لیما", is: "Líma" },
  { en: "Bogotá", fr: "Bogota", de: "Bogotá", es: "Bogotá", it: "Bogotà", pt: "Bogotá", ru: "Богота", uk: "Богота", ar: "بوغوتا", fa: "بوگوتا", is: "Bógóta" },
  { en: "Santiago", fr: "Santiago", de: "Santiago", es: "Santiago", it: "Santiago", pt: "Santiago", ru: "Сантьяго", uk: "Сантьяго", ar: "سانتياغو", fa: "سانتیاگو", lt: "Santjagas", lv: "Santjago", is: "Santíagó" },

  /* ---- Africa (sub-Saharan capitals the maps reach) ---- */
  { en: "Lagos", fr: "Lagos", de: "Lagos", es: "Lagos", it: "Lagos", pt: "Lagos", ru: "Лагос", uk: "Лагос", ar: "لاغوس", fa: "لاگوس", lt: "Lagosas", lv: "Lagosa" },
  { en: "Nairobi", fr: "Nairobi", de: "Nairobi", es: "Nairobi", it: "Nairobi", pt: "Nairóbi", ru: "Найроби", uk: "Найробі", ar: "نيروبي", fa: "نایروبی", lt: "Nairobis", is: "Naíróbí" },
  { en: "Addis Ababa", fr: "Addis-Abeba", de: "Addis Abeba", es: "Adís Abeba", it: "Addis Abeba", pt: "Adis Abeba", ru: "Аддис-Абеба", uk: "Аддис-Абеба", el: "Αντίς Αμπέμπα", tr: "Addis Ababa", ar: "أديس أبابا", fa: "آدیس آبابا", hu: "Addisz-Abeba", lv: "Adisabeba" },
  { en: "Dakar", fr: "Dakar", de: "Dakar", es: "Dakar", it: "Dakar", pt: "Dacar", ru: "Дакар", uk: "Дакар", ar: "داكار", fa: "داکار", lt: "Dakaras", lv: "Dakara" },
  { en: "Accra", fr: "Accra", de: "Accra", es: "Acra", it: "Accra", pt: "Acra", ru: "Аккра", uk: "Аккра", ar: "أكرا", cs: "Akkra", sk: "Akkra", sl: "Akra", lt: "Akra", lv: "Akra", is: "Akkra", tr: "Akra" },
  { en: "Cape Town", fr: "Le Cap", de: "Kapstadt", es: "Ciudad del Cabo", it: "Città del Capo", pt: "Cidade do Cabo", ru: "Кейптаун", uk: "Кейптаун", el: "Κέιπ Τάουν", tr: "Cape Town", ar: "كيب تاون", fa: "کیپ‌تاون", cs: "Kapské Město", sk: "Kapské Mesto", hu: "Fokváros", hr: "Cape Town", lt: "Keiptaunas", lv: "Keiptauna", et: "Kaplinn", fi: "Kapkaupunki", sv: "Kapstaden", is: "Höfðaborg", ca: "Ciutat del Cap" },
  { en: "Johannesburg", fr: "Johannesbourg", de: "Johannesburg", es: "Johannesburgo", it: "Johannesburg", pt: "Joanesburgo", ru: "Йоханнесбург", uk: "Йоганнесбург", ar: "جوهانسبرغ", fa: "ژوهانسبورگ", lt: "Johanesburgas", lv: "Johannesburga", is: "Jóhannesarborg" },

  /* ---- Oceania ---- */
  { en: "Sydney", fr: "Sydney", de: "Sydney", es: "Sídney", it: "Sydney", pt: "Sydney", nl: "Sydney", ru: "Сидней", uk: "Сідней", el: "Σίδνεϊ", tr: "Sidney", ar: "سيدني", fa: "سیدنی", lt: "Sidnėjus", lv: "Sidneja" },
  { en: "Melbourne", fr: "Melbourne", de: "Melbourne", es: "Melbourne", it: "Melbourne", ru: "Мельбурн", uk: "Мельбурн", el: "Μελβούρνη", ar: "ملبورن", fa: "ملبورن", lt: "Melburnas", lv: "Melburna" },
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
  { en: "As Saţwah", ar: "السطوة", fa: "سطوه" },
  { en: "Al Bada'a", ar: "البدع", fa: "البدع" },
  { en: "Umm Suqaym", ar: "أم سقيم", fa: "ام‌سقیم" },
  { en: "Umm Al Sheif", ar: "أم الشيف", fa: "ام‌الشیف" },
  { en: "Al Safouh", ar: "الصفوح", fa: "صفوح" },
  { en: "International City", ar: "المدينة العالمية", fa: "شهر بین‌المللی" },
  { en: "Dubai Silicon Oasis", ar: "واحة دبي للسيليكون", fa: "واحه سیلیکون دبی" },
  { en: "Al Karama", ar: "الكرامة", fa: "کرامه" },
  { en: "Oud Metha", ar: "عود ميثاء", fa: "عود میثا" },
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

// Curated island / archipelago / country beach-destination exonyms (beach verticals):
// localize the VISIBLE name — "Crete" → de "Kreta", el "Κρήτη" — while the URL slug stays
// English. Parenthetical curated names ("Cyprus (Ayia Napa)") resolve via localizedCity's
// base-strip ("Cyprus" → "Zypern", re-appending "(Ayia Napa)"). Verified above to not collide
// with any existing CITY/LOCALITY/MENA English key; the base key is force-set so it wins.
for (const entry of DEST_EXONYMS) {
  for (const spelling of Object.values(entry)) {
    const key = spelling.toLowerCase();
    if (!CITY_LOOKUP.has(key)) CITY_LOOKUP.set(key, entry);
  }
  CITY_LOOKUP.set(entry.en.toLowerCase(), entry);
}

// CJK + Vietnamese exonyms (agent-translated, machine-first — refine via native review).
// Merged INTO the existing CITY_EXONYMS/LOCALITY entries so a city localizes to
// ja/zh/ko/vi alongside its de/fr/… forms; a name not already present gets a fresh entry.
const CJK_EXONYMS: Record<string, { ja: string; zh: string; ko: string; vi: string }> = {
  "Abu Dhabi": { ja: "アブダビ", zh: "阿布扎比", ko: "아부다비", vi: "Abu Dhabi" },
  "Accra": { ja: "アクラ", zh: "阿克拉", ko: "아크라", vi: "Accra" },
  "Addis Ababa": { ja: "アディスアベバ", zh: "亚的斯亚贝巴", ko: "아디스아바바", vi: "Addis Ababa" },
  "Aden": { ja: "アデン", zh: "亚丁", ko: "아덴", vi: "Aden" },
  "Adrar": { ja: "アドラール", zh: "阿德拉尔", ko: "아드라르", vi: "Adrar" },
  "Agadir": { ja: "アガディール", zh: "阿加迪尔", ko: "아가디르", vi: "Agadir" },
  "Ahvaz": { ja: "アフヴァーズ", zh: "阿瓦士", ko: "아바즈", vi: "Ahvaz" },
  "Ajman": { ja: "アジュマーン", zh: "阿治曼", ko: "아지만", vi: "Ajman" },
  "Al Bada'a": { ja: "アル・バダア", zh: "巴达", ko: "알바다아", vi: "Al Bada'a" },
  "Al Bahah Region": { ja: "バーハ州", zh: "巴哈省", ko: "바하주", vi: "Vùng Al Bahah" },
  "Al Hudaiba": { ja: "アル・フダイバ", zh: "胡代巴", ko: "알후다이바", vi: "Al Hudaiba" },
  "Al Jawf Region": { ja: "ジャウフ州", zh: "焦夫省", ko: "자우프주", vi: "Vùng Al Jawf" },
  "Al Karama": { ja: "アル・カラマ", zh: "卡拉马", ko: "알카라마", vi: "Al Karama" },
  "Al Safa": { ja: "アル・サファ", zh: "萨法", ko: "알사파", vi: "Al Safa" },
  "Al Safouh": { ja: "アル・サフォウ", zh: "萨福", ko: "알사푸", vi: "Al Safouh" },
  "Al Wasl": { ja: "アル・ワスル", zh: "瓦斯尔", ko: "알와슬", vi: "Al Wasl" },
  "Al-Qassim Region": { ja: "カシーム州", zh: "盖西姆省", ko: "카심주", vi: "Vùng Al-Qassim" },
  "Alborz": { ja: "アルボルズ", zh: "厄尔布尔士", ko: "알보르즈", vi: "Alborz" },
  "Aleppo": { ja: "アレッポ", zh: "阿勒颇", ko: "알레포", vi: "Aleppo" },
  "Alexandria": { ja: "アレクサンドリア", zh: "亚历山大", ko: "알렉산드리아", vi: "Alexandria" },
  "Algiers": { ja: "アルジェ", zh: "阿尔及尔", ko: "알제", vi: "Algiers" },
  "Almaty": { ja: "アルマトイ", zh: "阿拉木图", ko: "알마티", vi: "Almaty" },
  "Amman": { ja: "アンマン", zh: "安曼", ko: "암만", vi: "Amman" },
  "Amsterdam": { ja: "アムステルダム", zh: "阿姆斯特丹", ko: "암스테르담", vi: "Amsterdam" },
  "Ankara": { ja: "アンカラ", zh: "安卡拉", ko: "앙카라", vi: "Ankara" },
  "Annaba": { ja: "アンナバ", zh: "安纳巴", ko: "안나바", vi: "Annaba" },
  "Antalya": { ja: "アンタルヤ", zh: "安塔利亚", ko: "안탈리아", vi: "Antalya" },
  "Antwerp": { ja: "アントワープ", zh: "安特卫普", ko: "안트베르펜", vi: "Antwerp" },
  "Ardabil": { ja: "アルダビール", zh: "阿尔达比勒", ko: "아르다빌", vi: "Ardabil" },
  "As Saţwah": { ja: "アッ・サトワ", zh: "萨特瓦", ko: "사트와", vi: "Al Satwa" },
  "Asir Region": { ja: "アスィール州", zh: "阿西尔省", ko: "아시르주", vi: "Vùng Asir" },
  "Aswan": { ja: "アスワン", zh: "阿斯旺", ko: "아스완", vi: "Aswan" },
  "Asyut": { ja: "アシュート", zh: "艾斯尤特", ko: "아시우트", vi: "Asyut" },
  "Athens": { ja: "アテネ", zh: "雅典", ko: "아테네", vi: "Athens" },
  "Baghdad": { ja: "バグダッド", zh: "巴格达", ko: "바그다드", vi: "Baghdad" },
  "Baku": { ja: "バクー", zh: "巴库", ko: "바쿠", vi: "Baku" },
  "Bandar Abbas": { ja: "バンダレ・アッバース", zh: "阿巴斯港", ko: "반다르아바스", vi: "Bandar Abbas" },
  "Bangkok": { ja: "バンコク", zh: "曼谷", ko: "방콕", vi: "Bangkok" },
  "Barcelona": { ja: "バルセロナ", zh: "巴塞罗那", ko: "바르셀로나", vi: "Barcelona" },
  "Basel": { ja: "バーゼル", zh: "巴塞尔", ko: "바젤", vi: "Basel" },
  "Basra": { ja: "バスラ", zh: "巴士拉", ko: "바스라", vi: "Basra" },
  "Beijing": { ja: "北京", zh: "北京", ko: "베이징", vi: "Bắc Kinh" },
  "Beirut": { ja: "ベイルート", zh: "贝鲁特", ko: "베이루트", vi: "Beirut" },
  "Belgrade": { ja: "ベオグラード", zh: "贝尔格莱德", ko: "베오그라드", vi: "Belgrade" },
  "Benghazi": { ja: "ベンガジ", zh: "班加西", ko: "벵가지", vi: "Benghazi" },
  "Berlin": { ja: "ベルリン", zh: "柏林", ko: "베를린", vi: "Berlin" },
  "Bern": { ja: "ベルン", zh: "伯尔尼", ko: "베른", vi: "Bern" },
  "Bizerte": { ja: "ビゼルト", zh: "比塞大", ko: "비제르트", vi: "Bizerte" },
  "Bogotá": { ja: "ボゴタ", zh: "波哥大", ko: "보고타", vi: "Bogotá" },
  "Bologna": { ja: "ボローニャ", zh: "博洛尼亚", ko: "볼로냐", vi: "Bologna" },
  "Bordeaux": { ja: "ボルドー", zh: "波尔多", ko: "보르도", vi: "Bordeaux" },
  "Bratislava": { ja: "ブラチスラバ", zh: "布拉迪斯拉发", ko: "브라티슬라바", vi: "Bratislava" },
  "Brussels": { ja: "ブリュッセル", zh: "布鲁塞尔", ko: "브뤼셀", vi: "Brussels" },
  "Bucharest": { ja: "ブカレスト", zh: "布加勒斯特", ko: "부쿠레슈티", vi: "Bucharest" },
  "Budapest": { ja: "ブダペスト", zh: "布达佩斯", ko: "부다페스트", vi: "Budapest" },
  "Buenos Aires": { ja: "ブエノスアイレス", zh: "布宜诺斯艾利斯", ko: "부에노스아이레스", vi: "Buenos Aires" },
  "Bushehr": { ja: "ブーシェフル", zh: "布什尔", ko: "부셰흐르", vi: "Bushehr" },
  "Business Bay": { ja: "ビジネス・ベイ", zh: "商业湾", ko: "비즈니스 베이", vi: "Business Bay" },
  "Cairo": { ja: "カイロ", zh: "开罗", ko: "카이로", vi: "Cairo" },
  "Cape Town": { ja: "ケープタウン", zh: "开普敦", ko: "케이프타운", vi: "Cape Town" },
  "Casablanca": { ja: "カサブランカ", zh: "卡萨布兰卡", ko: "카사블랑카", vi: "Casablanca" },
  "Chaharmahal and Bakhtiari": { ja: "チャハール＝マハール・バフティヤーリー", zh: "恰哈马哈勒-巴赫蒂亚里", ko: "차하르마할바흐티아리", vi: "Chaharmahal và Bakhtiari" },
  "Chicago": { ja: "シカゴ", zh: "芝加哥", ko: "시카고", vi: "Chicago" },
  "Cologne": { ja: "ケルン", zh: "科隆", ko: "쾰른", vi: "Cologne" },
  "Constantine": { ja: "コンスタンティーヌ", zh: "君士坦丁", ko: "콩스탕틴", vi: "Constantine" },
  "Copenhagen": { ja: "コペンハーゲン", zh: "哥本哈根", ko: "코펜하겐", vi: "Copenhagen" },
  "Cracow": { ja: "クラクフ", zh: "克拉科夫", ko: "크라쿠프", vi: "Kraków" },
  "Dakar": { ja: "ダカール", zh: "达喀尔", ko: "다카르", vi: "Dakar" },
  "Dakhla": { ja: "ダフラ", zh: "达赫拉", ko: "다클라", vi: "Dakhla" },
  "Damascus": { ja: "ダマスカス", zh: "大马士革", ko: "다마스쿠스", vi: "Damascus" },
  "Dammam": { ja: "ダンマーム", zh: "达曼", ko: "담맘", vi: "Dammam" },
  "Djerba": { ja: "ジェルバ", zh: "杰尔巴", ko: "제르바", vi: "Djerba" },
  "Doha": { ja: "ドーハ", zh: "多哈", ko: "도하", vi: "Doha" },
  "Douz": { ja: "ドゥーズ", zh: "杜兹", ko: "두즈", vi: "Douz" },
  "Downtown Dubai": { ja: "ダウンタウン・ドバイ", zh: "迪拜市中心", ko: "다운타운 두바이", vi: "Downtown Dubai" },
  "Dresden": { ja: "ドレスデン", zh: "德累斯顿", ko: "드레스덴", vi: "Dresden" },
  "Dubai": { ja: "ドバイ", zh: "迪拜", ko: "두바이", vi: "Dubai" },
  "Dubai International Financial Centre": { ja: "ドバイ国際金融センター", zh: "迪拜国际金融中心", ko: "두바이 국제금융센터", vi: "Trung tâm Tài chính Quốc tế Dubai" },
  "Dubai Silicon Oasis": { ja: "ドバイ・シリコン・オアシス", zh: "迪拜硅绿洲", ko: "두바이 실리콘 오아시스", vi: "Dubai Silicon Oasis" },
  "Dublin": { ja: "ダブリン", zh: "都柏林", ko: "더블린", vi: "Dublin" },
  "East Azerbaijan": { ja: "東アーザルバーイジャーン", zh: "东阿塞拜疆", ko: "동아제르바이잔", vi: "Đông Azerbaijan" },
  "Eastern Province": { ja: "東部州", zh: "东部省", ko: "동부주", vi: "Tỉnh Đông" },
  "Edinburgh": { ja: "エディンバラ", zh: "爱丁堡", ko: "에든버러", vi: "Edinburgh" },
  "Fars": { ja: "ファールス", zh: "法尔斯", ko: "파르스", vi: "Fars" },
  "Fez": { ja: "フェズ", zh: "非斯", ko: "페스", vi: "Fez" },
  "Florence": { ja: "フィレンツェ", zh: "佛罗伦萨", ko: "피렌체", vi: "Firenze" },
  "Frankfurt": { ja: "フランクフルト", zh: "法兰克福", ko: "프랑크푸르트", vi: "Frankfurt" },
  "Fujairah": { ja: "フジャイラ", zh: "富查伊拉", ko: "푸자이라", vi: "Fujairah" },
  "Gabès": { ja: "ガベス", zh: "加贝斯", ko: "가베스", vi: "Gabès" },
  "Geneva": { ja: "ジュネーブ", zh: "日内瓦", ko: "제네바", vi: "Geneva" },
  "Genoa": { ja: "ジェノヴァ", zh: "热那亚", ko: "제노바", vi: "Genova" },
  "Ghardaïa": { ja: "ガルダイア", zh: "盖尔达耶", ko: "가르다이아", vi: "Ghardaïa" },
  "Gilan": { ja: "ギーラーン", zh: "吉兰", ko: "길란", vi: "Gilan" },
  "Giza": { ja: "ギザ", zh: "吉萨", ko: "기자", vi: "Giza" },
  "Golestan": { ja: "ゴレスターン", zh: "戈勒斯坦", ko: "골레스탄", vi: "Golestan" },
  "Gothenburg": { ja: "ヨーテボリ", zh: "哥德堡", ko: "예테보리", vi: "Gothenburg" },
  "Hail Region": { ja: "ハーイル州", zh: "哈伊勒省", ko: "하일주", vi: "Vùng Hail" },
  "Hamadan": { ja: "ハマダーン", zh: "哈马丹", ko: "하마단", vi: "Hamadan" },
  "Hamburg": { ja: "ハンブルク", zh: "汉堡", ko: "함부르크", vi: "Hamburg" },
  "Havana": { ja: "ハバナ", zh: "哈瓦那", ko: "아바나", vi: "Havana" },
  "Helsinki": { ja: "ヘルシンキ", zh: "赫尔辛基", ko: "헬싱키", vi: "Helsinki" },
  "Hong Kong": { ja: "香港", zh: "香港", ko: "홍콩", vi: "Hồng Kông" },
  "Hormozgan": { ja: "ホルモズガーン", zh: "霍尔木兹甘", ko: "호르모즈간", vi: "Hormozgan" },
  "Hurghada": { ja: "フルガダ", zh: "赫尔格达", ko: "후르가다", vi: "Hurghada" },
  "Ilam": { ja: "イーラーム", zh: "伊拉姆", ko: "일람", vi: "Ilam" },
  "International City": { ja: "インターナショナル・シティ", zh: "国际城", ko: "인터내셔널 시티", vi: "International City" },
  "Isfahan": { ja: "イスファハーン", zh: "伊斯法罕", ko: "이스파한", vi: "Isfahan" },
  "Islamabad": { ja: "イスラマバード", zh: "伊斯兰堡", ko: "이슬라마바드", vi: "Islamabad" },
  "Istanbul": { ja: "イスタンブール", zh: "伊斯坦布尔", ko: "이스탄불", vi: "Istanbul" },
  "Izmir": { ja: "イズミル", zh: "伊兹密尔", ko: "이즈미르", vi: "Izmir" },
  "Jakarta": { ja: "ジャカルタ", zh: "雅加达", ko: "자카르타", vi: "Jakarta" },
  "Jazan Region": { ja: "ジャーザーン州", zh: "吉赞省", ko: "자잔주", vi: "Vùng Jazan" },
  "Jeddah": { ja: "ジッダ", zh: "吉达", ko: "제다", vi: "Jeddah" },
  "Jerusalem": { ja: "エルサレム", zh: "耶路撒冷", ko: "예루살렘", vi: "Jerusalem" },
  "Johannesburg": { ja: "ヨハネスブルグ", zh: "约翰内斯堡", ko: "요하네스버그", vi: "Johannesburg" },
  "Jumayrā": { ja: "ジュメイラ", zh: "朱美拉", ko: "주메이라", vi: "Jumeirah" },
  "Kabul": { ja: "カブール", zh: "喀布尔", ko: "카불", vi: "Kabul" },
  "Kairouan": { ja: "カイルアン", zh: "凯鲁万", ko: "카이로우안", vi: "Kairouan" },
  "Karachi": { ja: "カラチ", zh: "卡拉奇", ko: "카라치", vi: "Karachi" },
  "Kerman": { ja: "ケルマーン", zh: "克尔曼", ko: "케르만", vi: "Kerman" },
  "Kermanshah": { ja: "ケルマーンシャー", zh: "克尔曼沙汗", ko: "케르만샤", vi: "Kermanshah" },
  "Khartoum": { ja: "ハルツーム", zh: "喀土穆", ko: "하르툼", vi: "Khartoum" },
  "Khuzestan": { ja: "フーゼスターン", zh: "胡齐斯坦", ko: "후제스탄", vi: "Khuzestan" },
  "Kohgiluyeh and Boyer-Ahmad": { ja: "コフギールーイェ・ボイェル＝アフマド", zh: "科吉卢耶-博韦艾哈迈德", ko: "코길루예보예르아흐마드", vi: "Kohgiluyeh và Boyer-Ahmad" },
  "Kolkata": { ja: "コルカタ", zh: "加尔各答", ko: "콜카타", vi: "Kolkata" },
  "Kurdistan": { ja: "コルデスターン", zh: "库尔德斯坦", ko: "쿠르디스탄", vi: "Kurdistan" },
  "Kuwait City": { ja: "クウェート市", zh: "科威特城", ko: "쿠웨이트시티", vi: "Thành phố Kuwait" },
  "Kyiv": { ja: "キーウ", zh: "基辅", ko: "키이우", vi: "Kiev" },
  "Kyoto": { ja: "京都", zh: "京都", ko: "교토", vi: "Kyoto" },
  "Lagos": { ja: "ラゴス", zh: "拉各斯", ko: "라고스", vi: "Lagos" },
  "Lahore": { ja: "ラホール", zh: "拉合尔", ko: "라호르", vi: "Lahore" },
  "Laâyoune": { ja: "ラーユーン", zh: "阿尤恩", ko: "라윤", vi: "Laâyoune" },
  "Lima": { ja: "リマ", zh: "利马", ko: "리마", vi: "Lima" },
  "Lisbon": { ja: "リスボン", zh: "里斯本", ko: "리스본", vi: "Lisbon" },
  "Ljubljana": { ja: "リュブリャナ", zh: "卢布尔雅那", ko: "류블랴나", vi: "Ljubljana" },
  "London": { ja: "ロンドン", zh: "伦敦", ko: "런던", vi: "Luân Đôn" },
  "Lorestan": { ja: "ロレスターン", zh: "洛雷斯坦", ko: "로레스탄", vi: "Lorestan" },
  "Los Angeles": { ja: "ロサンゼルス", zh: "洛杉矶", ko: "로스앤젤레스", vi: "Los Angeles" },
  "Luxor": { ja: "ルクソール", zh: "卢克索", ko: "룩소르", vi: "Luxor" },
  "Lyon": { ja: "リヨン", zh: "里昂", ko: "리옹", vi: "Lyon" },
  "Madrid": { ja: "マドリード", zh: "马德里", ko: "마드리드", vi: "Madrid" },
  "Makkah Region": { ja: "マッカ州", zh: "麦加省", ko: "메카주", vi: "Vùng Makkah" },
  "Manama": { ja: "マナーマ", zh: "麦纳麦", ko: "마나마", vi: "Manama" },
  "Manila": { ja: "マニラ", zh: "马尼拉", ko: "마닐라", vi: "Manila" },
  "Markazi": { ja: "マルキャズィー", zh: "中央省", ko: "마르카지", vi: "Markazi" },
  "Marrakesh": { ja: "マラケシュ", zh: "马拉喀什", ko: "마라케시", vi: "Marrakesh" },
  "Marseille": { ja: "マルセイユ", zh: "马赛", ko: "마르세유", vi: "Marseille" },
  "Mashhad": { ja: "マシュハド", zh: "马什哈德", ko: "마슈하드", vi: "Mashhad" },
  "Mazandaran": { ja: "マーザンダラーン", zh: "马赞德兰", ko: "마잔다란", vi: "Mazandaran" },
  "Mecca": { ja: "メッカ", zh: "麦加", ko: "메카", vi: "Mecca" },
  "Medina": { ja: "メディナ", zh: "麦地那", ko: "메디나", vi: "Medina" },
  "Medina Region": { ja: "マディーナ州", zh: "麦地那省", ko: "메디나주", vi: "Vùng Medina" },
  "Meknes": { ja: "メクネス", zh: "梅克内斯", ko: "메크네스", vi: "Meknes" },
  "Melbourne": { ja: "メルボルン", zh: "墨尔本", ko: "멜버른", vi: "Melbourne" },
  "Mexico City": { ja: "メキシコシティ", zh: "墨西哥城", ko: "멕시코시티", vi: "Mexico City" },
  "Milan": { ja: "ミラノ", zh: "米兰", ko: "밀라노", vi: "Milano" },
  "Misrata": { ja: "ミスラタ", zh: "米苏拉塔", ko: "미스라타", vi: "Misrata" },
  "Moscow": { ja: "モスクワ", zh: "莫斯科", ko: "모스크바", vi: "Moskva" },
  "Mosul": { ja: "モスル", zh: "摩苏尔", ko: "모술", vi: "Mosul" },
  "Mumbai": { ja: "ムンバイ", zh: "孟买", ko: "뭄바이", vi: "Mumbai" },
  "Munich": { ja: "ミュンヘン", zh: "慕尼黑", ko: "뮌헨", vi: "Munich" },
  "Muscat": { ja: "マスカット", zh: "马斯喀特", ko: "무스카트", vi: "Muscat" },
  "Nairobi": { ja: "ナイロビ", zh: "内罗毕", ko: "나이로비", vi: "Nairobi" },
  "Najran Region": { ja: "ナジュラーン州", zh: "奈季兰省", ko: "나지란주", vi: "Vùng Najran" },
  "Naples": { ja: "ナポリ", zh: "那不勒斯", ko: "나폴리", vi: "Naples" },
  "New Delhi": { ja: "ニューデリー", zh: "新德里", ko: "뉴델리", vi: "New Delhi" },
  "New York": { ja: "ニューヨーク", zh: "纽约", ko: "뉴욕", vi: "New York" },
  "Nice": { ja: "ニース", zh: "尼斯", ko: "니스", vi: "Nice" },
  "North Khorasan": { ja: "北ホラーサーン", zh: "北霍拉桑", ko: "북호라산", vi: "Bắc Khorasan" },
  "Northern Borders Region": { ja: "北部国境州", zh: "北部边疆省", ko: "북부 국경주", vi: "Vùng Biên giới phía Bắc" },
  "Nouakchott": { ja: "ヌアクショット", zh: "努瓦克肖特", ko: "누악쇼트", vi: "Nouakchott" },
  "Nuremberg": { ja: "ニュルンベルク", zh: "纽伦堡", ko: "뉘른베르크", vi: "Nuremberg" },
  "Oran": { ja: "オラン", zh: "奥兰", ko: "오랑", vi: "Oran" },
  "Osaka": { ja: "大阪", zh: "大阪", ko: "오사카", vi: "Osaka" },
  "Oslo": { ja: "オスロ", zh: "奥斯陆", ko: "오슬로", vi: "Oslo" },
  "Ouargla": { ja: "ワルグラ", zh: "瓦尔格拉", ko: "와르글라", vi: "Ouargla" },
  "Ouarzazate": { ja: "ワルザザート", zh: "瓦尔扎扎特", ko: "와르자자트", vi: "Ouarzazate" },
  "Oud Metha": { ja: "ウード・メサ", zh: "乌德梅萨", ko: "우드 메타", vi: "Oud Metha" },
  "Paris": { ja: "パリ", zh: "巴黎", ko: "파리", vi: "Paris" },
  "Port Said": { ja: "ポートサイド", zh: "塞得港", ko: "포트사이드", vi: "Port Said" },
  "Port Sudan": { ja: "ポートスーダン", zh: "苏丹港", ko: "포트수단", vi: "Port Sudan" },
  "Prague": { ja: "プラハ", zh: "布拉格", ko: "프라하", vi: "Praha" },
  "Qazvin": { ja: "ガズヴィーン", zh: "加兹温", ko: "카즈빈", vi: "Qazvin" },
  "Qom": { ja: "ゴム", zh: "库姆", ko: "곰", vi: "Qom" },
  "Rabat": { ja: "ラバト", zh: "拉巴特", ko: "라바트", vi: "Rabat" },
  "Ras Al Khaimah": { ja: "ラアス・アル＝ハイマ", zh: "哈伊马角", ko: "라스알카이마", vi: "Ras Al Khaimah" },
  "Ras al-Khaimah": { ja: "ラアス・アル＝ハイマ", zh: "哈伊马角", ko: "라스알카이마", vi: "Ras al-Khaimah" },
  "Razavi Khorasan": { ja: "ラザヴィー・ホラーサーン", zh: "拉扎维霍拉桑", ko: "라자비호라산", vi: "Razavi Khorasan" },
  "Reykjavik": { ja: "レイキャヴィーク", zh: "雷克雅未克", ko: "레이캬비크", vi: "Reykjavik" },
  "Riga": { ja: "リガ", zh: "里加", ko: "리가", vi: "Riga" },
  "Rio de Janeiro": { ja: "リオデジャネイロ", zh: "里约热内卢", ko: "리우데자네이루", vi: "Rio de Janeiro" },
  "Riyadh": { ja: "リヤド", zh: "利雅得", ko: "리야드", vi: "Riyadh" },
  "Riyadh Region": { ja: "リヤド州", zh: "利雅得省", ko: "리야드주", vi: "Vùng Riyadh" },
  "Rome": { ja: "ローマ", zh: "罗马", ko: "로마", vi: "Roma" },
  "Saint Petersburg": { ja: "サンクトペテルブルク", zh: "圣彼得堡", ko: "상트페테르부르크", vi: "Saint Petersburg" },
  "San Francisco": { ja: "サンフランシスコ", zh: "旧金山", ko: "샌프란시스코", vi: "San Francisco" },
  "Sanaa": { ja: "サナア", zh: "萨那", ko: "사나", vi: "Sanaa" },
  "Santiago": { ja: "サンティアゴ", zh: "圣地亚哥", ko: "산티아고", vi: "Santiago" },
  "Semnan": { ja: "セムナーン", zh: "塞姆南", ko: "셈난", vi: "Semnan" },
  "Seoul": { ja: "ソウル", zh: "首尔", ko: "서울", vi: "Seoul" },
  "Seville": { ja: "セビリア", zh: "塞维利亚", ko: "세비야", vi: "Seville" },
  "Sfax": { ja: "スファックス", zh: "斯法克斯", ko: "스팍스", vi: "Sfax" },
  "Shanghai": { ja: "上海", zh: "上海", ko: "상하이", vi: "Thượng Hải" },
  "Sharjah": { ja: "シャールジャ", zh: "沙迦", ko: "샤르자", vi: "Sharjah" },
  "Shiraz": { ja: "シーラーズ", zh: "设拉子", ko: "시라즈", vi: "Shiraz" },
  "Singapore": { ja: "シンガポール", zh: "新加坡", ko: "싱가포르", vi: "Singapore" },
  "Sistan and Baluchestan": { ja: "スィースターン・バルーチェスターン", zh: "锡斯坦-俾路支斯坦", ko: "시스탄바루체스탄", vi: "Sistan và Baluchestan" },
  "Sofia": { ja: "ソフィア", zh: "索菲亚", ko: "소피아", vi: "Sofia" },
  "Sousse": { ja: "スース", zh: "苏塞", ko: "수스", vi: "Sousse" },
  "South Khorasan": { ja: "南ホラーサーン", zh: "南霍拉桑", ko: "남호라산", vi: "Nam Khorasan" },
  "Stockholm": { ja: "ストックホルム", zh: "斯德哥尔摩", ko: "스톡홀름", vi: "Stockholm" },
  "Strasbourg": { ja: "ストラスブール", zh: "斯特拉斯堡", ko: "스트라스부르", vi: "Strasbourg" },
  "Stuttgart": { ja: "シュトゥットガルト", zh: "斯图加特", ko: "슈투트가르트", vi: "Stuttgart" },
  "Sydney": { ja: "シドニー", zh: "悉尼", ko: "시드니", vi: "Sydney" },
  "São Paulo": { ja: "サンパウロ", zh: "圣保罗", ko: "상파울루", vi: "São Paulo" },
  "Tabriz": { ja: "タブリーズ", zh: "大不里士", ko: "타브리즈", vi: "Tabriz" },
  "Tabuk Region": { ja: "タブーク州", zh: "塔布克省", ko: "타부크주", vi: "Vùng Tabuk" },
  "Tallinn": { ja: "タリン", zh: "塔林", ko: "탈린", vi: "Tallinn" },
  "Tamanrasset": { ja: "タマンラセット", zh: "塔曼拉塞特", ko: "타만라세트", vi: "Tamanrasset" },
  "Tangier": { ja: "タンジール", zh: "丹吉尔", ko: "탕헤르", vi: "Tangier" },
  "Tashkent": { ja: "タシュケント", zh: "塔什干", ko: "타슈켄트", vi: "Tashkent" },
  "Tataouine": { ja: "タタウィーン", zh: "泰塔温", ko: "타타윈", vi: "Tataouine" },
  "Tbilisi": { ja: "トビリシ", zh: "第比利斯", ko: "트빌리시", vi: "Tbilisi" },
  "Tehran": { ja: "テヘラン", zh: "德黑兰", ko: "테헤란", vi: "Tehran" },
  "The Hague": { ja: "ハーグ", zh: "海牙", ko: "헤이그", vi: "The Hague" },
  "Thessaloniki": { ja: "テッサロニキ", zh: "塞萨洛尼基", ko: "테살로니키", vi: "Thessaloniki" },
  "Tokyo": { ja: "東京", zh: "东京", ko: "도쿄", vi: "Tokyo" },
  "Toronto": { ja: "トロント", zh: "多伦多", ko: "토론토", vi: "Toronto" },
  "Tozeur": { ja: "トズール", zh: "托泽尔", ko: "토죄르", vi: "Tozeur" },
  "Tripoli": { ja: "トリポリ", zh: "的黎波里", ko: "트리폴리", vi: "Tripoli" },
  "Tunis": { ja: "チュニス", zh: "突尼斯", ko: "튀니스", vi: "Tunis" },
  "Turin": { ja: "トリノ", zh: "都灵", ko: "토리노", vi: "Turin" },
  "Umm Al Sheif": { ja: "ウンム・アル・シェイフ", zh: "乌姆谢夫", ko: "움 알 셰이프", vi: "Umm Al Sheif" },
  "Umm Suqaym": { ja: "ウンム・スカイム", zh: "乌姆苏盖姆", ko: "움수카임", vi: "Umm Suqaym" },
  "Umm al-Quwain": { ja: "ウンム・アル＝カイワイン", zh: "乌姆盖万", ko: "움알카이와인", vi: "Umm al-Quwain" },
  "Venice": { ja: "ヴェネツィア", zh: "威尼斯", ko: "베네치아", vi: "Venice" },
  "Vienna": { ja: "ウィーン", zh: "维也纳", ko: "빈", vi: "Vienna" },
  "Vilnius": { ja: "ヴィリニュス", zh: "维尔纽斯", ko: "빌뉴스", vi: "Vilnius" },
  "Warsaw": { ja: "ワルシャワ", zh: "华沙", ko: "바르샤바", vi: "Warszawa" },
  "Washington": { ja: "ワシントン", zh: "华盛顿", ko: "워싱턴", vi: "Washington" },
  "West Azerbaijan": { ja: "西アーザルバーイジャーン", zh: "西阿塞拜疆", ko: "서아제르바이잔", vi: "Tây Azerbaijan" },
  "Yazd": { ja: "ヤズド", zh: "亚兹德", ko: "야즈드", vi: "Yazd" },
  "Yerevan": { ja: "エレバン", zh: "埃里温", ko: "예레반", vi: "Yerevan" },
  "Za'abeel": { ja: "ザービール", zh: "扎比尔", ko: "자비일", vi: "Za'abeel" },
  "Zagreb": { ja: "ザグレブ", zh: "萨格勒布", ko: "자그레브", vi: "Zagreb" },
  "Zanjan": { ja: "ザンジャーン", zh: "赞詹", ko: "잔잔", vi: "Zanjan" },
  "Zurich": { ja: "チューリッヒ", zh: "苏黎世", ko: "취리히", vi: "Zürich" },
};
/** Register every spelling of `entry` that is not already claimed, first-wins.
 *
 *  Merging names onto an EXISTING entry (Object.assign / entry.ar = …) used to stop there, so a
 *  spelling added by a later table was reachable as OUTPUT but never as INPUT: "Tokyo" localized
 *  to "東京", yet looking "東京" up found nothing, because Tokyo already existed in CITY_EXONYMS
 *  and so took the merge branch. That silently held for every city present in the base table —
 *  i.e. exactly the well-known ones — and it is what made the reverse lookup (and therefore the
 *  Japanese/Chinese/Korean place search) come up empty. */
function registerSpellings(entry: Names): void {
  for (const spelling of Object.values(entry)) {
    const key = spelling.toLowerCase();
    if (!CITY_LOOKUP.has(key)) CITY_LOOKUP.set(key, entry);
  }
}

// ── EIN `en`, DAS NUR DER SCHLUESSEL IST, IST KEIN NAME ────────────────────────────────────────
//
// Die drei FUELLENDEN Einsprachen-Tabellen (MENA, GREEK, RUSSIAN) legen fuer einen Ort, den die
// Welttabellen nicht kennen, eine NEUE Zeile an — und deren `en` ist nicht ein englischer
// Ortsname, sondern die lateinische Umschrift, mit der die Kampagne ihre Zeile adressiert:
// `{ en: "Mar’ino", ru: "Марьино" }`, `{ en: "Al Ḩudaydah", ar: "…" }`. Fuer `ru` bzw. `ar` ist
// das richtig; fuer die anderen 32 Sprachen hat die Zeile NICHTS, und `localizedCity` fiel dann
// auf `entry.en` zurueck — also auf den Schluessel. Gemessen 10.10.2026: RUSSIAN 90 Zeilen,
// MENA 629, GREEK 0 (die griechische Kampagne hat ihre Zeilen per `EXONYM_CC` auf GR/CY
// festgenagelt und ist dadurch nie hineingelaufen).
//
// UND DIESES `en` IST TROTZDEM EINE ANTWORT — ein Umweg, den diese Sitzung erst gebaut und dann
// zurueckgenommen hat, weil die Vollprobe ihn widerlegte. Der naheliegende Schluss war, das `en`
// einer Kampagnenzeile gar nicht mehr auszugeben („ein Schluessel ist keine Uebersetzung").
// Dagegen stand `place-greek-exonyms.test.ts > macht den griechischen Namen rueckwaerts
// auffindbar`:
//
//     localizedCity("Πάτρα", "en", "GR")  ->  "Pátra"
//
// Das ist kein Leck, sondern eine ZUSAGE: `registerSpellings` traegt jede Schreibung als EINGANG
// ein, damit die Suche eine Stadt unter ihrem einheimischen Namen findet und die lateinische Form
// zurueckbekommt. Fuer einen griechischen oder russischen Ort IST die Umschrift die englische
// Antwort. Die Unterdrueckung nahm genau das weg — ein Fix, der zehn Anker richtet und vier
// bricht.
//
// Was WIRKLICH falsch war, ist also nicht der Rueckfall, sondern allein der unscharfe Treffer,
// der ihn aus einem anderen Land heraus erreichbar machte. Darum bleibt `entry.en` unveraendert
// in der Antwort, und die einzige Schranke sitzt auf der Faltung (siehe
// `faltungVerlaesstDasSprachgebiet` unten). Diese Map traegt deshalb nur noch eines: die SPRACHE,
// deren Kampagne diesen Schluessel gesetzt hat.
const KEY_ONLY_EN = new Map<Names, string>();

/** Zeile anlegen UND die Sprache der Kampagne vermerken, der ihr Schluessel gehoert. */
function registerKeyOnly(entry: Names, kampagnenSprache: string): void {
  KEY_ONLY_EN.set(entry, kampagnenSprache);
  registerSpellings(entry);
}

for (const [en, n] of Object.entries(CJK_EXONYMS)) {
  const entry = CITY_LOOKUP.get(en.toLowerCase());
  if (entry) {
    Object.assign(entry, n);
    registerSpellings(entry);
  } else {
    registerSpellings({ en, ...n });
  }
}

// MENA cities/towns (agent-translated Arabic; Persian too for Iran) — makes the
// /travel "Nearby" pool + search render every Arab/Iranian town natively for ar/fa,
// not just the ~250 curated capitals. Merged like CJK, but WITHOUT clobbering a
// hand-curated ar/fa already on an existing entry (those were natively reviewed).
for (const [en, n] of Object.entries(MENA_EXONYMS)) {
  const entry = CITY_LOOKUP.get(en.toLowerCase());
  if (entry) {
    if (!entry.ar) entry.ar = n.ar;
    if (n.fa && !entry.fa) entry.fa = n.fa;
    registerSpellings(entry);
  } else {
    // `en` ist hier die Umschrift, mit der diese Tabelle adressiert wird, kein englischer Name.
    registerKeyOnly(n.fa ? { en, ar: n.ar, fa: n.fa } : { en, ar: n.ar }, "ar");
  }
}

// The world's largest cities in the nine SEO languages that render in a NON-LATIN script
// (zh/ja/ko/ar/fa/el/ru/uk/bg). Since v1.21.33-37 the breadcrumb JSON-LD, WebPage.name and the
// visible headings all resolve through localizedCity(), so a city missing from the tables above
// printed its LATIN name inside otherwise fully localized copy on ~15 vertical pages per language
// ("天气预报 › Chengdu › 花粉"). scripts/audit-city-exonyms.mjs found that gap on 473 of the top 600
// places — and bg on 596 of 600, because the base table was filled EU-first and never got a
// Bulgarian column at all. Merged LAST and FILL-ONLY: every spelling the curated tables or a
// native review already set wins, so this can only ever fill a hole.
for (const entry of MAJOR_EXONYMS) {
  const existing = CITY_LOOKUP.get(entry.en.toLowerCase());
  if (existing) {
    for (const [lang, name] of Object.entries(entry)) if (!existing[lang]) existing[lang] = name;
    registerSpellings(existing);
  } else {
    registerSpellings({ ...entry });
  }
}

// Greece's own towns in Greek. The audit above walked the world's top 600 places, so it never
// reached them: Πάτρα is the 3rd city of Greece and roughly the 1500th of the world. Re-run over
// the 200 Greek rows of outlook-cities on 06.10.2026, localizedCity(name, "el", "GR") returned
// the LATIN spelling for 195 of them — /el/weather/greece/patra printed "Pátra" in its <title>,
// its H1 and its breadcrumb JSON-LD, so the one string a Greek searcher actually types was on
// the page nowhere. Same merge as MENA above and for the same shape of table (one language's
// column over one country's places), FILL-ONLY so a curated or natively reviewed spelling wins:
// Αθήνα, Θεσσαλονίκη, Ρόδος, Κέρκυρα and Μύκονος already had theirs and keep them.
//
// ONLY `el` is written. The other 33 languages see byte-identical output, which is the whole
// brief of the Greek campaign — see place-greek-exonyms.ts.
for (const [en, n] of Object.entries(GREEK_EXONYMS)) {
  const entry = CITY_LOOKUP.get(en.toLowerCase());
  if (entry) {
    if (!entry.el) entry.el = n.el;
    registerSpellings(entry);
  } else {
    registerKeyOnly({ en, el: n.el }, "el");
  }
}

// Russlands eigene Städte auf Russisch. Derselbe Fall wie Griechenland darüber, nur größer: am
// 09.10.2026 wurden alle 813 russischen Slugs der Sitemap live gelesen, und 767 von ihnen
// druckten ihren Ortsnamen LATEINISCH mitten in russischem Text — „Revda (Свердловская
// область): погода сегодня" im Titel, „Abakan" im H1 und im Breadcrumb-JSON-LD. Der String, den
// ein russischer Suchender abgleicht, stand auf diesen Seiten nirgends. Gleicher Einhang wie
// GREEK_EXONYMS und für dieselbe Form von Tabelle (eine Sprachspalte über die Orte eines
// Landes), FÜLLEND, damit eine kuratierte oder abgenommene Schreibung gewinnt: Москва,
// Санкт-Петербург, Казань, Новосибирск und 42 weitere haben ihre schon und behalten sie.
//
// Nur `ru` wird geschrieben; die anderen 33 Sprachen sehen byteidentische Ausgabe.
//
// UND HIER WIRD NICHTS FESTGENAGELT — kein `EXONYM_CC`-Eintrag, anders als bei der japanischen
// und der griechischen Schicht. `ru` führt in lang-country.ts RU, BY, KZ und KG; ein
// gleichnamiger Ort in Belarus, Kasachstan oder Kirgistan SOLL seinen russischen Namen tragen.
// Dazu ist die russische Form hier keine Übersetzung, sondern die kyrillische Schreibung
// desselben Wortes, also auch für einen gleichnamigen Ort anderswo richtig: gemessen tragen 11
// der 170 Namen außerhalb der russophonen Länder noch einen zweiten Ort (Armavir AM 29.700,
// Dimitrovgrad BG 38.015, Pushkino AZ 18.182, Derbent TR, Tula IT/MX, Ivanovo BG/HR …), und
// Армавир, Димитровград, Пушкино, Дербент sind dort genau das, was eine russische Seite setzen
// würde. Die Begründung steht ausführlich im Kopf von place-russian-exonyms.ts.
for (const [en, n] of Object.entries(RUSSIAN_EXONYMS)) {
  const entry = CITY_LOOKUP.get(en.toLowerCase());
  if (entry) {
    if (!entry.ru) entry.ru = n.ru;
    registerSpellings(entry);
  } else {
    registerKeyOnly({ en, ru: n.ru }, "ru");
  }
}


// Trailing locative qualifier on a full canonical name ("Frankfurt am Main",
// "Frankfurt (Oder)", "Marburg an der Lahn") — stripped to recover the base city
// so it still localizes when the dataset/geocoder returns the long form.
const LOCATIVE = /\s+(?:\(.*\)|(?:am|an der|an dem|an|ob der|im|in der|auf|bei)\s+\S.*)$/i;

// The whole qualified name, for the languages that cannot build it from base + qualifier
// (place-major-exonyms → QUALIFIED_NAME_EXONYMS). Keyed case-insensitively like CITY_LOOKUP.
const QUALIFIED = new Map(Object.entries(QUALIFIED_NAME_EXONYMS).map(([name, byLang]) => [name.toLowerCase(), byLang]));

// Transliteration-insensitive key: different data sources spell the same place with
// different diacritics / glottal marks ("Ḥadāʾiq al Qubbah" vs "Ḩadā'iq al Qubbah",
// "Béja" vs "Beja"). Fold to a bare ASCII-ish form so an exact-miss can still match a
// curated exonym regardless of which transliteration the source used.
function normKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // combining marks (macron, dot-below, cedilla, acute…)
    .replace(/[ʰ-˿‘’‛ʼ'`´]/g, "") // modifier letters + apostrophe/glottal variants
    .toLowerCase()
    .replace(/[^0-9a-zß-ɏ]+/g, " ") // non-letters/digits → space (keeps ß + Latin-ext)
    .replace(/\s+/g, " ")
    .trim();
}
// normKey(spelling) → entry, built from EVERY spelling in CITY_LOOKUP (after all
// merges), first-wins. Consulted only after an exact lookup miss, so it never
// overrides a precise match — just recovers diacritic/transliteration variants.
const CITY_NORM = new Map<string, Names>();
for (const [spelling, entry] of CITY_LOOKUP) {
  const nk = normKey(spelling);
  if (nk && !CITY_NORM.has(nk)) CITY_NORM.set(nk, entry);
}

/**
 * Reverse of {@link localizedCity}: the ENGLISH (exonym-table canonical) name for a city
 * typed in ANY of the 34 curated languages — "Roma"/"Rzym"/"Ρώμη"/"روما" → "Rome",
 * "東京" → "Tokyo", "Москва" → "Moscow", "Genève" → "Geneva".
 *
 * The geocoder upstream indexes only the local + English spellings and matches on the
 * `name` column alone, so a user typing their own language's exonym for a FOREIGN city
 * got either the wrong place ("Roma" → a commune in Romania, Rome absent) or nothing at
 * all (every non-Latin script: 東京, Москва, القاهرة, 서울, Αθήνα → 0 results). Feeding the
 * canonical English name alongside the raw query is what makes those searches resolve —
 * see lib/geo-query-alias.ts and app/api/geocode/route.ts.
 *
 * Returns undefined when the name is unknown to the table or already IS the English form,
 * so callers can skip the extra upstream lookup in the common case.
 */
export function canonicalEnglishName(name: string | undefined): string | undefined {
  const raw = (name || "").trim();
  if (!raw) return undefined;
  // Exact spelling first (the only path that can resolve a non-Latin script, since
  // normKey() strips every non-Latin character and would fold "東京" to an empty key).
  const entry = CITY_LOOKUP.get(raw.toLowerCase()) ?? CITY_NORM.get(normKey(raw));
  const en = entry?.en?.trim();
  if (!en) return undefined;
  return en.toLowerCase() === raw.toLowerCase() ? undefined : en;
}

/**
 * The country an exonym belongs to — for the 38 curated names that exist in more than one.
 *
 * The lookup is built from EVERY spelling of an entry, which is what makes "Köln" resolve to the
 * Cologne row. The same mechanism hands a same-named place somewhere else the wrong exonym, and
 * it was live on the largest page type on the site:
 *
 *   /de/weather/united-states/athens  →  "Wetter in Athen, Vereinigte Staaten"
 *   /de/weather/italy/alessandria     →  "Wetter in Alexandria, Italien"
 *
 * Athens, Georgia is not Athen. And the Alessandria case is subtler than a bad row: `it:
 * "Alessandria"` is the correct Italian name FOR ALEXANDRIA — it only turns harmful because every
 * spelling becomes a key, so the Piedmontese city of 92,000 finds the Egyptian one. Nothing here
 * is a wrong translation; the fix is to ask WHERE, not to delete a name.
 *
 * Listed only where the corpus actually holds the name in two or more countries — a name with one
 * home needs no guard, and 145 of the 183 entries have one. Caller passes no country → behaves
 * exactly as before, so no call site is forced to change.
 *
 * Dakhla is filed under MA, not the ISO EH: this project puts Western Sahara under Morocco
 * throughout (see the airport data), and a table that disagrees with its own corpus would block
 * the exonym on every page that uses it.
 */
// ── Where each exonym belongs ────────────────────────────────────────────────────────────────
//
// An exonym is a fact about ONE city. "Naples" → Neapel is right in Campania and wrong in
// Florida; nothing in the table itself can tell the two apart, so the country has to.
//
// The list covers every entry that can rename a place VISIBLY — all 178 whose name differs from
// the English one in at least one Latin-script language. That set is the whole exposure: a wrong
// hit on "Dubai" (Dubai in all 34) changes nothing on screen, while a wrong hit on "Milan"
// (Mailand, Milano, Milán, Mediolan) renames Milan, Tennessee. The 1,385 MENA rows carry Arabic
// and Persian only and none of them differ in a Latin script, so they stay out — with one
// consequence stated plainly: in ar/fa a same-named town elsewhere can still take the wrong
// Arabic spelling. That is a smaller surface and a separate job.
//
// A value may name SEVERAL countries. Two reasons, both real:
//   • Disputed or dual-coded territory — Laâyoune and Dakhla are coded EH by one source and MA
//     by another. Recording only one silently drops the exonym on the city's OWN page, which is
//     the opposite of what this guard is for. Dakhla shipped that way and this fixes it.
//   • Jerusalem (IL/PS) and Hong Kong (HK/CN) for the same mechanical reason.
const EXONYM_CC: Record<string, string> = {
  "Abu Dhabi": "AE", Accra: "GH", "Addis Ababa": "ET", Aden: "YE", Adrar: "DZ",
  Agadir: "MA", Ahvaz: "IR", Aleppo: "SY", Alexandria: "EG", Algiers: "DZ",
  Almaty: "KZ", Amman: "JO", Amsterdam: "NL", Ankara: "TR", Annaba: "DZ",
  Antalya: "TR", Antwerp: "BE", Aswan: "EG", Asyut: "EG", Athens: "GR",
  Baghdad: "IQ", Baku: "AZ", "Bandar Abbas": "IR", Bangkok: "TH", Barcelona: "ES",
  Basel: "CH", Basra: "IQ", Beijing: "CN", Beirut: "LB", Belgrade: "RS",
  Benghazi: "LY", Berlin: "DE", Bern: "CH", Bizerte: "TN", "Bogotá": "CO",
  Bologna: "IT", Bordeaux: "FR", Bratislava: "SK", Brussels: "BE", Bucharest: "RO",
  Budapest: "HU", "Buenos Aires": "AR", Cairo: "EG", "Cape Town": "ZA", Casablanca: "MA",
  Chicago: "US", Cologne: "DE", Constantine: "DZ", Copenhagen: "DK", Cracow: "PL",
  Dakar: "SN", Dakhla: "EH MA", Damascus: "SY", Dammam: "SA", Djerba: "TN",
  Doha: "QA", Dresden: "DE", Dubai: "AE", Dublin: "IE", Edinburgh: "GB",
  Fez: "MA", Florence: "IT", Frankfurt: "DE", "Gabès": "TN", Genoa: "IT",
  Geneva: "CH", "Ghardaïa": "DZ", Giza: "EG", Gothenburg: "SE", Hamburg: "DE",
  Havana: "CU", Helsinki: "FI", "Hong Kong": "HK CN", Hurghada: "EG", Isfahan: "IR",
  Islamabad: "PK", Istanbul: "TR", Izmir: "TR", Jakarta: "ID", Jeddah: "SA",
  Jerusalem: "IL PS", Johannesburg: "ZA", Kabul: "AF", Kairouan: "TN", Karachi: "PK",
  Khartoum: "SD", Kochi: "IN", Kolkata: "IN", "Kuwait City": "KW", Kyiv: "UA", Kyoto: "JP",
  "Laâyoune": "EH MA", Lagos: "NG", Lahore: "PK", Lima: "PE", Lisbon: "PT",
  Ljubljana: "SI", London: "GB", "Los Angeles": "US", Luxor: "EG", Lyon: "FR",
  Madrid: "ES", Manama: "BH", Manila: "PH", Marrakesh: "MA", Marseille: "FR",
  Mashhad: "IR", Mecca: "SA", Medina: "SA", Meknes: "MA", Melbourne: "AU",
  "Mexico City": "MX", Milan: "IT", Misrata: "LY", Moscow: "RU", Mosul: "IQ",
  Mumbai: "IN", Munich: "DE", Muscat: "OM", Nairobi: "KE", Naples: "IT",
  "New Delhi": "IN", "New York": "US", Nice: "FR", Nouakchott: "MR", Nuremberg: "DE",
  Oran: "DZ", Osaka: "JP", Oslo: "NO", Ouargla: "DZ", Paris: "FR",
  "Port Said": "EG", "Port Sudan": "SD", Prague: "CZ", Qom: "IR", Rabat: "MA",
  Reykjavik: "IS", Riga: "LV", "Rio de Janeiro": "BR", Riyadh: "SA", Rome: "IT",
  "Saint Petersburg": "RU", "San Francisco": "US", Sanaa: "YE", Santiago: "CL",
  "São Paulo": "BR", Seoul: "KR", Seville: "ES", Sfax: "TN", Shanghai: "CN",
  Shiraz: "IR", Singapore: "SG", Sofia: "BG", Sousse: "TN", Stockholm: "SE",
  Strasbourg: "FR", Stuttgart: "DE", Sydney: "AU", Tabriz: "IR", Tallinn: "EE",
  Tamanrasset: "DZ", Tangier: "MA", Tashkent: "UZ", Tbilisi: "GE", Tehran: "IR",
  "Almere Stad": "NL", "The Hague": "NL", Thessaloniki: "GR", Tokyo: "JP", Toronto: "CA", Tripoli: "LY",
  Tunis: "TN", Turin: "IT", Venice: "IT", Vienna: "AT", Vilnius: "LT",
  Warsaw: "PL", Washington: "US", Yerevan: "AM", Zagreb: "HR", Zurich: "CH",
  // Holiday destinations given an Arabic/Persian name on 15.09.2026 (place-major-exonyms), each
  // under its home — including the few MENA towns among them (Petra, Aqaba, …), so a namesake
  // elsewhere (Petra on Mallorca) keeps its own name rather than the Jordanian one.
  Bali: "ID", Mallorca: "ES", "Koh Samui": "TH", Krabi: "TH", Sicily: "IT",
  Hammamet: "TN", "Punta Cana": "DO", Malta: "MT", Maui: "US", Waikiki: "US",
  Algarve: "PT", Amalfi: "IT", Bodrum: "TR", "Sharm El Sheikh": "EG", Boracay: "PH",
  "Quebec City": "CA", "Québec": "CA", Lombok: "ID", Cappadocia: "TR", "Lake Como": "IT",
  Tuscany: "IT", Puglia: "IT", "Turks and Caicos": "TC", "Koh Phi Phi": "TH", Palawan: "PH",
  "El Nido": "PH", "Gili Islands": "ID", Oahu: "US", "Big Island": "US", "Los Cabos": "MX",
  Yellowstone: "US", Yosemite: "US", "Grand Canyon": "US", Zion: "US", Sedona: "US",
  "Napa Valley": "US", "Big Sur": "US", "Glacier National Park": "US", "Bryce Canyon": "US", Serengeti: "TZ",
  "Masai Mara": "KE", "Kruger National Park": "ZA", "Okavango Delta": "BW", Ngorongoro: "TZ", Provence: "FR",
  Andalusia: "ES", Dolomites: "IT", "Swiss Alps": "CH", "Scottish Highlands": "GB", "Lake District": "GB",
  Cornwall: "GB", Lapland: "FI", "French Riviera": "FR", Cotswolds: "GB", Patagonia: "AR",
  "Galápagos": "EC", "Machu Picchu": "PE", "Torres del Paine": "CL", "Iguazú": "AR", Atacama: "CL",
  "Halong Bay": "VN", Ubud: "ID", Bohol: "PH", Petra: "JO", "Wadi Rum": "JO",
  "Dead Sea": "JO", "St. Barts": "BL", Tobago: "TT", "La Palma": "ES", Providenciales: "TC",
  "Amalfi Coast": "IT", Tozeur: "TN", "Sidi Bou Saïd": "TN", Chefchaouen: "MA", Merzouga: "MA",
  Ouarzazate: "MA", Ifrane: "MA", Siwa: "EG", Fethiye: "TR", Pamukkale: "TR",
  "Ölüdeniz": "TR", Aqaba: "JO", Nizwa: "OM", Musandam: "OM", AlUla: "SA",
  Podgorica: "ME", Kutaisi: "GE", Cairns: "AU",
  // The one Greek name of place-greek-exonyms that the store also carries outside Greece:
  // Sparta, Guyana. Without this gate it would wear Σπάρτη on the Greek pages; with it the
  // Guyanese town falls back to Latin, which is the right failure per the note above.
  Sparta: "GR",
};

// ── DIE JAPANISCHEN STÄDTE BEKOMMEN IHREN JAPANISCHEN NAMEN (06.10.2026) ───────────────────
//
// `/ja/weather/japan/himeji` schrieb bis hierher „Himeji“ — im Titel, in der H1, in der
// Beschreibung und in jedem Feld des JSON-LD, rund dreißig Mal auf einer Seite. Wer 「姫路 天気」
// sucht, traf davon nichts. 163 der 200 japanischen Orte des Pools hatten kein Exonym; die
// Begründung, die Quelle und die drei verworfenen Beschaffungswege stehen in
// place-ja-city-names.ts.
//
// EINGEHÄNGT WIE CJK_EXONYMS, mit `registerSpellings` — das ist der Grund, es hier und nicht in
// CC_EXONYMS zu tun. registerSpellings macht den Namen auch als EINGABE erreichbar, und ohne das
// bliebe die japanische Ortssuche für diese 163 Städte leer: wer 「姫路」 ins Suchfeld tippt,
// findet den Ort nur, wenn die Schreibweise im Nachschlagewerk steht (siehe den Kommentar an
// registerSpellings, der genau diesen Fehler für 東京 beschreibt).
//
// JEDE ZEILE WIRD AUF JP FESTGENAGELT. Ohne das gälte ein japanischer Name für JEDEN
// gleichnamigen Ort der Welt — und unter den 163 sind Namen, die es mehrfach gibt: Toyota,
// Nara, Fuji, Izumi, Tsu, Yao, Hino, Minato, Kita, Chūō. `appliesIn` liest EXONYM_CC und gibt
// für ein fremdes Land den lateinischen Namen zurück, also genau das, was dort richtig ist.
// Ein `?? "JP"` wäre falsch: ein Name, der schon ein Heimatland trägt, behält es (Kochi steht
// mit IN dort und wird über CC_EXONYMS bedient).
//
// Für die übrigen 33 Sprachen ändert sich NICHTS. Die Zeilen tragen nur `en` und `ja`, und
// `localizedCity` löst `entry[locale] ?? entry.en ?? raw` auf — für `de` also weiter „Himeji“.
for (const [en, ja] of Object.entries(JA_CITY_NAMES)) {
  const entry = CITY_LOOKUP.get(en.toLowerCase());
  if (entry) {
    if (!entry.ja) entry.ja = ja;
    registerSpellings(entry);
  } else {
    registerSpellings({ en, ja });
  }
  if (!EXONYM_CC[en]) EXONYM_CC[en] = "JP";
}

// DIE GRIECHISCHEN NAMEN WERDEN AUF GRIECHENLAND FESTGENAGELT — dieselbe Zeile und derselbe Grund
// wie beim japanischen Block darueber. Eine eigene Schleife, weil GREEK_EXONYMS viel weiter oben
// eingehaengt wird (vor der Deklaration von EXONYM_CC) und der Einhang dort die Schreibungen
// registrieren MUSS, bevor CC_EXONYMS gelesen wird.
//
// CITY_LOOKUP ist nach NAMEN geschluesselt, also galt ein griechischer Name bisher fuer JEDEN
// gleichnamigen Ort der Welt. Gemessen am 07.10.2026: 192 der 194 Zeilen waren so offen. Nur
// Spárti und Trípoli waren festgenagelt, und zwar von Hand, weil sie beim Schreiben aufgefallen
// waren — der Rest nicht, und unter den Namen der Inselcharge sind mehrere, die es mehrfach gibt:
// Andros liegt auch auf den Bahamas, Milos, Paros, Naxos, Patmos, Symi und Lindos kommen anderswo
// vor. `appliesIn` liest EXONYM_CC und gibt fuer ein fremdes Land den lateinischen Namen zurueck,
// was dort genau das Richtige ist.
//
// `if (!...)` und nicht `??= "GR"` aus dem Grund, den die japanische Schicht nennt: ein Name, der
// schon ein Heimatland traegt, behaelt es. Trípoli steht mit LY dort und wird ueber CC_EXONYMS
// bedient — ohne diese Bedingung waere die libysche Hauptstadt griechisch geworden.
for (const en of Object.keys(GREEK_EXONYMS)) {
  if (!EXONYM_CC[en]) EXONYM_CC[en] = "GR";
}

/**
 * Country-specific rows for a name that exists in TWO countries with DIFFERENT established
 * exonyms. CITY_LOOKUP is keyed by NAME and holds exactly one row per spelling, so the second
 * city cannot have its own entry there — EXONYM_CC only stops it from wearing the FIRST city's
 * name, after which it falls back to Latin. That is the right failure (a Latin name beats the
 * wrong city) but it is still a gap: `/ja/weather/japan/kochi` printed "Kochi" in the middle of
 * a Japanese sentence. This map is consulted BEFORE CITY_LOOKUP whenever a country is known.
 *
 * Keyed `<spelling>|<CC>`, lowercased spelling, upper-case country. Register EVERY spelling the
 * place store and the region tables can hand in — the diacritic-folding last resort in
 * localizedCity runs much later and would be reached only after this map has already missed.
 *
 * Kōchi, Japan is the first entry, and it is the ONLY name in the corpus where the two cities
 * carry genuinely different established forms: a cross of EXONYM_CC against the place store found
 * 24 names in more than one country, and for all the others (Barcelona ES/VE, London GB/CA,
 * Tripoli LY/LB, Sydney AU/CA …) the second city's form is the SAME, so the gate costs a
 * localization, not a correctness. Sources are per language, verified at the article text:
 *   ja/zh 高知 — the city writes the same kanji in both (zh.wikipedia 高知市)
 *   ko 고치  — Korean renders the Japanese reading with plain ㄱ/ㅊ and reserves 코치 for the
 *             Indian city, which is exactly the collision we are escaping (ko.wikipedia keeps
 *             고치시 and 코치 (인도) apart). The Sino-Korean reading 고지 is NOT in use.
 *   ru Коти  — Polivanov ち = ти (ru.wikipedia Коти (город)); Cochin is Кочин, no overlap
 *   uk Коті  — the titles of both the city and the prefecture use Коті; uk.wikipedia's own lead
 *             sentences write Кочі, which is its title for the INDIAN city, so Коті is the form
 *             that keeps them apart and matches the ru transcription
 *   bg Кочи  — bg.wikipedia Кочи; Cochin is Кочин there
 *   ar/fa    — genuinely homographic: both cities are كوتشي / کوچی. The values have to be
 *             REPEATED here anyway, because without them the country gate suppresses the row
 *             and the page falls back to Latin.
 * NO `el`: Greek has no established form (el.wikipedia has no article, and Κοτσί is taken by
 * Cochin). An invented transcription looks like knowledge; the Latin name is worse but honest.
 *
 * ZWEI WEITERE, GEFUNDEN AM 07.10.2026 — und sie waren schlimmer als Kōchi. Der Satz oben sagt,
 * Kōchi sei der einzige Fall im Korpus. Das stimmte für den Kreuzvergleich, der ihn fand
 * (EXONYM_CC gegen den Ortsspeicher). Ein ANDERER Kreuzvergleich — die belegten japanischen
 * Gemeinden der neuen Chargen gegen place-major-exonyms — liefert zwei Namen, bei denen nicht
 * eine Lokalisierung FEHLTE, sondern die FALSCHE STADT auf der Seite stand:
 *
 *   Chita → die Tabelle führt Чита / チタ, also Tschita in Transbaikalien. Die Seite
 *           /ja/weather/japan/chita liegt bei 35,00267 / 136,8642, und das ist 知多市 in Aichi
 *           (0,7 km von Q495826). Sie zeigte 「チタ（日本）の天気」 — russisches
 *           Katakana über einer japanischen Stadt.
 *   Takeo → die Tabelle führt タケオ, also Takêo in Kambodscha. /ja/weather/japan/takeo liegt
 *           bei 33,19009 / 130,02084, und das ist 武雄市 in Saga (2,7 km von Q877220). Sie
 *           zeigte 「タケオ（日本）の天気」.
 *
 * Darum stehen sie HIER und nicht in place-ja-city-names: CITY_LOOKUP hält je Schreibweise genau
 * eine Zeile, die Einhängung dort ist first-wins, und die fremde Zeile war zuerst da. Ein
 * Eintrag in der Namenstabelle wäre eine Zeile gewesen, die aussieht, als wirkte sie, und nichts
 * getan hätte — der Wächter „löst JEDEN Schlüssel auf“ hätte sie rot gemeldet.
 *
 * NUR `en` und `ja`. Für die übrigen Sprachen ist auch das eine Verbesserung: ohne eigenen Wert
 * fällt `localizedCity` auf `en` zurück, also auf „Chita“ und „Takeo“ statt auf Чита
 * beziehungsweise die kambodschanische Form. Ein lateinischer Name ist schwächer als ein
 * lokalisierter, aber er benennt den richtigen Ort. Welche Form Russisch, Chinesisch oder
 * Koreanisch für 知多 und 武雄 wirklich führen, liest diese Sitzung nicht, und eine erfundene
 * Umschrift sieht aus wie Wissen.
 *
 * WAS HIER AUSDRÜCKLICH NICHT STEHT, UND WARUM — Ōta und Saitama. Bei beiden war am 07.10.2026
 * ebenfalls der japanische Wert falsch: 大田 statt 大田区 und さいたま statt さいたま市. Bei einem
 * Sonderbezirk ist 区 kein abtrennbares Verwaltungswort, sondern Teil des gebräuchlichen Namens
 * (niemand sagt 「大田の天気」), und blankes さいたま liest ein japanischer Leser als die
 * PRÄFEKTUR 埼玉 in Kana-Schrift — die Seite verspräche damit das Wetter eines ganzen
 * Regierungsbezirks.
 *
 * Trotzdem gehören sie NICHT hierher, sondern in place-major-exonyms, wo nur der `ja`-Wert
 * berichtigt wurde. Der Unterschied zu Chita und Takeo ist der entscheidende: dort benennt die
 * ganze Zeile die falsche Stadt, also sind auch zh, ko, ru, uk, bg, ar, fa und el falsch, und
 * ein Rückfall auf den lateinischen Namen ist für sie eine Verbesserung. Bei Ōta und Saitama ist
 * die Zeile richtig und nur ihr japanischer Wert unvollständig — ein Eintrag hier mit bloß `en`
 * und `ja` hätte zh 大田, ko 오타/사이타마 und sechs weitere Sprachen auf Latein zurückfallen
 * lassen. Das wäre eine Verschlechterung gewesen, die niemandem aufgefallen wäre, weil sie
 * genau die Sprachen trifft, die hier niemand liest.
 */
const CC_EXONYMS = new Map<string, Names>();
for (const [spellings, cc, names] of [
  [["Kochi", "K\u014dchi"], "JP",
   { en: "Kochi", ja: "\u9ad8\u77e5", zh: "\u9ad8\u77e5", ko: "\uace0\uce58", ru: "\u041a\u043e\u0442\u0438",
     uk: "\u041a\u043e\u0442\u0456", bg: "\u041a\u043e\u0447\u0438", ar: "\u0643\u0648\u062a\u0634\u064a",
     fa: "\u06a9\u0648\u0686\u06cc" }],
  [["Chita"], "JP", { en: "Chita", ja: "\u77e5\u591a\u5e02" }],
  [["Takeo"], "JP", { en: "Takeo", ja: "\u6b66\u96c4" }],
  // Τρίπολη Αρκαδίας. Not a different form — Greek calls the Libyan capital Τρίπολη too — but a
  // different ROW: the base table's Tripoli carries es/pt "Trípoli", so registerSpellings claimed
  // the key "trípoli" for the Libyan entry, and EXONYM_CC pins that entry to LY. The Arcadian
  // capital therefore fell through to Latin while every other Greek town resolved (the single
  // miss left by place-greek-exonyms). This map is read first when a country is known, so the
  // Greek page gets Τρίπολη and /el/weather/libya/tripoli keeps the Libyan row.
  [["Tr\u00edpoli"], "GR", { en: "Tr\u00edpoli", el: "\u03a4\u03c1\u03af\u03c0\u03bf\u03bb\u03b7" }],
] as [string[], string, Names][]) {
  for (const spelling of spellings) CC_EXONYMS.set(`${spelling.toLowerCase()}|${cc}`, names);
}

// ── DIE SCHWEIZER ZEILEN, auf CH festgenagelt ────────────────────────────────────────────────
//
// Dieselbe Tabelle, derselbe Grund wie bei Trípoli darüber: der Name allein genügt nicht, das
// LAND entscheidet. „Zug", „Emmen", „Chur", „Thun" und „Biel/Bienne" sind keine schweizweit
// eindeutigen Zeichenketten — „Zug" ist auch eine deutsche Stadt, „Emmen" eine niederländische
// (beide haben eine eigene indexierbare Seite auf dieser Domain), und „meteo Biel" führt in der
// französischen Autovervollständigung nach Aragonien. Über CC_EXONYMS gilt jede Zeile
// ausschließlich für `cc === "CH"`; ohne Länderkennung wird sie gar nicht erst gelesen.
//
// Die Zeilen tragen `en` auf dem heutigen Rohwert, damit sich für Englisch und die 32 übrigen
// Sprachen nichts ändert — die Begründung steht in place-ch-city-names.
for (const row of CH_CITY_NAMES) {
  CC_EXONYMS.set(`${row.en.toLowerCase()}|CH`, { en: row.en, de: row.de, fr: row.fr });
}

/** Does this entry's exonym apply in `cc`? A caller without a country gets the old behaviour. */
function appliesIn(entry: Names, cc: string | undefined): boolean {
  if (!cc) return true;
  const home = EXONYM_CC[entry.en];
  return !home || home.split(" ").includes(cc.toUpperCase());
}

/**
 * Localized city name for the active language. Returns the input unchanged when
 * the city has no known exonym (the common case, e.g. "Marburg"), falling back
 * to English then to the original spelling for languages not in the entry.
 *
 * `cc` is the ISO country of the place being named. Pass it wherever it is known: for the 38
 * names that exist in more than one country it is the only thing that tells Athens, Greece from
 * Athens, Georgia. Omitting it is safe and preserves the previous behaviour.
 *
 * A resolved place often carries the FULL canonical name ("Frankfurt am Main"),
 * which the exonym table keys by its base ("Frankfurt"). So on an exact miss we
 * retry with the locative qualifier stripped — "Frankfurt am Main" → "Francfort"
 * in French — while a base with no entry is returned unchanged. Only curated cities
 * are affected; everything else is untouched. A script the German qualifier cannot
 * ride along in takes the whole name from QUALIFIED_NAME_EXONYMS instead (ru
 * "Франкфурт-на-Майне", ar "فرانكفورت"), where that table has one.
 */
export function localizedCity(name: string | undefined, locale: string, cc?: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  // A name that belongs to two countries with different exonyms: the country decides, and this
  // has to come FIRST — CITY_LOOKUP holds the other city's row under the same key.
  if (cc) {
    const own = CC_EXONYMS.get(`${raw.toLowerCase()}|${cc.toUpperCase()}`);
    if (own) return own[locale] ?? own.en ?? raw;
  }
  const entry = CITY_LOOKUP.get(raw.toLowerCase());
  if (entry) return appliesIn(entry, cc) ? entry[locale] ?? entry.en ?? raw : raw;
  const base = raw.replace(LOCATIVE, "").trim();
  if (base && base.toLowerCase() !== raw.toLowerCase()) {
    const baseEntry = CITY_LOOKUP.get(base.toLowerCase());
    if (baseEntry && appliesIn(baseEntry, cc)) {
      const whole = QUALIFIED.get(raw.toLowerCase())?.[locale];
      if (whole) return whole;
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
  // Last resort: match ignoring diacritics/transliteration (e.g. a nearby-scan
  // "Ḥadāʾiq al Qubbah" vs the exonym key "Ḩadā'iq al Qubbah" → both fold to the
  // same key). Only reached after exact + base-strip misses, so precise entries win.
  //
  // With a FLOOR, because folding has no lower bound on how much it may throw away and a
  // short enough remainder stops identifying a place at all:
  //
  //   "Ama" (a village in Papua New Guinea)  →  "Amman"     ← pt "Amã", tilde folded away
  //   "1"                                    →  "Al Qusais 1"  ← ar "القصيص 1", only the digit survives
  //
  // and, unfired but loaded, "Rim"→Rome (hr/sl), "Şam"→Damascus (tr), "Sus"→Sousse (tr),
  // "Lió"→Lyon (ca). Every one of those is a spelling in SOME language, so the table is not
  // wrong; the fold just leaves too little behind to tell two places apart. Four letters is
  // where that stops: nothing shorter is reached this way except through a foreign spelling,
  // and a foreign spelling is not what this function is handed — it renders a canonical name.
  //
  // canonicalEnglishName() deliberately keeps the loose form. It answers the opposite
  // question, for the search box, where a user typing "Rom" SHOULD find Rome.
  const key = normKey(raw);
  if (key.length >= 4 && /[a-zß-ɏ]/.test(key)) {
    const norm = CITY_NORM.get(key);
    if (norm && appliesIn(norm, cc) && !faltungVerlaesstDasSprachgebiet(norm, cc)) {
      return norm[locale] ?? norm.en ?? raw;
    }
  }
  return raw;
}

// ── DIE FALTUNG DARF DAS SPRACHGEBIET DER KAMPAGNE NICHT VERLASSEN ────────────────────────────
//
// DER AUSGELIEFERTE FEHLER (gemeldet und am 10.10.2026 nachgemessen). Die italienische Gemeinde
// Marino im Lazio hiess auf JEDER Sprachfassung 「Mar’ino」 — und auf Russisch 「Марьино」, also
// der Moskauer Stadtteil, 2.400 km entfernt. Ursache: `normKey` wirft den geschweiften Apostroph
// weg, damit zwei Umschriften DESSELBEN Namens zueinander finden ("Alatyr" → "Alatyr’"). Genau
// dieselbe Faltung macht aber aus zwei VERSCHIEDENEN Namen einen: "Marino" und "Mar’ino" falten
// beide auf `marino`. `localizedCity` speist H1, Brotkrume, JSON-LD und Titel, der Schaden war
// also nicht auf Absaetze begrenzt — die italienische Schicht rendert diesen einen Ort in 23
// Ansichten.
//
// WARUM DIE LOESUNG NICHT IST, DIE TABELLE FESTZUNAGELN. Der Kopf von `place-russian-exonyms`
// begruendet ausdruecklich, warum dort KEIN `EXONYM_CC`-Eintrag steht: `ru` ist auch in BY, KZ
// und KG Amtssprache, und die kyrillische Form ist keine Uebersetzung, sondern dieselbe
// Schreibung — fuer einen gleichnamigen Ort anderswo also richtig. Gemessen tragen 11 der Namen
// ausserhalb der russophonen Laender noch einen zweiten Ort (Armavir AM, Dimitrovgrad BG,
// Pushkino AZ, Derbent TR, Tula IT/MX, Ivanovo BG/HR), und Армавир, Димитровград, Пушкино,
// Дербент sind dort genau das, was eine russische Seite setzen wuerde. Ein Pin naehme ihnen das.
//
// DIE SCHRANKE GEHOERT DESHALB AUF DIE FALTUNG UND NUR AUF SIE, und das kostet nachgemessen
// NICHTS: alle elf dieser Namen haben einen reinen ASCII-Schluessel ohne Apostroph und ohne
// Trema, nehmen den Faltungsweg also nie — sie treffen EXAKT und bleiben unberuehrt. Was hier
// faellt, ist allein der unscharfe Treffer, und ein unscharfer Treffer ist schon eine Vermutung;
// eine Vermutung darf nicht das Land wechseln. Dasselbe Muster wie beim unscharfen Treffer, der
// den kleinen Ort verschluckt — `turi` lieferte Turin, `mirano` Mailand.
//
// Gilt nur fuer die drei fuellenden Einsprachen-Tabellen: eine Weltzeile traegt einen echten
// englischen Namen und gehoert keiner Kampagne, also auch keinem Sprachgebiet.
// ── UND DAS SPRACHGEBIET IST DIE VEREINIGUNG UEBER DIE SPRACHEN DES EINTRAGS ──────────────────
//
// Die erste Fassung fragte die SPRACHE DER KAMPAGNE, unter der die Zeile registriert wurde — fuer
// MENA also `ar`. Das haette 192 iranische Orte ihren Namen gekostet, auf `/fa` UND auf `/ar`:
//
//     countriesOfLang("ar")  =  DZ,BH,TD,KM,DJ,EG,ER,IQ,JO,KW,LB,LY,MR,MA,OM,PS,QA,SA,SO,SD,SY,TN,AE,YE
//     countriesOfLang("fa")  =  IR,AF            <- Iran steht NUR hier
//
// `MENA_EXONYMS` traegt zwei Sprachen je Eintrag (`{ ar, fa }`) und kein eigenes Laenderfeld. Von
// den 652 faltbaren Schluesseln tragen 194 ein `fa`, und fuer sie IST die Faltung der lebende
// Weg: die Tabelle schreibt `Ardabīl` mit Makron, der Ortsspeicher `Ardabil`. Gemessen mit der
// Kampagnensprache als Schranke: 192 Orte fielen auf die nackte Umschrift zurueck — Ardabil,
// Hamadan (528k), Arak (503k), Gorgan (244k) —, und auf der ausgelieferten Fassung v1.39.60
// druckt /fa/weather/iran/ardabil heute 「آب‌وهوای اردبیل، ایران」. Das waere also kein Fix
// gewesen, sondern ein Tausch: ein falscher Ort weg, 192 richtige Namen hin.
//
// Die Laender eines Eintrags sind deshalb die VEREINIGUNG ueber die Sprachen, die er ANBIETET,
// nicht die der Kampagne, die ihn eingetragen hat. `{ ar, fa }` deckt die 24 arabischen Laender
// und IR/AF; `{ ru }` deckt RU/BY/KZ/KG; `{ el }` deckt GR/CY. Damit trennt die Regel genau die
// Faelle, die getrennt werden sollen:
//
//     Mar’ino  -> Marino / IT    {ru}      IT nicht drin   BLOCKT    richtig
//     Salé     -> Sale / GB      {ar}      GB nicht drin   BLOCKT    richtig
//     Béja     -> Beja / PT      {ar}      PT nicht drin   BLOCKT    richtig
//     Ardabīl  -> Ardabil / IR   {ar,fa}   IR DRIN         ERLAUBT   richtig
//
// `en` zaehlt dabei NICHT mit: es ist der Schluessel der Zeile und keine angebotene Sprache —
// mitgezaehlt wuerde es GB/US/AU/… oeffnen und die Schranke fuer den halben Globus aufheben.
function faltungVerlaesstDasSprachgebiet(entry: Names, cc: string | undefined): boolean {
  if (!KEY_ONLY_EN.has(entry) || !cc) return false;
  for (const lang of Object.keys(entry)) {
    if (lang === "en" || lang === "db") continue;
    if (langMatchesCountry(lang, cc)) return false;
  }
  return true;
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
  /* ---- Germany (Bundesländer) — Open-Meteo/geocoders emit the ENGLISH state name
     (e.g. "Hesse", "Bavaria"); show the German form in the de UI. Same-spelled states
     are listed too so the lookup recognises them (harmless no-op in other locales). ---- */
  { en: "Baden-Württemberg", de: "Baden-Württemberg" },
  { en: "Bavaria", de: "Bayern" },
  { en: "Berlin", de: "Berlin" },
  { en: "State of Berlin", de: "Berlin" }, // the place store's regions.name for Berlin
  { en: "Land Berlin", de: "Berlin" },
  { en: "Brandenburg", de: "Brandenburg" },
  { en: "Bremen", de: "Bremen" },
  { en: "Hamburg", de: "Hamburg" },
  { en: "Hesse", de: "Hessen" },
  { en: "Lower Saxony", de: "Niedersachsen" },
  { en: "Mecklenburg-Western Pomerania", de: "Mecklenburg-Vorpommern" },
  { en: "Mecklenburg-Vorpommern", de: "Mecklenburg-Vorpommern" },
  { en: "North Rhine-Westphalia", de: "Nordrhein-Westfalen" },
  { en: "Rhineland-Palatinate", de: "Rheinland-Pfalz" },
  { en: "Saarland", de: "Saarland" },
  { en: "Saxony", de: "Sachsen" },
  { en: "Saxony-Anhalt", de: "Sachsen-Anhalt" },
  { en: "Schleswig-Holstein", de: "Schleswig-Holstein" },
  { en: "Thuringia", de: "Thüringen" },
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
// The MENA/Iran rows above plus the European/US rows in place-region-exonyms — one lookup, so
// localizedRegion() answers for "Bavaria" exactly as it already did for "Riyadh Region".
for (const entry of [...REGION_EXONYMS, ...EU_REGION_EXONYMS]) {
  for (const spelling of Object.values(entry)) {
    const key = spelling.toLowerCase();
    if (!REGION_LOOKUP.has(key)) REGION_LOOKUP.set(key, entry);
    // ZUSAETZLICH unter normKey ablegen — dieselbe Faltung, die die Stadttabelle seit jeher gegen
    // abweichende Transliterationen absichert. Fuer Regionen fehlte sie, und die Ortsdatenbank
    // fuehrt admin1 teils ohne Akzente: sie liefert "Baden-Wurttemberg", die Tabelle steht unter
    // "Baden-Württemberg", der exakte Lookup ging ins Leere. Auf /country/germany stand deshalb in
    // JEDER Sprache "Baden-Wurttemberg" — ein Name, den es weder auf Deutsch noch auf Englisch gibt
    // (gemessen 27.08.2026). Betrifft jede Region mit Diakritika im englischen Namen: Île-de-France,
    // Provence-Alpes-Côte d'Azur, Málaga. Nur setzen, wenn frei — eine exakte Schreibweise gewinnt.
    const folded = normKey(spelling);
    if (folded && folded !== key && !REGION_LOOKUP.has(folded)) REGION_LOOKUP.set(folded, entry);
  }
  // Der en-Schluessel wird UEBERSCHRIEBEN, nicht nur belegt: dieselbe Region steht in beiden
  // Tabellen, und die spaetere (EU_REGION_EXONYMS, alle 33 Sprachen) muss die fruehere schlagen,
  // die fuer die Bundeslaender nur en+de fuehrt. Der gefaltete Schluessel braucht dieselbe Regel —
  // sonst haelt ihn der magere Eintrag fest, und "Baden-Wurttemberg" antwortet auf Franzoesisch
  // mit dem englischen Namen statt mit "Bade-Wurtemberg".
  REGION_LOOKUP.set(entry.en.toLowerCase(), entry);
  const foldedEn = normKey(entry.en);
  if (foldedEn) REGION_LOOKUP.set(foldedEn, entry);
  // `db` ist die Schreibweise der Ortsdatenbank (siehe place-region-exonyms) und beansprucht
  // seinen Schluessel aus demselben Grund wie `en`: die deklarierende Zeile ist die reichere.
  // Ohne das Ueberschreiben haelt eine magere Zeile ihn fest — "Rheinland-Pfalz" steht oben in
  // REGION_EXONYMS nur mit en+de, also lief der Alias der 33-sprachigen Zeile ins Leere und die
  // Region blieb in jeder Sprache englisch, obwohl die Uebersetzung danebenlag.
  // `alt` ist die ZWEITE abweichende englische Schreibweise und braucht dieselbe Behandlung:
  // "Mecklenburg-Western Pomerania" stand als magere en+de-Zeile weiter oben in DIESER Tabelle
  // und hielt den Schluessel fest, waehrend die 33-sprachige Zeile in place-region-exonyms ihn
  // nur bedingt beanspruchte. Der Name blieb dadurch in Russisch, Griechisch, Arabisch und sechs
  // weiteren Schriften englisch — bei ihm und bei "Castile-La Mancha" die einzigen zwei Luecken
  // von 73 /weather-news-Regionen (gemessen 08.09.2026).
  for (const alias of [entry.db, entry.alt]) {
    if (!alias) continue;
    REGION_LOOKUP.set(alias.toLowerCase(), entry);
    const folded = normKey(alias);
    if (folded) REGION_LOOKUP.set(folded, entry);
  }
}

// Administrative-level qualifier on an English admin1 ("… Region", "… Province",
// "… Governorate", "Emirate of …") — stripped so a region named after its capital
// can reuse the (vetted) city exonym table, e.g. "Riyadh Region" → "Riyadh" → الرياض,
// "Cairo Governorate" → "Cairo" → القاهرة, "Isfahan Province" → "Isfahan" → اصفهان.
// `Municipality`, `novads` (lettisch) und `Rajons` kamen dazu, als der Navigationspfad in
// Slowenien und Lettland auffiel: die Ortsdatenbank fuehrt dort "Aizkraukle Municipality" und
// "Madonas novads", also den Ortsnamen MIT englischem bzw. lettischem Verwaltungswort. Ohne
// diese drei findet der Lookup den nackten Namen nicht, und auf einer japanischen Stadtseite
// stand "スロベニア / Urban Municipality of Maribor / Maribor".
const REGION_SUFFIX = /\s+(Region|Department|Parish|Division|Province|Governorate|Emirate|District|Prefecture|County|State|Oblast|Voivodeship|Metropolitan City|Regional Corporation|Municipality|novads|Rajons|Rayon|City)$/i;
// `Opština` (montenegrinisch) und `Raionul` (rumaenisch/moldauisch) sind dieselbe Sache in
// der Landessprache: das Wort fuer Gemeinde bzw. Rajon vor dem Ortsnamen.
const REGION_PREFIX = /^(Emirate of|Governorate of|Province of|Muhafazat|Mintaqat|(?:Free )?State of|Region of|Autonomous Community of|(?:Urban |City )?Municipality of|Opština|Raionul)\s+/i;

/**
 * Localized admin1/region name for the active language. Tries, in order: the
 * curated region table; the capital-city exonym after stripping an administrative
 * qualifier ("Riyadh Region" → الرياض); the city exonym on the bare name (an
 * emirate/province named exactly like its city, e.g. "Dubai" → دبي, "Isfahan" →
 * اصفهان). Returns the input unchanged when nothing matches — so the common case
 * (a region with no curated/city translation) is a no-op, never a wrong guess.
 *
 * `cc` is the ISO country of the region, and the two city fallbacks need it for the same reason
 * localizedCity does: an exonym bound to ANOTHER country applies when no country is passed. The
 * bare-name fallback made that concrete — `localizedRegion("Kochi", "zh")` returned 科钦, which is
 * Cochin in Kerala, for Kōchi Prefecture in Japan, and "Kōchi" and "Kochi Prefecture" both fell
 * through to it as well. As with localizedCity, omitting it keeps the previous behaviour.
 */
/** Base subtag of a locale ("de-AT" → "de") so a regional code finds its language's row. */
function base_lang(locale: string): string {
  return locale.split("-")[0];
}

// ── EINE JAPANISCHE PRAEFEKTUR HEISST NIE 〜市 ─────────────────────────────────────────────────
//
// Der Rueckfall auf die Staedtetabelle unten traegt 28 der 47 Praefekturen, und das geht gut,
// solange Praefektur und Hauptstadt denselben Stamm schreiben (Aomori → 青森). Sechs Namen
// tragen ihn NICHT, und dort lieferte der Rueckfall eine bestimmte, falsche Gemeinde:
//
//     Tochigi    → 栃木市           (die Stadt Tochigi, nicht 栃木県)
//     Okinawa    → 沖縄市           (die Stadt in Mittel-Okinawa, nicht 沖縄県)
//     Yamanashi  → 山梨市           (die Stadt, nicht 山梨県)
//     Saitama    → さいたま市       (die Stadt heisst さいたま, die Praefektur 埼玉)
//     Ishikawa   → 石川（うるま市） (ein Ortsteil von うるま市 auf Okinawa — 500 km weg)
//     Mie        → 三重町（豊後大野市） (ein Ortsteil in Oita — eine ANDERE Praefektur)
//
// Ausgeliefert hat das 27 Sitemap-Seiten, und drei der sechs Faelle entstanden erst mit der
// japanischen Ortskampagne: vorher stand dort der unuebersetzte lateinische Name, danach ein
// bestimmter falscher Ort. Jede der sechs ist inzwischen durch eine kuratierte Zeile in
// `place-region-exonyms` abgedeckt (08./09.10.2026) — aber nur durch sie. Eine fehlende Zeile
// faellt lautlos auf die Gemeinde zurueck, und der SIEBTE Fall entsteht, sobald die
// Namensschicht wachst: sie fuehrt heute 73 Werte mit Verwaltungssuffix und 104 mit
// Klammerzusatz, von denen jeder einen Praefekturnamen tragen KANN.
//
// Also entscheidet es hier, strukturell: ein 〜市/〜町/〜村/〜区 und ein Klammerzusatz
// 「X（Y市）」 sind Gemeindeformen. Eine japanische Praefektur schreibt sich 〜県/〜都/〜府/〜道
// oder (Hauskonvention) blank, niemals so. Der Rueckfall wird dort verworfen, und uebrig bleibt
// der nackte Name — dieselbe Wahl, die `pick` oben schon fuer „State of Berlin" trifft: ein
// unuebersetzter Name ist besser als ein falscher Ort.
//
// GEGATET AUF `ja` + `JP`, UND DAS IST DIE ENGSTE EBENE, AUF DER DIE REGEL STIMMT:
//   • Nicht auf `ja` allein: in China IST ein 市 eine Verwaltungseinheit erster Ebene (北京市,
//     重慶市). Die ja-Tabellen schreiben sie heute ohne Suffix (北京, 重慶), aber eine Regel,
//     die auf die Sprache gilt, wuerde ihnen das Suffix verbieten, sobald es jemand eintraegt.
//   • Nicht in `localizedCity`: die Stadtzeilen SIND richtig, sie gehoeren nur der Stadt.
//   • Nicht in `place-major-exonyms`: dort stehen 113 geklammerte Werte in anderen Sprachen
//     («巴黎(德克萨斯州)»), und was fuer Japanisch richtig ist, entscheidet nicht fuer die.
const JA_GEMEINDE_SUFFIX = /[市町村区]$/u;
const JA_GEMEINDE_KLAMMER = /[（(][^）)]*[）)]\s*$/u;

/** Ist dieser Stadttabellen-Wert eine GEMEINDEform, die fuer eine japanische Praefektur nicht
 *  in Frage kommt? Nur fuer japanische Seiten japanischer Orte — sonst immer `false`. */
function istJaGemeindeform(wert: string, locale: string, cc?: string): boolean {
  if (base_lang(locale) !== "ja" || (cc ?? "").toUpperCase() !== "JP") return false;
  return JA_GEMEINDE_SUFFIX.test(wert.trim()) || JA_GEMEINDE_KLAMMER.test(wert.trim());
}

export function localizedRegion(name: string | undefined, locale: string, cc?: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  // A row's `en` doubles as its LOOKUP KEY, so for rows keyed on the store's wrapped name
  // ({ en: "State of Berlin", de: "Berlin" }) the English "value" is the wrapper itself.
  // Never answer with one: "State of Berlin" is not the region's name in English either.
  const pick = (e: Names): string | undefined => {
    const v = e[locale] ?? e[base_lang(locale)] ?? e.en;
    return v && !REGION_PREFIX.test(v) ? v : undefined;
  };
  // Exakt zuerst, dann gefaltet: normKey vereinheitlicht Diakritika UND Trennzeichen, sodass die
  // Schreibweise der Ortsdatenbank ("Baden-Wurttemberg") die kuratierte Zeile ("Baden-Württemberg")
  // findet. Ohne den zweiten Griff blieb der Name in jeder Sprache unuebersetzt stehen.
  const entry = REGION_LOOKUP.get(raw.toLowerCase()) ?? REGION_LOOKUP.get(normKey(raw));
  if (entry) {
    const v = pick(entry);
    if (v) return v;
  }
  // Region named after its capital: strip the admin qualifier and reuse the city table.
  const base = raw.replace(REGION_PREFIX, "").replace(REGION_SUFFIX, "").trim();
  if (base && base.toLowerCase() !== raw.toLowerCase()) {
    const stripped = REGION_LOOKUP.get(base.toLowerCase());
    if (stripped) return pick(stripped) ?? base;
    const c = localizedCity(base, locale, cc);
    if (c !== base && !istJaGemeindeform(c, locale, cc)) return c;
    // The wrapper is not part of the name in ANY language ("State of Berlin"), so an
    // untranslated region is still better off without it.
    return base;
  }
  // Bare emirate/province spelled exactly like its city (e.g. "Dubai", "Isfahan").
  const c2 = localizedCity(raw, locale, cc);
  if (c2 !== raw && !istJaGemeindeform(c2, locale, cc)) return c2;
  return raw;
}

/** The localized admin1 region, but "" when it just REPEATS the city name — city-states
 *  (Berlin/Hamburg/Bremen) have region == city, so the sub-line should read "Berlin,
 *  Deutschland", not "Berlin, Berlin, Deutschland". `displayCity` is the already-localized
 *  city name the header shows. `cc` is the country of the place, and localizedRegion needs it:
 *  a region named after its capital falls back to the city table, where an exonym bound to
 *  ANOTHER country applies when no country is passed — Kōchi Prefecture read as Cochin. */
export function regionIfNotCity(admin1: string | undefined, displayCity: string, locale: string, cc?: string): string {
  const region = localizedRegion(admin1, locale, cc);
  if (!region) return "";
  return region.trim().toLowerCase() === (displayCity || "").trim().toLowerCase() ? "" : region;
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

// A trailing German locational qualifier ("… an der Lahn", "… am Main", "… vor der
// Höhe", "… im Breisgau") or a parenthetical river ("Halle (Saale)", "Frankfurt (Oder)").
const DE_QUALIFIER = /\s+\b(?:an|am|ob|vor|im|in|unter|bei|auf|nahe)\b\s+.*$/i;
const DE_PAREN_RIVER = /\s*\((?:Oder|Saale|Elbe|Werra|Weser|Havel|Spree|Rhein|Main|Donau|Lahn|Ilm|Fulda|Aisch|Tauber)\)\s*$/i;
// A German administrative qualifier that prefixes an admin value with the bare place:
// "Kreisfreie Stadt München", "Stadt Köln", "Landkreis …", "Regierungsbezirk …".
const DE_ADMIN_PREFIX = /^(?:kreisfreie stadt|stadtkreis|landkreis|regierungsbezirk|kreis|bezirk|stadt)\s+/i;

// The same thing in the other languages the geocoder emits — this was German-only, so an
// English row kept a qualifier that just restated the city and ate the width the region and
// country needed: "Berlin — City of Berlin, New Hampshire, United States", "Springfield —
// Township of Springfield, Missouri, …". On a 375px row that redundant prefix is ~20 of the
// characters that get ellipsised off the END, which is where the disambiguating country sits.
// Safe by construction: a stripped value is only DROPPED when it equals the city or the state,
// so a genuine parent ("Township of Manheim" for a place called Marburg) still survives.
const ADMIN_PREFIX_INTL =
  /^(?:city|town|township|borough|village|municipality|county|parish|district|province|prefecture|canton|commune|comune|ville|municipio|gemeinde|gemeente|kommun|kommune|comuna|opstina|obec|gmina)\s+(?:of|de|di|du|des|del|van|d')?\s*/i;

/** Short form of a German city name for the compact TOP BAR: "Marburg an der Lahn" →
 *  "Marburg", "Bad Homburg vor der Höhe" → "Bad Homburg", "Halle (Saale)" → "Halle".
 *  The hero keeps the full official name; this only trims the header. No-op for a name
 *  without such a qualifier (and callers apply it only for DE places, so an English
 *  "Newcastle upon Tyne" is never touched). */
export function shortCityName(name: string | undefined): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const short = raw.replace(DE_PAREN_RIVER, "").replace(DE_QUALIFIER, "").trim();
  return short || raw;
}

/** Detects an Arabic string whose characters are in REVERSED (visual) order — a known
 *  Open-Meteo geocoding-data corruption that affects many Arabic admin names, e.g.
 *  Mahdia's admin2 "ةيدهملا" (= "المهدية" backwards) or Sousse's "ةنيدملا ةسوس"
 *  (= "سوسة المدينة" backwards). Signal: a teh-marbuta (ة) or alef-maksura (ى) only
 *  ever occurs word-FINALLY in correct Arabic, so one immediately FOLLOWED by another
 *  Arabic letter (rather than a space or end-of-string) means the word is reversed.
 *  Correct multi-word values ("معتمدية صفاقس المدينة", "ولاية قابس") never match. */
const REVERSED_ARABIC = /[ةى][ء-ي]/;
export function looksReversedArabic(s: string): boolean {
  return REVERSED_ARABIC.test(s);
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
  const nameShort = shortCityName(p.name).trim().toLowerCase();
  const stateLow = (p.admin1 ?? "").trim().toLowerCase();
  const reversed = (s: string) => [...s].reverse().join("");
  for (const a of [p.admin3, p.admin2, p.admin4]) {
    const raw = a?.trim();
    if (!raw) continue;
    const v = canonicalCityName(raw, { admin1: p.admin1, countryCode: p.countryCode });
    // Skip any admin value whose Arabic characters arrive in reversed (visual) order —
    // a broad Open-Meteo corruption across Arabic cities. Skipping (not returning) lets
    // a cleaner admin level (e.g. a correct admin3) still be used as the context.
    if (looksReversedArabic(v)) continue;
    const low = v.toLowerCase();
    // Skip a redundant admin value that just restates the city/state:
    //   • the whole value, or its first comma-segment  → "Berlin, Stadt"
    //   • the value after stripping a German admin qualifier → "Kreisfreie Stadt München",
    //     "Stadt Köln", "Landkreis Bonn" all reduce to the bare city.
    // Compared against the city name AND its short form, so "Kreisfreie Stadt Marburg"
    // matches "Marburg an der Lahn" too. A genuine parent ("Landkreis München" for a
    // village named Garching) survives, since its stripped form ≠ that village's name.
    const firstSeg = low.split(",")[0].trim();
    const stripped = low
      .replace(DE_ADMIN_PREFIX, "")
      .replace(ADMIN_PREFIX_INTL, "")
      .replace(DE_QUALIFIER, "")
      .replace(DE_PAREN_RIVER, "")
      .trim();
    if (
      low === nameLow || low === stateLow ||
      firstSeg === nameLow || firstSeg === stateLow ||
      stripped === nameLow || stripped === nameShort || stripped === stateLow
    ) continue;
    // Also skip a value that is the city/state name stored CHARACTER-REVERSED in ANY
    // script (belt-and-suspenders for reversals the Arabic heuristic above can't see,
    // e.g. a name with no teh-marbuta): if reversing it yields the city/state, drop it.
    const rev = reversed(low);
    if (rev === nameLow || rev === stateLow) continue;
    return v;
  }
  return undefined;
}
