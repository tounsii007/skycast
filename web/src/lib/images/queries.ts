/**
 * SUCHBEGRIFFE fuer Ortsbilder (§7).
 *
 * "Suche NICHT nur nach dem Ortsnamen" ist keine Stilfrage. Ein blosses "Marburg" bei Pexels
 * liefert Portraits von Menschen, die Marburg heissen, Nahaufnahmen und Textgrafiken; ein
 * blosses "Springfield" liefert irgendeine der vierzig Springfields. Ort + Land + ein Begriff,
 * der die BILDART benennt, ist der Unterschied zwischen einem Stadtbild und einem Zufallstreffer.
 *
 * Die Begriffe stehen in ENGLISCH, in jeder Sprachfassung der Seite. Das ist Absicht und keine
 * vergessene Lokalisierung: Pexels und Commons verschlagworten englisch, und ein deutscher
 * Besucher soll dasselbe Foto von Marburg sehen wie ein japanischer. Der einzige Text, der beim
 * Besucher ankommt, ist die Quellenangabe — und die ist lokalisiert.
 *
 * Reihenfolge = Praeferenz. Der Resolver probiert von vorn und hoert auf, sobald ein Begriff
 * genug brauchbare Kandidaten liefert — jede weitere Anfrage kostet aus einem Kontingent von
 * 200 Anfragen je Stunde (Pexels, gemessen an der Doku am 20.09.2026).
 */
import type { ImageRequest, PlaceHint } from "./types";

/** Ab hier lohnt sich "skyline" — darunter gibt es keine. */
const SKYLINE_MIN_POP = 400_000;
/** Ab hier ist es eine Stadt mit Altstadt/Zentrum, darunter ein Dorf. */
const TOWN_MIN_POP = 15_000;

/** GeoNames-Codes, die einen Verwaltungssitz meinen — die haben fast immer ein Ortsbild. */
const SEAT_CODES = new Set(["PPLC", "PPLA", "PPLA2"]);

/**
 * Die Bildarten je Ortstyp, beste zuerst.
 *
 * `hint` schlaegt die Einwohnerzahl: die Strandseite weiss von ihrem Ort mehr als das
 * Einwohnerregister. Ohne Hinweis entscheidet die Groesse.
 */
function descriptors(req: ImageRequest): string[] {
  const hinted = HINT_DESCRIPTORS[req.hint as PlaceHint];
  if (hinted) return hinted;

  const pop = req.population ?? 0;
  const seat = req.featureCode ? SEAT_CODES.has(req.featureCode) : false;

  if (pop >= SKYLINE_MIN_POP) return ["skyline", "city", "cityscape", "old town"];
  // Ein Verwaltungssitz ohne gemeldete Einwohnerzahl (GeoNames fuehrt fuer ~12.000 Kreisstaedte
  // keine) ist KEIN Dorf — er faellt sonst in den untersten Zweig und bekaeme "village".
  if (pop >= TOWN_MIN_POP || seat) return ["old town", "city", "town", "skyline"];
  // UNBEKANNT IST NICHT NULL. Fehlt die Einwohnerzahl, landet der Ort in der MITTE, nicht
  // unten. Der Unterschied ist gemessen (21.09.2026): die Hero-Route kannte fuer Kairo keine
  // Einwohnerzahl, `?? 0` machte daraus ein Dorf, und die Suche ging mit "Cairo Egypt village"
  // hinaus. Commons antwortete mit Garbage City und mit Dorfgemaelden des 19. Jahrhunderts —
  // beides zu Recht, denn genau danach war gefragt.
  //
  // Der Fall ist nicht selten: die Ortsseite reicht die Einwohnerzahl des Ortsspeichers
  // durch, und faellt der aus, antwortet der Geokode-Rueckfall mit einem Stumpf, dessen
  // Einwohnerzahl 0 ist. Dann suchte die Seite JEDER Stadt nach einem Dorf.
  //
  // Die Mitte ist der richtige Rueckfall, weil ihr Fehler klein ist: ein echtes Dorf, das
  // ueber "old town"/"town" gesucht wird, liefert weiterhin Ortsbilder; eine Millionenstadt,
  // die ueber "village" gesucht wird, liefert etwas voellig anderes.
  //
  // Die Reihenfolge ist eine andere als im Zweig darueber, und sie ist zweimal gemessen.
  //
  // Zuerst: mit "old town" vorn antwortete Commons fuer Kairo mit Buchillustrationen von 1899
  // bis 1914 — die Altstadt ist genau das, was das 19. Jahrhundert gezeichnet hat.
  //
  // Dann, am 21.09.2026 ueber sechs Orte ohne Einwohnerzahl: "city" ist als Suchwort zu weit.
  // Es traf alles, was in der Stadt liegt, und lieferte Buchstaende am Quai (Paris), das
  // Rathaus (Bangkok) und ein Skateboard-Foto (Mexiko-Stadt). "cityscape" benennt die
  // ANSICHT statt des Ortes:
  //
  //   Paris     0,82 Bouquinistes        →  0,93 "Paris cityscape at dusk"
  //   Bangkok   0,84 Bangkok City Hall   →  0,88 "Bangkok Cityscape"
  //   Oberhof   0,61 Schneekopf-Blick    →  0,88 "Christuskirche Oberhof" (ueber die Geosuche)
  //
  // Fuer einen kleinen Ort findet "cityscape" nichts — und das ist kein Verlust, sondern der
  // kuerzeste Weg zur Geosuche, die fuer ihn ohnehin die richtige Quelle ist (§11).
  if (pop <= 0) return ["cityscape", "skyline", "old town", "city"];
  return ["village", "town", "landscape", "countryside"];
}

const HINT_DESCRIPTORS: Record<PlaceHint, string[]> = {
  beach: ["beach", "coast", "seaside", "shore"],
  coast: ["coast", "harbour", "seaside", "town"],
  mountain: ["mountains", "peak", "alpine landscape", "valley"],
  ski: ["ski resort", "mountains", "winter landscape", "alpine"],
  island: ["island", "coast", "aerial", "landscape"],
  desert: ["desert", "dunes", "landscape", "oasis"],
  lake: ["lake", "waterfront", "landscape", "town"],
};

/**
 * Die Suchbegriffe fuer einen Ort, beste zuerst.
 *
 * Der Landesname steht IMMER dabei. Er ist der einzige Unterschied zwischen den vierzig
 * Springfields, den drei Tripolis und den zwei Friedbergs — und Pexels kennt keine
 * Koordinaten, ueber die es sie sonst trennen koennte.
 */
export function searchQueries(req: ImageRequest): string[] {
  const place = req.name.trim();
  const country = req.country.trim();
  if (!place) return [];

  const base = country ? `${place} ${country}` : place;
  const out = descriptors(req).map((d) => `${base} ${d}`);

  // Der nackte "Ort Land" als LETZTER Versuch, nicht als erster: er trifft breiter und
  // schlechter, ist aber besser als gar nichts, wenn keiner der Bildart-Begriffe traegt.
  out.push(base);

  // Bei einer Region im Datensatz noch ein Versuch mit ihr statt dem Land — das hilft genau
  // dort, wo das Land zu gross ist, um zu unterscheiden ("Springfield Illinois" statt
  // "Springfield United States"). Nur wenn die Region nicht ohnehin wie der Ort heisst
  // (Stadtstaaten: "Berlin Berlin" sucht nichts Besseres als "Berlin Germany").
  const region = req.region?.trim();
  if (region && region.toLowerCase() !== place.toLowerCase()) {
    out.push(`${place} ${region}`);
  }

  // Dubletten raus, Reihenfolge behalten.
  return [...new Set(out)];
}

/**
 * Woerter, die sagen, WAS DAS BILD IST — und damit, dass es kein Ortsfoto ist (§9).
 *
 * Diese Liste ist ein VETO, keine Abwertung, und das ist der Unterschied zur weichen Liste
 * darunter. Der Anlass ist gemessen: ein technisch einwandfreies Bild — 1,86 : 1, 2600 px
 * breit — kam mit dem Titel "Election results infographic" auf 0,69 und damit ueber die
 * Schwelle, obwohl der Titel es voll abgestraft hatte. Format und Aufloesung wiegen zusammen
 * 0,55 von 0,80; der Titel mit seinen 0,25 kann sie rechnerisch nicht kippen.
 *
 * Er soll es auch nicht muessen. "Infographic" ist keine Vermutung ueber den Inhalt, sondern
 * eine Aussage ueber die Bildart: wenn der Titel sagt, es sei ein Diagramm, dann ist es eines,
 * und die Aufloesung eines Diagramms macht es nicht zum Stadtbild.
 *
 * WORTGRENZEN, nicht Teilzeichenketten: "text" traefe sonst "context" und "textile", "graph"
 * traefe "photograph" — also ausgerechnet das Wort, das FUER einen Kandidaten spricht.
 */
export const TITLE_VETO = [
  // Bildart
  // "graphic" stand hier NICHT, nur "graph" — und das Veto prueft an Wortgrenzen, also ging
  // "graphic" durch. Gemessen am 21.09.2026: Port Moresby bekam
  // "Show Your Stripes change in temperature graphic for Port Moresby.png", die bekannte
  // Klimastreifen-Grafik. Von der gibt es Dateien fuer Tausende von Orten.
  "infographic", "infographics", "graphic", "graphics", "diagram", "diagrams", "chart", "charts", "graph",
  "timeline", "poster", "leaflet", "document", "certificate", "schema", "statistics",
  "logo", "logos", "collage", "illustration", "drawing", "sketch", "vector", "clipart",
  "text", "banner", "mockup", "wallpaper", "screenshot", "scan",
  // Ereignis statt Ort. Der Kairo-Fall vom 21.09.2026 lief hierueber.
  "referendum", "election", "elections", "protest", "protests", "demonstration",
  // Menschenansammlungen und Ungluecke. Ein Wetter-Hero soll einen ORT zeigen, nicht ein
  // Ereignis an diesem Ort — und schon gar kein trauriges. Ebenfalls am 21.09.2026 gemessen:
  // nachdem die Referendumsgrafik ausgeschlossen war, waehlte die Geosuche als naechstes ein
  // Foto einer Versammlung auf dem Tahrir-Platz. Der Ort stimmte, das Bild nicht.
  "crowd", "crowds", "rally", "march", "riot", "riots", "strike",
  "funeral", "memorial", "cemetery", "grave", "graves",
  "military", "soldier", "soldiers", "army", "navy", "guard", "patrol", "war", "refugee", "refugees",
  // ANLAESSE MIT MENSCHEN. Dieselbe Familie wie Versammlung und Sportereignis: der Ort
  // stimmt, das Motiv nicht. Gemessen am 21.09.2026 ueber 47 Orte: Port Moresby bekam
  // "U S Coast Guard conducts subject matter exchange with Customs", Wellington
  // "World Wearable Art (WOW) Reception at Wellington".
  "reception", "ceremony", "conference", "summit", "delegation", "meeting", "exercise",
  // Aus der Weltsonde vom 21.09.2026 (alle 203 Hauptstaedte), je Klasse ein gemessener Fall:
  //   Ramallah       "WikiArabia 2016 Tech Meetup Ramallah"        — Veranstaltung
  //   Port-au-Prince "Tent city in downtown Port-au-Prince 2010"   — Erdbeben-Notlager
  //   San José (CR)  "Finalist … Government City Competition"      — ENTWURF, kein Foto
  //   Bamako         "Timbuktu Manuscript"                         — Objekt, nicht der Ort
  //   Ngerulmud      "ISS041-E-16053 - View of Earth"              — Aufnahme aus dem All
  "meetup", "workshop", "hackathon",
  "earthquake", "tsunami", "hurricane", "aftermath", "rubble", "disaster", "tent",
  "competition", "finalist", "rendering", "render", "proposal", "visualization", "visualisation",
  "manuscript", "manuscripts", "billboard", "billboards", "signage",
  "earth", "satellite", "landsat",
  // Zweite Runde derselben Sonde, die 241 Staedte ueber drei Millionen:
  //   Handan/Bijie/Baise "Administrative Division Handan 2.png"   — Karte
  //   New York           "New York City Area Municipalities.png"  — Karte
  //   Fuzhou             "Sister City of Fuzhou, China"           — Schild einer Partnerstadt
  //   Wuxi               "Consul General … on stage with officials" — Anlass
  //   Buenos Aires       "Flight from Ushuaia to Buenos Aires …"  — ueber einem anderen Landesteil
  "map", "maps", "locator", "administrative", "municipalities",
  "sister", "consul", "officials", "ambassador", "flight",
  //   Paramaribo "Red-faced spider monkey" — Tier; Guang'an "Cloth shoes by Pixian Shoe
  //   Factory"; Wuxi "Donated Japanese Books at Wuxi Library" — Gegenstand
  "monkey", "monkeys", "bird", "birds", "butterfly", "butterflies", "insect", "insects",
  "spider", "lizard", "snake", "frog", "beetle", "moth",
  "shoe", "shoes", "book", "books", "donation", "donations", "rotary",
  //   Baise "Postgraduate admission letter …" — Schriftstueck; Linyi "The Fourth Hospital of
  //   Linyi"; Yaren "VH-NLK touches down" — ein Flugzeug, nicht der Ort
  "letter", "letters", "admission", "hospital",
  "aircraft", "airplane", "aeroplane", "airliner", "landing", "takeoff",
  //   Pretoria "Pretoria Zoo Avarium", Paramaribo "Paramaribo ZOo entrance"
  "zoo", "aviary", "avarium",
  "accident", "crash", "wreck", "ruins", "damage", "destruction",
  // REPRODUKTIONEN. Commons ist auch ein Kunstarchiv: zu jeder groesseren Stadt liegen dort
  // Gemaelde, Stiche und Postkarten des 19. Jahrhunderts, und sie tragen den Ortsnamen im
  // Titel, bestehen also die Ortssignal-Pruefung muehelos. Gemessen am 21.09.2026: nachdem
  // Textsuche und Ereignis-Veto standen, waehlte Kairo als Hero
  // "Village around Cairo 1880 II.jpg" — ein Oelbild von Emile Wauters.
  // SPORTEREIGNISSE. Derselbe Gedanke wie beim Referendum: ein Wetter-Hero zeigt einen ORT,
  // kein Ereignis an diesem Ort. Gemessen am 21.09.2026: Oberhof (1.600 Einwohner,
  // Wintersportort) bekam "IBU World Cup Biathlon Oberhof 2025 STP 5949.jpg" — technisch
  // einwandfrei, mit dem Ortsnamen im Titel, und trotzdem ein Rennfoto statt des Ortes.
  "championship", "championships", "tournament", "olympics", "olympic",
  "biathlon", "marathon", "regatta", "cup", "final", "finals",
  "painting", "paintings", "engraving", "engravings", "lithograph", "lithography",
  "etching", "woodcut", "watercolor", "watercolour", "postcard", "postcards",
  // NICHT hier: "statue", "sculpture", "portrait". Die Freiheitsstatue und der Cristo
  // Redentor sind die besten Ortsbilder, die New York und Rio haben, und "portrait" benennt
  // bei Fotos genauso oft das Hochformat wie das Motiv — es bleibt eine Abwertung.
] as const;

/**
 * Woerter, die einen Kandidaten ZWEIFELHAFT machen, ohne ihn auszuschliessen (§9).
 *
 * Ein Stadtbild darf Menschen enthalten; ein Bild, das "portrait" heisst, ist wahrscheinlich
 * keines. Der Unterschied zur Liste darueber ist der zwischen "vermutlich das falsche Motiv"
 * und "sicher die falsche Bildart".
 */
export const TITLE_PENALTIES = [
  "portrait",
  "woman",
  "man ",
  "people",
  "selfie",
  "model",
  "closeup",
  "close-up",
  "macro",
  "food",
  "dish",
  "interior",
  "indoor",
  // Verkehrsbauten und Einrichtungen: kein falsches Motiv, aber selten das, was eine Stadt
  // ausmacht. Aus der Weltsonde vom 21.09.2026: 14 chinesische Grossstaedte bekamen einen
  // Bahnhof oder Bahnsteig, dazu Feuerwache, Post, Buchladen, Schule, Buslinie.
  "railway",
  "station",
  "platform",
  "bus ",
  "school",
  "post office",
  "bookstore",
  "altar",
] as const;

/**
 * Woerter, die einen Titel als ORTS- oder SZENENbild ausweisen.
 *
 * Sie sind mehr als ein Bonus: fuer einen Treffer aus der Commons-GEOSUCHE ist eines von
 * ihnen (oder der Ortsname selbst) die Bedingung dafuer, ueberhaupt in Frage zu kommen — siehe
 * `scoreCandidate`. Der Grund ist die Bauart der Quelle: die Geosuche liefert ALLES, was in
 * der Naehe hochgeladen wurde, und Commons ist ein Medienarchiv. Ohne ein Wort, das den
 * Bildinhalt an den Ort bindet, wissen wir nicht, was das Bild zeigt — und "nicht wissen" ist
 * bei einem Hero dasselbe wie "falsch".
 */
export const SCENE_WORDS = [
  "skyline", "cityscape", "aerial", "panorama", "panoramic", "view", "views",
  "old town", "altstadt", "downtown", "centre", "center", "square", "platz",
  "street", "strasse", "straße", "avenue", "boulevard", "promenade",
  "landmark", "cathedral", "church", "kirche", "mosque", "temple", "castle", "schloss", "burg",
  "bridge", "bruecke", "brücke", "tower", "turm", "gate", "tor",
  "harbour", "harbor", "hafen", "port", "marina", "waterfront", "riverside",
  "river", "fluss", "lake", "see", "coast", "beach", "bay", "island",
  "mountain", "berg", "alps", "valley", "hill", "forest", "park", "garden",
  "landscape", "countryside", "village", "town", "city", "stadt",
  "sunset", "sunrise", "night", "winter", "summer", "autumn", "spring",
  "rooftop", "roofs", "houses", "architecture",
] as const;

/** Woerter, die FUER einen Kandidaten sprechen. */
export const TITLE_BONUSES = [
  "skyline",
  "cityscape",
  "aerial",
  "panorama",
  "old town",
  "landmark",
  "cathedral",
  "castle",
  "bridge",
  "harbour",
  "harbor",
  "square",
  "landscape",
  "coast",
  "mountain",
] as const;
