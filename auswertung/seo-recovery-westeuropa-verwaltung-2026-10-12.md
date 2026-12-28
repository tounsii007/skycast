# Westeuropa, Iteration 1: die Verwaltungszuordnung auf dem englischen Baum

Stand: 12.10.2026 · Code auf `main`, **nicht ausgeliefert**

---

## 1. Die Lücke, gemessen

Der englische Baum ist der, den der AdSense-Prüfer liest — ohne `Accept-Language` liefert `/`
`<html lang="en">`, heute nachgemessen. Und er ist der dünne: **jedes Marktkorpus hat ein
Sprachtor** (`lang === "de"` / `"fr"` / `"it"` …), also schweigen sie auf Englisch alle.

Gemessen über alle **3.664 westeuropäischen Sitemap-Adressen**, was auf Englisch einen eigenen
Absatz hatte (Handportrait, Hauptstadtzeile, GB-Fiche, Lagesatz):

```
GB     586 Seiten   98,3 %   ← die britische Fiche trägt sie
ES     516          71,1 %
FR     448          67,2 %
NL     229          67,2 %
DE     761          64,5 %
IT     445          56,4 %
DK/SE/NO/FI/GR       8-25 %  ← NULL Lagesätze
──────────────────────────────
GESAMT 3.664        66,5 %   →  1.228 Seiten OHNE eigenen Absatz
```

Warum die Nordländer und Griechenland bei null stehen: der Lagesatz (`en-city-districts`)
verlangt eine **dominante Nachbarstadt** — dreimal so groß in 15 km, oder 100.000+ in 20 km.
Skandinavische und griechische Städte sind eigenständige Orte, keine Vorstädte. Die Regel lehnt
dort korrekt ab.

---

## 2. Zwei Wege, die ich geprüft und verworfen habe

### Die Lage im Land aus den Koordinaten rechnen — **verworfen, weil gemessen falsch**

Derselbe Ansatz, der in `en-city-districts` trägt: Perzentil-Rahmen je Land (8./92. Perzentil der
Orte ab 30.000, robuster gegen Kanaren und Azoren als Min/Max), Drittelbänder, Oktanten.

Geprüft an 39 Orten, deren Lage im Land unabhängig bekannt ist: **24 Treffer von 39.** Und die
Fehlschläge sind keine Rechenfehler, sondern **Ermessensfragen**: ist Brest „west" oder
„north-west"? Ist Malmö „south" oder „south-west"? Eine Richtungsangabe, die ein Einheimischer
bestreiten würde, ist genau die erfundene Geografie, die der Auftrag verbietet.

Dieselbe Prüfung entlarvte nebenbei meine eigene Prüfliste: mein „Salamanca" traf den **Madrider
Zwilling** statt der Stadt (die spanische Sitemap-Adresse `spain/salamanca` ist die geschattete
Variante, H1 „Salamanca (Community of Madrid)").

### Die Prosa der Marktkorpora übersetzen — **verworfen, weil zu teuer**

`entorno` (ES), `lage` (DE), die italienischen Klauseln sind faktengeprüft, aber Prosa in ihrer
Sprache. [[translation-second-pass-pays]] misst, was Maschinenübersetzung kostet: **40 %
Lehnübersetzungen**. 799 Absätze so zu übertragen ist eine eigene Kampagne.

---

## 3. Was stattdessen in den Tabellen lag

Die fünf Marktkorpora führen **Eigennamen der Verwaltungsebene** — und Eigennamen brauchen keine
Übersetzung, nur ihre englische Schreibung:

| Korpus | Feld | Werte unter den Lücken |
|---|---|--:|
| `de-city-facts` | `land` | 13 (Nordrhein-Westfalen 64, Niedersachsen 45) |
| `fr-city-facts` | `dep` + `num` | 74 Départements |
| `it-city-facts` | `regione` | 20 Regionen |
| `es-city-facts` | `prov` + `ccaa` | 44 Paare |
| `nl-city-facts` | `prov` | 11 Provinzen |

**Deckung über die 835 Lücken dieser fünf Länder: 799, also 95,7 %.** Die 36 ohne Feld sind fast
alle Bezirke — spandau, kalk, mitte, eixample, oost, noord, mestre — und es ist richtig, dass die
nichts bekommen.

Und der Auftrag verlangt genau das: **Abschnitt 3.1 will die Verwaltungszuordnung sichtbar
haben**, und sie stand bisher in der H1 nicht.

---

## 4. Fünf echte Fehlabbildungen, die das Bauen zutage gebracht hat

Der erste Lauf schickte alle Werte durch `localizedRegion`. Das Ergebnis stand gezeichnet auf dem
Schirm, und zwei Sätze davon waren grob falsch:

| Wert | `localizedRegion` | richtig | Folge |
|---|---|---|---|
| FR `Nord` | „Northern State" | **Nord** | „Dunkirk lies in the Northern State department" |
| FR `Vienne` | „Vienna" | **Vienne** | **Poitiers in der österreichischen Hauptstadt** |
| ES Provinz `Madrid` | „Community of Madrid" | **Madrid** | falsche Verwaltungsebene |
| ES Provinz `Valencia` | „Valencian Community" | **Valencia** | dieselbe |
| IT `Basilicata` | „Basilicate" | **Basilicata** | der **französische** Name |

Daraus die Regel: **französische Départements und spanische Provinzen werden nicht übersetzt**
(100 der 103 Départements blieben ohnehin unverändert), Land, Region, Provincie und Gemeinschaft
schon — dort sind alle Abbildungen richtig.

Geprüft wurde **jeder Wert jeder Tabelle**, nicht eine Stichprobe: die Mengen sind geschlossen und
klein, also ist „alle" billiger als „einige".

### Zwei Reparaturen, die über diesen Satz hinaus wirken

* **`place-region-exonyms.ts`: `en: "Basilicate"` → `"Basilicata"`.** Der französische Name stand
  auf jeder englischen Seite der Region, nicht nur in meinem Satz. Schlüsselsicher, weil der
  Lookup **jede** Schreibung indexiert; der Ratschen-Test wurde mitgezogen.
* **„Canarias" → „Canary Islands".** Die Exonymtabelle kennt nur „Islas Canarias", die Fiche
  schreibt die amtliche Kurzform — **22 Orte** hätten „in Canarias" gedruckt. Alle 19
  Gemeinschaftswerte der Fiche sind jetzt einzeln durchgezählt, und der Wächter zählt sie nach.

---

## 5. Das Ergebnis

| Land | Sitemap | vorher | **nachher** | gewonnen |
|---|--:|--:|--:|--:|
| FR | 448 | 67,2 % | **100,0 %** | +147 |
| DE | 761 | 64,5 % | **98,3 %** | +257 |
| IT | 445 | 56,4 % | **97,8 %** | +184 |
| ES | 516 | 71,1 % | **97,9 %** | +138 |
| NL | 229 | 67,2 % | **99,1 %** | +73 |
| GB | 586 | 98,3 % | 98,3 % | – |
| PT · BE · AT · CH · IE | 356 | 42–78 % | unverändert | – |
| DK · SE · NO · FI · IS · MT · GR | 320 | 8–33 % | unverändert | – |
| **GESAMT** | **3.664** | **66,5 %** | **88,3 %** | **+799** |

### Und die Ähnlichkeit innerhalb eines Haufens, gemessen statt vermutet

Die erste Fassung war **ein** Satz. Gemessen im größten Haufen je Land war das zu wenig, also drei
Fassungen (über den Slug gestreut):

| Haufen | n | eine Fassung | **drei Fassungen** |
|---|--:|--:|--:|
| `the German state of North Rhine-Westphalia` | 64 | 75,0 % | **36,4 %** |
| `the province of Alicante, in the Valencian Community` | 11 | 77,8 % | **41,7 %** |
| `the Dutch province of Gelderland` | 13 | 71,4 % | **30,0 %** |
| `the Italian region of Apulia` | 26 | 62,5 % | **30,0 %** |
| `the Pas-de-Calais department (62)` | 8 | 57,1 % | **21,1 %** |

Keine Reihum-Vergabe wie bei den Bezirkssätzen, und das ist Absicht: dort gibt es eine
**geografische Nachbarschaft** zu respektieren (zwei Bezirke in derselben Richtung, gleich weit
draußen), hier ist der Haufen ein ganzes Bundesland. Eine Streuung über den Slug genügt.

---

## 6. Der Wächter

`en-admin-copy.guard.test.ts`, 14 Zusicherungen. Er prüft **jeden** Wert jeder Tabelle, die beiden
namentlichen Fälle (Dunkerque/Nord, Poitiers/Vienne), alle 19 spanischen Gemeinschaftswerte gegen
eine geprüfte englische Liste, den Artikel vor der Gemeinschaft, dass der Satz **kein Wort** über
Wetter oder Gelände sagt, und die Reihenfolge in der Portrait-Kette.

**Mutationsgeprüft, sechs Mutationen:**

| Mutation | gefangen von |
|---|---|
| FR wieder übersetzen | 2 Tests |
| ES-Provinz übersetzen | „hält die spanische Provinz auf ihrer Ebene" |
| Doppelungsregel auf die englischen Formen | „wiederholt die Provinz nicht" — **erst nach einer Nachschärfung** |
| Artikel immer setzen | „setzt „the“ … genau dann, wenn sie es braucht" |
| nur eine Fassung | „verteilt die drei Fassungen" |
| Verdrahtung entfernt | „steht in der Portrait-Kette hinter dem Lagesatz" |

### Zwei Dinge, die erst die Mutationsprüfung gezeigt hat

**Die Doppelungsregel war falsch, und mein Wächter hat sie gefunden.** Sie verglich den
**englischen** Gemeinschaftsnamen mit dem **spanischen** Provinznamen und ließ damit genau die
Fälle durch, die sie abfangen sollte: „the province of Navarra, in Navarre." und „the province of
Illes Balears, in the Balearic Islands." Die Doppelung ist eine Eigenschaft der **Daten**, und dort
gehört sie gemessen.

**Und der Wächter hatte eine Lücke:** mit `lorca` und `melilla` allein blieb er grün, als die Regel
auf die englischen Formen zurückgedreht wurde — bei diesen beiden fallen spanische und englische
Form nicht auseinander. `pamplona`, `tudela`, `palma` und `ibiza` stehen jetzt namentlich im Test.

### Zwei Wächtermaße, die ich korrigiert habe

* **Das Maß war der ganze Satz statt der Naht.** „North Rhine-Westphalia" enthält „North", und
  mein Geländemuster meldete Nordrhein-Westfalen als Geländeaussage. Gemessen wird, was die
  Schicht **selbst** setzt — [[das-mass-ist-die-naht-nicht-der-text]].
* **Der Test schlug `re/saint-denis` unter „FR" nach.** `FR_VILLES` führt die acht
  Überseegebiete mit eigenem Präfix: `re/saint-denis` ist Saint-Denis auf La Réunion,
  `fr/saint-denis` das in Seine-Saint-Denis. Mein erster Lauf meldete sechs Fehler, von denen
  keiner einer war.

---

## 7. Die Suite

`tsc` und ESLint sauber, **12.769 Tests grün**. Ein erster Volllauf meldete einen Ausfall in
`view-render-budget.test.tsx` — ein **Zeitbudget**-Test, der allein grün ist und beim zweiten
Volllauf ebenfalls. Lastflattern, keine Regression; nachgeprüft statt angenommen.

---

## 8. Die nächsten Iterationen, nach Umfang

| Land | Sitemap | heute | was fehlt |
|---|--:|--:|---|
| **BE** | 131 | 65,6 % | kein Korpus mit Verwaltungsfeld — Belgien ist zweisprachig, Provinz + Region |
| **PT** | 113 | 77,9 % | `pt-city-facts` prüfen: trägt es Distrikt oder Região? |
| **GR** | 95 | 14,7 % | kein Korpus; `el-city-facts` existiert, Feldbestand ungeprüft |
| **SE** | 76 | 15,8 % | `sv-city-facts` — Län? |
| **FI** | 60 | 16,7 % | `fi-city-facts` — Maakunta? |
| **DK** | 50 | 8,0 % | Region (die Brotkrume zeigt „Central Jutland", also ist admin1 da) |
| **AT · CH** | 88 | 59–77 % | `alpine-city-copy` trägt Bundesland/Kanton, Sprachtor prüfen |
| **NO · IE · IS · MT** | 63 | 25–42 % | klein, eigene Prüfung |

**Ein Befund für diese Liste ist schon da:** die Brotkrumen zeigen live `Sweden > Västmanland`,
`Denmark > Central Jutland`, `Greece > Thessaly` — `regionName` **ist** für die Nordländer und
Griechenland gefüllt. Es kommt aus der Ortsdatenbank, nicht aus einem Korpus, also wäre dort eine
Variante dieses Satzes ohne neues Korpus möglich. Das ist die nächste Iteration.

---

# Iteration 2: Dänemark, Portugal, Schweden

Stand: 12.10.2026, derselbe Tag · **nicht ausgeliefert**

## 9. Die Methode ist dieselbe — und sie hat wieder etwas gefunden

Für die acht offenen Länder habe ich zuerst gemessen, ob **admin1 überhaupt da ist**: über
`/api/map/places` (das rohe Endpunkt, der `region` mitliefert), ein Fenster je Land.

```
DK 154 Zeilen  100,0 %      BE 127  100,0 %
SE 147         100,0 %      PT 186   99,5 %
NO 189         100,0 %      AT  67  100,0 %
FI 198         100,0 %      CH 126   99,2 %
GR 172         100,0 %      IE 168  100,0 %
```

Die Verwaltungsebene ist also **überall** vorhanden. Der Engpass war nie die Datenlage, sondern
die **englische Schreibung**. Darum derselbe Schritt wie in Iteration 1: jeden Wert jeder Tabelle
einzeln durch die Abbildung schicken und lesen.

| Korpus | Feld | Werte | Befund |
|---|---|--:|---|
| `da-city-facts` | `region` | 5 | alle fünf richtig abgebildet ✓ |
| `pt-city-facts` | `distrito` | 18 | 17 wörtlich richtig — aber **„Beja" → „Béja"**, eine **tunesische** Stadt |
| `sv-city-facts` | `lan` | 21 | **alle 21 bleiben schwedisch** („Stockholms län") |
| `fi-city-facts` | `maakunta` | 18 | bleiben finnisch, und **„Päijät-Häme" → „Paijat-Hame"** verliert die Diakritika |
| `el-city-facts` | `nomos` | 36 | **griechische Schrift im Genitiv** („Αττικής" = „von Attika") |

**„Beja" → „Béja" ist dieselbe Klasse wie „Vienne" → „Vienna" aus Iteration 1** — ein
Verwaltungsname, den die Exonymtabelle auf einen fremden Ort abbildet. Portugal druckt deshalb
wörtlich, mit genau einer Ausnahme (`Lisboa` → `Lisbon`).

### Schweden braucht eine Umformung, keine Übersetzung

`localizedRegion` lässt alle 21 Werte stehen, also stünde „Västerås lies in Stockholms län" auf
einer englischen Seite. Die Regel ist mechanisch und **an allen 21 Werten nachgerechnet**:

```
„ län" weg, ein genitivisches „s" weg, „ County" dran

Stockholms län        → Stockholm County        Skåne län     → Skåne County
Västra Götalands län  → Västra Götaland County  Kalmar län    → Kalmar County
Dalarnas län          → Dalarna County          Örebro län    → Örebro County
```

Das Schluss-`s` abzuwerfen ist bei diesen 21 sicher, weil **kein** Län-Grundname auf `s` endet.
Die Menge ist geschlossen, also ist das nachprüfbar und nicht geraten — und der Wächter zählt alle
21 namentlich durch, damit ein neuer Wert mit echtem Schluss-s rot wird.

## 10. Das Ergebnis nach beiden Iterationen

| Land | Sitemap | Iter. 0 | **Iter. 1 + 2** | gewonnen |
|---|--:|--:|--:|--:|
| FR | 448 | 67,2 % | **100,0 %** | +147 |
| **DK** | 50 | **8,0 %** | **100,0 %** | **+46** |
| **SE** | 76 | **15,8 %** | **100,0 %** | **+64** |
| NL | 229 | 67,2 % | **99,1 %** | +73 |
| DE | 761 | 64,5 % | **98,3 %** | +257 |
| **PT** | 113 | 77,9 % | **98,2 %** | **+23** |
| ES | 516 | 71,1 % | **97,9 %** | +138 |
| IT | 445 | 56,4 % | **97,8 %** | +184 |
| GB | 586 | 98,3 % | 98,3 % | – |
| AT · CH · BE · IE · LU | 245 | 41–77 % | unverändert | – |
| FI · GR · NO · IS · MT | 194 | 14–33 % | unverändert | – |
| **GESAMT** | **3.664** | **66,5 %** | **91,9 %** | **+932** |

Beispielsätze:

```
Randers lies in Central Jutland.
Helsingor lies in the Capital Region.
Lund lies in Skåne County.
Administratively, Boras belongs to Västra Götaland County.
Beja lies in the Beja district.
Sesimbra is part of the Setúbal district.
```

## 11. Der Wächter, und was die Mutationsprüfung diesmal fand

Von 14 auf **18** Zusicherungen, jede mit Vollzählung: alle 21 Län, alle fünf dänischen Regionen,
die portugiesischen Distrikte, und ein Test, der für die **noch offenen** Länder ausdrücklich
Schweigen verlangt.

Sechs Mutationen, **vier gefangen, zwei nicht** — und beide Nicht-Treffer waren lehrreich:

* **„Artikel immer setzen" blieb grün.** Mein dänischer Test prüfte `includes(soll)`, und
  „the Central Jutland" *enthält* „Central Jutland". Ein Maß, das eine Obermenge akzeptiert,
  fängt genau die Fehler nicht, die etwas **hinzufügen**. Jetzt wird der exakte Schwanz
  verglichen, und die Mutation fällt.
* **„Schweden ohne Länderprüfung" blieb grün — und das ist richtig.** Das Länder-Tor *ist* der
  Zweig (`cc === "SE"`), nicht die Zeile. Mein Kommentar behauptete etwas anderes; er ist
  korrigiert. Eine nicht gefangene Mutation ist nicht immer eine Lücke im Wächter, manchmal ist
  sie eine falsche Behauptung im Kommentar.

## 12. Offen, und warum

| Land | Seiten | Grund |
|---|--:|---|
| **GR** | 95 | `nomos` ist **griechische Schrift im Genitiv**, 36 Werte. Braucht eine eigene Tabelle. |
| **FI** | 60 | Viele Landschaften haben eine etablierte englische Form (Keski-Suomi = Central Finland), die in der Fiche **nicht** steht; `localizedRegion` verliert zudem die Diakritika. Braucht eine 18er-Zuordnung. |
| **BE** | 131 | kein Korpus mit Verwaltungsfeld; Belgien ist zweisprachig (Provinz **und** Region). |
| **CH** | 44 | `kt` ist ein **Kürzel** („ZH"). Braucht eine 26er-Zuordnung. |
| **AT** | 44 | das Bundesland steht nur **innerhalb** der deutschen Prosa (`regionIn: "im Bundesland Wien"`). |
| **NO · IE · IS · MT · LU** | 63 | kein Korpus. |

Für GR, FI und CH ist die Arbeit jeweils eine **geschlossene, aufzählbare Tabelle** — dieselbe
Methode, nur eine eigene Iteration. Für BE, AT und die kleinen Länder ist es der Weg über
`city.regionName` aus der Ortsdatenbank, und der ist **offline nicht prüfbar**: `regionName`
steht in keiner lokalen Tabelle, also lässt sich der gezeichnete Satz erst nach einem Deployment
lesen. Nach zwei Iterationen, in denen das Lesen des gezeichneten Ergebnisses **sieben**
Fehlabbildungen gefunden hat, baue ich das nicht blind.
