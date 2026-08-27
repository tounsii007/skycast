# Search-Console-Validierung — was geprüft werden darf und was nie

Stand 27.08.2026, Property `sc-domain:weathervio.com`. Diese Datei beantwortet **eine** Frage:
Wenn in „Seitenindexierung" eine Kategorie mit Seiten drinsteht — darf ich auf
„FEHLERBEHEBUNG ÜBERPRÜFEN" drücken?

Am 27.08.2026 standen **6 von 8** Kategorien auf „Fehlgeschlagen". Das liest sich wie ein Alarm,
ist aber zur Hälfte ein Messfehler: drei dieser Kategorien können per Definition nie bestehen.

## Die Tabelle

| Kategorie | Seiten (27.08.) | Validieren? |
|---|---|---|
| Durch „noindex"-Tag ausgeschlossen | 21.352 | **NIE.** Der Zustand ist gewollt (Thin-Gating, `robots.ts`). Die Validierung prüft, ob er WEG ist — sie scheitert also für immer. |
| Alternative Seite mit richtigem kanonischen Tag | 30 | **NIE.** Ein korrekt kanonisierter Zwilling ist kein Fehler. |
| Seite mit Weiterleitung | 4 | **NIE.** Eine 301 ist die Absicht, nicht der Defekt. |
| Duplikat – Google wählte eine andere Seite | 1 | **NIE.** Googles Wahl ist kein behebbarer Zustand; wenn die falsche Seite gewinnt, ist der Canonical zu reparieren, nicht zu validieren. |
| Gefunden – zurzeit nicht indexiert | 743.425 | **NIE.** Das ist reines Crawl-Budget, kein Fehler. Am 27.08. lief hier trotzdem eine Validierung („Gestartet") — sie kann nichts feststellen und bindet Crawl-Budget, das den echten Seiten fehlt. Der Hebel ist Antwortzeit (Ø 838 ms) und Seitenwert, nicht dieser Knopf. |
| Serverfehler (5xx) | 363 | **Erst fixen, dann validieren.** |
| Nicht gefunden (404) | 143 | **Erst fixen, dann validieren.** |
| Gecrawlt – zurzeit nicht indexiert | 779 | **Erst Inhalt verbessern.** Validierung hilft nicht gegen dünnen Inhalt; die Zahl fällt von selbst (von ~7.500 im August auf 779). |

Faustregel: validieren darf man nur, was die **Website** verursacht hat und was jetzt **anders
antwortet** als beim Crawl. Alles, was Google selbst entschieden hat, und alles, was so gewollt
ist, bleibt unangetastet.

## Nach dem nächsten Deploy — in dieser Reihenfolge

Die Fixes v1.23.44–48 sind gebaut, aber die Validierung darf erst starten, wenn sie **live** sind
(eine Validierung gegen den alten Stand scheitert und blockiert den nächsten Versuch).

1. **Live nachmessen**, jede Zeile einzeln:

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" -A Googlebot https://weathervio.com/ru/weather-compare/-vs-cyprus_limassol   # erwartet 404, war 500
   curl -s -o /dev/null -w "%{http_code}\n" -A Googlebot https://weathervio.com/climate/brondbyvester-2                  # erwartet 200, war 404
   curl -s -o /dev/null -w "%{http_code}\n" -A Googlebot https://weathervio.com/en/event-weather                         # erwartet 301
   curl -s -A Googlebot https://weathervio.com/weather/netherlands/amsterdam | grep -c 'noindex'                         # erwartet 0, war 1
   curl -s -A Googlebot https://weathervio.com/zh/forecast-confidence/china/zhuzhou | grep -o '"description":"[^"]*"'     # erwartet >= 50 Zeichen
   ```

   Achtung: die ISR-Schicht hält alte Renders bis zu 30 Minuten (`revalidate = 1800`), und ein
   Query-Parameter bustet den Cache NICHT — `x-nextjs-cache: HIT` heißt: das ist noch der alte
   Stand. Erst messen, wenn der Header `MISS` zeigt oder die Zeit abgelaufen ist.

2. **Dann** in GSC validieren, und nur diese beiden: „Serverfehler (5xx)" und „Nicht gefunden (404)".

3. Die noindex-Zahl (21.352) beobachten, nicht validieren. Sie sollte durch v1.23.48 **fallen** —
   jede Pool-Stub-Seite eines Store-Ortes war eine davon.

4. `/en/`-Zwillinge: keine Validierung. Der 301 führt sie von selbst aus dem Index; in „Seite mit
   Weiterleitung" werden sie kurzzeitig auftauchen, und das ist der korrekte Endzustand.

## Berichte, die keine Aussage tragen

- **Core Web Vitals**: „Nicht genügend Nutzungsdaten" — CrUX braucht mehr Besucher. Bis dahin ist
  nur das PageSpeed-Labor messbar.
- **Links**: stand am 27.08. auf „Daten werden verarbeitet" (zweimal im Abstand einer Stunde
  geprüft). Bei einer Property, die es seit dem 07.08. gibt, ist das normal.
- **Darstellung in der Suche**: „Keine Daten" — trotz 2.050 gültiger Navigationspfade, 781
  Datensätze und 27 Ereignisse. Das ist kein Fehler im Markup, sondern die Aussage, dass Google
  daraus (noch) keine Rich Results ausspielt.

## Messfallen, die schon Zeit gekostet haben

- **Beispiel-Listen sind gedeckelt** (1.000 Zeilen) und nach letztem Crawl sortiert — sie sind
  eine Stichprobe, keine Vollerhebung.
- **Nach einem SPA-Klick liefert die Seite oft noch die ALTE Ansicht.** Ändert ein Klick die URL,
  frisch auf diese URL navigieren. Die Drilldowns sind direkt konstruierbar:
  `…/index/drilldown?resource_id=…&item_key=<base64([08,03,18,N,20,02])>` mit N = 8 noindex,
  11 Weiterleitung, 13 404, 16 Duplikat, 19 5xx, 22 gefunden-n.i., 23 gecrawlt-n.i.,
  24 Alt-Canonical; `…&pages=ALL_URLS` listet die indexierten Seiten.
  Die Leistung filtert man per `?breakdown=query|page|country|device|date|sap` und
  `&search_type=image|news`.
- **Nicht durch „erkannte Seiten" teilen.** Das ist Googles Entdeckungs-Zähler, nicht die Größe
  der Sitemap (am 27.08.: 489.670 erkannt gegen real 314 Chunks × 4.000 ≈ 1,25 Mio.).
