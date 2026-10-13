# Fix-Iteration 6 — 96 Sackgassen bekommen einen Ausweg

**13.10.2026 · v1.41.40 · `lib/seo/country-slug-hint.ts`, `NotFoundView`, beide Wetterbäume**

## Der Befund

Aus Iteration 5, über alle 248 Länder-Slugs gezählt:

    /weather/<land>, Soft-404 (HTTP 200 + „location not found")    96
    auf einen Ort aufgeloest                                      152
    echte Nicht-200                                                 0

`/weather/<ein-segment>` löst den Abschnitt als **Ortsnamen** auf, nicht als Land. Für 96 Länder
gibt es keinen Ort dieses Namens, also „location not found".

**Für den Index ist das harmlos** — `notFound()` unterhalb von `loading.tsx` streamt 200 und Next
legt `noindex` dazu (an `/weather/bangladesh` live gegengeprüft), und seit v1.41.37 ist jeder
einsegmentige Stadtpfad ohnehin noindex. **Für einen Menschen ist es eine Sackgasse**: wer
`weathervio.com/weather/nigeria` tippt, bekommt eine 404-Seite, obwohl `/country/nigeria` genau
das zeigt, was er wollte.

## Die Änderung

`countrySlugHint(citySegs)` beantwortet eine Frage: war das **eine** Segment, das nichts getroffen
hat, der Slug eines Landes? Dann bekommt die Nicht-gefunden-Seite den Verweis auf `/country/<slug>`
als **ersten** Weiterweg, mit dem Landesnamen als Beschriftung — ein Eigenname, der in keiner der
34 Sprachen übersetzt werden muss.

**Keine Umleitung.** `/weather/<x>` bleibt ein mehrdeutiger Pfad, und die Entscheidung, einen
mehrdeutigen Pfad in Ruhe zu lassen, steht begründet in `country-canonical.ts`. Auch der Status
bleibt, wie er ist.

Bei **zwei oder mehr** Segmenten schweigt die Regel: `/weather/germany/xyz` ist ein verunglückter
*Ort* in Deutschland, und dort aufs Land zu verweisen würde die Suche nach dem Ort verdecken.

Verdrahtet in **beiden** Routenbäumen — eine Regel, die je Aufrufstelle zu setzen ist, wird bei
der zweiten vergessen.

## Gemessen und bewacht

`country-slug-hint.guard.test.ts`, sechs Zusicherungen, darunter alle 248 Länder gegen ihren
eigenen Namen. Vier Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Segmentprüfung weg (greift auch bei zwei Segmenten) | fällt |
| Name wird aus dem Slug gebildet statt gelesen | fällt (2 Tests) |
| `(en)` fragt die Regel nicht mehr | fällt (2 Tests) |
| `(en)` übergibt den rohen Slug statt der Ortssegmente | fällt |

Dazu `NotFoundView.countryHint.test.tsx`: der Verweis wird wirklich gezeichnet, steht an erster
Stelle, und **ohne** Hinweis bleibt die Seite bei ihren vier Ausgängen.

## Was ich NICHT prüfen konnte, und warum

Den gezeichneten Pfad am laufenden Server. Zwei Gründe, beide gemessen:

1. Ein Entwicklungsserver läuft in diesem Worktree **nur mit `--webpack`** — Turbopack bricht mit
   „Symlink `[project]/node_modules` is invalid, it points out of the filesystem root" ab, weil
   der Worktree seine Abhängigkeiten als Symlink nach außen trägt.
2. Mit Webpack läuft er, aber `/weather/nigeria` antwortet **500**: ohne Platzspeicher greift
   `placeStoreOutage()`, und die Route wirft, *bevor* der Nicht-gefunden-Zweig erreicht wird. Der
 	Zweig ist lokal nicht erreichbar.

Darum der Bausteintest für die Zeichnung und der Strukturtest für die Verdrahtung. **Die
Gegenprobe am echten Dokument braucht ein Deployment** und ist eine Zeile:

    curl -s https://weathervio.com/weather/nigeria | grep -c 'href="/country/nigeria"'
