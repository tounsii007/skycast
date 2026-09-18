import { airportByIata, isIndexableAirport, type Airport } from "@/lib/seo/airports";
import type { PageLang } from "@/lib/seo/i18n-seo";

/**
 * ── „Meistgesuchte Flughäfen" je Sprache ───────────────────────────────────────────────────
 *
 * Der Hub steht in 34 Sprachen, und ein weltweiter Einheitsriegel (LHR · JFK · DXB …) ist für
 * die meisten davon die falsche Antwort: wer auf /de/airport-weather kommt, sucht Frankfurt,
 * München oder Wien, nicht Los Angeles. Der Datensatz trägt keine Passagierzahlen (siehe HUBS
 * in airports.ts), also ist eine kuratierte Liste je Sprache die einzige ehrliche Reihenfolge
 * — dieselbe Entscheidung, die die Zielvorschläge der Vertikalen schon treffen.
 *
 * Bewusst KEINE Länderautomatik: eine Sprache ist kein Land. Spanisch führt Madrid, Barcelona
 * UND Mexiko-Stadt; Arabisch führt Dubai, Doha und Kairo; Portugiesisch Lissabon und São Paulo.
 *
 * Nur IATA-Codes, keine Namen — die kommen aus airport-label und sind damit schon in jeder
 * Sprache gelöst. Ein Code, der nicht mehr im Datensatz steht oder dessen Seite auf noindex
 * steht, fällt hier still heraus und wird aus GLOBAL aufgefüllt; die Liste kann also nicht
 * leer werden und verlinkt nie auf eine Seite, die selbst nicht indexiert wird.
 */

/** Die weltweite Rückfallreihe — auch die Auffüllung für zu kurz gewordene Sprachlisten. */
const GLOBAL = ["LHR", "CDG", "FRA", "AMS", "IST", "DXB", "JFK", "SIN"];

const FEATURED: Record<string, string[]> = {
  en: ["LHR", "JFK", "LAX", "DXB", "SIN", "SYD", "FRA"],
  de: ["FRA", "MUC", "BER", "DUS", "HAM", "VIE", "ZRH"],
  es: ["MAD", "BCN", "AGP", "PMI", "MEX", "BOG", "EZE"],
  fr: ["CDG", "ORY", "TLS", "LYS", "MRS", "BRU", "GVA"],
  it: ["FCO", "MXP", "LIN", "NAP", "VCE", "BLQ", "CTA"],
  pt: ["LIS", "OPO", "FAO", "GRU", "GIG", "BSB", "FNC"],
  nl: ["AMS", "EIN", "RTM", "BRU", "DUS", "CUR", "AUA"],
  pl: ["WAW", "KRK", "GDN", "WRO", "KTW", "POZ", "RZE"],
  ru: ["SVO", "DME", "VKO", "LED", "AER", "KZN", "IST"],
  uk: ["KBP", "LWO", "ODS", "HRK", "WAW", "KRK", "IST"],
  ro: ["OTP", "CLJ", "TSR", "IAS", "SBZ", "CND", "BBU"],
  el: ["ATH", "SKG", "HER", "RHO", "CHQ", "JTR", "CFU"],
  sk: ["BTS", "KSC", "TAT", "VIE", "PRG", "BUD", "KRK"],
  sv: ["ARN", "GOT", "MMX", "NYO", "LLA", "UME", "CPH"],
  fi: ["HEL", "TMP", "OUL", "TKU", "RVN", "VAA", "ARN"],
  nb: ["OSL", "BGO", "TRD", "SVG", "TOS", "BOO", "CPH"],
  bg: ["SOF", "VAR", "BOJ", "PDV", "OTP", "IST", "SKG"],
  hr: ["ZAG", "SPU", "DBV", "PUY", "ZAD", "RJK", "LJU"],
  lv: ["RIX", "VNO", "TLL", "ARN", "HEL", "CPH", "FRA"],
  et: ["TLL", "TAY", "RIX", "HEL", "ARN", "VNO", "CPH"],
  ca: ["BCN", "PMI", "GRO", "REU", "VLC", "IBZ", "MAD"],
  is: ["KEF", "AEY", "EGS", "CPH", "OSL", "LHR", "ARN"],
  tr: ["IST", "SAW", "ESB", "AYT", "ADB", "DLM", "BJV"],
  ar: ["DXB", "DOH", "AUH", "JED", "RUH", "CAI", "CMN"],
  cs: ["PRG", "BRQ", "OSR", "KLV", "VIE", "BTS", "MUC"],
  hu: ["BUD", "DEB", "VIE", "PRG", "OTP", "BEG", "MUC"],
  da: ["CPH", "BLL", "AAL", "AAR", "ARN", "OSL", "HAM"],
  sl: ["LJU", "MBX", "ZAG", "TRS", "VIE", "VCE", "MUC"],
  lt: ["VNO", "KUN", "PLQ", "RIX", "TLL", "WAW", "CPH"],
  fa: ["IKA", "THR", "MHD", "SYZ", "IFN", "DXB", "IST"],
  ja: ["HND", "NRT", "KIX", "CTS", "FUK", "NGO", "OKA"],
  zh: ["PEK", "PKX", "PVG", "SHA", "CAN", "CTU", "HKG"],
  ko: ["ICN", "GMP", "CJU", "PUS", "TAE", "HND", "NRT"],
  vi: ["SGN", "HAN", "DAD", "CXR", "PQC", "HPH", "BKK"],
};

/**
 * Die Kachelreihe des Hubs für eine Sprache: bis zu `n` Flughäfen, die es im Datensatz
 * wirklich gibt und deren eigene Seite indexierbar ist (sonst führte der stärkste Block der
 * Seite auf eine noindex-Seite — genau der Fehler, den die Nachbar-Hubs gerade abgelegt haben).
 */
export function featuredAirports(lang: PageLang, n = 6): Airport[] {
  const wanted = [...(FEATURED[lang] ?? FEATURED.en), ...GLOBAL];
  const seen = new Set<string>();
  const out: Airport[] = [];
  for (const iata of wanted) {
    const key = iata.toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const a = airportByIata(iata.toLowerCase());
    if (!a || !isIndexableAirport(a)) continue;
    out.push(a);
    if (out.length >= n) break;
  }
  return out;
}

/** Nur für den Test: die rohe kuratierte Liste einer Sprache. */
export function featuredCodes(lang: string): string[] {
  return FEATURED[lang] ?? FEATURED.en;
}

export const FEATURED_LANGS = Object.keys(FEATURED);
