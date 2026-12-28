# Absatz-Iteration 20 — die USA (2.142) und Großbritannien (586): der Rückfall hinter dem Korpus

**13.10.2026 · v1.41.60 · `lib/seo/en-admin-copy.ts`**

Das war Schritt 1 meiner eigenen Empfehlung, und sie war für ein Land richtig und für das andere
zu optimistisch.

Beide Länder haben ein **Korpus**, aber hatten **keinen Verwaltungszweig**: wo der Korpus schweigt,
gab es keinen Rückfall.

    US   Sitemap 2.142 Stadt-URLs   Korpus 1.944 Orte   → ~200 ohne Absatz
    GB   Sitemap   586              Korpus   476        → ~110 ohne Absatz

## Die USA: die Messung hat zweimal richtig ausgesehen und war falsch

**1. Das grobe Raster lieferte 50 Slugs — und 50 sah nach „50 Staaten" aus.** Es waren **49
Staaten und der District of Columbia: Vermont fehlte.**

Und diesmal war es **nicht** der Rahmen wie bei Kolumbien, sondern der **`cap`**: in denselben
Kacheln füllten Massachusetts (592 Orte) und New Hampshire (528) die 500 Zeilen, und Vermonts 510
Orte fielen heraus. Feiner nachgemessen (Schritt 1° über dem Nordosten) steht Vermont da.

**Das ist eine neue Variante derselben Falle** und gehört in die Regeln: ein dichtes Gebiet kann
eine ganze Einheit verdecken, auch wenn der Rahmen weit genug ist. Der Wächter prüft Vermont jetzt
namentlich.

**2. Acht Slugs lösen eine Stadtseite auf**, nicht den Staaten-Hub — es gibt Orte, die wie ein
Staat heißen:

    California (Maryland) · Florida (New York) · Michigan (North Dakota) · Nevada (Missouri)
    Ohio (Illinois) · Oregon (Ohio) · Washington (District of Columbia) · Wyoming (Michigan)

Derselbe Fall wie die drei kolumbianischen Slugs, achtmal. Der Klammerzusatz ist die
Unterscheidung der **Seite**; davor steht dasselbe Wort, also liefert auch die Stadtseite die
richtige Schreibung. Kein Zusatz darf in den Satz — der Wächter prüft das für alle acht.

**„the US state of Georgia" nennt das Land, und das ist hier keine Kosmetik**: Georgia ist auch
ein Staat in Europa, und beide stehen im Sitemap. Dasselbe Argument wie bei Punjab (IN gegen PK).

Der District of Columbia ist kein Staat, und die Stadt Washington liegt darin — sie bekommt ihren
Satz, wie Abuja im Hauptstadtterritorium.

## Großbritannien: eingebaut, aber ausdrücklich als Boden

**Nur vier Einheiten** — England, Scotland, Wales, Northern Ireland. Dazu **548 von 2.247
Ortszeilen ohne jede Region**, ein Viertel des Landes; dort schweigt die Schicht ohnehin.

Meine Empfehlung von vorhin („beste Wirkung je Aufwand") war **für GB zu optimistisch**, und das
hat erst die Messung gezeigt. „Harrogate lies in England" ist wahr, und die Nation steht nicht in
der H1 (die nennt „United Kingdom") — aber für einen englischsprachigen Leser ist es nahe an keiner
Auskunft, anders als „Flanders" in Belgien oder „Central Serbia".

**Der eigentliche Hebel für GB ist ein anderer:** die ~110 fehlenden **Korpuseinträge**, also echte
Prosa mit geprüften Fakten. Das ist Schreibarbeit und nicht Tabellenarbeit, und sie ist nicht blind
zu machen. Diese Zeile ersetzt sie nicht — **sie verhindert nur das Schweigen.** Der Übergabeprompt
für Codex ist entsprechend zu lesen: Schritt 1 gilt für die USA, für GB steht die Korpusarbeit noch
aus.

## Wächter

Sieben Zusicherungen, alle 55 Slugs einzeln. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Vermont fällt aus der Tabelle | fällt (2 Tests) |
| Klammerzusatz im Namen | fällt |
| Landeswort weg (Georgia nicht entscheidbar) | fällt |
| DC als Staat | fällt |
| GB bekommt ein Ebenenwort | fällt |
| eine GB-Grafschaft dazu | fällt (2 Tests) |

Dazu alle 33 Testdateien, die `en-admin`, `us-city-copy` oder `gb-city-copy` berühren: **688
Zusicherungen grün.**

## Stand der Reihe — siebenundvierzig Länder

    11.531 Stadt-URLs erreichbar, 1.102 Einheiten (v1.41.41 bis .60)
    187 Zusicherungen in zwanzig Wächterdateien, 102 Mutationen — alle fallen

Die Zahl der *neu* erreichten Seiten ist hier kleiner als die Sitemap-Summe suggeriert: der Korpus
deckt in beiden Ländern den Großteil, die Zeile fängt nur die Differenz. Gerechnet sind es rund
**310 Seiten**, die vorher keinen eigenen Absatz hatten.

## Als nächstes

Die übrigen Korpusländer ohne Zweig: **EG 219 · AU 161 · FI 60 · LY 46 · CH 44 · AT 44 · MR 18 ·
EH 4**. Danach die 23 offenen Länder ab 50 Seiten.
