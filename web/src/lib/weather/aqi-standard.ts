/**
 * WELCHER LUFTGÜTE-INDEX GILT WO.
 *
 * Bis v1.35.33 zeigte die Startseiten-Kachel weltweit "US AQI" — auch in Deutschland, wo der
 * europäische Index (EAQI) der amtliche ist. Gemeldet am 27.09.2026 als Vertrauensproblem, und
 * das ist es: Ein deutscher Leser, der bei der Umweltbundesamt-App eine 2 sieht und hier eine
 * 49, hält eine der beiden Zahlen für falsch. Beide stimmen — sie sind verschiedene Skalen.
 *
 * WARUM ES NICHT REICHT, "den Wert zu nehmen, der da ist". Open-Meteo liefert `european_aqi`
 * WELTWEIT, nicht nur in Europa (gemessen am 27.09.: Tokio 77, New York 23, Sydney 40). Ein
 * "zeig ihn, wenn er vorliegt" würde also weltweit den europäischen Index zeigen — genauso
 * falsch wie heute der amerikanische in Deutschland, nur andersherum.
 *
 * Es braucht also eine geografische Entscheidung, und die ist hier bewusst KLEIN gehalten:
 * EAQI im Geltungsbereich der EEA, US-AQI überall sonst. Das behebt den gemeldeten Fall
 * vollständig und erfindet keine 190 Landesindizes. Wer Indien (NAQI), China, Kanada (AQHI)
 * oder das Vereinigte Königreich (DAQI) auf ihren eigenen Index heben will, erweitert hier —
 * und braucht dann je eigene Bandgrenzen und Bandnamen.
 */

/**
 * Der Geltungsbereich des European Air Quality Index: EU-27, die EFTA-Staaten, das
 * Vereinigte Königreich, der Westbalkan und die Türkei — die Länder, für die die Europäische
 * Umweltagentur den EAQI veröffentlicht.
 *
 * Das Vereinigte Königreich führt daneben seinen eigenen DAQI (1–10). Es steht hier trotzdem,
 * weil der EAQI dort weiter veröffentlicht wird und dem Leser näher ist als eine US-Skala;
 * ein eigener DAQI-Zweig wäre die genauere, aber deutlich größere Lösung.
 */
const EAQI_LAENDER = new Set([
  // EU-27
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE",
  "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
  // EFTA + UK
  "CH", "IS", "LI", "NO", "GB",
  // Westbalkan + Türkei (EEA-Kooperationsländer)
  "AL", "BA", "ME", "MK", "RS", "XK", "TR",
  // Kleinstaaten ohne eigenes Messnetz, geografisch mitten im Geltungsbereich
  "AD", "MC", "SM", "VA",
]);

export type AqiStandard = "eaqi" | "us";

/** Welcher Index für diesen Ländercode gilt. Ohne Code: US-AQI (die weltweit verbreitete Skala). */
export function aqiStandardFor(countryCode: string | null | undefined): AqiStandard {
  const cc = (countryCode ?? "").trim().toUpperCase();
  return cc && EAQI_LAENDER.has(cc) ? "eaqi" : "us";
}

/**
 * Die Bandgrenzen des EAQI, gefaltet auf die vier Stufen, die `aqLevelLabel` und `AQ_COLORS`
 * schon in dreißig Sprachen tragen (gut / mäßig / schlecht / sehr schlecht).
 *
 * Der EAQI kennt sechs Bänder (gut 0–20, fair 20–40, mäßig 40–60, schlecht 60–80, sehr
 * schlecht 80–100, extrem schlecht >100). Die Faltung auf vier ist KEINE Erfindung dieser
 * Datei — sie steht seit jeher so auf der Luftqualitätsseite (`seo/AirQuality.tsx`) und
 * spart dreißig Sprachen mal zwei neue Bandnamen. Diese Funktion ist jetzt die eine Stelle,
 * an der sie steht; die Seite holt sie hier ab.
 */
export function eaqiLevel(euAqi: number): 0 | 1 | 2 | 3 {
  return euAqi < 20 ? 0 : euAqi < 60 ? 1 : euAqi < 80 ? 2 : 3;
}

/**
 * Das Ende der Skala für die Anzeige. Der EAQI ist nach oben offen, aber oberhalb von 100
 * ("extrem schlecht") sagt die Nadel nichts mehr — 100 ist das Ende der benannten Bänder.
 * Der US-AQI läuft bis 500; die Kachel zeigte immer schon 300, weil darüber nichts mehr
 * unterschieden wird, was der Farbe nicht schon anzusehen wäre.
 */
export const EAQI_SKALA_MAX = 100;
export const US_AQI_SKALA_MAX = 300;

/** Das Etikett unter der Zahl. Bewusst die Kurzform, die auf beiden Skalen gebräuchlich ist. */
export function aqiStandardLabel(standard: AqiStandard): string {
  return standard === "eaqi" ? "EU AQI" : "US AQI";
}
