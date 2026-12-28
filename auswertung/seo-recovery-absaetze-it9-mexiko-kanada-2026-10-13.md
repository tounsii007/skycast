# Absatz-Iteration 9 — Mexiko (460) und Kanada (341)

**13.10.2026 · v1.41.49 · `lib/seo/en-admin-copy.ts`**

Nordamerika stand bei **72,2 %**; Mexiko und Kanada sind mit 801 Stadt-URLs der Großteil der
Lücke.

    MX   28 Kacheln (118-86° W, 14-33° N)   3.010 Ortszeilen   32 Slugs   0 ohne Region
    CA   48 Kacheln (141-52° W, 42-70° N)   2.548 Ortszeilen   13 Slugs   0 ohne Region

Beide treffen die amtliche Zahl: Mexiko **31 Staaten + Mexiko-Stadt**, Kanada **10 Provinzen + 3
Territorien**.

## Mexiko: drei Dinge heißen „Mexiko"

`mexico` ist **nicht** `mexico-city`, und keines von beiden ist das **Land**. Der Slug `mexico`
bezeichnet den Bundesstaat México, der die Hauptstadt umschließt; `mexico-city` ist die Hauptstadt,
die kein Staat ist.

    the State of México          (der Bundesstaat — Eigenname, großes S)
    Mexico City                  (die Hauptstadt, kein Staat)
    the Mexican state of Jalisco (die übrigen 30)

„the Mexican state of Mexico" wäre für einen englischen Leser nicht vom Land zu unterscheiden.
Dieselbe Klasse wie Shanxi/Shaanxi in China — der Wächter stellt die beiden Sätze gegeneinander
und verlangt, dass sie sich unterscheiden.

**Die Diakritika bleiben**: Michoacán, Nuevo León, Querétaro, San Luis Potosí, Yucatán. Sie
entakzentuiert zu drucken war schon zweimal ein Fehler („Päijät-Häme", „Çanakkale"), und die Seite
führt die akzentuierte Schreibung auch im Breadcrumb. Der Wächter prüft beide Richtungen: der
akzentuierte Name muss drinstehen **und** der entakzentuierte darf nicht.

## Kanada: der Artikel steckt im Namen

**„the Northwest Territories" ist ein Plural und trägt seinen Artikel selbst.** Eine Vorlage
`the territory of {X}` ergäbe „the territory of **the** Northwest Territories"; Yukon und Nunavut
brauchen die Vorlage dagegen. Darum steht der ganze Satzteil in der Tabelle — dieselbe Entscheidung
wie bei den südafrikanischen Provinzen, und wieder der Fall, in dem **keine** einzelne Vorlage für
alle Werte stimmt.

## Wächter

Neun Zusicherungen, alle 45 Slugs einzeln. Fünf Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Staat México als gewöhnlicher Staat | fällt |
| Mexiko-Stadt als Staat | fällt |
| Diakritika entfernt | fällt |
| Northwest Territories mit doppeltem Artikel | fällt |
| eine Provinz fällt aus der Tabelle | fällt (2 Tests) |

## Stand der Reihe — vierzehn Länder

    IN 2.688 / 36   CN 1.696 / 31   MX 460 / 32   PH 427 / 17
    ID   425 / 38   CA   341 / 13   IR 321 / 31   PK 313 /  7
    UA   283 / 27   MY   278 / 16   TH 237 / 77   ZA 225 /  9
    NG   212 / 37   TZ   147 / 31
    ---------------------------------------------------------
    8.053 Stadt-URLs, 402 Einheiten (v1.41.41 bis .49)

**32,4 %** aller 24.843 Stadt-URLs in neun Iterationen.

## Gemessen und bereit für die nächsten Iterationen

    BE  131 Seiten    3 Einheiten (Flandern, Wallonien, Brüssel — admin1 ist die REGION)
    HU   95 Seiten   20 Einheiten (19 Komitate + Budapest)
    GR   95 Seiten   13 Einheiten (13 Regionen)
    RO   88 Seiten   42 Einheiten (41 Kreise + Bukarest)
    CZ   84 Seiten   14 Einheiten (13 Regionen + Prag)

Alle fünf treffen die amtliche Zahl. Bei Tschechien ist ein Slug zu prüfen: `carlsbad-region`
trägt das deutsche/englische Exonym für Karlovy Vary — hier muss erst der gezeichnete Text zeigen,
welche Schreibung die Seite selbst führt, damit nicht zwei Namen für dieselbe Region auf einer
Seite stehen.
