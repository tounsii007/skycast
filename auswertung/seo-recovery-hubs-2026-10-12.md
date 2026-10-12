# Teil 5: die Ansichts-Hubs — 28 gemessen, ein Befund

Stand: 12.10.2026 · `main` v1.41.19 · **ausgeliefert v1.40.94** · Messung über das Dateisystem,
sequenziell gegen die Produktion und im Browser

Der Auftrag verlangt für Teil 5 ausdrücklich eine **Übersicht aus dem Dateisystem** statt aus
seiner eigenen Beispielliste. Damit fängt dieser Bericht an.

---

## 1. Die tatsächlichen Seitenfamilien: 107

```
find "src/app/(en)" -name page.tsx | …  →  107 Familien
```

Darunter die im Auftrag genannten (Pollen, Luftqualität, UV, Regen-Nowcast, Unwetter,
Hochwasser, Fluss, Strand, Berg, Ski/Surf, Flughafen, Event, News, Vergleich, Reisewetter) und
etliche, die er nicht nennt: `/weather-records`, `/weather-copilot`, `/professional-weather`,
`/aviation-weather`, `/surf-spots`, `/mountains`, `/best-weather-for-*` (fünf Aktivitäten),
`/weather-map-forecast/<cc>`, `/air-quality-history`, `/heat-stress`, `/forecast-confidence`,
`/soaring-weather`, `/wind-energy`, `/farming-weather`, `/fire-weather`, `/solar-weather`.

---

## 2. Der Durchlauf über 28 Hubs

Sequenziell, mit zwei Sekunden Pause, Browser-User-Agent, englische Sprachpräferenz. Gemessen
wurde **aus dem ausgelieferten Server-HTML** — also das, was ein Crawler ohne JavaScript sieht:
Status, Robots, Bytes, `<h2>`-Zahl, Tabellenzeilen, Ladezustände, „keine Daten"-Floskeln und
die `@type`-Liste der Strukturdaten.

**Ergebnis: 28 von 28 antworten mit 200.** Kein 404, kein 5xx, keine leere Hülle.

### 2.1 Dauerhafte Ladezustände: keine

Das Server-HTML enthält auf etlichen Hubs zwei Treffer für Ladezustand-Muster. Im Browser
nachgesehen (`/pollen`, nach 8 Sekunden):

```
aria-busy="true"   0
.animate-pulse     0
„no data" o. ä.    0
sichtbarer Text    4.217 Zeichen, 8 Zwischenüberschriften
```

Die Platzhalter im HTML lösen sich also auf. **Der im Auftrag befürchtete dauerhafte
Ladezustand liegt auf dieser Stichprobe nicht vor.**

### 2.2 `WebApplication` + `Offer`: geprüft, und in Ordnung

Fast jeder Vertikal-Hub deklariert `WebApplication` mit einem `Offer`. Das sah nach derselben
Klasse aus wie das `NewsArticle` auf den Ranglisten — ist es aber nicht:

```json
"applicationCategory": "WeatherApplication",
"browserRequirements": "Requires JavaScript.",
"isAccessibleForFree": true,
"offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
"featureList": ["Grass, birch, alder, mugwort, ragweed & olive pollen", …]
```

Das ist das übliche Muster für ein kostenloses Web-Werkzeug, die Kategorie ist ein echter
schema.org-Wert, die `browserRequirements` sind ehrlich, und die `featureList` beschreibt
Funktionen, die die Seite hat. **Kein Befund.** Notiert, weil die Mustererkennung hier in die
Irre geführt hätte.

### 2.3 Vier `noindex`-Hubs: eine dokumentierte Entscheidung, kein Defekt

```
/mountain-weather      noindex, follow   211.557 Bytes
/forecast-confidence   noindex, follow   212.495
/wind-energy           noindex, follow   212.023
/soaring-weather       noindex, follow   211.939
```

Auffällig: alle vier rund 55 KB kleiner als ihre indexierten Geschwister (`/solar-weather`,
`/heat-stress`, `/fire-weather`, `/farming-weather` liegen bei 266–270 KB). Das sah nach einem
fehlenden Inhaltsblock aus.

`lib/seo/retired-views.ts` sagt, was es wirklich ist — eine **Betreiberentscheidung vom
16.09.2026** mit GSC-Belegen über die Lebenszeit der Seite (06.08.–14.09.2026):

| Familie | URLs in der Sitemap | Klicks | Impressionen |
|---|---:|---:|---:|
| `/wind-energy/…` | 12.061 | **0** | 1 |
| `/soaring-weather/…` | 1.971 | **0** | 8 |
| `/forecast-confidence/…` | 1.971 | **0** | 9 |
| `/air-quality-history/…` | 1.971 | **0** | 0 |
| `/mountain-weather/…` | 12.061 | 1 | 276 |
| zum Vergleich `/fire-weather` | 12.061 | 60 | — |

**Das ist kein Mangel, sondern genau die Aufräumarbeit, die eine „minderwertige Inhalte"-Rüge
verlangt** — rund 43.000 Vorlagen-URLs, die niemand sucht, sind aus Index, Sitemap und
crawlbaren Links genommen; die Seiten selbst bleiben erreichbar. Der Punkt gehört in die
AdSense-Akte, nicht in die Mängelliste.

---

## 3. DER BEFUND: 14 englische Seiten rendern ihren FAQ in der Browsersprache

Im Browser auf `/pollen` gefunden, nicht im HTML — und das ist der Punkt. Unter lauter
englischen Zwischenüberschriften stand:

```
Pollen right now where you are
Pollen in United Kingdom
Worldwide
How to read the pollen forecast
Häufig gestellte Fragen      ← deutsch
Pollen season calendar
```

Im ausgelieferten Server-HTML kommt die Zeile **nicht** vor: 0 Treffer auf `/pollen` und auf
fünf weiteren Hubs. Sie entsteht erst clientseitig, weil meine Browsersprache Deutsch ist.

**Die Ursache, und sie betrifft mehr als die Überschrift.** `ViewFaq` nimmt ohne `lang`-Prop die
**App**-Sprache statt der **Seiten**-Sprache:

```ts
const items = viewFaqItems(view, propLang ?? code);     // ← die FAQ-EINTRÄGE selbst
const heading = propLang ? tRoute("ev.faqHeading") : t("ev.faqHeading");
```

Ein deutscher Besucher auf der englischen URL bekommt also **deutsche Fragen und Antworten**
inmitten einer englischen Seite.

**Warum das ein Widerspruch ist und keine Geschmacksfrage:** seit v1.20.63 liefert die Route
`app/(en)/…` `<html lang="en">` aus — das war der ganze Zweck der Routengruppen. Ein Dokument,
das `lang="en"` erklärt und deutsche Absätze enthält, widerspricht seiner eigenen Sprachangabe;
für einen Screenreader ist das kein Schönheitsfehler.

**Und es war eine Uneinigkeit im eigenen Baum, keine Absicht:** 11 englische Routen übergaben
`lang="en"`, **14 nicht**.

| vorher | nachher |
|---|---|
| 11 mit `lang="en"`, 14 ohne | **25 mit, 0 ohne** |

Betroffen waren `/air-quality`, `/aviation-weather`, `/climate`, `/flood-risk`,
`/hourly-weather`, `/long-range-forecast`, `/pollen`, `/river-weather`, `/severe-weather`,
`/travel-weather`, `/weather-copilot`, `/weather-history`, `/weather-map`,
`/weather-map-forecast`.

**Der deutsche Besucher verliert nichts.** Geprüft am 12.10.2026: `/de/pollen`,
`/de/air-quality`, `/de/climate` und `/de/flood-risk` antworten mit 200, `<html lang="de-DE">`
und deutscher H1 („Pollenflug-Vorhersage", „Luftqualität", „Klima-Rekorde",
„Hochwasserrisiko"). Dorthin führen hreflang und der Sprachumschalter.

Ein Wächter (`en-root-language.guard.test.ts`) hält es fest, mutationsgeprüft.

---

## 4. Was in diesem Durchgang NICHT geprüft ist

* **Die Detailseiten** der Familien (`/pollen/<land>/<ort>` usw.) — hier wurden die **Hubs**
  gemessen. Die Ortsebene ist die größere Fläche und steht aus.
* **Die inhaltlichen Einzelfragen** aus Teil 5.8 bis 5.16: ob die AQI-Skala samt Einheiten und
  Zeitstempel stimmt, ob Pollen „null" von „keine Daten" unterscheidet, ob `/severe-weather`
  zwischen „keine Warnung" und „Abruf fehlgeschlagen" trennt, ob Bergtemperaturen aus dem Tal
  stammen. Das sind je Ansicht eigene Messungen gegen die Datenquelle.
* **Die Hub-Zusagen** (Teil 5.21: „Was wird versprochen, was ist serverseitig sichtbar?") —
  strukturell gemessen (h2, Tabellen, Bytes), inhaltlich nicht gelesen. v1.41.7 hat drei solcher
  Fälle bereits behoben; die sind **nicht live**.

**Deployment: nein.**
