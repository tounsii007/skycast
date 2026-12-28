# Auftrag: die Ortsschicht weltweit weiterpflegen

Dieser Text ist die Übergabe an Codex. Er nennt das Ziel, den genauen Stand, die Regeln, die uns
teuer waren, und was pro Land und pro Ort zu tun ist.

---

## 1. Das Ziel

Weathervio wurde am **02.10.2026** von Google AdSense mit der Begründung **„Minderwertige
Inhalte"** abgelehnt. Der Prüfcrawl las 189 Seiten; gemessen waren 18 Nachbarorte zu 88 %
wortgleich und 29 Länderseiten zu 96 %.

**Das Ziel ist nicht „mehr Text", sondern dass jede Ortsseite etwas sagt, was nur für diesen Ort
gilt.** Eine Seite ohne eigenen Absatz ist dünn; zwanzig Seiten mit demselben Absatz sind
schlimmer als dünn. Beide Fehler sind in dieser Aufgabe möglich, und der zweite ist der leichtere.

Der Prüfer liest den **englischen** Baum: ohne `Accept-Language` liefert `/` ein
`<html lang="en">`. Englisch hat darum Vorrang vor den 33 übrigen Sprachen.

---

## 2. Der Stand, genau

### Was es gibt

**`web/src/lib/seo/en-admin-copy.ts`** — die englische Verwaltungszeile. Sie ist die **letzte Tür**
der Portät-Kette und greift nur, wenn kein Korpus etwas sagt:

```
writtenProfile ?? enSituationPhrase(lang, city, cityLoc) ?? enAdminPhrase(lang, city, cityLoc)
```

* Sie wird an **genau einer Stelle** gerufen: `src/components/seo/CityWeather.tsx:1095`.
* Sie ist **englisch allein** (`if (lang !== "en") return undefined;`).
* Sie schlüsselt auf **`city.region`**, den admin1-**Slug** — nicht auf den Anzeigenamen.
* Stand v1.41.59: **72 Ländercodes**, 1.047 Einheiten, 11.231 Stadt-URLs (45,2 % des Sitemaps).

**23 Marktkorpora** (`*-city-copy.ts`) mit handgeschriebener Prosa, je mit einem **Sprachtor** —
darum schweigen sie auf Englisch alle, und darum existiert die Verwaltungszeile überhaupt.

**`web/scripts/audit-region-exonyms.mjs`** — der Detektor für falsch abgebildete Verwaltungsnamen.

### Was es NICHT gibt

* **Keine Verwaltungszeile auf den Nebenansichten.** Die 20 Ansichten (`weather`, `nowcast`,
  `pollen`, `air`, `uv`, `climate`, `history`, `longrange`, `besttime`, `heat`, `fire`, `mountain`,
  `solar`, `wind`, `farming`, `soaring`, `confidence`, `flood`, `river`, `outdoor`) holen ihren Text
  je aus dem eigenen Korpus (`usCityCopy("air", …)` usw.). Wo kein Korpus ist, ist die Nebenansicht
  **stumm**.
* **Keine Verwaltungszeile in den 33 anderen Sprachen** (de es fr it pt nl pl ru uk ro el sk sv fi
  nb bg hr lv et ca is tr ar cs hu da sl lt fa ja zh ko vi).

### Die offenen Flächen, gemessen am 13.10.2026

| Fläche | Umfang |
|---|---|
| **125 Länder ohne jede Schicht** | 2.911 Stadt-URLs (11,7 %) — vollständige Liste in `auswertung/` |
| **11 Länder mit Korpus, aber ohne Verwaltungszweig** | US 2.142 (Korpus 1.944) · GB 586 (476) · EG 219 · AU 161 (157) · FI 60 · LY 46 · CH 44 · AT 44 · MR 18 · EH 4 |
| **Nebenansichten in Ländern ohne Korpus** | 20 Ansichten × ~13.600 Seiten |
| **33 Sprachen** | je nach Sprache verschieden |

**Die beste Wirkung je Aufwand haben die 11 Korpusländer ohne Zweig**: für die USA sind es nach
Korpusgröße gerechnet ~200 Seiten, für Großbritannien ~110 — mehr als jedes einzelne der 125
offenen Länder, und ein Zweig fängt sie alle auf.

---

## 3. Die Regeln. Jede einzelne ist bezahlt

### 3.1 Die Menge MESSEN, nicht abschreiben

```
node web/scripts/../../<pfad>/regionen-sammeln.mjs <cc> <west> <sued> <ost> <nord> <schritt>
```
Die Kachelabfrage geht über `/api/map/places` (roh, liefert `region` als Slug), 900 ms Pause,
`z=11`, `cap=500`. **Die Zahl der Slugs gegen die amtliche Zahl prüfen** — stimmt sie, ist die
Tabelle vollständig. Alle 45 bisher bearbeiteten Länder trafen sie.

* **Eine abgeschriebene Liste ist am Tag des Abschreibens veraltet.** Indonesien hat seit 2022/23
  **38** Provinzen statt 34; `south-papua` ist mit 550 Orten die zweitgrößte Einheit des Landes.
  Eine 34er-Liste hätte tausend Orte stumm gelassen — und wäre grün geblieben.
* **Den Rahmen WEIT setzen.** Kolumbien lieferte mit −80° West **32** Slugs, und 32 sah nach „32
  Departements" richtig aus. In Wahrheit fehlte `san-andres-y-providencia` (81,7° West) und Bogotá
  war mitgezählt. Erst −82° gibt 33. **Die gefährlichste falsche Zahl ist die, die mit der
  erwarteten übereinstimmt.**
* **Und der `cap` kann eine ganze Einheit verdecken, auch bei weitem Rahmen.** Die USA lieferten
  mit Schritt 8° **50** Slugs, und 50 sah nach „50 Staaten" aus — es waren 49 Staaten und der
  District of Columbia: **Vermont fehlte.** In denselben Kacheln füllten Massachusetts (592 Orte)
  und New Hampshire (528) den `cap=500`, und Vermonts 510 Orte fielen heraus. **In dichten
  Gebieten den Schritt verkleinern** (1° genügte) und das Ergebnis nie für bestätigt halten, nur
  weil die Zahl passt. Zweimal dieselbe Lehre, zwei verschiedene Ursachen.

### 3.2 Den Anzeigenamen am Regions-Hub LESEN

`/weather/<land>/<region-slug>` druckt in seiner H1 `Weather in <Name>, <Land>`. **Auch
`noindex`-Hubs rendern** — es müssen nicht die indexierbaren sein.

* Der Speicher führt die **voll akzentuierte** Schreibung, die der Slug abwirft: „Iași", „Brașov",
  „Győr-Moson-Sopren", „Camagüey", „Sacatepéquez", „Thừa Thiên Huế".
* **Aber er ist nicht immer richtig**, und er ist nicht einheitlich.
* **`/weather/<land>/<slug>` kann eine STADTSEITE sein, nicht der Hub.** Drei kolumbianische Slugs
  (`narino`, `bolivar`, `cordoba`) lösen eine gleichnamige Gemeinde auf; das Erkennungsmerkmal ist
  der Klammerzusatz der Seite („Nariño (Antioquia)"). **Der Zusatz gehört nie in den Satz.**

### 3.3 DIE SCHARFE REGEL: Zeichenfehler berichtigen, Namen nicht ändern

**Berichtigt** werden fehlende Diakritika, Verstümmelungen und Formatfehler:

```
„Vysocina" → Vysočina       „Suchitepeque" → Suchitepéquez
„Telsiai"  → Telšiai        „Tharaka - Nithi" → Tharaka-Nithi
„Elegeyo-Marakwet" → Elgeyo-Marakwet
„Entre Rios" · „Tucuman" · „Biobio" · „Araucania" · „San Andres" · „Bogota"
```

**Nicht geändert** werden veraltete oder andere Namen:

```
VE `vargas`      bleibt „Vargas"          obwohl seit 2019 La Guaira
CD `bas-congo`   bleibt „Bas-Congo"       obwohl seit 2015 Kongo-Central
VN `thua-thien-hue-province` bleibt die PROVINZ, obwohl seit 2025 Municipality Huế
GR `west-greece` bleibt „West Greece"     nicht „Western Greece"
```

**Der Grund:** sonst tragen Fließtext und Breadcrumb derselben Seite zwei verschiedene Namen. Ein
veralteter Name ist ein Befund an den **Daten** und gehört dorthin, nicht in diese Schicht.

**Grenzfälle nach der Konsistenz IM LAND entscheiden.** „North West" für Haitis Nord-Ouest war
zweifelhaft — den Ausschlag gab, dass die Geschwisterdepartements („Sud-Est", „Nord-Est")
unübersetzt bleiben.

**Zwölf Namen auf einmal zu diakritisieren ist etwas anderes als ein fehlendes Hatschek.** Bei
Vietnam tragen 12 von 34 keine Diakritika; sie aus dem Gedächtnis zu setzen wäre eine
Namensänderung, denn jedes falsch gesetzte Zeichen ergibt einen anderen Namen. Dort bleibt die
Schreibung des Speichers, mit ihrer Ungleichmäßigkeit.

### 3.4 Die EBENE ist eine Tatsache, keine Formulierung

* Jammu and Kashmir und Ladakh sind seit 2019 **Unionsterritorien**.
* Die Philippinen führen auf admin1 ihre **17 Regionen**, nicht die 82 Provinzen. Belgien seine
  **drei Regionen**, nicht die zehn Provinzen. Irland seine **vier Provinzen**, nicht die 26
  Grafschaften.
* Myanmars Slugs tragen die Ebene **nur zur Hälfte**: `ayeyarwady` und `yangon` sind REGIONEN ohne
  `-region`, `rakhine` und `mon` STAATEN ohne `-state`. Wer sich auf das Suffix verlässt, gibt vier
  Einheiten die falsche Art.
* Gilgit-Baltistan ist keine Provinz, Isla de la Juventud keine, Bangkok keine, Kinshasa eine
  *ville-province*, Abidjan ein **autonomer** Distrikt.

### 3.5 Das Ebenenwort genau EINMAL

Der Slug oder der Name kann es schon tragen:

```
`gilan-province`   → „the Iranian province of Gilan"      nicht „… of Gilan Province"
„Olomouc Region"   → „the Olomouc Region"                 nicht „the region of Olomouc Region"
„Dhaka Division"   → „the Dhaka Division"                 nicht „… Division Division"
„Homyel' Voblasc'" → „the Homyel Region"                  „Voblasc'" IST das Ebenenwort
„Jeju-do"          → „the province of Jeju"               „-do" IST das Wort für Provinz
„South Moravian"   → „the South Moravian Region"           Adjektiv braucht sein Nomen
```

### 3.6 Der ARTIKEL ist je Name verschieden

Fünf südafrikanische Provinzen sind beschreibend und tragen ihn vor dem Namen („the Eastern Cape
province"), vier sind Eigennamen („the province of Limpopo"). „the Northwest Territories" ist ein
Plural. **Jede einzelne Vorlage ist für die eine Hälfte falsch** — dann gehört der GANZE Satzteil
in die Tabelle, nicht nur der Name.

### 3.7 Das LAND dazusagen, wo der Name doppelt vorkommt

„the Pakistani province of Punjab" gegen „the Indian state of Punjab" — beide stehen im Sitemap.
Und drei Dinge können gleich heißen: Mexikos `mexico` ist der Bundesstaat, `mexico-city` die
Hauptstadt, und keines von beiden ist das **Land**. Ebenso `lima-region`/`lima-province`,
`zagreb`/`zagreb-county`, `kyiv-city`/`kyiv-oblast`, `minsk`/`minsk-city`,
`buenos-aires`/`buenos-aires-fd`, `sofia`/`sofia-capital`. Die **Ebene** muss sie trennen.

### 3.8 `bare` schaltet stumm — nicht zu weit und nicht zu eng fassen

`Admin.bare` ist der blanke Name **nur für die Tautologie-Prüfung**. Sie normalisiert Diakritika
weg, darum greift sie auch bei „Hamadān" gegen „Hamadan" und bei „Gambela" gegen „Gambēla".

* **Zu weit:** für Nigerias Hauptstadtterritorium stand `bare: "Abuja"` — damit war Abuja stumm,
  obwohl Abuja im Territorium *liegt*. Das ist eine Auskunft, keine Tautologie.
* **Zu eng:** bei `davao-region` ist `bare` absichtlich nur „Davao", damit „Davao lies in the Davao
  Region" nicht entsteht.
* **Beim Gebiet Minsk** ist `bare` „Minsk Region" und nicht „Minsk", sonst wäre jeder Ort namens
  Minsk im Gebiet stumm — die Stadt liegt dort gar nicht.

### 3.9 Ein unbekannter Slug sagt NICHTS

Eine erfundene Ebene ist schlimmer als Schweigen. `return undefined`.

### 3.10 Der Wächter führt die Slugs EINZELN auf

Niemals als Schleife über die eigene Tabelle — die wäre immer grün. Die Liste ist lang; sie ist der
Preis dafür, dass eine fehlende Einheit nicht still durchgeht. Zusätzlich **die Einheiten
namentlich prüfen, die es NICHT mehr gibt** (Norwegens neun abgeschaffte Fylker, Kongos elf alte
Provinzen, Vietnams 2025 aufgelöste Provinzen).

### 3.11 Mutationen prüfen — und prüfen, dass der Eingriff eingreift

Je Änderung mindestens vier Mutationen, und jede muss fallen. **Ein Eingriff, der nichts ändert,
beweist nichts:** `String.replace` ersetzt nur das erste Vorkommen, und in dieser Datei steht das
oft im **Kommentar** über der Tabelle. `s === n` schützt nur davor, dass *gar nichts* ersetzt wird.
Das Muster so wählen, dass es nur im Code passt (die ganze Tabellenzeile samt `bare`).

### 3.12 Ein Test, der die ZURÜCKHALTUNG festhält, ist so wichtig wie einer für den Fix

Sonst ist sie später nicht von Nachlässigkeit zu unterscheiden. Beispiele im Bestand: „bas-congo
wird NICHT zu Kongo-Central", „Vargas wird NICHT zu La Guaira", „Huế bleibt Provinz",
„vietnamesische Diakritika werden NICHT ergänzt".

---

## 4. Arbeitsschritte JE LAND

1. **Messen.** Kachelabfrage, Rahmen weit. Slugzahl gegen die amtliche Zahl. Stimmt sie nicht,
   erst den Rahmen prüfen, dann die amtliche Zahl, dann aufhören und berichten.
2. **Alle Namen am Hub lesen.** Keinen ableiten. Netzwerkfehler sichtbar machen (`FEHLER fetch
   failed` statt leerer Name) und nachlesen.
3. **Die Ebene je Einheit festlegen** — als Tatsache, nicht aus dem Slug geraten.
4. **Den ganzen Satzteil in die Tabelle schreiben**, wo Artikel oder Ebenenwort uneinheitlich sind.
5. **`bare` setzen**, nach 3.8.
6. **Zweig verdrahten** in `admin()`.
7. **Wächter schreiben**: Abdeckung (alle Slugs einzeln), die Besonderheiten je Land, die
   Zurückhaltungen, und die Einheiten, die es nicht mehr gibt.
8. **Mutationen fahren** (≥4, alle müssen fallen; Eingriff im Code, nicht im Kommentar).
9. **`npx tsc --noEmit`, `npx eslint`, alle `en-admin`-Wächter.** Bei Änderungen an geteilten
   Funktionen (`place-i18n`) die **volle Suite** — sie bedient 34 Sprachen.
10. **Version bumpen** (vier Stellen, Reihenfolge: erst `git merge --ff-only origin/main`, dann
    bumpen), Bericht nach `auswertung/`, Commit auf `main`.

## 5. Arbeitsschritte JE ORT

Pro Ort ist **nichts von Hand zu tun**. Der Satz entsteht aus `city.region`. Was je Ort zu prüfen
ist, prüft der Wächter:

* **Trägt der Ort eine Region?** Wenn nicht (es gibt solche Zeilen — die Insel Bitra in Indien,
  Chongming in China), schweigt die Schicht. Richtig so.
* **Heißt der Ort wie seine Einheit?** Dann schweigt sie über die Tautologie-Prüfung. Prüfen, dass
  ein **anderer** Ort derselben Einheit den Satz bekommt — das ist der Test, der den Unterschied
  zwischen „richtig stumm" und „kaputt" zeigt.
* **Ist der Ort geschattet (`shadowed`)?** Dann schweigt sie.

---

## 6. Die Nebenansichten — und die Gefahr, es schlimmer zu machen

**Die Verwaltungszeile existiert dort nicht**, und sie darf **nicht** einfach dorthin kopiert
werden.

Der Grund ist der Bescheid selbst: derselbe Satz auf 20 Ansichten desselben Orts sind **20
wortgleiche Absätze** auf 20 URLs — genau das Muster, das „minderwertige Inhalte" heißt. Die
Hauptseite und `/climate/<ort>` würden dann denselben Satz tragen.

**Die Regel für Nebenansichten:**

1. **Entweder** die Ansicht sagt etwas, das nur für **diese Ansicht** gilt — so wie die Korpora es
   tun (`usCityCopy("air", …)` spricht über Luftgüte, nicht über Verwaltung). Eine Verwaltungszeile
   auf `/air-quality/<ort>` sagt nichts über Luftgüte.
2. **Oder** sie schweigt.

**Was stattdessen zu tun ist**, wenn eine Nebenansicht Fläche gewinnen soll: prüfen, ob die
Ansicht aus den **Daten, die sie ohnehin zeichnet**, einen Satz bilden kann, der nur dort gilt —
der Monat mit dem höchsten Wert, die Spanne, die Station. Das ist Arbeit je Ansicht, nicht je Ort,
und sie ist nur dort lohnend, wo die Ansicht **indexierbar** ist.

**Vorher die Indexfrage stellen.** Neun Ansichten sind weltweit `noindex`, die übrigen erst ab
50.000 Einwohnern. Ein Satz auf einer toten Route ist verlorene Arbeit — das ist hier schon
passiert (ein italienischer Ansichtstitel stand drei Wochen auf einer `noindex`-Route).

---

## 7. Die 33 Sprachen — und warum Englisch zuerst kommt

**Die Zeile ist englisch allein** (`lang !== "en"`). Eine Übersetzung ist möglich, aber sie ist
teurer als sie aussieht:

* **Die Ebenenwörter sind je Sprache andere Wörter**, und je Land. „the Indian state of Assam" wird
  auf Deutsch „der indische Bundesstaat Assam", auf Französisch „l'État indien d'Assam" — mit
  Artikel, Genus und Kasus.
* **Der Kasus an der Naht ist der häufigste Fehler dieser Codebasis.** Belegt: „Pogoda w Zakopane"
  stand in jeder polnischen H1; der russische Satz braucht den Lokativ; die Türkei brauchte eine
  eigene Hâl-Ek-Maschine mit 191 handgeprüften Fällen. **Vier Grammatikfehler fand erst das LESEN
  des gezeichneten Textes, bei 33 grünen Wächtern.**
* **Der Artikel vor einem Platzhalter stimmt nie für alle Werte** — „a {state}" wurde „a Arizona"
  und lief seit der ersten US-Kampagne mit.

**Die Reihenfolge:**

1. Englisch vollständig (die 125 Länder + die 11 Korpusländer ohne Zweig). Das liest der Prüfer.
2. Danach **eine** weitere Sprache als Pilot, mit eigener Messung der Nachfrage: trägt die Sprache
   überhaupt indexierbare Seiten in diesen Ländern?
3. Erst wenn der Pilot am **gezeichneten Text** gelesen und richtig ist, die nächste.

**Nicht** 33 Sprachen auf einmal. Ein falscher Kasus multipliziert sich mit der Zahl der Orte.

---

## 8. Was NICHT zu tun ist

* **Nichts erfinden.** Keine Einwohnerzahl, keine Lage, keine Klimaaussage, die nicht aus den Daten
  des Orts kommt. „The city lies" stand auf 1.944 US-Orte, darunter Dörfer — 83 % nicht ableitbar.
* **Die Ortsklasse nicht behaupten** („the town", „the city"), wenn sie nicht in den Daten steht.
* **Keine Tageszahl im Fließtext** einer Ansicht, deren Raster eine andere Zahl trägt — sie
  etikettiert das Raster, ob man will oder nicht.
* **Nicht mehrere Sonden gleichzeitig** gegen die Produktion laufen lassen. Die eigene Sonde wird
  gedrosselt (63 von 2.039 Hubs waren so unlesbar), Googlebot nicht.
* **Nicht deployen.** Das Ausrollen geschieht nur auf ausdrückliche Ansage des Betreibers.
* **Keine Produktionsdatenbank schreiben.** Befunde an den Daten werden berichtet, nicht behoben.

---

## 9. Abnahme je Commit

```
npx tsc --noEmit                     0 Fehler
npx eslint <geänderte Dateien>       0 Befunde
npx vitest run <alle en-admin-Wächter>
≥4 Mutationen, alle fallen
bei geteilten Funktionen: volle Suite (843 Dateien, ~13.200 Tests, 0 Zeitdeckel)
```

Ein grüner Lauf **allein** heißt Laufzeit, nicht Befund. „Test timed out" ist kein Befund — ein
Befund nennt einen erwarteten und einen erhaltenen Wert. Und ein Zeitdeckel-Befund gilt nur aus
einem **ruhigen, vollen** Lauf: 18 angebliche Deckel waren die eigene Parallellast.

**Commit:** Betreff mit Versionsmarke, Rumpf nennt die Messung (Ortszeilen, Slugzahl, amtliche
Zahl), die Besonderheiten, die Zurückhaltungen und die Mutationen. Direkt auf `main`, keine
Feature-Branches.

---

## 10. Die Reihenfolge, die ich empfehlen würde

0. ~~Die Korpuslaender ohne Zweig~~ — **erledigt in v1.41.61**: EG 27 · LY 22 · CH 26 · AT 9 ·
   MR 15 · AU 8 · FI 18. Die **Westsahara** bekommt bewusst nichts (null admin1-Slugs). Dabei
   zwei Regeln dazugelernt: `bare` wird gegen die Schreibung der **Ortsliste** geprueft (nicht die
   des Hubs), und die amtliche Zahl darf **kleiner** sein als die Landesliste (Åland traegt AX).
1. ~~US und GB~~ — **erledigt in v1.41.60**, mit einer Einschränkung: für die USA (50 Staaten +
   DC) ist die Zeile eine Auskunft, für GB sind es nur die **vier Nationen**, und „Harrogate lies
   in England" ist nahe an keiner Auskunft. **Für GB steht die eigentliche Arbeit noch aus: die
   ~110 fehlenden Korpuseinträge**, also echte Prosa mit geprüften Fakten. Die Zeile verhindert
   dort nur das Schweigen.
2. **EG, AU, FI, LY, CH, AT, MR, EH** — der Rest der Korpusländer ohne Zweig.
3. **Die 23 Länder ab 50 Seiten** (1.604 URLs): UZ IQ UG GH IL SA MG CM SY KP KZ SD HK TW ZM LK ML
   EC SN SG BJ BF AE.
4. **Die 28 Länder mit 20–49 Seiten** (800 URLs).
5. **Die 74 Länder unter 20 Seiten** (507 URLs) — hier lohnt eine Sammelmessung mehrerer Länder je
   Durchgang.
6. Erst danach die Nebenansichten (nach Abschnitt 6) und die Sprachen (nach Abschnitt 7).

Die vollständige Länderliste mit Umfang steht in diesem Verzeichnis. Die bisherigen 19 Iterationen
sind dort einzeln berichtet; sie sind die Vorlage für Ton und Prüftiefe.
