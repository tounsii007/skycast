# 0008 — Der Wetter-Hero und die Ortsbilder

- Status: accepted
- Date: 2026-09-21
- Baut auf [0005](0005-css-variable-design-system-dark-first.md) (Tokensystem) und
  [0007](0007-java-sole-data-tier.md) (Java als einzige Datenschicht) auf.

## Kontext

Die Übersicht und die Ortsseite zeigten dieselben Werte in zwei Formensprachen: die
eine eine Client-Glaskarte mit einem Raster aus bis zu sieben visualisierten Kacheln,
die andere eine serverseitige Faktenkarte mit einem `<dl>`. Wer beide nacheinander
öffnete, sah zwei Anwendungen.

Die Vorgabe für den Umbau verlangte eine Fläche, die „Atmosphäre + Wetter + Ort"
zusammen zeigt statt vieler gleichwertiger Datenkarten — mit einem Ortsfoto als
Grund, wo eines existiert, und einem gestalteten Wetterverlauf, wo keines existiert.

Drei Randbedingungen entschieden die Bauform:

1. **Die Ortsseiten sind die meistbesuchte Gattung des Hauses** (~232.000 URLs, ISR).
   Alles, was ihren Renderpfad verlängert oder sie aus der ISR nimmt, kostet dort am
   meisten.
2. **Die Bildquellen sind kontingentiert.** Pexels erlaubt 200 Anfragen je Stunde
   (Doku, 20.09.2026). Eine Suche je Seitenaufruf wäre das Kontingent nach acht
   Minuten Betrieb.
3. **Die beiden Flächen leben in verschiedenen Welten.** Die Ortsseite ist ein
   Server-Baum mit `seoDict(lang)`, die Übersicht ein Client-Baum mit `useLocale()`.

## Entscheidung

### Gemeinsame Bauteile, präsentational

`WeatherHero`, `HourlyForecast`, `TodayConditions`, `WeatherAlertBanner` und
`WeatherRadarPreview` liegen unter `components/weather/` und werden von BEIDEN
Flächen benutzt. Sie **übersetzen nichts und rechnen keine Einheiten um** — sie
bekommen fertige Zeichenketten.

Der Grund ist Randbedingung 3: ein Bauteil, das sich selbst übersetzt, müsste eine
der beiden Welten wählen, und die andere bekäme englischen SSR-Text. Dass der
Aufrufer auch die WERTE formatiert, fällt dabei mit ab: die Übersicht kennt die
Einheitenwahl des Besuchers, die Ortsseite rechnet metrisch.

**Über die Grenze gehen nur serialisierbare Daten.** Keine Funktionen: React lässt
sie nicht von einer Server- an eine Client-Komponente, und der Versuch hat die
Ortsseite bei jedem Aufruf geworfen — bei HTTP 200, weil die Fehlergrenze ihn auffing.

### Achtzehn Themen statt Bedingungsketten

`lib/weather/themes.ts` ist die eine Tabelle für die Farbwelt des Hero: acht
`WeatherKind` × Tag/Nacht plus zwei temperaturabgeleitete. `WeatherKind` bleibt bei
acht — `HEAVY_RAIN`, `EXTREME_HEAT` und `COLD` als neue Kinds hätten `GRADIENTS`,
`DARK_VEIL`, `ACCENT_FOR_KIND`, 34 Sprachtabellen und die Flutter-Parität hinter sich
hergezogen, für eine Unterscheidung, die kein WMO-Code hergibt.

Jedes Thema trägt **zwei Oberflächen**, `photo` und `fallback`. Text auf einem Foto
ist hell und dunkel geschützt; der Schnee- und der Nebelverlauf sind hell und tragen
dunkle Schrift. Ein Kontrastwächter (91 Fälle) misst jede Oberfläche gegen ihre
schlechteste Grundfläche.

### Das Bild ist nie im Renderpfad

`resolveLocationHero` liest **ausschließlich die eigene Ablage** und antwortet sofort
— mit dem gespeicherten Bild oder mit „Wetterverlauf". Ist über den Ort noch nichts
bekannt, stößt es die Suche im Hintergrund an und antwortet trotzdem sofort.

Die Ablage hat vier Stufen: kuratiert (Quelltext) → Prozess → Redis (180 Tage) →
Postgres über die Java-`api`. Die letzte ist der Boden: Redis ist ein
Zwischenspeicher, und ohne sie wären nach einem FLUSHALL ~232.000 Orte wieder
unbekannt — bei 200 Anfragen je Stunde über einen Monat Arbeit.

**Ein Fehltreffer ist ein Eintrag.** Ohne diese Unterscheidung fragt jeder Aufruf
einer bildlosen Ortsseite erneut an, und das Kontingent gehört dauerhaft den Orten,
für die es ohnehin kein Bild gibt — der Mehrheit.

**Aber nur nach einer echten Suche.** Ein Fehltreffer entsteht auch bei einer
Nachprüfung, und die kann aus Gründen leer ausgehen, die mit dem Ort nichts zu tun
haben: Budget alle, Anbieter im Rückzug, Netz weg. Weil der Fehltreffer jede weitere
Suche für `MISS_TTL_S` abhält, macht er sich in diesem Fall selbst haltbar — gemessen
am 21.09.2026 an Marburg, dessen gutes Bild dabei verschwand. Zwei Hälften halten das
auseinander: `lookup` merkt sich über `canAsk` (lesend, verbraucht nichts), ob
überhaupt ein Anbieter fragen durfte, und `putHeroMiss` ersetzt nie ein vorhandenes
Bild.

### Das Budget zählt Anfragen, nicht Orte

Genommen wird es dort, wo die Anfrage entsteht — in den Anbietern, je Abruf. Der
Resolver prüft nur noch den Rückzug. Eine Einheit je ORT war eine Fehlmessung: beide
Anbieter stellen mehrere Abrufe je Auflösung (bis zu drei Suchbegriffe, bis zu drei
Radien), sodass ein Budget von 60 bis zu 180 Anfragen gegen ein Kontingent von 200 je
Stunde zuließ. Der Zähler hieß „Anfragen" und zählte etwas anderes.

### Der Browser sieht keinen Dritten

Bilder laufen über `/api/photo/<cc>/<slug>`, den eigenen Proxy. Die Adresse trägt den
ORTSSCHLÜSSEL, nicht das Ziel: holen lässt sich nur, was der Resolver selbst gefunden
und gespeichert hat. Das hält `img-src 'self'` und die Linie aus ADR-0007, dass jede
externe Quelle serverseitig erreicht wird. `PEXELS_API_KEY` ist serverseitig; die
Anbietermodule tragen `server-only`.

### Die Enzyklopädie weiß, welches Bild für einen Ort steht

Vor jeder Suche wird der **Wikipedia-Artikel des Ortes** gefragt: sein Leitbild ist fast
immer das Wahrzeichen. Eine Suche beantwortet „welche Bilder zeigen diesen Ort"; die
Enzyklopädie beantwortet „welches Bild STEHT für diesen Ort" — und das ist die Frage, die
ein Hero stellt. Gemessen am 21.09.2026: Marburg → Schloss, Paris → Eiffelturm, Tunis →
Zitouna, Agra → Taj Mahal, Sydney → Opera House. Was die Suche für dieselben Orte lieferte:
eine Eingangshalle, ein Rathaus, ein Skateboard-Foto.

Der ganze Schutz ist die **Koordinatenprüfung**: der Titel „Washington" führt zum
Bundesstaat, „Springfield" nach irgendwo. Der Artikel trägt Koordinaten; liegen sie mehr als
25 km entfernt, wird der Weg gar nicht gegangen. Das Leitbild läuft danach durch dieselben
Ausschlüsse wie jeder andere Kandidat — Format, Auflösung, Bildart, Herkunft.

Heißt der Ort wie sein Land (Luxemburg, Dschibuti, Kuwait, Panama), wird zusätzlich
`<Ort> City` gefragt — der Artikel „Luxembourg" ist das Land, seine Koordinate liegt zu weit weg.

### Weltsonde (21.09.2026)

Die Auswahl lief gegen **444 Orte**: alle 203 Hauptstädte (Wikidata) und 241 Städte über
drei Millionen Einwohner. Ergebnis nach vier Korrekturrunden: 200 von 203 Hauptstädten und
236 von 241 Großstädten mit Bild (Leitbild 52 %, Textsuche 39 %, Geosuche 4 %). Ohne Bild
bleiben Orte, für die Commons nur Falsches hat (Ramallah, Ciudad de la Paz, Paramaribo, Qiqihar,
Xiaogan, Dazhou, Guang'an, Cần Thơ) — dort
ist der Wetterverlauf die richtige Antwort. Die Klassen, die die Sonde fand und die jetzt
ausgeschlossen sind: Veranstaltungen, Notlager, Entwürfe, Aufnahmen aus dem All, Karten
(auch als PNG — PNG ist ganz ausgeschlossen), Tiere, Gegenstände, Schriftstücke, Flugzeuge;
Bahnhöfe und Schulen werden nur abgewertet. Szenenwörter zählen an Wortgrenzen („Imports"
ist kein Hafen), der Pinyin-Trenner gehört zum Namen („Guang'an" ≠ „Fo Guang Shan").

### Qualität ist ein Veto, keine Abwertung

Ein Kandidat wird über Seitenverhältnis, Auflösung, Titel und Entfernung **gewichtet
gemittelt**, nicht addiert — sonst bekäme jeder Pexels-Treffer die Nähe-Punkte
geschenkt, die nur die Geosuche verdienen kann.

Zwei harte Regeln stehen davor:

- Commons wird zuerst über den **Text** gefragt (`<Ort> <Land> skyline`), erst danach
  über die Koordinaten. Für eine Metropole ist die Geosuche die schwache Quelle —
  dieselbe Datenbank antwortet auf „Cairo Egypt skyline" mit 4000 px breiten
  Stadtansichten. Die Geosuche bleibt der Weg für die kleinen Orte (§11), für die kein
  Stockdienst etwas hat.
- Ein Treffer aus der Commons-**Geosuche** muss den Ortsnamen oder ein Szenenwort im
  Titel tragen. Die Geosuche liefert alles, was in der Nähe hochgeladen wurde, und
  Commons ist ein Medienarchiv.
- Ein Titel, der die **Bildart** nennt (`infographic`, `diagram`, `poster` …), ist ein
  Veto. Format und Auflösung wiegen zusammen mehr als der Titel je kann; eine
  Abwertung reichte nicht.

- Geprüft wird die Beschreibung **und der Dateiname**. Die Beschreibung steht in der
  Sprache dessen, der sie geschrieben hat, und eine Sperrliste kann nicht in 300
  Sprachen geführt werden; der Dateiname ist knapper, meist englisch und trägt die
  Jahreszahl. Dazu ist jede Jahreszahl vor 1970 ein Veto: ein Bild von 1880 zeigt nicht
  das Wetter von heute — ob es ein Gemälde ist oder eine echte Aufnahme, macht für einen
  Wetter-Hero keinen Unterschied. NICHT im Veto: `statue`, `sculpture`, `portrait`. Die
  Freiheitsstatue ist das beste Bild, das New York hat.

- Ohne Koordinatenbindung zählt nur der **Dateiname**. Die Beschreibung ist ein Fließtext
  und nennt gern die Gegend statt des Ortes — „Benidorm is a VALENCIAN coastal town" machte
  ein Bild aus Benidorm zum Bild von Valencia, 140 km weiter.
- Steht hinter dem Ortsnamen ein **fremder Landesname**, ist es ein anderer Ort
  („Valencia, Venezuela"). Ausgenommen „georgia" — der US-Bundesstaat heißt wie das Land.
- Ein Ortsname unmittelbar hinter einem **Verwaltungswort** („País Valencià", „Province of
  Bergamo") benennt die Region, nicht den Ort. Steht der Ort zuerst, bleibt er gültig. Diese
  Falle wartet bei jeder Stadt, die heißt wie ihre Region.

Alle Regeln haben einen gemessenen Anlass, und sie sind in dieser Reihenfolge
entstanden — jede Korrektur deckte die nächste auf. Der Hero von Kairo war am
21.09.2026 nacheinander: eine Ablaufgrafik zum Verfassungsreferendum, ein Foto einer
Versammlung auf dem Tahrir-Platz, ein Ölbild von 1880 (Beschreibung niederländisch,
also an jeder englischen Liste vorbei), Garbage City (weil die Hero-Route keine
Einwohnerzahl kannte und `?? 0` daraus ein Dorf machte) und schließlich „View of Cairo
from Azhar Park".

Damit eine spätere Verschärfung die bereits aufgelösten Orte erreicht, trägt jeder
Eintrag eine **Regelversion**. Ein Eintrag aus einer älteren Fassung wird weiter
angezeigt, aber im Hintergrund nachgeprüft; von Hand bestätigte nie.

### Rot gehört der Behörde

`lib/alerts.ts` leitet aus der reinen Vorhersage Meldungen ab und gibt dem
abgeleiteten Gewitter `severity: "warning"`. `tierOf` deckelt jede abgeleitete Meldung
bei Orange. Ein Gewitter im Wettercode heißt „es gewittert"; rot heißt „eine Behörde
hat gewarnt", und wer beides gleich färbt, entwertet das erste.

## Konsequenzen

- Eine Änderung an der Farbwelt ist eine Änderung an einer Tabelle, nicht an
  Bedingungsketten in zwei Bauteilen.
- Die Kachel-Visualisierungen der Übersicht (Kompass, Ring, Sparkline, Skala) sind aus
  dem Hero verschwunden. Sie leben in `MetricViz` weiter und stehen den Fachansichten
  zur Verfügung — auf der Übersicht sind es jetzt vier Werte in einer Glasleiste. Das
  ist der Preis der gemeinsamen Form und war eine Abwägung, keine Auslassung.
- Ohne `WEATHERVIO_BACKEND_ORIGIN` ist die dauerhafte Stufe inert; ohne
  `PEXELS_API_KEY` bleibt allein Commons, und dessen Geosuche ist für eine Metropole
  eine schwache Quelle. Für die wichtigsten Orte ist die **kuratierte Tabelle** die
  vorgesehene Antwort (`lib/images/curated.ts`), und sie ist absichtlich leer
  ausgeliefert: ein erfundener Eintrag wäre eine erfundene Quellenangabe.
- **Unbekannt ist nicht null.** Die Suchbegriffe hängen an der Ortsgröße, und eine
  fehlende Einwohnerzahl landet in der MITTE, nicht unten. Der Fall ist nicht exotisch:
  fällt der Ortsspeicher aus, antwortet der Geokode-Rückfall mit einem Stumpf, dessen
  Einwohnerzahl 0 ist — und dann suchte die Seite jeder Stadt nach einem Dorf.
- **Die Tagesliste ist absichtlich NICHT zusammengelegt.** Hero, Stundenleiste,
  Heute-Karte, Warnbanner und Niederschlagsmodul sind gemeinsame Bauteile (§43); die
  16-Tage-Liste ist es nicht. `TenDay` (Übersicht) ist ein Client-Bauteil, das drei Tage
  aus dem Kontext liest und beim Aufklappen mit framer-motion arbeitet;
  `CityForecastDays` (Ortsseite) rendert serverseitig, crawlbar, beliebig viele Tage, mit
  einer eigenen Stundentafel je Tag. Beide sind 251 Zeilen und teilen die Form, nicht das
  Verhalten. Die Zusammenlegung der STUNDENleiste hat gezeigt, was das kostet: das
  fehlende `overflow-hidden` der alten Karte machte die Startseite auf dem Telefon
  1.670 px breit, und gefunden wurde das erst im Vergleich mit der Live-Seite. Denselben
  Einsatz fuer die weniger prominente Tagesliste zu wiederholen, ist die schlechtere
  Wette — die Entscheidung steht hier, damit sie eine Entscheidung bleibt und kein
  Versehen wird. Seit v1.33.36 teilen sie aber ihre TEILE (`weather/DayParts`): den
  Temperaturbalken, die Detailkachel und die Hitzeregel aus `lib/hot`. Vorher stand jedes
  davon zweimal da, mit kleinen Abweichungen — eine eigene 33-°C-Schwelle, zwei
  Balkenhöhen, ein Symbol ohne `aria-hidden`. Zusammengelegt ist, was gleich aussehen muss;
  getrennt bleibt, was sich verschieden verhält.
- Die Quellenangabe ist Pflicht, nicht Zierde. Sie steht leise am unteren Rand des
  Hero, mit zwei Links — Fotograf und Dienst —, und darf nicht entfernt werden.
