# Ursachenanalyse · noindex

## Öffentliche Nachprobe vom 12. Dezember

Alle 14 erneut abgefragten Ziele lieferten HTTP 200 mit `noindex, follow` im HTML, eigener Canonical und ohne hreflang. Ein `X-Robots-Tag` wurde bei keinem Ziel beobachtet. Beide rumänischen Ausgangsseiten und die japanische Thessaloniki-Variante waren damit erneut betroffen. Das frühere positive Sample bleibt als Zeitpunktbeobachtung erhalten. Bei den rumänischen Fassungen meldete der Edge beim neuen Abruf jeweils MISS. Die übrigen Ziele enthielten HIT, MISS und STALE. In den empfangenen Hauptinhalten waren weder Forecast-Tabellen noch ein aktualisiertes Wetterquellen-Signal sichtbar. [Neue öffentliche URL-Probe](baseline/public-final-critical.json)

Die aktuelle Schlüsselablehnung bei Open-Meteo und das MET-Norway-429 sind zeitnah dokumentiert. Ein direkter Nachweis für die ursprüngliche Providerantwort jedes einzelnen gespeicherten HTML-Objekts fehlt. Die sechs öffentlich betroffenen Stadtziele erreichten im kontrollierten Kandidaten bei funktionierender Forecast-Versorgung die reguläre Indexierungsentscheidung. Die Stadt- und Fachgates bleiben aktiv. [Providerbericht](provider-health-report.md) · [Staging-Kohorte](baseline/staging-final-critical.json)

| Ziel | Routenspezifische Prüfung |
|---|---|
| `/ro/weather/greece/thessaloniki` | Stadtforecast und Qualitätsgate, Sprache Rumänisch. |
| `/ro/weather/hungary/nyiregyhaza` | Stadtforecast und Qualitätsgate, Sprache Rumänisch. |
| `/airport-weather/lcg` | Verfügbarer Forecast und Flughafen-Eligibility. |
| `/weather/tunisia/tunis` | Stadtforecast und Qualitätsgate. |
| `/weather/greece/thessaloniki` | Stadtforecast und Qualitätsgate. |
| `/weather/italy/enna` | Stadtforecast und Qualitätsgate. |
| `/climate/shanghai` | Klimanormaldaten und Datenqualität. Lokaler Wetterforecast allein reicht für die Abnahme nicht aus. |
| `/weather-compare/barcelona-vs-madrid` | Beide gültigen Orte und eigenes Vergleichs-Datengate. |
| `/ja/weather/greece/thessaloniki` | Stadtforecast und Qualitätsgate, Sprache Japanisch. |
| `/mountains/everest` | Verfügbare Gipfelprognose. |
| `/best-time-to-visit/shanghai` | Eigenes Klimadaten-Gate für die Reisezeit. |
| `/ski-weather/zermatt` | Nutzbare Schneevorhersage. |
| `/beach-weather/maldives` | Nutzbarer Forecast für den Strandort. |
| `/surf-spots/nazare` | Nutzbare Surfdaten mit eigenem Qualitätsgate. |

Die laufende Sitemap-Mitgliedschaft wurde in der vorherigen vollständigen Messung bestätigt. Ein dauerhaft fachlich ungeeignetes Ziel ist durch die neue Störungsstichprobe nicht nachgewiesen. Die Sitemap-Zielliste bleibt erhalten. [Sitemap-Abgleich](sitemap-reconciliation.md)

Bei der Produktionsstichprobe lieferten die rumänischen Fassungen von Thessaloniki und Nyíregyháza HTTP 200, die eigene Canonical, 35 Alternates und Wetter-HTML im Release 1.41.87. Die englische Thessaloniki-URL lieferte bei demselben Lauf HTTP 200 mit `noindex, follow` im HTML, ohne Alternates und ohne Forecast-Tabelle. Bei diesen drei Antworten fehlte ein `X-Robots-Tag`. Die Proben waren Nginx-Hits. Englisch und Rumänisch treffen unterschiedliche HTML-Cacheeinträge für fachlich dieselbe Stadt. Der öffentliche Kontrollabruf eines absichtlich ungültigen Orts ergab HTTP 404. [HTTP- und Header-Protokoll](baseline/public-critical-recheck.json)

## Reproduzierbare technische Ursache

`generateMetadata()` prüft `primaryCityRobots(city, hasForecastData(forecast))`. Eine Teilantwort ohne genügend gültige Stunden- und Tageszeilen löst auch bei einem ansonsten zulässigen Ort `noindex` aus. Die Seite benutzt dieselbe vorgemerkte Forecast-Auflösung für Wetterinhalt und Metadaten. Die regulären Gates für Einwohnerzahl, Verwaltungsstatus, generische Bezirke und ausgeschlossene Dubletten bleiben aktiv. Eine aufgelöste Stadt ohne Prognose zeigt eine lokalisierte Störung mit Ortslinks. Eine unbekannte Stadt behält die 404-Behandlung.

Die interne Probe belegt bei allen vier Orten gleichzeitig eine Open-Meteo-Konfigurationsablehnung im Backend und einen MET-Norway-429. Das ist der beobachtete produktive Datenfehler. Der historische Nginx-Hit lieferte eine zuvor gespeicherte HTML-Antwort. Die Logs erlauben keine eindeutige Rückverfolgung der Providerantwort, mit der dieser konkrete Cacheeintrag ursprünglich erzeugt wurde. Ein Cache-Miss der vorherigen Stichprobe bei Tunis und Enna legte dieselben schlechten Indexsignale offen. Die Route für Ortsauflösung bleibt getrennt vom Provider-Forecast. Die geprüften widersprüchlichen Sprachen lieferten den richtigen kanonischen Ort. [Providerbericht](provider-health-report.md)

Lokal reduziert die validierte gemeinsame Wiederverwendung divergierende Wetterzustände durch parallele Sprachaufrufe. Der kürzere Rohdaten- und Fallback-Cache erleichtert die Erholung. Der Schutz des Ortskalendertags verhindert eine alte Vorhersage als heutige. Die tatsächliche Wiederherstellung im verteilten Produktionscache und die von Suchmaschinen gewählten Canonicals bleiben Freigabekriterien. [SSR-Validierung](ssr-validation.md)

<!-- readiness-compare-20261212 -->
### Direkter Vergleich mit lokalem Staging

| URL-Pfad | Produktion HTTP / Canonical / hreflang / Edge | Kandidat HTTP / Canonical / hreflang / ISR | Staging-Entscheidung |
|---|---|---|---|
| `/ro/weather/greece/thessaloniki` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / STALE | indexierbar |
| `/ro/weather/hungary/nyiregyhaza` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / HIT | indexierbar |
| `/airport-weather/lcg` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / MISS | indexierbar |
| `/weather/tunisia/tunis` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / MISS | indexierbar |
| `/weather/greece/thessaloniki` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / STALE | indexierbar |
| `/weather/italy/enna` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / MISS | indexierbar |
| `/climate/shanghai` | 200 / eigene URL / 0 / STALE | 200 / eigene URL / 0 / MISS | noindex |
| `/weather-compare/barcelona-vs-madrid` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / MISS | indexierbar |
| `/ja/weather/greece/thessaloniki` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / STALE | indexierbar |
| `/mountains/everest` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / MISS | indexierbar |
| `/best-time-to-visit/shanghai` | 200 / eigene URL / 0 / STALE | 200 / eigene URL / 0 / MISS | noindex |
| `/ski-weather/zermatt` | 200 / eigene URL / 0 / HIT | 200 / eigene URL / 35 / MISS | indexierbar |
| `/beach-weather/maldives` | 200 / eigene URL / 0 / HIT | 200 / eigene URL / 35 / MISS | indexierbar |
| `/surf-spots/nazare` | 200 / eigene URL / 0 / MISS | 200 / eigene URL / 35 / MISS | indexierbar |

Die Produktionsprobe zeigte in jeder Zeile `noindex`, keinen `X-Robots-Tag` und keine Hauptinhalt-Forecast-Tabelle. Die vollständig erhaltenen Rohwerte enthalten zusätzlich H1, Forecast-Zustand, SSR-Tabellen sowie die Cache- und Robot-Header. [Produktion](baseline/public-final-critical.json) · [Lokales Staging](baseline/staging-final-critical.json)
<!-- readiness-compare-20261212 -->
