# Betrieb des kontrollierten Wetterpfads

Stand 13.12.2026. Dieser Arbeitsbaum ist ein lokaler Entwicklungsstand. Die Anbieter sind in der allgemeinen Vorlage deaktiviert. Der [Abschlussbericht](final-report.html) enthält den Quellenkatalog und die offenen Freigabepunkte.

## Lokale Prüfung

Die aktuelle Repository-Version verwendet JDK 25 mit Maven. Die API kompiliert laut POM mit Release 23. Das Web-Paket deklariert Node 26.14 und npm 12.2.3. Die lokalen Läufe verwendeten Node 26.14.0 mit npm 11.21.3. Die fokussierten Tests wurden zusätzlich mit der deklarierten npm-Version 12.2.3 wiederholt. Führe die folgenden Befehle im Repository aus.

```sh
mvn -f api/pom.xml test
npm --prefix web run typecheck
npm --prefix web test
npm --prefix web run build
python deploy/import-weather-model.test.py
python deploy/backup.test.py
```

Für den PostgreSQL-Test starte eine **lokale, verwerfbare** PostgreSQL-Instanz auf `127.0.0.1:35437` und setze `WEATHER_FIXTURE_DB=1`. Standarddatenbank ist `skycast`. Host und Port dürfen keine Liveverbindung weiterleiten. Abweichende lokale Werte heißen `WEATHER_FIXTURE_PORT`, `WEATHER_FIXTURE_DATABASE`, `WEATHER_FIXTURE_USER` und `WEATHER_FIXTURE_PASSWORD`. Der Test legt zufällig benannte Schemas an und entfernt sie danach.

```sh
mvn -f api/pom.xml -Dtest=ControlledWeatherPostgresTest,ControlledWeatherTest test
```

Mit `WEATHER_SOAK_TEST=1` kommt ein 90-Sekunden-Lauf hinzu. Er sendet zwölf konkurrierende Cache-Anfragen je Runde, erzeugt einen der Java-Dienste wiederholt neu und kontrolliert danach das ausgeschöpfte Testkontingent. Der Test verwendet dieselbe lokale PostgreSQL-Instanz und einen Mock für den Anbieter. Für einen Docker-Rollout und -Failover ist zusätzlich ein erreichbarer Docker-Daemon erforderlich.

```sh
npm --prefix wetter-getter-frontend test
```

Im Verzeichnis `mobile` prüft `flutter test test/controlled_forecast_test.dart` das normalisierte Wetterformat. Das Flutter-SDK benötigt dort eine beschreibbare Toolchain. Die WetterGetter-Tests und die App-Fixtures benötigen keine Provider-Schlüssel.

Die browserbasierte Wetterprüfung verwendet die lokale Beispiel-API und berücksichtigt auch einen Ausfall nach zuvor gefülltem Cache. Der Mockdienst und der Webserver binden ausschließlich Loopback-Adressen. Playwright startet beide mit `E2E_WEATHER_FIXTURE=1`.

```powershell
# Im Repository
$env:E2E_PORT='3357'
$env:E2E_WEATHER_FIXTURE='1'
$env:E2E_CHROME_CHANNEL='chrome'
$env:LOCAL_PREVIEW_DATA_PORT='3358'
New-Item -ItemType Directory -Force -Path .validation-cache | Out-Null
$env:LOCAL_PREVIEW_FORECAST_MODE_FILE=(Join-Path $PWD '.validation-cache/weather-fixture-mode.txt')
Set-Content -LiteralPath $env:LOCAL_PREVIEW_FORECAST_MODE_FILE -Value 'online'
Set-Location web
npx --no-install playwright test e2e/city-forecast-ssr.spec.ts e2e/controlled-dashboard.spec.ts --project=chromium --workers=1
```

Für denselben Test gegen ein gebautes Paket verwende im Repository einen isolierten Build. Die lokale Vorschau setzt zur Laufzeit ihre eigene Fixture-Origin und ihren synthetischen Token. Dadurch lässt sich prüfen, dass vorgerendertes HTML bereits die kontrollierte Wetteroberfläche verwendet, wenn die Zugangsdaten erst beim Start verfügbar werden.

```powershell
$env:AUDIT_DISTDIR='.next-weather-production'
$env:NEXT_BUILD_CPUS='3'
$env:SKIP_DETAIL_PRERENDER='1'
$env:WEATHERVIO_BACKEND_ORIGIN=''
$env:SKYCAST_INTERNAL_API_TOKEN=''
$env:NEXT_PUBLIC_WEATHERVIO_API=''
$env:OPEN_METEO_API_KEY=''
npm --prefix web run build
# Für den obigen Browserlauf in derselben Umgebung zusätzlich setzen
$env:E2E_PRODUCTION='1'
```

Die Offline-Importe benötigen Python ab 3.11 und jeweils eine lokal bereitgestellte, bereits zugeschnittene Datei mit vertrauenswürdig dokumentierter SHA-256-Prüfsumme. Der bestehende VPS erhält dadurch keinen neuen Job.

```sh
python deploy/import-weather-model.py dwd fixture.kmz .validation-cache/weather-models --sha256 <hex>
python deploy/import-weather-model.py noaa fixture.grib2 .validation-cache/weather-models --sha256 <hex>
python deploy/import-weather-model.py ecmwf fixture.grib2 .validation-cache/weather-models --sha256 <hex>
```

## Aktivierungsreihenfolge in Staging

1. Mit deaktivierten Anbietern beginnen, V3 und V4 prüfen und auf einem dedizierten, verwerfbaren Staging-Datenbestand anwenden. SEO, Browser-Wetterübersicht, Fehlerzustände und Nginx-Cache-Bypass prüfen. Für ein gemeinsam genutztes Konto müssen alle tatsächlich ausgehenden Staging- und späteren Produktionsanforderungen **denselben** freigegebenen Quotenpfad verwenden. Zwei getrennte Datenbanken mit demselben Konto sind nicht zulässig. Solange Produktion über einen alten Pfad verfügt, darf Staging dieses Konto nicht zusätzlich verwenden.
2. WeatherAPI zuerst einzeln aktivieren, nach Kontrolle der aktuellen Tarifansicht, Free-Veröffentlichungsrechte, Cachefristen, Attribution und ausgeschalteten Nachkäufen. Der historische Trial-Zähler belegt keinen freien Restbetrag. Gegebenenfalls den offengelegten Schlüssel durch den Kontoinhaber ersetzen. Den Ersatz ausschließlich im Backend-Secret als `WEATHERAPI_API_KEY` hinterlegen. Kontrolliertes Marburg-Verfahren erst nach bestandener Staging-Abnahme.
3. MET Norway als zweiten Adapter aktivieren, nachdem der Betreiber die Bedingungen geprüft hat. `MET_USER_AGENT` enthält Weathervio und eine echte, überwachte Kontaktadresse oder Kontakt-URL. Die Routingreihenfolge priorisiert MET nach Freigabe.
4. Bright Sky für Deutschland ergänzen, nach Prüfung der DWD-Attribution, Stationsentfernung, Höhenlage und Messwert-/Modelltrennung. OpenWeather Standard folgt nach Prüfung des Free-Kontos, der harten Kostengrenze, ODbL-Pflichten und sichtbarer Attribution. Das Logo stammt aus dem öffentlichen Auftritt des Anbieters und liegt in `web/public/providers/openweather.png`. Vor Aktivierung die Darstellung im gebauten Client kontrollieren. [Attributionsvorgaben](https://openweathermap.org/faq) · [Offizielles Logo](https://openweathermap.org/payload/api/media/file/logo_white.png)
5. Visual Crossing separat prüfen. Einen Ort und eine reine Vorhersage anfordern, `queryCost` gegen Ledger und Dashboard abgleichen und die Aktualität des rollierenden 24-Stunden-Budgets verifizieren. Aktivierung erst nach belegtem Free-Lizenzumfang. In der Standardroute wird Visual Crossing erst ab einem Bedarf von zehn Tagen bevorzugt.
6. NWS und Hong Kong Observatory jeweils separat freigeben, sobald Abdeckung, Quellenhinweis, Rechte und Speicherfristen bestätigt sind. NWS verlangt im `NWS_USER_AGENT` Weathervio und eine echte Kontaktadresse oder URL. Im kalten NWS-Cache lädt der erste bedarfsgesteuerte Versuch die Rasterzuordnung. Eine spätere Anfrage kann die Stundenprognose abrufen, sobald der Mindestabstand von einer Sekunde eingehalten ist. Der Rastereintrag hält 24 Stunden. Gleiche Raster und Zeitzonen teilen eine Prognose. Der Anbieter liefert über diese Route keine aktuellen Stationswerte. Für alle übrigen Produkte erfordern Transport und Freigabe weitere Prüfung.
7. GeoSphere Austria separat prüfen. Der Adapter verwendet die dokumentierte 1-km-Punktzeitreihe des C-LAEF-AlpeAdria-Modells für Österreich. Er übernimmt Modellstunden, keine Stationswerte. Das Profil begrenzt Abrufe auf 1/s, 200 in einer gleitenden Stunde und 500 je UTC-Tag. Eine Aktivierung setzt eine belegte exklusive Nutzung mit `GEOSPHERE_EXTERNAL_UNITS=0` voraus. GeoSphere kennzeichnet den Forecast-Transport als Vorabversion. Änderungen von Feldern oder Einheiten können deshalb einen erneuten Test erfordern. [Datensatz](https://data.hub.geosphere.at/en/dataset/nwp-v2-1h-1km) · [API-Limits](https://data.hub.geosphere.at/en/showcase/api-grundlagen) · [Forecast-Schnittstelle](https://dataset.api.hub.geosphere.at/v1/docs/user-guide/mode.html)

## Secret- und Quotenabgleich

`.env.example` enthält die verwendeten Namen und konservativen Vorgaben. Die produktbezogenen Präfixe lauten `WEATHERAPI`, `MET`, `OPENWEATHER`, `VISUAL_CROSSING`, `BRIGHT_SKY`, `NWS`, `HKO` und `GEOSPHERE`. Zusätzlich zu `WEATHER_PROVIDERS_ENABLED` und `<PREFIX>_ENABLED` müssen `LICENSE_REVIEWED`, `ATTRIBUTION_READY`, `ZERO_COST_VERIFIED` sowie `EXCLUSIVE_ACCOUNT` jeweils explizit bestätigt sein. `VERIFIED_AT` und `VERIFIED_UNTIL` sind UTC-Zeitpunkte im selben UTC-Abrechnungsmonat. Die Freigabe ist maximal 24 Stunden gültig. Ein API-Schlüssel allein schaltet keinen Adapter frei.

`<PREFIX>_EXTERNAL_UNITS` ist eine konservativ verifizierte Obergrenze des Verbrauchs außerhalb dieses Ledgers im laufenden Zeitraum. Ermittele ihn aus den Kontodaten und einer Reservierungsauswertung bis zu einem gemeinsamen Stichtag. Subtrahiere ausschließlich abgerechnete und eindeutig zugeordnete eigene Versuche vom Dashboard. Ungeklärte oder verzögert verbuchte Einheiten werden konservativ extern belastet. Der Ledger zieht externe Einheiten bei Kalendertag und -monat ab, bei Visual Crossing zusätzlich im 24-Stunden-Fenster. Ein hoher Monatswert ohne Tagesaufschlüsselung kann dadurch den Tagesabruf bewusst sperren. Liegt keine belastbare Obergrenze vor, bleibt der Vorgabewert `-1` bestehen.

Kontrolliere lokal über den bestehenden internen API-Token `GET http://127.0.0.1:8080/api/v1/controlled-weather/status`. Den Token als Header `X-Skycast-Internal-Token` aus dem vorhandenen Secret-Management übergeben. Er gehört weder in eine URL noch in Shell-Historie, Bildschirmaufnahmen oder Fehlerberichte. Der Endpunkt zeigt je Produkt die lokalen Restmengen, Kalenderresets, Verifikationsstatus und eine gegebenenfalls aktive Sperre. Rollierende Fenster haben keine gemeinsame Resetzeit. Die Werte sind eine Betriebsansicht und stellen keine Abrechnungsdaten des Anbieters dar. Micrometer erfasst Versuche, HTTP-Ergebnisse, Cache-Treffer, deduplizierte Anfragen, Fallbacks, Cleanup-Fehler, Laufzeit und Druckschwellen 70/85/95 Prozent.

Die Wettertransport-URLs sind je Produkt fest verdrahtet. Apache-Wire-/Headerlogging, Request-Target-Logging und automatische HTTP-Traces für den separaten Wettertransport ausgeschaltet lassen. Playwright und Bundle-Prüfungen ausschließlich mit synthetischen Testwerten ausführen.

Die Weathervio-Übersicht sendet den ausgewählten Standort im JSON-Body an `POST /api/weather/forecast`. Der öffentliche Proxy routet die vorhandene `/api/`-Location zum Next.js-API-Container. Die Antwort gilt nur bis zur Backend-Frist und hat `Cache-Control: private, no-store`. Cross-Origin-Browseranfragen werden verworfen. Koordinaten stehen weder im URL-Pfad noch im Query-String. Request-Body-Logging auf dieser Route ausgeschaltet lassen. Bei einer Testanfrage mit `Sec-Purpose: prefetch` darf der Backend-Ledger keine externe Reservierung ausweisen.

WetterGetter liest in der Übersicht und auf Ortsseiten dieselben normalisierten Daten serverseitig über `BACKEND_URL`. Ortslisten und Ortsmetadaten lösen in dieser Ansicht keine Wetterabrufe aus. Der Flutter-Release nutzt den öffentlichen Weathervio-Endpunkt für die Haupt- und Stundenansicht. Ein lokaler Flutter-Entwicklungslauf kann diesen Pfad mit `--dart-define=WEATHERVIO_CONTROLLED_WEATHER=true` prüfen. Die App hält die Antwort im Arbeitsspeicher bis zur vom Backend gelieferten Frist. Alte Spezialansichten benötigen weiterhin eine separate Migration.

`node web/scripts/gen-surf-coverage.mjs --dry` zählt die lokalen Kandidaten. Für eine Regeneration braucht `--verdicts=<datei>` pro Kandidat eine verifizierte TSV-Zeile mit dem Ortspfad und `0` oder `1`. Fehlende oder widersprüchliche Einträge brechen vor dem Schreiben ab. Die bestehenden erzeugten Abdeckungsdaten bleiben Grundlage für die Surf-Seiten.

## Marburg-Live-Test und Rollback

Der einzeln aufrufbare Test `WeatherApiMarburgLiveIT` ist im regulären Testlauf ausgeschlossen. Er verlangt zusätzlich `WEATHERAPI_LIVE_TEST=MARBURG` und `WEATHERAPI_LIVE_TEST_APPROVED=yes`, das freigegebene Free-Profil, einen aus dem Backend-Secret geladenen Schlüssel und den dauerhaft gemeinsamen Ledger. Setze diese Schalter ausschließlich nach der manuellen Freigabe. Verwende dann `mvn -f api/pom.xml -Dtest=WeatherApiMarburgLiveIT test`. Der Test reserviert höchstens einen Forecast-Versuch, führt keine Fallbacks aus und kontrolliert drei nachgelagerte Cachezugriffe. Der Ledger lässt dauerhaft höchstens fünf solcher Versuche zu. Verbraucht ein Timeout eine Reservierung, entfällt eine automatische Wiederholung.

Bei Auffälligkeiten zuerst den betroffenen `<PREFIX>_ENABLED`-Schalter auf `false` setzen, bei Bedarf global `WEATHER_PROVIDERS_ENABLED=false`. Danach die Routingänderung in Staging zurücknehmen und mit externer Wetter-Egress-Sperre weiter prüfen. V3 und V4, Konto-, Verbrauchs- und Sperrtabellen bleiben bestehen. Der zusätzliche V4-Cachetyp ist mit dem V3-Anwendungscode kompatibel. Ein alter Build mit unkontrolliertem Wetter-Egress eignet sich nur bei wirksamer Netzsperre. Eine manuelle Entsperrung eines dauerhaft gesperrten Kontos braucht einen Beleg zur Ursache und getrennte, dokumentierte Freigabe. Der Datenbankbackup-Job schließt den verwerfbaren Wettercache aus.
