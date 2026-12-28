# Iteration 21 — die letzten Korpusländer ohne Verwaltungszweig (v1.41.61)

**13.10.2026.** Ägypten, Libyen, die Schweiz, Österreich, Mauretanien, Australien, Finnland — und
die Westsahara, die **keinen** Zweig bekommt. Damit ist Schritt 1 meiner eigenen empfohlenen
Reihenfolge („Korpus da, aber kein Verwaltungszweig") abgeschlossen.

## Was gemessen wurde

Alle Zahlen am 13.10.2026 über `/api/map/places` (roh, `z>=7`, `cap=500`), die Anzeigenamen
anschließend an den indexierbaren Regions-Hubs nachgelesen (`<h1>Weather in …</h1>`).

| Land | Ortszeilen | admin1-Slugs | amtlich | Ebenenwort |
|---|---:|---:|---:|---|
| Ägypten | 1.986 | **27** | 27 Gouvernorate | `the X Governorate` |
| Libyen | 746 | **22** | 22 Distrikte (ab 2007) | `the district of X` |
| Schweiz | 976 | **26** | 26 Kantone | `the canton of X` |
| Österreich | 1.997 | **9** | 9 Bundesländer | `the state of X` |
| Mauretanien | 489 | **15** | 15 Wilayas (ab 2014) | `the X region` |
| Australien | 5.851 | **8** | 6 Staaten + 2 Territorien | `the state of X` / `the X Territory` |
| Finnland | 3.532 | **18** | 19 Landschaften − Åland | `the region of X` |
| **Westsahara** | 46 | **0** | — | **keine Zeile** |

Zusammen **125 neue Einheiten**; der Gesamtstand steigt damit auf **54 Länder / 1.227 Einheiten**.
Die Namen sind alle am gezeichneten Text gelesen, nicht abgeschrieben.

## Drei Stellen, an denen die Messung meine Annahme korrigiert hat

**1. Mauretanien hat 15 Regionen, nicht 13.** Dreizehn wäre die Zahl *vor* 2014; seither ist
Nouakchott in drei Wilayas geteilt, und der Speicher führt alle drei (`nouakchott-north`, `-west`,
`-south`). Hätte ich eine Liste abgeschrieben, wären zwei Einheiten stumm geblieben — genau der
Fehler, der in Indonesien tausend Orte gekostet hätte.

**2. Der `cap` log auch in Australien.** Das grobe Raster (Schritt 4°) zählte für New South Wales
**1.046** statt 4.651 Orte und für das Hauptstadtterritorium **4** statt 122. Es fiel trotzdem
keine Einheit heraus — aber nur, weil Australien bloß acht hat. Mit einem Raster von 1° über dem
Südosten nachgemessen. Dabei fiel auch auf: das **Jervis-Bay-Territorium ist kein neunter Slug**,
seine Zeilen (darunter „Wreck Bay Aboriginal Land") tragen gar keine Region.

**3. `bare` wird gegen die Schreibung der ORTSLISTE geprüft, nicht gegen die des Hubs.** Die
Tautologie-Prüfung vergleicht `place.name`, und `place.name` kommt aus dem Ortsspeicher. Der Hub
druckt „Lucerne", die Ortsliste „Luzern" — mit `bare: "Lucerne"` hätte auf der Seite der Stadt
Luzern „Luzern lies in the canton of Lucerne" gestanden. Betroffen und zugeordnet: **Luzern /
Lucerne**, **Sankt Gallen / St. Gallen**, **Basel / Basel-City** und in Ägypten fünf Paare
(**Assiut / Asyut**, **Al Fayyum / Faiyum**, **Banī Suwayf / Beni Suweif**, **Kafr ash Shaykh /
Kafr el-Sheikh**, **Marsá Maţrūḩ / Matruh**) sowie in Libyen drei (**Az Zāwīyah / Zawiya**,
**Sirte / Surt**, **Murzuk / Murzuq**).

## Ein Zeichenfehler im Speicher

`paijat-hame` druckt **„Paijat-Hame" ohne Umlaute**, die Schwesterzeile `kanta-hame` aber
**„Kanta-Häme" mit**. Derselbe Speicher kann die Umlaute also — damit ist das kein anderer Name,
sondern eine falsche Schreibung wie „Vysočina" oder „Tharaka - Nithi", und sie wird berichtigt:
**Päijät-Häme**.

**Nicht** berichtigt, weil es Namen und keine Zeichenfehler sind: Libyens „Nālūt" mit Makrons
neben zweiundzwanzig schmucklosen Nachbarn (eine andere Umschrift, keine falsche), und der
schweizerische Kanton **„Basel-City"** — eine halbe Übersetzung von Basel-Stadt, aber eine
Namenswahl des Speichers. Beide sind Befunde an den **Daten**, nicht an dieser Schicht.

## Die Westsahara bekommt bewusst nichts

Alle **46** Ortszeilen tragen „(ohne)", auch Laayoune. Der Speicher führt dort keine
Verwaltungsebene, also kann diese Schicht nichts sagen. Ein erfundenes
„the Laâyoune-Sakia El Hamra region" wäre genau das, was diese Reihe nicht tut. Die vier
Sitemap-Seiten bleiben auf den Korpus angewiesen.

## Nachweis

* **17 Prüfungen** in `src/lib/seo/en-admin-it21.guard.test.ts`, alle 125 Slugs **einzeln**
  aufgeführt, dazu die Namen von Einheiten, die es **nicht** gibt (Libyens `fezzan`,
  `tripolitania`, `cyrenaica`; die Schweizer Halbkanton-Dubletten `basel`, `appenzell`,
  `unterwalden`; Mauretaniens `nouakchott` von vor 2014; Australiens `jervis-bay-territory`;
  Finnlands `aland`), und die Grenzprobe (`adrar` MR gegen DZ, `lapland` gegen SE, `victoria`
  gegen SC, `tyrol` gegen IT).
* **Sieben Mutationen, alle gefallen**: Umlaute zurückgedreht · Territorium zum Staat erklärt ·
  ein Gouvernorat entfernt · `bare` auf die Hub-Schreibung gesetzt · Nouakchott-Nord entfernt ·
  Ebenenwort nachgestellt · Ebenenwort doppelt.
* `npx vitest run src/lib/seo src/components/seo` → **456 Dateien, 7.715 Prüfungen grün**
  (4 übersprungen).
* `tsc --noEmit` 0 Fehler, `eslint` ohne Beanstandung.

## Was damit erreicht ist und was nicht

Die acht Länder decken **596 Sitemap-Seiten** ab, von denen vier (Westsahara) nichts bekommen.
Die Zeile ist ein **Boden**, keine Prosa: sie verhindert, dass eine Seite ohne jeden eigenen Satz
dasteht. Wo der Korpus greift, wird sie gar nicht gezogen.

**Als nächstes** die 23 offenen Länder ab 50 Seiten (1.604 URLs): UZ IQ UG GH IL SA MG CM SY KP
KZ SD HK TW ZM LK ML EC SN SG BJ BF AE. Danach 28 Länder mit 20–49 Seiten (800 URLs) und 74
Länder unter 20 (507 URLs).

**Offen und nicht in dieser Schicht zu lösen:** die ~110 fehlenden Korpuseinträge für
Großbritannien, die neun `place_aliases`-Zeilen in der Produktion (`/weather/egypt` → Goodyear),
und die Auslieferung — live läuft **v1.41.36**, `main` steht jetzt auf **v1.41.61**.
