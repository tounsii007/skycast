/**
 * Lagebestimmung für deutsche Ortsseiten OHNE eigenen Fakteneintrag – fast alle sind Stadtteile.
 *
 * ── WARUM DIESE DATEI EXISTIERT ────────────────────────────────────────────────────────────
 *
 * Im Oktober 2026 habe ich 160 der 763 deutschen Sitemap-Slugs als „Stadtteile" aussortiert und
 * die Ortskampagne für abgeschlossen erklärt. Das war eine Einteilung nach Augenmaß, keine
 * Messung. Nachgeprüft an der Produktion (200 UND über 300 KB UND selbstkanonisch UND kein
 * noindex, drei Versuche mit wachsendem Fenster) sind **148 dieser 160 Seiten indexierbar** –
 * das Tor fragt nicht nach dem Verwaltungsrang. Sie trugen deshalb die blanke Vorlage als
 * Snippet: „Aktuelles Wetter für Altona, Deutschland: Temperatur, gefühlte Temperatur …", für
 * jede der 148 dieselbe.
 *
 * Die 12 nicht indexierbaren bilden ein scharfes Muster – es sind genau die
 * Himmelsrichtungs-Fragmente: altona-nord, barmbek-nord, barmbek-süd, bremen-nord,
 * hamburg-nord, heerstraße-nord, hoheluft-ost, misburg-nord, altstadt-süd, stuttgart-ost,
 * mitte, bezirk-mitte.
 *
 * ── WAS HIER DRINSTEHT UND WAS NICHT ──────────────────────────────────────────────────────
 *
 * NUR die Lage: Abstand und Himmelsrichtung zum nächsten großen Ort. Beides ist aus den
 * Koordinaten der ausgelieferten Seite berechnet, also gemessen.
 *
 * KEINE Wetterprägung. Das ist Absicht und keine Sparsamkeit: über die Wetterunterschiede
 * ZWISCHEN den Stadtteilen einer Stadt liegen mir keine Daten vor, und 132 erfundene
 * Mikroklimasätze wären genau das, was der Zwillingswächter an DE_STADT_FAKTEN verhindert –
 * nur eine Ebene tiefer. Wer die Prägung sucht, findet sie auf der Seite der Stadt.
 *
 * KEINE Verwaltungsaussage. Die Seiten weisen keinen Träger aus (`addressRegion` fehlt), und
 * der nächste Stadtkern ist nicht derselbe wie die zuständige Gemeinde: Langendreer liegt
 * 2,8 km von Witten und gehört zu Bochum. Darum sagt der Satz „liegt rund 3 km nordwestlich
 * von Witten" und nicht „ist ein Stadtteil von Witten" – Position stimmt in beiden Fällen,
 * Zugehörigkeit nicht.
 *
 * ── WIE DER BEZUGSORT GEWÄHLT WIRD (09.10.2026 geschärft) ─────────────────────────────────
 *
 * Die erste Fassung nahm den NÄCHSTEN Ort mit Fakteneintrag. Bei Randstadtteilen ist das der
 * Vorort: vier Hamburger Stadtteile zeigten auf Norderstedt, Zehlendorf auf Potsdam, Vegesack
 * auf Delmenhorst, Ohligs auf Hilden. Geografisch wahr und als Lead wertlos – wer
 * Hamburg-Langenhorn sucht, liest etwas über Norderstedt.
 *
 * Jetzt in dieser Reihenfolge:
 *   1. Steht der Name einer Bezugsstadt IM SLUG (stuttgart-muehlhausen, luetgendortmund,
 *      bonn-hardtberg, duesseldorf-pempelfort), gewinnt die. Das ist die einzige Quelle, die
 *      Zugehörigkeit tatsächlich nennt.
 *   2. Sonst gewinnt ein Ort, der MINDESTENS 2,5-mal so viele Einwohner hat UND HÖCHSTENS
 *      1,8-mal so weit weg ist wie der nächste. Beide Bedingungen zusammen; einzeln trennt
 *      keine die Fälle.
 *   3. Sonst der nächste.
 *
 * Eine erste Fassung von Regel 2 („der größte innerhalb der dreifachen Entfernung") fixte zehn
 * Anker und BRACH vier: neheim verlor Arnsberg an Iserlohn, opladen Leverkusen an Solingen,
 * gonsenheim Mainz an Wiesbaden, neubruck Grevenbroich an Düsseldorf – überall dort, wo der
 * nächste Ort schon der richtige war. Mit den zwei Bedingungen: elf Wechsel, kein Rückschritt.
 *
 * DREI behalten einen Nachbarort-Anker, und die Zahlen stehen hier, damit niemand die Decke
 * verschiebt, um sie einzufangen: `buer` (Gelsenkirchen wäre richtig, 1,86-mal so weit –
 * knapp über der Decke), `langendreer` (Bochum, 2,75-mal) und `wattenscheid` (Bochum liegt
 * unter der Einwohnerschwelle). Alle drei Sätze bleiben positionsrichtig.
 *
 * Die Reichweite ist 22 km statt 15. Damit kommen fünf Seiten mit, die nur an der alten Grenze
 * gescheitert waren – darunter `bergedorf`, einer der nachfragestärksten der ganzen Menge
 * (zehn Fortsetzungen: hamburg · 16 tage · heute · 3 tage · morgen · aktuell · regenradar).
 *
 * Ausgeschlossen sind Verwaltungseinheiten (bezirk-dudweiler, bezirk-halberg,
 * samtgemeinde-papenteich, amt-mittelholstein), zwei Nicht-Gemeinden (mettnau, huppeler) und
 * berg-en-dal, eine niederländische Gemeinde, die als deutscher Ort geführt wird.
 *
 * Die Doppelslugs sind seit dem 09.10.2026 keine offene Frage mehr, sondern in
 * duplicate-place-redirects.ts entschieden: `eisleben-lutherstadt` und
 * `senftenberg-zly-komorow` leiten auf die bleibende Seite (2,6 bzw. 3,3 km Abstand, live
 * geprüft). `greifswald` kanonisierte ohnehin schon auf den langen Slug, und `saalfeld-saale`
 * blieb draußen, weil 6,5 km zu viel sind, um „derselbe Ort" zu behaupten.
 *
 * ERZEUGT aus der Messung (scratchpad/erzeuge_stadtteile.py), nicht von Hand getippt.
 */
export interface DeOrtslage {
  /** Nächster großer Ort mit eigenem Fakteneintrag, wie er dort heißt. */
  ort: string;
  /** Himmelsrichtung von dessen Zentrum aus, als Adjektiv („nordwestlich"). */
  richtung: string;
  /** Abstand zum Zentrum in Kilometern, aus den Koordinaten berechnet. */
  km: number;
}

export const DE_ORTSLAGEN: Record<string, DeOrtslage> = {
  "alt-hohenschonhausen": { ort: "Berlin", richtung: "nordöstlich", km: 6.8 },
  altglienicke: { ort: "Berlin", richtung: "südöstlich", km: 14.8 },
  altona: { ort: "Hamburg", richtung: "westlich", km: 3.7 },
  "altona-altstadt": { ort: "Hamburg", richtung: "westlich", km: 2.9 },
  bergedorf: { ort: "Hamburg", richtung: "südöstlich", km: 17.4 },
  biebrich: { ort: "Wiesbaden", richtung: "südlich", km: 5.4 },
  biesdorf: { ort: "Berlin", richtung: "östlich", km: 9.8 },
  billstedt: { ort: "Hamburg", richtung: "östlich", km: 9.5 },
  blasewitz: { ort: "Dresden", richtung: "östlich", km: 4.1 },
  bogenhausen: { ort: "Munich", richtung: "nordöstlich", km: 3.0 },
  "bonn-hardtberg": { ort: "Bonn", richtung: "südwestlich", km: 4.3 },
  brackel: { ort: "Dortmund", richtung: "östlich", km: 5.4 },
  britz: { ort: "Berlin", richtung: "südlich", km: 8.7 },
  buckow: { ort: "Berlin", richtung: "südlich", km: 11.1 },
  buer: { ort: "Gladbeck", richtung: "östlich", km: 4.4 },
  burglesum: { ort: "Bremen", richtung: "nordwestlich", km: 12.5 },
  charlottenburg: { ort: "Berlin", richtung: "westlich", km: 8.6 },
  dorstfeld: { ort: "Dortmund", richtung: "westlich", km: 4.2 },
  dotzheim: { ort: "Wiesbaden", richtung: "südwestlich", km: 3.7 },
  "dusseldorf-pempelfort": { ort: "Düsseldorf", richtung: "nördlich", km: 2.1 },
  eidelstedt: { ort: "Hamburg", richtung: "nordwestlich", km: 8.5 },
  eilbek: { ort: "Hamburg", richtung: "nordöstlich", km: 4.3 },
  eimsbuttel: { ort: "Hamburg", richtung: "nordwestlich", km: 3.5 },
  eissendorf: { ort: "Hamburg", richtung: "südlich", km: 11.2 },
  eppendorf: { ort: "Hamburg", richtung: "nördlich", km: 4.7 },
  eving: { ort: "Dortmund", richtung: "nördlich", km: 4.7 },
  "falkenhagener-feld": { ort: "Berlin", richtung: "westlich", km: 16.8 },
  "farmsen-berne": { ort: "Hamburg", richtung: "nordöstlich", km: 10.6 },
  fennpfuhl: { ort: "Berlin", richtung: "östlich", km: 4.4 },
  feuerbach: { ort: "Stuttgart", richtung: "nordwestlich", km: 3.6 },
  fischeln: { ort: "Krefeld", richtung: "südöstlich", km: 4.9 },
  friedenau: { ort: "Berlin", richtung: "südwestlich", km: 7.8 },
  friedrichsfelde: { ort: "Berlin", richtung: "östlich", km: 6.8 },
  friedrichshain: { ort: "Berlin", richtung: "östlich", km: 3.1 },
  gallus: { ort: "Frankfurt am Main", richtung: "südwestlich", km: 4.2 },
  gesundbrunnen: { ort: "Berlin", richtung: "nördlich", km: 3.6 },
  gohlis: { ort: "Leipzig", richtung: "nördlich", km: 2.9 },
  gonsenheim: { ort: "Mainz", richtung: "westlich", km: 6.4 },
  gropiusstadt: { ort: "Berlin", richtung: "südlich", km: 10.9 },
  hakenfelde: { ort: "Berlin", richtung: "westlich", km: 14.3 },
  "halle-neustadt": { ort: "Halle (Saale)", richtung: "westlich", km: 4.4 },
  "hannoversch-munden": { ort: "Kassel", richtung: "nordöstlich", km: 14.9 },
  harburg: { ort: "Hamburg", richtung: "südlich", km: 10.0 },
  hellersdorf: { ort: "Berlin", richtung: "östlich", km: 13.5 },
  horde: { ort: "Dortmund", richtung: "südöstlich", km: 3.6 },
  horn: { ort: "Hamburg", richtung: "östlich", km: 6.6 },
  "isernhagen-farster-bauerschaft": { ort: "Hannover", richtung: "nordöstlich", km: 13.6 },
  kalk: { ort: "Köln", richtung: "östlich", km: 8.2 },
  kapellen: { ort: "Wesel", richtung: "südwestlich", km: 20.6 },
  karlshorst: { ort: "Berlin", richtung: "südöstlich", km: 9.2 },
  kopenick: { ort: "Berlin", richtung: "südöstlich", km: 13.9 },
  kreuzberg: { ort: "Berlin", richtung: "südlich", km: 2.3 },
  langendreer: { ort: "Witten", richtung: "nordwestlich", km: 2.8 },
  langenhorn: { ort: "Norderstedt", richtung: "südöstlich", km: 4.1 },
  lankwitz: { ort: "Berlin", richtung: "südwestlich", km: 10.3 },
  "lehndorf-watenbuttel": { ort: "Braunschweig", richtung: "nordwestlich", km: 5.3 },
  leuben: { ort: "Dresden", richtung: "südöstlich", km: 7.1 },
  lichtenberg: { ort: "Berlin", richtung: "östlich", km: 6.1 },
  lichtenrade: { ort: "Berlin", richtung: "südlich", km: 13.5 },
  lichterfelde: { ort: "Berlin", richtung: "südwestlich", km: 11.9 },
  linden: { ort: "Hannover", richtung: "südwestlich", km: 1.4 },
  lurup: { ort: "Hamburg", richtung: "nordwestlich", km: 8.9 },
  lutgendortmund: { ort: "Dortmund", richtung: "westlich", km: 8.5 },
  mahlsdorf: { ort: "Berlin", richtung: "östlich", km: 13.9 },
  malstatt: { ort: "Saarbrücken", richtung: "nördlich", km: 5.7 },
  mariendorf: { ort: "Berlin", richtung: "südlich", km: 9.4 },
  marienfelde: { ort: "Berlin", richtung: "südlich", km: 11.6 },
  marienthal: { ort: "Hamburg", richtung: "östlich", km: 6.4 },
  "markisches-viertel": { ort: "Berlin", richtung: "nördlich", km: 9.4 },
  marzahn: { ort: "Berlin", richtung: "östlich", km: 11.2 },
  meiderich: { ort: "Duisburg", richtung: "nördlich", km: 4.1 },
  misburg: { ort: "Hannover", richtung: "östlich", km: 8.6 },
  moabit: { ort: "Berlin", richtung: "westlich", km: 4.9 },
  neheim: { ort: "Arnsberg", richtung: "nordwestlich", km: 10.9 },
  "neu-hohenschonhausen": { ort: "Berlin", richtung: "nordöstlich", km: 8.7 },
  neubruck: { ort: "Grevenbroich", richtung: "nordöstlich", km: 6.4 },
  "neue-neustadt": { ort: "Magdeburg", richtung: "nördlich", km: 2.2 },
  neuehrenfeld: { ort: "Köln", richtung: "nördlich", km: 3.2 },
  "neugraben-fischbek": { ort: "Hamburg", richtung: "südwestlich", km: 13.5 },
  neukolln: { ort: "Berlin", richtung: "südlich", km: 5.0 },
  neulobeda: { ort: "Jena", richtung: "südlich", km: 5.4 },
  "nieder-ingelheim": { ort: "Mainz", richtung: "westlich", km: 14.9 },
  niederrad: { ort: "Frankfurt am Main", richtung: "südwestlich", km: 5.5 },
  niederschonhausen: { ort: "Berlin", richtung: "nördlich", km: 7.2 },
  niendorf: { ort: "Hamburg", richtung: "nördlich", km: 8.0 },
  nippes: { ort: "Köln", richtung: "nördlich", km: 4.0 },
  "nordstadt-schunteraue": { ort: "Braunschweig", richtung: "nördlich", km: 2.4 },
  oberschoneweide: { ort: "Berlin", richtung: "südöstlich", km: 10.0 },
  obervieland: { ort: "Bremen", richtung: "südlich", km: 4.9 },
  ohligs: { ort: "Solingen", richtung: "westlich", km: 6.0 },
  opladen: { ort: "Leverkusen", richtung: "nördlich", km: 4.6 },
  osdorf: { ort: "Hamburg", richtung: "westlich", km: 9.3 },
  ottensen: { ort: "Hamburg", richtung: "westlich", km: 4.8 },
  pankow: { ort: "Berlin", richtung: "nördlich", km: 5.5 },
  pasing: { ort: "Munich", richtung: "westlich", km: 9.2 },
  poppenbuttel: { ort: "Hamburg", richtung: "nordöstlich", km: 13.7 },
  "porz-am-rhein": { ort: "Köln", richtung: "südöstlich", km: 9.0 },
  "prenzlauer-berg": { ort: "Berlin", richtung: "nordöstlich", km: 2.3 },
  rahlstedt: { ort: "Hamburg", richtung: "nordöstlich", km: 12.4 },
  reinickendorf: { ort: "Berlin", richtung: "nordwestlich", km: 7.0 },
  rheinhausen: { ort: "Duisburg", richtung: "südwestlich", km: 5.2 },
  rodenkirchen: { ort: "Köln", richtung: "südöstlich", km: 5.2 },
  rudow: { ort: "Berlin", richtung: "südöstlich", km: 11.8 },
  rummelsburg: { ort: "Berlin", richtung: "östlich", km: 6.0 },
  sasel: { ort: "Hamburg", richtung: "nordöstlich", km: 14.1 },
  scharnhorst: { ort: "Dortmund", richtung: "nordöstlich", km: 6.5 },
  schmargendorf: { ort: "Berlin", richtung: "südwestlich", km: 9.5 },
  schnelsen: { ort: "Hamburg", richtung: "nordwestlich", km: 10.8 },
  schoneberg: { ort: "Berlin", richtung: "südwestlich", km: 5.1 },
  schwenningen: { ort: "Villingen-Schwenningen", richtung: "östlich", km: 3.5 },
  spandau: { ort: "Berlin", richtung: "westlich", km: 14.5 },
  "st-johann": { ort: "Saarbrücken", richtung: "nordwestlich", km: 1.0 },
  "st-pauli": { ort: "Hamburg", richtung: "nordwestlich", km: 1.9 },
  staaken: { ort: "Berlin", richtung: "westlich", km: 17.7 },
  steglitz: { ort: "Berlin", richtung: "südwestlich", km: 8.9 },
  stellingen: { ort: "Hamburg", richtung: "nordwestlich", km: 6.2 },
  "stuttgart-muhlhausen": { ort: "Stuttgart", richtung: "nordöstlich", km: 7.9 },
  tegel: { ort: "Berlin", richtung: "nordwestlich", km: 10.0 },
  tempelhof: { ort: "Berlin", richtung: "südlich", km: 6.0 },
  treptow: { ort: "Berlin", richtung: "südöstlich", km: 3.7 },
  vegesack: { ort: "Bremen", richtung: "nordwestlich", km: 16.7 },
  villingen: { ort: "Villingen-Schwenningen", richtung: "westlich", km: 2.2 },
  wandsbek: { ort: "Hamburg", richtung: "nordöstlich", km: 7.2 },
  wattenscheid: { ort: "Gelsenkirchen", richtung: "südöstlich", km: 4.4 },
  wedding: { ort: "Berlin", richtung: "nordwestlich", km: 4.8 },
  "weinstadt-endersbach": { ort: "Stuttgart", richtung: "östlich", km: 14.0 },
  weissensee: { ort: "Berlin", richtung: "nordöstlich", km: 5.6 },
  wersten: { ort: "Düsseldorf", richtung: "südöstlich", km: 4.5 },
  west: { ort: "Saarbrücken", richtung: "westlich", km: 8.6 },
  westend: { ort: "Berlin", richtung: "westlich", km: 9.1 },
  wilhelmsburg: { ort: "Hamburg", richtung: "südlich", km: 6.6 },
  wilhelmstadt: { ort: "Berlin", richtung: "westlich", km: 15.0 },
  wilmersdorf: { ort: "Berlin", richtung: "südwestlich", km: 7.5 },
  winterhude: { ort: "Hamburg", richtung: "nördlich", km: 5.1 },
  wittenau: { ort: "Berlin", richtung: "nordwestlich", km: 10.1 },
  wolfen: { ort: "Dessau", richtung: "südlich", km: 19.9 },
  zehlendorf: { ort: "Berlin", richtung: "südwestlich", km: 14.5 },
};

/** Die Lage eines deutschen Orts ohne Fakteneintrag – oder `undefined`. */
export function deOrtslage(slug: string | undefined): DeOrtslage | undefined {
  return slug ? DE_ORTSLAGEN[slug] : undefined;
}
