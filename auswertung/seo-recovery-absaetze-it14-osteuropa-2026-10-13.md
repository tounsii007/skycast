# Absatz-Iteration 14 — sieben europäische Länder (310), und ein Datenfehler auf dem englischen Baum

**13.10.2026 · v1.41.54 · `lib/seo/en-admin-copy.ts`**

    BG   443 Ortszeilen   28 Provinzen (Sofia-Stadt getrennt von Sofia-Provinz)   88 Seiten
    HR   661 Ortszeilen   21 Einheiten (20 Komitate + Stadt Zagreb)               27 Seiten
    NO 1.033 Ortszeilen   15 Fylker — die Zahl NACH der Reform von 2024           32 Seiten
    LT   649 Ortszeilen   10 Kreise                                              25 Seiten
    SK   246 Ortszeilen    8 Regionen                                            37 Seiten
    IE 1.150 Ortszeilen    4 PROVINZEN (nicht die 26 Grafschaften)                24 Seiten
    RS   346 Ortszeilen    2 Einheiten (Zentralserbien + Vojvodina)               40 Seiten

Alle sieben treffen die amtliche Zahl. **88 Namen, alle am gezeichneten Text gelesen.**

## Norwegen beweist, dass die Daten frisch sind

**15** ist der Stand nach der Reform von **2024** — vorher 11, davor 18. Eine abgeschriebene
Liste wäre hier *doppelt* veraltet gewesen. Der Wächter prüft darum nicht nur die fünfzehn, die es
gibt, sondern auch namentlich die neun, die es **nicht mehr** gibt (Viken, Vestfold og Telemark,
Troms og Finnmark, Hordaland, Sogn og Fjordane, Aust-Agder, Vest-Agder, Hedmark, Oppland).

## Der eigentliche Fund: „Münster, Ireland" steht live auf dem englischen Baum

`/weather/ireland/munster` **ist** der Regions-Hub — sein `<title>` sagt „Munster Weather —
Forecasts for Every City", und er steht im Hub-Sitemap. Aber:

    <h1>Weather in Münster, Ireland</h1>
    JSON-LD Breadcrumb, Position 3: "Münster"

Der Name der irischen Provinz **Munster** wird auf die deutsche Stadt **Münster** abgebildet. Das
ist `localizedRegion`, das Verwaltungsnamen durch die Exonymtabelle schiebt — **dieselbe Klasse wie
„Vienne" → „Vienna" und „Nord" → „Northern State"**, die ich am 12.10. in sechzehn Fällen beim
Lesen gefunden hatte. Neu ist: hier trifft es den **englischen** Baum, und zwar H1 und
strukturierte Daten einer indexierbaren Seite.

Diese Schicht macht es nicht mit (sie schlüsselt auf den Slug und druckt „Munster"), aber **der Hub
bleibt ein eigener Befund** — und zwar einer, der eine eigene Iteration wert ist: wenn eine
Exonymtabelle einen Verwaltungsnamen durch einen fremden Städtenamen ersetzt, ist das auf jeder
betroffenen Seite ein Fehler in H1, Breadcrumb und JSON-LD.

## Zwei Adressen lösten eine Stadt auf

`norway/troms` druckt „Tromsø" — die **Stadt**; die Einheit heißt Troms. Dasselbe Muster wie bei
den drei kolumbianischen Slugs, und der Wächter prüft es namentlich.

## Die Doppelnamen trennt die Ebene

`croatia/zagreb` ist die **Stadt** Zagreb (eine eigene Einheit), `zagreb-county` das Komitat.
Beide drucken im Speicher „Zagreb", also muss die Ebene sie trennen:

    the City of Zagreb        gegen        Zagreb County
    the province of Sofia     gegen        the Sofia-Capital province

## Eine ehrliche Einschränkung

**Serbien hat zwei Einheiten für 40 Stadtseiten, Irland vier für 24.** Mit drei Fassungen sind das
6 bzw. 12 verschiedene Sätze — wenig Abwechslung. Nicht weniger als Belgien (3 Einheiten auf 131
Seiten, 15 Seiten je Satz), und es ist das einzige Verwaltungsfeld, das diese Seiten haben. Aber
es ist der Punkt, an dem diese Methode ihren Grenznutzen erreicht.

## Wächter

Sieben Zusicherungen, alle 88 Slugs einzeln. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| „Tromsø" statt Troms | fällt |
| „Münster" übernommen | fällt |
| Zagreb-Stadt und -Komitat gleich benannt | fällt |
| Telsiai ohne Hatschek | fällt |
| ein abgeschafftes norwegisches Fylke dazu | fällt (2 Tests) |
| Irland führt Grafschaften statt Provinzen | fällt (2 Tests) |

## Stand der Reihe — vierunddreißig Länder

    9.846 Stadt-URLs, 768 Einheiten (v1.41.41 bis .54)
    = 39,6 % aller 24.843 Stadt-URLs, in vierzehn Iterationen
    140 Zusicherungen in fünfzehn Wächterdateien, 66 Mutationen — alle fallen

## Offen

**Belarus (38 Seiten, 7 Einheiten)** ist gemessen, aber nicht eingebaut: der Speicher führt
„Homyel' Voblasc'" (mit dem belarussischen Ebenenwort samt Apostrophen) und „Grodnenskaya" (eine
russische Adjektivform ohne Nomen). Das sind zwei Entscheidungen von der Art „South Moravian", und
sie gehören in einen eigenen Durchgang.

**Nordmazedonien (25 Seiten, 71 Einheiten)** ist gemessen und die Namen sind gelesen. Mein
Verdacht, admin1 sei dort die Gemeinde und der Satz darum fast immer eine Tautologie, war
**falsch** — die Gemeinden tragen 60, 55, 44 Orte. Nur der namensgleiche Hauptort schweigt. Das
kommt als nächstes.
