# WetterGetter.de / SkyCast — Deployment auf einem neuen Linux-Server

Anleitung, um die **komplette Datenbank 1:1** (inkl. ~7,5 M Orte und ~590 000 Ortsfotos)
auf einem frischen Linux-Server nachzubauen und die Seite unter einer eigenen **Domain**
mit **HTTPS** online zu bringen.

Der zuverlässigste Weg für *exakt dieselben Daten* ist ein **Postgres-Dump** der aktuellen
Datenbank, der auf dem neuen Server eingespielt wird — kein Neu-Import, keine Stunden an
GeoNames/OSM-Läufen.

---

## Was auf dem Server läuft (Überblick)

`docker-compose.yml` startet diese Container (via `nginx`-Proxy, der nach **Host-Header**
routet — es sind **zwei Websites** auf einem Server):

| Container | Rolle | erreichbar unter |
|---|---|---|
| `proxy` (nginx) | einziger öffentlicher Dienst, TLS + Routing | Port 443 |
| `frontend` | **Weathervio** (SSR) | **Default-Host** (jede Domain ohne eigenen Vhost) |
| `wetter-getter` | **WetterGetter.de** (SSR) — **derzeit deaktiviert**, siehe unten | eigener **Vhost** (`wettergetter.*`) |
| `backend` | Weathervio `/api/*` | intern |
| `api` | Spring-Boot-Wetterquelle (`/api/v1`, Open-Meteo-Proxy) | intern |
| `postgres` | Ortsdatenbank (7,5 M Orte) | nur loopback |

> Wenn deine Domain für **WetterGetter** sein soll → du änderst den WetterGetter-Vhost
> (Schritt 5b). Weathervio läuft auf dem Default-Host.

**Server-Voraussetzungen:** ~**25 GB freier Speicher** (DB ~5,5 GB + Indizes + Docker-Images),
**≥ 4 GB RAM**, Docker + Compose. Ports **80/443** offen.

---

## 0. (Optional) Aufräumen vor dem Dump — spart ~310 MB

Scratch-Tabellen aus früheren Daten-Korrekturen, die die Produktion nicht braucht:

```bash
docker exec skycast-postgres psql -U skycast -d skycast -c \
 "DROP TABLE IF EXISTS osm_nearest, cc_grid, maj, country_mismatch;"
```

> `osm_cc_backup` (~100 MB) ist das Reversibilitäts-Backup der Länder-Korrektur —
> behalten oder ebenfalls droppen.

---

## 1. Dump erstellen (auf dem aktuellen Rechner)

Ein komprimierter Custom-Format-Dump enthält **alles**: Schema, Daten, Indizes, Funktionen
(`f_unaccent`), Extensions (`pg_trgm`, `unaccent`), `place_images`, `backfill_swept` …

```bash
docker exec skycast-postgres pg_dump -U skycast -Fc -f /tmp/skycast.dump skycast
docker cp skycast-postgres:/tmp/skycast.dump ./skycast.dump      # → ~2 GB Datei
```

---

## 2. Neuen Linux-Server vorbereiten

```bash
# Docker + Compose installieren (Ubuntu/Debian):
curl -fsSL https://get.docker.com | sh
sudo apt-get install -y docker-compose-plugin git

# Projekt holen:
git clone https://github.com/tounsii007/skycast.git /opt/skycast
cd /opt/skycast
```

### `.env` anlegen und anpassen

```bash
cp .env.example .env
nano .env
```

Diese Werte für Produktion setzen:

| Variable | Produktions-Wert |
|---|---|
| `POSTGRES_PASSWORD` | **starkes, eindeutiges Passwort** (Compose hat keinen Fallback) |
| `REDIS_PASSWORD` | **URL-sicheres Zufallspasswort** für den isolierten Shared Cache |
| `FRONTEND_PORT` | `443` (öffentlicher HTTPS-Port) |
| `WETTERGETTER_SITE_URL` | `https://deine-domain.de` (für Sitemaps/OG/Canonical) |
| `NEXT_PUBLIC_WEATHERVIO_API` | optional: `https://weathervio-domain/api/v1` (nur wenn Weathervio öffentlich genutzt wird) |

> `POSTGRES_HOST` bleibt wie in `.env.example` — die App-Container erreichen die DB
> intern über den Service-Namen `postgres` (in `docker-compose.yml` fest verdrahtet).

> **Bestehendes PostgreSQL-Volume:** Das Ändern von `POSTGRES_PASSWORD` in `.env`
> ändert nicht automatisch das bereits initialisierte Datenbankkonto. Vor dem Neustart
> zuerst als Administrator `ALTER ROLE skycast WITH PASSWORD '<neuer-wert>';` ausführen
> und erst danach denselben Wert in `.env` setzen. So bleiben Anwendung und Volume synchron.

---

## 3. Dump hochladen und einspielen

```bash
# vom alten Rechner auf den Server kopieren:
scp ./skycast.dump  user@SERVER_IP:/opt/skycast/

# auf dem Server: NUR Postgres starten (legt leeres Schema an):
cd /opt/skycast && docker compose up -d postgres
sleep 15                                   # bis Postgres "healthy"

# Dump in den Container + wiederherstellen (--clean ersetzt die leeren Init-Tabellen):
docker cp skycast.dump skycast-postgres:/tmp/skycast.dump
docker exec skycast-postgres pg_restore -U skycast -d skycast \
   --clean --if-exists --no-owner /tmp/skycast.dump
```

> Dauert einige Minuten (7,5 M Zeilen + Indizes werden neu aufgebaut). `--clean --if-exists`
> ersetzt die vom Init-Schema angelegten leeren Tabellen sauber. Danach prüfen:

```bash
docker exec skycast-postgres psql -U skycast -d skycast -c \
 "SELECT (SELECT count(*) FROM places) orte,
         (SELECT count(*) FROM place_images WHERE url IS NOT NULL) fotos;"
# erwartet: ~7,5 M Orte, ~590 000 Fotos
```

---

## 4. Alle App-Container starten

```bash
docker compose up -d --build      # frontend, backend, wetter-getter, api, proxy
docker compose ps                 # alle "Up"/"healthy"?
```

---

## 5. Domain + HTTPS (statt self-signed)

**5a. DNS:** Beim Domain-Anbieter einen **A-Record** anlegen → zeigt auf die **öffentliche IP**
des Servers (für `deine-domain.de` und ggf. `www.deine-domain.de`).

**5b. nginx-Vhost anpassen** — in `deploy/nginx.conf` beim WetterGetter-`server` den
`server_name` von
```
server_name wettergetter.localhost wettergetter.de www.wettergetter.de;
```
auf deine Domain ändern:
```
server_name deine-domain.de www.deine-domain.de;
```
(Der Default-`server` mit `server_name _` bleibt = Weathervio auf jeder anderen Host-Anfrage.)

**5c. Echtes TLS-Zertifikat (Let's Encrypt)** statt des self-signed. nginx erwartet die
Dateien unter `deploy/certs/` als **`fullchain.pem`** und **`privkey.pem`**:

```bash
sudo apt-get install -y certbot
docker compose stop proxy                       # Port 80/443 kurz freigeben
sudo certbot certonly --standalone -d deine-domain.de -d www.deine-domain.de
# Zertifikate an den von nginx erwarteten Ort/Namen kopieren:
sudo cp /etc/letsencrypt/live/deine-domain.de/fullchain.pem /opt/skycast/deploy/certs/fullchain.pem
sudo cp /etc/letsencrypt/live/deine-domain.de/privkey.pem   /opt/skycast/deploy/certs/privkey.pem
docker compose up -d proxy
```

**5d. Ports/Firewall:** `FRONTEND_PORT=443` in `.env` (Schritt 2) sorgt dafür, dass der Proxy
auf 443 lauscht. Ports **80 und 443** in der Server-Firewall öffnen:
```bash
sudo ufw allow 80/tcp && sudo ufw allow 443/tcp
```

**5e. Zertifikat automatisch erneuern** (Let's Encrypt läuft nach 90 Tagen ab) — Cronjob:
```bash
# crontab -e  → monatlich erneuern, Zertifikate neu kopieren, proxy neu laden:
0 3 1 * *  certbot renew --quiet && \
  cp /etc/letsencrypt/live/deine-domain.de/fullchain.pem /opt/skycast/deploy/certs/fullchain.pem && \
  cp /etc/letsencrypt/live/deine-domain.de/privkey.pem   /opt/skycast/deploy/certs/privkey.pem && \
  cd /opt/skycast && docker compose up -d proxy
```

---

## 6. Verifizieren

```bash
curl -I https://deine-domain.de           # HTTP 200
```

Im Browser `https://deine-domain.de` öffnen → Wetter + Ortsfotos müssen sofort da sein.
Eine Stichprobe, dass die Fotos wirklich aus der DB kommen:
```bash
docker exec skycast-postgres psql -U skycast -d skycast -c \
 "SELECT cc, count(*) FROM place_images WHERE url IS NOT NULL GROUP BY cc ORDER BY 2 DESC LIMIT 5;"
```

---

## Wartung & Betrieb

- **Geprüfte Backups und Wiederherstellung:** `deploy/backup.py` ersetzt den einfachen
  Dump-Cron. Einrichtung und externe Kopie stehen unter
  [Verified backups and restore drills](#verified-backups-and-restore-drills).
- **WetterGetter ist deaktiviert (20.08.2026).** Der Dienst steht hinter dem Compose-Profil
  `wettergetter` und wird von keinem gewöhnlichen `docker compose up -d` mehr gestartet — und
  vor allem nicht mehr **gebaut**. Das ist der eigentliche Grund für das Profil: der Dienst hat
  einen Build-Kontext, sein Image wurde vom Host gelöscht, und Compose baut ein fehlendes Image
  ungefragt nach. Auf dieser RAM- und plattenknappen Maschine wäre ein zweiter Next-Build mitten
  im Deploy genau die Überraschung, die den Host schon einmal lahmgelegt hat. Entfernt wurde
  nichts: Definition, nginx-Vhost und die App unter `wetter-getter-frontend/` bleiben.
  Wieder anschalten:
  ```bash
  docker compose --profile wettergetter up -d --build wetter-getter
  ```
- **App-Update später (WetterGetter, sofern aktiviert):** `git pull && docker compose --profile wettergetter up -d --build wetter-getter`
  (die Datenbank bleibt unberührt). Für **Weathervio** gilt die Sequenz unten — ein einfaches
  `up -d` nimmt dort beide Frontend-Replicas gleichzeitig aus dem Verkehr.
- **Persistenz:** Das Postgres-Volume (`skycast-suite_skycast-pgdata`) macht die DB
  neustart-fest (übersteht Container-/Server-Neustarts und Deploys).
- **Fotos ergänzen** (nach neuen Orten): `node wetter-getter-frontend/scripts/backfill-all-images.mjs ALL`
  — überspringt fertige Länder (`backfill_swept`), ergänzt neue Orte.
- **IndexNow (Bing/Yandex/Seznam/Naver) — stündlicher Push** (`deploy/indexnow-push.py`, root-Cron):
  ```bash
  10 * * * * flock -n /tmp/indexnow.lock python3 /opt/weathervio/deploy/indexnow-push.py >> /opt/weathervio/logs/indexnow.log 2>&1
  python3 deploy/indexnow-push.py --dry-run     # Plan zeigen, nichts senden
  python3 deploy/indexnow-push.py --report 14   # Tagessummen: Art, Status, Pakete, URLs
  ```
  Meldet URLs aus den Sitemap-Chunks in Rangfolge (core, Top-Städte, Länder …) mit Tageslimit
  (Standard 10000) direkt an `api.indexnow.org`; der Schlüssel kommt aus dem laufenden Container und
  wird vorher gegen `/indexnow-key.txt` geprüft. Zustand in `/var/lib/weathervio/indexnow.sqlite`.
  Wirkung messen: `python3 deploy/yandexday.py <tag> /tmp/y.json` daneben legen.

  **Der Cron ruft das Skript OHNE Optionen auf — was im Skript als Standard steht, ist das, was
  läuft.** Das gilt seit dem 28.09.2026, und es galt vorher NICHT: die Cron-Zeile trug
  `--alt-langs ru,tr,zh,ja,ko --limit 5000` und überstimmte damit jeden Standardwert im Skript.
  Wer also die Defaults anpasst und nicht in `crontab -l` nachsieht, ändert nichts — genau das war
  hier fast passiert. Die Optionen sind deshalb aus der Cron-Zeile **entfernt** worden: eine
  Einstellung, zwei Orte, ist ein Ort zu viel.

  Am 27./28.09.2026 auf Bings Befunde hin angepasst: `--alt-langs` von `ru,tr,zh,ja,ko` auf
  `vi,ja,zh,ko,ru,tr` (**`vi` fehlte** — dự báo thời tiết ist mit 1.800 Impressionen Bings
  größter Einzelposten), `--limit` von 5000 auf 10000 (bei 5000 dauert ein Volldurchlauf
  75 Tage), und der Takt von täglich auf **stündlich** — gegen Bings Befund „IndexNow is in batch
  mode". Das Tageslimit bleibt dasselbe, es verteilt sich nur über den Tag
  (`budget = limit − sent_on(today)`), und `flock` verhindert Überlappung.

  Gelebte Zeile (root-crontab, Stand 28.09.2026; ein Deploy ändert sie NICHT):
  ```bash
  10 * * * * flock -n /tmp/indexnow.lock python3 /opt/weathervio/deploy/indexnow-push.py >> /opt/weathervio/logs/indexnow.log 2>&1
  ```
- **Aufrufe eines Tages auswerten** (auf dem Server, im Compose-Verzeichnis):
  ```bash
  node scripts/analyse-aufrufe.mjs                  # gestern
  node scripts/analyse-aufrufe.mjs --tag=2026-08-18 # bestimmter Tag
  node scripts/analyse-aufrufe.mjs --json > tag.json
  ```
  Quelle sind die datumsgestempelten nginx-Logs (`logs/nginx/access-YYYY-MM-DD.log`).
  Die App-Telemetrie (`/api/views/pages`, `/api/stats`) zählt **kumulativ** seit Beginn
  und kann einen einzelnen Tag grundsätzlich nicht ausweisen — dafür ist das Log da.

---

## Weathervio-Update auf einen neuen Stand (Runbook)

Die Reihenfolge ist nicht beliebig — jeder Schritt existiert wegen eines Vorfalls.

> **Als ein Befehl:** `bash deploy/vps-update.sh` führt genau diese Reihenfolge aus und ergänzt,
> was der Block unten dem Operator überlässt — Build-Cache und verwaiste Images **vor** dem Build
> weggeräumt, RAM/Swap/Load/Top-Prozesse und freier Platz alle zwei Minuten protokolliert, harte
> Untergrenze für den Plattenplatz, und der Build wird vollständig abgewartet. `DRY_RUN=1` zeigt
> jeden Befehl, ohne etwas anzufassen. Die Reihenfolge-Invarianten hält
> `deploy/vps-update.test.sh` fest, damit Skript und dieses Runbook nicht auseinanderlaufen.
> Wer lieber Schritt für Schritt geht, nimmt weiterhin den Block hier:

```bash
cd /opt/weathervio
git status --porcelain          # deploy/nginx.conf darf NICHT lokal modifiziert sein (sonst kein ff-Pull)
docker tag skycast-app:latest skycast-app:prev   # Rollback-Punkt VOR dem Überschreiben von :latest
git pull --ff-only
# Stempelt beide Images mit dem Commit, aus dem sie gebaut werden (Label
# org.opencontainers.image.revision in docker-compose.yml). Ohne das steht dort "unknown".
export GIT_REVISION="$(git rev-parse HEAD)"

# nginx.conf VOR dem Recreate testen — ein Syntaxfehler nimmt sonst die ganze Seite offline.
# Ohne den certs-Mount schlägt der Test IMMER fehl und verdeckt echte Fehler.
docker run --rm -v /opt/weathervio/deploy/nginx.conf:/etc/nginx/nginx.conf:ro \
  -v /opt/weathervio/deploy/certs:/etc/nginx/certs:ro \
  --entrypoint nginx nginx:1.30.4-alpine -t

# RAM freigeben: der Host ist strukturell überbucht (~130 % der Limits), ein Build daneben
# treibt ihn in den Swap-Thrash. Eine Replica bedient weiter.
docker compose stop warmer
docker stop weathervio-frontend-<n>

# Bauen und den Build VOLLSTÄNDIG abwarten. NIE ein Recreate starten, während der Build läuft —
# genau das hat den Host am 07.08.2026 drei Stunden eingefroren.
# Die api (eigenes Image skycast-api) nur, wenn sich unter api/ seit dem Commit ihres LAUFENDEN
# Images etwas geändert hat — nicht seit dem letzten Pull: gepullt heißt nicht gebaut.
#   git diff --stat "$(docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' skycast-api:latest)" HEAD -- api/
# Dann ZUERST und nacheinander (parallel frisst Maven + Next den RAM):
#   docker tag skycast-api:latest skycast-api:prev
#   setsid nohup bash -c 'docker compose build api && docker compose build backend' > build.log 2>&1 < /dev/null &
setsid nohup bash -c 'docker compose build backend' > build.log 2>&1 < /dev/null &
# ... auf "BUILD_EXIT=0" warten ...

# Die api VOR dem Web-Roll (sonst bewirbt die Sitemap Seiten, die das Web schon noindex setzt).
docker compose up -d --no-deps api

# Rollierend ausrollen: nie null bedienende Replicas.
docker rm weathervio-frontend-<n>
docker compose up -d --no-deps --no-recreate --scale frontend=2 frontend
bash deploy/rolling-frontend.sh
SERVICE=backend bash deploy/rolling-frontend.sh
docker compose up -d --force-recreate warmer

# nginx.conf geändert? Dann PFLICHT --force-recreate: die Datei ist als EINZELNE Datei gemountet,
# git pull gibt ihr eine neue Inode, und ein bloßes `nginx -s reload` liest weiter die alte.
docker compose up -d --force-recreate proxy

# Caches, die der neue Build ungültig macht (siehe Skript-Kopf für das Warum).
bash deploy/post-deploy-cache.sh
```

**Der letzte Schritt ist nicht optional.** Der ISR-Cache in Redis überlebt den Deploy, und ein
gecachter Seiten-Body verweist auf `/_next/static/chunks/*` des ALTEN Builds — die im neuen Image
nicht mehr existieren. Beim v1.20.64-Deploy lieferte die Startseite deshalb weiter alte HTML, von
deren 27 Chunks 6 mit 404 antworteten: die meistbesuchte Seite hydratisierte nicht, bis der Eintrag
nach `revalidate = 1800` von selbst ausgelaufen wäre. Seiten mit kürzerem Fenster hatten sich da
längst erneuert — deshalb sieht eine Stichprobe auf Städteseiten unauffällig aus.

**Danach verifizieren** (nicht nur „läuft"):

```bash
curl -s https://weathervio.com/ | grep -o 'name="version" content="[^"]*"'   # = neue Version?
curl -s https://weathervio.com/de/weather/germany/marburg | grep -o '<html[^>]*>'  # lang/dir korrekt?
```

**Die api baut `vps-update.sh` seit v1.26.58 selbst**, wenn ihr laufendes Image hinter dem Checkout
liegt: mit Stempel entscheidet ein `git diff` unter `api/` seit dem Stempel-Commit, ohne Stempel
(Handbau, altes Image) das Image-Alter gegen den letzten `api/`-Commit. `FORCE_API=1` bzw.
`SKIP_API=1` übersteuern das. Vorher war „Java-Änderung → api bauen" Handarbeit und wurde dreimal
vergessen: am 14.08. (Region-Breadcrumb fehlte), am 29.08. (Tiers Wochen auseinander) und bis zum
15.09.2026 (Sitemap-Boden noch 2.000 → ~61.000 noindex-Städteseiten beworben). Der Verify-Schritt
bricht jetzt ab, wenn ein Container nicht auf dem aktuellen Image läuft oder ein Image nicht zum
Checkout passt — und seit api 1.3.2, wenn die api über `/actuator/info` (build-info) eine andere
Version meldet als `api/pom.xml`.

Zusätzlich schützt sich die Sitemap selbst: `/api/v1/places/sitemap/count` meldet seit api 1.3.2
auch den angewandten Boden (`minPop`). Liegt er unter dem Seitenboden des Webs, lässt die
Web-Sitemap die Städte-Chunks weg und loggt `[sitemap] city chunks omitted — the tiers disagree`,
statt noindex-Seiten zu bewerben.

**Server-`.env` gegen Compose-Defaults:** Nach dem Pull vergleicht `deploy/env-drift.py` die
`.env` mit jedem nicht-leeren `${NAME:-default}` der Compose-Dateien, die gerade ausgerollt werden,
und warnt für jeden Schlüssel, der abweicht und nicht in `deploy/env-overrides.allow` steht (dort nur
mit Begründung). Es gibt **nur Namen** aus, nie Werte. Standard: Warnung; `STRICT_ENV=1` bricht vor
dem Build ab. Von Hand: `python3 deploy/env-drift.py --env /opt/weathervio/.env --allow deploy/env-overrides.allow`.

### Sitemap-Wächter

Jeder Tier kann für sich korrekt sein, während ihre Kombination im Betrieb kippt — so bewarb die
Sitemap vom 07. bis 15.09.2026 ~61.000 Städteseiten, die selbst `noindex` trugen, und kein Test sah
es. `deploy/sitemap-watch.py` prüft die Kombination: eine Stichprobe aus der **Live**-Sitemap (ein
Chunk je Familie, `cities` immer dabei), jede URL muss direkt 200 liefern, darf kein `noindex`
tragen (Meta oder `X-Robots-Tag`) und muss auf sich selbst kanonisieren.

```bash
python3 deploy/sitemap-watch.py                      # 200 URLs, Schwelle 2 %, Exit 1 = Alarm
python3 deploy/sitemap-watch.py --sample 400 --json /tmp/sitemap-watch.json
```

Nach einem Deploy erst **~10 Minuten** warten (Warmer, Kaltstart) — direkt danach misst er den
eigenen Lasttest. Vorgesehen als täglicher Cron (noch nicht eingerichtet, braucht Freigabe):

```cron
20 5 * * * cd /opt/weathervio && python3 deploy/sitemap-watch.py --json logs/sitemap-watch-latest.json >> logs/sitemap-watch.log 2>&1
```

---

## Crawler-Auswertung aus dem nginx-Log

Drei Skripte in `deploy/`, alle read-only, alle on-demand (kein Dienst, kein Dauer-RAM). Sie
brauchen `python3-maxminddb` und `/opt/weathervio/geoip/dbip-asn.mmdb` — beides liegt auf dem VPS,
die GeoIP-Datenbank wird per Cron monatlich erneuert (`geoip-update.sh`, server-local).

```bash
# Wer hat gecrawlt? Alle Crawler, Requests vs. echte Seitenaufrufe.
python3 deploy/botstats.py 2026-08-26T22:00:00 2026-08-27T22:00:00 logs/nginx/access-2026-08-2[67].log

# Nur Google, ASN-verifiziert: nach Agent, Stundenverlauf, Top-Ansichten, Antwortzeiten.
python3 deploy/googleday.py 2026-08-26T22:00:00 2026-08-27T22:00:00 logs/nginx/access-2026-08-2[67].log

# Welche Sitemap-Chunks hat ein Crawler wirklich geholt? (ASN 15169 = Google, 714 = Apple)
curl -s https://weathervio.com/sitemap.xml | grep -oE '<loc>[^<]+</loc>' \
  | sed 's#</\?loc>##g; s#https://weathervio.com##' > /tmp/sm_all.txt
python3 deploy/sitemapreal.py /tmp/sm_all.txt 15169 'Googlebot|GoogleOther' logs/nginx/access-2026-08-2*.log
```

**Die Serveruhr läuft UTC und liegt 2 h hinter Berlin.** Ein Berliner Kalendertag ist das Fenster
22:00 UTC des Vortages bis 22:00 UTC — und braucht deshalb BEIDE Logdateien. Wer nur
`access-<heute>.log` nimmt, verliert die ersten zwei Stunden, und das sind regelmäßig die
stärksten.

**Nach ASN filtern, nicht nach User-Agent.** Der eigene Warmer (über die öffentliche VPS-IPv6,
IONOS) und Audit-Läufe vom Heimanschluss senden Googlebot- und Applebot-UAs. Am 27.08.2026 ergab
dieselbe Sitemap-Auswertung UA-gefiltert 314 von 314 gelesenen Chunks und 305 gedrosselte
Googlebot-Requests — ASN-gefiltert waren es 202 von 314 und null Drosselungen. Faktor 3, zwei
falsche Schlüsse. `botstats.py` klassifiziert bewusst nach UA und zeigt die ASN nur als Spalte
(es soll ja auch Tarnungen sichtbar machen); für belastbare Zahlen die anderen beiden nehmen.

**Nachtests nie mit dem Bot-UA fahren, den man gerade misst** — der eigene `curl` landet im selben
Log und verfälscht die nächste Auswertung. `-H 'User-Agent: weathervio-seo-audit/1.0'` nehmen.

Weiter server-local (bewusst nicht im Repo, siehe `.git/info/exclude` auf dem VPS): `gcrawl.py`,
`geostats.py`, `geostats-trend.py`, `cert-deploy.sh`, `geoip-update.sh`.
Den bisherigen serverlokalen Backup-Cron nach erfolgreichem Probelauf durch die
versionierte Routine unten ersetzen; nicht beide parallel installieren.

---

## Wichtige Hinweise

- **Dump/Restore = identische Daten** (inkl. der ~590 000 Fotos, aller Länder-/Namens-Fixes,
  Indizes, Funktionen). Kein Neu-Import nötig.
- **Zwei Frontends, ein Server:** nginx routet per Host-Header — WetterGetter auf seinem
  Vhost, Weathervio als Default. Für nur eine Seite reicht es, den passenden Vhost auf deine
  Domain zu setzen; der andere Container darf trotzdem mitlaufen.
- **Backend:** Der Spring-`api`-Container ist die primäre Wetterquelle (Open-Meteo-Proxy) —
  läuft im Compose mit, kein separater Schritt.

---

## Alternative: DB komplett neu aufbauen (NICHT empfohlen)

Nur falls du bewusst von null startest statt den Dump einzuspielen:

1. Leere DB (Schema via `web/db/schema.sql`, wird beim ersten Postgres-Start automatisch geladen).
2. GeoNames/OSM-Import-Skripte in `wetter-getter-frontend/scripts/` ausführen
   (`import-osm-*.mjs`, GeoNames-Dumps laden).
3. Daten-Fixes: `fix-osm-country.mjs`, `fix-osm-country-polygon.mjs`.
4. Such-Indizes: `psql -f wetter-getter-frontend/scripts/search-indexes.sql`.
5. Ortsfotos weltweit: `node wetter-getter-frontend/scripts/backfill-all-images.mjs ALL`.

→ Dauert Stunden und ist fehleranfälliger. **Dump/Restore ist der empfohlene Weg.**


## Verified backups and restore drills

`deploy/backup.py` erzeugt PostgreSQL-Sicherungen im komprimierten Custom-Format,
prüft SHA-256 und `pg_restore --list` und kopiert Archiv, Prüfsumme und Prüfbeleg
per SSH/`rsync --checksum` auf einen zweiten Rechner.

1. `deploy/backup.env.example` außerhalb des Repositories als
   `/etc/skycast-backup.env` ablegen. Tatsächlichen Container, lokale Pfade und den
   **separaten** Backup-Rechner eintragen; die Datei nur für den Backup-Benutzer
   lesbar machen.
2. Python 3, rsync, Docker-Zugriff und SSH-Zugang mit Schlüssel und bekanntem
   Host-Schlüssel bereitstellen. Zielverzeichnis vorher anlegen. SSH läuft ohne
   Passwortabfrage und mit 15 Sekunden Verbindungsaufbau; Hostprüfung bleibt aktiv.
3. Mit gesetzter Umgebung `python3 deploy/backup.py backup` und anschließend
   `python3 deploy/backup.py restore-latest` ausführen. Erfolgreichen
   `.restore-test.json`-Beleg prüfen. Der Probelauf braucht zusätzlich Platz für
   eine vollständige wiederhergestellte Datenbank.
4. Erst danach `deploy/backup.cron` an die tatsächliche Installation anpassen und
   installieren. Die Vorlage sichert täglich um 03:00 und prüft sonntags um 04:00
   die letzte geprüfte Sicherung. Alten Dump-Cron dabei ersetzen.

Ohne `BACKUP_REMOTE=user@host:/verzeichnis` bricht die Sicherung ab.
`BACKUP_LOCAL_ONLY=1` ist eine ausdrückliche Ausnahme für lokale Tests und die
wegwerfbare CI-Datenbank. Zugangsdaten gehören nicht ins Repository; Zugriffsschutz
und Verschlüsselung auf dem Backup-Speicher entsprechend dessen Betrieb einrichten.

Lokal bleiben standardmäßig 14 Tage erhalten (`BACKUP_RETENTION_DAYS`, 1–365).
Bei fehlgeschlagener Sicherung, Prüfung oder Übertragung wird der Altbestand nicht
bereinigt. Die Aufbewahrung am externen Ziel separat konfigurieren, z. B. 30 Tage.
Die Routine verwendet eine Betriebssystem-Sperre gegen parallele Sicherungsläufe.

`restore-test <archiv>` prüft die Prüfsumme, führt `pg_restore --exit-on-error` in
`skycast_restore_test_<zufallswert>` aus und verlangt einen nicht leeren
`places`-Datensatz. Nur diese neu erzeugte Datenbank wird danach entfernt. Der
Erfolg wird in `<archiv>.restore-test.json` dokumentiert. Eine echte Wiederherstellung
in Produktion bleibt ein eigener Betriebsschritt.

Cronfehler und fehlende Tagesarchive/Wochenbelege müssen einen Betriebsalarm auslösen.
Tägliche Sicherung bedeutet bis zu 24 Stunden Datenverlust; die tatsächliche
Wiederherstellungsdauer anhand des vollständigen Probelaufs messen. Der echte
PostgreSQL-Roundtrip in CI arbeitet mit einer kleinen Fixture und ersetzt diese
Produktionsmessung nicht. Die Vorlagen werden durch einen Quellcode-Deploy weder
installiert noch mit externen Zugangsdaten versehen.

## Versionierte Schemaänderungen

Docker aktiviert `SKYCAST_DB_MIGRATE_ON_STARTUP=true`: Flyway prüft und migriert die
Anwendungstabellen, bevor die API gesund und das abhängige Frontend gestartet wird.
Bestehende Datenbanken werden auf Version 0 übernommen und führen danach die
additive V1 und folgende Migrationen aus. Vor dem ersten Rollout ein geprüftes
Backup erstellen. SQL unter `api/src/main/resources/db/migration/` nach Anwendung
nicht bearbeiten; Korrekturen erhalten eine neue Version. Kein automatisches
`repair`, `clean` oder Schema-Downgrade. GeoNames-Importe bleiben separat.

Lokal ist die Migration beim Start standardmäßig aus; der erste persistente Zugriff
prüft dann das Schema. Weitere Einzelheiten und der geschützte Performance-Bericht
stehen in [api/README.md](api/README.md).

### Wetterprüfung vor dem VPS-Rollout

Baue den Release aus einem sauberen Checkout des aktuellen VPS-Quellstands. Gib beim
Staging-Build den vollständigen Git-Hash als `GIT_REVISION` an. Prüfe Backup und
Wiederherstellung mit einer separaten Staging-Datenbank. Starte die API einmal mit V3
und danach mit V4. Prüfe anschließend das vorherige API-Image auf dem migrierten
Staging-Schema. Die Datenbank bleibt dabei auf V4. Prüfe auch das vorherige Web-Image
und die zugehörige Proxy-Konfiguration.

Mit einem zugelassenen Staging-Profil lädt dieser Aufruf Vorhersagen für Berlin und
London über den Proxy und prüft Daten, Webversion und Commit:

```sh
node web/scripts/data-health.mjs --base="$STAGING_WEATHER_ORIGIN" \
  --expected-version="$WEB_VERSION" --expected-revision="$GIT_REVISION" --controlled-only
```

`deploy/vps-update.sh` verlangt eine aktuell geprüfte weltweite Quelle in der
Produktionskonfiguration und die passende, frische Vorhersage im Staging-Cache.
Es prüft beides vor dem ersten Dienststopp. Setze dafür `STAGING_WEATHER_ORIGIN`
auf den geprüften Staging-Proxy. Der Cache-Test im Rollout löst keine neuen
Anbieterabrufe aus. Der anschließende Produktionstest prüft die tatsächliche
Vorhersage der veröffentlichten Revision.

Scheitert bereits der Build, startet das Skript die zuvor pausierten Container
mit ihren bisherigen Images. Für einen Rollback nach der Umschaltung prüfe die
vorherigen API-, Web- und Proxy-Images als zusammengehörigen Stand. Lasse die
Schemaänderungen stehen und prüfe Vorhersage und Datenbereitschaft nach der
Rückkehr. Beim Rückwechsel auf einen API-Stand ohne gemeinsame Quotenverwaltung
muss der bisherige Egress-Schutz weiterhin greifen.

`WEATHER_PROVIDERS_CACHE_ONLY=true` pausiert neue Abrufe. Mit
`WEATHER_PROVIDERS_ENABLED=true` liefert die API vorhandene Vorhersagen bis zur
jeweiligen Daten- und Freigabefrist aus. Für deaktivierte Quellen oder leere Caches
bleibt die Vorhersage unverfügbar. Der globale Ausschalter
`WEATHER_PROVIDERS_ENABLED=false` schaltet die gesamte kontrollierte Auslieferung ab.

## Datenbereitschaft nach dem Produktionsreview vom 23. November 2026

Der lokale Web-Quellstand wurde in acht Iterationen von 1.35.79 auf 1.35.87
weiterentwickelt. Die beobachtete Produktion meldet 1.41.36; deren privater
Quellstand ist hier nicht authentifiziert erreichbar. Vor einem Rollout die
Änderungen gegen diesen Quellstand übernehmen und die Version auf dessen
Release-Linie fortführen. Das lokale Versionsupdate ist kein Produktionsupdate.

`cd web` und `npm run smoke:data -- --base=https://weathervio.com` prüfen per GET
Luftdaten für Berlin und London, Modellgefahren und Basisvorhersage für Berlin
sowie amtliche Warnungen für Berlin, London, New York und Sydney. Der Bericht
weist Datenalter und Antwortzeit getrennt aus. Amtliche Abrufe über fünf
Sekunden gelten als langsam. Beim Rollout vergleicht `--expected-version` die
Version der veröffentlichten deutschen Startseite mit dem lokalen Paketstand.
Auch HTTP 200 mit Fehlerhülle, ungültigen Daten oder Last-good-Fallback gilt als
nicht bereit. Jeder Aufruf hat eine Frist von 15 Sekunden. Die Prüfung schreibt
keine Stimmen, Benachrichtigungen oder anderen Nutzdaten.

Beim Review antworteten `/api/air` und `/api/severe` mit 502, amtliche Warnungen
mit 200. Die Ursache dieser produktiven 502 ist ohne Serverlogs und aktive
Konfiguration nicht belegt. Im echten Deployment die Backend-Erreichbarkeit,
Proxyzuordnung, Upstream-Antwort und Providerkonfiguration anhand der betroffenen
Requests prüfen. Die neuen gedrosselten Serverdiagnosen protokollieren
Request-Familie und Status ohne Zugangsdaten oder Koordinaten;
`x-upstream-status`, `x-data-source` und `x-data-checked-at` helfen beim Zuordnen.
Ein alter Last-good-Wert verbessert die Darstellung, ersetzt aber keinen grünen
Datenbereitschaftstest. Nach der Ursachenbehebung Probe erneut ausführen und
die Warnungs-/Luftdatenansichten im Browser prüfen.
# November 29 release verification

Review the production-based candidate described below before choosing the
release source. Run `npm run check:release`, lint, unit tests, a production build and
the `accessible-controls.spec.ts` browser journey before rollout.

After a rollout, run `npm run smoke:data -- --base=https://weathervio.com`
from `web/`. A `provider_configuration` failure means that the deployed
Open-Meteo credentials were rejected. Supply the valid commercial key through
the existing secret/environment configuration and restart the affected API/web
services. The implementation intentionally does not switch commercial traffic
to a free endpoint. Rejected credentials produce a sanitized 503 with a
five-minute cooldown; corrected configuration is picked up after restart.
Last-good responses retain their original age and are marked stale.
The VPS rollout script runs the public probe during verification. The
`Live weather data` GitHub workflow runs twice per hour on the default branch
and reports a failed run when both samples fail.

The edge access log now records `rl`, `cl`, `pf` and `cache` so 429s can be
separated into request-rate, connection and Next prefetch activity. Summarize a
copied log with `python deploy/edge-health.py path/to/access.log`.
Compare non-prefetch 429 counts before changing proxy limits; the limits are
unchanged by this release. Real-user LCP/INP samples still need to accumulate
after deployment; browser fixture results are not field-performance evidence.

Mit konfiguriertem internem API-Zugriff zeigt `cd web && npm run report:vitals`
LCP, INP und CLS je Seitentyp und Geräteklasse. `--days=14` wählt den Zeitraum,
`--min-samples=100` die Mindestgröße für die Auswertung. Der Bericht weist die
Obergrenze des p75-Histogrammintervalls sowie die jeweilige Stichprobengröße aus.


### Production-based review candidate, November 30

The working `web/` tree and the recorded production source differ beyond this
optimization. The reviewed integration lives in
`.validation-cache/production-candidate-20261130`, based on production verification
commit `c3ec33addd6e7abe06361bcece1aeb8156f99dd8` (application 1.41.52).
Use the source overlay recorded in
`auswertung/optimization-2026-11-29/candidate-source.json` to review this release
against that base. Preserve other local work when applying it. The candidate
keeps production deadlines, live warning status, current browser classification
and existing CI checks. Its release version is 1.41.59; it has not been deployed.

The 1.41.58 local review ZIP is an earlier Windows sample build, explicitly
labelled as sample data. It is not a live deployment package and predates the
1.41.59 hydration fixes. A fresh production build and browser acceptance with
live data remain required before rollout. The commercial provider key was
confirmed unavailable on November 30; no credentials belong in chat or archives.
