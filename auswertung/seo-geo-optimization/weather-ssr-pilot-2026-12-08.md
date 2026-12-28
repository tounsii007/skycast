# Stadtwetter bei Provider-Ausfällen und ohne JavaScript

## Lokale Baseline und Änderung

Vor der Änderung lieferten `/weather/germany/berlin` und `/de/weather/germany/berlin` in der lokalen Next.js-Fixture HTTP 200. Die beiden H1 standen im Dokument. Im Browser mit deaktiviertem JavaScript waren die Überschrift sowie die prognoserelevanten Inhalte durch die React-Streaming-Grenze verborgen.

Die beiden impliziten `loading.tsx`-Grenzen auf Locale-Ebene wurden durch eine explizite Ladegrenze in `PageTransition.tsx` ersetzt. Der Wetterbereich liefert den Kopf vor den darunterliegenden optionalen Streaming-Bereichen. Die übrigen Routen verwenden weiterhin das vorhandene Ladegerüst. Die automatische Vorladegrenze des App Router ändert sich durch den Wechsel. Auswirkungen auf Navigation und TTFB unter Produktionsbedingungen sind offen. [Next.js zu Loading und Streaming](https://nextjs.org/docs/app/api-reference/file-conventions/loading)

Die Hauptansicht zeigt die vorhandenen echten Wetterdaten, den Anbieter und den im Datensatz enthaltenen Bezugszeitpunkt in Ortszeit. Bei einer Teilantwort erscheinen die verfügbaren aktuellen Bedingungen. Fehlt der Wettercode der Open-Meteo-Antwort, versucht der SSR-Adapter den Ersatzanbieter, bevor der gemeinsame Mapper daraus versehentlich den Code für klaren Himmel machen kann. Wenn beide Anbieter ausfallen, können die zuletzt brauchbaren Daten innerhalb des bestehenden Cache-Zeitfensters und passenden lokalen Tages mit Zeitstempel angezeigt werden. Im Kaltfall steht eine lokalisierte Ausfallmeldung im HTML. Ein Browser mit JavaScript kann eine aktuelle API-Anfrage starten und bei einem Fehler erneut versuchen. Beispielwerte gelten für die Stadtseite nicht als brauchbarer Forecast.

Die bestehende Indexierungslogik bleibt aktiv. Bei einer ansonsten indexierbaren Stadt bleiben die Sprachalternativen mit brauchbaren gespeicherten Daten verfügbar. Ohne vollständigen Forecast kann die Seite weiterhin HTTP 200 mit `noindex, follow` liefern. Die Rückkehr der vollständigen Prognose wird beim nächsten erfolgreichen Render sichtbar. Die Verzögerung bis dahin hängt in Produktion auch vom Zustand der ISR- und Proxy-Caches ab.

Zeitgleiche Forecast-Abrufe aus derselben Laufzeit werden pro exakter Koordinate und Zeitzone zusammengeführt. Bei einem Fehler wird der laufende Eintrag gelöscht, damit der nächste Abruf die Verfügbarkeit erneut prüfen kann. Der bestehende Cache und seine TTL bleiben im Einsatz. Das neue Rendering-Attribut unterscheidet `available`, `saved`, `partial` und `unavailable`. Die vorhandenen Render- und Provider-Logs liefern Zustand, Anbieter und Fehlerklasse. Die Provider-Diagnose ist begrenzt und protokolliert Statuscodes wie 429 oder 503 sowie technische Kategorien wie `incomplete`, `timeout` und `circuit_open`, jeweils ohne Upstream-URL oder Antwortinhalt.

## Testergebnisse

| Browser-Szenario ohne JavaScript | HTTP | Sichtbarer Inhalt und geprüfte Metadaten |
|---|---:|---|
| Vollständig, Berlin auf Englisch | 200 | Überschrift, Temperatur, Anbieter, Zeitstempel, Stundenprognose mit Link und rumänische Sprachalternative |
| Beide Provider ausgefallen, Berlin auf Rumänisch zuvor aufgerufen | 200 | Überschrift, Cache-Hinweis, Quelle und rumänische Sprachalternative |
| Beide Provider ausgefallen, Hamburg auf Deutsch ohne Cache | 200 | Überschrift und lokalisierte Ausfallmeldung. `noindex` aktiv und keine rumänische Sprachalternative |
| Teilantwort, Dresden auf Deutsch | 200 | Überschrift und vorhandene aktuelle Temperatur mit Quelle. `noindex` aktiv |
| Wieder verfügbar, Hamburg auf Deutsch | 200 | Überschrift, Anbieter und rumänische Sprachalternative. `noindex` aufgehoben |

Der neue Playwright-Test bestand unter Chromium/Edge und bei der Wiederholung nach einem Neustart der Vorschau. Die Berliner Zeitvarianten `/weather/germany/berlin/tomorrow` und `/de/weather/germany/berlin/hourly` lieferten bei einer ergänzenden Browserprobe ohne JavaScript HTTP 200 mit sichtbarer Überschrift und Zeitangabe.

Von den vorhandenen SEO-Smokes bestanden fünf. Drei Fälle erfordern einen befüllten Postgres-Ortsspeicher und wurden übersprungen. Der Open-Graph-Smoke meldete HTTP 404 für `/opengraph-image`. Der vorhandene Routing-Guard schreibt diesen Dateipfad auf die Fehlerroute um, weil `opengraph-image` in der Liste der bekannten Root-Routen fehlt. Dieser Befund liegt außerhalb des Stadtwetter-Piloten. [Routing-Guard](../../web/src/proxy.ts)

Der vollständige Vitest-Lauf vor der letzten Absicherung des fehlenden Wettercodes ergab 9.937 bestandene und sechs übersprungene Tests. Der gezielte Lauf mit der Absicherung bestand alle 31 Tests. Typprüfung und gezieltes ESLint bestanden. Aus den Entwicklungszeiten wurden keine Produktions-Performancewerte abgeleitet. [Vitest-Rohprotokoll](tests/weather-ssr-pilot-vitest.log)

## Geänderte Komponenten

| Bereich | Dateien |
|---|---|
| Server-Rendering | `app/(en)/loading.tsx` und `app/(intl)/[lang]/loading.tsx` entfernt, `PageTransition.tsx` angepasst |
| Stadtwetter | `CityWeather.tsx`, `CityWeatherFallback.tsx`, `ForecastAvailability.tsx` |
| Prognoseabruf und Cache | `forecast-server.ts`, `upstream-diagnostics.ts`, `air-cached.ts`, `data-quality.ts` |
| Automatisierte Validierung | `forecast-server.metno-retry.test.ts`, `air-cached.test.ts`, `data-quality.test.ts`, `city-forecast-ssr.spec.ts`, `local-preview.mjs`, `local-preview-data.mjs` |

## Pilot reproduzieren

Im Verzeichnis `web` eine frische Vorschau starten. Die Szenarien nutzen ausschließlich das lokale Fixture, mit je einem Kaltfall ohne Cache und einer Teilantwort.

```powershell
$env:LOCAL_PREVIEW_PORT='3466'
$env:LOCAL_PREVIEW_DATA_PORT='3467'
$env:AUDIT_DISTDIR='.next-weather-ssr-pilot'
New-Item -ItemType Directory -Force $env:AUDIT_DISTDIR | Out-Null
$env:LOCAL_PREVIEW_FORECAST_MODE_FILE=Join-Path (Resolve-Path $env:AUDIT_DISTDIR) 'provider-mode'
Set-Content -LiteralPath $env:LOCAL_PREVIEW_FORECAST_MODE_FILE -Encoding ascii online
$env:METNO_FALLBACK_TRIES='1'
npm.cmd run preview:local
```

In einer zweiten PowerShell im Verzeichnis `web` ausführen. Für einen weiteren vollständigen Lauf die lokale Vorschau neu starten, damit der In-Memory-Cache leer ist. Die Testdatei setzt den Provider-Modus im `finally`-Block zurück.

```powershell
$env:E2E_PORT='3466'
$env:E2E_REUSE_SERVER='1'
$env:E2E_CHROME_CHANNEL='msedge'
$env:LOCAL_PREVIEW_FORECAST_MODE_FILE=Join-Path (Resolve-Path '.next-weather-ssr-pilot') 'provider-mode'
npm.cmd run e2e -- city-forecast-ssr.spec.ts --project=chromium --workers=1
npm.cmd run e2e -- seo.spec.ts --project=chromium --workers=1
```

## Produktionsgrenze und Rollout

Die bestehende öffentliche Nachprobe bleibt die letzte Produktionsmessung dieses Audit-Strangs. Die Ursache des fehlenden Thessaloniki-Forecasts und der Zeitpunkt einer möglichen Erholung sind offen. Zur Zuordnung braucht der Betriebscheck Lesezugriff auf Web-Renderlogs, Provider- und Nginx-Status sowie den Redis-/ISR-Zustand. Der lokale Test erzwingt echte HTTP-Fehler im Fixture und prüft das Verhalten des Frontends. Er misst weder live genutzte Providerquoten noch die gemeinsame Cache-Nutzung mehrerer Replikate. [Letzte öffentliche Nachprobe](followup-2026-12-08.md)

Vor einer Freigabe den identischen Ablauf auf Staging mit dem gebauten Image und dem dortigen Cache wiederholen. Dabei Wetterkopf, `noindex` und hreflang, Renderzeiten sowie Provider-Status je Szenario erfassen. Bei einer reproduzierbaren falschen Wetterangabe, fehlendem Wetterkopf oder einem neu aufgetretenen Indexierungsfehler den Piloten stoppen. Die App-Version kann auf das vorherige Image zurückgesetzt werden. Es gibt keine Datenmigration. Für produktive Schritte gilt die Freigabe des Betreibers. [Rollout- und Rollback-Plan](deployment.md)

## Nachprüfung am 11. Dezember 2026

Alle zwölf zuvor auffälligen URLs waren weiterhin in ihren öffentlichen Sitemap-Dateien gelistet. Elf lieferten HTTP 200 mit `noindex`. Die japanische Thessaloniki-Seite lieferte wieder Wetter-HTML und 35 `hreflang`-Links. In der zusätzlichen Stichprobe galt das auch für die rumänische Seite, während die englische Fassung weiter `noindex` und keine Sprachverweise auslieferte. Alle drei Fassungen meldeten dort Release 1.41.87. Die englische Fassung war bei beiden Abrufen ein Nginx-Cache-Hit. Für Tunis und Enna trat `noindex` auch bei einem Cache-Miss auf. [Öffentliche Messwerte](baseline/public-followup-2026-12-11.json)

Open-Meteo lieferte für Thessaloniki, Tunis und Enna jeweils HTTP 200 mit 16 Tageswerten für die Modellauswahl und Feldlisten des lokalen SSR-Adapters. MET Norway lieferte für dieselben Orte HTTP 200 mit je 89 Vorhersagezeitpunkten. Die Stichprobe erfolgte mit angenäherten Stadtkoordinaten direkt an den öffentlichen Anbieter-Endpunkten. Für die Ursache in Weathervio bleiben die Statuswerte des tatsächlich eingesetzten Backends sowie die Render- und Cacheprotokolle erforderlich. Der Befund über mehrere Seitentypen rechtfertigt keine pauschale Änderung der Indexierungsregeln. [Anbieter-Stichprobe](baseline/public-followup-2026-12-11.json)

Beide Social-Card-Routen lieferten auf Produktion HTTP 404. Der lokale Routing-Guard lässt die vorhandenen Next.js-Routen `/opengraph-image` und `/twitter-image` jetzt durch. Die lokale Browservorschau lieferte für beide HTTP 200 mit `image/png`. Der Stadtwetter-Test ohne JavaScript bestand für vollständige und gespeicherte Vorhersagen, Teilantwort, kalten Ausfall und Wiederherstellung. Insgesamt bestanden 96 gezielte Vitest-Tests und sieben Playwright-Tests. Drei Playwright-Tests erfordern einen befüllten Postgres-Ortsspeicher und wurden übersprungen. Typprüfung, ESLint und Versionsprüfung für 1.41.90 bestanden. [Routing-Guard](../../web/src/proxy.ts) · [SEO-Browsertest](../../web/e2e/seo.spec.ts)

Der isolierte Produktionsbuild mit lokalen Testdaten erzeugte 1.100 statische Seiten. Der Starttest zeigte den Berliner Wetterkopf samt Prognosezeitpunkt ohne JavaScript. Der separat gestartete Standalone-Server lieferte für Berlin HTTP 200 mit der erwarteten Version und den Wetterangaben im Server-HTML sowie für beide Bildrouten valide PNGs. Next.js meldete im lokalen Build Warnungen zur Metadaten-Basis-URL. Die erzeugten `og:image`- und `twitter:image`-Tags der Startseite verwendeten in der Stichprobe die konfigurierte lokale Vorschau-URL. Eine erreichbare Staging-Umgebung mit echtem Backend und gemeinsamem Cache stand für diesen Lauf nicht zur Verfügung. Staging und Deployment bleiben offen.
