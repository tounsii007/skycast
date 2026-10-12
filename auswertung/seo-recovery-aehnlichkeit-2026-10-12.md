# Teil 9: Ähnlichkeit der Nachbarstädte — gemessen

Stand: 12.10.2026 · `main` v1.41.21 · **ausgeliefert v1.40.94**

Der Auftrag nennt als historischen Befund „Cupertino vs. Saratoga: ungefähr 88 % Wortgleichheit"
und verlangt, **neu zu messen** — und dabei zu unterscheiden zwischen identischer
UI-Beschriftung, identischen aber korrekten Wetterwerten, identischen generischen Textblöcken
und tatsächlichen individuellen Ortsinformationen.

Gemessen wurden die **achtzehn Orte, die der AdSense-Prüfcrawl vom 01.10.2026 am Stück
ablief**: Campbell, Cupertino, Fremont, Los Altos, Los Gatos, Menlo Park, Milpitas, Palo Alto,
Pleasanton, Redwood City, San Bruno, San Jose, San Leandro, San Mateo, Santa Clara, Saratoga,
South San Francisco, Sunnyvale.

---

## 1. Methode

Gelesen wird der **sichtbare Text aus dem Server-HTML** — Skripte, Stile und die RSC-Nutzlast
fliegen raus. Rohes RSC als Seitentext zu zählen ist der Fehler, vor dem der Auftrag in 8.3
ausdrücklich warnt, und er hätte hier jede Zahl verdorben.

Drei Größen je Paar statt einer:

| Größe | was sie misst |
|---|---|
| **roh** | Jaccard über alle Wort-Dreiergruppen des sichtbaren Textes |
| **bereinigt** | dasselbe, nachdem jede Zeile entfernt wurde, die auf **allen achtzehn** Seiten steht |
| **eigen** | Zeichen, die auf **keiner** anderen der achtzehn Seiten vorkommen |

Die bereinigte Zahl ist die ehrliche: sie nimmt Navigation, Footer und Beschriftungen heraus,
die auf jeder Wetterseite der Welt gleich sein müssen.

---

## 2. Der Ist-Zustand (ausgeliefert, v1.40.94)

```
Seiten                              18
Zeilen sichtbarer Text je Seite    893 (Median)
Zeilen, die auf ALLEN stehen       297   ← Navigation, Footer, Beschriftungen
Paare                              153
```

| | Median | Maximum |
|---|---:|---:|
| **roh** | **54,6 %** | **73,6 %** (San Bruno / South San Francisco) |
| **bereinigt** | **34,5 %** | **47,9 %** (dasselbe Paar) |

### Das vom Auftrag genannte Paar

```
Cupertino / Saratoga     roh 63,0 %     bereinigt 42,5 %
```

**Die historischen 88 % sind nicht reproduzierbar.** Entweder wurde damals anders gemessen
(roh über das HTML statt über den sichtbaren Text wäre der naheliegende Unterschied) oder die
Seiten haben sich seither verändert. Beides ist möglich; welches zutrifft, ist von hier aus
nicht zu entscheiden, weil die damalige Methode nicht aufgeschrieben ist.

**Was die Zahl trotzdem sagt:** 34,5 % bereinigter Median ist kein guter Wert. Jede Seite trägt
nur **22 bis 36 Zeilen** und **2.167 bis 3.207 Zeichen**, die auf keiner anderen der achtzehn
vorkommen — bei 893 Zeilen Gesamttext.

---

## 3. Was die nicht ausgelieferte Arbeit daran ändert

Die US-Lagesätze (v1.41.11, dazu v1.41.17 für die Richtungswörter) sind gebaut und **nicht
live**. Aus dem Code gerechnet für dieselben achtzehn Orte:

```
Absätze gezeichnet          18 von 18
verschiedene Absätze        18        ← keine zwei Orte teilen einen
Zeichen gesamt           5.542        ← Mittel 308 je Ort
```

Für das genannte Paar, Wort für Wort:

> **Cupertino:** „Read this page's hours and days against where Cupertino actually sits: **at the
> foot of the peninsula ridge at the western end of the valley. The gap in that ridge lets a cool
> stream of air down into the town at dusk.** Local ground shapes an hourly forecast more than a
> place's position within California does."

> **Saratoga:** „Read this page's hours and days against where Saratoga actually sits: **on the
> alluvial fans where the Santa Cruz Mountains meet the valley floor. The canyon mouths above
> send a cool draught down into the town after dark.** Local ground shapes an hourly forecast
> more than a place's position within California does."

**Die beiden neuen Absätze teilen 20 von 84 Wort-Dreiergruppen — 23,8 %.** Drei Viertel des
hinzugefügten Textes ist für genau einen der beiden Orte wahr.

| | Cupertino | Saratoga |
|---|---:|---:|
| eigener Text heute | 2.609 Zeichen | 2.625 Zeichen |
| neuer Absatz | +307 | +311 |
| **Zuwachs** | **+11,8 %** | **+11,8 %** |

---

## 4. Was diese Messung NICHT sagt

* **Sie ist kein Nachher.** Gemessen ist der Ist-Zustand live und der Beitrag **eines** der
  gebauten Bausteine. Die vollständige Nachher-Ähnlichkeit lässt sich erst nach dem Deployment
  messen — der Lagesatz ist nur eine von mehreren Änderungen (das Anzeigen-Tor, die
  Hub-Zusagen, die gerechneten Bezirkssätze wirken auf andere Seiten).
* **Ein Prozentwert ist kein Richtlinienverstoß.** Der Auftrag sagt das selbst, und es gilt
  hier: 34,5 % bereinigte Übereinstimmung zwischen zwei Nachbarorten mit demselben Wetter aus
  demselben Modellpunkt ist zum Teil unvermeidlich. Die Frage ist nicht „wie hoch", sondern
  „was ist eigen" — und das sind heute 2.600 Zeichen je Seite, bald 2.900.
* **Achtzehn Orte sind kein Korpus.** Sie sind die achtzehn, die der Prüfcrawl gelesen hat, und
  deshalb die richtigen für diese Frage. Für eine Aussage über 26.987 indexierte Orte bräuchte
  es eine Stichprobe über die Größenklassen.

---

## 5. Nebenbefunde aus der Messung

* **`Campbell` hat keine Monats-FAQ** (0 Antworten, während die anderen siebzehn je zwei
  tragen): `usCityFaq` verlangt beide Monatsfelder, und Campbell fehlt eines. Das ist die
  entworfene Enthaltsamkeit — eine Antwort ohne Stationsdeckung wäre geraten —, aber es kostet
  der Seite rund 440 Zeichen gegenüber ihren Nachbarn, und sie ist ohnehin die textärmste der
  achtzehn (2.167 Zeichen eigen).
* **Die eigene Sonde wurde gedrosselt.** Beim neunten Abruf in Folge antwortete der Proxy mit
  der Einlassseite („Weathervio – one moment", `meta refresh`, `noindex`, 625 Byte) statt mit
  der Stadtseite. Nach zwanzig Sekunden Pause ging derselbe Abruf durch. Das ist ein bekanntes
  Verhalten und **kein Produktionsfehler**; es heißt aber, dass jede Serienmessung gegen diese
  Domain Pausen braucht, sonst misst sie die Drossel.

---

## 6. Offen

**Das Deployment.** Ich habe die Freigabe, konnte sie aber nicht nutzen: der SSH-Zugriff auf
`87.106.30.105` wird von der Berechtigungsprüfung dieser Sitzung abgelehnt (`Production
Reads`). Ohne ihn ist weder `DRY_RUN=1 bash deploy/vps-update.sh` noch der echte Lauf möglich.

Solange das so bleibt, misst **jede** Produktionsmessung den Stand **vor** der gesamten
Recovery-Arbeit — Teil 15 (Prüfer-Simulation) eingeschlossen.
