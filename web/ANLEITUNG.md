# SkyCast — Dev-Server starten & stoppen (PowerShell)

Anleitung zur Bedienung der Skripte **`start.ps1`** und **`stop.ps1`** im Ordner
`web/`. Damit wird das Frontend (Next.js, Port **3333**) und optional das Backend
(Spring Boot, Port **8080**) gestartet bzw. gestoppt.

---

## 1. Voraussetzungen

| Komponente | Wofür | Pflicht |
|------------|-------|---------|
| **Node.js** (inkl. `npm`) | Frontend (Next.js) | ✅ ja |
| **JDK + Maven** (`mvn`) | Backend (Spring Boot, `api/`) | nur für `-Backend` |
| **PowerShell 5.1+** | Ausführen der Skripte | ✅ ja |

Prüfen, ob alles da ist:

```powershell
node -v      # Node.js
npm -v       # npm
mvn -v       # Maven (nur fürs Backend)
```

---

## 2. Einmalig: Ausführung von `.ps1`-Skripten erlauben

Windows blockiert Skripte standardmäßig. **Einmal pro Benutzer** freischalten:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

> Alternative **ohne** Richtlinienänderung — jeden Befehl so aufrufen:
> ```powershell
> powershell -ExecutionPolicy Bypass -File .\start.ps1
> ```

---

## 3. Ins Verzeichnis wechseln

Alle Befehle werden aus dem `web/`-Ordner ausgeführt:

```powershell
cd C:\projects\skycast-suite\web
```

---

## 4. Starten — `start.ps1`

### Schnellstart (Frontend, Vordergrund)

```powershell
.\start.ps1
```

Logs erscheinen im Terminal, **Strg + C** beendet den Server.

### Im Hintergrund (Terminal bleibt frei)

```powershell
.\start.ps1 -Background
```

Wartet, bis das Frontend bereit ist, und zeigt dann die Port-Übersicht:

```
==================================================
  SkyCast
  Frontend : http://localhost:3333          [laeuft]
  Backend  : http://localhost:8080/api/v1   [erreichbar]
==================================================
```

Logs landen in `dev.log`.

### Frontend **und** Backend zusammen starten

```powershell
.\start.ps1 -Backend
```

Startet zusätzlich das Spring-Boot-Backend aus `../api` (JVM-Start dauert ~20–40 s,
Logs in `backend.log`).

### Mit Cache-Reset (bei kaputtem Turbopack-Cache)

```powershell
.\start.ps1 -Clean
```

### Anderer Port

```powershell
.\start.ps1 -Port 4000                       # Frontend auf 4000
.\start.ps1 -Backend -BackendPort 9090       # Backend auf 9090
```

### Alles kombiniert (voller Stack, im Hintergrund, sauberer Cache)

```powershell
.\start.ps1 -Backend -Background -Clean
```

### Parameter von `start.ps1`

| Parameter | Bedeutung | Standard |
|-----------|-----------|----------|
| `-Port <n>` | Frontend-Port (Next.js) | `3333` |
| `-BackendPort <n>` | Backend-Port (Spring Boot) | `8080` |
| `-Backend` | startet zusätzlich das Backend (`api/`) | aus |
| `-Clean` | löscht `.next`-Cache vor dem Start | aus |
| `-Background` | Frontend im Hintergrund + Port-Übersicht | aus |

---

## 5. Stoppen — `stop.ps1`

### Frontend stoppen

```powershell
.\stop.ps1
```

Ausgabe:

```
Stoppe SkyCast...
  Frontend  Port 3333  : beendet PID 8332 / node
  Backend   Port 8080  : uebersprungen (mit -Backend stoppen)
Fertig.
```

### Frontend **und** Backend stoppen

```powershell
.\stop.ps1 -Backend
```

### Anderer Port

```powershell
.\stop.ps1 -Port 4000
.\stop.ps1 -Backend -BackendPort 9090
```

### Parameter von `stop.ps1`

| Parameter | Bedeutung | Standard |
|-----------|-----------|----------|
| `-Port <n>` | Frontend-Port | `3333` |
| `-BackendPort <n>` | Backend-Port | `8080` |
| `-Backend` | stoppt zusätzlich das Backend | aus |

---

## 6. Ports im Überblick

| Dienst | URL | Port |
|--------|-----|------|
| **Frontend** (Next.js) | http://localhost:3333 | 3333 |
| **Backend** (Spring Boot) | http://localhost:8080/api/v1 | 8080 |

Das Frontend funktioniert auch **ohne** Backend — es fällt automatisch auf die
direkten Wetter-APIs (Open-Meteo) zurück.

---

## 7. Typischer Ablauf

```powershell
cd C:\projects\skycast-suite\web

# Vollen Stack im Hintergrund starten
.\start.ps1 -Backend -Background

# ... im Browser http://localhost:3333 öffnen ...

# Wenn fertig: alles stoppen
.\stop.ps1 -Backend
```

---

## 8. Fehlerbehebung

| Problem | Lösung |
|---------|--------|
| `... cannot be loaded because running scripts is disabled` | Schritt 2 ausführen, oder `powershell -ExecutionPolicy Bypass -File .\start.ps1` |
| `npm nicht gefunden` | Node.js installieren: https://nodejs.org |
| `mvn nicht gefunden` (bei `-Backend`) | Maven + JDK installieren, oder ohne `-Backend` starten |
| Seite lädt nicht / Routen 404 | Mit Cache-Reset neu starten: `.\start.ps1 -Clean` |
| Port schon belegt | `start.ps1` räumt den Port automatisch frei; sonst `.\stop.ps1` |
| Backend `[startet (JVM)...]` bleibt | JVM braucht etwas; Status in `backend.log` prüfen |

> Laufzeit-Dateien `dev.log`, `backend.log`, `.dev-server.pid`,
> `.backend-server.pid` werden lokal angelegt und sind in `.gitignore`.
