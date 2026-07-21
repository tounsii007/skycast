# Staged Release Runbook — kontrollierter SEO-Longtail

## Aktuelle Schutzgrenzen

- Primäre Stadt-Wetterseiten: mindestens 2.000 Einwohner, nicht shadowed und mit substanziellen Wetterdaten.
- Sekundäre Stadtseiten: mindestens 50.000 Einwohner sowie passende Fach- oder Klimadaten.
- Forecast-Varianten: mindestens 50.000 Einwohner und Wetterdaten.
- Compare: maximal 20.000 kanonische Paare; Indexierungs- und Sitemap-Korpus sind identisch.
- Sprachen: nur Englisch, bis eine vollständige menschliche Native-Speaker-Prüfung belegt ist.

`SITEMAP_MIN_POP` kann den Sitemap-Boden für primäre Stadtseiten anheben, wird aber nie unter
2.000 geklemmt. Eine Sitemap darf damit keine Stadt-URL allein aufgrund ihrer Population bewerben,
deren Seitenmetadaten `noindex` verlangen.

## Empfohlene Freigabe

| Phase | `SITEMAP_MIN_POP` | Freigabe nur wenn |
|---|---:|---|
| Start | 50.000 | Staging-Crawl, Canonicals und Datenzustände sauber |
| Ausbau 1 | 10.000 | Indexierungsrate und Impressionen der Startkohorte stabil |
| Untergrenze | 2.000 | keine Soft-404-/Duplicate-Cluster, Crawl-Last gesund |

Nicht unter 2.000 absenken. Bei sinkender Indexierungsrate, Soft-404s, starkem Clusterverhalten oder
einer manuellen Maßnahme die Schwelle wieder anheben und die betroffene Seitenfamilie untersuchen.

## Pflichtprüfungen pro Phase

1. Staging-Crawl: Status, Canonical, Robots, Sitemap-Mitgliedschaft und interne Links vergleichen.
2. Datenzustände testen: vollständig, teilweise, leer und Upstream-Ausfall.
3. Search Console nach Seitentyp auswerten: eingereicht, indexiert, Soft 404, Duplikat, gecrawlt.
4. Content-Guard und vollständigen Produktionsbuild ausführen.
5. Neue Sprache separat nach `native-locale-release.md` freigeben; automatisierte Coverage ist kein Review.

Der Wortboden und die strukturelle Varianz werden durch `src/lib/seo/content-quality.guard.test.ts`
gesichert. Das ist eine Mindestanforderung, kein Ersatz für Suchnachfrage, Nutzerwert oder Live-Messung.
