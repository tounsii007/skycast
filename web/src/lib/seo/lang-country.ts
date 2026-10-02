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

/** Vorgerechnet als Set je Sprache — `langMatchesCountry` sitzt im Metadaten-Pfad jeder
 *  lokalisierten Sekundaerseite, also einmal bauen statt je Aufruf linear suchen. */
const LANG_COUNTRY_SETS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  Object.entries(LANG_COUNTRIES).map(([lang, ccs]) => [lang, new Set(ccs as readonly string[])]),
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

/** Nur fuer Tests und Audits: die Laender einer Sprache. Nicht im Serving-Pfad verwenden. */
export function countriesOfLang(lang: string): readonly string[] {
  return LANG_COUNTRIES[lang as PageLang] ?? [];
}
