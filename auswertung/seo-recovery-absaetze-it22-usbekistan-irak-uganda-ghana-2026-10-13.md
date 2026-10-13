# Absatz-Iteration 22 — Usbekistan (95), Irak (94), Uganda (93), Ghana (91)

**13.10.2026 · v1.41.62 · `lib/seo/en-admin-copy.ts`**

Die vier größten **vollständig offenen** Länder der Liste — 373 Stadt-URLs, bisher ohne jeden
eigenen Absatz auf dem englischen Baum.

    UZ   8.000 Ortszeilen   14 Einheiten   12 Viloyats + Karakalpakstan + Stadt Taschkent
    IQ  22.443 Ortszeilen   19 Einheiten   19 Gouvernements (Zahl seit 2014)
    UG  11.455 Ortszeilen    4 Einheiten   vier Regionen
    GH  15.964 Ortszeilen   16 Einheiten   16 Regionen (Gliederung von 2019)

Alle vier treffen die amtliche Zahl. **53 Namen, alle am gezeichneten Text des Regions-Hubs
gelesen, keiner abgeleitet.**

## Die Sonde teilt jetzt, was am Deckel hängt — und das hat zweimal etwas gefunden

Die Vermont-Lehre aus Iteration 20 steht seit diesem Lauf **in der Sonde** statt im Kopf des
Messenden: eine Kachel, die **genau** den `cap` liefert, ist abgeschnitten, wird geviertelt und
neu gefragt — rekursiv, bis keine mehr voll ist.

    UZ   336 Kacheln    66 geteilt    0 blieben zu dicht
    IQ   702 Kacheln   165 geteilt    0
    UG   268 Kacheln    62 geteilt    0
    GH   364 Kacheln    86 geteilt    0

Damit hängt das Ergebnis nicht mehr am gewählten Schritt, und die Sonde kann sagen, dass sie
nichts verloren hat, statt es zu hoffen. Zwei Einheiten hätte ein grobes Raster verschluckt:

* **Iraks `halabja` steht mit einer EINZIGEN Ortszeile da.** 19 ist die Zahl seit 2014, als
  Halabja aus Sulaimaniyya herausgelöst wurde; eine 18er-Liste wäre genau um das Gouvernement zu
  kurz, das am leisesten ist — und eine Einheit mit einer Zeile überlebt keinen gefüllten `cap`.
* **Ghana führt 16 Regionen, nicht die alten zehn.** `ahafo`, `bono`, `bono-east`, `north-east`,
  `oti`, `savannah` und `western-north` entstanden 2018/19. `oti` hat 101 Ortszeilen. Eine
  abgeschriebene Zehnerliste hätte sieben Einheiten stumm gelassen — und wäre grün geblieben.
  Derselbe Fall wie Indonesiens 38 Provinzen.

## Usbekistan: das Ebenenwort steht nur bei der Hälfte im Slug

Dieselbe Falle wie in Myanmar, nur in beide Richtungen prüfbar:

    MIT  -region   andijan · jizzakh · navoiy · samarqand · sirdaryo · surxondaryo · tashkent · xorazm
    OHNE            fergana · namangan · bukhara · qashqadaryo

Wer sich auf das Suffix verlässt, gibt vier Einheiten die falsche Art. Der Wächter prüft beide
Richtungen: `fergana` muss liefern, `andijan` (ohne Suffix) darf **nicht**.

Und die Schreibung läuft *innerhalb* des Landes auseinander: `Qashqadaryo`, `Surxondaryo`,
`Sirdaryo`, `Xorazm`, `Navoiy`, `Samarqand` stehen in usbekischer Lateinschrift, `Andijan`,
`Fergana`, `Bukhara`, `Tashkent`, `Karakalpakstan` in der englischen. Das sind **Namen**, keine
Zeichenfehler — gedruckt wird, was die Seite führt. Kein „Samarkand", kein „Andijon".

**Zweimal „Tashkent"**, und die Ebene muss sie trennen — wie `mexico`/`mexico-city` und
`lima-region`/`lima-province`:

    the city of Tashkent     die Stadt, ein eigenes Subjekt auf admin1
    the Tashkent Region      das Gebiet ringsum

Beim Gebiet ist `bare` **„Tashkent Region"** und nicht „Tashkent": die Stadt liegt gar nicht
darin, und sonst wäre jeder gleichnamige Ort im Gebiet stumm. Dieselbe Entscheidung wie beim
Gebiet Minsk, und der Wächter hält beide Hälften fest.

Karakalpakstan ist keine Viloyat, sondern eine **autonome Republik** — Tatsache, nicht
Formulierung.

## Irak: der Artikel steht nicht überall, und das bleibt so

`Al-Qadisiyah` trägt ihn, `Anbar`, `Muthanna` und `Basra` nicht — obwohl sie amtlich Al Anbar,
Al Muthanna und Al Basrah heißen. **Nicht vereinheitlicht**, sonst trügen Fließtext und
Breadcrumb derselben Seite zwei verschiedene Namen. Eine eigene Mutation hält das fest.

Fast jedes irakische Gouvernement heißt wie seine Hauptstadt (Baghdad, Erbil, Kirkuk, Najaf,
Karbala, Sulaymaniyah, Duhok, Halabja, Basra). Diese Orte bekommen über die Tautologie-Prüfung
**nichts** — dieselbe Lage wie in der Türkei. Der Wächter prüft dazu das Gegenstück: Abu Ghraib
und Soran *bekommen* ihren Satz, sonst wäre „richtig stumm" von „kaputt" nicht zu unterscheiden.

## Uganda und Ghana: das Land muss in den Satz

Beide Länder führen `eastern`, `western`, `central` und `northern` als Regionsnamen, und **beide
stehen im selben Sitemap**. „the Eastern Region" allein wäre zweimal dieselbe Zeichenkette für
zwei verschiedene Einheiten — dasselbe Argument wie bei Punjab (IN gegen PK). Darum
„the Eastern Region **of Uganda**" und „the Eastern Region **of Ghana**".

Nebenbei unterscheidet der Speicher die beiden Länder auch im Slug, und zwar gegenläufig: Uganda
trägt das Ebenenwort **im Slug** (`eastern-region`), Ghana **nicht** (`eastern`). Der Wächter
prüft für jedes Land, dass die Form des anderen nichts liefert.

**Uganda ist derselbe Boden wie Großbritannien, und das gehört gesagt.** Das Land gliedert sich
amtlich in über 140 Distrikte, aber der Speicher führt auf admin1 nur die vier Regionen. 93
Sitemap-Seiten teilen sich also vier Auskünfte. Es ist wahr, es ist wenig, und es ist mehr als
das Schweigen davor — aber es ist **keine** erledigte Fläche: wo Uganda echten Text bekommen
soll, führt derselbe Weg wie bei GB über ein Korpus.

## Ein „Fund" beim Lesen der Hubs, der keiner war — und warum er trotzdem hier steht

`/weather/uganda/northern-region` und `/weather/ghana/northern` drucken in ihrer **H1**

    Weather in Northern (Bahrain), Uganda
    Weather in Northern (Bahrain), Ghana

während der Titel beide Male richtig „Northern Region Weather" sagt. Ich habe das als neuen
Befund notiert — **es ist keiner.** Genau dieser Fall ist seit **v1.41.56** behoben
(`appliesIn` greift jetzt auf beiden Wegen von `localizedRegion`, und `EXONYM_CC` bindet
„Northern (Bahrain)" an BH); der Wächter in `region-exonym-country.guard.test.ts` prüft ihn.

**Was ich gelesen habe, war die AUSGELIEFERTE Version: `curl` auf die Startseite gibt 1.41.36.**
Zwischen `main` und live liegen 26 Versionen. Dieselbe Falle, die am 11.10. schon einmal
aufgeschrieben wurde — und sie trifft genau diese Arbeitsweise, weil die Namen am gezeichneten
Text der **Produktion** gelesen werden müssen (anders geht es nicht) und der Code daneben 26
Versionen weiter ist.

**Die Lehre für diese Reihe:** ein Befund am Hub-Text ist erst dann ein Befund, wenn er gegen
`main` gegengelesen ist. Für die NAMEN ändert das nichts — die kommen aus der Datenbank, nicht
aus dem Code. Für alles, was nach einem Fehler aussieht, ändert es alles.

Nachgezogen habe ich nur den Wächter: er prüft die Bedingung jetzt auch für UG und GH, nicht nur
für Haiti.

## Wächter

17 Zusicherungen, alle 53 Slugs einzeln. **Acht Mutationen, acht Fälle:**

| Eingriff | Wächter |
|---|---|
| `fergana` entfernt (Suffix-Falle) | fällt |
| Gebiet Taschkent bekommt `bare: "Tashkent"` | fällt |
| Karakalpakstan als gewöhnliche Viloyat | fällt |
| Halabja entfernt (18er-Liste von vor 2014) | fällt |
| Ghanas `oti` entfernt (Zehnerliste von vor 2019) | fällt |
| Uganda ohne Landesnennung | fällt |
| Brong-Ahafo (2019 abgeschafft) wieder dazu | fällt |
| `Anbar` auf die amtliche Form „Al Anbar" vereinheitlicht | fällt |

`npx tsc --noEmit` 0 Fehler, `npx eslint` 0 Befunde, alle 22 `en-admin`-Wächter grün
(213 Zusicherungen).

## Stand der Reihe

    nach v1.41.62: 57 Länder mit Zweig
    offen aus der Liste vom 13.10.: 121 Länder, 2.538 Stadt-URLs

Als nächstes nach Größe: Israel (88), Saudi-Arabien (83), Madagaskar (83), Kamerun (83),
Syrien (81), Nordkorea (81), Kasachstan (65), Sudan (64).
