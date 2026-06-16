<#
.SYNOPSIS
    Startet den SkyCast Dev-Server (Next.js 16 + Turbopack) und optional das
    Spring-Boot-Backend. Bei erfolgreichem Start werden die Ports von Frontend
    und Backend angezeigt.

.DESCRIPTION
    Wechselt ins web/-Verzeichnis (Skript-Ordner), raeumt den Port frei und
    startet den Frontend-Dev-Server. Mit -Backend wird zusaetzlich das
    Spring-Boot-Backend (api/, via mvn) gestartet. Am Ende erscheint eine
    Uebersicht mit beiden Ports und ihrem Live-Status.

.PARAMETER Port
    Frontend-Port (Next.js). Standard: 3333.

.PARAMETER BackendPort
    Backend-Port (Spring Boot). Standard: 8080.

.PARAMETER Backend
    Startet zusaetzlich das Spring-Boot-Backend (api/) auf BackendPort.

.PARAMETER Clean
    Loescht den .next-Cache vor dem Start.

.PARAMETER Background
    Startet das Frontend im Hintergrund (Terminal bleibt frei). Logs -> dev.log;
    gestoppt wird mit .\stop.ps1.

.EXAMPLE
    .\start.ps1
    Frontend im Vordergrund auf 3333; zeigt Frontend- und Backend-Port.

.EXAMPLE
    .\start.ps1 -Backend
    Startet Frontend (3333) und Backend (8080) und zeigt beide Ports.

.EXAMPLE
    .\start.ps1 -Background -Clean
    Cache-Reset, dann Frontend im Hintergrund; wartet auf Bereitschaft und
    zeigt die Port-Uebersicht.
#>
[CmdletBinding()]
param(
    [int]$Port = 3333,
    [int]$BackendPort = 8080,
    [switch]$Backend,
    [switch]$Clean,
    [switch]$Background
)

$ErrorActionPreference = "Stop"
$web = $PSScriptRoot
$api = Join-Path (Split-Path $web -Parent) "api"
Set-Location $web

function Test-PortListening([int]$p) {
    [bool](Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue)
}

# Zeigt bei Erfolg die Ports/URLs von Frontend und Backend mit Live-Status.
function Show-PortSummary {
    $feUp = Test-PortListening $Port
    $beUp = Test-PortListening $BackendPort
    $feStatus = if ($feUp) { "laeuft" } else { "startet..." }
    $feColor  = if ($feUp) { "Green" } else { "Yellow" }
    if ($beUp)        { $beStatus = "erreichbar";        $beColor = "Green" }
    elseif ($Backend) { $beStatus = "startet (JVM)...";  $beColor = "Yellow" }
    else              { $beStatus = "nicht gestartet";   $beColor = "DarkGray" }

    $feUrl = "http://localhost:$Port"
    $beUrl = "http://localhost:$BackendPort/api/v1"
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host "  SkyCast" -ForegroundColor Cyan
    Write-Host ("  Frontend : {0,-30} [{1}]" -f $feUrl, $feStatus) -ForegroundColor $feColor
    Write-Host ("  Backend  : {0,-30} [{1}]" -f $beUrl, $beStatus) -ForegroundColor $beColor
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
}

Write-Host "SkyCast Dev-Server" -ForegroundColor Cyan
Write-Host "Verzeichnis: $web" -ForegroundColor DarkGray

# 1) npm vorhanden?
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error "npm nicht gefunden. Bitte Node.js installieren (https://nodejs.org)."
    exit 1
}

# 2) Frontend-Port freiraeumen (sauberer Start)
$existing = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    Write-Host "Port $Port belegt - beende vorhandenen Prozess..." -ForegroundColor Yellow
    $existing | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Milliseconds 600
}

# 3) Optional: .next-Cache loeschen
if ($Clean) {
    $next = Join-Path $web ".next"
    if (Test-Path $next) {
        Write-Host "Loesche .next-Cache..." -ForegroundColor Yellow
        Remove-Item $next -Recurse -Force -ErrorAction SilentlyContinue
    }
}

# 4) Dependencies sicherstellen
if (-not (Test-Path (Join-Path $web "node_modules"))) {
    Write-Host "node_modules fehlt - fuehre 'npm install' aus..." -ForegroundColor Yellow
    npm install
}

# 5) Optional: Spring-Boot-Backend starten (api/, im Hintergrund via mvn)
if ($Backend) {
    if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
        Write-Warning "mvn nicht gefunden - Backend uebersprungen (Maven installieren)."
    } elseif (-not (Test-Path (Join-Path $api "pom.xml"))) {
        Write-Warning "Backend-Projekt unter '$api' nicht gefunden - uebersprungen."
    } else {
        # belegten Backend-Port freiraeumen
        Get-NetTCPConnection -LocalPort $BackendPort -State Listen -ErrorAction SilentlyContinue |
            Select-Object -ExpandProperty OwningProcess -Unique |
            ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
        Write-Host "Starte Backend (Spring Boot) auf Port $BackendPort ..." -ForegroundColor Green
        $beLog = Join-Path $web "backend.log"
        $beCmd = "mvn -q -f `"$api\pom.xml`" spring-boot:run -Dspring-boot.run.arguments=--server.port=$BackendPort > `"$beLog`" 2>&1"
        $beProc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", $beCmd `
            -WorkingDirectory $api -WindowStyle Hidden -PassThru
        $beProc.Id | Out-File -FilePath (Join-Path $web ".backend-server.pid") -Encoding ascii
        Write-Host "Backend startet im Hintergrund (JVM-Start dauert ~20-40s). Logs: backend.log" -ForegroundColor DarkGray
    }
}

# 6) Frontend starten + Port-Uebersicht anzeigen
Write-Host "Starte Frontend auf http://localhost:$Port ..." -ForegroundColor Green

if ($Background) {
    $log = Join-Path $web "dev.log"
    $cmdLine = "npm run dev -- --port $Port > `"$log`" 2>&1"
    $proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", $cmdLine `
        -WorkingDirectory $web -WindowStyle Hidden -PassThru
    $proc.Id | Out-File -FilePath (Join-Path $web ".dev-server.pid") -Encoding ascii

    # Auf Bereitschaft warten = erfolgreiche Ausfuehrung
    Write-Host "Warte auf Frontend (Port $Port)..." -ForegroundColor DarkGray
    $ready = $false
    foreach ($i in 1..30) {
        if (Test-PortListening $Port) { $ready = $true; break }
        Start-Sleep -Seconds 1
    }
    if ($ready) { Write-Host "Frontend erfolgreich gestartet." -ForegroundColor Green }
    else        { Write-Warning "Frontend-Port $Port noch nicht erreichbar - siehe dev.log." }

    Show-PortSummary
    Write-Host ("Stoppen mit:  .\stop.ps1{0}" -f $(if ($Backend) { " -Backend" } else { "" })) -ForegroundColor DarkGray
} else {
    # Vordergrund: erst die Port-Uebersicht, dann der Server (Logs sichtbar, Strg+C beendet).
    Show-PortSummary
    Write-Host "Frontend laeuft im Vordergrund - Strg+C beendet." -ForegroundColor DarkGray
    npm run dev -- --port $Port
}
