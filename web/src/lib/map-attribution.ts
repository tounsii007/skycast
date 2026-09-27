/**
 * DER KARTENNACHWEIS — wer die Kacheln liefert, steht auf der Karte.
 *
 * Er ist keine Hoeflichkeit, sondern eine Lizenzbedingung, und er war falsch. Mit v1.35.27
 * ("CARTO raus, keyfreie Esri-Kacheln fuer ALLE vier Karten") wechselte die Kachelquelle, der
 * Nachweis aber nicht: die Karten nannten weiter CARTO — einen Anbieter, dessen Kacheln die
 * Seite gar nicht mehr ausliefert — und liessen den tatsaechlichen Lieferanten unbenannt. Die
 * Teilkorrektur v1.35.37 setzte "© Esri · © OpenStreetMap"; das nennt Esri, aber nicht die
 * DATENLIEFERANTEN, die Esri ausdruecklich verlangt. Genau die fehlten also weiter.
 *
 * WAS ESRI VERLANGT (developers.arcgis.com/documentation/esri-and-data-attribution/, gelesen
 * am 27.09.2026) — zwei getrennte Pflichten, nicht eine:
 *
 *  1. Esri-Nennung: "Esri attribution is the requirement to display the text Powered by Esri
 *     when using ArcGIS APIs, SDKs, open source libraries, services, or data." Der Text muss
 *     sichtbar und unverdeckt sein ("must not be covered or obstructed by other UI elements"),
 *     einmal je Karte genuegt ("You are not required to display the Powered by Esri text more
 *     than once"). Diese Zeile fehlte auf JEDER der vier Karten.
 *  2. Datenlieferanten: "Data attribution is the requirement to display the names of all data
 *     source providers for the data used in an ArcGIS basemap and/or data services." Sie gilt
 *     fuer jeden "map tile service" — also fuer jede Kachel dieser Seite — und zwar fuer ALLE
 *     benutzten Ebenen ("Display names for all ArcGIS basemap layers and data layers in the
 *     map"), Grundkarte UND Beschriftungsebene. Zu holen sind die Namen aus dem Dienst selbst:
 *     "Retrieve the text from the copyrightText or attribution property."
 *
 * Die Namen unten sind deshalb nicht geraten, sondern am 27.09.2026 aus den Diensten geholt:
 *
 *     https://server.arcgisonline.com/ArcGIS/rest/services/<dienst>/MapServer?f=json
 *       → Feld `copyrightText`
 *
 * Fuer die beiden Canvas-Grundkarten, auf denen drei der vier Karten liegen, lautet es woertlich
 * "Esri, HERE, Garmin, (c) OpenStreetMap contributors, and the GIS user community". Esri warnt,
 * dass sich diese Listen aendern ("Frequently verify names as data source providers can
 * change") — darum steht hier der Abrufweg und nicht nur sein Ergebnis.
 *
 * EINE ABWEICHUNG vom Wortlaut des Dienstes, und nur diese: sein `copyrightText` schreibt
 * "(c) OpenStreetMap contributors", weil das Metadatenfeld ASCII ist. Hier steht "©" — genau
 * so, wie Esris eigene Doku ihr Beispiel setzt: "Sources: Esri, TomTom, Garmin, FAO, NOAA,
 * USGS, © OpenStreetMap contributors, and the GIS User Community".
 *
 * SPRACHE. Der Nachweis besteht aus Eigennamen und aus Formeln, die der Lizenzgeber vorgibt
 * ("Powered by Esri", "© OpenStreetMap contributors"). Beides wird nicht uebersetzt — dieselbe
 * Regel, die `radar/providers.ts` fuer die Wetterdienste notiert: der Name steht so, wie der
 * Anbieter ihn fuehrt, und nur wo ein Lizenzgeber eine Formulierung IN der Sprache vorschreibt
 * (DWD, ECCC), folgt der Satz der Seitensprache. Esri schreibt keine vor. Die Bauteile nehmen
 * den Nachweis darum als Prop mit diesen Werten als Vorgabe, wie ihre uebrigen Zeilen: kommt je
 * eine vorgeschriebene Uebersetzung dazu, ist der Weg schon da und die Zeile muss nicht erst
 * aus dem JSX geholt werden.
 */

/** Ein Kacheldienst, wie sein `copyrightText` ihn nennt. */
interface ServiceCredit {
  /** Die Lieferantennamen in der Reihenfolge des `copyrightText`. */
  names: readonly string[];
  /** Die Sammelformel, die den Satz dort abschliesst ("and the GIS user community"). */
  tail?: string;
}

/** Steht im `copyrightText` hinter den Firmen und vor der Sammelformel — dort bleibt es. */
const OSM = "© OpenStreetMap contributors";

/** Die Esri-Nennung, wortwoertlich wie vorgeschrieben. */
export const POWERED_BY_ESRI = "Powered by Esri";

/**
 * Die flachen Canvas-Karten und ihre Beschriftungsebenen melden denselben `copyrightText` —
 * ein Wert fuer alle vier, damit keine Kopie von der anderen abdriften kann.
 */
const CANVAS: ServiceCredit = {
  names: ["Esri", "HERE", "Garmin", OSM],
  tail: "and the GIS user community",
};

/**
 * Schluessel = der interne Dienstname aus `lib/tile-allowlist.ts`. Nachweis und Kacheladresse
 * tragen damit denselben Namen: wer den Dienst wechselt, wechselt ihn hier mit, und wer es
 * vergisst, laeuft in `tileCredit` in einen Fehler statt in einen falschen Nachweis.
 */
export const TILE_SERVICE_CREDITS: Record<string, ServiceCredit> = {
  imagery: { names: ["Esri", "Vantor", "Earthstar Geographics"], tail: "and the GIS User Community" },
  street: {
    names: [
      "Esri", "HERE", "Garmin", "USGS", "Intermap", "INCREMENT P", "NRCan", "Esri Japan", "METI",
      "Esri China (Hong Kong)", "Esri Korea", "Esri (Thailand)", "NGCC", OSM,
    ],
    tail: "and the GIS User Community",
  },
  topo: {
    names: [
      "Esri", "HERE", "Garmin", "Intermap", "increment P Corp.", "GEBCO", "USGS", "FAO", "NPS",
      "NRCAN", "GeoBase", "IGN", "Kadaster NL", "Ordnance Survey", "Esri Japan", "METI",
      "Esri China (Hong Kong)", OSM,
    ],
    tail: "and the GIS User Community",
  },
  ocean: { names: ["Esri", "Garmin", "GEBCO", "NOAA NGDC"], tail: "and other contributors" },
  natgeo: {
    names: [
      "National Geographic", "Esri", "Garmin", "HERE", "UNEP-WCMC", "USGS", "NASA", "ESA",
      "METI", "NRCAN", "GEBCO", "NOAA", "increment P Corp.",
    ],
  },
  graylight: CANVAS,
  graydark: CANVAS,
  graylightref: CANVAS,
  graydarkref: CANVAS,
  places: CANVAS,
  // NASA GIBS ist kein Esri-Dienst: das Bild ist gemeinfrei, der Betreiber bittet um die
  // Nennung. Er loest die "Powered by Esri"-Pflicht darum NICHT aus (siehe NON_ESRI) — der
  // Stil "livesat" tut es trotzdem, weil seine Beschriftung von Esri kommt.
  gibs: { names: ["NASA EOSDIS GIBS"] },
};

/** Dienste, die keine Esri-Nennung verlangen. */
const NON_ESRI = new Set(["gibs"]);

/**
 * Der fertige Nachweis fuer die Dienste, die eine Karte WIRKLICH anfragt — Grundkarte und
 * Beschriftungsebene zusammen, doppelte Namen nur einmal. Genau so will Esri es: eine Liste
 * aller Lieferanten ("Prefix names with Sources: Name A, Name B...", Beispiel siehe Docblock),
 * gefolgt von der Esri-Nennung.
 *
 * Wirft bei einem unbekannten Dienst. Das ist Absicht und der eigentliche Schutz: der Fehler,
 * den diese Datei behebt, war ein Kachelwechsel, den der Nachweis nicht mitbekam — ein stiller
 * Rueckfall auf einen falschen Namen waere derselbe Fehler noch einmal.
 */
export function tileCredit(services: readonly string[]): string {
  const namen: string[] = [];
  const schluesse: string[] = [];
  let esri = false;

  for (const s of services) {
    const c = TILE_SERVICE_CREDITS[s];
    if (!c) throw new Error(`kein Kartennachweis fuer den Kacheldienst "${s}" (lib/map-attribution.ts)`);
    if (!NON_ESRI.has(s)) esri = true;
    for (const n of c.names) if (!namen.includes(n)) namen.push(n);
    // Die Sammelformeln zweier Ebenen unterscheiden sich mitunter nur in der Gross-/
    // Kleinschreibung ("GIS User Community" / "GIS user community"). Das ist dieselbe Formel,
    // also nur einmal — und zwar so, wie der erste Dienst sie schreibt.
    if (c.tail && !schluesse.some((t) => t.toLowerCase() === c.tail!.toLowerCase())) schluesse.push(c.tail);
  }

  // OSM gehoert hinter die Firmen, auch wenn es aus der zuerst genannten Ebene kam.
  const liste = [...namen.filter((n) => n !== OSM), ...(namen.includes(OSM) ? [OSM] : []), ...schluesse];
  return esri ? `${liste.join(", ")} · ${POWERED_BY_ESRI}` : liste.join(", ");
}

/**
 * Der Nachweis der flachen Canvas-Grundkarte (`graylight`/`graydark` samt Beschriftungsebene).
 * DREI der vier Kartenflaechen der Seite liegen auf genau diesen Diensten: die Hauptkarte in
 * ihren Stilen "dark"/"light" (dort ueber BASEMAPS), das Stadt-Radar und die Kartenvorschau im
 * Hero. Die beiden letzten holen ihn hier ab, statt ihn abzuschreiben.
 */
export const CANVAS_TILE_CREDIT = tileCredit(["graylight", "graylightref"]);
