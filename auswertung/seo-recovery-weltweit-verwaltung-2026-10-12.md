# Weltweit, Iteration 3: Brasilien und die Türkei

Stand: 12.10.2026 · **nicht ausgeliefert** · Vorläufer:
[seo-recovery-westeuropa-verwaltung-2026-10-12.md](seo-recovery-westeuropa-verwaltung-2026-10-12.md)

---

## 1. Erst die weltweite Messung, dann die Arbeit

Über **alle 24.845 zugeordneten Stadt-URLs** des Sitemaps gemessen, was auf dem englischen Baum
einen eigenen Absatz hat (Handportrait, Hauptstadtzeile, us/gb/au-Fiche, Nordafrika-Zeile,
Lagesatz, Verwaltungszeile aus den Iterationen 1 und 2):

**17.214 Seiten (69,3 %) hatten keinen.**

Und das Muster ist scharf: gedeckt sind genau die Länder mit einem **englischen** Korpus. Die
größten Lücken, mit der Frage, ob ein Korpus überhaupt existiert:

| ohne Korpus | Lücke | | mit Korpus | Lücke |
|---|--:|---|---|--:|
| **IN** Indien | 2.652 | | **BR** `br-city-facts` | **1.602** |
| **CN** China | 1.585 | | **RU** `ru-city-facts` | 807 |
| **MX** Mexiko | 444 | | **JP** `ja-city-facts` | 327 |
| **PH** Philippinen | 419 | | **TR** `tr-city-facts` | **317** |
| **ID** Indonesien | 404 | | **DZ** `maghreb-city-facts` | 271 |
| IR · PK · MY · UA · VN · TH … | ~2.600 | | **PL** `pl-city-facts` | 234 |

Diese Iteration nimmt die zwei größten **korpusgestützten** Lücken mit lateinischer Schrift.

---

## 2. Brasilien: 27 Staaten, eine einzige Abbildung

`br-city-facts` führt `uf`, `estado`, `regiao` — und **1.632 der 1.648** Sitemap-Orte haben eine
Zeile. Jeden der 27 Staatsnamen einzeln geprüft:

**26 bleiben unverändert, und das ist richtig** — die brasilianischen Staatsnamen sind im
Englischen dieselben (Bahia, Minas Gerais, Pará, São Paulo, Rio Grande do Sul). Nur
**„Distrito Federal" → „Federal District"**, und der ist auch kein Staat, bekommt also das
Ebenenwort nicht.

Dazu die **Großregion** als zweite Ebene: fünf Werte, geschlossene Menge, amtliche englische
Namen (Norte → North, Nordeste → Northeast, Centro-Oeste → Central-West, Sudeste → Southeast,
Sul → South).

```
Administratively, Belo Horizonte belongs to the Brazilian state of Minas Gerais,
    in the country's Southeast.
Salvador is part of the Brazilian state of Bahia, in the country's Northeast.
Brasilia lies in the Federal District.
```

### Die zweite Ebene kostet Ähnlichkeit — gemessen, und bewusst behalten

Der São-Paulo-Haufen ist mit **314 Orten** der größte dieser ganzen Arbeit. Paarweise
Satzähnlichkeit darin, bei *einer* Fassung gemessen:

| | Zeichen | Median | Max |
|---|--:|--:|--:|
| mit Großregion | 79 | **76,9 %** | 85,7 % |
| ohne Großregion | 51 | **66,7 %** | 80,0 % |

Mit den drei Fassungen fällt der Median auf **50,0 %**.

**Behalten, und das ist eine Ermessensentscheidung, keine Messung:** die Großregion ist eine
echte zweite Auskunft — welches Fünftel Brasiliens —, und sie kostet 28 Zeichen auf einer Seite,
die rund 8.000 trägt. Wahre Information zu streichen, um eine Satzkennzahl zu verbessern, wäre
Optimierung der Metrik statt der Seite. Die Zahl steht hier, damit die Entscheidung nachprüfbar
bleibt.

---

## 3. Die Türkei: 81 Provinzen, und ein Drittel bekommt bewusst nichts

`tr-city-facts` führt `il` für alle 81 Provinzen; **192 der 342** Sitemap-Orte haben eine Zeile.
Jeden Wert geprüft — `localizedRegion` ändert genau zwei:

```
İstanbul  → Istanbul     richtig, das IST die englische Form
Çanakkale → Canakkale    Diakritikum entfernt — während „İzmir", „Şanlıurfa" und
                         „Diyarbakır" unverändert bleiben
```

Diese **Inkonsequenz** ist der Grund, es nicht der Tabelle zu überlassen: türkische
Provinznamen tragen im Englischen ihre Zeichen, und nur Istanbul hat eine eigene Schreibung.
Also wörtlich, mit genau einer Ausnahme. Die Form ist `<Name> Province`, die englische
Standardform für einen `il`, und sie braucht keinen Artikel.

### 64 Orte bekommen nichts, und das ist der Punkt

In der Türkei trägt **jede** Provinz den Namen ihrer Hauptstadt. „Ankara lies in Ankara
Province" ist wahr und trotzdem keine Auskunft — die Überschrift sagt schon „Weather in Ankara,
Turkey". Gemessen: **64 der 192** Orte mit Fiche (33,3 %) sind dieser Fall.

Sie bekommen **nichts** statt einer Tautologie. Ein Satz, der nichts sagt, ist kein Gewinn,
sondern genau das, was der Auftrag „minderwertig" nennt. Dieselbe Regel gilt in Brasilien, wo
sie **drei** Orte trifft (São Paulo, Rio de Janeiro) — die bekommen die Großregion allein.

Der Vergleich läuft **diakritikafrei**: der Ortsname kommt aus dem Slug („Istanbul"), die
Provinz aus dem Korpus („İstanbul"). Ein Vergleich auf den rohen Zeichenketten hätte genau die
Fälle durchgelassen, um die es geht.

---

## 4. Das Ergebnis

| Land | Sitemap | vorher | **nachher** | gewonnen |
|---|--:|--:|--:|--:|
| **BR** | 1.648 | **2,8 %** | **99,0 %** | **+1.586** |
| **TR** | 342 | **7,3 %** | **43,0 %** | **+122** |
| RE · GP · GF · MQ | 27 | 7–33 % | **100,0 %** | +24 |
| **WELTWEIT** | **24.845** | **26,9 %** | **37,6 %** | **+2.664** |

Die türkische Decke ist die Fiche selbst: 192 der 342 Orte haben eine Zeile, minus 64
Tautologien bleiben 128.

---

## 5. Der Wächter

Von 18 auf **21** Zusicherungen, alle drei neuen mit **Vollzählung**: alle 27 Staaten, alle fünf
Großregionen, alle 81 Provinzen, und ein eigener Test für die Tautologie-Regel.

**Mutationsgeprüft, sechs Mutationen, alle sechs gefangen:**

| Mutation | gefangen von |
|---|---|
| BR Großregion portugiesisch gelassen | „alle 27 … beide Ebenen" |
| BR Bundesdistrikt als Staat behandelt | 2 Tests |
| TR Istanbul mit türkischem Punkt | „jede der 81 … außer Istanbul" |
| TR durch die Exonymtabelle | dieselbe |
| Tautologie-Regel abgeschaltet | „schweigt, wo der Ort wie seine Einheit heißt" |
| Vergleich auf den **rohen** Zeichenketten | dieselbe |

### Und wieder ein Maß am falschen Ort

Mein erstes Maß für „keine portugiesische Großregion im Satz" lief über den **ganzen Satz** und
meldete sechs Fehlalarme: **„Rio Grande do Sul" enthält „Sul"**, „Rio Grande do Norte" enthält
„Norte" — und die Staatsnamen dürfen das, sie sind auch auf Englisch so. Geprüft wird jetzt nur
die Regionsklausel. Dasselbe Muster wie bei „North Rhine-Westphalia" in Iteration 1, und
dieselbe Lehre: **das Maß ist die Naht, nicht der Text.**

---

## 6. Ein Test, den ich zu früh „Lastflattern" genannt habe

`view-render-budget.test.tsx` („BestTimeView — hängende Klimadaten ergeben eine Seite") fiel im
Volllauf. In Iteration 1 habe ich ihn nach einem zweiten grünen Volllauf **Lastflattern**
genannt. Das war zu schnell.

Nachgemessen, dreifach:

```
17:11  derselbe Test, allein            3 bestanden, 24,13 s
18:4x  derselbe Test, allein            TIMEOUT nach 30 s
       gegen HEAD (v1.41.27)            TIMEOUT nach 30 s
       gegen v1.41.26 (nur Iteration 1) TIMEOUT nach 30 s
```

**Derselbe Code, anderes Ergebnis** — und der Fehler ist nicht die 4.400-ms-Budgetzusicherung des
Tests, sondern Vitests **Testdeckel von 30 Sekunden**. Der Test lag auf dieser Maschine bei
etwa 80 % dieses Deckels (24 von 30 s) und kippt, sobald die Maschine belastet ist; ich hatte
zu diesem Zeitpunkt mehrere Volläufe hintereinander laufen lassen.

**Was das bedeutet, ehrlich gesagt:** es ist keine Regression aus dieser Arbeit (dreifach
gegengeprüft), aber es ist auch kein „Flattern" im Sinne von Zufall. Es ist ein Test mit zu
geringem Abstand zu seinem Deckel, und er wird auf einer langsameren Maschine **zuverlässig**
rot. Das gehört behoben — der Deckel für diesen einen Test hochgesetzt oder der Aufbau
verbilligt —, und es ist kein Befund über die Verwaltungszeile.

Der Rest der Suite ist grün: **12.775 bestanden** im Volllauf, und die sechs betroffenen
Wächterdateien (137 Zusicherungen) einzeln ebenfalls.

---

## 7. Die nächsten Iterationen

| Land | Lücke | Korpus | was zu tun ist |
|---|--:|---|---|
| **RU** | 807 | `ru-city-facts` | Region prüfen — der Korpus führt kyrillische Namen, also vermutlich eine eigene Zuordnung |
| **JP** | 327 | `ja-city-facts` | `pref` — japanische Präfektur, Schriftfrage offen |
| **DZ · MA · TN** | ~430 | `maghreb-city-facts` | `adm` ist **französisch**, also lateinisch — guter Kandidat |
| **PL** | 234 | `pl-city-facts` | `woj` ist die Woiwodschaft in Adjektivform („mazowieckie") |
| **AO · MZ · CV · GW · ST · TL** | ~90 | `lusofonia-city-facts` | `div` + `divTipo` |

Danach ist die korpusgestützte Fläche erschöpft. Es bleiben rund **13.500 Seiten in Ländern ohne
Korpus** — IN, CN, MX, PH, ID, IR, PK, MY, UA, VN, TH, CO, ZA, NG, ET, VE, AR und weitere. Für
die wäre `city.regionName` aus der Ortsdatenbank der Weg (admin1 ist dort nachgemessen zu ~100 %
vorhanden), und der ist **offline nicht prüfbar**: das Feld steht in keiner lokalen Tabelle.
Nach drei Iterationen, in denen erst das Lesen des gezeichneten Ergebnisses **neun**
Fehlabbildungen gefunden hat, braucht dieser Schritt ein Deployment zum Nachlesen — nicht einen
Blindflug über 13.500 Seiten.
