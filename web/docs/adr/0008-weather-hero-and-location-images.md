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

### Der Browser sieht keinen Dritten

Bilder laufen über `/api/photo/<cc>/<slug>`, den eigenen Proxy. Die Adresse trägt den
ORTSSCHLÜSSEL, nicht das Ziel: holen lässt sich nur, was der Resolver selbst gefunden
und gespeichert hat. Das hält `img-src 'self'` und die Linie aus ADR-0007, dass jede
externe Quelle serverseitig erreicht wird. `PEXELS_API_KEY` ist serverseitig; die
Anbietermodule tragen `server-only`.

### Qualität ist ein Veto, keine Abwertung

Ein Kandidat wird über Seitenverhältnis, Auflösung, Titel und Entfernung **gewichtet
gemittelt**, nicht addiert — sonst bekäme jeder Pexels-Treffer die Nähe-Punkte
geschenkt, die nur die Geosuche verdienen kann.

Zwei harte Regeln stehen davor:

- Ein Treffer aus der Commons-**Geosuche** muss den Ortsnamen oder ein Szenenwort im
  Titel tragen. Die Geosuche liefert alles, was in der Nähe hochgeladen wurde, und
  Commons ist ein Medienarchiv.
- Ein Titel, der die **Bildart** nennt (`infographic`, `diagram`, `poster` …), ist ein
  Veto. Format und Auflösung wiegen zusammen mehr als der Titel je kann; eine
  Abwertung reichte nicht.

Beide Regeln haben einen gemessenen Anlass: der Hero von Kairo war am 21.09.2026 eine
Ablaufgrafik zum Verfassungsreferendum, technisch einwandfrei.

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
- Die Quellenangabe ist Pflicht, nicht Zierde. Sie steht leise am unteren Rand des
  Hero, mit zwei Links — Fotograf und Dienst —, und darf nicht entfernt werden.
