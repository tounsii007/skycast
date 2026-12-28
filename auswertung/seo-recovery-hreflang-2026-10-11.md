# hreflang — der offene Punkt aus Teil 4, gemessen

Stand: 11.10.2026 · `main` v1.41.17 · **ausgeliefert: v1.40.94** · Messung über alle sieben
Stadt-Sitemaps (24.861 URLs), die Region-Hub-Sitemap (2.039 URLs) und sechs einzelne Seiten

Der [Kollisionsbericht](seo-recovery-url-kollisionen-2026-10-11.md) hat hreflang ausdrücklich
als **nicht gemessen** benannt. Das ist hiermit nachgeholt. **Nichts geändert.**

---

## 0. Die Antwort auf die Frage, die der Auftrag stellt: nein, das passiert nicht

Abschnitt 6.6 nennt einen konkreten Fehlerfall: „Die französische Seite für Paris 13 darf
nicht als englisches hreflang-Ziel auf Marseille 13 verweisen."

**Gemessen über 24.861 Sitemap-Einträge und sechs Seiten: 0 Fälle.** Je Eintrag zeigen alle
Alternates auf denselben Pfadrest, also auf dieselbe Entität. Auf der Seite ebenso:

| abgerufene Seite | Alternates | x-default | Selbstref. | Canonical im Satz | Entitäten |
|---|---:|---|---|---|---|
| `/weather/france/paris-13-gobelins` | 35 | ja | ja | ja | **1** |
| `/fr/weather/france/paris-13-gobelins` | 35 | ja | ja | ja | **1** |
| `/de/weather/france/marseille-13e-arrondissement` | 35 | ja | ja | ja | **1** |
| `/weather/turkiye/istanbul` | 35 | ja | ja | ja | **1** |
| `/weather/italy/enna` | 35 | ja | ja | ja | **1** |
| `/weather/netherlands/oss` | 35 | ja | ja | ja | **1** |

35 Codes ist der vollständige Satz: 33 Sprachen aus `TRANSLATION_LANGS` + `en` + `x-default`.

### 0.1 Die Messfalle, die hier zuerst zu umgehen war

Next serialisiert das Attribut als **`hrefLang`** in camelCase, und case-insensitiv kommen die
Alternates auf manchen Seiten doppelt (einmal `<head>`, einmal RSC-Nutzlast). Ein
fallunterscheidender Vergleich zählt deshalb **null** auf jeder Seite, ein case-insensitiver
ohne Entdopplung das Doppelte. Hier wird case-insensitiv gelesen und auf `(lang, href)`
entdoppelt; die Spalte „roh gegen entdoppelt" kam auf allen sechs Seiten als `35 = 35` zurück,
es gab also auf diesen Seiten keine Nutzlast-Dublette.

---

## 1. Wo das Sitemap Alternates trägt, sind sie strukturell fehlerfrei

Über alle 24.861 Stadt-Einträge, mit einem Skript statt per Stichprobe:

| Prüfung | Ergebnis |
|---|---|
| Alternates je URL | **35**, bei allen, die welche haben |
| verschiedene Sprachcode-**Sätze** | **1** (kein Eintrag weicht ab) |
| ohne `x-default` | **0** |
| ohne Selbstreferenz | **0** |
| **Entitätsbruch** (Alternates zeigen auf verschiedene Orte) | **0** |
| doppelter Sprachcode in einem Block | **0** |
| Alternate auf fremden Host | **0** |

Die Region-Hubs (`region-hubs-0.xml`, 2.039 URLs) tragen bei **1.926** von 2.039 einen
Cluster; 113 ohne.

---

## 2. DER BEFUND: 15.391 Stadtseiten bewerben 35 Alternates, ihr Sitemap-Eintrag keinen

```
Stadt-URLs im Sitemap                  24.861
davon MIT  <xhtml:link>-Alternates      9.470   (38,1 %)
davon OHNE jeden Alternate             15.391   (61,9 %)
```

Und das ist nicht „die Seite hat auch keine": für drei dieser 15.391 ist oben gemessen, dass
die **Seite 35 Alternates deklariert** — Istanbul, Enna, Oss. Das Sitemap sagt null, der
`<head>` sagt 35.

**Der Code verlangt an zwei Stellen ausdrücklich das Gegenteil**, in
`lib/seo/sitemap-source.ts`:

> „cityHreflang now strips them on-page, so leaving the sitemap untouched would just move the
> contradiction from ‚page vs. reality' to ‚sitemap vs. page' — **and Google reads both**."

> „denselben Satz emittiert cityHreflang auf der Seite, **Datei und `<head>` bleiben Zeichen
> für Zeichen einig**."

Gemessen auf der Produktion sind sie es nicht.

### 2.1 Die halbe Ursache steht im Code, und sie ist eine bewusste Entscheidung

```ts
// How deep into the population ordering a city still counts as a TOP city. It gates the
// hreflang cluster below (a bounded cap: ~34 alternates × 4 KB is what makes a chunk heavy) …
export const TOP_CITY_LOCALIZED = 10_000;
…
for (const p of await topCityPaths(TOP_CITY_LOCALIZED)) localizable.add(p);
```

Das Sitemap bewirbt den Cluster für die **obersten 10.000 Orte nach RANG**. Die gemessenen
9.470 passen dazu (einige fallen aus anderen Gründen heraus). Die Begründung ist geschrieben
und nachvollziehbar: 35 Alternates kosten rund 4 KB je URL, und das ist es, was einen
Sitemap-Chunk schwer macht — die Dateien `cities-0` bis `cities-2` sind 14, 14 und 7 MB groß,
`cities-3` bis `cities-6` nur je 0,7 MB.

**Die Seite dagegen gatet nach EINWOHNERN plus Landessprache** (`cityHreflang`,
`LOCALIZED_SECONDARY_MIN_POP = 500.000`, darunter die Sprache des eigenen Landes). Zwei
verschiedene Kriterien über dieselben Seiten — ein Rangdeckel gegen eine Einwohnerschranke.
Dass sie auseinanderlaufen, ist keine Überraschung, sondern die Folge.

### 2.2 Die andere Hälfte ist NICHT erklärt, und das ist der eigentliche Verdacht

Der Rangdeckel erklärt die Länder mit gemischtem Bild — Indien 873 mit / 1.815 ohne,
USA 687/1.455, Brasilien 615/1.033. Er erklärt **nicht** dies:

**37 Länder haben auf KEINER einzigen Stadt einen Alternate**, und darunter sind Millionenstädte:

| Land (Slug) | Städte ohne Alternate |
|---|---:|
| `turkiye` | 342 (**darunter Istanbul, ~15 Mio.**) |
| `netherlands` | 229 |
| `myanmar-burma` | 154 |
| `congo-kinshasa` | 110 (darunter Kinshasa) |
| `cote-divoire` | 106 (darunter Abidjan) |
| `palestinian-territories` | 27 |
| `bosnia-herzegovina` | 15 |
| `congo-brazzaville` | 13 |

Istanbul ist nach Einwohnern mit Sicherheit unter den obersten 10.000 der Welt. Ein
Rangdeckel kann es nicht sein.

**Die naheliegende Vermutung habe ich geprüft und sie ist FALSCH.** Ich hielt es für einen
Bruch im Länder-Slug (die Liste liest sich danach: umbenannte und mehrwortige Länder). Der
Round-Trip ist aber für alle zehn intakt:

```
turkiye        cc=TR  zurueck=turkiye         OK
netherlands    cc=NL  zurueck=netherlands     OK
cote-divoire   cc=CI  zurueck=cote-divoire    OK
…              (10 von 10 OK, Kontrollgruppe 12 von 12 OK)
```

**Damit ist die Ursache offen.** Was bleibt, ist der Vergleich der Pfadmenge, die
`topCityPaths(10_000)` zurückgibt, gegen die `<loc>`-Menge des Sitemaps — und dafür braucht es
die API, die von hier aus mit 404 antwortet (`/api/v1/*`). **Nächster Schritt, benannt statt
geraten:** diese beiden Mengen auf dem Server diffen. Stimmt der Länder-Slug dort nicht
überein, erklärt das genau diese 37 Länder.

### 2.3 Wie schwer wiegt das?

Nicht so schwer wie die Zahl 15.391 klingt, und das soll dastehen:

* Ein **fehlender** Alternate im Sitemap ist kein falsches Signal, sondern ein ausgelassenes.
  Google liest den Cluster auch aus dem `<head>`, und dort steht er vollständig und korrekt.
* Ein **widersprüchliches** Signal ist es trotzdem, und der Code hält das selbst für den
  schlimmeren Fall („Google reads both").
* Betroffen ist die Entdeckung der lokalisierten Zwillinge über die Datei, nicht ihre
  Bewertung. Die 33 Sprachfassungen von Istanbul sind über den `<head>` verknüpft.

**Keine Reparatur in diesem Durchgang**, aus einem Grund: ob der Rangdeckel bleiben soll, ist
eine Abwägung zwischen Sitemap-Gewicht und Verknüpfungstiefe, und die 37-Länder-Lücke ist
ungeklärt. Beides vorzulegen ist richtiger, als an einer Zahl zu drehen, deren Begründung
geschrieben dasteht.

---

## 3. Nebenbefund: eine Sitemap-Kategorie, die seit v1.20.41 nichts liefert

`sitemap-source.ts:774` führt die Kategorie `["shadowed-cities", 0.9, shadowedTwins]`. Im
ausgelieferten Sitemap-Index stehen 63 Child-Sitemaps — **`shadowed-cities-0.xml` ist nicht
darunter.**

* Eingeführt mit `6e7ef811`, **v1.20.41** — rund zwanzig Minorversionen vor dem ausgelieferten
  Stand. Es ist also keine Deploy-Lücke.
* Die Schranke ist `max(SHADOWED_TWIN_MIN_POP, PRIMARY_CITY_MIN_POP)` = `max(10.000, 20.000)`
  = **20.000**. Gleichnamige Zwillinge über 20.000 Einwohnern gibt es weltweit reichlich.
* Der Kommentar der Zeile sagt, wogegen sie geschrieben wurde: „until now it was in no sitemap
  at all: the query existed but nothing called it". Der Aufruf ist da, die Datei nicht.

**Warum das zählt:** die dreistufige, regionsqualifizierte URL ist für einen geschatteten
Zwilling die **einzige** Seite, die er hat — `cityPath()` gibt ihm genau deshalb einen eigenen
Pfad. Steht er in keinem Sitemap, ist er nur über interne Verweise erreichbar.

**Korrektur an meinem Kollisionsbericht:** dort steht „24.861 von 24.861 zweistufig, null
dreistufig". Das gilt unverändert für den Stadt-Strom, ich habe daraus aber geschlossen,
geschattete Orte würden *bewusst* nicht aufgenommen. Das war zu schnell. Richtig ist: die
Kategorie für sie **existiert** und kommt **leer** zurück. Für die Indexfrage bleibt das
Ergebnis dasselbe (die Kollision erreicht den Index nicht), die Begründung ist eine andere —
und aus einem leeren Ergebnis eine Absicht zu lesen, war mein Fehler. Ob die Leere richtig ist
oder ein Defekt, entscheidet die API-Abfrage, die von hier aus nicht erreichbar ist.

Die Region-Hubs (`/weather/<land>/<region>`, drei Segmente) stehen dagegen in ihrer eigenen
Datei — dreistufige URLs gibt es im Sitemap also durchaus, nur eine andere Familie.

---

## 4. Was offen bleibt

| offen | nächster Schritt | wer kann es |
|---|---|---|
| Ursache der 37-Länder-Lücke | `topCityPaths(10_000)` gegen die Sitemap-`<loc>`-Menge diffen | nur auf dem Server (API) |
| ob `shadowed-cities` leer sein SOLL | `shadowedCityPaths(20000)` direkt abfragen | nur auf dem Server (API) |
| ob der Rangdeckel 10.000 bleiben soll | Abwägung Sitemap-Gewicht gegen Verknüpfungstiefe | Entscheidung, keine Messung |
| Gegenseitigkeit über ALLE 33 Sprachen | sechs Seiten geprüft, nicht 33 je Entität | hier, mit Zeit |
| die 113 Region-Hubs ohne Cluster | gegen ihr Seitensignal prüfen | hier |

**Deployment: nein.** Und die Einordnung aus dem Kollisionsbericht gilt unverändert: die
Produktion läuft auf **v1.40.94**, `main` auf v1.41.17.
