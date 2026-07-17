# Last-/Stresstest-Harness (k6)

Reproduzierbare k6-Skripte hinter dem Bericht [`../stresstest-kapazitaet.html`](../stresstest-kapazitaet.html)
(Voll-Stack über nginx `:8080` → 2 Frontend-Replicas → Java → Postgres/Redis).

Voraussetzung: `k6` installiert, der Stack läuft (`docker compose up -d`). TLS ist selbstsigniert →
alle Skripte setzen `insecureSkipTLSVerify`.

## Vor jedem Lauf: Caches vorwärmen
Damit die Ziel-URLs im ISR-/Redis- **und** im nginx-Edge-Cache liegen (sonst misst man kalte Renders):
```bash
for u in de de/weather/germany/berlin de/weather/france/paris de/weather/japan/tokyo \
         de/countries de/best-weather/germany; do curl -sk -o /dev/null "https://localhost:8080/$u"; done
```

## Szenarien
| Skript | Zweck | Beispiel |
|---|---|---|
| `loadtest.js` | VU-Rampe auf warme Seiten / API / Mix (mit Think-Time) | `k6 run -e BASE=https://localhost:8080 -e PEAK=100 -e THINK=2 -e MIX=warm loadtest.js` |
| `browser.js` | realistische Browser-Session (1 Seite + 6 Assets/Iteration) | `k6 run -e PEAK=250 browser.js` |
| `cached.js` | Hypothese „alle Nutzer auf gecachten Seiten", **kein Think** (max. Durchsatz) | `k6 run -e SET=single -e PEAK=500 cached.js` (`SET`=single\|hot\|api) |
| `cached_real.js` | gecachte Seiten mit Denkzeit, große Nutzerzahl | `k6 run -e PEAK=500 cached_real.js` |

`browser.js` erwartet die aktuellen `/_next/static/*`-Asset-Hashes — nach einem Deploy ggf. neu setzen:
```bash
curl -sk https://localhost:8080/de | grep -oE '/_next/static/[^"]+\.(js|css)' | sort -u | head -6
```

## Wichtige Fallstricke
- **Per-IP-Rate-Bremse:** nginx deckelt pro IP (`edge` 30 r/s, `search` 5, `writeapi` 1). k6 kommt aus
  EINER IP → hohe „Fehler" bei viel Last sind die Bremse, **nicht** die App-Kapazität. Echter Traffic
  (viele IPs) wird nicht gebremst. Zum Messen der wahren Edge-Kapazität die Rate-Zonen temporär
  anheben (`deploy/nginx.conf`) und danach **zurücksetzen**.
- **Bottleneck live sehen:** parallel `docker stats --no-stream` — bleiben `api`/`redis` idle und ist
  `frontend` bei ~100 %, limitiert die HTML-Serialisierung; ist `proxy` hoch, limitiert TLS/gzip.
- **Kein Fluten der externen API:** die Szenarien treffen bewusst gecachte/statische Pfade; ein
  Burst auf viele KALTE Städte würde nur Open-Meteos Tagesquota verbrennen (429), nicht die App messen.
