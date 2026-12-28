# Architektur und Inventar

| Ebene | Beobachtung |
|---|---|
| Git | Arbeitsbaum auf main, HEAD 2398dc8b, beim Start 697 Commits hinter dem lokal gespeicherten origin/main (8497c7bb). Der Git-Status ergab 396 Einträge für getrackte Pfade. local-app/ ist ein eigener, ebenfalls bearbeiteter Checkout auf local/improvements-20261125. |
| Öffentliche Produktion | Die vollständig ausgewerteten HTML-Antworten im vertieften Lauf meldeten 1.41.87 über das Meta-Feld version. HTTPS liefert Nginx-Antworten mit Brotli. Der veröffentlichte Robots-Block entspricht in wichtigen Teilen dem weiterentwickelten Checkout und weicht vom Root-Arbeitsbaum ab. Der Deployment-Commit ist daraus nicht ableitbar. |
| Web-Entwicklung | web/package.json und die vorhandene Installation bestätigen Next.js 16.5.0, React 19.3.1, TypeScript 6.0.3 und Vitest 5.1.2. Tailwind ist in Majorversion 4 und Playwright 1.65.2 vorhanden. Node 26.14.0 war verfügbar. Installiertes npm 11.21.3 und deklarierte Version 12.2.3 weichen ab. |
| Backend-Build | api/pom.xml deklariert API 1.3.9, Spring Boot 4.2.0, Build/JRE 25 und Bytecode-Release 23. Standardlokal vorhanden waren Java 21 und ein Docker-Client ohne erreichbaren Daemon. Der aktuelle Java-/PostgreSQL-Stand auf dem VPS ist N/A. |
| Infrastruktur laut Repository | PostgreSQL 17 Alpine, Redis 7 Alpine mit allkeys-lru, Nginx 1.30.4 Alpine, Java-API, Next-Standalone-Frontend, Backend-/Worker-Rollen, optionaler WetterGetter-Vhost. |
| Umfang | 34 SEO-Sprachen einschließlich Englisch. Der öffentliche Index enthielt 63 direkte Kindreferenzen. Datenbankgröße, aktuelle Orts- und Produktbestände, Replikazahlen, Serverlaufzeit und eingereichte oder indexierte URLs bleiben für die Gegenwart N/A. |

## Komponenten

| Komponente und Projektpfad | Aufgabe, Abhängigkeit und Zustand |
|---|---|
| web/src/app/(en)/, web/src/app/(intl)/[lang]/ | App Router mit englischen und lokalisierten Routengruppen, Layouts, Seiten, dynamischen Catch-alls, Error- und Loading-Grenzen. Seitentypen umfassen Wetter, Klima, Reise, Strand, Berge, Ski, Surf, Flughafen, Karten, Warnungen und Fachwetter. HTTP-Stichprobe und lokale Fixture bestätigen ausgewählte Einträge. |
| web/src/proxy.ts, web/next.config.ts | Sprachpfade und Legacy-Routen, Slugs, Weiterleitungen, Framing/CSP. HTTPS- und www-Weiterleitungen am Edge separat. Trackingparameter bleiben in der getesteten Wetter-URL aus der Canonical entfernt. |
| web/src/components/seo/CityWeather.tsx, CityWeatherFallback.tsx, web/src/lib/seo/resolve-city-server.ts | Serverseitiger Wetterpfad mit Ortsdaten, vorhersageabhängiger Metadatenentscheidung, lokalisiertem Text, echten Links und clientseitigem Wiederholungsversuch bei fehlenden SSR-Daten. |
| web/src/lib/seo/i18n-seo.ts, city-hreflang.ts, view-path.ts, place-format.ts | Sprachschema, BCP-47, lokale Suchtexte und zentrale Pfadbildung. 33 Präfixsprachen plus Englisch. Arabisch und Persisch sind RTL. |
| web/src/lib/seo/root-metadata.ts, jsonld.ts, structured-data-audit.ts, web/src/components/seo/ViewJsonLd.tsx | Marken-, Seiten-, Breadcrumb- und Ortsdaten, JSON-LD-Sicherheit durch Escape von kleiner-als-Zeichen, interne Schema-Prüfung. |
| web/src/app/robots.ts, deploy/nginx.conf | Regeln am App-Endpunkt und eigenständig am Proxy. Die zwei Ebenen können unabhängig ausgerollt werden. Der Paritätstest schützt den Root-Arbeitsbaum. |
| web/src/app/sitemap.xml/route.ts, web/src/app/sitemaps/[file]/route.ts, web/src/lib/seo/sitemap-{source,render,http,gate}.ts, lastmod.ts | Flacher Index, DB-abhängige Stadt-Chunks, 4.000 URLs als Auslegungsgröße, Alternate-Links, bedingte GETs und Cache. web/scripts/audit-sitemap-targets.mjs prüft HTTP-Stichproben. Der neue Spiegelvalidator prüft alle bereitgestellten XML-Dateien sequenziell. |
| web/src/lib/forecast-server.ts, web/src/lib/seo/air-cached.ts, web/src/app/api/forecast/route.ts, web/src/lib/data-provenance.ts | Providerzugriff, Wiederverwendung je Render, Last-Good-Pfade, Fallbacks und Provenance. Verfügbarkeit und Frische sind je Datenprodukt zu erheben. |
| api/src/main/java/com/weathervio/api/controller/, service/, client/, provider/ | Weather-, Location-, Discovery-, SEO-, Stats-, AppState- und Proxy-Controller. Open-Meteo und MET Norway in Clients und Wetterablauf, optionaler Java-Zugriff mit Fallback-Ketten. ECMWF, GFS und ICON sind Modellfamilien. |
| api/src/main/java/com/weathervio/api/persistence/, api/src/main/resources/db/migration/, web/db/ | Orts-/GeoNames-Daten, Keyset-Batches, Stations-/Bild- und Analytics-Daten, separates Caching, lokale Flyway-Migrationen für App-Tabellen. Datenbank- und Query-Messwerte dieses Laufs fehlen. |
| api/src/main/resources/application.yml, observability/, api/src/main/resources/logback-spring.xml | Hikari, Caffeine, Resilience4j, Actuator/Micrometer, Logging, API-Rate-Limit und interne Authentifizierung. |
| web/src/app/api/seo/{ingest,dashboard}/, web/src/lib/seo/{gsc-client,seo-store,index-value-score}.ts | Bestehende GSC- und AdSense-Ingestion und SEO-Dashboard mit SQL-Speicher. GSC führt Query, Page und Country separat. Kontoabdeckung, Bing-, GA4- und aktuelle Exportwerte waren in der Sitzung nicht verfügbar. |
| web/src/app/api/indexnow/, web/src/app/indexnow-key.txt/, web/src/app/llms.txt/ | IndexNow und KI-Ressourcenverzeichnis. IndexNow-Zugriff und Wirksamkeit wurden im laufenden Produktionskonto nicht geprüft. |
| web/src/app/embed/weather/, web/src/lib/embed/weather-widget.ts, web/src/components/ads/AdUnit.tsx | Widget-Fragment mit eingeschränkten Parametern, separate Builder-Seiten, Framing-Ausnahme und noindex. Anzeigenintegration im Layout, Consent- und Umsatzwirkung ohne aktuellen Kontoexport offen. |
| Dockerfile, api/Dockerfile, deploy/proxy/Dockerfile, docker-compose.yml, docker-compose.prod.yml | Build und Dienste, Netztrennung, Cache, Probe-Endpunkte und Healthchecks. Produktions-Override und effektive Laufzeitwerte erst mit aktuellem Inventar abgleichen. |
| deploy/nginx.conf, deploy/google-ranges.sh, deploy/edge-health.py, deploy/sitemap-watch.py, deploy/backup.py, .github/workflows/ | Edge-Limits und Cache Locking, Verifikationsdaten für Google, Logauswertung, Sitemap-Wächter, Backup/Wiederherstellung, CI und CodeQL. In den eingesehenen Compose-Dateien fehlt ein Grafana-/Loki-Dienst. |

Die Architekturquellen waren Root-, Web- und API-READMEs, DEPLOYMENT.md, die ADRs für Datentier, SEO-Skalierung und i18n und der SEO-Runbook. Die älteren Dokumente enthalten unterschiedliche Bestandszählungen und beschreiben teilweise frühere Topologien.

## Bestätigte Produktionsrevision vom 11. Dezember

Die Web-/API-Images tragen die Revision `a9e50022331c10151b929da935e43ee917ba4f28`. Nginx nutzt eine eingebundene Host-Konfiguration und eine eigene Image-Historie. Der neue SSR-Cache nutzt exakte Koordinaten und die Zeitzone für die gemeinsame Wiederverwendung des Forecasts. Die typisierte Wetterwahrscheinlichkeit unterscheidet den gelieferten Wert 0 von einer Lücke. [Release-Reconciliation](release-reconciliation.md) · [Wetterdatenpfad](provider-health-report.md)
