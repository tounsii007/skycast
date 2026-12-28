# Absatz-Iteration 1 — Indien, 2.688 Seiten

**13.10.2026 · v1.41.41 · `lib/seo/en-admin-copy.ts`**

## Der Befund

Indien ist mit **2.688 Stadt-URLs** der größte Einzelblock des Sitemaps (dahinter US 2.142,
China 1.696, Brasilien 1.648). Es hat kein Marktkorpus. Stichprobe am ausgelieferten v1.41.36,
18 Orte gleichmäßig über die Liste gezogen:

    mit eigenem englischen Absatz:  1 von 18   (Mumbai, aus der Hauptstadt-Schicht)

## Die Wand vom 12.10. war die falsche Frage

Ich hatte diesen Block als Wand notiert: „`regionName` steht in KEINER lokalen Tabelle, der
gezeichnete Satz ist offline nicht lesbar." Beides hat sich aufgelöst, aber anders als gedacht.

Am HTML ablesen lässt sich der Regionsname **nicht** verlässlich: auf der Golaghat-Seite steht
„Assam" zwölfmal, auf den Seiten von Gurugram, Ranchi und Imphal kommen „Haryana", „Jharkhand"
und „Manipur" **nullmal** vor — der Regions-Breadcrumb fehlt dort, weil diese Hubs nicht
indexierbar sind. Und das Hub-Sitemap führt nur **27** der 36 Einheiten.

**Der Schlüssel ist der SLUG, nicht der Anzeigename.** `/api/map/places` ist die rohe Quelle und
liefert `region` als Slug. Über 42 Kacheln (68–98° Ost, 6–37° Nord) gezählt:

    3.620 Ortszeilen  ·  36 verschiedene admin1-Slugs  ·  1 Zeile ohne Region (die Insel Bitra)

36 ist genau Indiens Zahl: **28 Staaten + 8 Unionsterritorien**. Kein Überschuss, kein Fehlender.
Die Tabelle ist damit gemessen und nicht geraten.

Auf dem Slug zu schlüsseln umgeht zusätzlich die bekannte Falle: `localizedRegion` bildet
Verwaltungsnamen durch die Exonymtabelle ab und hat dabei schon „Nord" zu „Northern State" und
„Vienne" zu „Vienna" gemacht. Der Anzeigename kommt jetzt aus der eigenen Tabelle.

## Die Änderung

`EnAdminPlace` trägt ein optionales `region` (den Slug); `CityWeather` übergibt `city`, das das
Feld ohnehin führt. Der Indien-Zweig liest daraus die Einheit:

    the Indian state of Assam
    the union territory of Ladakh
    the National Capital Territory of Delhi

**Die Ebene ist eine Tatsache, keine Formulierung** — und sie hat sich 2019 geändert: Jammu and
Kashmir und Ladakh sind seither Unionsterritorien, keine Staaten. Ein **unbekannter** Slug sagt
nichts; eine erfundene Ebene wäre schlimmer als Schweigen.

Wo Ort und Einheit gleich heißen — Chandigarh, Delhi, Puducherry sind beides — schweigt die
Schicht über die zentrale Tautologie-Prüfung von selbst. Ein *anderer* Ort in derselben Einheit
(Najafgarh, Karaikal) bekommt den Satz.

## Gemessene Wirkung

Alle 36 Einheiten sind gedeckt, also trägt jede indische Ortsseite den Satz, deren Ort eine
admin1 führt: **3.619 von 3.620** gemessenen Ortszeilen, minus die drei Tautologiefälle.

Wächter `en-admin-india.guard.test.ts`: sechs Zusicherungen, die 36 Slugs **einzeln** aufgeführt
(keine Schleife über die Tabelle selbst — die wäre immer grün). Vier Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Ladakh als Staat statt Territorium | fällt |
| Delhi als normaler Staat | fällt (3 Tests) |
| unbekannter Slug erfindet eine Ebene | fällt |
| `place.slug` statt `place.region` gelesen | fällt (4 Tests) |

## Nächste Iterationen

Nach derselben Methode, in der Reihenfolge der Lücke: China 1.696 · Philippinen 427 ·
Indonesien 425 · Iran 321 · Pakistan 313 · Ukraine 283. Für jedes Land zuerst die admin1-Slugs
aus `/api/map/places` zählen, dann die Ebene als geprüfte Tatsache dazu.
