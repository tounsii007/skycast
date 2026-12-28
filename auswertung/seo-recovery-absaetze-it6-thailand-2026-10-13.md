# Absatz-Iteration 6 — Thailand (237)

**13.10.2026 · v1.41.46 · `lib/seo/en-admin-copy.ts`**

    12 Kacheln (97-106° O, 5-21° N)   881 Ortszeilen   77 Slugs   1 ohne Region

77 ist genau Thailands Zahl: **76 Provinzen + Bangkok**. Bangkok ist keine Provinz, sondern ein
Sonderverwaltungsgebiet, und steht darum außerhalb der Tabelle.

## Die Tabelle ist erzeugt, nicht abgeschrieben

76 Zeilen von Hand abzuschreiben wäre genau die Stelle, an der ein Buchstabe verrutscht. Die
Tabelle ist darum **aus den gemessenen Slugs erzeugt** — jeder Anzeigename ist die
Titelschreibung seines eigenen Slugs — und danach durchgelesen. Dass Name und Slug zusammengehören,
hat einen zweiten Grund: die Seite druckt den Regionsnamen auch im Breadcrumb, und zwei
Schreibungen derselben Provinz auf einer Seite wären schlimmer als eine unübliche.

Genau **ein** Slug trägt ein `-province`-Suffix (`ranong-province`), das abgeworfen wird.

## Was Thailand von Indien unterscheidet

**Sehr viele thailändische Provinzen heißen wie ihre Hauptstadt** — Chiang Mai, Phuket, Krabi,
Trat, Rayong, Lampang, Nan, Phrae, Tak, Trang, Surin, Yala, Satun, Songkhla und weitere. Für
*diese* Orte schweigt die Schicht über die Tautologie-Prüfung, weil der Satz dort keine Auskunft
wäre. Hang Dong in Chiang Mai bekommt ihn.

Die Zeile gewinnt hier also weniger Seiten als in Indien, und das ist richtig so: lieber ein
Absatz weniger als ein leerer.

Das Landeswort steht wie überall in dieser Reihe dabei — „the Thai province of Trang", nicht „the
province of Trang".

## Wächter

Sechs Zusicherungen, alle 77 Slugs einzeln aufgeführt. Die Liste ist lang; sie ist der Preis
dafür, dass eine fehlende Provinz nicht still durchgeht. Vier Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| `-province`-Suffix durchgereicht („Ranong Province") | fällt |
| Bangkok als Provinz bezeichnet | fällt |
| Landeswort entfernt | fällt (3 Tests) |
| eine Provinz fällt aus der Tabelle | fällt (2 Tests) |

## Stand der Reihe

    IN 2.688 / 36   CN 1.696 / 31   ID 425 / 38   PH 427 / 17
    IR   321 / 31   PK   313 /  7   UA 283 / 27   MY 278 / 16
    TH   237 / 77
    ---------------------------------------------------------
    6.668 Stadt-URLs, 280 Einheiten, neun Länder (v1.41.41-.46)

**26,8 %** aller 24.843 Stadt-URLs, und sie lagen fast alle im asiatischen Block — der mit 15,1 %
der dünnste von allen war. Als nächstes der afrikanische Block (3.204 URLs, 22,4 %): Südafrika
(225), Nigeria (212), Äthiopien (208), Tansania (147).
