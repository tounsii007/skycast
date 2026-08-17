# Slug-Migration: atomare Buchstaben (ß ø ł đ þ æ œ ı …)

## Worum es geht

Diese Buchstaben haben keine NFKD-Zerlegung. Der alte Slugifier ließ sie in die Regel
„nicht-alphanumerisch → Bindestrich" fallen und **löschte sie damit aus der URL**:

| Ort | kanonische URL heute | soll |
|---|---|---|
| Łódź | `/weather/poland/odz` | `/weather/poland/lodz` |
| Wrocław | `/weather/poland/wroc-aw` | `/weather/poland/wroclaw` |
| Diyarbakır | `/weather/turkiye/diyarbak-r` | `/weather/turkiye/diyarbakir` |
| Gießen | `/weather/germany/gie-en` | `/weather/germany/giessen` |

`slugify()` transliteriert sie längst korrekt — nur die Spalte `places.slug` wurde nie
nachgezogen, und `cityPath()` bevorzugt den gespeicherten Slug.

## Umfang (gemessen, nicht geschätzt)

| Kennzahl | Wert |
|---|---|
| Orte mit falschem Slug | 48.746 |
| davon indexierbar (`SITEMAP_MIN_POP` = 2000) | 1.038 |
| davon ab 50.000 Einwohnern | 87 |
| betroffene Sitemap-URLs | 175.005 = **12,8 %** der Sitemap |
| Traffic auf diesen Seiten (`page_stats`, 11 Tage) | 2 von 2.730 Zugriffen = 0,07 % |

Länder: TR 17.936 · PL 8.081 · DE 7.162 · VN 4.439 · NO 2.618 · AT 2.539 · DK 2.477 · AZ 1.130.

**Dringlichkeit: niedrig.** Der Zustand verschlechtert sich nicht — der Loader ist korrigiert,
neue Orte bekommen richtige Slugs. Es ist eine Aufräumaktion, kein Notfall.

## Warum es sicher ist

`fix-atomic-letter-slugs.mjs` schreibt den alten Slug **vor** dem `UPDATE` nach `place_aliases`.
Bricht der Lauf dazwischen ab, bleibt die alte URL auflösbar statt tot. Ohne diesen Schritt
würden 175.005 URLs auf 404 laufen — der alte Slug ist danach weder Slug noch Alias.

Zusätzlich: Snapshot in `places_slug_rewrite` (Rollback), Eintrag in `slug_redirect` (301-Map),
Kollisionsprüfung, gestufter Rollout.

## Ablauf

```bash
# 1 · Plan ansehen, nichts schreiben
node web/scripts/fix-atomic-letter-slugs.mjs --dry-run --min-pop=50000

# 2 · Stufe 1: die ~87 Orte mit dem Ranking-Wert
node web/scripts/fix-atomic-letter-slugs.mjs --min-pop=50000

# 3 · 301-Map neu erzeugen und deployen
node web/scripts/gen-slug-redirects.mjs
docker compose build backend && docker compose up -d --no-deps frontend backend

# 4 · Belegen, dass nichts kaputt ist (Exit != 0 = Abbruch)
node web/scripts/verify-slug-migration.mjs --n=87

# 5 · 2–3 Wochen Search Console beobachten, dann Stufe 2 und 3
node web/scripts/fix-atomic-letter-slugs.mjs --min-pop=2000
node web/scripts/fix-atomic-letter-slugs.mjs
```

Rollback jederzeit: `node web/scripts/fix-atomic-letter-slugs.mjs --rollback`
(setzt die Slugs zurück, löscht die 301-Einträge, **behält die Aliase** — ein Alias kann nur
zusätzlich auflösen, nie schaden).

## Kollisionen

Es gibt kein `UNIQUE(country_code, slug)`. Ein Rename auf einen belegten Slug **gelingt still**,
und danach entscheidet die „most populous"-Regel des Resolvers, welcher der beiden Orte seine
kanonische URL behält — der andere ist unter seiner eigenen Adresse nicht mehr erreichbar.

Gemessen: 3.322 Ziele sind von einem anderen Ort belegt, 5.228 werden von zwei Umbenennungen
gleichzeitig beansprucht (Şanlıurfa/Sanliurfa). Beide Gruppen werden **übersprungen** und
gemeldet; `--with-collisions` erzwingt sie, wenn jemand bewusst entscheidet.

## Warum der Redirect im Proxy sitzt

Ein umbenannter Slug steckt nicht in einer URL, sondern in ~80: `/weather`-Seite, die Varianten
`/hourly` `/tomorrow` `/weekend` `/14-days`, ~18 Vertikal-Routen und all das nochmal unter 33
Sprachpräfixen. Als statische `next.config`-Regeln wären das ~80 Einträge pro Ort.

Der Proxy trifft stattdessen das eine, was alle gemeinsam haben: das Segmentpaar
`<land>/<slug>`. Ein Map-Eintrag deckt damit jede Route und jede Sprache ab.

Die bestehende TN-Map in `next.config.ts` bleibt, wo sie ist: numerische OSM-ID-Slugs sind eine
andere Form, und 1.190 Regeln laufen dort problemlos.
