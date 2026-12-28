> Aktualisierung: Web 1.41.52 ist produktiv. Die anschließende vollständige Ansichtenprüfung steht im [Responsivitätsbericht](../responsive-review-2026-11-24/implementation-status.md). Der folgende Stand 1.41.51 bleibt als historischer Abnahmebeleg erhalten.

# Weathervio: Umsetzung und Produktionsabnahme

Stand: 24. November 2026. **Web 1.41.51 und Java-API 1.3.8 sind bereitgestellt.**
Der produktive Quellstand ist `e32dd7198bbd8e2f138187613022d61dd995a657`.
Zwei Frontends, Backend und Warmer verwenden Web 1.41.51. Die unveränderte
Java-API verwendet den bereits geprüften Stand `2afb4732e33de523b390499a74d1dfd722e32abe`.
Die HTTP-Dienste sind gesund; der Warmer läuft ohne eigenen HTTP-Healthcheck.

Die Arbeiten wurden in 15 dokumentierten Iterationen von 1.41.37 bis 1.41.51
auf den produktiven Ausgangsstand 1.41.36 übertragen und erweitert. Nach jeder
Iteration wurden die vier Web-Versionsfelder gemeinsam aktualisiert. Der ältere,
bereits veränderte Hauptarbeitsbaum mit Web 1.35.87 wurde erhalten. Der vollständige
Release liegt im getrennten Arbeitsbaum `.validation-cache/production-worktree`,
im Quellarchiv und auf dem VPS; im Hauptarbeitsbaum wurde nur der vorhandene
Release-Verweis auf den tatsächlichen Produktionsstand aktualisiert.

## Prioritäten

| Priorität | Umsetzung | Abnahme / verbleibende Abhängigkeit |
|---|---|---|
| P1-01: Daten, Cache und Fotos | Tatsächliches Datenalter und Herkunft; begrenzte Upstream-Fehler; GET-Diagnose; unterstützte Wikimedia-Bildgrößen, JPEG-Fallback und zum Bild passende MIME-Angaben | Cache-/API-Verträge und echtes gespeichertes Wikimedia-Foto geprüft. Kommerzieller Open-Meteo-Schlüssel weiterhin ungültig. |
| P1-02: Fehlende Luft- und Pollendaten | Fehlende, teilweise oder veraltete Werte bleiben unbekannt; keine unbegründete Entwarnung in Copilot und Gesundheitsratschlägen | Tests und öffentliche Ansicht geprüft; Texte in 34 Sprachen. |
| P1-03: Prognose und SEO | Tatsächlich verfügbare Prognosetage und Quelle; begrenzte Server-Abrufbudgets; vorhandene Länder- und Stadtseiten erhalten | Native Detailseiten in Deutsch und Englisch geprüft; öffentliche Länder- und Stadtseite erfolgreich. |
| P2-01: Leistung und Messbarkeit | Optionale Module nahe am sichtbaren Bereich laden; Platzhalter; JavaScript-Budget; anonyme stündliche Histogramme mit geschützter p75-Auswertung | Unveränderte Prüfgrenzen bestanden; echte Feldmessungen laufen an. In Iteration 15 wurde der bei der Live-Abnahme entdeckte Überstand verzögert geladener Desktop-Karten behoben. |
| P2-02: Warnungen | Offizielle örtliche Warnungen vor Modellangaben; verständlicher Rückfall bei Modellfehlern | Browserprüfungen einschließlich 502-Szenario bestanden. |
| P2-03: 404 und Navigation | Eigenständig gestaltete globale 404; Sprachwechsel nach JavaScript-Start; funktionierende Links und gültiges englisches Fallback ohne JavaScript | Native Sprach-/Routingprüfungen und öffentlicher Abruf ohne JavaScript bestanden. |
| P2-04: Community-Rückmeldungen | Stichprobenzahl sichtbar; Prozentwerte erst ab 20 Stimmen; Stimmen und verspätete Antworten nach Ort getrennt | Validierungs-, Darstellungs- und API-Prüfungen bestanden. |

Zusätzlich wurden ungültige API-Koordinaten und leere Eingaben abgesichert,
ein Abruffehler nach abgeschlossener Ortsermittlung bei gleichbleibenden
Koordinaten behoben, Lint-Warnungen bereinigt und ausgelassene Barrierefreiheits-,
Redis- und Ortsdatenbankprüfungen wieder ausgeführt. Der Linux-Build hat
begrenzte Ressourcen und stellt die vorübergehend angehaltene Frontend-Replik
auch bei Fehlern wieder her. Detailseiten werden mit der Laufzeitkonfiguration
bei Bedarf erzeugt; ihre URLs bleiben erhalten.

## Prüfungen

- Vollständiger Web-Lauf für 1.41.50: **13.148 bestanden, 1 opt-in Live-Test
  übersprungen, 844 Dateien bestanden**. Der ausgelassene Datenbankfall wurde
  separat mit echter Datenbank erfolgreich geprüft; dessen Datei: 7 bestanden.
- Unveränderte Coverage-Grenzen bestanden. Global: Zeilen 69,27 %, Statements
  67,07 %, Funktionen 51,38 %, Zweige 50,16 %.
- Java: **161 Tests bestanden**, `mvn clean verify`; Zeilenabdeckung 51,87 %
  bei unveränderter Mindestgrenze von 50 %.
- Vollständiger Lintlauf ohne Fehler oder Warnungen; beide Sprachgeneratoren
  für 34 Sprachen konsistent. Nach der CSS-Korrektur gezielter Lintlauf erneut
  ohne Warnungen und beide ViewportDeferred-Lebenszyklustests bestanden.
- Linux-Release 1.41.50: **27 Browser-Szenarien, 3 Detailseitenfälle und
  2 Backend-Verträge bestanden**, keine Auslassung; tatsächliche Datenbank,
  echtes Foto und produktives Backend-Speicherlimit berücksichtigt.
- 1.41.51 ändert nur die Mindestbreite der Modulhülle, ergänzt zwei Desktop-
  Browserfälle und aktualisiert die Versions-/Iterationsdateien. Erneute native
  Browserprüfung: **29 Szenarien und 3 Detailseitenfälle bestanden, keine Auslassung**; vollständiger Linux-Build erfolgreich.
  Die vollständigen Web- und Java-Läufe gehören zum unmittelbar vorausgehenden
  Stand 1.41.50; sie wurden für diese CSS-Korrektur nicht vollständig wiederholt.
- Öffentliche HTTPS-Abnahme: **6 von 6 Seitenfällen bestanden**. Geprüft wurden Desktop und Mobil,
  deutsche Länderansicht, englische Stadtseite und die 404 ohne JavaScript.
  Keine JavaScript-Ausnahmen, fehlenden Skriptdateien oder Seitenüberstände.
  Screenshots wurden visuell geprüft.

Die öffentliche Abnahme lief gegen `https://weathervio.com` einschließlich
Produktionsproxy, über einen SSH-SOCKS-Transport mit VPS-Ausgang. Der direkte
Netzweg aus der Ausführungsumgebung wurde zurückgesetzt. Ein Headless-User-Agent
wird vom bestehenden Proxy absichtlich mit 403 abgewiesen; für die Browserabnahme
wurde eine normale Chrome-Kennung verwendet. Schreibzugriffe und Drittanbieter-
Anfragen waren gesperrt. Bei den vorausgehenden Prüfungen von 1.41.50 trat
zeitweise die bestehende 429-Lastschutzseite auf. Im abschließenden Lauf von
1.41.51 erreichten alle sechs Fälle direkt 200 beziehungsweise 404, ohne 429.
Das ist keine Zusicherung einer durchgehend 429-freien Erreichbarkeit.

## Messbare Änderungen

Der kontrollierte mobile Vergleich mit denselben Daten und Wartebedingungen ergibt:

| Stand | JavaScript dekodiert | JavaScript komprimiert |
|---|---:|---:|
| Produktion 1.41.36 | 3,635,248 Byte | 1,221,550 Byte |
| Linux-Release 1.41.51 | 3,491,198 Byte | 1,179,508 Byte |

Das sind **3.96 % weniger initiales dekodiertes JavaScript**. Das Budget
von 3.600.000 Byte wird eingehalten. Dies ist ein kontrollierter Ressourcenvergleich,
kein Nachweis verbesserter LCP-/INP-Feldwerte.

Das App-Abbild 1.41.51 ist rund **1.41 GB statt 11.62 GB** groß, etwa **87.9 % kleiner**. Das ist die Größe des Abbilds, keine Aussage über freigegebenen
Plattenplatz. Die bisherigen Abbilder bleiben für die Rücknahme erhalten.

## Rollout und Sicherung

Zuerst wurde die Java-API aktualisiert, anschließend das Backend und jede
Frontend-Replik einzeln. Erst nach gesunder Ersatzreplik wurde die nächste
ersetzt. Der einzelne Backend-Dienst hatte beim Wechsel eine kurze Neustartlücke.
Nach dem Wechsel wurden Nginx-Seiten-/Sitemap-Caches und Redis-Seiteneinträge
geleert. Der Redis-Datenabrufcache blieb erhalten. Danach wurde der Warmer
mit der neuen Version gestartet.

Quellstand, Patch, Prüfsummen, Bundle und vollständiges Quellarchiv sind gesichert.
Rücknahme-Tags auf VPS und Git bleiben erhalten. Temporäre Testcontainer und der
zusätzliche Build-Swap wurden entfernt; beide permanenten Swap-Dateien und die
Bootkonfiguration blieben erhalten. Keine Zugangsdaten stehen in den Berichten.
Der private GitHub-Remote wurde nicht aktualisiert; ein dortiger CI-Lauf wird
nicht als durchgeführt ausgewiesen.

- [Produktionsbeleg 1.41.51](deployment-1.41.51.json)
- [Öffentliche Browserabnahme](public-acceptance-1.41.51.json)
- [Prüfergebnisse und Grenzen](qa-1.41.51.json)
- [Vollständiger Quellstand](source-1.41.51.tar.gz)
- [Gesamtpatch gegenüber 1.41.36](release-1.41.51.patch)
- [Release-Manifest mit Prüfsummen](release-1.41.51.manifest.json)
- [Desktop-Screenshot](production-desktop-1.41.51.png)
- [Mobil-Screenshot](production-mobile-1.41.51.png)

## Was offen bleibt

1. **P1: Gültiger kommerzieller Open-Meteo-Schlüssel.** Der aktuell hinterlegte
   Schlüssel wird auch nach dem Rollout direkt vom Kundenendpunkt mit HTTP 400
   und „The supplied API key is invalid.“ abgelehnt. Java-Wetter-/Luftabrufe
   erhalten 400, die Web-Luftdatenroute 502. Der Schlüssel wurde nicht geändert.
   Der Nutzer hat mitgeteilt, dass der gültige Schlüssel derzeit nicht verfügbar
   ist. Nach dessen Bereitstellung sind die betroffenen Dienste mit der neuen
   Konfiguration zu starten und die echten Wetter-/Luftabrufe erneut abzunehmen.
   Vorhandene alternative Wetterquellen können die allgemeine Vorhersage liefern;
   Luft- und Pollendaten werden bei Ausfall als nicht verfügbar dargestellt.
2. **P2: Repräsentative echte p75-Feldwerte.** Die geschützte Auswertung liefert
   200 mit interner Berechtigung und 401 ohne Berechtigung. Erste kleine,
   teilweise noch keiner Geräteklasse zugeordnete Stichproben liegen vor.
   Sie tragen keinen belastbaren Vorher-/Nachher-Vergleich. LCP/INP müssen nach
   Route und Geräteklasse mit ausreichender Nutzung beobachtet werden.
   `p75UpperBound` bezeichnet die obere Histogrammgrenze, kein exaktes Perzentil.
3. **P2: Lastschutz nach dem kalten Cache beobachten.** Bei den vorausgehenden
   öffentlichen Prüfungen waren vor erfolgreichen Antworten kurzzeitige 429
   sichtbar; im abschließenden Lauf von 1.41.51 trat kein 429 auf.
   Ursache und Häufigkeit bei echter Nutzung sind weiter anhand von Proxy-
   und Laufzeitmessungen zu bewerten. Die Schutzgrenzen wurden nicht gelockert.

Die vereinbarten Code-Änderungen sind umgesetzt und ausgeliefert. Die drei
Betriebspunkte oben bleiben ausdrücklich offen; insbesondere sind die
kommerziellen Luft-/Wetterabrufe noch nicht vollständig funktionsfähig.
