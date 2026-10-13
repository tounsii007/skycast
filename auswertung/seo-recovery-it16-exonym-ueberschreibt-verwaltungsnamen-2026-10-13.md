# Iteration 16 — die Exonymtabelle benannte Verwaltungseinheiten nach fremden Orten

**13.10.2026 · `lib/place-i18n.ts`, `scripts/audit-region-exonyms.mjs`**

Aus Iteration 14 blieb ein Befund offen: `/weather/ireland/munster` druckt in H1 und
JSON-LD-Breadcrumb **„Münster, Ireland"**. Diese Iteration hat gemessen, wie groß die Klasse ist,
und sie behoben.

## Der Detektor

Ein Regions-Hub nennt seine Einheit **zweimal**, auf zwei Wegen:

    <title>   „<Name> Weather — …"          ROH aus dem Platzspeicher
    <h1>      „Weather in <Name>, <Land>"   durch `localizedRegion`

Gehen die beiden auseinander, hat die Exonymtabelle ersetzt. Das Maß ist dabei **„enthalten"** und
nicht „gleich": der Titel trägt das Ebenenwort mit („Kursk Oblast" gegen H1 „Kursk"), und das ist
gewollt. An 40 Hubs gegengeprüft liefert „gleich" 16 Treffer bei 15 Fehlalarmen, „enthalten" einen
Treffer und keinen Fehlalarm.

Das Werkzeug liegt jetzt im Repo: `scripts/audit-region-exonyms.mjs`.

## Eine Abweichung ist nicht automatisch ein Fehler

Das ist der Grund, warum die Liste zum **Lesen** ist und nicht zum automatischen Abarbeiten. Von
den Abweichungen ist die Mehrheit die Tabelle bei ihrer Arbeit:

    germany/baden-wurttemberg   „Baden-Wurttemberg" → „Baden-Württemberg"    RICHTIG
    germany/rheinland-pfalz     „Rheinland-Pfalz"   → „Rhineland-Palatinate" RICHTIG
    angola/luanda-norte         „Luanda Norte"      → „Lunda Norte"          RICHTIG (Tippfehler!)
    switzerland/saint-gallen    „Saint Gallen"      → „St. Gallen"           RICHTIG
    russia/mordoviya-republic   „Mordoviya Republic"→ „Mordovia"             RICHTIG

**Die Lösung war darum nicht, die Tabelle für Regionen abzuschalten** — sie berichtigt auch Fehler
des Speichers. Gesucht war die engere Regel.

## Die echten Fehler: ein fremder Ort als Name einer Einheit

    haiti/nord                      „Nord"              → „Northern State"      Sudans Staat
    burkina-faso/nord               „Nord"              → „Northern State"
    france/nord (Departement)       „Nord"              → „Northern State"
    sierra-leone/northern-province  „Northern Province" → „Northern (Bahrain)"  Ort in Bahrain
    malawi/northern-region          „Northern Region"   → „Northern (Bahrain)"
    uganda/northern-region          „Northern Region"   → „Northern (Bahrain)"
    zambia/northern-province        „Northern Province" → „Northern (Bahrain)"
    rwanda/northern-province        „Northern Province" → „Northern (Bahrain)"
    ireland/munster                 „Munster"           → „Münster"             deutsche Stadt
    suriname/para-district          „Para District"     → „Pará"                Brasiliens Staat
    haiti/nord-ouest                „Nord-Ouest"        → „North West"          Südafrikas Provinz
    botswana/north-west             „North-West"        → „North West"
    cameroon/north-west             „North-West"        → „North West"

**Es sind mehr, als beim ersten Blick zu sehen war**, und sie verteilen sich auf nur drei Zeilen
der Tabelle: „Northern State" trifft jedes Land mit einem Departement „Nord", „Northern (Bahrain)"
jedes mit einer „Northern Province" oder „Northern Region", „North West" jedes mit einer
„North-West". Eine falsch gebundene Zeile ist also kein Einzelfall, sondern eine FLÄCHE.

## Der Lauf ist durch — und es kam keine vierte Zeile dazu

    geprueft 1.976 von 2.039 · Abweichungen 68 · nicht lesbar 63

**Die 63 nicht lesbaren waren mein eigener Fehler, nicht ein Befund:** ich hatte den Detektor neben
einer zweiten Sonde laufen lassen, und die Drosselung hat zugeschlagen — genau die Falle, die ich
mir notiert hatte („eigene Sonde wird gedrosselt, Googlebot NICHT").

**Nachgelesen, und zwar nur die 63** (ein neuer Volllauf wäre Verschwendung gewesen — die Liste der
gelesenen Hubs gegen das Sitemap geschnitten ergibt genau die Fehlenden):

    geprueft 63 · Abweichungen 4 · nicht lesbar 0

Damit sind **2.039 von 2.039 Hubs gemessen.** Zwei der vier sind wieder dieselbe Bahrain-Zeile
(`sri-lanka/northern-province`, `fiji/northern`) und nach dem Fix gegengeprüft richtig
(„Northern"). Die anderen zwei sind keine Kreuzfehler: `qatar/baladiyat-ad-dawhah` → „Doha" ist
richtig, und `saudi-arabia/al-jawf-region` → „Al Jawf (Saudi Arabia)" trägt den Klammerzusatz auf
seiner **eigenen** Seite, wie Bahrain.

**Endstand: 17 Kreuzfälle, alle auf den fünf gebundenen Zeilen. Keine sechste.**

**Fünfzehn Kreuzfälle, und alle fallen auf die fünf gebundenen Zeilen** — der letzte Fund war
`ghana/northern`, wieder „Northern (Bahrain)". Offline nach dem Fix gegengeprüft:

    Northern/GH · Northern Region/GH   → „Northern"        (war „Northern (Bahrain)")
    Northern Province/ZM · /RW         → „Northern"
    North-West/CM · /BW                → „North-West"      behalten ihre eigene Form
    Northern/BH                        → „Northern (Bahrain)"   das eigene Land behält ihn

Bilanz: **elf echte Kreuzfehler behoben**, drei Bindestrich-Fälle normalisiert, Bahrains eigener
Name unberührt. **Keine vierte falsch gebundene Zeile** — die Klasse ist damit geschlossen, soweit
die 1.976 Hubs reichen.

Offen bleibt eine Kosmetik, die kein Kreuzfehler ist: `zambia/north-western` wird weiter zu
„North Western" (Bindestrich zu Leerzeichen), und `bahrain/northern` trägt auf seiner **eigenen**
Seite den Klammerzusatz „(Bahrain)". Beides ist dieselbe Einheit, nur unschön geschrieben — und
nach der Regel dieser Reihe wird ein Name nicht geändert, nur ein Zeichenfehler berichtigt.

Alle auf dem **englischen** Baum, in H1 **und** im JSON-LD-Breadcrumb indexierbarer Seiten.

## Zwei Wurzeln, und die Messung hat sie getrennt

Das war der entscheidende Schritt. Offline nachgemessen:

    localizedCity("Nord", "en", "HT")    →  „Nord"            RICHTIG
    localizedRegion("Nord", "en", "HT")  →  „Northern State"   FALSCH

Die **Stadt**tabelle fragt seit längerem nach dem Land (`appliesIn`, das `EXONYM_CC` liest). Die
**Regions**tabelle fragte **gar nicht** — die Bedingung fehlte allein auf diesem Weg. Und bei
„Munster" lag es an der zweiten Wurzel: die Zeile der deutschen Stadt hatte keine Länderbindung,
galt also überall.

Bemerkenswert: **auf Deutsch war derselbe Name richtig.** Die Zeile führt ein eigenes `de`, und nur
das englische Feld trug den fremden Ort. Ein Fehler, der nur eine Sprache trifft, und zwar die, die
der AdSense-Prüfer liest.

## Die Behebung

1. **`appliesIn` auch in `localizedRegion`** — an *beiden* Griffen in die Regionstabelle (exakt und
   nach dem Abwerfen des Ebenenworts). Ohne den zweiten kommt „Northern Province" wieder als
   „Northern (Bahrain)" heraus.
2. **Fünf fehlende Bindungen in `EXONYM_CC`**: `Northern State` → SD, `Northern (Bahrain)` → BH,
   `Münster` → DE, `Pará` → BR, `North West` → ZA.

Genau der Fall, für den diese Tabelle gebaut ist — ihr eigener Kommentar sagt es: „ein falscher
Treffer auf *Milan* benennt Milan, Tennessee um". Nur dass hier eine **Verwaltungseinheit**
umbenannt wurde.

**Bei „North West" war die Entscheidung nicht sofort klar** — es könnte auch eine Übersetzung sein.
Den Ausschlag gab die Konsistenz *innerhalb* Haitis: die Geschwisterdepartements bleiben
unübersetzt („Sud-Est", „Nord-Est", „Sud-Ouest", „Centre"), nur Nord-Ouest wurde englisch, und zwar
genau zum Namen einer anderen Verwaltungseinheit.

## Die Bindung nimmt nichts weg, sie ordnet zu

    Nord/SD        →  „Northern State"      Sudan behält seinen Namen
    Münster/DE     →  „Münster"             die deutsche Stadt behält ihren
    Pará/BR        →  „Pará"
    North West/ZA  →  „North West"

Ohne diese Hälfte wäre der Fix ein Verlust gewesen, und ein eigener Test verlangt sie.

## Wächter

`region-exonym-country.guard.test.ts`, fünf Zusicherungen. Vier Mutationen fallen — **einschließlich
des faulen Wegs**:

| Eingriff | Wächter |
|---|---|
| Bedingung am ersten Griff weg | fällt |
| Bedingung am **zweiten** Griff weg | fällt |
| die fünf Bindungen weg | fällt |
| ganze Regionstabelle abgeschaltet | fällt |

Die letzte Zeile ist die wichtigste: ein Test, der nur das Falsche verbietet, ließe sich später
durch Abschalten der ganzen Tabelle „erfüllen". Darum prüft derselbe Test, dass
Baden-Württemberg, Rhineland-Palatinate, Masovia und das deutsche „Kiew" **bleiben**.
