# P2: Die Bezirkssätze — drei Formen, und der Haufen verteilt sie reihum

Stand: 12.10.2026 · Code auf `main`, **nicht ausgeliefert** · Plan:
[seo-recovery-plan-adsense-2026-10-12.md](seo-recovery-plan-adsense-2026-10-12.md) § P2

---

## 1. Der Befund

Die Berliner Bezirke waren mit **42,2 % bereinigter Ähnlichkeit** die schwächste von fünf
gemessenen Ortsgruppen — schwächer als Manchester (28,7 %), das Valley (32,2 %) und das
Ruhrgebiet (34,3 %). Die Ursache steckt in `en-city-districts.ts`: zwei Bezirke derselben Stadt
haben dasselbe Wetter aus demselben Modellpunkt, dieselbe Region, dasselbe Land, und alles, was
sie unterschied, waren **drei Variablen in einer einzigen Satzform**.

Und die Haufen sind groß:

| Bezugsstadt | Zeilen | | Bezugsstadt | Zeilen |
|---|--:|---|---|--:|
| Paris | 157 | | New York City | 67 |
| Madrid | 111 | | **Berlin** | **59** |
| Toronto | 78 | | Neapel | 55 |
| Barcelona | 78 | | Lissabon | 46 |
| Tokyo | 75 | | Hamburg | 39 |
| London | 73 | | Montréal | 38 |

157 Seiten mit einem Satz, der sich nur in Zahl und Himmelsrichtung unterscheidet.

---

## 2. Was gebaut wurde

Drei Satzformen statt einer. Jede sagt **dasselbe** und behauptet **nichts** — Name, Entfernung,
Himmelsrichtung, Bezugsstadt, kein Wort über das Wetter, kein Wort über Zugehörigkeit. Das ist die
Bedingung, unter der diese Schicht ohne Faktenprüfung ausgeliefert werden darf, und sie bleibt
unberührt.

```
[0]  Lichtenberg lies about 6.1 km east of the centre of Berlin.
[1]  Measured from the centre of Berlin, Marzahn sits about 11 km to the east.
[2]  The coordinates this page uses for Hellersdorf are about 13 km east of the centre of Berlin.
```

### Die Ordnung ist der Kern, nicht die Formzahl

Die Form kommt **nicht** aus einer Streufunktion über den Slug. Bei drei Fassungen und 157
Geschwistern teilt dann immer ein Drittel die Form — beliebig verteilt, also auch bei den
Zeilen, die sich am ähnlichsten sind. Stattdessen wird sie für den **ganzen Haufen reihum**
vergeben, geordnet nach **Himmelsrichtung, dann Entfernung, dann Slug**.

Diese Ordnung ist die eigentliche Arbeit: die zwei Zeilen eines Haufens, die sich am ähnlichsten
sind, liegen in derselben Richtung und etwa gleich weit draußen — also stehen sie in der Ordnung
**nebeneinander** und bekommen garantiert verschiedene Formen. Eine Ordnung nach Slug hätte genau
das nicht geleistet, und die Mutationsprüfung zeigt es (§ 4).

### Warum nicht `neighbour-form.ts` wie bei P1

Dessen Nachbarliste kommt von `nearbyCities`, und die hat einen Einwohnerboden
(`SECONDARY_CITY_MIN_POP`), weil sie sonst in die eigenen Bezirke der Seitenstadt entartet. Auf
einer Bezirksseite enthält sie deshalb **gerade nicht** die Geschwisterbezirke. Der Haufen steht
dafür vollständig in dieser Tabelle und braucht keinen Abruf.

---

## 3. Die Messung

Über alle **3.125** Zeilen, Dreiergruppen-Jaccard über den gezeichneten Satz, verglichen gegen die
Vorversion (Form 0 für alle).

### 3.1 Die zehn größten Haufen, alle Paare

| Haufen | n | alt Median | **neu Median** | alt Max | **neu Max** |
|---|--:|--:|--:|--:|--:|
| Paris | 157 | 17,6 % | **12,5 %** | 83,3 % | **50,0 %** |
| Madrid | 111 | 18,8 % | **13,0 %** | 81,8 % | **50,0 %** |
| Toronto | 78 | 17,6 % | **12,5 %** | 80,0 % | **44,4 %** |
| Barcelona | 78 | 16,7 % | **11,5 %** | 66,7 % | **47,6 %** |
| Tokyo | 75 | 20,0 % | **14,3 %** | 80,0 % | **50,0 %** |
| London | 73 | 20,0 % | **13,6 %** | 80,0 % | **50,0 %** |
| New York City | 67 | 27,8 % | **20,0 %** | 83,3 % | 76,9 % |
| **Berlin** | 59 | 20,0 % | **13,6 %** | 80,0 % | **50,0 %** |
| Neapel | 55 | 20,0 % | **13,0 %** | 61,5 % | **50,0 %** |
| Lissabon | 46 | 20,0 % | **13,0 %** | 80,0 % | **44,4 %** |

### 3.2 Die ähnlichsten Paare — das ist die Zahl, auf die es ankommt

Gleiche Himmelsrichtung, Entfernung innerhalb von 2 km: **1.759 Paare**.

| | alt | neu |
|---|--:|--:|
| teilen eine Form | — | **12,3 %** (Zufall wäre 33,3 %) |
| Satzähnlichkeit, **Median** | 35,7 % | **8,0 %** |
| Satzähnlichkeit, Max | 90,0 % | **76,9 %** |

Die Formverteilung über alle 3.125 Zeilen ist 1.047 / 1.041 / 1.037 — gleichmäßig, ohne dass
irgendwo eine Form bevorzugt wird.

---

## 4. Der Wächter

`en-city-districts.test.ts`, von 13 auf **17** Zusicherungen, darunter ein neuer Block zur
Reihum-Vergabe: gleichmäßige Verteilung, Reproduzierbarkeit (zwei Formen für dieselbe Seite
heißen, dass ISR eine davon einfriert und der Zufall des ersten Abrufs entscheidet, welche), die
**ausnahmslose** Zusage, dass zwei in der Ordnung benachbarte Zeilen nie dieselbe Form tragen, und
die Messung aus § 3.2 als Zusicherung.

**Mutationsgeprüft**, vier Mutationen:

| Mutation | gefangen von |
|---|---|
| Ordnung nur nach Slug | 3 Tests, u. a. „senkt die Satzähnlichkeit" |
| Form per Streuung je Zeile statt reihum | 3 Tests |
| nur noch eine Form | „verteilt die Formen … annähernd gleich" |
| Ordnung nur nach Entfernung, Richtung ignoriert | 3 Tests |

### Zwei Nebenbefunde aus der Wächterarbeit

**Der bestehende Wetter-Wächter prüfte nach meiner Änderung fast nichts mehr.** Er schnitt die
Satzliterale mit `SRC.slice(SRC.indexOf("export function enSituationPhrase"))` heraus — und die
Vorlagen stehen jetzt in der `FORMS`-Liste **davor**. Übrig blieben „less than a kilometre" und
„about … km". Der Test wäre grün geblieben, weil er die Grundgesamtheit verloren hatte, und das
sieht man ihm nicht an. Er schneidet jetzt ab `const FORMS:` und prüft **zuerst, dass die drei
Formen im geprüften Abschnitt wirklich stehen**.

**Ein Test hing unbemerkt an Form 0.** „nimmt den lokalisierten Namen" verlangte „Setagaya lies"
und wurde bei *jeder* Mutation der Formvergabe rot — ein Test, der bei einem Defekt rot wird, den
er nicht zu prüfen behauptet, verschleiert beide. Er prüft jetzt formunabhängig.

---

## 5. Was P2 damit NICHT erledigt hat

**Die zweite gerechnete Größe fehlt weiter.** Der Plan nennt sie, und sie ist die richtige
Maßnahme: `places.elevation` steht in der Datenbank (`INTEGER, metres, NULL if unknown`), und eine
Höhendifferenz zum Stadtzentrum wäre pro Bezirk verschieden, aus den Daten **gerechnet** und damit
ohne Faktenprüfung lieferbar.

Sie ist hier blockiert, und zwar an zwei Stellen:

1. **Das Frontend liest die Spalte nirgends.** `City`/`PlaceJson` führen kein `elevation`, also
   müsste die Java-Seite sie mitliefern — eine API-Änderung mit eigenem Deployment.
2. **Die Tabelle ist aus der Datenbank erzeugt**, nicht von Hand getippt. Eine Neuerzeugung mit
   Höhenfeld braucht einen Lauf gegen die Produktions-DB. Der SSH-Zugriff auf den Server wird von
   der Berechtigungsprüfung dieser Sitzung abgelehnt (`Production Reads`), also kann ich den Lauf
   nicht machen.

**Was ich brauche, um P2 zu vollenden:** entweder die Freigabe für einen lesenden
`psql`-Lauf auf dem Server (eine Abfrage, 3.125 Zeilen, keine Schreibrechte nötig), oder die
Entscheidung, die Höhe über die Java-API nachzuliefern. Beides ist eine Ansage, die mir nicht
zusteht.

**Und die Seitenmessung steht noch aus:** gemessen ist die Satzähnlichkeit aus dem Code. Das
Plan-Ziel — Berliner Bezirke von 42,2 % auf unter 35 % bereinigt — ist erst nach einem Deployment
messbar. Der Satz ist rund 70 von rund 2.400 Zeichen eigener Seitentext, also wird der
Seitenwert weniger stark fallen als die Satzzahl; wie viel, sagt nur die Messung.
