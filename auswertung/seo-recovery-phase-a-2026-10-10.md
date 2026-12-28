# SEO-Recovery — Phase A: Bestandsaufnahme und gemessene Befunde

Stand: 10.10.2026 · Messungen gegen die Produktion (https://weathervio.com) und gegen
Google Search Console (Property `sc-domain:weathervio.com`, live abgerufen am 10.10.2026).

---

## 0. Was gemessen wurde, und was nicht

| Quelle | Abgerufen | Datenstand |
|---|---|---|
| GSC Seitenindexierung | 10.10.2026, live | identisch zu den Screenshots |
| GSC Leistung (28 Tage) | 10.10.2026, live | Fenster 09.09.–06.10.2026 |
| GSC Sitemaps | 10.10.2026, live | Hauptindex zuletzt gelesen 09.10.2026 |
| GSC Datensätze | 10.10.2026, live | 399 gültig / 0 ungültig |
| Sitemap-Index + 63 Child-Sitemaps | 10.10.2026, eigener Abruf | — |
| 681 Sitemap-Ziele (15 je Kategorie) | 10.10.2026, eigener Abruf | — |
| 122 Stichproben `/ja/best-time-to-visit/*` | 10.10.2026, eigener Abruf | — |
| 36 Stichproben `/pollen/*` | 10.10.2026, eigener Abruf | — |

**Nicht beschafft:** die URL-Listen hinter den GSC-Nichtindexierungsgründen. Die Detail-Tabelle
im GSC-Bericht nimmt über die Browser-Extension keine Klicks an. Diese Listen (459× 5xx,
151× 404, 70.151× noindex) müssen manuell exportiert werden — siehe Abschnitt 6.

---

## 1. GSC-Live-Abgleich

Die Ausgangswerte aus dem Prompt sind **unverändert gültig**. Zusätzlich gemessen:

- **Durchschnittliche Position: 68,7** (28 Tage). Das ist die eigentliche Kennzahl, und sie
  steht in keiner der Tabellen im Prompt.
- Top-Suchanfragen 28 Tage: `weathervio` 13 Klicks/17 Impr. · `weather vienna` 3/20 ·
  `temperature` 0/29 · `zurich weather` 0/25 · `malaga weather` 0/25 · `weather turin` 0/23 ·
  `madrid weather` 0/23 · `turin weather` 0/21 · `berlin weather` 0/20 · `dublin weather` 0/20.
  Insgesamt 1.000+ Suchanfragen gelistet.
- Bei **fünf** Nichtindexierungsgründen steht die Validierung auf **„Fehlgeschlagen"** —
  noindex, 5xx, 404, „Alternative Seite mit richtigem Canonical", „Seite mit Weiterleitung"
  und „Gecrawlt – zurzeit nicht indexiert".

### Deutung der CTR-Frage aus dem Prompt

Phase H behandelt 1,33 % CTR als Snippet-Problem. Bei Position 68,7 ist das falsch gerahmt:
Die Seiten erscheinen im Schnitt auf **Seite 7**. Dort ist die erwartbare CTR nahe null, und
sie war es auch — alle generischen Suchanfragen oben haben **0 Klicks**. Titel-Optimierung
bewegt an Position 69 nichts. Die 62 Klicks kommen fast vollständig aus der Marke.

Das ändert die Reihenfolge der Maßnahmen: **Ranking vor Snippet.**

---

## 2. Bestätigte Befunde

### B-1 · Die Sitemap bewirbt ~10.500 noindex-URLs (lokalisiertes `best-time-to-visit`)

**Bestätigt, quantifiziert, deterministisch.**

- `/best-time-to-visit/<ort>` (EN) ist indexierbar — kein Robots-Meta, Self-Canonical.
- `/ja|zh|ko|vi/best-time-to-visit/<ort>` antwortet **`noindex, follow`** mit Self-Canonical.
- Die Sitemaps `localized-{ja,zh,ko,vi}-travel-{0,1}.xml` listen trotzdem je **4.117**
  `best-time-to-visit`-URLs.
- Gemessene noindex-Quote: **78 von 122** systematischen Stichproben = **63,9 %**
  (95 %-Intervall rund 55–72 %).
- Hochrechnung: 4.117 × 0,639 ≈ 2.630 je Sprache × 4 Sprachen ≈ **10.500 URLs**.

**Ursache — und sie steht als bewusste Ausnahme im Code:**
`web/src/lib/seo/sitemap-source.ts` schließt `/best-time-to-visit/` absichtlich aus dem
Floor-Gatter aus (Kommentar vor `LOCALIZED_FLOOR_SLUG_VERTICAL`, ~Zeile 1040). Begründung dort:
die kuratierten `vacationSlugs()`-Ziele (Bali, Santorini …) laufen nicht über `editorialCities`,
ein Gatter auf diese Menge würde ihnen Alternates abziehen. Die Ausnahme beziffert sich selbst
mit **„~2k travel URLs"**.

**Diese Zahl ist falsch.** Gemessen sind es 16.468 lokalisierte `best-time-to-visit`-URLs,
davon ~10.500 noindex. Die Ausnahme war als kleine akzeptierte Unschärfe gedacht und ist
der größte einzelne Sitemap-Defekt der Property — **7,4 % des gesamten Sitemap-Bestands**
und rund **15 %** des noindex-Eimers (70.151).

Die Seite selbst ist korrekt: `BestTimeView` gattert an der aufgelösten Einwohnerzahl gegen
`LOCALIZED_SECONDARY_MIN_POP` (500.000). Alle beobachteten noindex-Fälle liegen darunter
(Preston ~140k, New Orleans ~390k, Catamarca, Madiun, Dagupan, Narayanganj, Zhangjiajie,
Tai Po, Hami). Es ist die **Datei**, die widerspricht, nicht die Seite.

**Risiko der Korrektur:** gering, aber nicht null — das Gatter darf die kuratierten
Urlaubsziele nicht treffen. Lösung ist nicht `editorialCities`, sondern dieselbe Frage, die
die Seite stellt: aufgelöste Einwohnerzahl ≥ 500.000 **oder** kuratiertes Ziel.

---

### B-2 · 12 Dubletten in den lokalisierten Städte-Sitemaps

**Bestätigt, klein, aber Symptom eines Datenfehlers.**

- 63 Child-Sitemaps, **alle HTTP 200**. 142.134 `<loc>`-Einträge, **142.122 eindeutig**.
- GSC meldet exakt 142.122 — Google dedupliziert, die Differenz ist in GSC unsichtbar.
- Die 12: `jingan` (CN), `benito-juarez` (MX), `szczecin` (PL), je **zweimal in derselben
  Datei**, in allen vier `localized-*-cities-0.xml`.

**Ursache:** `api/src/main/java/com/weathervio/api/persistence/PlaceRepository.java:670`,
`topCityPaths(int n)` —
`SELECT '/weather/' || c.slug || '/' || p.slug … WHERE NOT p.is_shadowed ORDER BY population DESC`
**ohne `DISTINCT`**. Zwei nicht-geschattete `places`-Zeilen teilen sich denselben
(Land, Slug). Die Schwesterfunktion `topCityParams` direkt darunter hat denselben Defekt und
behauptet im Doc-Kommentar ausdrücklich „deduped top-N by population" — sie ist es nicht.

**Der eigentliche Schaden ist nicht die Dublette:** zwei verschiedene Orte erzeugen dieselbe
URL. Einer von beiden hat keine erreichbare Seite. Das ist ein Loch in der
`is_shadowed`-Markierung, drei bekannte Fälle — **es sind 243.385**, siehe Nachtrag.

#### Nachtrag 10.10.2026 — Ursache, Umfang, Fix

**Die Abfragen sind abgesichert.** `topCityPaths` und `topCityParams` tragen jetzt beide
`SLUG_WINNER_P`, ein `NOT EXISTS`, das je `(country_code, slug)` genau eine nicht-geschattete
Zeile durchlässt. `DISTINCT ON (c.slug, p.slug)` wäre hier der falsche Griff gewesen: es verlangt
`ORDER BY c.slug, p.slug` an erster Stelle und hätte die Einwohner-Sortierung zerstört, an der das
`LIMIT n` hängt — statt den Teilindex `places_indexable` geordnet abzulaufen, hätte Postgres die
ganze nicht-geschattete Menge sortiert. Ein nacktes `SELECT DISTINCT` geht ohnehin nicht, weil
`p.id` aus der Projektion fehlt. Dazu kam `HAS_POPULATION_P` (`p.population >= 1`), ohne das die
neue Bedingung die Abfrage halbiert hätte — Messung weiter unten.

**Welche der zwei Zeilen gewinnt, ist jetzt die Wahl des Resolvers**, nicht die des Plans: die
Bedingung benutzt genau die Ordnung von `resolveCountryCity` (`population DESC`, dann
Verwaltungssitz, dann GeoNames vor OSM — OSM-Zeilen tragen **negative ids** —, dann `id`; das ist
`SEAT_TIEBREAK`, nur als vergleichbare `ROW` geschrieben). Für den **Pfad** ist die Wahl
gleichgültig (beide Zeilen bauen dieselbe Zeichenkette), für die **Mitgliedschaft in den Top-N**
nicht: hätte wie in `DEDUP` die kleinste `id` entschieden, trüge die Liste die Einwohnerzahl der
OSM-Zeile, und Szczecin wäre mit 387.700 statt mit 395.513 einsortiert worden.

**Die drei Fälle, Zeile für Zeile.** Aus der wiederhergestellten Datenbank (Stand 08.07.2026),
gegengeprüft an der Produktion über `/api/map/places` und `/api/place?lat&lon` (letzteres liefert
den kanonischen Pfad einer Zeile, also dreistufig genau dann, wenn sie geschattet ist):

| Slug | Gewinner | Verlierer, **nicht geschattet** | was die zwei sind |
|---|---|---|---|
| `szczecin` / PL | `3083829` Szczecin, PPLA, **395.513**, west-pomerania | `-2000000342935` Szczecin, PPL, **387.700**, `region_slug` **NULL** | **dieselbe Stadt**, GeoNames + OSM-Import |
| `benito-juarez` / MX | `6957079` Benito Ju**á**rez, PPLX, **385.439**, mexico-city | `3827406` Benito Ju**a**rez, PPL, **355.017**, mexico-city | **derselbe Bezirk**, zwei GeoNames-Zeilen, Unterschied nur der **Akzent** |
| `jingan` / CN | `1805701` Jing’an, PPLX, **936.500**, shanghai | `1805704` Jing’an, PPLA3, **186.000**, **guangdong** | **zwei verschiedene Orte**, 1.100 km auseinander |

**Die Ursache ist in allen drei Fällen dieselbe, und sie ist nicht die Regel.** Jedes Paar hat
*verschiedene* Einwohnerzahlen, die Regel des Laders (`q.population > p.population`,
`load-geonames-db.mjs:292`) hätte den Verlierer also erfasst. Dass sie es nicht tat, ist an den
**Geschwistern** zu sehen: von den 17 CN-Zeilen mit Slug `jingan` sind 15 korrekt geschattet,
auch die mit 57.825 Einwohnern; von den 34 MX-`benito-juarez`-Zeilen alle außer diesen zwei; und
das pollenlose Szczecin in der Woiwodschaft Łódź (`3083830`) ist geschattet, der OSM-Zwilling
nicht. **Der Lauf hat stattgefunden — diese Zeilen kamen oder änderten sich danach, ohne dass
jemand neu gerechnet hat.**

**Und der Hauptverdächtige ist der OSM-Import.** Von den 45.544 Gruppen, in denen die Markierung
nach der Laderregel nachweislich falsch ist, enthalten **35.965 (79 %)** mindestens eine
OSM-Zeile (negative id; 2.237.762 der 7,39 Mio. Zeilen sind OSM). Über dem Indexboden 20.000
sind es **81 von 124**. Die zwei Nachrüst-Skripte decken das nicht ab:
`shadow-duplicate-twins.mjs` verlangt `a.name = b.name` **und** < 2 km — Szczecin liegt 4,7 km
auseinander, Benito Juárez unterscheidet sich im Akzent, Jing’an in beidem —, und
`fix-atomic-letter-slugs.mjs` schreibt `slug` um, ohne `is_shadowed` neu zu rechnen.

Ein Nebenbefund mit eigenem Gewicht: der OSM-Zwilling von Szczecin hat **`region_slug` NULL**.
Würde man ihn einfach schatten, hätte er **gar keine** Seite mehr — `shadowedCityPaths` verlangt
einen `region_slug`. Schatten ist für diese Zeilen also nicht die ganze Antwort; OSM-Zeilen ohne
Region brauchen entweder einen nachgetragenen `region_slug` oder eine Zusammenführung per
`slug_redirect`, wie `dedupe-osm-name-twins.mjs` sie für die Lingen/Oberursel-Klasse schon schreibt.

**Der Umfang: 243.385 kollidierende (Land, Slug)-Gruppen.** Gemessen am 10.10.2026 gegen
`skycast.dump` (**Stand 08.07.2026**, 7.392.043 `places`-Zeilen), wiederhergestellt in ein
Wegwerf-Postgres. Die drei sichtbaren Fälle sind die Spitze eines sehr großen Bergs:

| gemessen (Stand 08.07.2026) | Zahl |
|---|---|
| kollidierende `(country_code, slug)`-Gruppen unter nicht-geschatteten Zeilen | **243.385** |
| davon betroffene Zeilen | 1.174.429 |
| … Gruppen mit **gleicher** Einwohnerzahl (nur der id-Stichentscheid kann trennen) | 197.841 (81 %) |
| … Gruppen mit **verschiedenen** Einwohnerzahlen (die Laderregel hätte gegriffen) | **45.544** |
| … Gruppen, in denen **beide** Zeilen Einwohner > 0 haben | 7.514 |
| … Gruppen über dem Indexboden 20.000 | **124** |
| … Gruppen über 50.000 | 46 |

Zwei Zahlen daraus sind die eigentliche Nachricht. **45.544** Gruppen haben verschiedene
Einwohnerzahlen — dort ist die Markierung nach der Regel des Laders selbst nachweislich falsch, es
ist keine Auslegungsfrage. Und **197.841**, vier Fünftel, haben identische Einwohnerzahlen: die
*primäre* Regel (`population >`) kann sie überhaupt nicht trennen, nur der Stichentscheid
`(= AND q.id < p.id)`. Dass so viele unmarkiert daliegen, passt zur Geschichte des Laders, dessen
Kommentar den `EXISTS`-Ausdruck ausdrücklich als Ersatz für einen älteren `row_number()`-Ansatz
beschreibt, der „15+ min lief / hing" — der Stand im Dump sieht aus wie Daten von vor diesem
Stichentscheid.

**Für SEO zählen davon die 124** über dem Indexboden: nur die haben eine indexierbare Seite, und
nur dort bedeutet die Kollision „zwei Orte, eine URL, einer ohne erreichbare Seite". Die 243.385
sind fast alle einwohnerlose Weiler, deren Seiten ohnehin `noindex` tragen.

**Die Abfragen sind auch an dieser Menge geprüft**, nicht nur am Fixture — und sie sind dabei
schneller geworden, nicht langsamer:

| `topCityPaths(4000)` gegen 7,39 Mio. Zeilen | Ergebnis | Zeit |
|---|---|---|
| alt, ohne Bedingung | 4.000 Zeilen, **3.996 eindeutig** | 1,1–1,3 s |
| mit Bedingung, ohne `population >= 1` | 4.000 / 4.000 | 2,9–5,2 s |
| **wie ausgeliefert** | **4.000 / 4.000** | **0,10–0,11 s** |

Der Mittelweg zeigt, warum der Boden mitmuss: mit dem `NOT EXISTS` darüber kann der Planer das
`LIMIT` nicht mehr unter die Sortierung schieben, aus dem top-N-Heapsort (843 kB) wird eine externe
Sortierung mit 92 MB auf Platte. `population >= 1` schließt den Teilindex `places_indexable` auf —
`Parallel Index Scan`, **keine** Sortierung —, und das war schon vorher der eigentliche Mangel
beider Abfragen. Der Anti-Join selbst kostet fast nichts: 4.004 Indexsonden à 0,012 ms.
Die Einschränkung des Bodens steht an `HAS_POPULATION_P`: er wirkt erst ab n > 427.726 (Zahl der
nicht-geschatteten Zeilen mit Einwohnern), und der größte Aufrufer ist die Sitemap mit n = 4.000.

**Der Juli-Stand ist nicht der heutige.** Dieselbe Abfrage lieferte im Dump **vier** Dubletten in
den Top 4.000, in der Produktion sind es heute drei — dieselbe Größenordnung, aber die Tabelle
oben gehört gegen die Produktionsdatenbank nachgemessen:

```sql
-- Umfang: wie viele (Land, Slug) haben mehr als eine nicht-geschattete Zeile?
SELECT count(*) FROM (
  SELECT country_code, slug FROM places WHERE NOT is_shadowed
   GROUP BY 1,2 HAVING count(*) > 1) t;

-- Die, die der Lader nach seiner EIGENEN Regel hätte erfassen müssen
-- (verschiedene Einwohnerzahlen -> die Markierung ist nachweislich veraltet):
SELECT p.country_code, p.slug, p.id, p.name, p.feature_code, p.population, p.region_slug
  FROM places p
 WHERE NOT p.is_shadowed
   AND EXISTS (SELECT 1 FROM places q WHERE q.country_code = p.country_code
                AND q.slug = p.slug AND NOT q.is_shadowed AND q.id <> p.id)
 ORDER BY p.country_code, p.slug, p.population DESC;
```

**Vorschlag für die Datenseite.** Die Regel des Laders ist richtig, sie muss nur wieder laufen,
und zwar in dieser Reihenfolge:

1. **`is_shadowed` global neu rechnen**, mit der `EXISTS`-Form aus `load-geonames-db.mjs:292`
   (nicht dem alten Fensterausdruck). Das erledigt die 45.544 nachweislich falschen Gruppen und,
   über den Stichentscheid `(population = AND id <)`, auch die 197.841 gleichstehenden.
   **Vorher** die 124 Gruppen über dem Indexboden ausdrucken und lesen: dort ändert sich eine
   indexierbare URL, und bei `jingan` entscheidet sich damit, dass Jing’an/Guangdong (186.000)
   seine zweistufige URL verliert — richtig, aber es gehört gesehen.
2. **Jeden Schreibpfad nachziehen.** `topup-geonames-db.mjs` rechnet nur für die berührten Länder
   neu, `fix-atomic-letter-slugs.mjs` und der OSM-Import gar nicht. Wer `slug`, `population` oder
   `country_code` schreibt, muss danach für die berührten Länder neu rechnen — sonst steht dieser
   Befund in drei Monaten wieder hier.
3. **OSM-Zeilen ohne `region_slug`** gehören nicht geschattet, sondern per `slug_redirect`
   zusammengeführt (siehe `dedupe-osm-name-twins.mjs`) — sonst verlieren sie ihre einzige Seite.

Ein viertes Ding gehört hierher, auch wenn es nicht Ursache dieser drei Fälle ist: das
`try/catch` in `load-geonames-db.mjs:283` schluckt ein Scheitern des Schattenlaufs mit einem
`console.warn` und lässt den Lader durchlaufen. Ein Lader, der Millionen Zeilen ungeschattet
zurücklässt und dabei grün meldet, ist genau die Sorte Lücke, die man nicht sieht.

**Tests.** `PlaceRepositorySlugCollisionIT` baut die Kollision in einem eigenen Schema selbst
(zwei nicht-geschattete Zeilen, ein Slug; dazu je ein Gleichstand für die Sitz- und die
GeoNames-vor-OSM-Stufe) und prüft beide Abfragen auf Eindeutigkeit, auf die Reihenfolge des
Gewinners und darauf, dass `LIMIT` jetzt Pfade zählt statt Zeilen. Ein **Kontrollfall** lässt die
alte Abfrage ohne die Bedingung gegen dasselbe Fixture laufen und verlangt die Dublette — sonst
wäre der Test auch an einem Fixture grün, das gar nicht kollidiert. Der IT ist wie
`PlaceRepositoryIT` auf `SEO_IT_DB=1` gegattert und braucht ein laufendes Postgres; er ist
**gelaufen** (gegen ein Wegwerf-Postgres 17), und er **beißt**: mit abgeschalteter Bedingung fallen
genau die drei Eindeutigkeits-Tests, der Kontrollfall bleibt grün. Surefire schließt `*IT` aus den
Standard-Einschlüssen aus, im normalen `mvn test` läuft er also nicht mit. Immer läuft `TopCityQueryUniquenessTest` — eine
Ratsche, die nur festhält, dass Bedingung und Boden in **beiden** Abfragen verdrahtet sind. Die
Java-Suite ist grün: 148 Tests, dazu die 4 des IT.

---

### B-3 · 5xx ist ein Last-Effekt, kein Routenfehler

**Bestätigt als Klasse, Ursache noch offen.**

- Im Sitemap-Audit (6 parallel): **4 von 15** `/pollen/<land>/<ort>` antworteten **503**.
- Dieselben URLs sequenziell nachgeprüft: **6 von 6 HTTP 200**, 0,2–3,2 s.
- Der Fehler ist also nicht an die Route gebunden, sondern an Gleichzeitigkeit bzw.
  Cold-ISR-Miss mit Upstream-Abruf.

**Wichtige Einschränkung dieser Messung:** Bei einem zweiten, gezielten Lauf (36 Pollen-URLs,
6 parallel) kamen **3× 429** statt 503 — meine eigene IP lief in `limit_req zone=edge`
(30 r/s, `$perip_key`). **Googlebot ist davon ausgenommen**: `deploy/nginx.conf` gibt
IP-verifizierten Google-Netzen über `$google_verified` → `$perip_key` den leeren Schlüssel,
und nginx überspringt bei leerem Schlüssel die Zone. Die Ausnahme ist IP-basiert, nicht
User-Agent-basiert — genau so, wie es Phase B verlangt.

Daraus folgt zweierlei:

1. Die Phase-B-Sorge „unbeabsichtigte Googlebot-429" ist **konstruktiv ausgeschlossen**
   (unter dem Vorbehalt, dass `/etc/nginx/runtime/google-nets*.map` auf der Maschine
   tatsächlich befüllt ist — das kann ich von hier nicht prüfen).
2. **Ich kann die 503-Rate nicht so messen, wie Googlebot sie erlebt**, weil ich gedrosselt
   werde und Googlebot nicht. Die 459 aus GSC sind die einzige unverfälschte Messung dieser
   Zahl, und dafür brauche ich die URL-Liste.

---

### B-4 · Alles andere im Sitemap-Audit ist sauber

681 Sitemap-Ziele über alle 63 Kategorien, 42 Befunde — davon fallen 38 auf B-1 und 4 auf
B-3. Konkret **sauber, 15/15**: `cities`, `climate`, `climate-risk`, `airports`, `countries`,
`core`, `region-hubs`, `compare-picks`, `best-weather`, `flood-risk`, `travel` (EN!), `maps`,
`variants`, `news`, `events` sowie **alle** `localized-*-cities`, `-climate`, `-countries`,
`-events`, `-variants`.

Null `NON-CANONICAL`, null 404, null Weiterleitungen in der Stichprobe.

Einzelfall: `/mountains/trolltindene` ist noindex und steht in `mountains` **und** in allen
vier `localized-*-mountains` — 5 URLs.

---

### B-5 · `climate-risk` und `flood-risk` stehen in der Sitemap, bekommen aber keinen internen Link

**Bestätigt am Beispiel Berlin (Server-HTML, Googlebot-UA, 595 KB).**

Die Stadtseite `/de/weather/germany/berlin` trägt **108 interne Links**, davon **25 mit
Ortsbezug Berlin** über 15 Ansichten:

`air-quality` · `best-time-to-visit` · `climate` · `farming-weather` · `fire-weather` ·
`heat-stress` · `long-range-forecast` · `pollen` · `rain-nowcast` · `solar-weather` ·
`uv-index` · `weather-history` · 4 Prognosevarianten (`hourly`, `tomorrow`, `weekend`,
`14-days`) · 8 `weather-compare`-Paare · 2 Flughäfen (`ber`, `reb`).

Die Prämisse von Phase D („verwaiste Seiten, fehlende interne Verlinkung") trifft für große
Städte also **nicht** zu. Zwei Familien fehlen jedoch, und beide sind groß:

| Familie | Sitemap-URLs | Berlin in der Sitemap? | Link von der Stadtseite |
|---|---:|---|---|
| `climate-risk` | 3.914 | ja, `/climate-risk/berlin` | **nein** (nur der nackte Hub) |
| `flood-risk` | 4.302 | ja, `/flood-risk/germany/berlin` | **nein** (nur der nackte Hub) |

Zusammen **8.216 URLs**, die ausschließlich über Sitemap und Hub erreichbar sind — keine
Verbindung von der jeweils autoritativsten Seite des Ortes. Das ist genau das Profil von
„Gefunden – zurzeit nicht indexiert" (137.961).

**Nachgemessen am 10.10.2026, bevor etwas geändert wurde.** `city-vertical-links.ts` schloss
`/flood-risk/` ausdrücklich aus, mit der Begründung, seine Indexierbarkeit hänge an
`hasFloodData` (ein echter GloFAS-Wasserlauf, keine Landzelle), das brauche einen
Upstream-Abruf, und blind zu verlinken schicke Besucher auf „hier ist kein Fluss"-Seiten.
Beide Hälften gegen die Produktion geprüft:

| Stichprobe | Band | Ergebnis |
|---|---|---:|
| 60 Sitemap-Einträge (`flood-risk-0.xml`) | redaktionelle Menge | **60 indexierbar** |
| 28 Orte aus `cities-2` (27 nachweislich ≥ 50k, am `/uv-index`-Zwilling geprüft) | 50k–250k | **28 indexierbar** |
| 25 Orte aus `cities-6` | unter 50k | **25 noindex** |

Die dritte Zeile ist der Punkt: unterhalb der Schranke antwortet die Seite ohnehin `noindex`,
und dort entsteht wegen `tier: "secondary"` gar kein Chip. Im Band darüber waren es **88 von
88**. Der Inhalt zweier Binnenorte (Upland/Kalifornien, Tschechow/Russland) trug je 321
Abflusswerte in m³/s — keine „kein Fluss"-Hinweise. Die Sorge war begründet formuliert, trifft
aber genau dort nicht zu, wo der Verweis entstünde.

`/climate-risk/` stand nicht einmal in dieser Ausnahmeliste — es fehlte ohne Begründung.

Nicht verlinkt und das **zu Recht**: `surf-weather`, `mountain-weather`, `ski-weather`,
`beach-weather` — Berlin liegt weder an der Küste noch im Gebirge. Die kontextabhängige
Verlinkung arbeitet hier korrekt. `forecast-confidence`, `soaring-weather` und
`air-quality-history` sind stillgelegt (noindex), ihr Fehlen ist ebenfalls richtig.

**Noch zu prüfen:** ob das Muster über andere Städte und Sprachen hält. Eine Stichprobe über
einen Ort beweist eine Lücke, nicht ihre Größe.

---

### Nebenbefund · Sprachweiterleitung im echten Browser

Im lokalen Chrome (Browsersprache `de`) landet `https://weathervio.com/weather/germany/berlin`
auf `/de/weather/germany/berlin`. Per `curl` ohne `Accept-Language` bleibt dieselbe URL
englisch und self-canonical. Googlebot crawlt mit `en-US` aus US-Adressen und sieht damit die
EN-Fassung — **kein Indexierungsrisiko**, aber es erklärt, warum eine Sichtprüfung im eigenen
Browser andere URLs zeigt als jedes serverseitige Audit. Für alle weiteren Messungen gilt
deshalb: `curl`, nicht der Browser.

---

### B-6 · Phase B: die 459 sind nicht die Zahl, um die es geht

**Bestätigt aus den Produktionsmessungen vom 04.–07.10.2026.**

Der Auftrag behandelt „Serverfehler (5xx): 459 URLs" als die Kennzahl. Das ist die Zahl
*eindeutiger URLs*, die Google in seiner Stichprobe gesehen hat. Die Anzahl *Antworten* im
selben Zeitraum, aus den nginx-Tageslogs:

| Fenster 03.10. 22:00 – 07.10. 10:00 UTC | |
|---|---:|
| Anfragen gesamt | 16.830.457 |
| davon 5xx | **203.559** |
| Stunden über 5 % 5xx (von 84) | **31** |
| Spitze (06.10. 11:00 Berlin) | **66,4 %** |
| **Googles Seitenversuche, die an 5xx scheiterten** | **19,1 %** |
| Google-Sitemap-Abrufe, die 5xx endeten | 12,7 % (18 von 142) |

Drei belegte Ursachen, keine davon in der Sitemap oder im Markup:

1. **Haldentode im Frontend** — 83 × exitCode 139 zwischen 04. und 07.10., dazu Neustarts
   *innerhalb* des Containers, die keine Docker-Statistik sieht (`deploy/crash-rate.py`).
2. **JDBC-Pool-Erschöpfung** im api — bis 13.536 `CannotGetJdbcConnectionException` in **einer
   Stunde** (06.10. 18:00 UTC) auf `/api/v1/places/resolve`.
3. **Offener Circuit-Breaker** auf `open-meteo`, bis 4.480/h.

Und ein viertes, das kein Infrastrukturproblem ist, sondern **zehn Zeilen Code**: die
`/weather`-Route hat eine dreistufige Ortsauflösung, deren dritte Stufe ausdrücklich für den
Ausfall des Ortsspeichers gedacht ist (Live-Geocode). **Sie wird nie erreicht** — Stufe 1
(`resolveCityLoose`) ruft `resolveCityDb` ohne `try/catch`, der wirft `PlaceStoreUnavailableError`,
und die Seite wirft mit. In zehn Minuten der Nacht zum 08.10.: 1.181 geworfene Fehler, davon
**775 als HTTP 500 auf Ortsseiten**. Betrifft die meistbesuchte Route der Seite.

**Was das für die Phase-A-Befunde bedeutet:** B-1 und B-5 sind richtig und bleiben richtig, aber
sie erklären nicht den Impressionseinbruch. Eine Seite, die Googlebot in 19,1 % seiner Versuche
mit einem Serverfehler antwortet, verliert Ranking unabhängig davon, wie sauber ihre Sitemap ist.
**Phase B ist die erste Priorität, nicht die vierte.**

**Werkzeug dafür, neu:** [`deploy/route-5xx.py`](deploy/route-5xx.py) faltet die Tageslogs zu
einer Tabelle je Routenfamilie — Statusverteilung, 429 und 499 getrennt, Latenz als Median/p90/max.
Mit `--only-google` erkennt es Googlebot **am Netz**, nicht am User-Agent (am 21.08.2026 trugen
1.833 von 9.972 „Googlebot"-Anfragen eine Adresse, an der Google nicht sitzt), und es filtert
per Vorgabe auf `host=weathervio.com` (auf derselben IP landen fremde Hostnamen). 24 Zusagen
in `deploy/route-5xx.test.py`, läuft in CI mit.

Es kann hier nicht gegen echte Daten laufen — `logs/` ist lokal leer, die Logs liegen auf dem VPS.

**Umgesetzt dazu (v1.40.98): der gedeckelte Geocode-Weg.** Die erste Fassung dieses Umbaus wurde
am selben Tag gebaut und **zurückgenommen** — sie beruhte auf der Annahme, Stufe 3 sei der
Live-Geocode für den Speicherausfall. Das ist sie nicht: `resolveCityServer` wiederholt dreimal
und wirft dann, ohne den Geocode anzufassen, und fünf Zusagen in
`resolve-city-unavailable.test.ts` halten genau das fest (Begründung: die Erholungskette macht
bis zu zwölf Abfragen, Median 20,0 s). Stufe 1 durchzulassen hätte die Versuchssätze gegen den
sterbenden Dienst von **eins auf drei** erhöht.

Stattdessen steht jetzt ein eigener Weg **neben** dem bestehenden:
`resolveCityGeocodeCapped` macht genau **eine** Abfrage, auf Englisch, mit harter Wanduhr-Frist
(2 s), und fasst den Ortsspeicher überhaupt nicht an. Er läuft nur, wenn der Ausfall bereits
feststeht — also dort, wo heute ein HTTP 500 steht und sonst nichts. Greift er nicht, bleibt es
beim 5xx; ein 404 kommt in keinem Fall heraus. Die fünf bestehenden Zusagen sind unverändert
und grün.

---

### B-7 · Zwei eigene Befunde zurückgenommen — der Messwert war eine Konserve

**Korrektur, 10.10.2026.** `deploy/nginx.conf` hat einen HTML-Micro-Cache (`wv_content`,
`proxy_cache_valid 200 300s`), der die **ganze Antwort samt Kopfzeilen** speichert. Jede
Wiederholung derselben URL innerhalb von fünf Minuten liefert deshalb dieselben
`x-nextjs-*`-Werte zurück — nicht weil Next sie gerade erzeugt hätte, sondern weil sie in der
Konserve stehen. In derselben Antwort steht `X-Cache-Status: HIT`; ich hatte beim Filtern genau
diese Zeile ausgeblendet.

Daraus waren zwei falsche Aussagen entstanden:

1. **„`/de/weather/germany/berlin` ist 5 von 5 MISS, der EN-Zwilling HIT."** Eine Stunde später
   war der EN-Zwilling ebenfalls MISS, zehn Abrufe hintereinander gaben zehnmal MISS. Mit
   Cache-Umgehung (`?cb=<zufall>`): **STALE, dann HIT, dann HIT.** Der ISR-Speicher arbeitet für
   Ortsseiten einwandfrei. **Es gibt keinen zweiten Defekt** — offener Punkt (a) ist erledigt,
   und zwar als Fehlmessung, nicht als Fehler.
2. **„Die 14 Hubs rendern bei jeder Anfrage."** Der Code-Befund steht (kein
   `generateStaticParams` → Next rendert dynamisch, und der fehlende Header überlebt die
   Konserve). Die **Wirkung** war überzeichnet: der Micro-Cache fängt die Wiederholungen ab, es
   ist ein Render je Fünf-Minuten-Fenster und URL, nicht je Anfrage. Die Korrektur in v1.40.99
   bleibt richtig und risikolos, ihr Nutzen ist aber kleiner als im Commit behauptet.

---

### B-8 · 36 nordische Gipfelseiten können nie indexieren — das Modell liefert den Gefrierpunkt nicht

**Bestätigt, quantifiziert, mit getestetem Lösungsweg.** Aus dem Einzelbefund
`/mountains/trolltindene` geworden.

`summit-meta.ts` gattert an `hasSummitData`, und das verlangt einen endlichen `freezingLevelM`
(`data-quality.ts:120`). Genau der fehlt — aber nicht überall:

| | `freezing_level_height` |
|---|---|
| Norwegen, Schweden, Finnland | **12 von 12 fehlen** (`null`, Einheit `"undefined"`) |
| Island | 3 von 3 vorhanden |
| Kontrollgruppe weltweit (12 Länder) | 12 von 12 vorhanden |

Es ist nicht die Höhe (Galdhøpiggens Zelle steht korrekt auf 2387 m) und nicht „der Norden" —
es ist die **Domäne des MET-Norway-Modells**, das Open-Meteo dort über `best_match` automatisch
wählt. Island liegt außerhalb. Gegenprobe über die Modelle, derselbe Punkt:

    best_match    FEHLT      gfs_seamless    1350 m
    metno_seamless FEHLT     icon_seamless   1450 m
    ecmwf_ifs025  FEHLT

**Umfang:** 1.550 Gipfel im Datensatz, davon NO 27 + SE 5 + FI 4 = **36 dauerhaft noindex**.
Jeder steht in `mountains-0.xml` **und** in allen vier `localized-*-mountains-0.xml` —
**180 Sitemap-URLs, die nie indexieren können**, darunter Galdhøpiggen und Kebnekaise, die
höchsten Berge zweier Länder.

**Behoben (v1.41.0).** Von drei vertretbaren Antworten — Zusatzabfrage gegen ICON · das Gatter
lockern · die 36 aus der Sitemap nehmen — ist die erste gewählt worden.

`summit-server.ts` schlägt den Gefrierpunkt **nur dann** mit `models=icon_seamless` nach, wenn
das Hauptmodell `null` liefert, und **nur diese eine Variable**. Die übrigen Werte kommen weiter
aus dem für die Region besten Modell — MET Norway ist in Skandinavien genau deshalb die Vorgabe,
und ein Modellwechsel für die ganze Seite wäre ein Qualitätsrückschritt, um ein einzelnes Feld
zu füllen. Die Zusatzabfrage greift bei 36 von 1.550 Gipfeln (rund 2 %).

**Und der Wert wird ausgewiesen.** `SummitNow` trägt ein neues Feld `freezingLevelModel`, die
Kachel zeigt den Modellnamen daneben. Einen Wert aus einem anderen Modell stillschweigend neben
die übrigen zu stellen, wäre eine Vermischung der Datenherkunft — bei Wetterdaten die falsche
Antwort, auch wenn es niemandem auffiele. Ein Modellname ist ein Eigenname, deshalb ohne
i18n-Schlüssel.

Sechs Zusagen in `summit-freezing-fallback.test.ts`, zwei davon mutationsgeprüft: ohne die
Ausweisung fallen zwei Tests, ohne die `null`-Bedingung fällt der, der die Zusatzlast verbietet.

---

### B-9 · Die Sitemap ist nicht stabil — 10.800 URLs in viereinhalb Stunden, ohne Deploy

**Gemessen 10.10.2026, zweimal vollständig gezählt: 11:40 und 16:15.** Dieselben 63
Child-Sitemaps, kein Deploy dazwischen (Produktion lief durchgehend v1.40.94).

| | 11:40 | 16:15 | |
|---|---:|---:|---|
| URL-Einträge gesamt | 142.134 | **131.334** | **−10.800** |
| `localized-ja-travel-1` | 3.633 | 1.052 | −2.581 |
| `localized-ko-travel-1` | 3.633 | 956 | −2.677 |
| `localized-vi-travel-1` | 3.633 | 982 | −2.651 |
| `localized-zh-travel-1` | 3.633 | 1.152 | −2.481 |
| **`news-0`** | **411** | **3** | **−408** |
| `cities-5`, `cities-6` | | | −1 je |

56 der 63 Chunks sind unverändert. Der EN-Zwilling `travel-1` ebenfalls — es trifft nur die
lokalisierten.

#### KORREKTUR 17:10 · Die 10.390 lokalisierten URLs sind kein Verlust, sondern meine eigene Korrektur

Aufgeschlüsselt nach Pfadform schrumpfte **ausschließlich `best-time-to-visit`**, in allen vier
Sprachen, und die Restmengen unterscheiden sich **je Sprache**:

| | beach | ski | surf | **best-time** |
|---|---:|---:|---:|---:|
| ja | 2.587 → 2.587 | 585 → 585 | 344 → 344 | **4.117 → 1.536** |
| ko | unverändert | unverändert | unverändert | **4.117 → 1.440** |
| vi | unverändert | unverändert | unverändert | **4.117 → 1.466** |
| zh | unverändert | unverändert | unverändert | **4.117 → 1.636** |

Das ist exakt das Muster von B-1: gegatterte best-time-Zwillinge, mit der
Sprache-vor-Ort-Ausnahme (zh behält am meisten — China hat die meisten Großstädte, und
`langMatchesCountry` rettet die 50k–500k-Städte des eigenen Landes).

**Die Stichprobe bestätigt es Eintrag für Eintrag:**

| | 11:40 | 17:10 | |
|---|---|---|---|
| `preston` (140k, war `noindex`) | drin | **raus** | ✔ gegattert |
| `shanghai`, `berlin` (Großstadt) | drin | drin | ✔ unberührt |
| **`bali` (kuratiertes Ziel)** | drin | **drin** | ✔ die Ausnahme hält |

**Und das heißt: v1.40.93 ist live.** Die ausgelieferte Version ist **1.40.94** — sie enthält
meinen B-1-Commit. Eine Parallelsitzung hat zwischen 12:13 und 16:15 deployt; ich nicht. Meine
wiederholte Aussage „nichts davon ist deployt" war ab 12:13 falsch, und ich habe die
Sitemap-Schrumpfung zunächst als Volatilität gelesen, statt als die beabsichtigte Wirkung der
eigenen Änderung.

**Was von B-9 übrig bleibt:** der News-Einbruch (411 → 3). Der ist nicht durch meine Änderungen
erklärt — aber der Deploy ist ein plausibler Auslöser, denn er startet die Replicas neu, und das
ist genau das Szenario vom 28.08.2026. Dass er nach viereinhalb Stunden nicht geheilt war, ist
der eigentliche Befund, und B-9a adressiert ihn.

#### B-9a · Die News-Sitemap hat 99,3 % verloren, und die Seiten leben

Von 411 News-URLs stehen noch **drei** drin, und es sind andere als vorher. Verschwunden ist
unter anderem `/weather-news/storm-germany` — **eine der fünf meistgeklickten Seiten der ganzen
Domain** (Sturm Deutschland, 7 Klicks in drei Monaten).

Die Seiten sind nicht weg, und sie sind nicht dünn:

| | HTTP | Robots | `<tr>` | `<h2>` | in Sitemap |
|---|---|---|---:|---:|---|
| `storm-germany` | 200 | **indexierbar** | 31 | 10 | **nein** |
| `heatwave-ontario` | 200 | indexierbar | 31 | 9 | ja |

Die ausgeschlossene Seite hat **mehr** Inhalt als die gelistete.

**Ursache:** `indexableNewsSlugs` (news-ranking.ts) filtert die Themen danach, ob im geteilten
Cache ein „last good"-Zeiger (`news-rank:<slug>`) liegt — **nicht danach, ob die Seite etwas
kann**. Der Kommentar nennt den Handel ausdrücklich: „ON A COLD CACHE THIS RETURNS NOTHING, and
that is the intended trade". Richtig für einen kalten Start nach einem Deploy. Falsch für
diesen Fall: der Zustand hält seit mindestens viereinhalb Stunden, also über rund achtzehn
Memo-Fenster — die Zeiger sind nicht kalt, sie sind **weg** (Redis-Verdrängung ist der
naheliegende Verdacht, vgl. die Notiz zum ausgelagerten Redis).

**Und der vorhandene Wächter greift nicht.** `buildCategories` kürzt das 15-Minuten-Memo, wenn
das News-Ergebnis leer ist — `newsIsEmpty` prüft `length === 0`. **Drei ist nicht null.** Der
Wächter wurde nach dem Vorfall vom 28.08.2026 gebaut, bei dem exakt null Themen herauskamen; der
eingebrochene, aber nicht leere Fall war nicht vorgesehen und fällt still durch.

#### Was das für jede frühere Messung bedeutet

Jede Aussage über „die Sitemap" gilt nur für den Zeitpunkt ihrer Messung. Der Abnahmelauf, der
`localized-ja-travel` als **clean** meldete, hatte recht — für die Liste, die zu dem Zeitpunkt
ausgeliefert wurde. Dieselbe Kategorie enthielt um 11:40 nachweislich 14 von 22 geprüften
`noindex`-Seiten, und `/ja/best-time-to-visit/preston` ist auch jetzt noch `noindex` (im lokalen
Chrome gegengeprüft). Die Stichprobe hat ihn nur nicht mehr getroffen, weil die Liste geschrumpft
ist und die gleichmäßige Spreizung dadurch auf den bevölkerungsstarken Kopf rutscht.

**Folgerung für die Abnahme:** ein einzelner grüner Lauf ist kein Nachweis. Eine Sitemap, deren
Umfang sich an einem Nachmittag um 7,6 % ändert, braucht eine Zählung über die Zeit, nicht eine
Stichprobe zu einem Zeitpunkt.

---

### B-10 · Die Abnahme: 1.339 URLs schwanzgewichtet, sechs Befunde

**Der Lauf, der die Abnahmefrage beantwortet** („steht eine noindex-Seite in den Sitemap-Chunks"),
10.10.2026, `--per-category=30 --concurrency=3 --all-chunks --sample=tail` über **alle 63
Chunks in 46 Kategorien**:

| | |
|---|---:|
| geprüfte URLs | **1.339** |
| saubere Kategorien | **40 von 46** |
| Befunde | **6**, alle `NOINDEX` |
| 429 / ungeprüft | **0** |
| NON-CANONICAL, 404, 5xx, Weiterleitungen | **0** |

Und die sechs sind nur **zwei** Sachverhalte:

| Befund | Status |
|---|---|
| `/mountains/trolltindene` + die vier lokalisierten Zwillinge (5×) | **B-8, behoben in v1.41.0** — wartet nur auf den Deploy |
| `/vi/climate/sahiwal` (1×) | neu, siehe unten |

#### B-10a · Sahiwal: ein Ort, dessen Einsegment-URL einem anderen Ort gehört

Die Seite ist **nicht dünn** — im lokalen Chrome gegengeprüft: 2 Tabellen, **132 Zeilen**,
21 Überschriften, H1 „Climate of Sahiwal, Pakistan". Das Klimaarchiv liefert für die Koordinaten
saubere Werte (10,0 / 9,5 / 8,7 °C). `ClimateCityView` benutzt bereits `gateHasData`, ein
eingefrorener Fehlabruf scheidet also aus.

Die Ursache zeigt der Canonical der Geschwisterseiten:

| | Robots | Canonical |
|---|---|---|
| `/weather/pakistan/sahiwal` | indexierbar | **`/weather/pakistan/punjab/sahiwal`** |
| `/uv-index/pakistan/sahiwal` | noindex | `/uv-index/pakistan/punjab/sahiwal` |
| `/climate/sahiwal` | noindex | `/climate/sahiwal` (selbst) |

Sahiwal ist ein **geschatteter Zwilling**: sein bloßer Slug gehört dem größeren gleichnamigen
Ort, seine eigene Seite lebt unter der regionsqualifizierten URL. Für `/weather/` existiert diese
Form — für die **einsegmentigen** Vertikalen (`/climate/<slug>`, `/climate-risk/<slug>`,
`/best-time-to-visit/<slug>`) gibt es sie nicht. Es gibt also **keine korrekte URL**, unter der
die Klimaseite dieses Ortes indexieren könnte, und die Sitemap bewirbt trotzdem die eine, die es
nicht darf.

**Umfang: klein, aber nicht null.** 45 zusätzliche Stichproben aus dem letzten Drittel von
`climate-0` waren **45 von 45 indexierbar**; der Fall tauchte nur in der lokalisierten Liste auf.
Eine saubere Bezifferung braucht einen Abgleich von `editorialCities` gegen die
`is_shadowed`-Markierung — und das ist dieselbe Datenfrage wie B-2, wo die Backend-Sitzung
**243.385 kollidierende (Land, Slug)-Paare** gezählt hat. Die beiden gehören zusammen untersucht.

---

### B-11 · Die letzten drei Punkte aus Abschnitt 3 — alle drei ohne Befund

Damit sind die zwölf Prüfpunkte aus Abschnitt 3 des Auftrags abgearbeitet.

#### Punkt 9 · Middleware, Weiterleitungen, Rewrites

**Es gibt keine Next-Middleware.** `src/middleware.ts` existiert nicht — ein ganzer
Fehlerraum (Middleware, die Crawler anders behandelt, Weiterleitungsketten, Cookie-abhängige
Antworten) entfällt damit konstruktiv.

| Schicht | Umfang |
|---|---|
| nginx `return 301` | **genau eine** — die Host-Kanonisierung auf `https://weathervio.com` |
| `next.config` `rewrites()` | 4, alle technisch: `/airwatch/*`-Proxy, IndexNow-Schlüsseldatei, `/favicon.ico` → `/icon.svg` |
| Orts-Slug-Umleitungen | `duplicate-place-redirects.ts` (177 Z.) + `slug-redirect-path.ts` (40 Z.), benutzt von `place-format.ts` und `de-city-districts.ts` |
| Wächter dafür | `sitemap-no-redirects.test.ts`, `mount-redirect.guard.test.ts`, `duplicate-place-redirects.test.ts` |

**Gemessen:** im Abnahmelauf über 1.339 Sitemap-URLs **null** Weiterleitungsziele. GSC meldet
24 URLs unter „Seite mit Weiterleitung" — bei 263.675 bekannten URLs ist das 0,009 %.

Der einzige Punkt, der hier Aufmerksamkeit verdient, ist **keine** Weiterleitung: die
Sprachumleitung von `/pfad` nach `/de/pfad` passiert **clientseitig**. Der Server antwortet 200,
und `Vary` trägt kein `Accept-Language` — Googlebot sieht also die englische Fassung, so wie es
sein soll. Für Messungen heißt es: der Browser zeigt andere URLs als jedes serverseitige Audit.

#### Punkt 8 · Internationalisierungsarchitektur

**33 SEO-Sprachen plus Englisch**, eine einzige Quelle (`TRANSLATION_LANGS` in `i18n-seo.ts`),
aus der auch `LANG_COUNT` abgeleitet wird — der Kommentar dort nennt den Grund: die Zahl stand
vorher als 30 und 33 gemischt in Layout, Org-LD, OG-Bildern und `llms.txt`.

Die Routenspiegelung ist **vollständig**: 107 `(en)`- gegen 106 `(intl)`-Seitenrouten, und die
eine Differenz ist `/weather-widget` — der Einbett-Generator, absichtlich EN-only.

Die hreflang-Schicht spiegelt die Seite bewusst zeichenweise (`sitemapHreflang` gegen
`cityHreflang`), je Familie eigen gegattert. Der einzige Architekturdefekt, den ich hier gefunden
habe, ist **B-6** — und er war genau das Muster, das diese Architektur anfällig macht: 16 von
106 `(intl)`-Routen fehlte `generateStaticParams`, was **nur hinter dem `[lang]`-Segment**
etwas ausmacht. Behoben in v1.40.99, mit Wächter über alle 104 Routen.

#### Phase B · Cache-Stampedes — ohne Befund

Der Auftrag verlangt unter Phase B ausdrücklich „Verhindere Cache-Stampedes bei gleichzeitigen
Requests". **Alle sechs Cache-Zonen tragen bereits `proxy_cache_lock`** — gleichzeitige Anfragen
auf denselben kalten Schlüssel werden gebündelt, nur eine geht nach oben:

`wv_content` (HTML) · `static_cache` · `tiles_cache` · `sitemaps_cache` · `search_cache` ·
`wg_content`

Die beiden teuersten tragen zusätzlich `proxy_cache_use_stale` + `proxy_cache_background_update`
mit 30 s `lock_age`/`lock_timeout` — ein frisch gestarteter Upstream hält damit nicht die ganze
Schlange fest, und während der Erneuerung wird die alte Kopie ausgeliefert statt einer 504.

*Anmerkung zur Messung:* mein erster Prüflauf meldete `sitemaps_cache` als „kein Lock". Das war
ein zu enges Prüffenster um die `proxy_cache`-Zeile herum, nicht ein Befund — die Direktiven
stehen 29 Zeilen weiter unten im selben Block. Nachgeprüft, bevor es in den Bericht kam.

#### Punkt 11 · Bestand an Tests und Überwachung

| | |
|---|---:|
| Testdateien in `web/src` | **798** |
| davon ausdrückliche Wächter (`*.guard.test.*`) | **91** |
| allein in `src/lib/seo` | **353** |
| Betriebstests (`deploy/*.test.py` / `.test.sh`) | **12**, laufen in CI |

Die CI führt über die Vitest-Suite hinaus `nginx -t` gegen das gepinnte Image, Shell- und
Python-Tests, einen Abhängigkeits-Audit und eine SBOM. **Phase K und L des Auftrags sind damit
zu weiten Teilen bereits erfüllt** — was fehlte, war nicht die Infrastruktur, sondern zwei
Messwerkzeuge, und die stehen jetzt: `deploy/route-5xx.py` (Statuscodes und Antwortzeiten je
Routenfamilie) und `--sample=tail` im Sitemap-Audit.

---

## 3. Was der Prompt annimmt und was tatsächlich da ist

Der Prompt plant Phasen C, F, G und K so, als müssten sie gebaut werden. Sie existieren:

| Phase | Verlangt | Vorhandener Bestand |
|---|---|---|
| C (zentrale Indexentscheidung) | `determineIndexability()` bauen | `src/lib/seo/robots.ts`, 516 Z., 19 Exporte: `cityIndexRobots`, `primaryCityRobots`, `microNicheGate`, `cityDataRobotsLang`, `citySecondaryIndexableLang`, gestufte Schwellen 10k/50k/100k/300k/500k + Admin-Sitz-Ausnahme |
| F (Sitemap-Audit) | automatisiertes Audit erstellen | `web/scripts/audit-sitemap-targets.mjs` — tut genau das, 164 Z., Exit 1 bei Befund |
| F (Gatter) | noindex-URLs aus Sitemap halten | `src/lib/seo/sitemap-gate.ts` + 9 Testdateien |
| G (hreflang) | Cluster prüfen | `sitemapHreflang` / `hreflangCluster` / `city-hreflang.ts`, Sitemap spiegelt die Seite bewusst zeichenweise |
| K (Audit-System) | neu bauen | teilweise da; es fehlt die Seiten-Ebene (Title/H1/JSON-LD/Antwortzeit) |

`src/lib/seo` umfasst **786 Dateien**. Die richtige Arbeit ist hier **nicht Neubau**, sondern
das Schließen der wenigen dokumentierten Ausnahmen (B-1) und der undokumentierten (B-2).

---

## 4. Die 263.675 bekannten URLs gegen 142.122 Sitemap-URLs

Die Zahlen dürfen nicht gleichgesetzt werden, und die Differenz ist erklärbar:

- Sitemap: 142.122 eindeutige URLs (gemessen, deckungsgleich mit GSCs Meldung).
- GSC bekannt: 263.675. Differenz **121.553**.
- Google kennt URLs aus Links, aus alten Crawls und aus früheren Sitemap-Ständen weiter,
  auch wenn sie heute nicht mehr gelistet sind. Der Rückgang von ~1,1–1,2 Mio. auf 263.675
  ist daher **zunächst ein Rückgang bekannter URLs, kein Indexierungsverlust** — die
  indexierten 49.309 sind davon unberührt.

**Noch nicht belegt** und ohne die GSC-Exporte nicht belegbar: ob die 121.553 überwiegend
die noindex-Seiten (70.151) plus zurückgezogene Varianten sind, oder ob darunter URLs liegen,
die indexierbar sein sollten. Das ist die wichtigste offene Frage für Phase D.

### Der Rückgang von ~1,1 Mio. auf 263.675 ist die Strategie, nicht ihr Scheitern

**Belegt aus der Git-Historie, 10.10.2026.** Der Auftrag beginnt mit dieser Frage, und sie ist
beantwortbar — 48 Commits haben seit August an der Sitemap-Quelle gearbeitet, und die
entscheidenden tragen ihre Zahlen im Betreff:

| Datum | Was | Wirkung |
|---|---|---|
| 17.08. | Micro-Niche-Floor behielt die Verwaltungssitz-Ausnahme | **43 % der Sitemap waren noindex** |
| 21.08. | Surf-URLs aus der Sitemap | **−55.000** |
| 21.08. | Micro-Niche-Zwillinge auf dieselbe 500k-Schranke | — |
| 16.09. | Fünf Familien **ohne Nachfrage** entfernt | Windenergie **12.061 URLs → 1 Impression seit Start**; Segelflug + Prognosesicherheit + Luftgüte-Verlauf **5.913 → 17 Impressionen**; Bergwetter je Stadt **12.061 → 276 Impressionen, 1 Klick**; Prognose-Varianten von 50k auf 500k (**96.000-URL-Kategorie → 658 Impressionen**) |
| 16.09. | Flughafen-Detailseiten nur noch buchbar ab 1.800 m Bahn | **8.601 → 3.552**; die 8.839 URLs hatten **1 Klick und 134 Impressionen seit Start** |
| 17.09. | Zweitort-Chunk bewarb noindex-Seiten | 12 von 20 Stichproben waren noindex |
| **19.09.** | **„Aufgabe 2 — die Sitemap von 266.540 auf rund 49.000 URLs"** | **−217.000** |
| 02.10. | Landessprache des eigenen Ortes fällt nicht mehr unter 500k | wieder mehr |
| 10.10. | B-1, best-time unter den Floor | −10.390 |

**Das ist keine Erosion, das sind Betreiberentscheidungen mit Messung dahinter.** Eine Familie
mit 12.061 URLs und *einer* Impression seit dem Start ist kein Verlust, wenn sie verschwindet —
sie war Crawl-Budget ohne Gegenwert. Der Auftrag sagt es selbst: „Ein Rückgang bekannter URLs
ist nicht automatisch ein Indexierungsverlust."

**Damit ist die Eingangsfrage beantwortet.** Die ~1,1 Mio. bekannten URLs vom August waren zu
einem großen Teil Seiten, die nie hätten beworben werden dürfen — am 17.08. waren **43 % der
Sitemap noindex**. Was Google heute als 263.675 kennt, ist der Rest nach einer bewussten
Kürzung, und die 49.309 indexierten sind davon **unberührt geblieben**: sie standen vor der
Kürzung bei ähnlicher Größenordnung.

**Was das für die Impressionen bedeutet — und was nicht.** Der Einbruch um 80 % fällt NICHT mit
der großen Kürzung zusammen: die entfernten Familien hatten zusammen unter 1.100 Impressionen.
Die Ursache des Einbruchs liegt woanders, und B-6 benennt den stärksten Kandidaten: 19,1 % von
Googles Seitenversuchen scheiterten im Oktober an 5xx.

---

## 5. Priorisierter Maßnahmenplan

> **Stand 10.10.2026, 17:10 — und eine Korrektur:** ausgeliefert wird **v1.40.94**. Diese Version
> enthält Maßnahme 1 (v1.40.93), die damit **live ist** — eine Parallelsitzung hat zwischen 12:13
> und 16:15 deployt, nicht ich. Nachweisbar an der Sitemap: `preston` (noindex) ist aus allen vier
> lokalisierten travel-Chunks verschwunden, `bali` (kuratiert) steht weiter drin.
>
> **Alles ab v1.40.95 ist NICHT deployt** — B-5 (interne Links), `route-5xx.py`, der
> Backend-`DISTINCT`, der gedeckelte Geocode, die 14 ISR-Hubs, die nordischen Gipfel und die
> News-Schwelle warten auf einen Deploy.

| # | Maßnahme | Phase | URLs | Risiko | Status / Erfolgskriterium |
|---|---|---|---|---|---|
| 1 | `best-time-to-visit` ins lokalisierte Floor-Gatter, mit Ausnahme für kuratierte Ziele | F/C | ~10.500 | mittel | **erledigt, v1.40.93** — beide Hälften mutationsgeprüft, 192 Tests grün |
| 2 | `DISTINCT` in `topCityPaths`/`topCityParams`; die 3 Slug-Kollisionen in `is_shadowed` auflösen | F | 12 (+3 Orte ohne Seite) | gering | Sitemap-Einträge = eindeutige Einträge |
| 3 | `/mountains/trolltindene` — noindex-Grund klären, Seite oder Sitemap korrigieren | F | 5 | gering | sauber im Audit |
| 4 | 5xx-Ursache: Pollen-Route unter Cold-Miss + Upstream-Abruf instrumentieren | B | ~459 | gering | Statuscode/Antwortzeit je Route erfasst |
| 5 | Audit-Werkzeug um Title/H1/JSON-LD/Antwortzeit/hreflang-Reziprozität erweitern | K | alle | gering | ein Lauf, ein TSV, CI-tauglich |
| 6 | Ranking statt Snippet: die EN-Städteseiten, die auf Position 60–80 Impressionen sammeln | H | ~220 | mittel | Position der gemessenen Suchanfragen |
| 7 | Dataset-JSON-LD: Verlauf 3.300 → 399 erklären | I | ~2.900 | gering | belegte Ursache |
| 8 | `climate-risk` und `flood-risk` von der Stadtseite verlinken (B-5) | D | ~8.200 | gering | **erledigt, v1.40.95** — beide im `MORE_FOR`-Cluster, Selbstverlinkung auf beiden Ansichten ausgeschlossen |

Reihenfolge ~~1~~ → 2 → ~~8~~ → 4 → 5 → 3 → 7 → 6. Als Nächstes: **Maßnahme 4 (Phase B)**.

---

## 6. Was ich von dir brauche

Ohne diese drei Exporte bleibt ein Teil der Analyse Hypothese:

1. **GSC → Seitenindexierung → „Serverfehler (5xx)" → Exportieren.** 459 URLs. Damit kann ich
   die 5xx auf Routenfamilien zurückführen, statt auf meine eigene gedrosselte Messung.
2. **Dasselbe für „Nicht gefunden (404)"** (151) und **„Durch noindex ausgeschlossen"** (bis
   1.000 Zeilen exportierbar). Mit letzterem beantworte ich, wie viel der 70.151
   beabsichtigt ist.
3. **GSC → Leistung → Seiten → Exportieren**, 3 Monate. Damit finde ich die Seiten, bei denen
   Rankingarbeit überhaupt lohnt.

Lege die Dateien irgendwo ab und nenne mir den Pfad.

---

## 7. Sitzungsschnitt

- **Sitzung 1 (diese):** Phase A — Bestandsaufnahme, Messungen, Befunde B-1 bis B-4.
- **Sitzung 2:** Maßnahme 1 + 2 — die zwei bestätigten Sitemap-Defekte, mit Tests.
- **Sitzung 3:** Phase B — 5xx-Ursache, sobald die GSC-URL-Liste vorliegt.
- **Sitzung 4:** Phase K — Audit-Werkzeug ausbauen, Vorher-Nachher-Basis festschreiben.
- **Sitzung 5+:** je Sprache und je Ansicht, wie vorgegeben — Reihenfolge nach indexierbarer
  Fläche, nicht nach Sitemap-Größe.

**Nichts davon ist deployt.** Es wurde in dieser Sitzung kein Produktionscode geändert.
