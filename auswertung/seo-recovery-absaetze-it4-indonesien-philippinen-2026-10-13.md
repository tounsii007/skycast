# Absatz-Iteration 4 — Indonesien (425) und Philippinen (427)

**13.10.2026 · v1.41.44 · `lib/seo/en-admin-copy.ts`**

    ID   40 Kacheln (95-141° O, 11° S - 6° N)   5.017 Ortszeilen   38 Slugs   0 ohne Region
    PH   15 Kacheln (116-127° O, 4-21° N)       2.045 Ortszeilen   17 Slugs   1 ohne Region

## Indonesien: eine ältere Liste hätte 1.000 Orte stumm gelassen

38 ist Indonesiens **heutige** Zahl. Die vier papuanischen Provinzen, die 2022 und 2023 entstanden
sind, sind alle vier in der Messung — und `south-papua` ist mit **550 Orten die zweitgrößte
Einheit des Landes**, vor Ostjava. Eine Tabelle nach der alten 34er-Liste hätte diese vier
Provinzen nicht gekannt und rund tausend Orte ohne Satz gelassen. Das ist der Grund, die Menge zu
**messen** statt sie aufzuschreiben.

Jakarta und Yogyakarta sind keine gewöhnlichen Provinzen:

    the Special Capital Region of Jakarta
    the Special Region of Yogyakarta

Beide heißen wie ihre Hauptstadt, also schweigt die Schicht für *diesen* Ort; Bekasi und Sleman
bekommen den Satz.

## Philippinen: admin1 ist hier keine Provinz

Die Philippinen haben **82 Provinzen**, aber der Platzspeicher führt auf admin1 die **17
Regionen**. Ein „province" wäre für alle 2.045 Zeilen falsch — der Wächter prüft für jede der 17,
dass das Wort nicht vorkommt.

**Zwei Entscheidungen, die ich begründen muss:**

**1. Ein Slug trägt einen veralteten Namen.** `autonomous-region-in-muslim-mindanao` — die ARMM
ist 2019 durch die Bangsamoro Autonomous Region in Muslim Mindanao ersetzt worden. Der Slug
bezeichnet dasselbe Gebiet, also druckt die Zeile den **heutigen** Namen. Den veralteten zu
drucken, weil er im Slug steht, wäre eine falsche Auskunft an 134 Orte.

**2. Bei zwei Regionen ist `bare` absichtlich kürzer als der Regionsname** — „Davao" und
„Zamboanga" statt „Davao Region" und „Zamboanga Peninsula". Sonst stünde auf der Seite der Stadt
Davao „Davao lies in the Davao Region", dieselbe leere Auskunft wie „Kemerovo belongs to Kemerovo
Oblast", die am 12.10. in fünf Ländern aufgefallen ist. `bare` dient allein der Prüfung, nicht der
Ausgabe; Tagum und Dipolog bekommen ihre Zeile.

## Wächter

Sieben Zusicherungen, alle 55 Slugs einzeln aufgeführt. Fünf Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Philippinen sagen „province" | fällt |
| ARMM behält den veralteten Namen | fällt |
| `bare` bei Davao auf den vollen Regionsnamen | fällt |
| eine papuanische Provinz fehlt | fällt |
| Jakarta als gewöhnliche Provinz | fällt |

## Stand der Reihe

    IN  2.688 Seiten   36 Einheiten   v1.41.41
    CN  1.696 Seiten   31 Einheiten   v1.41.42
    IR    321 Seiten   31 Einheiten   v1.41.43
    PK    313 Seiten    7 Einheiten   v1.41.43
    ID    425 Seiten   38 Einheiten   v1.41.44
    PH    427 Seiten   17 Einheiten   v1.41.44
    ------------------------------------------
            5.870 Stadt-URLs, 160 Einheiten

Das sind **23,6 %** der 24.843 Stadt-URLs des Sitemaps, und sie lagen fast alle im asiatischen
Block, der mit 15,1 % Abdeckung der dünnste war. Als nächstes: Ukraine (283), Vietnam, Thailand,
Malaysia — und danach der afrikanische Block (3.204 URLs, 22,4 %).
