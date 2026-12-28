# Teil 5, Iteration 1: `/weather-news` — gemessen

Stand: 11.10.2026 · `main` v1.41.17 · **ausgeliefert v1.40.94** · Messung gegen den Code,
gegen die Live-Sitemap und gegen gerenderte Seiten im Browser. **Nichts geändert.**

---

## 1. Bestand

| | Zahl |
|---|---:|
| `NEWS_TOPICS` gesamt | **437** |
| davon nationale Themen | 12 |
| davon Bundesland-Themen | **425** |
| davon live in `news-0.xml` | **400** |
| `NEWS_COLD_FLOOR` (Verfügbarkeitsschwelle) | 110 |

Die 12 nationalen: `heatwave-europe`, `cold-snap-europe`, `storm-germany`,
`air-quality-europe`, `sahara-dust-europe`, `pollen-germany`, `heavy-rain-europe`,
`snow-alps`, `uv-index-europe`, `tropical-nights-europe`, `feels-like-europe`,
`mugginess-europe`. Die 425 Bundesland-Themen sind zwei Familien über die Länder:
`storm-<land>` und `heatwave-<land>`.

Die Zahl aus dem Auftrag („ungefähr 444 automatisch erzeugte News-Einträge") ist damit
bestätigt in der Größenordnung und präzisiert: **437 Themen, 400 davon indexiert**.

---

## 2. Die Frage des Auftrags — und sie ist milder zu beantworten als erwartet

Abschnitt 5.18 fragt: „Sind dies tatsächlich redaktionelle Nachrichten? Oder automatisch
berechnete Wetterdatenübersichten? **Ist die Bezeichnung ‚News' irreführend?**"

**Die Seiten geben sich nicht als redaktionelle Artikel aus.** Gemessen an Titel und H1:

```
H1    „Sturm in Hessen – Wind & Regen live"
Titel „Sturm in Hessen – die windigsten Städte live"
H1    „Hitze in Hessen – Live-Temperaturen"
H1    „Heatwave in Europe — Live Temperatures"
```

Jede Fassung trägt das Wort **live** und beschreibt eine **Rangliste**. Der im Auftrag
zitierte Fehlertyp — „Denver is 29° and London is 13°. The two cities are thousands of
kilometres apart" als angebliche Nachricht — kommt in dieser Form nicht vor. Der Aufbau ist:
Vorspann mit dem Spitzenwert, Verteilungsdiagramm, Tabelle mit 30 Städten, drei FAQ-Einträge.
Das ist eine ehrlich etikettierte Datenübersicht.

**Der Befund liegt woanders.**

---

## 3. DER BEFUND: der Themenbegriff ist eine feste Zusage, die Daten sind live

Gemessen am 11.10.2026 gegen die Produktion, sichtbarer Text aus dem Browser:

### 3.1 „Hitze in Hessen" bei 10 °C

```
H1       Hitze in Hessen – Live-Temperaturen
Vorspann „Am heißesten ist es in Hessen zurzeit in Hanau am Main mit 10 °C."
Tabelle  30 Städte, Spanne 10 °C bis 7 °C
robots   (keine) → indexierbar · im Sitemap
```

### 3.2 „Sturm in Hessen" bei 2–7 km/h

```
H1       Sturm in Hessen – Wind & Regen live
Vorspann „In Hessen weht es gerade in Dietzenbach am kräftigsten – 7 km/h."
Tabelle  30 Städte, Spanne 7 km/h bis 2 km/h
robots   (keine) → indexierbar · im Sitemap
```

7 km/h ist Windstärke 2 — eine leichte Brise. 10 °C ist keine Hitze.

**Der Vorspann selbst lügt nicht**: er nennt den gemessenen Spitzenwert korrekt. Falsch ist
das Verhältnis zwischen ihm und der Überschrift darüber. Eine Seite, die „Sturm" verspricht
und „7 km/h" zeigt, macht genau das, was der Auftrag an mehreren Stellen verbietet — sie
kündigt etwas an, das ihr Inhalt nicht trägt.

### 3.3 Der Umfang ist systematisch, nicht zufällig

Die 425 Bundesland-Themen sind **zwei feste Begriffe** über alle Länder: Sturm und Hitze. Im
Oktober trifft keiner von beiden zu. Das heißt: **an einem ruhigen Herbsttag sind
im Grunde alle 425 Seiten falsch etikettiert**, und 400 davon stehen indexiert im Sitemap.
Im Hochsommer kehrt sich das für die Hitze-Hälfte um, für die Sturm-Hälfte nicht.

### 3.4 Die vorhandenen Wächter prüfen die falsche Frage

`newsIsCold` und `NEWS_COLD_FLOOR = 110` (eingeführt in v1.41.2) prüfen, **wie viele Themen
überhaupt ausgeliefert werden** — ein Verfügbarkeitstor gegen einen eingebrochenen Cache. Der
Commit sagt es selbst: „‚leer' war die falsche Schwelle". Richtig und wichtig, aber eine
**andere** Frage als die hier. Keine Prüfung vergleicht den **gemessenen Wert** mit dem
**behaupteten Begriff**. Darum ist der Befund an jedem grünen Wächter vorbeigelaufen.

---

## 4. Zweiter Befund: der Städte-Pool mischt Stadtteile unter ihre eigenen Städte

In der Hessen-Rangliste, gelesen am 11.10.2026:

| Platz | Eintrag | was es ist |
|---:|---|---|
| 4 | Frankfurt am Main | Stadt |
| 15 | **Gallus** | **Stadtteil von Frankfurt** |
| 22 | Oberursel | Stadt |
| 25 | **Oberursel (Taunus)** | **derselbe Ort, zweite Schreibweise** |
| 28 | **Biebrich** | **Stadtteil von Wiesbaden** |
| 30 | Wiesbaden | Stadt |

Drei Fehler in einer Liste von 30: ein Stadtteil neben seiner Stadt (zweimal) und ein Ort
doppelt unter zwei Schreibweisen. Für eine Seite, die „die 30 windigsten **Städte** des
Landes" verspricht, ist jedes davon ein sichtbarer Mangel — und `Gallus` ist genau der Slug,
den der Bezirks-Wächter (`district-slugs.test.ts`) als Grenzfall benennt: „mit dieser Methode
nicht von einem Ortsnamen zu unterscheiden".

---

## 5. Was daraus folgt — der Vorschlag für Iteration 2

**Nicht `noindex`.** Die Seiten tragen echte, stündlich aktualisierte Daten für 30 Orte, eine
Verteilung, eine Tabelle und drei beantwortete Fragen. Das ist kein dünner Inhalt, und der
Auftrag verbietet ausdrücklich, Seiten allein wegen eines Etiketts aus dem Index zu nehmen.

**Sondern: die Seite soll sagen, was sie misst.** Der Renderer hat dafür genau eine Stelle —
`NewsHeader.tsx:243` zeichnet `{entry.lead(lead)}`, und `WeatherNewsView.tsx:451` die zweite
Fläche. Der Wert liegt dort schon vor (`BundeslandLead.value`). Ein **eingeordneter Satz**
hinter dem Vorspann, aus dem gemessenen Wert abgeleitet und damit wahr per Konstruktion:

> „7 km/h entspricht einer leichten Brise — derzeit ist es in Hessen ruhig. Die Rangliste
> zeigt trotzdem, wo im Land der meiste Wind weht."

Das ist additiv, reversibel, an **einer** Stelle für alle 425 Themen, und es nimmt der
Überschrift die Irreführung, ohne Titel, URL oder Indexstatus anzufassen.

Offen zur Entscheidung bleibt die schärfere Variante: den **Titel** bandabhängig zu machen
(„Wind in Hessen" statt „Sturm in Hessen", solange nichts stürmt). Das ist ein Eingriff in
die Rankingfläche von 400 indexierten Seiten und gehört gemessen, nicht geraten.

**Und der Städte-Pool** gehört bereinigt: Stadtteile heraus, Doppelschreibweisen
zusammengeführt. Das ist eine Datenfrage mit klarer richtiger Antwort und ohne SEO-Risiko.

---

## 6. Noch nicht geprüft in diesem Bereich

* Die **12 nationalen** Themen im Detail (hier nur `heatwave-europe` an Titel und H1).
* Die **FAQ-Antworten** — die drei Fragen je Seite sind gelesen, ihre Antworten nicht.
* `sahara-dust-europe` und `snow-alps` stehen **nicht** im Live-Sitemap. Ob das die
  Verfügbarkeitsschwelle ist oder ein saisonales Tor, ist nicht gemessen.
* Die **lokalisierten** Fassungen jenseits von de und en.
* Ob die Seite bei **ausgefallenem Datenabruf** ehrlich antwortet (der `lead`-Zweig ohne
  `city` existiert und ist im Code gelesen, aber nicht im Betrieb beobachtet).

**Deployment: nein.**
