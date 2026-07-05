# WetterGetter.de — Deployment auf einem neuen Linux-Server

Anleitung, um die **komplette Datenbank 1:1** (inkl. ~7,5 M Orte und ~590 000 Ortsfotos)
auf einem frischen Linux-Server nachzubauen und die Seite unter einer eigenen **Domain**
mit **HTTPS** online zu bringen.

Der zuverlässigste Weg für *exakt dieselben Daten* ist ein **Postgres-Dump** der aktuellen
Datenbank, der auf dem neuen Server eingespielt wird. Kein Neu-Import, keine Stunden an
GeoNames/OSM-Läufen.

**Größenordnung:** DB gesamt ~5,5 GB (davon `places` ~5 GB) → komprimierter Dump ~2 GB.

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
cp .env.example .env      # dann .env editieren: Passwörter/Ports setzen!
```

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

> Dauert einige Minuten (7,5 M Zeilen + Indizes werden neu aufgebaut). Danach prüfen:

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
des Servers (für `deine-domain.de` und ggf. `www`).

**5b. nginx-Vhost anpassen** — in `deploy/nginx.conf` den Host-Namen eintragen (dort steht
aktuell `wettergetter.localhost`) → auf `deine-domain.de` ändern.

**5c. Echtes TLS-Zertifikat (Let's Encrypt)** statt des self-signed:

```bash
sudo apt-get install -y certbot
docker compose stop proxy                       # Port 80/443 kurz freigeben
sudo certbot certonly --standalone -d deine-domain.de
# Zertifikate an den Ort legen, den nginx erwartet (deploy/certs):
sudo cp /etc/letsencrypt/live/deine-domain.de/fullchain.pem deploy/certs/cert.pem
sudo cp /etc/letsencrypt/live/deine-domain.de/privkey.pem   deploy/certs/key.pem
docker compose up -d proxy
```

**5d. Ports/Firewall:** In `docker-compose.yml` beim `proxy` `"${FRONTEND_PORT:-8080}:443"`
auf **`"443:443"`** setzen (plus einen `80:80`-Redirect), und Ports **80/443** in der
Server-Firewall öffnen.

**5e. Zertifikat automatisch erneuern** (Let's Encrypt läuft nach 90 Tagen ab):

```bash
# Cronjob (monatlich): erneuern + Zertifikate neu kopieren + proxy neu laden
0 3 1 * *  certbot renew --quiet && \
  cp /etc/letsencrypt/live/deine-domain.de/fullchain.pem /opt/skycast/deploy/certs/cert.pem && \
  cp /etc/letsencrypt/live/deine-domain.de/privkey.pem   /opt/skycast/deploy/certs/key.pem && \
  cd /opt/skycast && docker compose up -d proxy
```

---

## 6. Verifizieren

```bash
curl -I https://deine-domain.de           # HTTP 200
```

Im Browser `https://deine-domain.de` öffnen → Wetter + Ortsfotos müssen sofort da sein.

---

## Wichtige Hinweise

- **Dump/Restore = identische Daten** (inkl. der ~590 000 Fotos, aller Länder-/Namens-Fixes,
  Indizes, Funktionen). Kein Neu-Import nötig.
- **Persistenz:** Das Postgres-Volume (`skycast-suite_skycast-pgdata`) macht die DB
  neustart-fest (übersteht Container-/Server-Neustarts und Deploys).
- **Backend:** Die App nutzt den Spring-`api`-Container als primäre Wetterquelle
  (Open-Meteo-Proxy) — läuft im Compose mit, kein separater Schritt.
- **App-Updates später:** `git pull && docker compose up -d --build wetter-getter`
  (Datenbank bleibt unberührt).

## Alternative: DB komplett neu aufbauen (NICHT empfohlen)

Nur falls du bewusst von null startest statt den Dump einzuspielen:

1. Leere DB (Schema via `web/db/schema.sql`).
2. GeoNames/OSM-Import-Skripte in `wetter-getter-frontend/scripts/` ausführen
   (`import-osm-*.mjs`, GeoNames-Dumps laden).
3. Daten-Fixes: `fix-osm-country.mjs`, `fix-osm-country-polygon.mjs`.
4. Such-Indizes: `psql -f wetter-getter-frontend/scripts/search-indexes.sql`.
5. Ortsfotos weltweit: `node wetter-getter-frontend/scripts/backfill-all-images.mjs ALL`.

→ Dauert Stunden und ist fehleranfälliger. **Dump/Restore ist der empfohlene Weg.**
