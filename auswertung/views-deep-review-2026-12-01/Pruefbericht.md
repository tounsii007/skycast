# Prüfung weiterer Ansichten · Weathervio 1.41.67

15 reguläre Chrome-Fälle in zehn Sprachen, ergänzt um Ortsnavigation, Sprachwechsel, Diagramme und einen PDF-Export. Gerätebreiten von 320 bis 1440 px, Hell- und Dunkelmodus. Die Anwendung lief lokal mit gekennzeichneten Beispieldaten.

| ID | Priorität | Beobachtung | Ansatz für die Korrektur |
|---|---|---|---|
| V1 | Hoch | In der Pariser Langfristansicht bleiben bei reduzierter Bewegung alle 16 Temperaturbalken bei 0 px. React meldet einen Unterschied zwischen Server- und Browserdarstellung. Beim Kontrolllauf ohne Bewegungsreduktion erscheinen die sichtbaren Balken. | Die fertige Balkengeometrie im Server-HTML ausgeben und die Animation darauf aufbauen. |
| V2 | Hoch | In der Stundentabelle wird im Mitternachtstest die vorige Stunde als „Jetzt“ markiert. In FR mit imperialen Einheiten zeigt sie −2°, während die Stundenleiste die aktuelle Messung 55° zeigt. Die lokale Stunde 00:00 steht noch unter dem Vortag. | Dieselbe Stunden- und Ortszeitlogik für Tabelle, Auswahl und Datumstrennung nutzen. |
| V3 | Hoch | Auf der Pariser Wetterseite mit gespeichertem Berlin führt der Sidebar-Link zur Berliner Langfristprognose. Der gleich beschriftete Link im Seiteninhalt führt nach Paris. Beide Linkziele sind ortsbezogen. | Ortsbezogene Links am gerade angezeigten Ort ausrichten oder den Zielort ausdrücklich benennen. |
| V4 | Mittel | CSV exportiert UTC-Uhrzeiten ohne Datum oder Zeitzone. Die erste Zeile beginnt im Test mit 22:00, obwohl sie vor Ort 23:00 entspricht. In der 48-Stunden-Datei wiederholen sich Uhrzeiten. | Vollständige Zeitstempel mit ausgewiesener Zone exportieren. |
| V5 | Mittel | Bei 1,2 mm Niederschlag und geliefertem Rohwert 0 zeigt die Stundenkarte ≈80 %, die Tabelle 80% und die CSV 0. Die Anzeige trennt gemeldete und abgeleitete Werte uneinheitlich. | Herkunft der Regenwahrscheinlichkeit kennzeichnen und den gemeinsamen Prozentformatierer verwenden. Falls Rohwerte exportiert werden, deren Bedeutung ausweisen. |
| V6 | Mittel | Im arabischen PDF-Download besteht die Überschrift aus Fragezeichen. Die Spaltenüberschriften sind englisch. | Unicode und RTL für einen lokalisierten PDF-Export unterstützen oder bewusst eine durchgehend lesbare ASCII-Fassung anbieten. |
| V7 | Mittel | Beim Öffnen des Exportmenüs per Enter bleibt der Fokus auf dem Auslöser. Pfeil runter bewegt ihn weder in FR noch in AR zur ersten Aktion. Der CSV-Download per Klick funktioniert. | Fokus und Tastennavigation passend zur Menürolle ergänzen. |
| V8 | Mittel | Bei 390 px steht der UV-Wert ohne sichtbare Spaltenüberschrift. Die arabische Desktop-Tabelle hat im Accessibility Tree mehrere namenlose Icon-Spalten und Überschriften, die nur aus °, % oder mm bestehen. | Sichtbarkeit zwischen Kopf und Datenzelle abstimmen. Lokalisierte Langnamen für Icon-Köpfe bereitstellen. |
| V9 | Mittel | Auf den französischen und japanischen Ortswetterseiten und der Pariser Langfristansicht meldet die automatische Prüfung horizontal scrollbare Bereiche ohne Tastaturfokus. | Statische Prognoseverläufe bei Überlauf als benannte, fokussierbare Scrollbereiche bereitstellen. |
| V10 | Mittel | Im Langfristdiagramm und im Konfidenzkegel bleibt der zugängliche Wert nach Home und End gleich. In HU und AR gibt es zwar eine alternative Datenliste, das ausgewählte Datum und sein Wert werden aber nicht am Bedienelement vermittelt. | Den ausgewählten Tag und Wert zugänglich ausgeben. |
| V11 | Mittel | In FR mit imperialen Einheiten zeigt die Stundendetailkarte 0,05 in, die Tabelle daneben 1,2 mm. Der Temperaturkopf zeigt nur °. Sichtweite im Desktop-Code bleibt fest in km. Metric-SI im Datenexport ist separat beabsichtigt und in den CSV-Köpfen angegeben. | Sichtbare Tabelle konsequent nach der Einheiteneinstellung formatieren. Export-Einheiten separat ausweisen. |
| V12 | Niedrig | Beim Sprachwechsel FR → DE auf der Karte gehen URL-Sprunganker verloren. Windebene, Städteschalter, gespeichertes Berlin, Einheiten und Dunkelmodus blieben erhalten. | Beim Sprachwechsel neben Pfad und Query auch den Hash erhalten. |

Die polnische Stundenansicht zeigte beim simulierten Ausfall einen lokalisierten Fehler mit Wiederholungsoption. In der polnischen Warnansicht führte Wiederholen nach simuliertem Ausfall zur Beispielwarnung. Die CSV enthielt 48 Datenzeilen, obwohl die Tabelle zunächst nur fünf anzeigte. Auf Dokumentebene wurden in den 15 regulären Fällen weder horizontale Überläufe noch sichtbare Übersetzungsschlüssel gefunden.

## Nachweise

- [Browserfälle einschließlich Stundentabelle, Karte und Warnungen](browser.json)
- [Ortsbezogene Sidebar-Links und Karten-Sprachwechsel](navigation.json)
- [Diagramme mit und ohne Bewegungsreduktion](charts.json)
- [Arabischer Langfristtest mit Ensemble-Beispieldaten](charts-ar-recheck.json)
- [Arabischer PDF-Export und zugängliche Tabellenspalten](export-probe/browser.json)
- [Französischer CSV-Export](hourly-fr.csv)
- [Pariser Diagramm bei reduzierter Bewegung](screens/paris-reduced-chart.png)
- [Pariser Diagramm mit normaler Animation](screens/paris-motion-chart.png)

Die Regen-, Warn- und Ensemblefälle nutzen kontrollierte Beispieldaten. Die Prüfung deckt keine Live-Radar-Abdeckung, aktuelle amtliche Warnlage oder KI-Antworten ab. Die Barrierefreiheitsbefunde beruhen auf Tastaturprüfung, Accessibility Tree und automatisierten Scans. Der erste arabische Ensemble-Durchlauf wartete zu lange auf die Hydration und wurde isoliert erfolgreich wiederholt.

Der Anwendungscode wurde nicht geändert. Die Vorschau wurde nach der Prüfung gestoppt.
