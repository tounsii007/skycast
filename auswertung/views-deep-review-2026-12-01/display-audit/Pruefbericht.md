# Weitere Anzeigeprüfung · Weathervio 1.41.69

Acht Chrome-Fälle mit lokalen Beispieldaten im Prüfkandidaten, ergänzt um einen Gegenlauf im Haupt-Checkout. Getestet wurden 320–820 px Breite, Hoch- und Querformat, Hell- und Dunkelmodus sowie Ukrainisch, Persisch, Finnisch, Griechisch, Deutsch, Arabisch, Spanisch und Portugiesisch.

| ID | Priorität | Beobachtung |
|---|---|---|
| A1 | Hoch | In der Copilot-Ansicht liegt die Eingabemitte beim Ausrichten des Felds am unteren Fensterrand hinter der festen Mobilnavigation. Das wurde im ukrainischen Hellmodus bei 320 × 568 px und im persischen Dunkelmodus bei 360 × 640 px per Trefferprüfung und Screenshot bestätigt. |
| A2 | Hoch | Im Haupt-Checkout endet das arabische Einstellungsmenü bei 439 px, der Viewport bei 375 px. Datenschutz und Kontakt liegen unterhalb des sichtbaren Bereichs. End setzt den Fokus auf Kontakt, der Eintrag bleibt außerhalb des Bildes. Im Prüfkandidaten ist das Menü begrenzt und scrollbar. End bringt den Kontaktlink dort sichtbar ins Menü. |
| A3 | Mittel | Die Copilot-Kopfzeile kürzt Ort und Datenquelle auf eine Zeile. Ukrainisch hat bei 320 px 62 px Platz für 336 px Text, Persisch bei 360 px 129 px für 281 px. Die Angabe zu Open-Meteo verschwindet in beiden Fällen. |
| A4 | Mittel | Bei 320 px trennt die Mobilnavigation ukrainisch „Головна“ und „Прогноз“ vor dem letzten Buchstaben. Spanisch zeigt denselben Effekt bei „Previsión“ und „Copiloto“. |
| A5 | Mittel | Im arabischen Einstellungsmenü stehen die Gradzeichen des Einheitenschalters visuell an den falschen Positionen. Betroffen ist die Darstellung im Rechts-nach-links-Kontext bei 667 × 375 px. |
| A6 | Niedrig | Der spanische Suchhinweis in der Kopfzeile wird bei 320 px zusätzlich gekürzt. Der Text benötigt 257 px, die Zeile stellt 234 px bereit. |

Alle acht Kandidatenfälle kamen ohne horizontalen Seitenüberlauf und ohne sichtbare Übersetzungsschlüssel aus. Finnische und griechische Tablet-Navigation waren bei 800 beziehungsweise 820 px vollständig lesbar. Die automatische Prüfung meldete im scrollbar begrenzten arabischen Menü des Prüfkandidaten einen Hinweis zum Fokus. Die manuelle End-Taste brachte dort den Kontaktlink sichtbar in den Fokus.

## Nachweise

- [Messdaten aus acht Browserfällen](browser.json)
- [Einstellungsmenü im Haupt-Checkout](main/browser.json)
- [Copilot-Eingabefeld hinter der Navigation](screens/copilot-uk-mobile-composer-end.png)
- [Arabischer Einheitenschalter im Querformat](screens/hourly-ar-landscape-settings.png)
- [Spanische Mobilnavigation und Suchhinweis](screens/travel-es-mobile.png)

Die Anwendung wurde für diese Prüfung lokal mit Beispieldaten gestartet. Der Anwendungscode wurde nicht geändert. Die Vorschau wurde gestoppt.
