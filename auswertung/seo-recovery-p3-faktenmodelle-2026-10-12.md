# P3: Das britische Faktenmodell auf die US-Tabelle — die Annahme ist widerlegt

Stand: 12.10.2026 · Code auf `main`, **nicht ausgeliefert** · Plan:
[seo-recovery-plan-adsense-2026-10-12.md](seo-recovery-plan-adsense-2026-10-12.md) § P3

---

## 1. Was der Plan behauptete — und was die Messung sagt

> „Manchester misst 3,5 Punkte besser als das Valley, und der Unterschied steht in den Feldern:
> GB hat `region` **und** `nation` und vier Monatsfelder, US hat `state` und zwei. Das County in
> den US-Vorlagen zu ergänzen brächte dieselbe Streuung."

**Das war falsch, und die Zahl, die es widerlegt, steht in denselben Tabellen.** GB hat die vier
Monatsfelder nominell — aber sie sind fast leer:

| Feld | US (1.944 Orte) | GB (476 Orte) | AU (157 Orte) |
|---|--:|--:|--:|
| `hottest` | **97,7 %** | 24,8 % | 90,4 % |
| `coldest` | **97,7 %** | 20,0 % | 98,1 % |
| `wettest` | — | 21,8 % | 94,3 % |
| `driest` | — | 21,8 % | 50,3 % |
| `setting` / `signature` / `second` | 100 % | 100 % | 45,2 % |

Und was auf der Seite ankommt, kehrt das Bild vollständig um:

| | US | GB |
|---|--:|--:|
| Absatz, Median | 302 Zeichen | 327 Zeichen |
| **FAQ-Antworten, Median** | **2** | **0** |
| FAQ-Antworten im Mittel | 1,95 | 0,45 |
| **Orte ohne jede FAQ** | **44 (2,3 %)** | **345 (72,5 %)** |

Das britische Korpus liefert weniger, nicht mehr. Der gemessene Vorsprung von Manchester
(28,7 % gegen 32,2 %) kommt **nicht** aus den Feldern — er kommt aus den geschriebenen Klauseln,
die dort länger sind: `signature` 95 gegen 69 Zeichen, `second` 97 gegen 72.

**Damit ist P3 in der Form, in der der Plan ihn nennt, erledigt: er wäre eine Textänderung an
1.944 Seiten gewesen, die ihr Ziel nicht erreicht hätte.**

### Und das County war auch datenseitig nicht da

Die Annahme „es liegt in der Ortsdatenbank" stimmt nur halb: `places.admin2_code` ist ein
**Code** (`US.CA.085`), kein Name. Als Namen liefert ihn nur die Geocoding-API — und die gibt bei
`count=1` nachweislich auch *andere* Orte gleichen Namens zurück
([[geocode-sonde-ohne-lang-misst-den-falschen-namen]]). Ein falsch zugeordnetes County wäre genau
die erfundene Geografie, die der Auftrag verbietet. Ohne DB-Zugriff ist das nicht sauber machbar.

---

## 2. Eine zweite eigene Annahme, auch widerlegt

Ich hielt das US-Tor für den Grund der 44 leeren Orte: `usCityFaq` verlangt `hottest` **und**
`coldest` konjunktiv, also müsste ein Ort mit nur einem Wert leer ausgehen. Das Aufteilen des
Tores hätte diese Orte gerettet.

Gemessen: **US hat 0 Orte mit nur einem der beiden Werte.** Alle 44 haben *keinen*. Das Aufteilen
des Tores gewinnt exakt null Antworten.

**Damit korrigiere ich auch eine Zahl aus dem Teil-9-Bericht von heute Vormittag**: dort stand,
Campbell fehle „eines" der beiden Monatsfelder. Campbell fehlen **beide** — die Zeile trägt
`state`, `setting`, `signature`, `second` und sonst nichts.

---

## 3. Was stattdessen in den Daten lag: 104 ungenutzte Antworten

`gb-city-facts` führt `driest` für **104 Orte**, und `gbCityFaq` fragte ihn **nie**. Die Antworten
lagen ungenutzt in der Tabelle.

Die Zulässigkeitsprüfung ist die **Streuung**, nicht die Existenz des Feldes — denn der heißeste
Monat ist aus genau diesem Grund schon bewusst ausgeschlossen:

| Feld | Werte | verschieden | größter Anteil | gefragt? |
|---|--:|--:|--:|---|
| `wettest` | 104 | 9 | 43 % (October) | ja, schon vorher |
| **`driest`** | **104** | **13** | **40 % (March)** | **ja, neu** |
| `coldest` | 95 | 5 | 57 % (January and February) | ja, schon vorher |
| `hottest` | 118 | **3** | **85 % (July)** | **nein, und das bleibt so** |

`driest` streut **besser** als das schon gefragte `coldest`. `hottest` liefert für 85 % der Orte
„July" — 100 gleiche Antworten wären genau die Duplizität, gegen die diese Runde arbeitet. Der
Wächter hält beides fest, mit der Begründung.

### Der Gewinn

| | vorher | nachher |
|---|--:|--:|
| FAQ-Antworten über alle 476 Orte | 214 | **318** |
| Orte, die gewinnen | — | **104** |
| Orte ohne jede FAQ | 345 | 342 |

Die Zahl der leeren Orte fällt kaum, weil die Monatsfelder auf denselben Orten sitzen (93 der 104
tragen beide Regenwerte). Der Gewinn liegt bei den 104, die schon etwas hatten und jetzt eine
dritte Antwort tragen.

### Die Formulierung ist absichtlich anders gebaut

Beide Regenantworten stehen auf **derselben Seite untereinander**. Zweimal „on the long-run
station record the … rainfall of the year falls in" hätte die Seite länger, aber nicht reicher
gemacht — und das ist genau der Fehler, gegen den diese Runde arbeitet. Die neue Antwort nimmt
Bezug auf dieselbe Quelle, ohne sie neu zu beschreiben:

> **Wettest:** „October — on the long-run station record the heaviest rainfall of the year falls
> in that month in Aberdare, Rhondda Cynon Taf. *[Signature.]*"
> **Driest:** „March — at the other end of the same record, that month collects the least rain of
> the year in Aberdare, Rhondda Cynon Taf."

Ein Wächter misst das: die zwei Antworten eines Ortes dürfen höchstens 20 % ihrer
Wort-Dreiergruppen teilen.

---

## 4. Der Wächter

`gb-city-copy.test.ts`, von 44 auf **47** Zusicherungen. Neu: die Trockenfrage wird gestellt,
wenn ein Wert da ist, und nie ohne; die zwei Regenantworten sind verschieden formuliert; die
Abdeckung über alle 476 Orte ist mindestens 300 Antworten. Der bestehende Ausschluss des
heißesten Monats trägt jetzt die nachgemessene Begründung (118 Werte, drei verschieden, 85 %
„July").

**Mutationsgeprüft:**

| Mutation | gefangen von |
|---|---|
| Trockenfrage entfernt | 3 Tests |
| gleiche Formulierung wie die Regenfrage | „phrases the two rain answers differently" |
| Trockenfrage ohne Wert gestellt | 5 Tests |

---

## 5. Was offen bleibt

* **Die GB-Monatsdaten sind der eigentliche Mangel**, nicht das Textmodell: 75–80 % der
  britischen Orte haben keinen einzigen Monatswert, während die US-Tabelle 97,7 % Abdeckung hat.
  Der Grund ist methodisch — GB deckelt bei 60 km (Temperatur) und **35 km** (Niederschlag), US
  bei 150 km. Den Deckel zu lockern ist eine Entscheidung über die Belastbarkeit einer Aussage und
  gehört nicht nebenbei geändert; die Alternative ist ein neuer Ableitungslauf gegen das
  Stationsarchiv.
* **`hottest` für 118 GB-Orte bleibt ungenutzt**, und das ist richtig so, solange die Ableitung
  85 % „July" liefert.
* Die Wirkung auf der Seite ist wie bei P1 und P2 erst nach einem Deployment messbar.
