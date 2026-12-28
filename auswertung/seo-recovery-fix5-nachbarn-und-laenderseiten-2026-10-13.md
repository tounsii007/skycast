# Fix-Iteration 5 — die zwei Duplikatbefunde des AdSense-Bescheids, nachgemessen

**13.10.2026 · gemessen am ausgelieferten v1.41.36 · eine Änderung zurückgenommen**

Der Bescheid vom 02.10.2026 nannte zwei Zahlen: **29 Länderseiten 96 % wortgleich** und
**18 Nachbarorte 88 % wortgleich**. Beide habe ich nachgemessen.

## 1. Die Länderseiten sind keine Duplikate — ich hatte die falschen Seiten gemessen

Erster Durchgang über `/weather/<land>`: `nigeria` und `indonesia` kamen **100 % wortgleich und mit
nur 1.322 Zeichen** heraus, wo die anderen ~8.000 trugen. Das sah nach einem schweren Befund aus.

Es war einer **meiner eigenen Messfehler**, und die eigene Notiz vom 12.10. sagt es: `/weather/<land>`
ist **keine Länderseite**. Die liegt auf `/country/<slug>`. Der einsegmentige Pfad löst den
Abschnitt als *Ortsnamen* auf; gibt es keinen Ort dieses Namens, erscheint „location not found" —
korrektes Verhalten für einen Nicht-Pfad.

**Die echten Länderseiten, nach Abzug des Seitengerüsts** (Nav, Fuß und Suchfeld stehen auf jeder
Seite; wer sie mitzählt, misst nicht den Text), 14 Länder, 91 Paare:

    Geruest (auf allen 14 Seiten):  162 Woerter
    eigener Wortschatz je Seite:     78-122 Woerter
    hoechstes Paar:                   2,2 %  (spain ↔ mexico)
    Mittel:                           0,1 %

**Praktisch kein Duplikat.** Die „96 %" waren mit hoher Wahrscheinlichkeit genau die identischen
Soft-404-Rümpfe — und die sind, über alle 248 Länder-Slugs gezählt:

    Soft-404 (HTTP 200 + „location not found")   96 von 248
    auf einen Ort aufgeloest                    152
    echte Nicht-200                               0

Alle tragen `noindex`: `notFound()` unterhalb von `app/(en)/loading.tsx` liefert beim Streamen
absichtlich 200, und Next legt dafür `<meta name="robots" content="noindex">` in den Strom (an
`/weather/bangladesh` live gegengeprüft, Mechanik am 23.09. an acht Slugs gemessen). **Kein
Indexschaden** — aber 96 Sackgassen für einen Menschen, der die Adresse tippt, obwohl
`/country/<slug>` existiert. Das ist der Gegenstand der nächsten Iteration.

## 2. Die Nachbarorte: P1 wirkt, und der Rest ist Arithmetik

Sechs echte Nachbarn im Santa Clara County, nur das **Stadtporträt** verglichen (nicht die Seite):

    19,4 %  cupertino ↔ saratoga      ← der Bescheid nannte 88 %
    Mittel ueber 15 Paare: 27,3 %

Der Mechanismus aus v1.41.22 greift also. **Der Rest aber auch:**

    50,0 %  saratoga ↔ los-gatos      alle vier eroeffnen mit demselben Satz
    48,2 %  campbell ↔ los-gatos      („Read this page's hours and days against …")
    44,3 %  campbell ↔ sunnyvale
    43,3 %  saratoga ↔ sunnyvale

    GB: 43,4 %  stretford ↔ eccles    beide „For X the weather starts with the ground: …"

Ursache ist kein Fehler, sondern das Schubfachprinzip: der Vorrat hat **drei** Fassungen,
`formAvoidingNeighbours` gibt bei `belegt.size >= poolLength` die eigene Wahl zurück. Drei
Plätze, sechs Nachbarn.

## 3. Der Versuch, und warum er zurückgenommen ist

Ich habe den Vorrat auf **neun** erweitert — 3 Eröffnungen × 3 Schlüsse, ohne einen neuen Satz,
weil die drei Schlusssätze schon vorher unabhängig von ihrer Eröffnung formuliert waren. Zwei
eigene Zusicherungen dazu habe ich nacheinander verwerfen müssen („sechs verschiedene
Eröffnungen" ist bei drei Eröffnungssätzen unmöglich; „sechs verschiedene Fassungen" verlangt zu
viel, weil der Radius zehn Kilometer ist und nicht alle sechs Nachbarn sind).

**Dann hat der P1-Wächter die Änderung erschlagen, und zu Recht:**

    Cupertino und Saratoga ziehen beide Fassung 0

`formAvoidingNeighbours` ist **symmetrisch**. Haben zwei Nachbarn denselben Grundplatz, weicht
*jeder* auf denselben nächsten aus — die Funktion kennt den anderen nur als „belegt", nicht als
jemanden, mit dem sie sich abstimmt. Mit drei Plätzen lagen Cupertino und Saratoga zufällig
verschieden; mod 9 kollidieren sie, und die Ausweichregel kann sie nicht trennen. Ein größerer
Vorrat **verschiebt** Kollisionen, er löst sie nicht.

Die Änderung ist zurückgenommen, alle 52 Zusicherungen der drei betroffenen Wächter sind grün.

**Offen, mit Grund:** die 43-50 % bleiben, und sie brauchen keinen größeren Vorrat, sondern eine
echte Zuordnung — eine, die eine Nachbarschaft in einer festen Reihenfolge durchgeht und jedem
Ort einen freien Platz *zuweist*, statt jeden für sich ausweichen zu lassen. Das ist ein Eingriff
in `neighbour-form.ts` und eine eigene Iteration wert; blind ist er nicht zu machen, weil genau
dieser Pfad eben eine Regression erzeugt hat.
