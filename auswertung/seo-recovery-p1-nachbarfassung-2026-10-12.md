# P1: Nachbarn ziehen nicht dieselbe Vorlage — gebaut, gemessen, gewächtert

Stand: 12.10.2026 · Code auf `main`, **nicht ausgeliefert** · Vorgänger-Messung:
[seo-recovery-deploy-und-nachher-2026-10-12.md](seo-recovery-deploy-und-nachher-2026-10-12.md)

---

## 1. Der Befund, der das ausgelöst hat

Die Nachher-Messung von heute Vormittag war gemischt: der bereinigte Median der achtzehn
Valley-Orte fiel von 34,5 % auf 32,2 %, aber **Cupertino und Saratoga stiegen von 42,5 % auf
46,2 %** — obwohl beide einen neuen, ortseigenen Absatz bekamen.

Die Ursache war nicht der Inhalt, sondern der Rahmen: beide zogen **dieselbe der drei Fassungen**.
Rund 150 Zeichen Vorlagenrahmen sind dann wortgleich, der eigene Teil ist rund 160. In einer
Dreiergruppen-Ähnlichkeit wiegt der geteilte Rahmen schwerer, als der eigene Inhalt ihn aufwiegt.

Der Hebel ist deshalb **nicht** mehr Vorlagen — drei gegen vier macht aus dem Drittel nur ein
Viertel —, sondern die Nachbarschaft in die Wahl einzubeziehen.

---

## 2. Was gebaut wurde

`web/src/lib/seo/neighbour-form.ts`, verdrahtet in die drei Fiche-Module (US, GB, AU) und in
`CityWeather.tsx`. Die Nachbarliste liegt auf der Seite ohnehin vor — das Anzeigen-Tor benutzt
dieselbe —, es kostet **keinen zusätzlichen Abruf**.

Die Wahl wird für den **ganzen sichtbaren Haufen in einer Ordnung** aufgelöst: absteigend nach
Einwohnern, bei Gleichstand nach Slug. „Größer" ist eine strikte Ordnung, der Graph also
kreisfrei — der größte Ort behält seine Streuwahl, jeder weitere weicht den **endgültigen** Wahlen
seiner nahen größeren Nachbarn aus. Keine Rekursion, kein Festpunkt, und das Ergebnis hängt nicht
davon ab, welche der beiden Seiten gerade gerendert wird.

**Es ändert kein Wort.** Jeder Ort bekommt denselben Satz Fassungen wie bisher, nur eine andere
daraus. Der Eingriff kann keine Aussage falsch machen und ist vollständig reversibel.

### Zwei Entwürfe, und warum der erste falsch war

Der erste ließ jeden Ort nur der **Streu-Basis** der größeren Nachbarn ausweichen, nicht deren
endgültiger Wahl. Gemessen hat das die Kollisionen halbiert (10 → 5 von 20) und **ausgerechnet
das genannte Paar nicht gelöst**: Cupertinos Basis ist 1, seine endgültige Wahl 0 — Saratoga wich
der 1 aus und landete ebenfalls auf 0. Ein Ausweichen vor einem Wert, den der andere gar nicht
mehr trägt, ist kein Ausweichen.

---

## 3. Die Messung

### 3.1 Die achtzehn Orte des Prüfcrawls

| | ohne | mit | |
|---|--:|--:|---|
| nahe Paare (< 10 km) mit **gleicher Fassung** | 10 von 20 | **1 von 20** | −90 % |
| alle 153 Paare mit gleicher Fassung | 61 | 48 | |
| Absatzähnlichkeit naher Paare, **Median** | 13,8 % | **0,5 %** | |
| **Cupertino / Saratoga, Absatzähnlichkeit** | **23,8 %** | **1,9 %** | |
| Cupertino / Saratoga, Fassung | 2 / 2 | **0 / 1** | |

Acht der achtzehn Orte ziehen jetzt eine andere Fassung. Das einzige verbleibende nahe Paar mit
gleicher Fassung ist **Los Altos / Palo Alto** (6,8 km): Los Altos hat drei nahe größere Nachbarn,
die zusammen **alle drei** Fassungen belegen. Dann ist eine Kollision unvermeidlich, und das Modul
bleibt bewusst bei der eigenen Wahl statt willkürlich zu verschieben — eine andere Kollision wäre
keine Verbesserung.

### 3.2 Alle drei Ländermodelle, über den ganzen Ortsdatensatz

Gemessen über `NEARBY_POOL` (weltweit ab 30.000 Einwohnern) gegen die echten Modulfunktionen:

| Modell | Orte mit Fiche | nahe Paare | gleiche Fassung | | Orte umgestellt |
|---|--:|--:|--:|--:|--:|
| **US** | 1.336 | 1.027 | 361 → **138** | −62 % | 178 |
| **GB** | 355 | 282 | 88 → **35** | −60 % | 50 |
| **AU** | 55 | 3 | 2 → **0** | −100 % | 2 |

Die Wirkung ist über alle drei Modelle gleich groß — das ist zu erwarten, denn die Regel kennt die
Sprache nicht, nur Entfernung und Einwohnerzahl. Der Rest (138 von 1.027) ist der oben
beschriebene strukturelle Deckel: bei drei Fassungen und vier nahen größeren Nachbarn geht es
nicht auf.

**Was diese Tabelle nicht ist:** eine Messung über alle 2.491 Fiche-Orte. `NEARBY_POOL` hält nur
Orte ab 30.000 Einwohnern, also 1.336 der 1.944 US-, 355 der 476 GB- und 55 der 157 AU-Orte. Für
die kleineren gilt dieselbe Mechanik, aber gemessen ist sie hier nicht.

---

## 4. Die Falle, die diese Messung zweimal fast verdorben hat

**Beim ersten Lauf meldete die Sonde „10 → 10, keine Änderung".** Das war kein Befund, sondern ein
abgeschalteter Mechanismus: ich reichte den eigenen Ort **ohne `slug`** herein, `keyOf` gab `null`
zurück, und die Auflösung brach in der ersten Zeile ab. Das Ergebnis sah aus wie ein ehrliches
„wirkt nicht".

Daraus folgte eine echte Härtung, nicht nur eine Sondenkorrektur: `slug` ist auf `City` und
`PlaceJson` **optional**. Ein Nachbar aus `/nearby` ohne gespeicherten Slug wäre über seinen Namen
gestreut worden — „palo alto" statt „palo-alto", ein anderer Index für denselben Ort, lautlos
falsch, weil die Streu-Basis der Module den Slug nimmt. Jetzt gilt `slug ?? slugify(name)`, genau
die Ableitung, die auch `cityPath` für eine Seite ohne gespeicherten Slug nimmt.

**Und ein zweites Mal griff die Falle aus v1.41.11:** eine Vergleichssonde importierte die
*geteilte* `stableHash`, während `us-city-copy` eine **eigene lokale FNV-1a** trägt, `gb-city-copy`
eine dritte. Drei Module, drei Streufunktionen. Darum nimmt `resolveNeighbourForms` die
Streufunktion **als Parameter vom Aufrufer** — wer hier eine festbaut, rechnet für zwei der drei
Module falsche Indizes aus, und das Ergebnis sieht trotzdem plausibel aus.

---

## 5. Der Wächter

`web/src/lib/seo/neighbour-form.guard.test.ts`, 12 Zusicherungen in fünf Blöcken. Er prüft nicht
nur „sind die Fassungen verschieden" — das wäre bei einem abgeschalteten Mechanismus grün:

* die Verdrahtung am **echten `usCityCopy`**, nicht an einer nachgebauten Streufunktion
* **Reproduzierbarkeit**: gemischte, umgekehrte und sortierte Nachbarlisten müssen dasselbe
  Ergebnis liefern, sonst trägt dieselbe Seite bei zwei Abrufen zwei Texte und ISR friert einen ein
* der Slug-Rückfall über `slugify`
* dass **kein Wort** geändert wird: jeder Absatz muss wortgleich einer Fassung desselben Orts sein,
  ohne stehengebliebenen Platzhalter
* **Cupertino und Saratoga namentlich** — der Block, der den ersten Entwurf entlarvte

**Mutationsgeprüft**, sechs Mutationen einzeln eingesetzt und zurückgenommen:

| Mutation | gefangen von |
|---|---|
| `keyOf` ohne `slugify` | „ohne Slug … SLUGIFIZIERTEN Namen" |
| `byRank` aufsteigend | „senkt die Kollisionen" |
| gegen die Basis statt die endgültige Wahl | „beide Seiten … dieselbe Auflösung" |
| Nähe spielt keine Rolle | 2 Tests |
| `formAvoidingNeighbours` weicht nie aus | 3 Tests |
| `resolveNeighbourForms` meldet nie einen Nachbarn | 5 Tests |

---

## 6. Ein Nebenbefund: ein Wächter pinnte wieder die Klammerform

`gb-city-copy.test.ts` verlangte den **wörtlichen** Aufruf `gbCityCopy("weather", lang, city)` und
wurde rot, weil das vierte Argument dazukam — die Verdrahtung war vollständiger als vorher. Zwei
Absätze darüber stand im selben Test der Kommentar, der genau diese Lehre erklärt. Jetzt prüft er
die Substanz: die Argumentliste bleibt offen, und dass die Nachbarschaft mitgeht, wird am **Namen**
geprüft.

---

## 7. Was offen bleibt

* **Die Wirkung auf der Seite ist noch nicht gemessen.** Gemessen ist die Fassungswahl und die
  Absatzähnlichkeit aus dem Code. Die bereinigte Seitenähnlichkeit — das Ziel aus dem Plan:
  Valley-Median unter 29 %, Maximum unter 40 % — lässt sich erst **nach dem Deployment** messen.
  Dass der Absatzanteil des genannten Paares von 23,8 % auf 1,9 % fällt, ist ein starkes Vorzeichen,
  aber keine Messung der Seite.
* Das verbleibende Paar **Los Altos / Palo Alto** und die 138 verbleibenden US-Kollisionen sind der
  strukturelle Deckel bei drei Fassungen. Eine vierte Fassung je Ansicht würde ihn heben; das ist
  eine Textarbeit und gehört nicht in diesen Eingriff.
* Orte unter 30.000 Einwohnern sind in der Breitenmessung nicht enthalten (Abschnitt 3.2).
