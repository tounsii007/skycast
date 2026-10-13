# Absatz-Iteration 15 — Nordmazedonien (25) und Belarus (38)

**13.10.2026 · v1.41.55 · `lib/seo/en-admin-copy.ts`**

    MK   436 Ortszeilen   71 Gemeinden
    BY   481 Ortszeilen    7 Einheiten (6 Gebiete + Stadt Minsk)

## Nordmazedonien: mein Verdacht war falsch, und das Nachzählen hat ihn widerlegt

Im letzten Bericht hatte ich geschrieben, admin1 sei dort die Gemeinde, der Satz also fast immer
eine Tautologie — nicht lohnend. **Die Verteilung sagt das Gegenteil:**

    makedonska-kamenica   60 Orte      kratovo   55      grad-skopje   44      kochani   22

Nur der **eine** namensgleiche Hauptort schweigt, alle übrigen bekommen ihren Satz. Auf 25
Stadtseiten kommen **71 Einheiten** — die höchste Vielfalt aller 36 Länder dieser Reihe.

**Drei Namen stehen kyrillisch im Speicher**: „Петровец", „Арачиново", „Старо Нагоричане" — auf
einer **englischen** Seite. Gedruckt wird die lateinische Umschrift, und zwar die, die der Slug und
die übrigen 68 Namen verwenden („ch" für č: Kochani, Chashka). Das ist kein anderer Name, sondern
dieselbe Einheit in der Schrift der Seite — dieselbe Klasse wie die 767 russischen Namen, die
umgekehrt **latein** gedruckt wurden. Der Wächter prüft, dass in keiner der 71 Zeilen ein
kyrillisches Zeichen steht.

## Belarus: zwei Namen, die keine Namen sind

**`homyel-voblasc` heißt im Speicher „Homyel' Voblasc'".** „Voblasc'" ist das belarussische
Ebenenwort, unübersetzt und mit Apostrophen. In einem englischen Satz steht darum „the Homyel
Region" — das Ebenenwort einmal, auf Englisch.

**`grodnenskaya` ist eine Adjektivform ohne Nomen.** Sie bekommt ihr Nomen („the Grodnenskaya
Region"), genau wie „South Moravian" in Tschechien. **Den Stamm ändere ich nicht** zu „Grodno" —
das wäre ein anderer Name, und die Regel der Reihe bleibt: Zeichenfehler berichtigen, Namen nicht
ändern.

**Und eine Feinheit, die ein Test festhält:** `minsk` ist das *Gebiet*, `minsk-city` die Stadt.
Bei der Stadt ist `bare` „Minsk", damit sie schweigt. Beim **Gebiet** ist `bare` dagegen
„Minsk Region" — sonst hätte die Tautologie-Prüfung jeden Ort namens Minsk im Gebiet stumm
geschaltet, obwohl die Stadt dort gar nicht liegt.

## Wächter

Acht Zusicherungen, alle 78 Slugs einzeln. Fünf Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| kyrillischer Name übernommen | fällt |
| Grad Skopje als Gemeinde | fällt |
| „Voblasc'" durchgereicht | fällt |
| Grodnenskaya zu „Grodno" umbenannt | fällt |
| `bare` beim Gebiet Minsk zu kurz | fällt |

## Stand der Reihe — sechsunddreißig Länder

    9.909 Stadt-URLs, 846 Einheiten (v1.41.41 bis .55)
    = 39,9 % aller 24.843 Stadt-URLs, in fünfzehn Iterationen
    148 Zusicherungen in sechzehn Wächterdateien, 71 Mutationen — alle fallen

## Parallel: der Exonym-Detektor läuft

Der Befund aus Iteration 14 (`/weather/ireland/munster` druckt „Münster") wird gerade über **alle
2.039 Regions-Hubs** gemessen. Der Detektor vergleicht den Namen aus dem `<title>` mit dem aus der
H1; wo der Titel den H1-Namen gar nicht enthält, hat die Exonymtabelle ersetzt.

Bei 391 geprüften Hubs sind es 9 Abweichungen — und sie gehen in **beide** Richtungen:

    sierra-leone/northern-province   Titel „Northern Province"  H1 „Northern (Bahrain)"   FEHLER
    ireland/munster                  Titel „Munster"            H1 „Münster"              FEHLER
    angola/luanda-norte              Titel „Luanda Norte"       H1 „Lunda Norte"          H1 ist RICHTIG
    zambia/north-western             Titel „North-Western"      H1 „North Western"        harmlos

Das verändert die Aufgabe: die Lösung ist **nicht**, die Exonymtabelle für Regionen abzuschalten —
sie berichtigt auch Fehler des Speichers. Gesucht ist die engere Regel: ein Verwaltungsname darf
nicht auf einen **anderen Ort** abgebildet werden. Die vollständige Zählung entscheidet, wie groß
die Klasse ist.
