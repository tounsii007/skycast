# Fix-Iteration 2 — `/weather/egypt` landete in Arizona

**13.10.2026 · v1.41.38 · `scripts/lib/country-slug-alias.mjs`, `scripts/load-geonames-db.mjs`**

## Der Befund

Beim Prüferblick fiel auf: `/weather/egypt` antwortete mit **„Goodyear, United States"**. Das ist
keine Namensgleichheit und kein Schattenort, sondern eine **Fehlauflösung über die Aliastabelle**.
GeoNames führt unter den alternativen Namen eines Ortes gelegentlich den Namen eines **Landes** —
„Egypt" steht an Goodyear/Arizona —, und `load-geonames-db.mjs` schreibt alle alternativen Namen
nach `place_aliases`.

Die wichtigere Frage war, ob das ein Einzelfall ist. Gemessen: ich habe alle Ländernamen gegen
`place_aliases` geschnitten. **Achtzehn Zeilen**, und sie zerfallen in zwei Hälften.

    NEUN zeigen über die Grenze — der Schaden
      egypt    = Egypt (EG)    →  Goodyear / US
      albania  = Albania (AL)  →  Albany / US
      benin    = Benin (BJ)    →  Benin City / NG
      iraq     = Iraq (IQ)     →  Arāk / IR
      mali     = Mali (ML)     →  Mary / TM
      laos     = Laos (LA)     →  Lào Cai / VN
      grenada  = Grenada (GD)  →  Granada / ES, Granada / NI, Granada / CO

    NEUN bleiben im eigenen Land — der NUETZLICHE Fall
      mexico → Mexico City/MX · guatemala → Guatemala City/GT · panama → Panama City/PA
      kuwait → Kuwait City/KW · belize → Belize City/BZ · brunei → Bandar Seri Begawan/BN
      macao → Macau/MO · puerto-rico → San Juan/PR · paraguay → Asunción/PY

**Diese Teilung ist der ganze Punkt.** Eine Regel „ein Ländername darf kein Ortsalias sein" hätte
neun richtige Kurzformen mitgerissen: wer `mexico` tippt, meint plausibel Mexiko-Stadt. Die Regel
fragt deshalb nicht, **ob** der Alias ein Land bezeichnet, sondern ob er ein **anderes** bezeichnet
als das des Ortes.

## Die Änderung

`isForeignCountryAlias(aliasSlug, placeCc, countrySlugCc)` — eigenes Modul, weil
`load-geonames-db.mjs` beim Import `main()` startet und darum nicht testbar ist. Die Zuordnung
Slug → ISO-Code fülle ich in dem Block, der den Länder-Slug ohnehin bildet (`countryInfo.txt`,
Feld 4), also aus **derselben Quelle**, aus der auch die Länderseiten ihren Slug ziehen — keine
zweite Namensliste, die auseinanderlaufen kann.

Fehlt `countryInfo.txt`, bleibt die Zuordnung leer und die Regel ist eine Nulloperation. Das wäre
genau der stille Ausfall, den ich heute schon einmal hatte
([[schluessel-wird-null-regel-ist-abgeschaltet]]), also schreibt der Lader in diesem Fall eine
**Warnung** ins Protokoll, und der Wächter verlangt sie.

## Gemessen

Gegen die achtzehn echten Zeilen, mit den Länder-Slugs aus `COUNTRIES_STATIC` (dem Schnappschuss
derselben `countries`-Tabelle — kein Produktionslesen nötig):

    verworfen 9 · behalten 9 · von 18

Fünf Mutationen, alle fallen:

| Eingriff | Wächter |
|---|---|
| Regel fragt nur „ist ein Land" | fällt (neun nützliche Aliasse verschwänden) |
| Vergleich invertiert (`===`) | fällt |
| `countrySlugCc` wird nicht gefüllt | fällt |
| Regel protokolliert nur, bricht nicht ab | fällt |
| Warnung bei leerer Zuordnung entfernt | fällt |

Die vierte überlebte im ersten Anlauf: meine Zusicherung `toContain("continue;")` wurde von einem
**anderen** `continue` derselben Schleife erfüllt (der Bevölkerungsprüfung zwei Zeilen weiter). Der
Schnitt reicht jetzt nur bis zur nächsten Anweisung — dasselbe Maß-Problem wie dreimal gestern
([[das-mass-ist-die-naht-nicht-der-text]]).

## WAS DAMIT NOCH NICHT BEHOBEN IST

**Der Lader schreibt die Tabelle nur beim Neuladen.** `place_aliases` wird `TRUNCATE`t und aus den
GeoNames-Dumps neu gefüllt; bis dahin stehen die neun Zeilen **unverändert in der Produktion**, und
`/weather/egypt` führt weiter nach Arizona. Zwei Wege, beide brauchen eine Ansage:

1. **Vollständiges Neuladen** der GeoNames-Daten (teuer, berührt alle Tabellen) — dann greift die
   Regel von selbst.
2. **Gezieltes Löschen der neun Zeilen** in `place_aliases` (ein `DELETE` mit `JOIN countries`,
   fachlich identisch zur Regel). Klein und umkehrbar, aber ein Schreibzugriff auf die
   Produktionsdatenbank.

Der Schaden ist einstweilen begrenzt: seit v1.41.37 ist jeder **nackte** Stadtpfad `noindex`, die
falschen Treffer stehen also nicht mehr im Index. Ein Besucher, der die Adresse tippt, landet aber
weiter falsch.
