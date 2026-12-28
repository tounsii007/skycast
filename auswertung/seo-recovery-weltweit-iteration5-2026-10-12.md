# Weltweit, Iteration 5: Japan und die sechs lusofonen Länder

Stand: 12.10.2026 · **nicht ausgeliefert** · Vorläufer:
[seo-recovery-weltweit-iteration4-2026-10-12.md](seo-recovery-weltweit-iteration4-2026-10-12.md)

---

## 1. Die lusofonen Länder: 169 von 175 haben eine Fiche

Angola, Mosambik, Kap Verde, Guinea-Bissau, São Tomé und Timor-Leste zusammen — und die
Fichedeckung ist besser als erwartet:

```
AO  98 von 103      CV  3 von 3       ST  1 von 1
MZ  54 von  55      GW 11 von 11      TL  2 von 2
```

**Wörtlich**, wie beim Maghreb. Alle 61 `div`-Werte einzeln geprüft: 57 bleiben unverändert und
sind auch auf Englisch so (Luanda, Bengo, Huambo, Cuando Cubango, Cuanza Sul, Cabinda, Uíge,
Malanje, Lunda Norte …). `localizedRegion` ändert vier, und **zwei davon falsch**:

```
Zambézia → Zambezia     nur Diakritika entfernt
Huíla    → Huila        dasselbe
Díli     → Dili         dasselbe
Bié      → „Bíe"        DER AKZENT WANDERT — die Tabelle hat dort einen Dreher
```

Das Ebenenwort steht im Korpus als `divTipo` und ist je Land eindeutig: AO und MZ führen
Provinzen (152 Sitemap-Orte), GW Regionen (11), TL Munizipien (2), CV und ST Inseln (4).

### Die Insel braucht eine andere Präposition

„X **lies in** the island of Santiago" ist falsches Englisch; „belongs to" und „is part of" sind
beide richtig. Betrifft **vier** Sitemap-Seiten — und dafür fällt dort Fassung 0 weg, statt den
Satz um die Präposition herumzubauen. Der Streuwert wirkt weiter auf die übrigen zwei, sonst
trügen alle vier Inselseiten denselben Rahmen.

```
Administratively, Praia belongs to the island of Santiago.
Mindelo is part of the island of São Vicente.
Matola lies in the Maputo province.
Administratively, Quelimane belongs to the Zambézia province.
Maliana lies in the municipality of Bobonaro.
```

---

## 2. Japan: 47 Präfekturen, und die Liste stimmt exakt

`ja-city-facts` führt `pref` in japanischer Schrift und `chiho` (den Landesteil) ebenso.
`localizedRegion` löst genau **eine** auf (北海道 → Hokkaido) und lässt 46 in Kanji stehen —
„Himeji lies in 兵庫県" wäre kein englischer Satz.

Die 47er-Tabelle ist gegen die Präfekturliste der englischen Wikipedia geschnitten und stimmt
**exakt**: 47 Werte im Korpus, 47 in der Liste, **keine Abweichung in beide Richtungen**. Der
Wächter prüft diesen Schnitt nach, damit ein geänderter Kanji-Wert nicht still durchfällt.

### Das Suffix entscheidet die Form, und das ist nicht Kosmetik

| Suffix | Werte | Form | Beispiel |
|---|--:|---|---|
| 道 | 1 | **ohne** „Prefecture" | `Sapporo is part of Hokkaido.` |
| 都 | 1 | „Tokyo **Metropolis**" | `Setagaya is part of Tokyo Metropolis, in the Kanto region.` |
| 府 | 2 | „… Prefecture" | `Sakai is part of Osaka Prefecture, in the Kansai region.` |
| 県 | 43 | „… Prefecture" | `Himeji is part of Hyogo Prefecture, in the Kansai region.` |

„Tokyo Metropolis" statt „Tokyo": das Präfekturgebiet ist größer als die Stadt, und zu Hachioji
oder Machida „lies in Tokyo" zu sagen wäre ungenau. Der Auftrag will die **Verwaltungszuordnung**,
und das ist ihr englischer Name.

Hokkaido und Okinawa heißen zugleich wie ihr Landesteil — dort wird er **nicht zweimal genannt**
(`Naha is part of Okinawa Prefecture.`, nicht „… in the Okinawa region").

### 中国 ist Chūgoku, nicht China

Das ist die Falle der Landesteil-Tabelle: dasselbe Zeichenpaar heißt im Japanischen die Region
**Chūgoku** und das Land **China**. Eine maschinelle Übersetzung schreibt „China" auf die Seite
von Hiroshima. Deshalb neun kuratierte Zeilen und ein eigener Wächtertest über alle
Chūgoku-Orte:

```
Fukuyama is part of Hiroshima Prefecture, in the Chugoku region.
```

(近畿 ist amtlich „Kinki", im Englischen aber durchweg „Kansai" — das ist die Form, die ein
englischer Leser kennt.)

**920 von 1.043** japanischen Sitemap-Orten bekommen einen Satz, alle 920 verschieden, Mittel 63
Zeichen. Die drei größten Haufen (Tokyo 75, Aichi 50, Saitama 49) liegen bei **36,4 %** paarweiser
Satzähnlichkeit — dasselbe Niveau wie Nordrhein-Westfalen.

---

## 3. Das Ergebnis

| Land | Sitemap | ohne | **mit** | gewonnen |
|---|--:|--:|--:|--:|
| **JP** | 1.043 | 68,6 % | **97,0 %** | **+296** |
| **AO** | 103 | 1,0 % | **90,3 %** | +92 |
| **MZ** | 55 | 0,0 % | **89,1 %** | +49 |
| **GW** | 11 | 9,1 % | **81,8 %** | +8 |
| **CV · ST · TL** | 6 | 17 % | **~83 %** | +4 |
| **WELTWEIT** | **24.845** | **26,9 %** | **40,8 %** | **+3.459** |

---

## 4. Der Wächter

Von 24 auf **30** Zusicherungen. Die sechs neuen zählen voll durch: alle 61 lusofonen Einheiten
mit dem richtigen Ebenenwort und wörtlich, kein „lies in" bei einer Insel, mehr als eine Fassung
für die Inseln, alle 47 Präfekturen romanisiert und **kein CJK-Zeichen im englischen Satz**, das
Suffix an der richtigen Stelle, und 中国 niemals als China.

**Mutationsgeprüft, neun Mutationen, alle neun gefangen:**

| Mutation | gefangen von |
|---|---|
| Insel-Einschränkung weg | „sagt bei einer Insel nie lies-in" |
| alle lusofonen Typen als Provinz | 2 Tests |
| lusofon durch die Exonymtabelle | 3 Tests |
| Insel nimmt immer die erste Fassung | „mehr als eine Fassung" |
| Rückfall auf die japanische Schrift | 2 Tests |
| „Prefecture" auch an Hokkaido | „hängt Prefecture nur an, wo es hingehört" |
| 中国 wird China | „nennt 中国 als Chugoku" |
| Region doppelt genannt | „hängt Prefecture nur an …" |
| Tokyo ohne „Metropolis" | dieselbe |

### Zwei eigene Fehler, beide wieder in der Probe

**Mein Präfektur-Vollständigkeitstest nahm den ersten Ort jeder Präfektur** — und das ist fast
immer die **Präfekturhauptstadt**, die wie ihre Präfektur heißt und darum zu Recht schweigt. 24
von 47 meldeten sich so als „ohne Zeile". Gefragt wird jetzt, ob *irgendein* Ort der Präfektur
einen Satz trägt.

**Und eine Mutation war malformed, nicht ungefangen:** mein erster Versuch, den Rückfall auf die
japanische Schrift zu erzwingen, erzeugte gar keine japanische Schrift (die Tabelle deckt alle 47,
der Rückfall feuerte nie). Richtig gesetzt — Tabellenlücke **und** Rückfall — fällt der Wächter
sofort. Das ist der Unterschied zwischen „die Mutation wurde nicht gefangen" und „die Mutation
war keine".

---

## 5. Was bleibt

| | Seiten | Weg |
|---|--:|---|
| **RU** | 807 | die letzte korpusgestützte Fläche: kuratierte 82er-Tabelle, Namenskonvention zu entscheiden |
| **Länder ohne Korpus** | **~13.000** | `city.regionName` aus der Ortsdatenbank |

**Russland ist der letzte Schritt, der offline prüfbar ist** — und der aufwendigste der Reihe:
50 der 82 Föderationssubjekte bleiben kyrillisch, und die 32, die `localizedRegion` übersetzt,
sind uneinheitlich („Krasnodar Krai" gegen „Stavropol Kray", „Bashkortostan Republic" gegen
„Dagestan", „Амурская область" → „Amur" ohne Ebenenwort). Das Korpus führt zudem Kurzformen
(„Кузбасс" für die Oblast Kemerowo), also ist die Zuordnung Handarbeit mit Quelle.

Danach bleibt die Wand: IN (2.652), CN (1.585), MX (444), PH (419), ID (404), IR, PK, MY, UA, VN,
TH, CO, ZA, NG, ET, VE, AR und weitere haben **kein** Korpus. admin1 ist für sie nachgemessen zu
~100 % vorhanden, aber `regionName` steht in **keiner lokalen Tabelle** — der gezeichnete Satz ist
offline nicht lesbar.

Nach fünf Iterationen, in denen erst das **Lesen des gezeichneten Ergebnisses** sechzehn
Fehlabbildungen gefunden hat, ist das kein Blindflug-Kandidat. Dieser Schritt braucht ein
Deployment und eine Stichprobe am gezeichneten Text.
