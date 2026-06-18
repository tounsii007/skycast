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

## 5. AI Copilot aktivieren (mehrere Anbieter + Failover)

Der Wetter-Copilot läuft **auch ohne Key** — dann nutzt er die eingebaute
On-Device-Regel-Engine (keine externen LLM-Aufrufe). **Mit mindestens einem**
Anbieter-Key beantwortet er beliebige Freitext-Wetterfragen weltweit
(Tool-Use über Open-Meteo). Alle Keys liegen **ausschließlich server-seitig**
in der Route `/api/copilot` und erreichen den Browser nie.

Du kannst **mehrere Anbieter** hinterlegen. Erreicht einer sein Rate-Limit
(HTTP 429), schaltet der Server automatisch auf den nächsten um (**Failover**)
und meidet den gesperrten Anbieter per **Cooldown** auch für Folge-Anfragen,
bis dessen Limit wieder frei ist. So lassen sich die kostenlosen Kontingente
mehrerer Anbieter kombinieren.

**So fügst du Keys hinzu** (in `web/.env.local` — lokal, in `.gitignore`, wird
nie committet; fehlt die Datei: `Copy-Item .env.example .env.local`):

```dotenv
# So viele eintragen, wie du willst — leere bleiben außen vor:
GEMINI_API_KEY=...        # https://aistudio.google.com/apikey  (großzügige Free-Quota)
GROQ_API_KEY=...          # https://console.groq.com/keys       (sehr schnell)
OPENROUTER_API_KEY=...    # https://openrouter.ai/keys
ANTHROPIC_API_KEY=sk-ant-...  # https://console.anthropic.com/  (bezahlt, streamt)
```

Danach **Dev-Server neu starten** (Keys werden beim Start gelesen, nicht pro
Anfrage):

```powershell
.\stop.ps1 ; .\start.ps1
```

> Alternative ohne Datei (nur aktuelle PowerShell-Sitzung):
> ```powershell
> $env:GEMINI_API_KEY = "..."
> .\start.ps1
> ```

### Variablen (`.env.local`)

| Variable | Bedeutung | Standard |
|----------|-----------|----------|
| `GEMINI_API_KEY` | Google AI Studio (Gemini) | _leer_ |
| `GROQ_API_KEY` | Groq | _leer_ |
| `OPENROUTER_API_KEY` | OpenRouter (402 = kein Guthaben) | _leer_ |
| `ANTHROPIC_API_KEY` | Anthropic (Claude); `COPILOT_LLM_API_KEY` als Fallback-Name | _leer_ |
| `COPILOT_PROVIDER_ORDER` | Prioritätsreihenfolge | `gemini,openrouter,groq,anthropic` |
| `COPILOT_PROVIDER_COOLDOWN_MS` | Sperrdauer nach 429 ohne Anbieter-Hinweis | `60000` |
| `COPILOT_GEMINI_MODEL` | Gemini-Modell | `gemini-2.5-flash` |
| `COPILOT_GROQ_MODEL` | Groq-Modell | `llama-3.3-70b-versatile` |
| `COPILOT_OPENROUTER_MODEL` | OpenRouter-Modell | `openai/gpt-oss-20b:free` |
| `COPILOT_LLM_MODEL` | Anthropic-Modell (z. B. `claude-haiku-4-5` spart Kosten) | `claude-opus-4-8` |
| `COPILOT_GLOBAL_RPM` | globale Obergrenze Anfragen/Minute | `60` |
| `COPILOT_DAILY_MAX` | harte Obergrenze Aufrufe/24 h (Kostenbremse) | `2000` |

Ist **kein** Anbieter erreichbar (alle im Cooldown oder Fehler), bleibt die
Antwort leer und der Client fällt automatisch auf die lokale Engine zurück.

**Prüfen, ob es greift** (ohne echte Kosten):

```powershell
# OHNE Key  -> 503 (Copilot nutzt lokale Engine)
# MIT  Key  -> 200, Antwort wird gestreamt
curl.exe -s -o NUL -w "%{http_code}`n" -X POST http://localhost:3333/api/copilot `
  -H "content-type: application/json" `
  --data '{\"question\":\"Regnet es heute in Tunis?\"}'
```

> Welcher Anbieter scheitert, steht im Server-Log: `[copilot] <anbieter>
> rate-limited → failover` bzw. `[copilot] <anbieter> failed: …`.
> In Produktion werden die Keys **nicht** über `.env.local`, sondern über die
> Umgebungsvariablen des Hosts/der Plattform gesetzt.

---

## 6. Stoppen — `stop.ps1`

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

## 7. Ports im Überblick

| Dienst | URL | Port |
|--------|-----|------|
| **Frontend** (Next.js) | http://localhost:3333 | 3333 |
| **Backend** (Spring Boot) | http://localhost:8080/api/v1 | 8080 |

Das Frontend funktioniert auch **ohne** Backend — es fällt automatisch auf die
direkten Wetter-APIs (Open-Meteo) zurück.

---

## 8. Typischer Ablauf

```powershell
cd C:\projects\skycast-suite\web

# Vollen Stack im Hintergrund starten
.\start.ps1 -Backend -Background

# ... im Browser http://localhost:3333 öffnen ...

# Wenn fertig: alles stoppen
.\stop.ps1 -Backend
```

---

## 9. Fehlerbehebung

| Problem | Lösung |
|---------|--------|
| `... cannot be loaded because running scripts is disabled` | Schritt 2 ausführen, oder `powershell -ExecutionPolicy Bypass -File .\start.ps1` |
| `npm nicht gefunden` | Node.js installieren: https://nodejs.org |
| `mvn nicht gefunden` (bei `-Backend`) | Maven + JDK installieren, oder ohne `-Backend` starten |
| Seite lädt nicht / Routen 404 | Mit Cache-Reset neu starten: `.\start.ps1 -Clean` |
| Port schon belegt | `start.ps1` räumt den Port automatisch frei; sonst `.\stop.ps1` |
| Backend `[startet (JVM)...]` bleibt | JVM braucht etwas; Status in `backend.log` prüfen |
| Copilot antwortet nur generisch (lokale Engine) | `ANTHROPIC_API_KEY` in `.env.local` setzen **und Server neu starten** (Schritt 5) — der Key wird beim Start gelesen |

> Laufzeit-Dateien `dev.log`, `backend.log`, `.dev-server.pid`,
> `.backend-server.pid` werden lokal angelegt und sind in `.gitignore`.
