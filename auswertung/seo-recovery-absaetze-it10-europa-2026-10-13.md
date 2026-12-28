# Absatz-Iteration 10 — Belgien, Ungarn, Griechenland, Rumänien (409)

**13.10.2026 · v1.41.50 · `lib/seo/en-admin-copy.ts`**

    BE    6 Kacheln    476 Ortszeilen    3 Slugs   1 ohne Region
    HU    6 Kacheln    435 Ortszeilen   20 Slugs   0 ohne Region
    GR   12 Kacheln  1.195 Ortszeilen   13 Slugs   0 ohne Region
    RO    8 Kacheln    799 Ortszeilen   42 Slugs   1 ohne Region

Alle vier treffen die amtliche Zahl: **3 belgische Regionen, 19 ungarische Komitate + Budapest,
13 griechische Regionen, 41 rumänische Kreise + Bukarest.**

## Die Diakritika sind diesmal GEPRÜFT, nicht angenommen

Bei Mexiko hatte ich sie gesetzt, weil sie richtig sind — aber nicht belegt, dass die Seite
dasselbe tut. Vor dieser Iteration habe ich es nachgelesen, an den indexierbaren Regions-Hubs:

    romania/iasi-county          → „Weather in Iași, Romania"
    romania/brasov-county        → „Weather in Brașov, Romania"
    romania/timis-county         → „Weather in Timiș, Romania"
    hungary/gyor-moson-sopron    → „Weather in Győr-Moson-Sopron, Hungary"
    hungary/borsod-abauj-zemplen → „Weather in Borsod-Abaúj-Zemplén, Hungary"
    hungary/fejer                → „Weather in Fejér, Hungary"

**Der Speicher führt die voll akzentuierte Schreibung, mit Komma-Cedille** (ș, nicht ş), und
**ohne** das Ebenenwort. Die Slugs werfen die Zeichen ab, der Name nicht. Die Tabelle schreibt
also dasselbe wie der Breadcrumb derselben Seite, und das Ebenenwort kommt aus meiner Zeile.

Der Wächter prüft beide Richtungen: der akzentuierte Name muss drinstehen, und „Iasi County"
oder „Timis County" darf nirgends vorkommen.

## Was an jedem der vier eigen ist

**Belgien führt auf admin1 die drei REGIONEN**, nicht seine zehn Provinzen. Ein „province" wäre
für jede der 476 Zeilen falsch, und `antwerp` oder `east-flanders` sind dort unbekannte Slugs.
Drei Einheiten auf 131 Stadt-URLs sind die dünnste Zeile der ganzen Reihe — richtig ist sie
trotzdem, und es ist das einzige Verwaltungsfeld, das diese Seiten haben.

**Griechenlands Namen habe ich alle dreizehn nachgelesen**, und der Speicher führt „West Greece"
und „East Macedonia and Thrace" — nicht „Western Greece" oder „Eastern Macedonia". Die
idiomatischere Schreibung wäre ein **zweiter Name für dieselbe Region auf derselben Seite**, also
steht seine da. Der Wächter verbietet „Western"/„Eastern" ausdrücklich.

Der Artikel ist auch hier je Name verschieden: vier griechische Regionen tragen ihn vor dem Namen
(„the South Aegean region"), neun stehen hinter „the region of".

**Ungarn und Rumänien** tragen ihr Ebenenwort hinten („Fejér County", „Iași County") und haben
jeweils eine Hauptstadt, die kein Komitat bzw. kein Kreis ist.

## Wächter

Elf Zusicherungen, alle 78 Slugs einzeln. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Belgien sagt „province" | fällt |
| ungarische Diakritika entfernt | fällt |
| griechischer Artikel einheitlich gemacht | fällt |
| Griechenland auf „Western Greece" umbenannt | fällt |
| rumänisches ș zu s | fällt |
| Bukarest als Kreis behandelt | fällt (2 Tests) |

## Stand der Reihe — achtzehn Länder

    IN 2.688 / 36   CN 1.696 / 31   MX 460 / 32   PH 427 / 17
    ID   425 / 38   CA   341 / 13   IR 321 / 31   PK 313 /  7
    UA   283 / 27   MY   278 / 16   TH 237 / 77   ZA 225 /  9
    NG   212 / 37   TZ   147 / 31   BE 131 /  3   HU  95 / 20
    GR    95 / 13   RO    88 / 42
    ---------------------------------------------------------
    8.462 Stadt-URLs, 480 Einheiten (v1.41.41 bis .50)

**34,1 %** aller 24.843 Stadt-URLs in zehn Iterationen.

## Tschechien braucht eine eigene Runde

Gemessen (241 Ortszeilen, 14 Slugs = 13 Regionen + Prag), aber **nicht eingebaut**. Beim Nachlesen
aller vierzehn Namen am gezeichneten Text kam etwas heraus, das kein anderes Land hatte:

    moravian-silesian-region  → „Moravian-Silesian Region"   (Ebenenwort IM Namen)
    olomouc-region            → „Olomouc Region"             (Ebenenwort IM Namen)
    carlsbad-region           → „Carlsbad Region"            (Ebenenwort IM Namen, dazu Exonym)
    plzen-region              → „Plzeň"                      (ohne)
    usti-nad-labem-region     → „Ústí nad Labem"             (ohne)
    south-moravian            → „South Moravian"             (Adjektiv OHNE Nomen)
    vysocina                  → „Vysocina"                   (UNakzentuiert — Vysočina wäre richtig)

Drei Namen tragen das Ebenenwort schon, eines ist ein Adjektiv ohne Nomen, und eines ist im
Speicher **falsch** geschrieben. Eine einzige Regel gibt es hier nicht; das wird eine Tabelle mit
dem ganzen Satzteil je Zeile, wie bei Südafrika — und die Entscheidung, ob ich „Vysocina" oder
„Vysočina" drucke, gehört in einen eigenen Bericht.
