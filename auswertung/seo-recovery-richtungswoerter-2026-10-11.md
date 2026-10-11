# Vier Befunde an den englischen Ortsabsätzen — und eine Kollision zweier Sitzungen

Stand: 11.10.2026 · Version v1.41.17 · Basis: `fac60f18` (v1.41.16)

Dieser Bericht hat eine ungewöhnliche Vorgeschichte, und die gehört an den Anfang, weil sie
erklärt, warum er so kurz ist.

---

## 0. Was passiert ist: zwei Sitzungen, dieselbe Aufgabe

Ich habe die englischen Ortskorpora gemessen, die Ansicht `weather` für GB und AU gebaut, mit
Wächtern versehen, den Volllauf gefahren und committet — und beim Push festgestellt, dass
**eine parallele Sitzung dieselbe Verdrahtung in der Zwischenzeit auf `main` gebracht hat**:

| Commit | Was |
|---|---|
| `9705892a` | v1.41.12 — 476 britische Lagesätze auf die Hauptseite, und eine Tageszahl zurückgenommen |
| `7a7372f2` | v1.41.13 — 71 australische Lagesätze, und 86 Vorstädte bekommen bewusst keinen |
| `6dcfb67e` | v1.41.14 — 1.828 englische Ortsseiten mit einem gerechneten Lagesatz (`en-city-districts`) |
| `880b3789` | v1.41.15 — zweite Bezugsregel, Lagesätze von 61 auf 87 Prozent (1.994 → 3.125 Einträge) |
| `fac60f18` | v1.41.16 — der gerechnete Lagesatz gibt 2.626 Seiten ihre Werbung NICHT zurück (`writtenProfile`) |

**Ihre Arbeit bleibt, meine ist verworfen.** Mein Zweig steht jetzt auf ihrem Stand; mein
Entwurf ist als `3a77964e` erreichbar, falls jemand nachsehen will. Das ist keine Höflichkeit,
sondern die bessere Wahl: ihre GB-Fassung ist an einer Stelle richtiger als meine. Sie nutzt
`{Place}` („the city" / „the town"), was die britische Tabelle über ihr `city`-Flag erlaubt und
was ich mir — aus der US-Regel heraus, wo es wegen der Dörfer verboten ist — versagt hatte.
Und sie hat beim Lesen der britischen Datei einen Fehler in der **US**-Fassung vom Vortag
gefunden, den ich nicht sah: „A 10-day forecast" stand unmittelbar über einem Raster, das mit
„16-Day Forecast" überschrieben ist.

Was von meiner Arbeit bleibt, sind **drei Befunde, die auf `main` noch offen waren**. Vor dem
Nachtragen gemessen, nicht vermutet:

```
1. settingShown auf origin/main?           city-faq-opts.ts existiert dort nicht · 0 Treffer
2. Richtungswörter in den weather-Vorlagen  us: 2 · gb: 2 · au: 2
3. de-city-copy-Rangfolgewächter            0 Treffer für sein Muster → rot
```

Und ein vierter, den erst der Volllauf auf ihrem Stand zeigte: `decimal-separator.guard` ist
rot, weil `en-city-districts.ts` (v1.41.14) einen `toFixed`-Wert vor eine Einheit
interpoliert. Siehe Abschnitt 3.2.

Also: **zwei der drei heutigen `main`-Commits haben je einen Wächter rot hinterlassen.** Das
ist der eigentliche Befund dieses Tages und er betrifft nicht den Code, sondern die
Arbeitsweise — ein Volllauf vor dem Push hätte beide gezeigt.

---

## 1. „The hourly forecast below" zeigt ins Leere

**Der Befund.** Alle drei Korpora sagen in ihrer `weather`-Ansicht „The hourly forecast
**below**" bzw. „Read the hours and days **below**". `CityWeather.tsx` rendert
`<HourlyForecast>` aber nach §24/§26 **direkt unter dem Hero** — der Kommentar an dieser
Stelle sagt es ausdrücklich: „Bis hierher stand zwischen dem Hero und der ersten Stundenangabe
der Fliesstext, das Stadtportraet … Alle bleiben – sie stehen jetzt **darunter**." Die
stündliche Vorhersage steht also **über** dem Absatz. „Below" war nicht nur unbrauchbar,
sondern falsch.

**Und es gibt für genau diese Regel eine Ratsche.** `city-intro-direction.guard.test.ts`, seit
dem 27.09.2026, mit der Begründung in ihrem eigenen Kopf: der Absatz trägt `data-speakable`,
und in einer gesprochenen Antwort oder einem aus dem Zusammenhang zitierten Snippet zeigt
weder „unten" noch „oben" auf irgendetwas. Sie verbietet beide Richtungen in 34 Sprachen, mit
99 von 99 nachgewiesenen Treffern gegen den damaligen Fehler. Ausdrücklich auch das
Umdrehen: „Turning ‚below' into ‚above' is NOT the fix and is banned here too."

**Sie las die drei Ortskorpora nicht.** Sie deckt `CLIMATE_INTRO_DATA` und den englischen
Klima-Intro-Bauer ab. Als v1.41.11 bis v1.41.13 die Ansicht `weather` nachtrugen, ging die
Richtungsangabe darum auf **1.944 + 476 + 71 Hauptseiten** in den Versand — bei grünem
Volllauf, in drei aufeinanderfolgenden Commits, von zwei verschiedenen Sitzungen. Das ist
derselbe Blindheits-Mechanismus, den die Datei einen Ordner weiter in ihrem eigenen Kopf
beschreibt.

**Behoben, dreifach:**

1. Alle sechs betroffenen Vorlagen sind richtungsfrei: „on this page" statt „below", „Read
   this page's hours and days" statt „Read the hours and days below". Die Sätze der anderen
   Sitzung sind dabei Wort für Wort erhalten, nur diese Wendung ist ersetzt.
2. Die Ratsche liest jetzt die `weather`-Vorlagen aller drei Korpora, mit einer Untergrenze
   von drei gelesenen Fassungen je Korpus — damit sie nicht grün wird, weil sie nichts fand.
3. Das Produktwort `forecast below` ist aus **beiden** erlaubten Listen gestrichen (US und
   GB). Es stand dort und hätte den Fehler jederzeit zurückgeholt.

### 1.1 Der Geltungsbereich ist gemessen, nicht gespart

Ein erster Entwurf der Ratsche las **alle** Vorlagen der drei Korpora und meldete zehn
Treffer. Sortiert man sie, sind es zwei verschiedene Sachen, und nur eine ist ein Fehler:

**Sechs sind echte Topografie und völlig richtig.** „On the slopes above" und „Conditions
above {name}" (Bergansicht), „the air above {place}" (Segelflug), „the sun's angle above"
(Solar), „Going up from {name} means leaving the forecast for {place} below" (Aufstieg). Dort
bezeichnet das Wort eine **Höhe**, keine Stelle auf der Seite. Ein pauschales Verbot hätte sie
umgeschrieben und dabei verschlechtert.

**Vier sind Seitenrichtungen auf Nebenansichten** — `us-city-copy[15]`, `us-city-copy[25]`,
`gb-city-copy[15]`, `gb-city-copy[21]`, also `climate`, `history`, `longrange`: „the table
below", „the monthly averages below". Dieselbe Fehlerklasse wie oben. **Ob sie dort falsch
sind, ist offen** und hängt daran, wo `ViewProse` den Absatz im jeweiligen Bauteil setzt —
zwanzig Ansichten mal drei Korpora, und das ist **nicht gemessen**. Vier Vorlagen blind
umzuschreiben wäre genau der Griff, den dieser Auftrag verbietet. Siehe Abschnitt 4.

### 1.2 Und was vor einer falschen Reparatur schützt

Gemessen auf dem ausgelieferten Stand: in **472 US-, 146 GB- und 18 AU-gezeichneten Absätzen**
steht nach wie vor „above" oder „below" — **nicht** aus den Vorlagen, die sind jetzt
richtungsfrei, sondern aus den **Faktenklauseln** („the ridge above the town", „the valley
below"). Dort bedeutet das Wort eine Höhe und ist richtig.

Wer die Zahl 636 sieht und die Ratsche auf die **gezeichnete Ausgabe** statt auf die
**Vorlagen** ansetzt, schreibt 636 korrekte geografische Sätze kaputt. Die Ratsche prüft
deshalb ausdrücklich die Vorlagen, und ihr Kommentar sagt, warum.

---

## 2. Dieselbe Lageklausel zweimal auf einer Seite

**Der Befund.** Die Monats-FAQ aller drei Korpora endet ihre Kälteantwort auf „… which lies
`<setting>`". Sobald der Absatz oben auf derselben Seite dasselbe `setting` trägt — und das
tut er seit v1.41.11/12/13 —, steht die Klausel zweimal. Gemessen:

| | Zeilen | davon mit `setting` in einer FAQ-Antwort |
|---|---:|---:|
| US | 1.944 | **1.900** |
| GB | 476 | **95** |
| AU | 157 | **70** |
| **Summe** | | **2.065 Hauptseiten** |

**Behoben** mit einem Schalter `settingShown` in `lib/seo/city-faq-opts.ts` — einmal, nicht
dreimal, weil die drei Korpora dieselbe Seite bedienen.

**Nicht ersatzlos gestrichen, und das ist der Grund für den Schalter:** auf den
**Variantenseiten** (`/tomorrow`, `/weekend`, `/14-days`, `/hourly`) wird das Portrait bewusst
nicht gezeichnet, und dort ist die FAQ-Antwort der einzige Träger der Lage. Der Schalter greift
darum nur, wenn der Faktenabsatz auf dieser Seite wirklich steht — **nicht** auf einer Variante
und **nicht**, wenn ein handgeschriebenes Portrait den Absatz verdrängt hat.

Dafür wandern drei Aufrufe in `CityWeather.tsx` nach oben: die Monats-FAQ steht dort weit vor
der Portrait-Kette, und beide Stellen brauchen denselben Wert. Jedes der drei ist ein Ländertor
auf eine Tabelle im Speicher — kein zusätzlicher API- oder DB-Aufruf; `cityDescOverride` wurde
unten ohnehin schon gerufen und wird jetzt einmal statt zweimal ausgewertet.

Gelesen, nicht nur gezählt — beide Fassungen:

> **Hauptseite** (Absatz steht): „February and December — the lowest average overnight minimum
> of the year comes in those months in Leeds, West Yorkshire."
>
> **Variantenseite** (kein Absatz): „… in Leeds, West Yorkshire, which lies where the Aire
> leaves the Pennine foothills for the Vale of York."

---

## 3. Ein Wächter war seit v1.41.11 rot

`de-city-copy.test.ts` → „ist in Route und Seite hinter das handgeschriebene Porträt gehängt,
nicht davor" verlangte `cityDescOverride(…) ?? deCityProfile(` **unmittelbar
hintereinander**. Nachgemessen über `git show` statt vermutet:

| Commit | Muster in `CityWeather.tsx` gefunden? |
|---|---|
| `1631966a` (v1.41.10) | **ja** — grün |
| `03aaabff` (v1.41.11) | **nein** — rot |
| `6dcfb67e` (v1.41.14) | **nein** — rot |

v1.41.11 schob `usCityCopy("weather", …)` zwischen die beiden Glieder, v1.41.12/13 dann GB und
AU. **Die Rangfolge selbst war und ist korrekt** — nur ihr Wächter sah sie nicht mehr, und drei
Commits sind in diesem Zustand ausgeliefert worden. Das ist ein Befund über die Arbeitsweise,
nicht über den Code.

Behoben, indem der Wächter die **Sache** prüft statt der Benachbartheit: das handgeschriebene
Portrait steht in der Kette **vor** `deCityProfile`, egal was dazwischen liegt (Ländertore für
US, GB und AU, die auf einer deutschen Seite ohnehin `undefined` liefern). Zwei Formen sind
zulässig — der direkte Aufruf, wie in der `(intl)`-Route, und die vorberechnete Konstante, wie
sie Abschnitt 2 braucht.

Nebenbei geprüft und in Ordnung: die `(intl)`-Route führt eine **eigene** Portrait-Kette ohne
die drei englischen Ebenen. Das ist richtig, nicht vergessen — `isSeoLang("en")` ist `false`,
die Route antwortet für Englisch mit 404. `TRANSLATION_LANGS` zählt 33 Sprachen, mit Englisch
als `x-default` also die 34 des Auftrags.

### 3.1 Vier Wächter waren auf eine Schreibweise festgenagelt

Sie meldeten die neue Verdrahtung als **fehlende**: die Importklammer von `gbCityFaq`, die
Aufrufform von `gbCityFaq`, der Teilstring von `auCityFaq`, und die Benachbartheit oben. Alle
vier prüfen jetzt die Sache — darunter, dass `settingShown` übergeben wird, also die **stärkere**
Aussage, nicht die schwächere.

---

## 3.2 Ein vierter Befund, den erst der Volllauf auf dem neuen Stand zeigte

`decimal-separator.guard.test.ts` ist **rot auf `main`** — und das ist keine
Zeitüberschreitung, sondern eine Zusicherung:

```
lib/seo/en-city-districts.ts:2083
  : `${name} lies about ${s.km.toFixed(s.km < 10 ? 1 : 0)} km ${s.dir} of the centre of ${s.city}.`
```

Die Hausregel: ein interpolierter `toFixed`-Wert darf nicht vor einer Einheit stehen, weil das
Dezimaltrennzeichen dann nicht lokalisiert — dafür gibt es `fmtNum`. `en-city-districts.ts` kam
mit v1.41.14 herein und hat die Ratsche beim ersten Volllauf danach ausgelöst. Damit haben
**zwei der drei Commits dieses Tages je einen Wächter rot hinterlassen** (der andere ist der
Rangfolgewächter aus Abschnitt 3).

**Nicht per Ausnahme gelöst, obwohl die Ausnahme naheliegt.** Die Schicht ist englisch
verriegelt (`if (lang !== "en") return undefined;`), der Punkt ist dort also richtig — genau
die Begründung, mit der `AUSSER_PFAD` schon `app/api/` freistellt. Aber eine Ausnahme für eine
Zahl vor einer Einheit ist teurer als der richtige Aufruf, und der Aufruf kostet hier eine
Zeile. Jetzt `fmtNum(s.km, "en", { minimumFractionDigits: dp, maximumFractionDigits: dp })`.

**Beide Stellenzahlen gesetzt, und das ist der Punkt, an dem man es falsch machen kann:**
`toFixed(1)` füllt auf („5.0 km"), `maximumFractionDigits: 1` allein würde kürzen („5 km").
Gegengeprüft über den ganzen Korpus: **3.125 von 3.125 Werten liefern dieselbe Zeichenkette
wie vorher, 0 Unterschiede.** Die Änderung ist verhaltensgleich.

Nachgemessen nach dem Rebase auf v1.41.15, das denselben Korpus von 1.994 auf 3.125 Einträge
erweitert hat — die erste Messung über 1.994 Werte wäre sonst eine Aussage über einen Stand
gewesen, den es nicht mehr gibt.

---

## 4. Tests

| Prüfung | Ergebnis |
|---|---|
| `tsc --noEmit` | grün |
| ESLint (berührte Dateien) | grün |
| `us-city-copy` · `gb-city-copy` · `au-city-copy` · `de-city-copy` | grün |
| `city-intro-direction.guard` (neuer Block) · `en-city-districts` · `lib/ads` | grün |
| zusammen | **263 Tests, 10 Dateien** |

### 4.1 Mutationstest

Ein Wächter darf nicht grün sein, weil er die Stelle nicht findet. Vier Mutationen, jede
einzeln eingespielt und sofort zurückgenommen:

| Mutation | Erwartung | Ergebnis |
|---|---|---|
| `settingShown` aus dem `gbCityFaq`-Aufruf entfernen | rot | **rot** |
| `settingShown` aus dem `auCityFaq`-Aufruf entfernen | rot | **rot** |
| `deCityProfile` vor das Portrait in der Kette ziehen | rot | **rot** |
| „below" in eine `weather`-Vorlage zurücksetzen | rot | **rot** |
| Kontrolllauf unverändert | grün | **grün** |

### 4.2 Was der Volllauf meldet, und warum es kein Befund ist

Die Vollläufe dieses Tages melden ein bis drei rote **Dateien**, und dort steht jedes Mal
`Test timed out in 20000ms` bzw. ein überschrittenes 30-Sekunden-Budget — keine einzige
fehlgeschlagene Zusicherung. Betroffen waren `components/seo/view-render-budget.test.tsx` und
`lib/seo/ru-city-copy.test.ts`.

Vier Gründe, das als Lastartefakt zu lesen, in dieser Reihenfolge geprüft:

1. Es sind **Zeitüberschreitungen**, keine Zusicherungen. Ein Wächter, der eine Aussage
   widerlegt, sagt was er gemessen hat; diese sagen, dass sie nicht fertig wurden.
2. **Der Diff berührt keine der Dateien** und keinen ihrer Gegenstände.
3. **Beide bestehen, allein gelaufen**: 57 Tests, grün.
4. Die Menge der roten Dateien **wechselte** über drei Vollläufe (einmal `flag-bundle`,
   `typography.guard`, `fi-city-copy.guard`, danach nie wieder). Ein Codefehler wechselt
   nicht; eine Last-Flankigkeit tut genau das.

Dasselbe ist in diesem Haus schon dokumentiert: eine strukturelle Sonde mit 405 Dateien und
12 Sekunden Laufzeit gegen einen vitest-Deckel von 20 Sekunden. **Grün allein heißt Laufzeit,
nicht Befund — und rot allein heißt hier Laufzeit, nicht Fehler.** Auseinanderhalten kann man
beides nur, indem man die Dateien einzeln laufen lässt.

---

## 5. Offene Punkte

* **Richtungsangaben auf den Nebenansichten.** Vier Vorlagen (`us-city-copy[15]`,
  `us-city-copy[25]`, `gb-city-copy[15]`, `gb-city-copy[21]` — `climate`, `history`,
  `longrange`) zeigen mit „below" auf eine Tabelle. Ob das stimmt, hängt daran, wo
  `ViewProse` den Absatz im jeweiligen Bauteil setzt; für zwanzig Ansichten mal drei Korpora
  ist das **nicht gemessen**. Die Ratsche deckt diese Fläche bewusst nicht ab. Nächster
  Schritt: je Ansicht die tatsächliche Reihenfolge von Absatz und Datenblock im gerenderten
  HTML messen, dann nur die falschen umschreiben — und die Ratsche danach um genau die
  geprüfte Fläche erweitern.
* **Das Anzeigen-Tor.** `cityAdsAllowed` gibt bei `hasOwnProfile === true` sofort `true`
  zurück. Die Orte, die seit v1.41.11/12/13 ihren Absatz tragen, passieren es nun — und das
  ist die Regel wie entworfen, denn sie besitzen den geprüften Absatz tatsächlich und er wurde
  nur nicht gezeichnet. **Zu streng war das Tor dabei nicht für alle**, sondern nur für den
  Teil, der wirklich einen größeren Nachbarn unter 10 km hat; **wie groß dieser Teil ist,
  hängt an der Ortsdatenbank und ist nicht gemessen.** Der Kommentarkopf von
  `lib/ads/doorway-gate.ts` sagt das jetzt und zählt die Kette vollständig auf — er war seit
  mehreren Kampagnen unvollständig (us, gb, au, ru, tr, nafrica, en-city-districts fehlten).
* **Teil 3 bis 15 des Auftrags** bleiben offen: Bezirke und Stadtteile über die
  `en-city-districts`-Schicht hinaus, die 125 URL-Kollisionsgruppen (dort liegt das größte
  Migrationsrisiko — zur Freigabe vorlegen), die Wetteransichten jenseits der Hauptseite, die
  34 Sprachen, und die Indexierungsstrategie. Keine Massen-`noindex`-Entscheidung, kein
  Redirect, keine Sitemap-Änderung.

**AdSense-Einstufung: NEEDS REVIEW.** Nicht READY — die drei Befunde hier sind behoben, aber
die Teile 3 bis 7 des Auftrags sind nicht abgearbeitet und die URL-Kollisionen nicht einmal
neu gemessen. Eine erneute Prüfung auf diesem Stand zu beantragen, ist nicht zu empfehlen;
garantieren kann eine Genehmigung ohnehin niemand.

**Deployment: nein.**
