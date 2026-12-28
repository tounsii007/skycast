# Absatz-Iteration 13 — Kolumbien, Argentinien, Venezuela, Chile (727)

**13.10.2026 · v1.41.53 · `lib/seo/en-admin-copy.ts`**

Südamerika stand bei **65,3 %**; diese vier Länder sind 727 Stadt-URLs.

    CO   1.454 Ortszeilen   33 Einheiten   32 Departements + Bogotá D.C.
    AR   1.801 Ortszeilen   24 Einheiten   23 Provinzen + Stadt Buenos Aires
    VE   1.183 Ortszeilen   25 Einheiten   23 Staaten + Hauptstadtdistrikt + Dependencias
    CL       —              16 Einheiten   16 Regionen

Alle vier treffen die amtliche Zahl — **beim zweiten Versuch für Kolumbien.**

## Die Kachelgrenze hat Kolumbien verstümmelt, und es sah richtig aus

Mit −80° als Westgrenze kamen **32** Slugs heraus. 32 sah nach „32 Departements" aus, also nach
einem Treffer. In Wahrheit fehlte `san-andres-y-providencia`, weil die Inselgruppe bei **81,7°
West** liegt — und Bogotá war in den 32 schon mitgezählt. Erst mit −82° kommen 33.

**Das ist die gefährlichste Variante eines Messfehlers: die falsche Zahl stimmt mit der erwarteten
überein.** Bei Inselgruppen muss der Rahmen weit gesetzt werden; der Wächter prüft `san-andres-y-
providencia` jetzt namentlich.

## Drei Dinge, die nur das Lesen findet

**1. Drei kolumbianische Hub-Adressen sind Stadtseiten.** `/weather/colombia/narino` löst nicht
das Departement Nariño auf, sondern eine gleichnamige Gemeinde in Antioquia — die Seite verrät es
durch ihren Zusatz „(Antioquia)". Dasselbe bei `bolivar` („(Santander)") und `cordoba`
(„(Bolívar)"). Praktisch dabei: davor steht dasselbe Wort, also liefert die Stadtseite trotzdem
die richtige Akzentuierung. Bei `amazonas-department` ist der Zusatz „(Colombia)" dagegen die
eigene Unterscheidung des **Hubs** — er steht im Sitemap.

Kein Klammerzusatz darf in den Satz; der Wächter prüft das für alle 33.

**2. Sechs Namen stehen im Speicher unakzentuiert**: „Entre Rios", „Tucuman", „Biobio",
„Araucania", „San Andres y Providencia", „Bogota D.C.". Hier wird die richtige Schreibung
gedruckt — dieselbe Regel wie bei „Vysočina" und „Suchitepéquez".

**3. Und genau darum bleiben Venezuelas veraltete Namen stehen.** `vargas` heißt seit 2019
**La Guaira**, `distrito-federal` ist heute der Hauptstadtdistrikt. Das sind **keine Zeichenfehler,
sondern andere Namen** — sie hier zu ersetzen hieße, dass Fließtext und Breadcrumb derselben Seite
zwei verschiedene Namen tragen. Der Befund gehört an die **Daten**, nicht in diese Schicht. Ein
Test hält die Entscheidung fest, damit sie nicht versehentlich „repariert" wird.

Damit ist die Regel der ganzen Reihe jetzt scharf: **Zeichenfehler werden berichtigt, Namen nicht
geändert.**

## Argentinien hat den Mexiko-Fall

`buenos-aires` ist die **Provinz**, `buenos-aires-fd` die **Stadt**. Die Stadt bekommt ihren
amtlichen Namen ausgeschrieben — „Buenos Aires F.D." erklärt im Fließtext nichts. Chile trägt sein
Ebenenwort hinten („the Maule Region"), wie dort üblich.

## Wächter

Sieben Zusicherungen, alle 98 Slugs einzeln. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Klammerzusatz der Seite im Namen | fällt |
| „Entre Rios" unakzentuiert | fällt |
| Vargas auf La Guaira umbenannt | fällt |
| Stadt Buenos Aires als Provinz | fällt |
| Chile mit Ebenenwort vorn | fällt |
| San Andrés fehlt (die Kachelgrenze) | fällt (4 Tests) |

## Stand der Reihe — siebenundzwanzig Länder

    IN 2.688/36  CN 1.696/31  MX 460/32  PH 427/17  ID 425/38
    CA   341/13  IR   321/31  PK 313/ 7  UA 283/27  MY 278/16
    TH   237/77  ZA   225/ 9  NG 212/37  TZ 147/31  BE 131/ 3
    CU   111/16  HU    95/20  GR  95/13  RO  88/42  CZ  84/14
    GT    74/22  HN    42/18  DO  36/32  CO 223/33  AR 200/24
    VE   189/25  CL   115/16
    ---------------------------------------------------------
    9.536 Stadt-URLs, 680 Einheiten (v1.41.41 bis .53)

**38,4 %** aller 24.843 Stadt-URLs in dreizehn Iterationen, **133 Zusicherungen in vierzehn
Wächterdateien**, 60 Mutationen geprüft — alle fallen.
