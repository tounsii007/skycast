# Deployment Readiness · BLOCKED

Produktionsbasis ist weiterhin der verifizierte Commit `a9e50022331c10151b929da935e43ee917ba4f28`. Der konfigurierte Open-Meteo-Key wurde im direkten Provider-Response als ungültig abgelehnt. MET Norway meldet über das produktive Backend weiter 429. Die Providerberechtigung und die Kapazitätsreserve für einen zusätzlichen Crawler-Pilot bleiben offen. [Release-Reconciliation](release-reconciliation.md) · [Providerbericht](provider-health-report.md)

Der eigene lokale Pilot umfasst einen Next.js-Produktionsbuild mit zwei Instanzen, Spring Boot, PostgreSQL 17.12, gemeinsames Redis 8.12.2 und Nginx 1.28.0. Die drei vorher übersprungenen Playwright-Tests waren im ersten Lauf mit dem echten lokalen Ortsdatenspeicher erfolgreich. Die Pipeline verwendet kontrollierte Wetterantworten. Eine freigegebene Umgebung mit den gültigen kommerziellen Providerkonfigurationen und der produktionsgleichen Infrastruktur steht aus. [Regressionsprotokoll](regression-test-results.json) · [Staging-Kohorte](baseline/staging-final-critical.json)

## Freigabeschritte

1. Anbieterberechtigung und Key-Status über das bestehende Konto bestätigen. Den Wetterpfad aus dem Backend mit den vier geprüften Orten und einem Kontrollort verifizieren. Für den MET-Norway-429 Quota, Retry-After und tatsächlichen Egress prüfen.
2. Die bestehende Nginx-Konfiguration und beide produktiven Anwendungssnapshots mit den erfassten Image-IDs sichern. Nur den überprüften App-/API-Diff übertragen. Die drei lokalen Serveränderungen gesondert erhalten.
3. Die lokale 31-URL-Kohorte im freigegebenen Staging mit tatsächlicher Providerkonfiguration und produktionsnahem Datenbestand wiederholen. Sie enthält beide historisch zitierten Seiten, alle zwölf beobachteten Sitemap-Ziele, Aliasfälle und Kontrollen. Kaltstart, Teildaten, kombinierten Ausfall und Recovery mit HTTP, Cache, Indexsignalen, Browser und Latenz erfassen. [Kohorte](baseline/staging-final-critical.json)
4. Vor der Produktionsentscheidung aktuelle Cache- und Lastwerte gegen die Vergleichsperiode prüfen. Providerfehler, nicht plausible Wetterwerte, falsch gecachte 404/200-Ausfälle und dauerhafte Indexsignalabweichungen sind Abbruchkriterien. Crawler-Aktivierung und Deployment sind eigene Freigaben.
5. Bei Rücknahme die vorherigen Web- und API-Images verwenden und deren Health und öffentliche Antworten verifizieren. Nur betroffene Cacheeinträge gemäß Betriebsverfahren invalidieren und Last auf den Anbietern beobachten. Für den Audit-Diff ist keine Datenmigration vorgesehen. Falls später die Crawler-Regeln separat geändert werden, deren Konfiguration gemeinsam mit robots.txt zurücknehmen.

Es wurde kein Produktionsdeployment durchgeführt. [Betriebsplan](deployment.md) · [Crawler-Freigabe](crawler-readiness.md)

<!-- readiness-tests-20261212 -->
## Ergebnisse und offene Abnahme

Der finale lokale Staging-Lauf umfasste 31 URLs. 20 Playwright-Tests waren erfolgreich, darunter Sitemap-Index, hreflang und echte Orts-404 mit PostgreSQL. Die Redis-Stichprobe erfasste einen MISS auf der ersten und einen HIT auf der zweiten Next.js-Instanz. Nginx lieferte MISS und HIT. Ein Redis-Stillstand wurde lokal durch eine kurze Serverpause getestet. Beim simulierten PostgreSQL-Verbindungsausfall antwortete die kalte Sitemap mit HTTP 503 und Retry-After. Bei einem nicht auflösbaren Ort kam ein temporärer HTTP 500. Nach Wiederherstellung lieferte die Sitemap HTTP 200. [Rohdaten](baseline/staging-final-critical.json)

Im finalen Parallelversuch lieferten 20 von 34 Stadt-URLs HTTP 200. Die übrigen 14 Fälle sind im Rohprotokoll ausgewiesen. Für den identischen primären Forecast der Stadt verzeichnete das Fixture-Backend einen Abruf. Separate Wetter-Sammelabfragen und Ortsdatenzugriffe bleiben eigene Lastanteile. Das vorgeschaltete Live-Gesamtlimit und die verbleibende Providerberechtigung sind in der lokalen Lastprobe nicht abgebildet. Der Pilot verwendet einen kleinen neu aufgebauten Ortsbestand. Die globale GeoNames-Suite gegen den vollständigen produktionsgleichen Datenbestand und die externe Staging-Abnahme stehen aus. [Providerbericht](provider-health-report.md) · [Testprotokoll](regression-test-results.json)

Die reproduzierbaren lokalen Proben liegen unter `.validation-cache/final-critical-stage.mjs` und `.validation-cache/final-critical-measure.mjs`. Der Standortdatenbestand wurde aus `web/db/schema.sql`, `api/src/test/resources/places-fixture.sql` und `.validation-cache/final-critical-pilot.sql` aufgebaut. Der Staging-Reverse-Proxy war an Loopback gebunden und verwendet eine eigene Konfiguration. Aktive Produktionsregeln und Images sind unverändert.
<!-- readiness-tests-20261212 -->
