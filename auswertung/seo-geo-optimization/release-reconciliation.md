# Release-Reconciliation · 11. Dezember 2026

**Produktionscommit a9e50022331c10151b929da935e43ee917ba4f28, Web-Version 1.41.87.** Das OCI-Label auf beiden Frontends, dem Web-Backend und der Java-API stimmt mit dem Server-Checkout überein. Das Web-Image hat die ID `sha256:578042c3a3bbd783b69e777791b88e8e38369763de5eaf99a1564622fa4cc8f2`. Das API-Image hat die ID `sha256:e9cef5d7b84619257984cb61ecf8102b126864edac58457f05e369b7b5cbba47`. Der Nginx-Container hat ein älteres, unbeschriftetes Image und bindet die Host-Konfiguration ein. Der Zugriff erfolgte lesend mit strenger Prüfung des vorhandenen SSH-Hostschlüssels.

| Quelle | Bestätigter Ausgangsstand |
|---|---|
| Root | HEAD `2398dc8b62f0d2c4f99afca1b957828b6aa0c4ee`, 413 getrackte Status-Einträge bei Arbeitsbeginn, Web 1.41.90 |
| Lokal gespeichertes `origin/main` | `8497c7bb02628869e4d60e101a331f6043d25be9`, Web 1.41.62, 697 Commits vor Root-HEAD. Frischer Remote-Abgleich scheiterte ohne Anmeldedaten. |
| `local-app/` | Eigenständiger Checkout `41547e8d05896e0ada5dea69f08e8305778b5208`, Web 1.41.57, 13 getrackte Änderungen. |
| Produktionscheckout | Drei getrackte lokale Änderungen an Nginx, robots.ts und Ahrefs-Test. Die aktive Crawler-Konfiguration ist separat zur Image-Revision zu behandeln. |

Der isolierte Kandidat unter `.validation-cache/weathervio-critical-rc/` entstand aus einem Git-Archiv des Produktionscommits. Der Port übernimmt gezielt Forecast, SSR, Sitemap-Ausfallbehandlung, Metadaten und schon geprüfte GEO-Korrekturen. Er erhält die produktiven Erweiterungen für Anzeigenkontext, optionale Wetterpanels, Chart-Skalen und Sitemap-Einbruchsschutz. Die Abhängigkeitsauflösung der vier Versionsfelder bleibt konsistent. Die Portliste mit Entscheidungen liegt in `.validation-cache/critical-port-result.json`. Die produktiven Crawler-Dateien wurden vom Port ausgenommen. Die Beschaffung des aktuellen Remote-Branches bleibt für einen späteren Push offen.

Der historische Audit-Katalog enthält 18 Einträge. Vor dieser Runde waren 11 als lokal getestet, fünf als verifiziert und zwei als in Untersuchung gekennzeichnet. Die letzten lokalen Läufe vom 8. Dezember meldeten 9.935 beziehungsweise nach dem SSR-Pilot 9.937 bestandene Tests. Der Lauf vom 11. Dezember war vor dieser Runde gezielt und hat den historischen Gesamtlauf nicht ersetzt. [Historischer Katalog](findings.json) · [Aktualisierte Findings](updated-findings.json)

## Dateiweise Abgrenzung

Das Manifest vergleicht den Port mit dem unveränderten Archiv des bestätigten Produktionscommits und listet die SHA-256-Werte der geänderten Dateien. Die Merge-Historie im vorbereiteten lokalen Verzeichnis ist ein isolierter Testindex und keine veröffentlichte Git-Revision. [Dateimanifest](release-candidate-manifest.json)

Die Readiness-Nachprüfung bestätigte dieselbe produktive Web- und API-Revision. Weitere Änderungen wurden im bestehenden isolierten Kandidaten 1.41.91 umgesetzt. Die Prüfläufe erfassen den Produktionsbuild, die lokale Staging-Topologie und die noch offenen Freigabekriterien. [Bereinigter Produktionsnachweis](baseline/provider-final-critical.json) · [Regressionsprotokoll](regression-test-results.json)
