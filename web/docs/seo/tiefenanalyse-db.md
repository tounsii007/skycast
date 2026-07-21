# Tiefenanalyse — Index-Umfang gegen die echte Datenbank

> **Historischer Datenbank-Snapshot:** Die aktuelle Freigabe nutzt 2.000 Einwohner für primäre
> Stadtseiten, 50.000 für sekundäre Stadtseiten und höchstens 20.000 Compare-Paare. Nur Englisch
> ist veröffentlicht. Die folgenden Counts sind keine aktuelle Indexprognose.

> Ausgewertet gegen den **laufenden Postgres-Container** (`skycast-postgres`, 7,39 Mio Orte),
> nicht mehr gegen den älteren Datei-Datensatz. Rohdaten: [`db-analyse-rohdaten.md`](./db-analyse-rohdaten.md).
> Visualisierung: [`tiefenanalyse-db.html`](./tiefenanalyse-db.html).

## 1. Das Wichtigste zuerst

Es gibt **zwei grundverschiedene „indexiert"-Zahlen** — und sie liegen um den Faktor 9 auseinander:

| Ebene | Städte | Was es bedeutet |
|---|---:|---|
| **Sitemap eingereicht** | **410.869** | aktiv bei Google zur Indexierung angemeldet (Einw. ≥ 1, dedupliziert) |
| **Seiten-Ebene erlaubt** | **3.683.213** | `meta robots = index` — darf indexiert werden (Einw. ≥ 1 *oder* Voll-Index-Land) |
| noindex gesperrt | 833.850 | Null-Einwohner-Platzhalter in Nicht-Voll-Index-Ländern |
| auflösbar gesamt | 4.516.789 | jede distinkte `(Land, Stadt)`-Seite, die rendert |

Dazu falten **1,94 Mio shadowed** Namens-Zwillinge per Canonical auf die Primärseite (kein Duplikat).

## 2. Der Trichter

```
7.392.043  Orte in der DB
   −1.944.210  shadowed (→ Canonical der namensgleichen Primärstadt)
 4.516.789  distinkte auflösbare Stadt-Seiten
   −833.850  noindex (Einw. 0 in CN/IN/ID + 18 Kleinterritorien)
 3.683.213  seiten-erlaubt indexierbar
 −3.272.344  erlaubt, aber NICHT im Sitemap (nur Einw. 0 in Voll-Index-Ländern)
   410.869  im Sitemap eingereicht  ◄── das aktiv „angemeldete" Set
```

## 3. Zentrale Erkenntnisse

**a) 3,27 Mio index-würdige Seiten stehen nicht im Sitemap.**
Der Sitemap-Boden ist `population ≥ 1`; die Seiten-Regel erlaubt aber *jede* Einwohnerzahl in
den 229 Voll-Index-Ländern. Die Differenz — **3.272.344 Seiten** — ist zwar per `meta robots`
indexierbar und über interne Links/ISR erreichbar, aber nirgends eingereicht. Google entdeckt und
indexiert daraus erfahrungsgemäß nur einen Bruchteil. *Größter Hebel der Analyse.*

**b) Das noindex-Gate ist chirurgisch treffsicher.**
CN + IN + ID stellen **97,4 %** aller 833.850 noindex-Platzhalter. Bei diesen drei ist der
Anteil brutal: China 99,1 %, Indonesien 99,6 %, Indien 98,0 % der Seiten sind gesperrt — genau
der „unendliche Dorf-Schwanz", der Thin-Content-Risiko erzeugt. Der Rest sind 18 winzige
Pazifik-/Karibik-Territorien (zusammen < 22k). Sauber gezielt.

**c) Datei-Datensatz vs. DB driftet — Sekundärseiten hängen zurück.**
Die `/weather`-Stadtseiten laufen bereits über die DB (7,4 Mio). Aber Luftqualität, Pollen,
Klima, Varianten & Vergleiche werden noch aus dem **alten Datei-Datensatz** (`world-places.ts`,
3,26 Mio) erzeugt:

| Kategorie | Datei-Basis (aktuell live) | DB-Basis (verfügbar) | Delta |
|---|---:|---:|---:|
| Luftqualität / Pollen (Einw. ≥ 500) | 175.491 | 182.532 | +7.041 |
| Zeit-Varianten (Einw. ≥ 50k) | 12.069 | 12.178 | +109 |

Die Migration der Sekundär-Kategorien auf die DB würde ~7k zusätzliche Luftqualitäts- und
Pollen-Städte freischalten und die Drift beenden.

**d) Der Long Tail ist extrem europäisch/frankophon.**
Auf Seiten-Ebene führt **Frankreich mit 618.653** indexierbaren Städten (volle Communes-Tiefe),
vor Spanien (356k) und Deutschland (168k). Im Sitemap-Set (Einw. ≥ 1) führt dagegen **Mexiko
mit 67.799** — dort haben auffällig viele Orte eine echte Einwohnerzahl. Die zwei Objektive
zeigen zwei verschiedene Portfolios: „echte Städte" (Sitemap) vs. „volle Verwaltungstiefe" (Seite).

**e) Steile Populations-Pyramide.**
Von 410.869 Einw.-≥-1-Städten haben nur **12.178** ≥ 50.000 und **562** ≥ 1 Mio Einwohner.
97 % der eingereichten Städte sind Kleinstädte/Dörfer (Einw. 1–50k) — genau die Basis, auf der
die Zeitfenster-Varianten (`/tomorrow` …) bewusst gegatet werden.

## 4. Empfehlungen (priorisiert)

1. **Sitemap-Abdeckung anheben (größter Hebel):** Voll-Index-Länder-Seiten mit Einw. 0 in den
   Sitemap aufnehmen (chunked) — bis zu +3,27 Mio angemeldete URLs. Alternativ bewusst als
   „nur intern verlinkt" dokumentieren, damit die Lücke keine Überraschung ist.
2. **Sekundär-Kategorien auf die DB migrieren:** `air-quality`/`pollen`/`climate`/`variants` von
   `world-places.ts` auf `db/seo.ts` umstellen → +7k Städte, Drift-Ende, ein Datenpfad.
3. **CN/IN/ID beobachten:** Gate beibehalten, aber die 3.064/6.626/520 *echten* Städte dieser
   Länder über hreflang & interne Hubs stärker verlinken — hier liegt der einzige SEO-Wert.
4. **Pyramiden-Basis nutzen:** Für die 12.178 Städte ≥ 50k lohnt sich die volle Varianten-/
   Vergleichs-/Klima-Anreicherung; darunter ISR-on-demand statt Vorab-Generierung.

## 5. DB-Ausfall: Unterschied in der Seitenzahl & 404-Risiko

**Ja — es macht einen Unterschied, in zwei getrennten Dimensionen.**

### a) Sitemap (was eingereicht wird)
Der Stadt-Bulk wird aus Postgres gestreamt. Bei DB-Ausfall gibt `cityChunkCountSafe()` **0**
zurück (ADR-0003) → **alle 410.869 Stadt-URLs verschwinden aus dem Sitemap**; nur die
Datei-/Array-basierten Nicht-Stadt-Kategorien bleiben. Der Sitemap bricht nicht (graceful),
meldet aber während des Ausfalls keine Stadt an.

### b) Seiten-Auflösung (was ohne 404 rendert)
Auflösungskette in `/weather/[...slug]`: **Datei-Datensatz** (`resolveCityLoose`, 3,26 Mio) →
**DB** (`resolveCityDbSafe`, `null` bei Ausfall) → **Live-Geocode** (`resolveCityServer` →
Open-Meteo, extern, DB-unabhängig) → sonst `notFound()` (**404**).

Damit zerfallen die 410.869 Sitemap-Seiten in zwei Resilienz-Bänder:

| Band | Städte | Verhalten bei DB-Ausfall |
|---|---:|---|
| **DB-unabhängig** (im Datei-Floor: Einw. ≥ 500 *oder* Verwaltungssitz) | **190.160** | rendern immer — **nie 404** |
| **DB-abhängig** (Einw. 1–499, kein Verwaltungssitz) | **220.709** | fallen auf Live-Geocode; Open-Meteo löst echte Orte meist auf (200), unauflösbare Slugs → **404** |

Die ~3,27 Mio pop-0-Seiten der Voll-Index-Länder (seiten-erlaubt, aber *nicht* im Sitemap) sind
fast vollständig DB-only → dieselbe Geocode-Abhängigkeit.

### Fazit
- **Kein 404** für große/mittlere Städte & Verwaltungssitze — sie liegen im gebündelten Datei-Datensatz.
- **Mögliches 404** für ~220k kleine Dörfer (Einw. 1–499), *aber nur* wenn zusätzlich der externe
  Live-Geocode den Slug nicht auflöst. Kurze Ausfälle sind unkritisch (Google re-crawlt später);
  bei **langem** Ausfall könnten re-gecrawlte, geocode-unauflösbare DB-only-Seiten deindexiert werden.
- Das Ganze ist bewusst so gebaut (ADR-0003: „App muss ohne Postgres booten & builden"; Fallback
  „so no real location 404s"). Der einzige harte Verlust bei Ausfall ist die **Sitemap-Anmeldung**
  der Stadt-Ebene, nicht die Erreichbarkeit der populären Seiten.

## 6. Methodik & Vorbehalte

- Zahlen per direkter SQL-Aggregation gegen den Container erhoben (siehe Rohdaten-Datei).
- „Sitemap-indexierbar" spiegelt exakt die App-Query (`indexableCityPathCount`, Boden Einw. ≥ 1).
- Die multilinguale Vervielfachung (×34 Sprach-Oberflächen für die SEO-nativen Typen) ist hier
  **nicht** eingerechnet — die Zahlen sind kanonische (x-default) URLs. Siehe
  [`indexierte-seiten-zahlen.html`](./indexierte-seiten-zahlen.html) für die Sprach-Dimension.
- Nicht-Stadt-Kategorien (Ski 112, Strand 685, Flughäfen 8.606, …) sind array-/kuratiert-basiert
  und von der DB unberührt — die live gemessenen Werte gelten weiter.
