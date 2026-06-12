<#
.SYNOPSIS
    Stoppt den SkyCast Dev-Server.

.DESCRIPTION
    Findet den Prozess, der auf dem angegebenen Port lauscht, und beendet ihn.
    Funktioniert unabhängig davon, ob der Server im Vorder- oder Hintergrund
    (start.ps1 -Background) gestartet wurde, weil über den Port gesucht wird.

.PARAMETER Port
    Port des Dev-Servers. Standard: 3333.

.EXAMPLE
    .\stop.ps1

.EXAMPLE
    .\stop.ps1 -Port 3333
#>
[CmdletBinding()]
param(
    [int]$Port = 3333
)

$ErrorActionPreference = "Stop"
$web = $PSScriptRoot

Write-Host "Stoppe SkyCast Dev-Server (Port $Port)..." -ForegroundColor Cyan

$conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if (-not $conns) {
    Write-Host "Kein Server auf Port $Port aktiv." -ForegroundColor Yellow
} else {
    $procIds = $conns | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($procId in $procIds) {
        $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        $name = if ($p) { " / $($p.ProcessName)" } else { "" }
        Write-Host "Beendet: PID $procId$name" -ForegroundColor Green
    }
}

# Aufräumen: PID-Datei aus dem Hintergrund-Start entfernen
$pidFile = Join-Path $web ".dev-server.pid"
if (Test-Path $pidFile) {
    Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

Write-Host "Fertig." -ForegroundColor Green
