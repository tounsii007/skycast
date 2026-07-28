# Docker-Stack vollständig neu bauen

Diese Anleitung wird im Projektstamm ausgeführt:

```powershell
Set-Location C:\projects\skycast-suite
```

## Voraussetzung

In `.env` müssen der interne Token sowie eindeutige Datenbank-/Cache-Passwörter gesetzt sein:

```dotenv
SKYCAST_INTERNAL_API_TOKEN=<64-stelliger-zufälliger-wert>
POSTGRES_PASSWORD=<starkes-eindeutiges-passwort>
REDIS_PASSWORD=<url-sicheres-zufallspasswort>
```

Falls noch kein Token vorhanden ist:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\generate-internal-api-token.ps1
```

## Rebuild und Neustart

Zuerst die aufgelöste Compose-Konfiguration prüfen:

```powershell
docker compose config --quiet
```

Wenn der Befehl ohne Ausgabe erfolgreich endet, externe Images aktualisieren:

```powershell
docker compose pull --ignore-buildable
```

Die projektspezifischen Images vollständig und ohne Build-Cache neu bauen:

```powershell
docker compose build --pull --no-cache
```

Alle Container mit den neuen Images und den aktuellen Werten aus `.env` neu erstellen:

```powershell
docker compose up -d --force-recreate --remove-orphans
```

## Nach einem abgebrochenen App-Build

Wenn `skycast-api:latest` und `wetter-getter:latest` bereits erfolgreich gebaut wurden, aber
`skycast-app:latest` beim Next.js-Build abgebrochen ist, muss nur das gemeinsame App-Image erneut
gebaut werden:

```powershell
docker compose build --pull backend
docker compose up -d --force-recreate --remove-orphans
```

`backend`, `frontend` und `warmer` verwenden gemeinsam `skycast-app:latest`. Der anschließende
`up`-Befehl erstellt deshalb alle drei Dienste mit dem neu gebauten Image und den aktuellen
`.env`-Werten neu.

## Laufenden Stack prüfen

Containerstatus und Healthchecks anzeigen:

```powershell
docker compose ps
```

Die letzten Logmeldungen aller Dienste auf Fehler prüfen:

```powershell
docker compose logs --tail=100
```

Prüfen, ob der interne Token in allen betroffenen Containern vorhanden ist, ohne seinen Wert auszugeben:

```powershell
foreach ($service in @("api", "backend", "frontend", "warmer")) {
    docker compose exec -T $service sh -lc 'test -n "$SKYCAST_INTERNAL_API_TOKEN"'
    if ($LASTEXITCODE -eq 0) {
        Write-Host ($service + ": Token vorhanden")
    }
    else {
        Write-Host ($service + ": Token FEHLT")
    }
}
```

## Sicherheit

- Den Token niemals in Logs, Tickets, Chats oder Git veröffentlichen.
- PostgreSQL- und Redis-Passwörter ebenfalls niemals einchecken; Compose verweigert
  den Start, wenn einer dieser sicherheitskritischen Werte fehlt.
- Die lokale `.env` ist von Git ausgeschlossen.
- Nicht `docker compose down -v` ausführen: `-v` würde auch das PostgreSQL-Datenvolume entfernen.
- Die oben verwendeten Befehle erhalten das PostgreSQL-Datenvolume.
