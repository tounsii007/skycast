# Sitemap-Reconciliation

Der Abruf aller 63 veröffentlichten Dateien zählte **131.274 primäre `loc`**, keine doppelten primären URLs und **3.734.300 hreflang-Links**, davon 115.790 mit `x-default`. Die Alternates verweisen auf **1.272.222 unterschiedliche URLs**. Die Vereinigungsmenge aus primären und Alternate-URLs enthält **1.287.706** URLs. Der Stand vom 7. Dezember hatte 131.232 primäre Einträge. Die historische Zahl von rund 1,17 Millionen eingereichten URLs ist eine andere Messgröße. Ohne GSC-Export und die damaligen Sitemaps lässt sich keine eindeutige Zerlegung in entfernte Inhalte, Sprachvarianten und Konsolidierung vornehmen. [Sitemap-Rohdaten](baseline/sitemap-critical-recheck.json)

Die zwölf erneut geprüften Ziele stehen weiterhin in den beobachteten Shards. Elf tragen `noindex`. Die Tabelle ist ein HTML-Indikator für vorhandenen Wetterinhalt. Das Fehlen einer Tabelle allein belegt auf einer Fachroute keinen Provider-Ausfall.

| Ziel | Routentyp | HTTP | Canonical | Robots | hreflang | Edge | Wetter-Indikator |
|---|---|---:|---|---|---:|---|---|
| /airport-weather/lcg | Flughafen | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /weather/tunisia/tunis | Stadt | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /weather/greece/thessaloniki | Stadt | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /weather/italy/enna | Stadt | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /climate/shanghai | Klima | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /weather-compare/barcelona-vs-madrid | Städtevergleich | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /ja/weather/greece/thessaloniki | Stadt, japanisch | 200 | eigene URL | kein noindex | 35 | HIT | Tabelle vorhanden |
| /mountains/everest | Berg | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /best-time-to-visit/shanghai | Reisezeit | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /ski-weather/zermatt | Ski | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /beach-weather/maldives | Strand | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |
| /surf-spots/nazare | Surfspot | 200 | eigene URL | noindex | 0 | HIT | keine Forecast-Tabelle |

Für den Ausfall des Ortsdatenspeichers liefern der Index und nicht auflösbare City-Chunks lokal 503, `Retry-After: 60` und `no-store`. Damit kann ein unbekannter Bestand nicht als cachebare Entfernung aller City-URLs veröffentlicht werden. Der zum Produktionsstand gehörende Schutz für plötzliche Einbrüche einer dynamischen Kategorie bleibt im Kandidaten. Dynamische URLs bekommen im Kandidaten keinen täglichen Einzel-Lastmod aus der Kalenderuhr. Die HTTP-Validierung und der Stand statischer Inhalte werden getrennt geführt.

Aliases und die elf Zielkonflikte bleiben kontrollierte Gruppen. Für die mehrdeutigen Kurzpfade und Fachseiten ist keine dauerhafte Nicht-Indexierbarkeit nachgewiesen. Die Veröffentlichung entfernt keine Einträge auf Basis eines einzelnen Providerfehlers. [HTML-Stichprobe](baseline/public-critical-recheck.json) · [Historischer Aliasvergleich](followup-2026-12-08.md)
