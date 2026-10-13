# Absatz-Iteration 17 — Vietnam (262) und Äthiopien (208)

**13.10.2026 · v1.41.57 · `lib/seo/en-admin-copy.ts`**

Beide Länder waren **zwei Iterationen lang aufgeschoben**, jeweils mit demselben Grund: ich wollte
erst am gezeichneten Text sehen, welche Schreibung und welche Ebene die Seite selbst führt. Genau
das ist seit Iteration 12 möglich — auch `noindex`-Hubs rendern. Nachgeholt.

    VN   674 Ortszeilen   34 Slugs   die Zahl NACH der Reform von 2025 (vorher 63)
    ET 1.103 Ortszeilen   14 Slugs   nach den Umgliederungen 2020-2023

## Vietnam: die Slugmenge ist aktuell, die Namen sind es nicht ganz

**Zwei Befunde, und bei beiden habe ich mich zurückgehalten:**

**1. `thua-thien-hue-province` druckt „Thừa Thiên Huế"** — den Namen der *Provinz*. Seit 2025 ist
das die Municipality Huế. Der Speicher ist hier hinterher, und nach der Regel dieser Reihe wird ein
**Name nicht geändert**: gedruckt wird, was die Seite führt, und die Ebene folgt dem Slug. Als
Städte gelten darum nur die fünf, die der Speicher selbst so ausweist (`hanoi`,
`ho-chi-minh-city-hcmc`, `da-nang-city`, `can-tho-city`, `hai-phong`).

**2. Zwölf der 34 Namen tragen keine Diakritika, 22 die vollen** — „Quang Tri" und „Dak Lak" neben
„Quảng Ninh" und „Điện Biên". Zwölf vietnamesische Namen aus dem Gedächtnis zu diakritisieren ist
etwas anderes, als ein fehlendes Hatschek zu ergänzen („Vysočina"): **jedes falsch gesetzte Zeichen
wäre ein anderer Name.** Gedruckt wird die Schreibung des Speichers, mit ihrer Ungleichmäßigkeit.

Beides sind Befunde an den **Daten**, nicht an dieser Schicht. Ein Test hält die Zurückhaltung
fest — ohne ihn wäre sie später nicht von Nachlässigkeit zu unterscheiden.

Dass die Slugmenge aktuell ist, prüft der Wächter von der anderen Seite: die 2025 aufgelösten
Provinzen (`ha-nam`, `nam-dinh`, `binh-duong`, `ba-ria-vung-tau`, `soc-trang`) müssen **unbekannt**
bleiben.

## Äthiopien: vier Konventionen in einer Tabelle

Der Grund für den Aufschub, und das Lesen hat ihn bestätigt:

    south-west-ethiopia-peoples-region  „South West Ethiopia Peoples' Region"  Ebene IM Namen
    south-ethiopia-regional-state       „South Ethiopia Regional State"        Ebene IM Namen
    central-ethiopia-regional-state     „Central Ethiopia Regional State"      Ebene IM Namen
    sidama-region                       „Sidama"                               ohne
    gambela                             „Gambēla"                              MAKRON
    binshangul-gumuz                    „Bīnshangul Gumuz"                     MAKRON
    afar                                „Āfar"                                 MAKRON

Darum steht wie bei Südafrika und Tschechien der **ganze Satzteil je Zeile** — eine Vorlage ergäbe
„the South Ethiopia Regional State **Region**". Der Wächter zählt das Ebenenwort in allen 14
Sätzen.

**Die Makrons bleiben.** „Gambela" statt „Gambēla" wäre eine Namensänderung, nicht die
Berichtigung eines Zeichenfehlers. Addis Ababa und Dire Dawa sind Stadtstaaten und tragen gar kein
Ebenenwort.

Die vier jungen Einheiten von 2020 bis 2023 (Sidama, South West Ethiopia Peoples', South Ethiopia,
Central Ethiopia) sind alle vier dabei — eine ältere Liste hätte sie nicht gekannt.

## Ein Denkfehler, den der Test gefunden hat

Mein erster Makron-Test prüfte `enAdminPhrase("en", { name: "Gambela", region: "gambela" })` und
erwartete „Gambēla". Er kam **undefined** zurück — richtig so: die Tautologie-Prüfung normalisiert
das Makron weg, „Gambela" in Gambēla ist also namensgleich und schweigt. Der Test prüft jetzt mit
Itang, und die Zurückweisung des namensgleichen Orts steht ausdrücklich daneben.

## Wächter

Acht Zusicherungen, alle 48 Slugs einzeln. Sechs Mutationen fallen:

| Eingriff | Wächter |
|---|---|
| Huế zur Municipality gemacht | fällt |
| vietnamesische Diakritika ergänzt | fällt |
| Ebenenwort doppelt (Äthiopien) | fällt |
| Makron entfernt | fällt |
| Addis Ababa als Region | fällt |
| eine 2025 aufgelöste Provinz dazu | fällt |

## Stand der Reihe — achtunddreißig Länder

    10.379 Stadt-URLs, 894 Einheiten (v1.41.41 bis .57)
    = 41,8 % aller 24.843 Stadt-URLs, in siebzehn Iterationen
    157 Zusicherungen in siebzehn Wächterdateien, 83 Mutationen — alle fallen

Damit sind **beide Rückstellungen der Reihe abgearbeitet**. Als nächstes nach Größe: Myanmar (154),
Südkorea (142), Bangladesch (133), Kongo-Kinshasa (110), Peru (108), Côte d'Ivoire (106).
