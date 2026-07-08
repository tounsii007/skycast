# Postgres-Datenbank auf den VPS übertragen — Schritt für Schritt

Diese Anleitung überträgt den kompletten Ortsspeicher (~7,4 Mio. Orte, 252 Länder)
von der lokalen Maschine auf den Produktions-VPS — **verlustfrei**, inklusive aller
Kuratierungen (OSM-Länder-Korrekturen, kuratierte Orte, revgeo-/Bild-Cache).

**Methode:** logischer Dump mit `pg_dump` → übertragen → `pg_restore`.
**Warum nicht neu laden?** `npm run db:load` würde Stunden dauern **und** die manuellen
Fixes verlieren. Deshalb: Dump/Restore.

> Beide Seiten fahren `postgres:17-alpine` im Docker (Container `skycast-postgres`,
> DB `skycast`, User `skycast`). Ein 17er-Dump nie in eine ältere Version einspielen.

---

## Voraussetzungen

- **Lokal:** Docker läuft, der Container `skycast-postgres` ist gestartet.
- **VPS:** Docker + docker-compose installiert, das Repo ist ausgecheckt, `.env`
  liegt vor (gleiche `POSTGRES_*`-Werte wie lokal), Disk hat mehrere GB frei.
- **SSH-Zugang** zum VPS (`root@DEIN_VPS` unten anpassen).

---

## Schritt 1 — Lokal: Dump erzeugen

```bash
# Container ggf. starten:
docker compose up -d postgres

# Ganze DB als komprimiertes Custom-Format dumpen (ideal für paralleles Restore).
# WICHTIG: KEIN -t verwenden — ein Pseudo-TTY würde den BINÄREN Dump verfälschen!
docker exec skycast-postgres pg_dump -U skycast -Fc skycast > skycast.dump

# Größe prüfen (7,4 Mio. Orte → ~230 MB komprimiert im Custom-Format):
ls -lh skycast.dump
```

> **Windows / Git Bash:** Bei `docker exec … /pfad`-Aufrufen ein
> `MSYS_NO_PATHCONV=1` voranstellen (Git Bash würde `/tmp/…` sonst in einen
> Windows-Pfad umschreiben). Beispiel: `MSYS_NO_PATHCONV=1 docker exec … pg_restore … /tmp/skycast.dump`.

---

## Schritt 2 — Dump auf den VPS übertragen

```bash
scp skycast.dump root@DEIN_VPS:/root/skycast.dump
```

> Bei langsamer Leitung kann `scp` unterbrochen erneut gestartet werden. Alternativ
> `rsync -P skycast.dump root@DEIN_VPS:/root/` (zeigt Fortschritt, ist resumierbar).

---

## Schritt 3 — Auf dem VPS: Datenbank wiederherstellen

```bash
# 1) Postgres-Container hochfahren (Schema wird per docker-entrypoint automatisch angelegt):
docker compose up -d postgres

# 2) Dump in den Container kopieren:
docker cp skycast.dump skycast-postgres:/tmp/skycast.dump

# 3) Einspielen (parallel; -j = Kerne minus 1, z. B. 3 bei VPS L):
docker exec skycast-postgres pg_restore -U skycast -d skycast \
  --no-owner --clean --if-exists -j 3 /tmp/skycast.dump

# 4) Aufräumen (Dump im Container löschen):
docker exec skycast-postgres rm -f /tmp/skycast.dump
```

**Flags erklärt:**
- `--clean --if-exists` — vorhandene (leere) Objekte droppen + neu aus dem Dump anlegen.
- `--no-owner` — keine Owner-Konflikte zwischen den Maschinen.
- `-j 3` — paralleles Restore über mehrere Kerne (schneller). Bei mehr Kernen `-j 4`.

---

## Schritt 4 — Verifizieren & Apps starten

```bash
# Orts-Anzahl prüfen (Soll: ~7.392.043):
docker exec skycast-postgres psql -U skycast -d skycast -tAc "SELECT count(*) FROM places;"

# Länder prüfen (Soll: 252):
docker exec skycast-postgres psql -U skycast -d skycast -tAc "SELECT count(*) FROM countries;"

# Alle Dienste starten:
docker compose up -d

# Nach dem Start die Sitemaps gegenprüfen (Städte-Chunks tauchen nur mit DB auf):
curl -s https://DEINE_DOMAIN/sitemap.xml | grep -c "cities-"
```

Wenn `places` ~7,39 Mio. zeigt, ist die Übertragung erfolgreich.

---

## Alternative: alles in einem Rutsch (Stream über SSH)

Ohne Zwischendatei, direkt lokal → VPS:

```bash
docker exec skycast-postgres pg_dump -U skycast -Fc skycast \
  | ssh root@DEIN_VPS "docker exec -i skycast-postgres pg_restore -U skycast -d skycast --no-owner --clean --if-exists"
```

Praktisch bei stabiler Leitung — bei großen DBs ist der **Datei-Weg (Schritt 1–3)
sicherer**, weil resumierbar und wiederholbar. Beachte: **`-j` (paralleles Restore)
funktioniert NICHT über eine Pipe/stdin** — nur mit einer echten Datei (Schritt 3).
Der Stream-Weg läuft daher single-threaded.

> Diese Prozedur wurde real getestet: Dump = **232 MB**, Test-Restore in eine
> Scratch-DB ergab **exakt 7.392.043 Orte** (verlustfrei).

---

## Hinweise

- **Nur die Ortsdaten wichtig:** `places` + `countries` sind der teure Kern.
  Analytics-/Cache-Tabellen (`view_stats`, `api_stats`, `web_vitals`, `server_errors`)
  füllen sich auf Prod von selbst — der Voll-Dump nimmt sie einfach mit (winzig).
  `revgeo_cache` / `place_images` mitzunehmen **wärmt** den Cache und spart auf Prod
  Nominatim-/Wikimedia-Anfragen.
- **Nur Daten, kein Schema nötig?** Der Voll-Dump enthält Schema **und** Daten und
  ist mit `--clean --if-exists` idempotent — einfach erneut ausführbar.
- **Passwort:** Die `docker exec`-Aufrufe nutzen den lokalen Socket im Container
  (trust) — kein Passwort nötig. Von außen (Host → 127.0.0.1:5432) bräuchte es
  `PGPASSWORD`.

---

## Was man NICHT tun sollte

- ❌ **Loader neu laufen lassen** (`npm run db:load`) auf dem VPS: dauert Stunden
  **und verliert** die OSM-Länder-Fixes, kuratierten Orte und den revgeo-Cache.
- ❌ **Docker-Volume roh kopieren** (`skycast-pgdata`): fragil, versions- und
  plattformabhängig — vermeiden. Immer den logischen Dump nutzen.
- ❌ **17er-Dump in ältere Postgres-Version** einspielen — nicht kompatibel.
