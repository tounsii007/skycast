# Weathervio SEO- und GEO-Audit

Stand 7. Dezember 2026. Die Analyse bezieht sich auf den Arbeitsbaum unter dem Repository-Stamm. Die öffentliche HTTP-Stichprobe meldete in ihrem HTML Release 1.41.87. Der Arbeitsbaum deklariert 1.41.89 und enthält umfangreiche vorhandene Änderungen. Der separate Checkout in local-app/ dient als Vergleich.

| Ergebnis | Datei |
|---|---|
| Offline-Abschlussbericht | [final-report.html](final-report.html) |
| Zusammenfassung, Änderungen und Tests | [final-report.md](final-report.md) |
| Komponenten und Laufzeitgrenzen | [architecture-inventory.md](architecture-inventory.md) |
| Crawl, Indexierung, Wetterdaten, HTML und Accessibility | [technical-audit.md](technical-audit.md) |
| Findings mit Evidenz und Status | [findings.json](findings.json) |
| KI-Stichprobe, Märkte, Messplanung und Produkte | [geo-and-growth.md](geo-and-growth.md) |
| Rollout, Betriebsdaten und Rücknahme | [deployment.md](deployment.md) |
| Testabdeckung und Vorher-Nachher-Matrix | [test-matrix.md](test-matrix.md), [Testresultate](tests/results.json), [Vorher-Nachher-JSON](baseline/before-after.json) |
| Primärquellen | [sources.md](sources.md) |
| Fortsetzung am 8. Dezember | [Forecast-Fallback und Produktionsnachprobe](followup-2026-12-08.md) |
| Lokaler SSR-Pilot für Stadtwetter | [Provider-Diagnose und Wetterkopf ohne JavaScript](weather-ssr-pilot-2026-12-08.md) |

Die Baseline besteht aus [84 HTTP-Abrufen](baseline/public-http.json), [27 vertieften Abrufen](baseline/public-html-followup.json), [aggregierten Messwerten samt Linkgraph](baseline/public-summary.json), [vollständiger XML-Prüfung](baseline/sitemap-structure-full.json), [Sitemap-Downloadprotokoll](baseline/sitemap-mirror-fetch.json), [Abgleich geprüfter Sitemap-Ziele](baseline/sitemap-target-overlap.json), [historischen KI-Messwerten](baseline/geo-baseline.json) und [Produktions-/Datenbankabdeckung](baseline/operations.json). [Erster Browserlauf](tests/browser-results.json) und [Wiederholung mit aufgezeichnetem Produktions-HTML](tests/browser-retest.json) enthalten Einzelbefunde und tatsächliche Testfehler.

## Reproduktion

Die beiden öffentlichen HTTP-Läufe verwenden eine Anfrage gleichzeitig, 1,2 Sekunden Pause und eine feste Client-Kennung. Sie brechen beim ersten HTTP 429 oder nach drei aufeinanderfolgenden 5xx-/Transportfehlern ab.

~~~powershell
node auswertung/seo-geo-optimization/probe-public.mjs
node auswertung/seo-geo-optimization/probe-public.mjs auswertung/seo-geo-optimization/baseline/public-html-followup.json --followup
node auswertung/seo-geo-optimization/probe-public.mjs auswertung/seo-geo-optimization/baseline/public-followup-2026-12-08.json --recheck-findings
node auswertung/seo-geo-optimization/probe-sitemap-mirror.mjs <Spiegelverzeichnis>
python -B web/scripts/validate-sitemap-mirror.py <Spiegelverzeichnis>/sitemap.xml
node auswertung/seo-geo-optimization/probe-public.mjs auswertung/seo-geo-optimization/tests/detail-http.json --detail-mirror=<Spiegelverzeichnis>
node auswertung/seo-geo-optimization/analyze-sample.mjs <Spiegelverzeichnis>
python -B web/scripts/validate-sitemap-mirror.test.py
python -B auswertung/seo-geo-optimization/geo-import.py <normalisierter-export.csv>
python -B auswertung/seo-geo-optimization/geo-import.test.py
python -B auswertung/seo-geo-optimization/opportunity-score.py <normalisierte-seitenwerte.jsonl>
python -B auswertung/seo-geo-optimization/opportunity-score.test.py
~~~

Der Code des HTTP-Audits wurde nach dem ersten Lauf erweitert. Eine erneute Vollausführung des aktuellen Skripts ersetzt die erste Stichprobe mit der neueren Abrufliste und ergänzt die Roh-HTML-Felder. Der Browserlauf verwendet die vorhandene lokale Fixture-Vorschau sowie zwei öffentliche Wetterdokumente für den No-JavaScript-Replay.

Der Produktionssammler für XML verarbeitet höchstens 99 Kinddateien pro Lauf, sequenziell im 1,8-Sekunden-Takt. Als Grenzen gelten 50 MiB pro Datei, 512 MiB für den Lauf und Abbruch beim ersten Transfer- oder HTTP-Fehler. Bei größeren Indexen einen auf Betriebsseite bereitgestellten Spiegel direkt mit dem Offline-Validator prüfen.

## Kritische Fortsetzung vom 11.–12. Dezember

| Ergebnis | Nachweis |
|---|---|
| Produktionsrevision und isolierter Kandidat | [Release-Reconciliation](release-reconciliation.md) · [Dateimanifest](release-candidate-manifest.json) |
| Provider, Cache und Indexierung | [Providerbericht](provider-health-report.md) · [noindex-Ursachen](noindex-root-cause-analysis.md) |
| Browser, Sprachen und Sitemaps | [SSR-Validierung](ssr-validation.md) · [Sitemap-Reconciliation](sitemap-reconciliation.md) |
| Lastschutz und Freigabe | [Crawler-Bereitschaft](crawler-readiness.md) · [Deployment-Bereitschaft](deployment-readiness.md) |
| Testergebnisse und Laufzeitmessung | [Regressionen](regression-test-results.json) · [Vorher-Nachher-Messung](performance-before-after.json) |
| Evidenz und offene Befunde | [Aktualisierte Findings](updated-findings.json) · [Abschlussbericht](final-report.html#kritischer-fortschritt) |
