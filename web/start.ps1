<#
.SYNOPSIS
    Startet den SkyCast Dev-Server (Next.js 16 + Turbopack).

.DESCRIPTION
    Wechselt ins web/-Verzeichnis (Skript-Ordner), räumt den Port frei und
    startet den Entwicklungsserver. Optional kann der .next-Cache vorher
    gelöscht werden (behebt korrupte Turbopack-Caches) und der Server im
    Hintergrund laufen.

.PARAMETER Port
    Port für den Dev-Server. Standard: 3333.

.PARAMETER Clean
    Löscht den .next-Cache vor dem Start.

.PARAMETER Background
    Startet den Server im Hintergrund (Terminal bleibt frei). Logs landen in
    dev.log; gestoppt wird mit .\stop.ps1.

.EXAMPLE
    .\start.ps1
    Startet den Server im Vordergrund auf Port 3333 (Logs sichtbar, Strg+C beendet).

.EXAMPLE
    .\start.ps1 -Clean
    Löscht zuerst den .next-Cache und startet dann.

.EXAMPLE
    .\start.ps1 -Background -Port 3333
    Startet im Hintergrund; stoppen mit .\stop.ps1.
#>
[CmdletBinding()]
param(
    [int]$Port = 3333,
    [switch]$Clean,
    [switch]$Background
)

$ErrorActionPreference = "Stop"
$web = $PSScriptRoot
Set-Location $web

Write-Host "SkyCast Dev-Server" -ForegroundColor Cyan
Write-Host "Verzeichnis: $web" -ForegroundColor DarkGray

# 1) npm vorhanden?
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error "npm nicht gefunden. Bitte Node.js installieren (https://nodejs.org)."
    exit 1
}

# 2) Laufenden Server auf dem Port beenden (sauberer Start)
$existing = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    Write-Host "Port $Port belegt - beende vorhandenen Prozess..." -ForegroundColor Yellow
    $existing | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Milliseconds 600
}

# 3) Optional: .next-Cache löschen
if ($Clean) {
    $next = Join-Path $web ".next"
    if (Test-Path $next) {
        Write-Host "Lösche .next-Cache..." -ForegroundColor Yellow
        Remove-Item $next -Recurse -Force -ErrorAction SilentlyContinue
    }
}

# 4) Dependencies sicherstellen
if (-not (Test-Path (Join-Path $web "node_modules"))) {
    Write-Host "node_modules fehlt - führe 'npm install' aus..." -ForegroundColor Yellow
    npm install
}

Write-Host "Starte auf http://localhost:$Port ..." -ForegroundColor Green

# 5) Starten
if ($Background) {
    $log = Join-Path $web "dev.log"
    $cmdLine = "npm run dev -- --port $Port > `"$log`" 2>&1"
    $proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", $cmdLine `
        -WorkingDirectory $web -WindowStyle Hidden -PassThru
    $proc.Id | Out-File -FilePath (Join-Path $web ".dev-server.pid") -Encoding ascii
    Write-Host "Im Hintergrund gestartet. Logs: dev.log" -ForegroundColor Green
    Write-Host "Stoppen mit:  .\stop.ps1" -ForegroundColor DarkGray
} else {
    # Vordergrund: Logs sichtbar, Strg+C beendet den Server.
    npm run dev -- --port $Port
}
