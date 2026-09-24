// Raster fuer Ortsnamen-Kacheln (Stadt, Region, Flughafen, Land) — geteilt von allen Hubs.
//
// Der Anlass: `grid-cols-2` auf dem Handy. Bei 375 px Breite bleiben einer Kachel rund 95 px fuer
// den Namen; "Neumarkt in der Oberpfalz" braucht 170 px, "Garmisch-Partenkirchen" 156 px. Das
// `truncate` verhinderte zwar jede Ueberschneidung mit dem Temperatur-Chip, machte aber 16 von 80
// bayerischen Staedten unlesbar — und in Sprachen mit langen Transliterationen (th, ar, ja-Romaji)
// ist der Regelfall noch laenger, nicht kuerzer.
//
// Statt einer festen Spaltenzahl entscheidet `auto-fill` anhand der tatsaechlich verfuegbaren
// Breite: unter der Mindestbreite gibt es EINE Spalte (voller Name lesbar), darueber so viele wie
// passen. Ab `sm` uebernehmen wieder feste Spalten, weil dort genug Platz ist und ein gleichmaessig
// gefuelltes Raster besser aussieht als eine von der Containerbreite abhaengige Zahl.

/** Breite, ab der eine zweite Spalte zumutbar ist. Darunter bekommt der Name die ganze Zeile.
 *  480 px ist bewusst grosszuegig: bei zwei Spalten unterhalb davon bleiben einem Ortsnamen keine
 *  100 px, und 16 von 80 bayerischen Staedten waren damit unlesbar. */
export const PLACE_TWO_COL_MIN_PX = 480;

/** Nur die Spaltenregel — fuer Listen, die ihren eigenen Abstand mitbringen (z. B. `gap-x-4`).
 *
 *  Bewusst feste Spalten je Breakpoint statt `repeat(auto-fill, minmax(...))`: auto-fill leitet
 *  die Spaltenzahl aus der VERFUEGBAREN Containerbreite ab, und die ist hier nicht verlaesslich.
 *  Auf /weather-countries — dessen Kacheln `content-visibility: auto` tragen — berechnete der
 *  Browser aus 343 px Container "249px 86px", ohne content-visibility "208px 230px", also einen
 *  Ueberlauf. Beides ist stillschweigend falsch und haengt an Eigenschaften der Kinder. Eine
 *  Media-Query kennt nur die Fensterbreite und liefert in jedem dieser Faelle dasselbe Ergebnis.
 *  Alle Hubs, die diese Regel benutzen, laufen ueber die volle Seitenbreite.
 *
 *  DIE VIERTE SPALTE KOMMT ERST BEI `xl`, UND DAS IST GEMESSEN. Bei `lg` passieren zwei Dinge
 *  gleichzeitig: das Raster wollte auf vier Spalten gehen, UND die Seitenleiste der App klappt auf
 *  (components/shell/Sidebar, 224 px). Der Inhalt wird also BREITER gestaffelt, waehrend seine
 *  Flaeche SCHRUMPFT. Nachgemessen am 24.09.2026 auf /weather-countries (scripts/hub-audit):
 *
 *      834 px Fenster -> 750 px Inhalt -> 3 Spalten -> Kachel 229 px
 *     1024 px Fenster -> 800 px Inhalt -> 4 Spalten -> Kachel 182 px   (47 px SCHMALER)
 *     1280 px Fenster -> 1056 px Inhalt -> 4 Spalten -> Kachel 246 px
 *
 *  Auf dem groesseren Geraet war die Kachel also die schmalste der ganzen Staffel — und genau
 *  dort meldete die Pruefung gekuerzte Laendernamen, die auf dem Tablet danebengepasst hatten.
 *  Mit der dritten Spalte bei `lg` misst dieselbe Kachel 261 px, und die Staffel steigt
 *  durchgehend: 207 / 229 / 261 / 246 / 286. */
export const PLACE_GRID_COLS = "grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4";

/** Kachelraster MIT Zusatzangabe rechts (Temperatur-Chip o. ae.) — der Name teilt sich die Breite. */
export const PLACE_GRID = `grid ${PLACE_GRID_COLS} gap-2`;

/** Klassen fuer den Namen INNERHALB einer Kachel. `min-w-0` ist der eigentliche Traeger: ohne ihn
 *  weigert sich ein Flex-Kind zu schrumpfen, `truncate` greift nicht, und der Name schiebt sich
 *  ueber den Chip. `flex-1` gibt ihm den Rest der Zeile. */
export const PLACE_NAME = "min-w-0 flex-1 truncate";

/** Klassen fuer den Wert rechts. `shrink-0` haelt ihn vollstaendig — gekuerzt waere er wertlos. */
export const PLACE_VALUE = "shrink-0 tabular-nums";
