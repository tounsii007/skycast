# Teil 5, Iterationen 5–6: die Einzelfragen an die Ansichten

Stand: 12.10.2026 · `main` v1.41.21 · **ausgeliefert v1.40.94**

Der Auftrag stellt in 5.8 bis 5.20 je Ansicht eine konkrete, falsifizierbare Frage. Dieser
Bericht beantwortet sechs davon — gegen den Code **und** gegen die laufende Seite.

**Das Ergebnis ist überwiegend ein Freispruch, und das gehört genauso berichtet wie ein
Befund.** Von sechs geprüften Fragen war eine ein echter Defekt, vier waren bereits sauber
gelöst, eine ist eine Wortwahl zur Entscheidung.

---

## Übersicht

| Frage des Auftrags | Ergebnis |
|---|---|
| **5.9 Pollen** — „Null ist nicht automatisch fehlend" | **Defekt, behoben** (v1.41.21) |
| **5.11 Unwetter** — keine Falschentwarnung bei Abrufausfall | sauber |
| **5.14 Bergwetter** — Talwerte nicht als Gipfelwerte | sauber, vorbildlich |
| **5.10 Nowcast** — keine Minutensicherheit ohne Minutendaten | strukturell sauber, **Wortwahl offen** |
| **5.17 Event** — echter Ort, echtes Datum, vergangene Events | sauber |
| **Sprachnaht** `<html lang="en">` gegen gerenderten Text | **Defekt, behoben** (v1.41.20) |

---

## 5.10 Regen-Nowcast: die Mechanik stimmt, ein Wort überzieht

**Was ich vermutet und widerlegt habe — zweimal.**

Die Zeichenkette `nowcast.timelineNote` sagt „Precipitation in 15-minute steps for roughly the
next two hours." und steht fest in der Tabelle. Naheliegender Verdacht: sie wird auch dann
gezeigt, wenn die feine Reihe fehlt. **Falsch** — die Zeichenstelle ist bedingt:

```tsx
{data.degraded ? p("timelineNoteHourly") : p("timelineNote")}
```

und der Rückfallsatz ist korrekt: „Hourly precipitation for the coming hours." Die Seite kennt
`data.stepMinutes` (15 oder 60) und `data.degraded`, die Einheit unter den Balken folgt ihnen,
und die FAQ-Antwort nennt ausdrücklich, welche der beiden Reihen hier gilt. Der Rückfall baut
acht Stundenschritte aus der stündlichen Reihe (`nowcast-server.ts`).

**Was offen bleibt, und es ist eine Entscheidung, keine Messung.** Die Meta-Beschreibungen und
der Hub-Anreißer versprechen in jeder Sprache Minutengenauigkeit:

```
nowcast.metaDesc          „Rain radar and minute-by-minute nowcast for {city}…"
nowcast.metaDesc_noradar  „Minute-by-minute rain nowcast for {city}…"
nowcast.hubTagline        „Minute-by-minute precipitation for any point on Earth."
de: metaDesc              „Regenradar und minutengenaue Regenvorhersage für {city}…"
de: hubTagline            „Minutengenauer Niederschlag für jeden Punkt der Erde."
```

Die Reihe ist im besten Fall **15-Minuten-Schritte**, im Rückfall **stündlich**. „Minutengenau"
ist im Deutschen deutlich stärker als das englische „minute-by-minute" — es behauptet
Minutenauflösung.

**Zur Entscheidung vorgelegt, nicht geändert:** es sind drei Schlüssel × 34 Sprachen in der
**Meta-Beschreibung** von rund 12.000 indexierten Seiten. Das ist Rankingfläche, und eine
Umformulierung gehört gemessen. Ein ehrlicher Ersatz wäre „kurzfristig" / „short-range" oder
„viertelstündlich" / „quarter-hourly", wo die feine Reihe gilt.

---

## 5.17 Event-Wetter: sauber, auch im schwierigen Fall

Geprüft am härtesten Beispiel: **Oktoberfest**, dessen Ausgabe 2026 am 3. Oktober endete —
also eine vergangene Veranstaltung, gemessen am 12. Oktober.

```
Titel  Oktoberfest 2027 Weather — Daily Forecast & What to Pack
H1     Oktoberfest 2027
Datum  18. Sept. – 3. Oktober 2027
Ort    Theresienwiese, München
```

**Die Seite ist auf die nächste Ausgabe weitergerückt**, mit echtem Zeitraum und echtem Ort.
Das ist genau das, was 5.17 unter „vergangene Veranstaltungen" verlangt.

Strukturdaten: `Festival` (ein `Event`-Untertyp), dazu `Place`, `PostalAddress`,
`GeoCoordinates`, `Offer`, `FAQPage`. **Meine erste Sonde meldete „kein Event-LD" — sie suchte
nach dem Wort `Event` und übersah den Untertyp.** Der Fehler war meiner, nicht der Seite.

Der Kopf der Komponente beschreibt zudem eine Disziplin, die der Auftrag an anderer Stelle
ausdrücklich fordert (5.6, Trennung von Vorhersage und Klimatologie): außerhalb des
16-Tage-Fensters führt die Seite mit Klimanormalen, **ausdrücklich als „typisch" bezeichnet**,
nie als Vorhersage; innerhalb des Fensters mit der echten Vorhersage.

---

## Die Sprachnaht, und warum die Korrektur vom selben Tag belegt ist

In Iteration 4 habe ich 14 englische Routen auf `lang="en"` gezogen, weil `ViewFaq` sonst die
**Browser**-Sprache nimmt. Die Begründung war damals die `<html lang="en">`-Widersprüchlichkeit.
Beim Prüfen der Event-Ansicht ist der härtere Beleg aufgetaucht:

```tsx
// ViewJsonLd
export function ViewJsonLd({ view, lang = "en" })
…
const faqs = viewFaqItems(view, lang);
if (faqs.length) blocks.push(faqLd(faqs));
```

Auf den un-präfixierten Routen ist `lang` **„en"** — das `FAQPage`-Markup war also **englisch**,
während derselbe FAQ für einen deutschsprachigen Besucher **deutsch** rendert. Markup und
sichtbarer Text liefen auseinander. Nach der Korrektur stimmen sie überein.

**Und der Gegenfall, der zeigt, dass es keine pauschale Regel ist:** `EventView` rendert seinen
Rumpf bewusst in der App-Sprache, und ihr Kopf schreibt die Begründung aus — „*so a
German-selecting user sees German while Googlebot (default 'en') sees English that matches the
JSON-LD*". Dort ist es eine ausgesprochene Entscheidung mit genanntem Grund, bei `ViewFaq` war
es eine Uneinigkeit (11 Routen so, 14 anders). Deshalb habe ich das eine angeglichen und das
andere stehen lassen.

---

## Was in Teil 5 noch offen ist

* **5.8 Luftqualität** — AQI-Skala, Einheiten, Zeitstempel, regionale Standards.
* **5.12 Fluss/Hochwasser** — Pegeldaten, Ensemble-Unsicherheit, Risikostufen.
* **5.13 Strand** und **5.15 Ski** — Wassertemperatur, Wellen, Schnee, Saison.
* **5.16 Flughafen** — METAR, VFR/MVFR/IFR, Wolkenuntergrenze, Datenalter.
* **5.19 Vergleich** und **5.20 Reisewetter**.
* Die **Detailseiten** aller Familien (hier wurden Hubs und Einzelfragen geprüft).

**Deployment: nein.**
