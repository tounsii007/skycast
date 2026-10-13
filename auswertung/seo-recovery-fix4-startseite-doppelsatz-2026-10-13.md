# Fix-Iteration 4 — der Einleitungssatz der Startseite stand zweimal

**13.10.2026 · v1.41.39 · `components/home/HomeBody.tsx`**

Gefunden im **lokalen Chrome** am ausgelieferten Stand (v1.41.36), nicht im Code: auf `/de` kam
derselbe Satz in vier Absätzen vor. Zwei Paare, jedes aus einer `sr-only`-Kopfzeile und einem
sichtbaren Absatz; das zweite Paar lag unsichtbar am Dokumentende (React-Streaming).

Am rohen HTML von `/` nachgezählt, nach Herkunft getrennt:

    gesamt 16 · in <script> 11 (RSC-Nutzlast) · in <meta> 3 · in echten <p> 2

**Von den sechzehn zählen zwei.** Die elf sind die RSC-Nutzlast, die den Text ohnehin mitführt.
Und die drei `<meta>`-Treffer sind — nachgesehen — **kein Duplikat**: `home.metaDesc` ist ein
eigener Satz, der mit `home.intro` nur die Wortgruppe „over a million places" teilt, auf die mein
Suchmuster ansprang. Das korrigiert meine erste Lesart der Zahl.

Die zwei echten: `HomeBody` setzte `home.intro` unsichtbar in seine `sr-only`-Kopfzeile, und
`HomeExplore` setzt denselben Satz sichtbar. Wortgleich, auf derselben Seite.

## Die Änderung

Die `sr-only`-Kopie ist weg, die H1 bleibt (die Übersicht hat keine sichtbare). Für
Vorleseprogramme geht nichts verloren: der Satz steht weiter auf der Seite, nur im Dokumentfluss
statt zusätzlich versteckt. Danach gibt es **genau eine** Zeichenstelle.

Wächter `home-intro-once.guard.test.ts`, zwei Zusicherungen, drei Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Kopie kehrt in die `sr-only`-Kopfzeile zurück | fällt (beide Tests) |
| H1 entfernt | fällt |
| `HomeExplore` zeichnet den Satz nicht mehr | fällt |

Der Test zählt Zeichenstellen, nicht gezeichnetes HTML — die Startseite ist ein Klient-Brett
hinter `DashboardGate` und lässt sich im Test nicht als Ganzes zeichnen. Die Gegenprobe am echten
Dokument steht im Testkopf als eine `curl`-Zeile.

## Was die Startseite NICHT braucht

Ich war dabei, ihr neuen Text zu schreiben („woher die Daten kommen"), und habe es gelassen,
nachdem ich nachgesehen habe: **`/about` trägt das alles schon** — 7.007 Zeichen mit „What powers
the forecasts", „How often it updates", „How the models are combined", „Where the data comes from",
„Where the forecast is weak". Die Startseite **verlinkt sie auch** („About & data sources", ein
Verweis im Fuß, ebenso `/privacy`, `/imprint`, `/contact`).

Denselben Stoff auf der Startseite zu wiederholen wäre genau der Fehler, den diese Iteration
behebt. Dass die Startseite eine Übersicht und kein Artikel ist, ist für eine Wetterseite in
Ordnung; ihr Defekt war der doppelte Satz, und der ist weg.
