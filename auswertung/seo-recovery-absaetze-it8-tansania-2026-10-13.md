# Absatz-Iteration 8 — Tansania (147)

**13.10.2026 · v1.41.48 · `lib/seo/en-admin-copy.ts`**

    9 Kacheln (29-41° O, 12° S - 1° N)   786 Ortszeilen   31 Slugs   0 ohne Region

31 ist genau Tansanias Zahl: **26 Festlandregionen und 5 auf Sansibar**.

## Drei Namen sind nicht die Titelschreibung ihres Slugs

Die Tabelle ist wie bei Thailand aus den gemessenen Slugs erzeugt — aber drei Namen musste ich
ausdrücklich setzen, und ohne sie wären sie falsch durchgegangen:

    dar-es-salaam-region      → Dar es Salaam           (Suffix abwerfen)
    zanzibar-central-south    → Zanzibar Central/South  (Schrägstrich, nicht Leerzeichen)
    zanzibar-urban-west       → Zanzibar Urban/West

Die beiden sansibarischen Doppelregionen heißen mit **Schrägstrich**. Die Titelschreibung des
Slugs ergäbe „Zanzibar Central South", was es nicht gibt. Das ist der Grund, eine erzeugte Tabelle
danach zu **lesen**: der Generator ist richtig für 28 von 31, und die drei übrigen sieht man nur
beim Durchgehen.

## Viele Regionen heißen wie ihre Hauptstadt

Arusha, Mbeya, Dodoma, Tanga, Iringa, Mtwara, Lindi, Tabora, Kigoma, Mwanza, Morogoro — und Dar es
Salaam ist der größte Ort des Landes. Für diese zwölf Orte schweigt die Schicht; Monduli in der
Region Arusha und Kigamboni in Dar es Salaam bekommen den Satz.

## Wächter

Fünf Zusicherungen, alle 31 Slugs einzeln. Vier Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Dar-es-Salaam-Suffix durchgereicht | fällt (2 Tests) |
| Sansibar-Doppelregion mit Leerzeichen | fällt |
| Ebenenwort „province" statt „region" | fällt (3 Tests) |
| eine Region fällt aus der Tabelle | fällt (2 Tests) |

## Stand der Reihe — zwölf Länder

    IN 2.688 / 36   CN 1.696 / 31   ID 425 / 38   PH 427 / 17
    IR   321 / 31   PK   313 /  7   UA 283 / 27   MY 278 / 16
    TH   237 / 77   ZA   225 /  9   NG 212 / 37   TZ 147 / 31
    ---------------------------------------------------------
    7.252 Stadt-URLs, 357 Einheiten (v1.41.41 bis .48)

**29,2 %** aller 24.843 Stadt-URLs, in acht Iterationen, alle in den beiden Kontinenten, die am
dünnsten waren: Asien (15,1 %) und Afrika (22,4 %).

## Offen, mit Grund

**Äthiopien (208 Seiten, 14 Einheiten gemessen).** Die Gliederung ist zwischen 2020 und 2023
mehrfach geändert worden, und die Slugs zeigen es: `south-west-ethiopia-peoples-region`,
`south-ethiopia-regional-state`, `central-ethiopia-regional-state`, `sidama-region`,
`binshangul-gumuz`, `oromiya` — vier verschiedene Suffix-Muster und mindestens zwei Schreibungen,
die von der üblichen englischen abweichen (Oromia, Benishangul-Gumuz). Hier muss ich erst am
gezeichneten Text sehen, welche Schreibung die Seite selbst im Breadcrumb führt, sonst stehen zwei
Namen für dieselbe Einheit auf einer Seite.

**Vietnam (262 Seiten, 34 Einheiten gemessen).** Die Zahl stimmt mit der Reform von 2025, aber
`thua-thien-hue-province` trägt den alten Namen einer Einheit, die heute eine Municipality ist —
das betrifft die **Ebene**, nicht nur die Schreibung.

Beide brauchen dasselbe: ein Deployment und einen Blick auf den gezeichneten Text.
