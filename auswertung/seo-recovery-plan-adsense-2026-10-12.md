# Breite Messung nach dem Deployment — und der Plan zur AdSense-Freigabe

Stand: 12.10.2026 · **ausgeliefert v1.41.21** (seit 11:36 UTC) · alle Zahlen gegen die laufende
Seite gemessen

---

## 1. Die Messung: vier Ortsgruppen und eine Ansichtsachse

Dieselbe Methode wie in Teil 9 — sichtbarer Text aus dem Server-HTML, Dreiergruppen-Jaccard,
und „bereinigt" heißt: jede Zeile entfernt, die auf **allen** Seiten der Gruppe steht
(Navigation, Footer, Beschriftungen).

| Gruppe | n | roh Median | **bereinigt Median** | bereinigt Max | Textschicht je Ort |
|---|--:|--:|--:|--:|---|
| **Ansichten EINER Stadt** (Berlin) | 8 | 19,8 % | **5,4 %** | 7,7 % | je Ansicht eigene Daten |
| **Greater Manchester** | 10 | 48,1 % | **28,7 %** | 35,8 % | britische Fiche |
| **Silicon Valley** | 18 | 53,1 % | **32,2 %** | 47,9 % | US-Fiche |
| **Ruhrgebiet** (EN-Baum) | 10 | 59,9 % | **34,3 %** | 41,4 % | gerechneter Lagesatz |
| **Berliner Bezirke** | 10 | **70,7 %** | **42,2 %** | **51,1 %** | gerechneter Lagesatz |

### Was diese Tabelle sagt

**Die Ansichtsachse ist kein Problem.** Acht Ansichten derselben Stadt teilen 5,4 % — sie sind
verschiedene Seiten mit verschiedenen Daten. Die Sorge aus Teil 5.2 („nicht die Hauptseite mit
neuer Überschrift wiederholen") ist gegenstandslos.

**Das Gefälle folgt dem Faktenreichtum, nicht dem Zufall.** Die britische Fiche trägt je Ort
`region` + `nation` + drei geschriebene Klauseln + vier Monatsfelder; die amerikanische `state`
+ drei Klauseln + zwei Monate; die Bezirke tragen einen **gerechneten** Satz aus Entfernung und
Himmelsrichtung. Die bereinigte Ähnlichkeit fällt in derselben Reihenfolge: 42,2 → 34,3 → 32,2
→ 28,7.

**Der Abstand ist der Hebel:** zwischen der schwächsten und der stärksten Gruppe liegen
**13,5 Punkte**. Das ist der Gewinn, den eine richtige Fiche messbar bringt.

**Die Bezirke sind die schwächste Fläche, und das ist strukturell:** zwei Berliner Bezirke haben
*dasselbe Wetter* aus *demselben Modellpunkt*, dieselbe Region, dasselbe Land. Alles, was sie
unterscheidet, sind zwei Zahlen im Lagesatz („6 km südöstlich" gegen „4 km nördlich").

---

## 2. Der eine prüfbare AdSense-Blocker, mit Googles eigenem Marker

Im Browser auf `/de`, nach dem Deployment:

```
__tcfapi            function          ← TCF-Schnittstelle da
googlefc            object            ← Googles CMP geladen
iframes             googlefcPresent · __tcfapiLocator · googlefcLoaded · googlefcInactive
                                                                        ^^^^^^^^^^^^^^^^
__tcfapi('getTCData')   ok: false, cmpId: null, gdprApplies: null
Consent Mode v2     ad_storage/ad_user_data/ad_personalization/analytics_storage: denied ✔
```

**`googlefcInactive` ist Googles eigener Marker dafür, dass Funding Choices geladen, aber keine
Meldung aktiv ist.** Die CMP ist korrekt eingebaut — es ist **keine Nachricht veröffentlicht**.

Das erklärt die Beobachtung von gestern (kein Banner aus Hessen, auch nach gelöschten Cookies)
und es ist **Konto-Arbeit, keine Code-Arbeit**: AdSense → *Datenschutz und Nachrichten* → eine
**DSGVO-Nachricht erstellen und veröffentlichen**. Ich fasse das Konto nicht an.

**Stand der drei Ablehnungsgründe vom 02.10.:**

| Grund | Status |
|---|---|
| ads.txt nicht gefunden | ✅ erledigt (live, `text/plain`, korrekte Publisher-Zeile) |
| **CMP fehlt** | ⚠️ **eingebaut, Nachricht NICHT veröffentlicht** ← der eine prüfbare Blocker |
| Minderwertige Inhalte | 🟡 bearbeitet und **seit heute live** — siehe Plan |

---

## 3. Der Plan

Nach Wirkung sortiert, jeder Punkt mit einem **messbaren Ziel** und der Angabe, wer ihn machen
kann.

### P0 — Die Einwilligungsnachricht veröffentlichen · **du, im AdSense-Konto**

Der einzige Punkt, der eine Prüfung mechanisch scheitern lassen kann, und der billigste.
**Ziel:** `__tcfapi('getTCData')` antwortet mit `ok: true` und einer `cmpId`, der
`googlefcInactive`-Rahmen verschwindet, und aus dem EWR erscheint eine Auswahl.
**Prüfbar in 30 Sekunden** mit dem Browsergriff oben.

### P1 — Nachbarschaftsbewusste Fassungswahl · *gemessen, nicht geraten*

Heute belegt: Cupertino und Saratoga zogen **dieselbe** der drei Vorlagen, ihre bereinigte
Ähnlichkeit **stieg** dadurch um 3,7 Punkte, obwohl beide eigenen Inhalt bekamen. Der Rahmen
(~150 Zeichen) wiegt schwerer als der eigene Teil (~160 Zeichen).

**Maßnahme:** die Fassung nicht allein aus dem Slug ziehen, sondern so, dass zwei Orte unter
10 km **verschiedene** Fassungen bekommen. `nearCandidates` liegt auf der Seite ohnehin vor —
das Anzeigen-Tor benutzt es bereits, es kostet keinen zusätzlichen Abruf.
**Betrifft:** 2.491 Orte mit Fiche (US, GB, AU).
**Ziel:** bereinigter Median im Silicon Valley von 32,2 % auf **unter 29 %** (das
Manchester-Niveau), Maximum von 47,9 % auf **unter 40 %**.
**Risiko:** gering — es ändert die Auswahl, nicht den Text. Vorher/Nachher an denselben 18
Orten messbar.

### P2 — Die Bezirke brauchen eine zweite gerechnete Größe

42,2 % bereinigt ist die schwächste gemessene Fläche, und der Lagesatz trägt heute nur
Entfernung und Himmelsrichtung. Eine **zweite, aus den Daten gerechnete und damit wahre**
Größe würde die Zeilen auseinanderziehen — Höhenunterschied zum Stadtzentrum, Lage zum
nächsten Gewässer, oder die Einwohnerzahl des Bezirks. Jede davon ist pro Bezirk verschieden
und braucht keine Faktenprüfung.

**Betrifft:** 3.125 Einträge in `en-city-districts`.
**Ziel:** bereinigter Median der Berliner Bezirke von 42,2 % auf **unter 35 %**.
**Risiko:** gering, solange die Größe **gerechnet** und nicht behauptet ist. Der Auftrag
verbietet erfundene Geografie — eine Höhendifferenz aus den Koordinaten ist keine Erfindung.

### P3 — Das britische Faktenmodell auf die US-Tabelle übertragen

Manchester misst 3,5 Punkte besser als das Valley, und der Unterschied steht in den Feldern:
GB hat `region` **und** `nation` und vier Monatsfelder, US hat `state` und zwei. Das County in
den US-Vorlagen zu ergänzen (es liegt in der Ortsdatenbank) brächte dieselbe Streuung.

**Betrifft:** 1.944 US-Orte.
**Ziel:** US-Niveau auf Manchester-Niveau, also **unter 29 %**.
**Risiko:** mittel — es ist eine Textänderung an 1.944 Seiten und braucht die Wächterrunde.

### P4 — Die vier offenen Einzelpunkte

| | Umfang | Risiko |
|---|---|---|
| „minutengenau" in der Meta-Beschreibung | 3 Schlüssel × 34 Sprachen, ~12.000 Seiten | mittel (Rankingfläche) |
| 37 Länder ohne hreflang-Cluster (Istanbul!) | Ursache offen, braucht `topCityPaths`-Diff auf dem Server | gering |
| `shadowed-cities` liefert seit v1.20.41 keine Datei | API-Abfrage auf dem Server | gering |
| 343 kanadische Wahlkreise mit indexierbarer Wetterseite | Liste gegen die Ortstabelle | gering **per Liste**, hoch per Muster |

### P5 — Teil 15, die Prüfer-Simulation

**Ab jetzt erst sinnvoll** — sie misst den Stand nach der Recovery-Arbeit. Besuch ohne Cookies,
englische Browsersprache, von der Startseite durch die Hubs bis zu den Ortsseiten, mit
Stichproben aus kleinen und datenarmen Orten.

---

## 4. Was dieser Plan NICHT verspricht

**Keine Genehmigung.** Google bewertet die Stichprobe, die sein Crawler zieht, und nach
Kriterien, die niemand von außen nachrechnen kann. Was dieser Plan leisten kann, ist: den einen
mechanisch prüfbaren Blocker (P0) zu beseitigen und die Zahl, die „minderwertige Inhalte" am
ehesten meint — wie viel eine Seite trägt, das es nur auf ihr gibt — nachweislich zu verbessern.

**Und eine Einordnung, die zur Ehrlichkeit gehört:** ein Prozentwert ist kein
Richtlinienverstoß. Zwei Nachbarorte mit demselben Wetter aus demselben Modellpunkt *sind*
ähnlich, und das ist keine Täuschung, sondern Physik. Die belastbare Größe ist nicht „wie
ähnlich", sondern „was trägt die Seite, das es nur auf ihr gibt" — heute 2.900 Zeichen im
Valley, vor dem Deployment 2.650.

---

## 5. Empfohlene Reihenfolge

1. **P0 sofort** (Konto, 10 Minuten) — und mit dem Browsergriff gegenprüfen.
2. **P1** (eine Iteration, messbar an denselben 18 Orten).
3. **P2** (eine Iteration).
4. **P5** die Prüfer-Simulation — sie sagt, ob noch etwas Grobes übersehen wurde.
5. **Erst dann** die Prüfung beantragen.
6. P3 und P4 danach, als laufende Verbesserung.
