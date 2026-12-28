# Teil 4 des Auftrags: URL-Kollisionen und doppelte Ortsidentitäten — gemessen

Stand: 11.10.2026 · `main` auf v1.41.17 · Messung gegen den Code und gegen die Produktion
(`https://weathervio.com`, eigener sequenzieller Abruf mit Pausen)

Dieser Teil des Auftrags ist als der technisch kritischste bezeichnet, und der Auftrag
verlangt ausdrücklich, vor jedem Eingriff zu messen und riskante Migrationen zur Freigabe
vorzulegen. **Dieser Bericht misst und legt vor. Es ist kein 301 gesetzt, kein Canonical
geändert, kein Slug umgestellt.**

---

## 0. Der Befund, der alles andere einordnet: die Produktion läuft auf v1.40.94

Gemessen am 11.10.2026 um 16:58 UTC an drei Seiten (`/`, `/weather/germany/berlin`,
`/airport-weather`), zwei davon mit `x-nextjs-cache: MISS` — also frisch gerendert und nicht
aus einem alten Cache:

```
ausgeliefert:   1.40.94
origin/main:    1.41.17
```

**Alles von v1.40.95 bis v1.41.17 ist gebaut, aber nicht ausgeliefert.** Darunter sind genau
die Arbeiten, die die AdSense-Ablehnung adressieren sollen:

| Version | Was nicht live ist |
|---|---|
| v1.41.5 / v1.41.10 | Flughafen-Länderseiten: Indexboden und die „an allen Flughäfen"-Zusage |
| v1.41.7 | drei Hubs, die etwas ankündigten, das ihr HTML nie zeigte |
| v1.41.8 | das Anzeigen-Tor gegen Brückenseiten (8.837 Seiten) |
| v1.41.9 | die Consent-Vorgaben, die 11,4 KB **hinter** dem AdSense-Loader standen |
| v1.41.11–13 | die US-, GB- und AU-Lagesätze auf der Hauptseite (2.491 Seiten) |
| v1.41.14/15 | der gerechnete Lagesatz für 3.125 Bezirks- und Vorstadtseiten |
| v1.41.16 | das Anzeigen-Tor gegen den gerechneten Lagesatz (2.626 Seiten) |
| v1.41.17 | die Richtungswörter, die doppelte Lageklausel, drei rote Wächter |

**Konsequenz für die AdSense-Frage, und sie ist hart:** eine erneute Prüfung heute würde die
Seite begutachten, die am 02.10. abgelehnt wurde — zuzüglich nichts. Jede Aussage über die
Wirkung dieser Arbeiten ist bis zum Deployment eine Aussage über einen Zustand, den der
Prüfer nicht sieht. **Das Deployment ist eine Entscheidung des Nutzers** (Projektregel:
„Deploy nur auf Ansage"); dieser Bericht trifft sie nicht und empfiehlt nur, sie bewusst zu
treffen.

Nachweis in einem Satz, nachprüfbar: `curl -s https://weathervio.com/ | grep -oE '1\.4[0-9]\.[0-9]+'`

---

## 1. Wie eine Orts-URL überhaupt entsteht

`lib/seo/place-format.ts` → `cityPath()`, und die Regel steht dort ausgeschrieben:

```ts
if (c.shadowed && c.region) return `/weather/${cs}/${c.region}/${slug}`;
return `/weather/${cs}/${DUPLICATE_PLACE_REDIRECTS.get(`${cs}/${slug}`) ?? slug}`;
```

Drei Mechanismen greifen also **vor** jeder Kollision, und alle drei sind schon im Code:

1. **Der dominanteste Ort eines Namens im Land** bekommt die saubere zweistufige URL.
2. **Ein geschatteter Gleichnamiger mit Region** bekommt eine **dreistufige**,
   regionsqualifizierte URL — genau das Schema, das der Auftrag in 4.4 als Vorschlag nennt.
3. **Eine handgeprüfte Dublette** (`DUPLICATE_PLACE_REDIRECTS`, **134 Einträge, davon 20 für
   Frankreich**) wird vom Proxy per 301 umgeleitet, aus dem Sitemap ausgeschlossen, und
   `cityPath()` baut interne Links gleich aufs Ziel — kein interner Link läuft über die
   Umleitung.

Dazu kommt ein vierter, der über die Robots-Regel wirkt: `lib/seo/robots.ts` erkennt
**positionale, nummerierte und Himmelsrichtungs-Namen** und setzt sie auf `noindex, follow`.

### 1.1 Was die Robots-Regel erkennt und was nicht — gemessen

| Slug | nummeriert | Himmelsr. | generisch | Robots (PPLX, 100.000) |
|---|---|---|---|---|
| `13e-arrondissement` | – | – | **ja** | **noindex, follow** |
| `1er-arrondissement` | – | – | **ja** | **noindex, follow** |
| `3e-arrondissement` | – | – | **ja** | **noindex, follow** |
| `mitte` · `centre` | – | – | **ja** | **noindex, follow** |
| `circoscrizione-1` · `sector-3` | – | – | **ja** | **noindex, follow** |
| `hamburg-nord` | – | **ja** | – | **noindex, follow** |
| `paris-13-gobelins` | – | – | – | keine Regel (indexierbar) |
| `marseille-13e-arrondissement` | – | – | – | keine Regel (indexierbar) |
| `eixample` · `l-eixample` | – | – | – | keine Regel (indexierbar) |
| `islington` · `setagaya` · `latina` · `carabanchel` | – | – | – | keine Regel (indexierbar) |
| `york-south-weston` · `spadina-fort-york` | – | – | – | keine Regel (indexierbar) |

Ein Detail, das zählt: `13e-arrondissement` ist **auch als echter Ort (`PPL`) noindex**,
während `mitte`, `centro` und `latina` als `PPL` indexierbar bleiben. Die Arrondissement-Form
ist also härter gesperrt als die generischen Ortsnamen — richtig, denn sie kann nie ein
eigenständiger Ortsname sein.

---

## 2. Die Kopffälle des Auftrags, gegen die Produktion geprüft

Sequenziell, mit drei Sekunden Pause, Browser-User-Agent.

### 2.1 `fr/13e-arrondissement` — drei Entitäten, ein Slug

```
GET /weather/france/13e-arrondissement
  → 200
  → <meta name="robots" content="noindex, follow">
  → canonical: self
  → H1: „Weather in 13e Arrondissement (Île-de-France), France"
  → im Sitemap: NEIN
```

Die Kollision **existiert in den Daten** — die URL löst auf das **Pariser** Arrondissement auf
(die H1 nennt Île-de-France), Marseille und Lyon kommen hier nicht zum Zug. Aber sie **trägt
kein Indexgewicht**: `noindex`, und nicht im Sitemap. Die H1 nennt die Region ausdrücklich, ein
Leser wird also nicht in die Irre geführt.

**Bewertung: kein Migrationsfall.** Ein 301 von hier wäre genau das, was Abschnitt 4.5 des
Auftrags verbietet — bei Mehrdeutigkeit keine willkürliche Weiterleitung. Die eigenständig
adressierbaren Formen existieren daneben und sind indexiert:

```
/weather/france/paris-13-gobelins            → 200, self-canonical, indexierbar, im Sitemap
/weather/france/marseille-13e-arrondissement → 200, self-canonical, indexierbar, im Sitemap
```

Paris, Marseille und Lyon sind damit **eindeutig adressierbar**, was Abschnitt 4.4 verlangt.

### 2.2 `eixample` gegen `l-eixample` — eine Entität, zwei Schreibweisen

```
GET /weather/spain/eixample     → 200, canonical: /weather/spain/eixample,   im Sitemap: JA
GET /weather/spain/l-eixample   → 200, canonical: /weather/spain/eixample,   im Sitemap: NEIN
```

Der Auftrag nennt dieses Paar ausdrücklich als Beispiel dafür, dass „gleichbedeutende Namen
nicht als zwei eigenständige Bezirke bewertet werden" dürfen. **Genau das ist der Fall:** die
Variante kanonisiert auf die Hauptform und steht nicht im Sitemap. Canonical und Sitemap
widersprechen sich nicht.

Einzige Schwäche, und sie ist eine Abwägung: es ist ein **Canonical, kein 301**. Beide URLs
antworten mit 200 (576.908 gegen 576.870 Byte). Ein 301 wäre das stärkere Signal; ein
Canonical ist ein zulässiges und reversibles. Eine Umstellung auf 301 wäre ein
Migrationseingriff und steht in Abschnitt 5 zur Freigabe.

---

## 3. Die beiden harten Messungen am ganzen Sitemap

Abgerufen: der Sitemap-Index (63 Child-Sitemaps) und alle **sieben** unlokalisierten
Stadt-Sitemaps, sequenziell. Ergebnis **24.861 Stadt-URLs**.

### 3.1 Doppelte URLs: null

```
sort urls.txt | uniq -d | wc -l   →   0
```

**Keine zwei Einträge teilen eine URL.** Das ist die Eigenschaft, die Abschnitt 4.6 als Test
verlangt („zwei verschiedene Orts-IDs erhalten denselben kanonischen Pfad"), und sie hält
gegen den live ausgelieferten Sitemap.

### 3.2 Pfadtiefe: 24.861 von 24.861 zweistufig, null dreistufig

```
/weather/<land>/<ort>          24.861
/weather/<land>/<region>/<ort>       0
```

**Das ist der eigentliche Grund, warum die Kollision den Index nicht erreicht**, und es ist
nicht, was ich erwartet hatte. Der dreistufige, regionsqualifizierte Pfad, den `cityPath()`
für geschattete Gleichnamige baut, kommt im Stadt-Sitemap **überhaupt nicht vor**.

> **Korrektur, nachgetragen am 11.10.2026** (siehe
> [hreflang-Bericht, Abschnitt 3](seo-recovery-hreflang-2026-10-11.md)): hier stand, geschattete
> Orte würden „gar nicht erst aufgenommen" — als wäre das Absicht. Das war zu schnell
> geschlossen. `sitemap-source.ts:774` führt eine **eigene Kategorie** `shadowed-cities` für
> sie, eingeführt in v1.20.41, mit der Schranke 20.000 Einwohner — und sie kommt **leer**
> zurück: im ausgelieferten Index mit seinen 63 Child-Sitemaps gibt es keine
> `shadowed-cities-0.xml`. Für die Indexfrage bleibt das Ergebnis dasselbe, die Begründung ist
> eine andere, und ob die Leere richtig ist oder ein Defekt, entscheidet eine API-Abfrage, die
> von hier aus nicht erreichbar ist. Dreistufige URLs gibt es im Sitemap übrigens durchaus,
> nur eine andere Familie: `region-hubs-0.xml` trägt 2.039 `/weather/<land>/<region>`.

Daraus folgt, und das ist die Antwort auf Abschnitt 4 insgesamt: **die historischen „125
Kollisionsgruppen" sind keine Indexkollisionen.** Je Gruppe steht genau eine URL im Sitemap;
die übrigen Entitäten sind entweder geschattet (nicht im Sitemap), per Robots-Regel gesperrt,
oder sie tragen einen eigenen, eindeutigen Slug.

---

## 4. Was dabei NICHT in Ordnung ist — zwei echte Befunde

Beide sind **Inhalts**befunde, keine URL-Befunde, und beide gehören zu Teil 3 des Auftrags.

### 4.1 Die H1 einer Bezirksseite nennt das LAND als Bezug, nie die Stadt

Gemessen an vier indexierbaren Seiten:

```
/weather/france/marseille-13e-arrondissement  → „Weather in Marseille 13e Arrondissement, France"
/weather/france/paris-13-gobelins             → „Weather in Paris 13 Gobelins, France"
/weather/canada/york-south-weston             → „Weather in York South–Weston, Canada"
/weather/spain/latina                         → „Weather in Latina, Spain"
```

„Latina, Spain" sagt einem Leser nicht, dass Latina ein **Madrider Stadtbezirk** ist — und es
gibt zusätzlich eine italienische Provinzhauptstadt Latina. Dasselbe für „Islington, United
Kingdom" statt London und „Setagaya, Japan" statt Tokio. Die Verwaltungszuordnung, die
Abschnitt 3.1 verlangt, steht in der H1 nicht.

**Die Behebung ist gebaut und nicht ausgeliefert.** `enSituationPhrase` (v1.41.14/15) setzt
genau diese Information in den Rumpf: „Islington lies about 3.5 km north-east of the centre of
London." Geprüft am 11.10.2026 gegen die Produktion: der Satz ist **nicht** im HTML —
erwartbar, weil dort v1.40.94 läuft. Die H1 selbst zu ändern wäre ein Eingriff über
Zehntausende Seiten und ist ohne Messung nicht zu verantworten; der Lagesatz im Rumpf löst
dasselbe Problem reversibel und steht schon bereit.

### 4.2 Ein Wahlkreis hat eine indexierbare Wetterseite

```
/weather/canada/york-south-weston   → 200, self-canonical, indexierbar, im Sitemap
```

`York South–Weston` ist ein **kanadischer Bundeswahlkreis**, kein Ortsname, nach dem jemand
Wetter sucht. Abschnitt 3.8 des Auftrags nennt genau diesen Fall. Dasselbe gilt für
`spadina-fort-york` und `don-valley-north`. Keine der bestehenden Regeln erkennt sie: sie sind
nicht nummeriert, nicht positional, nicht Stadt-plus-Himmelsrichtung — ihr Name sieht aus wie
ein Ortsname mit Bindestrich.

**Nicht gelöst, und ausdrücklich nicht blind gelöst.** Eine Mustererkennung auf „Name–Name"
würde echte Doppelnamen treffen (Sarrià-Sant Gervasi, Horta-Guinardó, Sants-Montjuïc sind
Barcelona-Bezirke; Stoke-on-Trent und Newcastle-under-Lyme sind Städte). Die zuverlässige
Quelle wäre eine **Liste** der 343 kanadischen Wahlkreise, abgeglichen gegen die Ortstabelle —
Schreibarbeit mit Quelle, kein Regelgriff. Steht in Abschnitt 5.

---

## 5. Zur Freigabe vorgelegt — nichts davon ist getan

| Vorschlag | Umfang | Risiko | Reversibel? |
|---|---|---|---|
| **A. Deployment von v1.41.17** | 23 Versionen Recovery-Arbeit, darunter die Consent-Reihenfolge, das Anzeigen-Tor und 5.616 Seiten mit neuem Ortstext | das Übliche eines Deployments; der Code ist grün und die Wächter stehen | ja (Rollback) |
| **B. `l-eixample` & Co. von Canonical auf 301** | zu messen: wie viele Varianten-Slugs kanonisieren quer, ohne 301 zu sein | mittel — 301 ist endgültiger als ein Canonical, und Rankings hängen an den alten URLs | nur mit Aufwand |
| **C. Wahlkreise aus dem Index nehmen** | 343 kanadische Wahlkreise gegen die Ortstabelle, danach gezielt `noindex` | gering, wenn per LISTE; **hoch**, wenn per Namensmuster | ja |
| **D. H1 der Bezirksseiten auf die Bezugsstadt** | Zehntausende Seiten | **hoch** — Titel und H1 sind die Rankingfläche; ohne Vorher-/Nachher-Messung nicht zu verantworten | teuer |

**Empfehlung, in dieser Reihenfolge:** A zuerst, weil ohne Auslieferung keine der bisherigen
Arbeiten wirkt und B bis D ihre Wirkung nicht messbar wäre. Dann C (per Liste, nicht per
Muster). B und D erst nach einer Vorher-/Nachher-Messung an einer Stichprobe.

---

## 6. Was dieser Teil nicht geprüft hat

* **Die Gruppengröße 125 selbst.** Die Zahl stammt aus einer Messung gegen die
  Produktions-Ortsdatenbank; von hier aus ist die DB nur über die API erreichbar, und
  `/api/v1/*` antwortet von außen mit 404. Geprüft ist stattdessen die **Wirkung** der Gruppen
  auf Index und Sitemap, und die ist null (Abschnitt 3).
* **hreflang** — **nachgeholt am 11.10.2026**, siehe
  [seo-recovery-hreflang-2026-10-11.md](seo-recovery-hreflang-2026-10-11.md). Kurz: der
  Fehlerfall aus Abschnitt 6.6 tritt **nicht** auf (0 Entitätsbrüche über 24.861 Einträge und
  sechs Seiten), aber **15.391 der 24.861 Stadt-URLs tragen im Sitemap keinen Alternate,
  während ihre Seite 35 deklariert** — und 37 Länder sind davon vollständig betroffen,
  Istanbul eingeschlossen.
* **Die 243.385 Gruppen**, die eine frühere Messung für `is_shadowed` gemeldet hat. Ob der
  Schattenstand aktuell ist, entscheidet die DB, nicht der Code — und für die Indexfrage ist
  es nach Abschnitt 3.2 ohne Belang, weil geschattete Orte ohnehin nicht im Sitemap stehen.

**Deployment: nein.** Nicht deployt.
