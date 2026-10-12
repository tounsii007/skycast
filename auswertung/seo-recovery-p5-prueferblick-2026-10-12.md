# P5 / Teil 15: Die Prüfer-Simulation — gegen den ausgelieferten Stand

Stand: 12.10.2026 · **ausgeliefert v1.41.21** · Besuch ohne Cookies, englische Browsersprache
und zusätzlich mit Googlebot-Kopfzeilen

Diese Simulation ist **erstmals sinnvoll**, weil das Deployment heute Vormittag stattgefunden hat.
Alles, was seither gebaut wurde (P1–P4, v1.41.22 bis v1.41.25), ist **nicht** Teil dessen, was hier
gemessen wurde.

---

## 1. Methode, und was sie nicht leisten konnte

Zwei Werkzeuge, weil keines allein reicht:

* **curl mit kontrollierten Kopfzeilen** für die Sprachverhandlung und den Seitentext — nur so
  lässt sich `Accept-Language: en-US` und „gar keine Kopfzeile" (so crawlt Googlebot) gezielt
  setzen.
* **Der Browser** für alles, was Server-HTML nicht zeigt: Konsolenfehler, Layout bei
  Telefonbreite, geladene Rahmen, Anzeigenplätze. Die Hausregel verlangt das, weil curl am
  10.10. drei Befunde übersehen hat.

**Grenze, die genannt gehört:** das Browserpanel verhandelt auf **Deutsch** und lässt sich hier
nicht auf Englisch stellen — jeder Aufruf landet auf `/de/…`. Die Render-Prüfungen sind daher am
deutschen Baum gemacht; sie betreffen Layout, Konsole und Anzeigencode, die sprachunabhängig sind.
Der englische Baum ist über curl geprüft.

---

## 2. Die Sprachverhandlung ist richtig

| Anfrage an `/` | Antwort |
|---|---|
| `Accept-Language: en-US,en;q=0.9` | **200**, `<html lang="en">`, vorgerendert |
| `Accept-Language: de-DE,de;q=0.9` | **307 → /de** |
| **keine Kopfzeile, Googlebot-UA** | **200**, `<html lang="en">`, Titel „Weather Today, 14-Day Forecast & Rain Radar" |

Der AdSense-Prüfer und Googlebot sehen also den englischen Baum. Das ist die Voraussetzung dafür,
dass die ganze englische Textarbeit überhaupt gelesen wird — und sie ist erfüllt.

### Ein Mangel an der Stelle: `Vary` nennt `Accept-Language` nicht

```
/  (en)   200   Cache-Control: s-maxage=1800, …   X-Cache-Status: HIT
          Vary: Accept-Encoding
          Vary: rsc, next-router-state-tree, …, Accept-Encoding
/  (de)   307 → /de                               X-Cache-Status: BYPASS
```

Die Antwort **variiert** nach `Accept-Language` (200 gegen 307), deklariert das aber nicht. In
der eigenen Schicht geht es gut, weil der Umleitungsfall den Cache umgeht (`BYPASS`). Für einen
**nachgelagerten** Cache — ein Firmenproxy, ein CDN davor — ist es falsch: der würde die
englische 200 für `/` an deutsche Besucher ausliefern und die Umleitung verlieren.

---

## 3. Der Befund dieser Runde: `/weather/<land>` zeigt einen fremden Weiler

Der naheliegendste Elternpfad einer Ortsseite — `/weather/germany` über
`/weather/germany/berlin` — ist **keine** Länderseite. Die Länderseite liegt auf
`/country/<slug>`. Der einsegmentige Pfad löst den Abschnitt stattdessen **als Ortsnamen** auf:

| URL | H1 | robots | Canonical |
|---|---|---|---|
| `/weather/germany` | Weather in **Germany, United States** | noindex | `/weather/united-states/germany` |
| `/weather/france` | Weather in **France, Mozambique** | noindex | `/weather/mozambique/france` |
| `/weather/japan` | Weather in **Japan, Indonesia** | noindex | `/weather/indonesia/japan` |
| `/weather/canada` | Weather in **Cañada, Mexico** | noindex | `/weather/mexico/canada` |
| `/weather/india` | Weather in **India, Gambia** | noindex | `/weather/gambia/india` |
| `/weather/australia` | Weather in **Australia, Cuba** | noindex | `/weather/cuba/australia` |
| `/weather/brazil` | Weather in Brazil, United States | **INDEX** | `/weather/united-states/brazil` |
| `/weather/mexico` | Weather in Mexico, Philippines | **INDEX** | `/weather/philippines/mexico` |
| `/weather/peru` | Weather in Peru, United States | **INDEX** | `/weather/united-states/peru` |
| `/weather/chile` | Weather in Chile, Ecuador | **INDEX** | `/weather/ecuador/chile` |
| **`/weather/egypt`** | Weather in **Goodyear, United States** | **INDEX** | `/weather/united-states/goodyear` |

**Sechzehn getestet, sechzehn treffen einen fremden Ort. Fünf sind indexierbar.**

Drei Dinge daran, nach Gewicht:

1. **Für den Index ist es entschärft, aber nicht sauber.** Alle elf zeigen mit `rel=canonical` auf
   die echte Zweisegment-Seite, die fünf indexierbaren also auch — Google konsolidiert sie. Es
   entsteht kein Duplikat im Index.
2. **Für einen Menschen und für einen Prüfer ist es verwirrend.** Wer `/weather/germany` tippt —
   und das ist der Pfad, den jede Ortsseite als Eltern suggeriert — bekommt eine Seite mit dem
   Titel „Germany Weather — Today, Hourly & 14-Day Forecast" über einen Weiler in den USA.
3. **`/weather/egypt` → „Goodyear" ist eine echte Fehlauflösung.** Hier trifft der lose
   Slug-Abgleich nicht einmal einen gleichnamigen Ort, sondern einen anders heißenden — wohl über
   die Alias-Tabelle. Das ist kein Grenzfall einer Namensgleichheit, sondern falsch.

### Vorgelegt, nicht umgesetzt

**Vorschlag:** ist der Abschnitt ein bekannter Länder-Slug, dann **301 auf `/country/<slug>`**.
Das Ziel existiert für alle 248 Länder (eigenes Sitemap, `/country/united-states` antwortet 200,
indexierbar, 193 Links, selbst-kanonisch), und der Pfad ist der, den Menschen und Crawler ohnehin
probieren.

**Warum nicht hier gemacht:** es ist eine Routing-Regel über rund 250 Slugs mit Crawl-Wirkung, und
der Auftrag verlangt für Umleitungen ausdrücklich eine Freigabe. Risiko ist gering (die Seiten sind
heute überwiegend noindex und zeigen schon per Canonical woanders hin), aber es ist eine Ansage.

**Separat davon ist `/weather/egypt` → Goodyear zu klären** — das ist ein Datenfehler in der
Alias- oder Fallback-Auflösung, keine Routing-Entscheidung.

---

## 4. Was der Prüferpfad sonst zeigt: der Textumfang ist nicht das Problem

Sichtbarer Text aus dem Server-HTML (Skripte, Stile und RSC entfernt), englischer Baum:

| Seite | Zeichen | h2 | Links | FAQ-Fragen |
|---|--:|--:|--:|--:|
| `/weather-cities` (Hub) | **11.687** | 8 | 800 | 5 |
| `/weather/united-states/new-york-city` | 9.748 | 16 | 144 | 7 |
| `/weather/united-states/cupertino` | 9.058 | 16 | 133 | 7 |
| `/weather/united-states/campbell` | 8.492 | 16 | 121 | 5 |
| `/weather/india/farakka` (klein) | 8.356 | 16 | 116 | 5 |
| `/weather/russia/luchegorsk` (klein) | 7.960 | 15 | 114 | 5 |
| `/uv-index/united-states/cupertino` | 5.130 | 8 | 113 | 3 |
| `/country/united-states` | 4.448 | 8 | 193 | — |
| `/pollen/germany/berlin` | 3.896 | 7 | 111 | 5 |
| **`/` (Startseite)** | **3.029** | **8** | **101** | **0** |

**Zwei Dinge daran sind bemerkenswert.**

**Die kleinen Orte sind nicht dünn.** Farakka (Indien) und Lutschegorsk (Russland) stehen am
Ende des letzten Sitemap-Chunks, sind also unter den kleinsten geführten Orten — und tragen 8.356
und 7.960 Zeichen, 15–16 Zwischentitel und fünf FAQ-Antworten. Das ist 92 % bzw. 88 % von
Cupertino. Die Sorge „die kleinen Orte sind leer" ist **gegenstandslos**; das Problem war immer
die Ähnlichkeit, nicht die Menge.

**Die Startseite ist die textärmste Seite der ganzen Stichprobe.** 3.029 Zeichen, keine FAQ, 101
Links. Für den Prüfer ist sie die erste Seite. Das ist kein Richtlinienverstoß, aber es ist die
schwächste Visitenkarte im Haus — und die einzige Seite der Liste, bei der eine Verbesserung
keinem Skalierungsproblem unterliegt, weil es sie genau einmal gibt.

**`/weather-cities/united-states` antwortet ehrlich 404** (nicht 200 mit noindex) — das ist
richtig: ein Soft-404 auf einem Pfad, der gar keine Route ist, wäre das Schlechtere.
`/weather/united-states` dagegen antwortet 200 mit `noindex` und „location not found" — das ist der
entworfene Soft-404-Wächter, den das Deploy-Skript ausdrücklich prüft.

---

## 5. Was der Browser zeigt, und curl nicht

Auf `/de/weather/united-states/campbell`, Telefonbreite 375 × 812:

```
Querscrollen            NEIN  (scrollWidth 375 = Viewport)
Konsolenfehler          KEINE
H1-Breite               343 px von 375 — passt mit Rand
Anzeigenplatz           1 × ins.adsbygoogle, data-adsbygoogle-status="done", 0 × 0 px
adsbygoogle             geladen
__tcfapi                Funktion vorhanden
Rahmen                  googlefcPresent · __tcfapiLocator · googlefcLoaded · googlefcInactive
Einwilligungsdialog     NICHT sichtbar
```

**Der Anzeigenplatz ist korrekt eingebaut und bleibt leer** — erwartbar ohne genehmigtes Konto:
der Code lädt, Google liefert nichts, der Platz fällt auf 0 × 0 zusammen. Ein Prüfer sieht also
den Anzeigencode, ohne eine leere Fläche im Layout.

**`googlefcInactive` ist weiter da.** Das ist Googles eigener Marker dafür, dass Funding Choices
geladen, aber **keine Nachricht veröffentlicht** ist — unverändert gegenüber heute Vormittag. Das
ist **P0 und Konto-Arbeit**, siehe Plan; ich fasse das Konto nicht an.

---

## 6. Zusammenfassung: was ein Prüfer heute sehen würde

**Gut:**
* Englisch wird korrekt ausgeliefert, auch ohne `Accept-Language` (Googlebot).
* Jede geprüfte Ortsseite trägt 8.000–9.700 Zeichen sichtbaren Text, 15–16 Zwischentitel, fünf
  bis sieben FAQ-Antworten mit `FAQPage`-Auszeichnung — auch die kleinsten Orte.
* Mobil kein Querscrollen, keine Konsolenfehler, Anzeigencode eingebaut und sauber zusammengefallen.
* Der Soft-404-Wächter arbeitet; ein echter Nicht-Pfad antwortet 404.

**Offen, nach Gewicht:**

| | Art | wer |
|---|---|---|
| **Einwilligungsnachricht nicht veröffentlicht** (`googlefcInactive`) | Konto | **du** |
| `/weather/<land>` zeigt einen fremden Weiler, 5 von 16 indexierbar | Routing, Freigabe nötig | vorgelegt |
| `/weather/egypt` → „Goodyear" | Datenfehler in der Alias-Auflösung | zu klären |
| `Vary` nennt `Accept-Language` nicht | nginx/Headers, deploy-wirksam | vorgelegt |
| Die Startseite ist die textärmste Seite der Stichprobe | Inhalt, einmalig | vorgelegt |
| P1–P4 sind gebaut und **nicht ausgeliefert** | Deployment | **deine Ansage** |

---

## 7. Was diese Simulation nicht geprüft hat

* **Nicht den Zustand nach P1–P4.** Produktion läuft v1.41.21; die vier heute gebauten Schritte
  (Nachbarfassungen, Bezirksformen, die britische Trockenfrage, die Wahlkreise) stehen auf `main`
  und wirken erst nach einem Deployment.
* **Keine 34 Sprachen.** Geprüft sind der englische Baum (curl) und der deutsche (Browser).
* **Keine Stichprobe über Größenklassen.** Zehn Seiten plus sechzehn Länder-Slugs sind ein
  Prüferpfad, kein Korpus.
