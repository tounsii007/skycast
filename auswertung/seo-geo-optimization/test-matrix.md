# Testmatrix und quantitative Baseline

## Laufende Validierung

| Bereich | Umgebung | Ergebnis und Grenze |
|---|---|---|
| Öffentliche HTTP-Proben | Node, außerhalb der Produktionsinfrastruktur | 111 Requests, 103 unterschiedliche URLs, zwei abgebrochene Bodies. Keine 429/5xx in diesen beiden Läufen. Das sind Einzelmessungen. |
| 30 Kontrollen | Rumänisches Stadt-Template in Griechenland und Ungarn | 30 × HTTP 200, 22 × noindex. Sechs Kontrollseiten zusätzlich mit erweiterter HTML-Extraktion. |
| Detailrouten | Elf zusätzliche, sequenzielle Produktionsabrufe | 11 × HTTP 200. Zehn veröffentlichte Sitemap-Ziele aus unterschiedlichen Routen, davon neun mit noindex. Das eingebettete Widget lieferte das erwartete noindex per Header und gehört nicht zur Sitemap. |
| No-JavaScript-Replay | Chromium/Edge 159, zwei echte Response-Bodies | Die beiden zitierten Seiten haben keine sichtbare H1. Direkte Chromium-Abfrage im ersten Lauf mit zweimal Connection Reset. |
| Browser-Sprachen und Responsive | Lokale Fixture, Chromium/Edge 159 | Deutsch, Arabisch, Griechisch, Ukrainisch und Japanisch jeweils mit H1. 13 Breiten zwischen 320 und 3840 px und zwei Querformate, deutscher Berlin-Pfad ohne Seitenüberlauf. Vier Locale-Routen mit simuliertem Dark Mode und Reduced Motion. Der erste deutsche Aufruf lief in einen Timeout und die Wiederholung war erfolgreich. |
| Automatische Accessibility | Axe, deutsches Berlin, 390 px, lokale Fixture | 34 bestandene Regeln, keine Verletzungen, zwei unvollständige Regeln zur manuellen Kontrolle. |
| SEO Playwright | Lokale Fixture, Chromium/Edge | 4 bestanden. Robots, Sitemap-Alias, PWA-Manifest und Roh-HTML mit Meta, Canonical, H1 und parsebarem JSON-LD. |
| TypeScript und ESLint | Lokale Installation | Typecheck sowie gezielter ESLint-Lauf erfolgreich. Die Reproduktion verwendet die installierte Version. |
| Vitest vor Änderungen | Sieben einschlägige Dateien | 367 bestanden, 0 fehlgeschlagen. Keine vollständige Checkout-Baseline vor allen Änderungen. |
| Vitest gezielt | Nach Wettertext, Sitemap, llms.txt und Widget | 433 bestanden in 12 Dateien. Anschließend 5 Robots- und 41 Widget-/Zeitzonen-Prüfungen bestanden. Diese Läufe enthalten Überlappungen mit der Gesamtsuite. |
| Vitest gesamt, erster Lauf | Arbeitsbaum einschließlich Änderungen | 9.921 bestanden, 1 fehlschlagen, 6 übersprungen in 732 Dateien. Der ISR-Guard erfasste den ausschließlich von API-Handlern verwendeten Foto-Proxy. Der Pfad wurde eng zur vorhandenen Datei-Ausnahmeliste hinzugefügt. |
| Vitest gesamt, Wiederholung | Arbeitsbaum einschließlich Korrektur | 9.925 bestanden, 0 fehlgeschlagen und 6 übersprungen in insgesamt 733 Dateien. |
| Isolierter Next.js-Build | Produktionsmodus, lokale Fixture-Einstellungen, reduzierte Detail-Vorrenderung | Exit 0. Next erzeugte 1.100 statische Ausgaben. Nachprüfung fand 1.018 vollständige HTML-Dokumente und 2.032 parsebare JSON-LD-Blöcke. Der Build warnte einmal über metadataBase. Die ausgewertete Ausgabe enthielt keine Social-Image-Metadaten mit der Standard-Fallback-Origin localhost:3000 und keine doppelten Canonical-Links. |
| Skriptprüfungen | Python 3.14.4 | 5 XML-Validator-, 4 GEO-Import- und 3 Score-Tests plus 13 bestehende Sitemap-Watch- und 2 Edge-Health-Tests erfolgreich. |
| Datenbank und API | Java/PostgreSQL/Docker | Kein integrierter Lauf. Maven war nicht auf dem Pfad, Standard-Java meldete 21 und Docker hatte keinen erreichbaren Daemon. DB-/JDK-25-Fixturnachweise fehlen für diese Sitzung. |
| Sicherheit | Code-Review und bestehende Tests | Robots-/Header-, JSON-LD-, Widget-URL- und Autorisierungsprüfungen aus dem lokalen Bestand. Keine Zugriffstests gegen private Produktionsendpunkte. |
| Weitere Browser und Geräte | Firefox, WebKit, physische Geräte | Nicht getestet. Playwright-Browserbinaries fehlten. Installierter Edge war verfügbar. |
| HTML-Abschlussbericht | Lokaler Chromium/Edge, ohne externe Ressourcen | Hell und Dunkel bei 320 und 1280 px, ohne Seitenüberlauf oder automatisierten Axe-Befund. Lokale Links und Bildpfad wurden auf Existenz geprüft. |

## Vorher und nachher

| Metrik | Vorher | Nachher | Einordnung |
|---|---|---|---|
| Öffentliche Antwortheader-Zeit | p50 1.123 ms, p75 2.889 ms aus 97 erfolgreichen HTML-Antworten | N/A | Gemischte Pfade und Cache-Zustände. Die Messung gilt für den Audit-Client. |
| Dekodierte HTML-Größe | p50 224.300 Bytes, p75 415.731 Bytes, n=97 | N/A | Einschließlich Scripts und RSC; keine komprimierten Netzwerkbytes. |
| LCP, INP, CLS und JS-Bundle | N/A | N/A | Keine aktuellen Felddaten und kein gepaarter Laborlauf. Die Dev-Fixture-Timings dienen der Prüfung, nicht dem Vergleich mit Produktion. |
| HTTP 429 und 5xx | 0/111 je Statusklasse im öffentlichen Sample | N/A | Keine Ableitung der produktiven Rate. |
| Cache-Hit-Rate, API-Requests, Datenalter | N/A | N/A | Laufzeitlogs und vergleichbare User Journeys fehlen. |
| Canonical und Hreflang | Beide Zitierseiten selbstkanonisch, beide ohne Alternates. Fünf Ortsaliasse mit anderer Canonical. | Kein produktiver Nachtest | Dashboard verweist lokal direkt auf /sitemap.xml. |
| Widget bei bekanntem Ort und fehlender Prognose | HTTP 404 und 300 s Cache laut vorherigem Handler | HTTP 503, Retry-After 60, no-store im Test | Route mit kontrolliertem Provider-Ausfall, Produktionsauswirkung offen. |
| Wetterzusammenfassung | „Wenig Niederschlag“ bei fehlender oder als 0 gelieferter Niederschlagswahrscheinlichkeit | Belegter Temperaturbereich ohne unbegründete Niederschlagsbeschreibung | Alle 34 Sprachvarianten in Unit-Tests geprüft. |
| XML-Spiegel | Zieldokument-Stichprobe vorhanden | Alle 63 Kinddateien plus Index strukturell validiert | 131.232 primäre loc-Einträge ohne Duplikate. Zielstatus per HTTP bleibt eine Stichprobe. |

Lokal sind weitere Tests für saisonales Wetter, extreme Temperaturen, Stale Cache, DST und Provider-Fallback vorhanden. Belege liegen in der Vitest-Ausgabe. Für vollständige Ende-zu-Ende-Konsistenz brauchen diese Szenarien eine Testdatenbank, isolierte Providerantworten und eine vorab definierte Fallliste nach Routentyp und Locale.

Der SEO- und Responsive-Browserlauf verwendet die vorhandene lokale Fixture-Vorschau. Die Produktionsversion kann bei identischen URLs andere Wetterwerte, Cachezustände und Indexsignale liefern. Alle Bildschirminhalte der lokalen Vorschau sind Testmaterial.

Der Build lief isoliert mit Next.js 16.5.0, Webpack, zwei Workern, deaktiviertem Webpack-Dateicache und SKIP_DETAIL_PRERENDER=1. Er verwendete den lokalen Vorschau-Datenendpunkt und beschränkte Node-fetch auf Loopback. [Build-Log](tests/build.log) · [HTML-Validierung](tests/build-html.json)

## Kritischer Kandidat 1.41.91

Kandidatenprüfungen, historische Läufe auf dem Root-Arbeitsbaum, öffentlich beobachtete Zustände und blockierte Integrationen sind im aktuellen Ergebnisprotokoll ausgewiesen. Lokale Vorher-Nachher-Werte wurden im gleichen Fixture-Aufbau gemessen. Sie ersetzen keine Feldmessung in Produktion. [Aktuelle Regressionen](regression-test-results.json) · [Laufzeitmessung](performance-before-after.json)
