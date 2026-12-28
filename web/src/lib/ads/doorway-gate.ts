// Darf diese Ortsseite Werbung tragen? — die Brueckenseiten-Frage, als pruefbare Funktion.
//
// WARUM ES DAS GIBT. Googles AdSense-Pruefung lehnte weathervio.com am 02.10.2026 als
// „Minderwertige Inhalte" ab. Im Pruefcrawl vom 01.10. stehen achtzehn benachbarte Orte des
// Silicon Valley hintereinander — Cupertino, Saratoga, Los Altos, Los Gatos, Palo Alto,
// Sunnyvale, Santa Clara, Menlo Park … Cupertino gegen Saratoga sind 88 % wortgleich in
// gleicher Reihenfolge, und ihre Luftguete (63 US AQI · PM2.5 8 · PM10 11 · O₃ 82) wie ihre
// Sonnenzeiten (07:11 / 18:37) sind ZEICHENGLEICH. Bei unter zehn Kilometern Abstand kommen
// beide Seiten aus demselben Modellpunkt; es gibt schlicht kein zweites Wetter zu melden.
//
// In der Ortsdatenbank gemessen (11.10.2026): von 26.987 nicht geschatteten Orten ab 20.000
// Einwohnern haben
//   9.044 einen GROESSEREN indexierten Nachbarn unter 10 km   (34 %)
//  15.797 unter 25 km                                          (59 %)
//  20.875 unter 50 km                                          (77 %)
// und von den 9.044 tragen 8.837 kein handgeschriebenes Portraet. Das ist kein Randfall,
// sondern ein Drittel des Stadtkorpus — genau das Muster, das Google Brueckenseiten nennt.
//
// DIE REGEL. `AdsAllowedContext` war fuer „monetize only what we index" gebaut. Hier wird sie
// weitergedacht zu „monetize only what says something of its own":
//
//     eigener Absatz  ODER  kein groesserer Nachbar in der Naehe  →  Anzeigen.
//
// Der INDEX bleibt ausdruecklich unberuehrt. Diese Seiten behalten ihren Suchverkehr und ihre
// Verlinkung; sie tragen nur keine Werbung mehr. Das ist der Teil, der ohne Abwaegung richtig
// ist — eine Anzeigenpruefung darf auf keiner duennen Seite MIT Werbung landen. Den Index zu
// kuerzen waere eine Geschaeftsentscheidung und gehoert nicht in eine Hilfsfunktion.
//
// WAS „EIGENER ABSATZ" HEISST. Nicht nur die 1.643 handgeschriebenen Portraets aus
// city-desc-overrides, sondern die ganze Kette, die CityWeather ohnehin durchlaeuft: de-, fr-,
// it-, es-, pt-, br-, nl-, pl-, ja-, el-, fi-, sv-, da-, ru-, tr-, luso-, maghreb- und
// nafrica-en-city-copy — und seit dem 11.10.2026 die drei englischen Korpora us-, gb- und
// au-city-copy, deren Ansicht `weather` an diesem Tag nachgetragen wurde (v1.41.11 bis
// v1.41.13), plus en-city-districts (v1.41.14) als letzte Stufe. Ein Ort mit eigenem Satz in
// SEINER Sprache zaehlt, auch wenn er kein englisches Portraet hat.
//
// Die Nachtraege verschieben die Zahl oben NICHT nach unten, sondern stellen sie richtig:
// 1.816 US-, 381 britische und 57 australische Orte besassen ihren geprueften Absatz schon,
// er wurde auf der Hauptseite nur nicht gezeichnet. Fuer den Teil von ihnen, der einen
// groesseren Nachbarn unter 10 km hat, war dieses Tor also zu streng — wie gross dieser Teil
// ist, haengt an der Ortsdatenbank und ist hier nicht gemessen.

/** Das Noetigste eines Ortes fuer diese Frage — absichtlich nicht `City`, damit die Regel
 *  ohne den halben Ortsspeicher pruefbar ist. */
export interface DoorwayPlace {
  lat: number;
  lon: number;
  pop: number;
}

/**
 * Ab welcher Naehe ein groesserer Nachbar diese Seite zur Vorstadtseite macht.
 *
 * Zehn Kilometer, und die Zahl ist gemessen, nicht gegriffen: darunter liefern beide Orte
 * denselben Modellpunkt (Cupertino und Saratoga meldeten am 10.10.2026 dieselbe Luftguete
 * Zeichen fuer Zeichen). Bei 25 km waeren es 15.797 statt 9.044 Orte — darunter dann auch
 * Nachbarn mit eigenem Wetter, etwa Kuesten- gegen Binnenlage.
 */
export const DOORWAY_RADIUS_KM = 10;

/** Entfernung in Kilometern (Haversine). Eigene Kopie, damit dieses Modul nichts aus der
 *  SEO-Schicht zieht — die Formel ist vier Zeilen und steht im Repo ohnehin fuenfmal. */
export function doorwayDistanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLon = (bLon - aLon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Hat dieser Ort einen GROESSEREN Nachbarn in Brueckenseiten-Naehe? */
export function hasBiggerNeighbourNear(
  place: DoorwayPlace,
  nearby: readonly DoorwayPlace[],
  radiusKm = DOORWAY_RADIUS_KM,
): boolean {
  return nearby.some(
    (n) => n.pop > place.pop && doorwayDistanceKm(place.lat, place.lon, n.lat, n.lon) < radiusKm,
  );
}

/**
 * Darf die Ortsseite Werbung tragen?
 *
 * `nearby` ist die Liste, die die Seite ohnehin geholt hat. Ihr Boden ist
 * SECONDARY_CITY_MIN_POP (50.000), sie sieht einen groesseren Nachbarn zwischen 20.000 und
 * 50.000 also NICHT — nachgemessen 1.228 der 9.044 Faelle (14 %). Das sind Kleinstadtpaare,
 * nicht das Vorstadt-Muster, das die Pruefung gesehen hat; und die Abfrage dafuer umzubauen
 * haette ihre Radiusleiter verstellt. Die Luecke ist bekannt und bewusst.
 *
 * Eine LEERE Nachbarliste heisst „keine Nachbarn" und damit erlaubt. Das ist richtig so: faellt
 * die Ortsschnittstelle aus, soll nicht stillschweigend die Werbung der halben Welt verschwinden.
 * Der umgekehrte Fehler — ein Ausfall schaltet Anzeigen AUS, wo sie hingehoeren — waere der
 * teurere, weil ihn niemand bemerkt.
 */
export function cityAdsAllowed(
  place: DoorwayPlace,
  nearby: readonly DoorwayPlace[],
  hasOwnProfile: boolean,
  radiusKm = DOORWAY_RADIUS_KM,
): boolean {
  if (hasOwnProfile) return true;
  return !hasBiggerNeighbourNear(place, nearby, radiusKm);
}
