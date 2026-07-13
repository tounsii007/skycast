# Staged Release Runbook — Long-Tail Freigabe der ~5 Mio. Städte

**Ziel (P2):** Nicht alle ~3,26 Mio. Städte-URLs auf einmal in die Sitemap geben.
Eine neue Domain hat wenig Crawl-Budget und keine Autorität — kippt man 5 Mio. dünne
URLs auf einmal in den Index, bewertet Google die **Site als Ganzes** schlechter
(Helpful-Content / Doorway-Risiko). Stattdessen: die Population-Schwelle **schrittweise
senken**, damit Google jede Charge auf Qualität bewerten kann und das Crawl-Budget
mitwächst.

## Mechanismus (bereits im Code)

Eine einzige Env-Variable steuert den Boden — **kein Code-Deploy nötig**, nur neu setzen:

```
SITEMAP_MIN_POP=<mindest-einwohnerzahl>
```

- Quelle: `src/lib/db/seo.ts` → `sitemapMinPop()` (Default **1** = alles freigegeben).
- Der Boden wirkt **deckungsgleich** auf Sitemap-Zählung, Keyset-Seiten und Chunk-Grenzen
  (bound param `$1`), sodass die Chunks nie widersprechen.
- Seiten-`robots` (noindex) und Sitemap teilen dasselbe Gate → eine URL in der Sitemap
  trägt nie `noindex`. Beim Absenken werden Seiten also **gleichzeitig** in Sitemap und
  Index-Freigabe nachgezogen.
- `< 1` wird auf `1` geklemmt; `pop = 0`-Platzhalter bleiben ohnehin `noindex`.

Nach dem Ändern: Sitemap revalidiert sich (Index `revalidate = 3600`, Chunks `86400`).
Optional beschleunigen über **IndexNow** (`POST /api/indexnow`, siehe
`src/lib/seo/indexnow.ts`), um die neu freigegebenen URLs sofort zu pushen.

## Empfohlene Ramp (an GSC-Signalen ausrichten, nicht am Kalender)

| Phase | `SITEMAP_MIN_POP` | grobe URL-Zahl* | Wechsel wenn … |
|---|---|---|---|
| Start (Woche 0) | `50000` | ~Großstädte | Sitemap eingereicht, GSC/Bing verifiziert |
| Phase 1 | `10000` | Mittelstädte | ≥ 80 % der Charge „indexiert" in GSC, keine Manual Action |
| Phase 2 | `2000` | Kleinstädte | Index-Rate der Vorcharge stabil, Impressionen steigen |
| Phase 3 | `500` | Orte | Index-Rate hält, Crawl-Statistiken gesund |
| Voll | `1` | kompletter Long Tail | Autorität + Crawl-Budget tragen den Rest |

\* Genaue Zahlen je Schwelle liefert das Inventar (`src/lib/seo/inventory.ts` /
Dashboard `/api/seo/dashboard`) — dort submitted-vs-indexed pro Kategorie ablesen.

**Abbruch-/Rückwärts-Signal:** Fällt die Index-Rate einer Charge deutlich oder erscheint
eine Manual Action, **Schwelle wieder anheben** und Content-Tiefe der betroffenen Tier
prüfen (siehe Content-Guard unten), bevor erneut gesenkt wird.

## Content-Qualität pro Charge (P1)

Jede freigegebene Stadt muss genug **einzigartige, nützliche** Prosa tragen (nicht nur
interpolierte Live-Zahlen). Abgesichert durch:

- `src/lib/seo/city-climate-intro.ts` — evergreen, pro Stadt variierende Klima-Prosa.
- `src/lib/seo/content-quality.guard.test.ts` — CI-Guard: Wortboden + strukturelle
  Varianz („kein Template dominiert > 20 %"). Schlägt fehl, wenn der Generator
  verdünnt wird → schützt alle 5 Mio. Seiten vor dem Doorway-Muster.

**Faustregel:** Lieber eine höhere `SITEMAP_MIN_POP` halten (weniger, tiefere Seiten)
als den kompletten Long Tail dünn freigeben. Erst absenken, wenn die aktuelle Tier
sauber indexiert **und** die Content-Tiefe steht.
