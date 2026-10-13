# Absatz-Iteration 19 — Kongo-Kinshasa (110), Peru (108), Côte d'Ivoire (106), Kenia (99)

**13.10.2026 · v1.41.59 · `lib/seo/en-admin-copy.ts`**

    CD 1.072 Ortszeilen   26 Provinzen — die Zahl NACH der Neugliederung von 2015
    PE 2.490 Ortszeilen   26 Einheiten (24 Departamentos + Callao + Provinz Lima)
    CI 1.179 Ortszeilen   14 Distrikte (12 + 2 autonome)
    KE   687 Ortszeilen   47 Counties

Alle vier treffen die amtliche Zahl. **113 Namen, alle am gezeichneten Text gelesen, kein Fehler.**

## Kongo-Kinshasa: der Speicher mischt zwei Sprachen

**26 ist die Zahl nach 2015** (vorher 11) — eine ältere Liste wäre um fünfzehn Einheiten zu kurz.
Der Wächter prüft das von der anderen Seite: Katanga, Orientale, Bandundu, Kasaï-Occidental und
Kasaï-Oriental müssen **unbekannt** bleiben.

Und die Konventionen laufen *innerhalb* des Landes auseinander, im Speicher selbst:

    north-kivu · south-kivu · east-kasai   ENGLISCH
    sud-ubangi · nord-ubangi               FRANZOESISCH
    bas-congo                              der ALTE Name (seit 2015 Kongo-Central)

Nach der Regel dieser Reihe wird nichts davon geändert — das sind **Namen**, keine Zeichenfehler.
Ein eigener Test verlangt ausdrücklich, dass `bas-congo` **nicht** zu „Kongo-Central" wird. Die
Ungleichmäßigkeit und der veraltete Name sind Befunde an den Daten.

Kinshasa ist eine *ville-province* und heißt darum „the city-province of Kinshasa".

## Peru: „Lima" steht zweimal

`lima-region` und `lima-province` drucken im Speicher **beide** „Lima" — das Departamento und die
Metropolregion. Dasselbe Muster wie Mexiko (`mexico` / `mexico-city`) und Zagreb:

    the department of Lima      das Departamento um die Hauptstadt
    the Lima Province           die Metropolregion

`bare` ist bei beiden „Lima": die **Stadt** Lima liegt in der Provinz und schweigt dort; im
Departamento gibt es keinen Ort dieses Namens. Callao ist weder das eine noch das andere.

## Côte d'Ivoire: zwei der vierzehn sind autonom

Abidjan und Yamoussoukro sind **autonome** Distrikte — ein „the Abidjan District" wäre die falsche
Art. Der Wächter prüft für alle zwölf übrigen, dass sie „District" heißen und **nicht** „autonomous".

## Kenia: zwei Namen sind im Speicher falsch geschrieben

Alle 47 stehen ohne Ebenenwort da, das macht die Zeile einfach. Zwei sind aber **Zeichenfehler**,
und die werden berichtigt — wie „Vysočina" und „Suchitepéquez":

    „Tharaka - Nithi"    → „Tharaka-Nithi"     Leerzeichen um den Bindestrich
    „Elegeyo-Marakwet"   → „Elgeyo-Marakwet"   ein „e" zu viel

Dieselben Einheiten, nur falsch geschrieben. **Murang'a behält dagegen seinen typografischen
Apostroph**, so wie der Speicher ihn führt — das ist kein Fehler.

## Ein Eingriff, der nicht eingriff

Die Mutation „Kinshasa als gewöhnliche Provinz" lief zunächst **grün durch**, und das war kein
überlebender Wächter: `String.replace` ersetzt nur das *erste* Vorkommen, und das stand im
Dokumentationskommentar über der Tabelle. Die Tabellenzeile blieb unberührt. Gezielt auf den
Eintrag wiederholt, fällt der Test sofort.

Das ist dieselbe Klasse wie das Maß, das die falsche Stelle trifft: **ein Eingriff, der nichts
ändert, beweist nichts** — und `s === n` als Abbruchbedingung schützt nur davor, dass *gar nichts*
ersetzt wird, nicht davor, dass das Falsche ersetzt wird.

## Wächter

Dreizehn Zusicherungen, alle 113 Slugs einzeln. Sieben Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| `bas-congo` auf „Kongo-Central" umbenannt | fällt |
| Kinshasa als gewöhnliche Provinz | fällt (nach gezielter Wiederholung) |
| Lima-Departamento und -Provinz gleich benannt | fällt |
| Abidjan als gewöhnlicher Distrikt | fällt |
| Elgeyo-Zeichenfehler zurück | fällt |
| Tharaka-Leerzeichen zurück | fällt |
| eine alte kongolesische Provinz dazu | fällt |

## Stand der Reihe — fünfundvierzig Länder

    11.231 Stadt-URLs, 1.047 Einheiten (v1.41.41 bis .59)
    = 45,2 % aller 24.843 Stadt-URLs, in neunzehn Iterationen
    180 Zusicherungen in neunzehn Wächterdateien, 96 Mutationen — alle fallen

Als nächstes nach Größe: Usbekistan (95), Irak (94), Uganda (93), Ghana (91), Israel (88),
Saudi-Arabien (83), Madagaskar (83), Kamerun (83).
