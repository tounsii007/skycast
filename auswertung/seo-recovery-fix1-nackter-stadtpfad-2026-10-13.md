# Behebung 1: Ein nackter Stadtpfad ist nie kanonisch — also nie indexierbar

Stand: 13.10.2026 · **nicht ausgeliefert** (geht mit dem nächsten Deployment live) · Befund aus
[seo-recovery-p5-prueferblick-2026-10-12.md](seo-recovery-p5-prueferblick-2026-10-12.md) § 3

---

## 1. Der Befund, und die Korrektur meiner eigenen Schlussfolgerung

Gemessen am 12.10. an der Produktion: `/weather/<land>` ist keine Länderseite, sondern löst den
Slug als **Ortsnamen** auf. Sechzehn getestet, sechzehn trafen einen fremden Weiler, **fünf
davon indexierbar**:

```
/weather/germany  → „Weather in Germany, United States"   canonical /weather/united-states/germany
/weather/brazil   → „Weather in Brazil, United States"    canonical /weather/united-states/brazil   INDEX
/weather/mexico   → „Weather in Mexico, Philippines"      canonical /weather/philippines/mexico     INDEX
/weather/peru · /weather/chile · /weather/egypt                                                     INDEX
```

Ich hatte daraus einen **301 auf `/country/<slug>`** vorgeschlagen. Das war falsch, und die
Begründung stand die ganze Zeit im Code — `lib/seo/country-canonical`:

> „Ein MULTI-Pfad braucht das Ortssegment am Ende. **`/weather/turkey` mit nichts dahinter ist
> echt ambig** — `resolveCityPath` nimmt den bevölkerungsreichsten Ort dieses Namens, und das kann
> Turkey, North Carolina sein — und einen ambigen Pfad lässt man in Ruhe."

Der Pfad ist dort **bewusst** ausgenommen. Ein 301 auf die Länderseite nähme eine **legitime
Ortsseite** weg: Germany in Pennsylvania ist ein echter Ort mit echtem Wetter, und seine Seite
existiert zu Recht.

**Falsch war nicht die Route, sondern ihr Indexsignal.** Elf der sechzehn antworteten korrekt
`noindex, follow`; fünf antworteten `index`, weil die Entscheidung allein an der Einwohnerzahl
hing und diese fünf Orte den Boden überschreiten. Eine indexierbare Seite, deren Canonical
woanders zeigt, ist ein gemischtes Signal und ein verschwendeter Crawl-Platz.

---

## 2. Die Regel, und warum sie beweisbar sicher ist

> Ein Stadtpfad mit **einem** Segment ist nie kanonisch — also nie indexierbar.

**Kein kanonischer Stadtpfad hat ein Segment.** Gemessen am 11.10. über die Live-Sitemap:
**24.861 von 24.861** Stadt-Adressen sind zweistufig. Die Regel kann also keine Adresse treffen,
die beworben wird — sie trifft genau die Aliasse, die niemand bewirbt.

`follow` bleibt: die Seite rendert echte Links auf echte Orte, und die soll der Crawler
weiterverfolgen. Ein `nofollow` wäre eine Sackgasse in einem sonst verbundenen Graphen.

Und sie wirkt auch auf den Variantenfall: `parse()` trennt die Variante ab, also zerfällt
`/weather/berlin/tomorrow` zu einem Ortssegment und fällt mit.

---

## 3. Die Regel steht an EINER Stelle

`bareCityPathRobots` in `lib/seo/robots.ts`, gefragt an **allen fünf** Stellen, die ein `robots`
für eine Stadtseite setzen — drei im englischen Baum (Variante, Stadt, Rückfall), zwei im
intl-Baum.

Das ist die unmittelbare Lehre von gestern: eine Regel, die je Aufrufstelle zu setzen ist, wird
bei der nächsten vergessen — die Tautologie-Prüfung fehlte so in fünf Ländern. Der Wächter
**zählt** deshalb die Stellen und wird rot, wenn eine sechste ohne die Regel dazukommt.

---

## 4. Der Wächter

`bare-city-path.guard.test.ts`, 4 Zusicherungen: die Regel selbst, `follow` statt `nofollow`, die
Verdrahtung an allen fünf Stellen **am Namen** (nicht an der Zeile), und dass jede Stelle die
**Ortssegmente** übergibt und nicht den rohen Slug — sonst ginge der Variantenfall still durch.

**Mutationsgeprüft, vier Mutationen, alle vier gefangen:**

| Mutation | gefangen von |
|---|---|
| Regel an einer der fünf Stellen entfernt | „wird an JEDER robots-Stelle gefragt" |
| Regel auf null Segmente gedreht | 2 Tests |
| `nofollow` statt `follow` | 2 Tests |
| roher Slug statt Ortssegmente übergeben | „bekommt die ORTSSEGMENTE" |

`tsc` und ESLint sauber; die Robots- und Canonical-Familie (7 Dateien, 137 Zusicherungen) grün.

---

## 5. Was damit NICHT behoben ist

**`/weather/egypt` → „Goodyear, United States"** bleibt offen. Das ist keine Namensgleichheit,
sondern eine Fehlauflösung — „egypt" ist keine Schreibvariante von Goodyear. Vermutlich ein
Eintrag in `place_aliases`. Die Seite ist jetzt `noindex`, der Schaden also begrenzt, aber ein
Besucher, der `/weather/egypt` tippt, landet weiterhin in Arizona. Eigene Iteration, und sie
braucht einen Blick in die Aliastabelle.
