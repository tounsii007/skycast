import type { PageLang } from "@/lib/seo/i18n-seo";

/**
 * ── SPRACHE ↔ LAND ────────────────────────────────────────────────────────────────────────────
 *
 * Welche Laender ist eine SEO-Sprache die Sprache VOR ORT? Nur das — keine Sprachstatistik,
 * keine Diaspora, keine Minderheitenrechte. Die Frage, die dieses Modul beantwortet, ist eng:
 *
 *     Tippt jemand, der an diesem Ort wohnt, seine Wetterfrage in DIESER Sprache?
 *
 * WARUM ES DAS GIBT. `LOCALIZED_SECONDARY_MIN_POP` (robots.ts) verlangte von JEDER
 * nicht-englischen Sekundaerseite 500.000 Einwohner, mit der Begruendung, ein maschinell
 * uebersetzter Zwilling habe „near-zero search demand in that language for a foreign place".
 * Fuer einen FREMDEN Ort stimmt das. Die Schranke unterschied aber nicht zwischen
 *
 *     /fr/rain-nowcast/finland/tampere   fremder Ort, fremde Sprache   → zu Recht draussen
 *     /fi/rain-nowcast/finland/tampere   DIE Variante, die ranken kann → ebenfalls draussen
 *
 * und liess gleichzeitig `/rain-nowcast/germany/kassel` indexierbar, obwohl niemand auf Englisch
 * nach dem Regenradar fuer Kassel sucht. „Regenradar Kassel" ist die Anfrage.
 *
 * GEMESSEN 02.10.2026 an der Search Console: 21 der 30 Seiten, die ueberhaupt Impressionen oder
 * Klicks brachten, standen auf noindex — darunter `/uk/climate/poznan/heat-risk` (346
 * Impressionen, Position 4,8), `/rain-nowcast/south-africa/bergville` (Position 2,3) und alle
 * vier finnischen `sadetutka`-Seiten, obwohl „sadetutka" zu den meistgeklickten Suchanfragen der
 * ganzen Domain gehoert. 12 von 12 Stichproben mit Sprache = Land des Ortes: noindex. Helsinki
 * eingeschlossen.
 *
 * ── WIE DIE TABELLE ENTSTEHT, UND WO SIE BEWUSST SCHWEIGT ─────────────────────────────────────
 *
 * Aufgenommen wird ein Land, wenn die Sprache dort Amtssprache oder faktische Verkehrssprache
 * ist. Das ist eine Ermessensfrage, keine Messung, deshalb stehen die strittigen Faelle hier
 * namentlich statt sich in der Liste zu verstecken:
 *
 *   • `ru` fuehrt die UKRAINE NICHT. Das Projekt hat ein eigenes `uk`-Locale; die ukrainische
 *     Seite gehoert dem ukrainischen Ort. Beide Sprachen auf dasselbe Land zu legen hiesse,
 *     zwei Seiten um dieselbe Anfrage konkurrieren zu lassen — genau das, was das Tor verhindert.
 *   • `hu` fuehrt NUR Ungarn, obwohl in RO/SK/RS ungarische Minderheiten leben. Eine Minderheit
 *     bildet keinen nationalen Suchmarkt; wer in Cluj ungarisch sucht, sucht nach Cluj, und
 *     diese Seite traegt bereits `ro`.
 *   • `fa` fuehrt IR und AF, nicht Tadschikistan: Tadschikisch wird kyrillisch geschrieben, die
 *     persische Seite waere dort unlesbar.
 *   • `de` fuehrt Belgien NICHT. Die deutschsprachige Gemeinschaft zaehlt rund 77.000 Menschen —
 *     unter der Schwelle, ab der von einem Suchmarkt zu reden waere.
 *   • `sv` fuehrt FINNLAND mit: Schwedisch ist dort zweite Amtssprache, und die Kuestenorte
 *     werden schwedisch benannt und gesucht.
 *   • `ca` fuehrt ES und AD. In Spanien regional, in Andorra alleinige Amtssprache.
 *
 * ENGLISCH steht bewusst NICHT in der Tabelle. Die englische Seite ist die praefixlose und wird
 * von `SECONDARY_CITY_MIN_POP` geregelt, bevor dieses Modul ueberhaupt gefragt wird; eine Liste
 * der anglophonen Laender haette hier keinen Aufrufer.
 *
 * WAS DIESES MODUL NICHT TUT: es rechtfertigt keine Seite inhaltlich. Es sagt nur, dass fuer die
 * Kombination aus Sprache und Ort eine Nachfrage VOR ORT denkbar ist. Ob die Seite genug Daten
 * traegt, entscheidet danach weiterhin das `hasData`-Tor der jeweiligen Route.
 */
const LANG_COUNTRIES: Partial<Record<PageLang, readonly string[]>> = {
  de: ["DE", "AT", "CH", "LI", "LU"],
  es: ["ES", "MX", "AR", "CO", "PE", "VE", "CL", "EC", "GT", "CU", "BO", "DO", "HN", "PY", "SV", "NI", "CR", "PA", "UY", "GQ", "PR"],
  fr: ["FR", "BE", "CH", "LU", "MC", "CA", "SN", "CI", "ML", "BF", "NE", "TD", "GN", "BJ", "TG", "CF", "CG", "CD", "GA", "CM", "MG", "DJ", "KM", "SC", "HT", "VU", "RW"],
  it: ["IT", "CH", "SM", "VA"],
  pt: ["PT", "BR", "AO", "MZ", "CV", "GW", "ST", "TL"],
  nl: ["NL", "BE", "SR", "AW", "CW", "SX"],
  pl: ["PL"],
  ru: ["RU", "BY", "KZ", "KG"],
  uk: ["UA"],
  ro: ["RO", "MD"],
  el: ["GR", "CY"],
  sk: ["SK"],
  sv: ["SE", "FI", "AX"],
  fi: ["FI"],
  nb: ["NO", "SJ"],
  bg: ["BG"],
  hr: ["HR", "BA"],
  lv: ["LV"],
  et: ["EE"],
  ca: ["ES", "AD"],
  is: ["IS"],
  tr: ["TR", "CY"],
  ar: ["DZ", "BH", "TD", "KM", "DJ", "EG", "ER", "IQ", "JO", "KW", "LB", "LY", "MR", "MA", "OM", "PS", "QA", "SA", "SO", "SD", "SY", "TN", "AE", "YE"],
  cs: ["CZ"],
  hu: ["HU"],
  da: ["DK", "GL", "FO"],
  sl: ["SI"],
  lt: ["LT"],
  fa: ["IR", "AF"],
  ja: ["JP"],
  zh: ["CN", "TW", "HK", "MO", "SG"],
  ko: ["KR", "KP"],
  vi: ["VN"],
};

/**
 * ── EINE STUFE DARUNTER: DIE VERWALTUNGSSPRACHE (08.10.2026) ──────────────────────────────────
 *
 * Die Tabelle oben beantwortet „ist das DIE Sprache vor Ort?" und laesst je Land genau eine
 * Antwort zu — mit Absicht: zwei Sprachen auf dasselbe Land zu legen hiesse, zwei eigene Seiten
 * um dieselbe Anfrage konkurrieren zu lassen (siehe `ru`/Ukraine oben). Der Maghreb passt in
 * dieses Schema nicht. Arabisch IST dort die Sprache vor Ort und steht deshalb bei `ar`. Aber
 * Franzoesisch ist dort auch nicht das, wogegen `LOCALIZED_SECONDARY_MIN_POP` geschrieben wurde
 * — der maschinell uebersetzte Zwilling eines FREMDEN Ortes.
 *
 * GEMESSEN am 08.10.2026 auf google.com mit `hl=fr` und `gl=ma` / `gl=dz` / `gl=tn`, Abfragen
 * „météo casablanca", „météo marrakech", „météo alger", „météo tunis", „qualité de l'air
 * casablanca", „climat de marrakech", „température de la mer agadir", „alerte météo maroc BMS":
 *
 *   • Die erste Trefferseite ist in allen drei Laendern VOLLSTAENDIG franzoesisch. Kein
 *     arabisches Ergebnis, auf keiner der acht Abfragen.
 *   • Die nationalen Wetterdienste treten franzoesisch auf und ranken damit: **l'ONM** (Office
 *     National de la Météorologie, Algerien), **l'INM** (Institut National de la Météorologie,
 *     Tunesien), die **DGM** in Marokko. Das Warnbulletin heisst **BMS** (Bulletin
 *     Météorologique Spécial) und **BAM** — franzoesische Abkuerzungen, nach denen gesucht wird
 *     („Que signifie BMS en météo ?" steht im Block „Autres questions").
 *   • Die Luftguete liest Marokko als **IQA** (Indice de Qualité de l'Air), publiziert vom
 *     Ministère de l'Équipement et de l'Eau — das franzoesische Gegenstueck zum ATMO-Befund.
 *
 * UND DER UNBEDINGTE BELEG, den die SERP allein nicht liefern kann: eine franzoesische Anfrage
 * bringt ueberall franzoesische Treffer, das sagt also noch nichts ueber den ANTEIL. Google
 * Trends, Zwoelfmonatsmittel ueber je 53 Wochenpunkte, gemessen am 08./09.10.2026:
 *
 *                   « météo »   « الطقس »   Verhaeltnis
 *     Marokko          51,3        22,1        2,3 : 1
 *     Algerien         62,9        40,6        1,55 : 1
 *     Tunesien         51,7         6,1        8,5 : 1
 *
 * In allen drei Laendern ist Franzoesisch also nicht ein Nebenmarkt, sondern der GROESSERE der
 * beiden — in Tunesien um fast eine Groessenordnung. Das ist genau die Lage, fuer die
 * `LOCALIZED_SECONDARY_MIN_POP` nie geschrieben wurde, und genau die, die eine eigene Stufe
 * verdient statt der Schranke gegen fremde Orte.
 *
 * (Beschaffungsfalle, falls das jemand nachmisst: trends.google.com drosselt den
 * `widgetdata`-Endpunkt hart mit 429, oft minutenlang, und der `explore`-Schritt davor
 * antwortet weiter mit 200. Eine Zahl aus einem gedrosselten Lauf belegt nichts — die drei
 * Zeilen oben stammen aus drei Laeufen, die alle 53 Punkte zurueckgegeben haben.)
 *
 * Das ist keine Diaspora und keine Sprachstatistik, sondern die Verkehrssprache der Verwaltung,
 * der Schule und der Wetterdienste selbst. Dafuer ist die 500k-Schranke zu grob und die
 * 50k-Schranke zu grosszuegig: Arabisch bleibt die erste Sprache des Ortes, und das soll die
 * Abstufung auch zeigen. `ADMIN_LANG_SECONDARY_MIN_POP` (robots.ts) gibt dieser Stufe deshalb
 * ihre EIGENE Schranke, genau wie es der Kommentar an `cityDataRobotsLang` fuer den Fall
 * knappen Crawl-Budgets vorschlaegt: „nicht die Ausnahme zuruecknehmen, sondern ihr eine eigene
 * Schranke zwischen 50k und 500k geben".
 *
 * WARUM NICHT EINFACH IN `LANG_COUNTRIES` OBEN: weil `ar` dort MA, DZ und TN schon fuehrt. Beide
 * Sprachen in dieselbe Tabelle zu schreiben wuerde beiden dieselbe 50k-Schranke geben und genau
 * die Konkurrenz zweier eigener Seiten erzeugen, die jene Tabelle vermeiden soll. Die Trennung
 * ist der Punkt, nicht ein Umweg.
 *
 * LIBYEN UND AEGYPTEN STEHEN BEWUSST NICHT HIER. Beide sind Nordafrika, aber nicht frankophon —
 * dort ist Englisch die zweite Sprache. Mauretanien ebenso wenig: Franzoesisch hat dort seit
 * 1991 keinen Amtsstatus mehr, und die dreizehn Orte ueber 30.000 tragen keinen Suchmarkt, der
 * eine eigene Stufe rechtfertigt. Die Regel korrigiert, sie dehnt sich nicht aus.
 */
const LANG_ADMIN_COUNTRIES: Partial<Record<PageLang, readonly string[]>> = {
  fr: ["MA", "DZ", "TN"],
};

/** Vorgerechnet als Set je Sprache — `langMatchesCountry` sitzt im Metadaten-Pfad jeder
 *  lokalisierten Sekundaerseite, also einmal bauen statt je Aufruf linear suchen. */
const LANG_COUNTRY_SETS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  Object.entries(LANG_COUNTRIES).map(([lang, ccs]) => [lang, new Set(ccs as readonly string[])]),
);

const LANG_ADMIN_SETS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  Object.entries(LANG_ADMIN_COUNTRIES).map(([lang, ccs]) => [lang, new Set(ccs as readonly string[])]),
);

/**
 * Ist `lang` am Ort mit dem Laendercode `cc` die Sprache vor Ort?
 *
 * `false` fuer `en` (siehe oben: die englische Seite laeuft durch ein anderes Tor), `false` fuer
 * einen fehlenden oder unbekannten Code. Das Fehlen ist der WICHTIGE Fall: ein Aufrufer, der den
 * Laendercode nicht durchreicht, bekommt die bisherige 500k-Schranke — die Aenderung kann eine
 * Seite also nie versehentlich OEFFNEN, nur dort, wo der Ort bekannt ist, bewusst.
 */
export function langMatchesCountry(lang: string, cc?: string | null): boolean {
  if (!cc) return false;
  const set = LANG_COUNTRY_SETS.get(lang);
  return set ? set.has(cc.toUpperCase()) : false;
}

/**
 * Ist `lang` am Ort mit dem Laendercode `cc` die VERWALTUNGSsprache — also nicht die erste
 * Sprache des Ortes, aber auch keine fremde?
 *
 * Schliesst sich mit `langMatchesCountry` nicht logisch aus, ueberschneidet sich aber faktisch
 * nirgends: kein Eintrag steht in beiden Tabellen. Der Aufrufer fragt trotzdem erst nach der
 * Sprache vor Ort und erst danach hier, damit die Reihenfolge auch dann richtig bleibt, wenn
 * eine der beiden Tabellen spaeter waechst.
 *
 * `false` ohne Laendercode — genau wie oben, damit ein Aufrufer, der den Code nicht
 * durchreicht, nie versehentlich eine Seite OEFFNET.
 */
export function langIsAdministrative(lang: string, cc?: string | null): boolean {
  if (!cc) return false;
  const set = LANG_ADMIN_SETS.get(lang);
  return set ? set.has(cc.toUpperCase()) : false;
}

/** Nur fuer Tests und Audits: die Laender einer Sprache. Nicht im Serving-Pfad verwenden. */
export function countriesOfLang(lang: string): readonly string[] {
  return LANG_COUNTRIES[lang as PageLang] ?? [];
}

/** Nur fuer Tests und Audits: die Laender, in denen eine Sprache Verwaltungssprache ist. */
export function adminCountriesOfLang(lang: string): readonly string[] {
  return LANG_ADMIN_COUNTRIES[lang as PageLang] ?? [];
}
