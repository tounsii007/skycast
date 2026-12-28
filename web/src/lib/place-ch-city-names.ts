// SCHWEIZER ORTSNAMEN AUF DEUTSCH UND FRANZÖSISCH — und nur auf diesen beiden.
//
// ── WARUM ES DIESE DATEI GIBT ────────────────────────────────────────────────────────────────
//
// `place-major-exonyms.ts` ist ausdrücklich für die neun SEO-Sprachen gebaut, die in einer
// NICHT-lateinischen Schrift rendern (zh, ja, ko, ar, fa, el, ru, uk, bg). Für die Schweizer
// Städte führt sie deshalb kein `de`- und kein `fr`-Feld, und `localizedCity` löst
// `entry[locale] ?? entry.en ?? raw` auf. Übrig bleibt der rohe Datenbankname — auf der
// deutschen wie auf der französischen Seite.
//
// Am 08.10.2026 stand deshalb auf `/fr/weather/switzerland/sitten` die Überschrift
// „Météo à Sitten“. Das ist nicht bloß unschön, es ist der teuerste messbare Einzelfehler der
// Schweizer Fläche:
//
//     Google Trends, geo=CH, 12 Monate, gemeinsamer Anker `wetter` = 56,3
//
//     meteo sion          43,8        meteo sitten          0
//     wetter sion          4,7        wetter sitten         0
//     wetter st gallen    13,6        wetter sankt gallen   0
//
// „Sitten“ hat in BEIDEN Landessprachen null Nachfrage, während `meteo sion` in der
// Größenordnung des Grundworts `wetter` selbst liegt. „Sankt Gallen“ ebenso null, während
// „st gallen“ bei 13,6 liegt. Die Seite trug beide Formen, in beiden Sprachen.
//
// ── WIE ENG DAS TOR IST ──────────────────────────────────────────────────────────────────────
//
// Die Zeilen gehen nach `CC_EXONYMS` (place-i18n), also in die Tabelle, die auf `name|LAND`
// schlüsselt und VOR jeder anderen Auflösung gelesen wird. Damit gilt jede Zeile ausschließlich
// für die Schweiz: „Zug“ bleibt in Deutschland Zug, „Emmen“ in den Niederlanden Emmen.
//
// Jede Zeile trägt `en` AUF DEM HEUTIGEN WERT — also auf dem rohen Datenbanknamen, den die
// englische Seite am 08.10.2026 nachweislich rendert (live gemessen, nicht erschlossen). Weil
// `CC_EXONYMS` auf `own[locale] ?? own.en` auflöst, ändert sich damit für Englisch nichts und
// für die 32 übrigen Sprachen ebenfalls nichts — sie fallen weiter auf denselben Namen zurück
// wie bisher. Geändert wird genau `de` und `fr`, so wie beauftragt.
//
// DIE URL BLEIBT. `citySlug` liest den Datenbanknamen, nicht diese Tabelle; `/…/sitten` bleibt
// `/…/sitten` und bleibt selbstkanonisch. Eine Umbenennung des Slugs wäre eine Umzugsfrage mit
// eigener Risikolage (siehe seo-url-renames) und steht hier bewusst nicht.
//
// ── WARUM GERADE DIESE FORMEN ────────────────────────────────────────────────────────────────
//
// Nicht geraten, sondern am 08.10.2026 über die Google-Autovervollständigung (`hl=fr&gl=CH`,
// beide Schreibweisen je Ort) gegeneinander gemessen. Entschieden hat nicht der Geschmack,
// sondern ob die Fortsetzungsliste überhaupt den richtigen ORT meint:
//
//     „meteo Biel“   → meteo biel espagne · meteo biel aragon · meteo biel zaragoza
//     „meteo Bienne“ → meteo bienne samedi · dimanche · 15 jours · suisse · landi · radar
//
//     „meteo Thun“   → meteo thun saint martin · meteo thun saint amand · meteo thun l'évêque
//     „meteo Thoune“ → meteo thoune suisse · 15 jours · demain · heure par heure
//
//     „meteo Sitten“ → meteo sitten · weather sitten · metro sitten · meteo rifugio sitten
//     „meteo Sion“   → meteo sion suisse · meteo sion valais · météo sion 15 jours · demain
//
// Die deutsche Form „Biel“ führt also nach Aragonien und „Thun“ nach Nordfrankreich. Bei
// Schaffhausen entscheidet Google selbst: für BEIDE Schreibweisen ist „meteo schaffhouse
// suisse" der erste Vorschlag.
//
// ── ZWEI ORTE, DIE BEWUSST NICHT EINGEDEUTSCHT WERDEN ────────────────────────────────────────
//
// `Fribourg` und `Neuchâtel` behalten ihre französische Form AUCH auf der deutschen Seite,
// obwohl „Freiburg“ und „Neuenburg“ existieren. Grund ist gemessen, nicht höflich: in der
// deutschen Autovervollständigung übernimmt jeweils der DEUTSCHE Namensvetter die ganze Liste —
// „wetter freiburg im breisgau“, „wetter neuenburg am rhein“ —, und die Schweizer Orte tauchen
// nur mit dem Zusatz „schweiz“ auf. Das Exonym führte hier also an den falschen Ort.
/**
 * Eine Zeile trägt den Namen, wie ihn der Ortsspeicher führt (`en`), und die beiden Formen, die
 * geändert werden. Absichtlich KEIN offener `Record<string, string>`: mehr als diese drei Felder
 * soll hier niemand eintragen, weil jede weitere Sprache eine eigene Messung bräuchte.
 */
export interface ChCityName {
  /** Der rohe Name aus dem Ortsspeicher — zugleich der Schlüssel und der Rückfallwert. */
  readonly en: string;
  readonly de: string;
  readonly fr: string;
}

/**
 * Schlüssel ist der NAME, wie ihn der Ortsspeicher führt (identisch mit `en` in jeder Zeile).
 * Ein Ort ohne Zeile rendert unverändert weiter — die Tabelle ist eine Ergänzung, kein Filter.
 */
export const CH_CITY_NAMES: readonly ChCityName[] = [
  // ── Die beiden gemessenen Nullnachfrage-Namen ──────────────────────────────────────────────
  // Sion ist der Hauptort des Wallis und heißt auf Deutsch heute ebenfalls Sion; „Sitten“ ist
  // die historische Form, die außerhalb von Urkunden niemand mehr tippt (wetter sitten: 0).
  { en: "Sitten", de: "Sion", fr: "Sion" },
  // Die Abkürzung mit Punkt ist die Schweizer Schreibung und die gemessene Suchform (13,6
  // gegen 0). Französisch schreibt Saint-Gall, und die Autovervollständigung führt von
  // „Sankt Gallen“ aus selbst dorthin („meteo saint gall“, „meteo st gall“).
  { en: "Sankt Gallen", de: "St. Gallen", fr: "Saint-Gall" },

  // ── Deutsch bleibt, Französisch bekommt seine Form ─────────────────────────────────────────
  { en: "Luzern", de: "Luzern", fr: "Lucerne" },
  { en: "Chur", de: "Chur", fr: "Coire" },
  { en: "Thun", de: "Thun", fr: "Thoune" },
  { en: "Zug", de: "Zug", fr: "Zoug" },
  { en: "Schaffhausen", de: "Schaffhausen", fr: "Schaffhouse" },
  { en: "Bellinzona", de: "Bellinzona", fr: "Bellinzone" },
  // Der amtliche Name der zweisprachigen Stadt ist „Biel/Bienne“, und die deutsche Seite behält
  // ihn: er TRÄGT die gemessene Suchform „Biel“ (wetter biel: 45,8) und ist zugleich, was SRF
  // Meteo und die Stadt selbst schreiben. Die französische Seite schreibt Bienne.
  { en: "Biel/Bienne", de: "Biel/Bienne", fr: "Bienne" },
];
