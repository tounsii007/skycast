// WOHER VORSCHLAEGE KOMMEN DUERFEN — eine Liste, an einer Stelle.
//
// Die Vorschlagsbloecke ("Weltweit", "Luftqualitaet in <Land>", "<Ansicht> - Beliebte
// Staedte") sind zweierlei zugleich: eine Entdeckung fuer den Leser und der interne
// Verweisblock, mit dem eine Ansicht in den /weather-Baum zeigt. Beides trugen sie schlecht,
// solange sie aus der Bevoelkerungsrangfolge oder aus dem ganzen kuratierten Weltvorrat zogen:
// gemessen am 26.09.2026 bot die Luftqualitaetsseite von Marburg "Taschkent", "Amman" und
// "Algier" an, und das Raster "Air quality - Popular cities" fuellte neun seiner 24 Plaetze mit
// Dongguan, Puxi, Bao'an, Harbin, Hangzhou, Chongqing, Wuhan. Fuer einen Leser aus dem
// Zielmarkt ist das kein Angebot, und fuer den Crawler sind es Verweise auf Seiten mit wenig
// Nachfrage.
//
// Der Zuschnitt ist eine BETREIBERENTSCHEIDUNG (26.09.2026, ausdruecklich): Westeuropa,
// Grossbritannien, USA, Kanada, Japan - und ausdruecklich keine chinesischen Vorschlaege.
// Dieselbe Kante, die der Weltweit-Streifen der Uebersicht schon las, nur jetzt mit Japan und
// an EINER Stelle statt in drei Dateien.
//
// PREIS, offen gesagt: die Vorschlagsbloecke fuehren damit weniger verschiedene Ziele, also
// weniger verschiedene interne Verweise. Verloren geht die Breite des Angebots, nicht die
// Erreichbarkeit - dieselben Staedte und alle uebrigen stehen weiter in der Fusszeile, unter
// /weather-cities und in der Sitemap. Und die Ziele, die bleiben, sind Grossstaedte: sie
// stehen weit ueber jeder Indexschwelle, waehrend genau die weggefallenen Randziele die
// noindex-Faelle stellten.
//
// BEWUSST NICHT hier angewandt: ViewHubLive. Dessen zwoelf Staedte sind INHALT (der Satz
// "Zwischen Kairo mit 34 Grad und Oslo mit 9 Grad liegen heute 25 Grad"), kein Verzeichnis -
// eine Spanne aus elf westeuropaeischen Staedten sagt nichts.

/** ISO-2 der Laender, aus denen ein Vorschlagsblock ziehen darf. */
export const SUGGEST_CC: ReadonlySet<string> = new Set([
  "AT", "BE", "CH", "DE", "ES", "FR", "IE", "IT", "LU", "MC", "NL", "PT", // Westeuropa
  "GB",                                                                   // Grossbritannien
  "US", "CA",                                                             // Nordamerika
  "JP",                                                                   // Japan
]);

/** Praedikat-Form fuer Filter ueber Zeilen, die ihr Land unterschiedlich benennen. */
export function inSuggestScope(cc: string | undefined | null): boolean {
  return !!cc && SUGGEST_CC.has(cc);
}
